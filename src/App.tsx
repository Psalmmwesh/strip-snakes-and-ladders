import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, AudioLines, Check, ChevronDown, Copy, Crown, Dice5, Heart, Link2, LockKeyhole, Plus, ShieldCheck, Sparkles, Users, Wifi, WifiOff } from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import type { DeckCategory, GameMode, Player } from './types/game'
import GameBoard from './components/GameBoard'
import AdminPanel from './components/AdminPanel'

type Screen = 'home' | 'setup' | 'room' | 'admin'
const colors = ['#d86b9c', '#8b78e8', '#e4a45b', '#61b7a5', '#6d9ce8', '#d77d65']

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, b => alphabet[b % alphabet.length]).join('')
}

async function ensureAnonymousSession() {
  if (!supabase) throw new Error('Supabase is not configured yet. Add your project URL and publishable/anon key to .env.local.')
  const { data: { session } } = await supabase.auth.getSession()
  if (session) return session.user.id
  const { data, error } = await supabase.auth.signInAnonymously()
  if (error) throw error
  if (!data.user) throw new Error('Could not start an anonymous player session.')
  return data.user.id
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [mode, setMode] = useState<GameMode>('couples')
  const [playerName, setPlayerName] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [deckCategory, setDeckCategory] = useState<DeckCategory>('flirty')
  const [clothingCategory, setClothingCategory] = useState<'male' | 'female'>('male')
  const [players, setPlayers] = useState<Player[]>([])
  const [code, setCode] = useState('')
  const [roomId, setRoomId] = useState<string | null>(null)
  const [isHost, setIsHost] = useState(false)
  const [isOnlineRoom, setIsOnlineRoom] = useState(false)
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [roomStatus, setRoomStatus] = useState<'waiting' | 'playing' | 'finished'>('waiting')

  const canCreate = playerName.trim().length >= 2
  const roomReady = useMemo(() => players.length >= (mode === 'couples' ? 2 : 3), [players.length, mode])

  async function refreshRoom(id: string) {
    if (!supabase) return
    const [{ data: room, error: roomError }, { data: members, error: membersError }] = await Promise.all([
      supabase.from('game_rooms').select('id, code, mode, host_id, status').eq('id', id).single(),
      supabase.from('game_players').select('id, user_id, display_name, clothing_category, deck_category, position, consecutive_non_six, is_host').eq('room_id', id).order('joined_at').order('id'),
    ])
    if (roomError) throw roomError
    if (membersError) throw membersError
    setCode(room.code)
    setMode(room.mode)
    setRoomStatus(room.status)
    setPlayers((members ?? []).map((p, i) => ({
      id: p.id, userId: p.user_id, name: p.display_name, color: colors[i % colors.length],
      category: p.clothing_category ?? undefined, deckCategory: p.deck_category ?? 'flirty', position: p.position,
      consecutiveNonSix: p.consecutive_non_six, isHost: p.is_host, isConnected: true,
    })))
    if (room.status === 'playing') setNotice('The game is live. Take your turn when the board says it is yours.')
    if (room.status === 'finished') setNotice('This game has finished.')
  }

  useEffect(() => {
    if (!roomId || !supabase || !isOnlineRoom) return
    const client = supabase
    const channel = client.channel(`room-${roomId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_players', filter: `room_id=eq.${roomId}` }, () => { void refreshRoom(roomId) })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_rooms', filter: `id=eq.${roomId}` }, () => { void refreshRoom(roomId) })
      .subscribe()
    return () => { void client.removeChannel(channel) }
  }, [roomId, isOnlineRoom])

  async function createRoom() {
    if (!canCreate || busy) return
    setBusy(true)
    setNotice('')
    try {
      if (isSupabaseConfigured && supabase) {
        await ensureAnonymousSession()
        const nextCode = makeCode()
        const { data, error } = await supabase.rpc('create_game_room', {
          p_code: nextCode, p_mode: mode, p_display_name: playerName.trim(),
          p_clothing_category: clothingCategory,
          p_deck_category: deckCategory,
        })
        if (error) throw error
        const id = data as string
        setRoomId(id); setIsHost(true); setIsOnlineRoom(true); setRoomStatus('waiting')
        await refreshRoom(id)
        setNotice('Online room created. Share the code so your friends can join from their own devices.')
      } else {
        const nextCode = makeCode()
        setCode(nextCode); setRoomId(null); setIsHost(true); setIsOnlineRoom(false); setRoomStatus('waiting')
        setPlayers([{ id: 'local-host', name: playerName.trim(), color: colors[0], category: clothingCategory, deckCategory, position: 1, consecutiveNonSix: 0, isHost: true }])
        setNotice('Preview only: add Supabase credentials and run supabase/online_rooms.sql to enable real online rooms.')
      }
      setScreen('room')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not create the room. Check your Supabase setup and try again.')
    } finally { setBusy(false) }
  }

  async function joinRoom() {
    if (!canCreate || roomCode.trim().length !== 6 || busy) return
    setBusy(true); setNotice('')
    try {
      if (isSupabaseConfigured && supabase) {
        await ensureAnonymousSession()
        const { data, error } = await supabase.rpc('join_game_room', {
          p_code: roomCode.trim().toUpperCase(), p_display_name: playerName.trim(),
          p_clothing_category: clothingCategory, p_deck_category: deckCategory,
        })
        if (error) throw error
        const id = data as string
        setRoomId(id); setIsHost(false); setIsOnlineRoom(true); setRoomStatus('waiting')
        await refreshRoom(id)
        setNotice('You joined the online room. The player list will update live.')
      } else {
        setCode(roomCode.trim().toUpperCase()); setRoomId(null); setIsHost(false); setIsOnlineRoom(false); setRoomStatus('waiting')
        setPlayers([{ id: 'local-guest', name: playerName.trim(), color: colors[1], category: clothingCategory, deckCategory, position: 1, consecutiveNonSix: 0 }])
        setNotice('Preview only: configure Supabase to join a real room from another device.')
      }
      setScreen('room')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not join that room. Check the code and try again.')
    } finally { setBusy(false) }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch { setNotice('Copy is unavailable in this browser. Share the room code manually.') }
  }

  function addDemoPlayer() {
    if (isOnlineRoom || mode === 'couples' && players.length >= 2) return
    const n = players.length + 1
    setPlayers(current => [...current, {
      id: `preview-${n}`, name: `Player ${n}`, color: colors[(n - 1) % colors.length],
      category: 'female', deckCategory, position: 1, consecutiveNonSix: 0,
    }])
  }

  async function startGame() {
    if (!isHost || !roomReady || busy) return
    setBusy(true)
    try {
      if (isOnlineRoom && supabase && roomId) {
        const { error } = await supabase.rpc('start_game', { p_room_id: roomId })
        if (error) throw error
        setRoomStatus('playing')
        await refreshRoom(roomId)
      } else {
        setRoomStatus('playing')
        setNotice('Preview game started. Online synchronized play requires the gameplay SQL migration.')
      }
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not start the game.')
    } finally { setBusy(false) }
  }

  async function resetGame() {
    if (!isHost || busy) return
    setBusy(true)
    try {
      if (isOnlineRoom && supabase && roomId) {
        const { error } = await supabase.rpc('reset_game', { p_room_id: roomId })
        if (error) throw error
        await refreshRoom(roomId)
      } else {
        setPlayers(current => current.map(p => ({ ...p, position: 1, consecutiveNonSix: 0 })))
        setRoomStatus('waiting')
      }
      setNotice('The room is ready for another round.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not reset the game.')
    } finally { setBusy(false) }
  }

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <button className="brand" onClick={() => setScreen('home')} aria-label="Go home">
          <span className="brand-mark"><Dice5 size={21} /></span>
          <span>AFTER<span className="brand-accent">HOURS</span></span>
        </button>
        <div className="topbar-right">
          <span className={isSupabaseConfigured ? 'connection connected' : 'connection'}>
            {isSupabaseConfigured ? <Wifi size={14} /> : <WifiOff size={14} />}
            {isSupabaseConfigured ? 'Online backend ready' : 'Preview mode'}
          </span>
          <span className="adult-pill"><LockKeyhole size={12} /> 18+ ONLY</span>
        </div>
      </header>

      {screen === 'home' && <section className="hero page-width">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> THE CLASSIC GAME, AFTER DARK</div>
          <h1>Roll the dice.<br /><span>Break the ice.</span></h1>
          <p className="hero-description">A playful, adults-only Snakes &amp; Ladders experience. Bring your favourite people together, wherever they are.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => setScreen('setup')}>Create a game <ArrowRight size={17} /></button>
            <button className="secondary-btn" onClick={() => setScreen('setup')}>Join with a code <Link2 size={16} /></button>
          </div>
          <div className="trust-row"><span><Users size={15} /> 2+ players</span><i /> <span><Wifi size={15} /> Online multiplayer</span><i /> <span><ShieldCheck size={15} /> Consent first</span></div>
        </div>
        <div className="hero-art">
          <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
          <div className="game-card-float card-back"><span>AFTER HOURS</span><div className="card-symbol">✦</div><small>YOUR NIGHT, YOUR RULES</small></div>
          <div className="dice dice-one">⚄</div><div className="dice dice-two">⚅</div>
          <div className="art-caption"><Heart size={14} fill="currentColor" /> Play together, wherever you are</div>
        </div>
        <div className="feature-strip">
          <div><span className="feature-icon"><Users size={18} /></span><span><b>Couples &amp; groups</b><small>Choose your way to play</small></span></div>
          <div><span className="feature-icon"><Dice5 size={18} /></span><span><b>Classic 100 squares</b><small>Snakes, ladders &amp; surprises</small></span></div>
          <div><span className="feature-icon"><ShieldCheck size={18} /></span><span><b>Pass any card</b><small>Comfort comes first</small></span></div>
        </div>
      </section>}

      {screen === 'setup' && <section className="panel page-width setup-panel">
        <button className="back-link" onClick={() => setScreen('home')}>← Back home</button>
        <div className="panel-heading"><div className="eyebrow">LET'S SET THE SCENE</div><h2>Start a new game</h2><p>Choose a mode, then create a room or join your friends.</p></div>
        <div className="setup-grid">
          <div className="setup-main">
            <label className="field-label">YOUR DISPLAY NAME</label>
            <input className="text-input" value={playerName} onChange={e => setPlayerName(e.target.value)} placeholder="What should we call you?" maxLength={20} />
            <label className="field-label spaced">CHOOSE YOUR GAME MODE</label>
            <div className="mode-options">
              <button className={mode === 'couples' ? 'mode-card selected' : 'mode-card'} onClick={() => setMode('couples')}>
                <span className="mode-icon"><Heart size={20} /></span><b>Couples mode</b><small>Just the two of you</small><em>2 players</em>
              </button>
              <button className={mode === 'group' ? 'mode-card selected' : 'mode-card'} onClick={() => setMode('group')}>
                <span className="mode-icon"><Users size={20} /></span><b>Group mode</b><small>Bring the whole crew</small><em>3+ players</em>
              </button>
            </div>
            <label className="field-label">YOUR PLAYER CATEGORY</label><select className="text-input category-input" value={clothingCategory} onChange={e => setClothingCategory(e.target.value as 'male' | 'female')}><option value="male">Male</option><option value="female">Female</option></select>
            <label className="field-label spaced">YOUR CARD DECK</label>
            <select className="text-input category-input" value={deckCategory} onChange={e => setDeckCategory(e.target.value as DeckCategory)}><option value="flirty">Flirty</option><option value="sexy">Sexy</option><option value="funny">Funny</option><option value="group">Group</option></select>
            <button className="primary-btn full-btn create-room-btn" disabled={!canCreate || busy} onClick={() => void createRoom()}>{busy ? 'Please wait…' : 'Create online room'} <ArrowRight size={17} /></button>
          </div>
          <div className="join-card">
            <div className="join-icon"><Link2 size={19} /></div><h3>Joining a room?</h3><p>Enter the six-character invite code shared by your host.</p>
            <label className="field-label">ROOM CODE</label>
            <input className="text-input code-input" value={roomCode} onChange={e => setRoomCode(e.target.value.toUpperCase().slice(0, 6))} placeholder="e.g. A7KQ2P" maxLength={6} />
            <button className="secondary-btn full-btn" disabled={!canCreate || roomCode.trim().length !== 6 || busy} onClick={() => void joinRoom()}>Join room <ArrowRight size={16} /></button>
            <small className="privacy-note"><LockKeyhole size={12} /> Only share your code with people you trust.</small>
          </div>
        </div>
        {!isSupabaseConfigured && <p className="notice setup-notice"><WifiOff size={15} /> Online rooms need your Supabase project URL/key and the SQL setup script. Until then, this page runs in preview mode.</p>}
        {notice && <p className="notice"><AudioLines size={15} /> {notice}</p>}
      </section>}

      {screen === 'room' && <section className="panel page-width room-panel">
        {roomStatus !== 'waiting' && roomId && isOnlineRoom ? <GameBoard roomId={roomId} players={players} /> : roomStatus !== 'waiting' ? <div className="game-preview"><h2>Game started</h2><p>Preview board mode. Configure the gameplay SQL migration to enable online dice turns.</p><GameBoard roomId={null} players={players} /></div> : null}
        {roomStatus === 'finished' && isHost && <button className="primary-btn full-btn replay-btn" disabled={busy} onClick={() => void resetGame()}>{busy ? 'Resetting…' : 'Play another round'} <ArrowRight size={16}/></button>}
        {roomStatus === 'waiting' && <>
        <button className="back-link" onClick={() => setScreen('setup')}>← Back to setup</button>
        <div className="room-header"><div><div className="eyebrow">YOUR PRIVATE GAME ROOM</div><h2>Waiting for players</h2><p>{isOnlineRoom ? 'Players joining from other devices will appear here automatically.' : 'Preview room — not yet visible to other devices.'}</p></div><div className="room-code"><small>ROOM CODE</small><strong>{code}</strong><button onClick={() => void copyCode()}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</button></div></div>
        <div className="room-content"><div className="players-card"><div className="card-title"><span>PLAYERS <b>{mode === 'couples' ? `${players.length}/2` : `${players.length} joined`}</b></span><span className="waiting-dot">{isOnlineRoom ? 'LIVE ROOM' : 'PREVIEW'}</span></div>
          {players.map((p, i) => <div className="player-row" key={p.id}><span className="player-avatar" style={{ background: p.color }}>{p.name.slice(0,1).toUpperCase()}</span><span className="player-name">{p.name}<small>{p.isHost ? 'HOST' : 'PLAYER'} · {(p.category ?? 'male').toUpperCase()} · {(p.deckCategory ?? 'flirty').toUpperCase()}</small></span>{p.isHost && <Crown size={15} className="host-crown" />}{i === 0 && isHost && <span className="you-tag">YOU</span>}</div>)}
          {!isOnlineRoom && (mode !== 'couples' || players.length < 2) && <button className="add-player" onClick={addDemoPlayer}><Plus size={16} /> Add preview player</button>}
          <div className="room-hint"><Wifi size={14} /> {isOnlineRoom ? 'Realtime player updates are enabled.' : 'Connect Supabase to invite remote players.'}</div>
        </div>
        <div className="rules-card"><div className="card-title">GAME SETTINGS <ChevronDown size={15} /></div><div className="setting-row"><span>Game mode</span><b>{mode === 'couples' ? 'Couples' : 'Group'}</b></div><div className="setting-row"><span>Board</span><b>100 squares</b></div><div className="setting-row"><span>Card decks</span><b>Truth &amp; Dare</b></div><div className="setting-row"><span>Consent</span><b className="safe-setting"><ShieldCheck size={14} /> Pass any card</b></div>
          <button className="primary-btn full-btn" disabled={!isHost || !roomReady || busy} onClick={() => void startGame()}>{busy ? 'Starting…' : 'Start game'} <ArrowRight size={16} /></button>
          {!roomReady && <small className="waiting-help">Waiting for {mode === 'couples' ? 'one more player' : 'at least two more players'}.</small>}
          {!isHost && <small className="waiting-help">Only the host can start the game.</small>}
        </div></div>
        {notice && <p className="notice"><AudioLines size={15} /> {notice}</p>}
        </>}
      </section>}

      {screen === 'admin' && <AdminPanel onClose={() => setScreen('home')} />}

      <footer className="footer page-width"><span>AFTER HOURS © 2026</span><span>Adults only · Play kindly · Consent always · <button className="footer-admin-link" onClick={() => setScreen('admin')}>Admin</button></span></footer>
    </main>
  )
}
