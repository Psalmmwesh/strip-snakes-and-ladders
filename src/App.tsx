import { useMemo, useState } from 'react'
import { ArrowRight, AudioLines, Check, ChevronDown, Copy, Crown, Dice5, Heart, Link2, LockKeyhole, Plus, ShieldCheck, Sparkles, Users, Wifi, WifiOff } from 'lucide-react'
import { isSupabaseConfigured } from './lib/supabase'
import type { DeckCategory, GameMode, Player } from './types/game'

type Screen = 'home' | 'setup' | 'room'
const colors = ['#d86b9c', '#8b78e8', '#e4a45b', '#61b7a5', '#6d9ce8', '#d77d65']

function makeCode() {
  return Math.random().toString(36).slice(2, 6).toUpperCase()
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [mode, setMode] = useState<GameMode>('couples')
  const [playerName, setPlayerName] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [category, setCategory] = useState<DeckCategory>('flirty')
  const [players, setPlayers] = useState<Player[]>([])
  const [code, setCode] = useState('')
  const [copied, setCopied] = useState(false)
  const [notice, setNotice] = useState('')

  const canCreate = playerName.trim().length >= 2
  const roomReady = useMemo(() => players.length >= (mode === 'couples' ? 2 : 3), [players.length, mode])

  function createRoom() {
    if (!canCreate) return
    const nextCode = makeCode()
    setCode(nextCode)
    setPlayers([{ id: 'local-host', name: playerName.trim(), color: colors[0], category: mode === 'group' ? 'male' : undefined, position: 1, consecutiveNonSix: 0, isHost: true }])
    setNotice('Room preview created. Connect Supabase to enable real online rooms.')
    setScreen('room')
  }

  function joinPreview() {
    if (playerName.trim().length < 2 || roomCode.trim().length < 4) return
    setCode(roomCode.trim().toUpperCase())
    setPlayers([{ id: 'local-guest', name: playerName.trim(), color: colors[1], position: 1, consecutiveNonSix: 0 }])
    setNotice('Join flow preview. Online room lookup will be enabled after Supabase is configured.')
    setScreen('room')
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      setNotice('Copy is unavailable in this browser. Share the room code manually.')
    }
  }

  function addDemoPlayer() {
    if (players.length >= (mode === 'couples' ? 2 : 6)) return
    const n = players.length + 1
    setPlayers(current => [...current, {
      id: `preview-${n}`, name: `Player ${n}`, color: colors[(n - 1) % colors.length],
      category: mode === 'group' ? 'female' : undefined, position: 1, consecutiveNonSix: 0,
    }])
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
            {isSupabaseConfigured ? 'Backend configured' : 'Preview mode'}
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
          <div className="trust-row"><span><Users size={15} /> 2–6 players</span><i /> <span><Wifi size={15} /> Online-ready</span><i /> <span><ShieldCheck size={15} /> Consent first</span></div>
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
                <span className="mode-icon"><Users size={20} /></span><b>Group mode</b><small>Bring the whole crew</small><em>3–6 players</em>
              </button>
            </div>
            <button className="primary-btn full-btn" disabled={!canCreate} onClick={createRoom}>Create online room <ArrowRight size={17} /></button>
          </div>
          <div className="join-card">
            <div className="join-icon"><Link2 size={19} /></div><h3>Joining a room?</h3><p>Enter the invite code shared by your host.</p>
            <label className="field-label">ROOM CODE</label>
            <input className="text-input code-input" value={roomCode} onChange={e => setRoomCode(e.target.value.toUpperCase().slice(0, 6))} placeholder="e.g. A7KQ" maxLength={6} />
            <button className="secondary-btn full-btn" disabled={!canCreate || roomCode.trim().length < 4} onClick={joinPreview}>Join room <ArrowRight size={16} /></button>
            <small className="privacy-note"><LockKeyhole size={12} /> Only share your code with people you trust.</small>
          </div>
        </div>
      </section>}

      {screen === 'room' && <section className="panel page-width room-panel">
        <button className="back-link" onClick={() => setScreen('setup')}>← Back to setup</button>
        <div className="room-header"><div><div className="eyebrow">YOUR PRIVATE GAME ROOM</div><h2>Waiting for players</h2><p>Share the invite code to bring everyone in.</p></div><div className="room-code"><small>ROOM CODE</small><strong>{code}</strong><button onClick={copyCode}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy'}</button></div></div>
        <div className="room-content"><div className="players-card"><div className="card-title"><span>PLAYERS <b>{players.length}/{mode === 'couples' ? 2 : 6}</b></span><span className="waiting-dot">WAITING</span></div>
          {players.map((p, i) => <div className="player-row" key={p.id}><span className="player-avatar" style={{ background: p.color }}>{p.name.slice(0,1).toUpperCase()}</span><span className="player-name">{p.name}<small>{p.isHost ? 'HOST' : 'PLAYER'}</small></span>{p.isHost && <Crown size={15} className="host-crown" />}{i === 0 && <span className="you-tag">YOU</span>}</div>)}
          {players.length < (mode === 'couples' ? 2 : 6) && <button className="add-player" onClick={addDemoPlayer}><Plus size={16} /> Add preview player</button>}
          <div className="room-hint"><Wifi size={14} /> Invite friends using the code above.</div>
        </div>
        <div className="rules-card"><div className="card-title">GAME SETTINGS <ChevronDown size={15} /></div><div className="setting-row"><span>Game mode</span><b>{mode === 'couples' ? 'Couples' : 'Group'}</b></div><div className="setting-row"><span>Board</span><b>100 squares</b></div><div className="setting-row"><span>Card decks</span><b>Truth &amp; Dare</b></div><div className="setting-row"><span>Consent</span><b className="safe-setting"><ShieldCheck size={14} /> Pass any card</b></div>
          <div className="category-select"><label className="field-label">YOUR GROUP DECK</label><select value={category} onChange={e => setCategory(e.target.value as DeckCategory)}><option value="flirty">Flirty</option><option value="sexy">Sexy</option><option value="funny">Funny</option><option value="group">Group</option></select></div>
          <button className="primary-btn full-btn" disabled={!roomReady} onClick={() => setNotice('The live board and synchronized turns are the next development milestone.')}>Start game <ArrowRight size={16} /></button>
          {!roomReady && <small className="waiting-help">Waiting for {mode === 'couples' ? 'one more player' : 'at least two more players'}.</small>}
        </div></div>
        {notice && <p className="notice"><AudioLines size={15} /> {notice}</p>}
      </section>}

      <footer className="footer page-width"><span>AFTER HOURS © 2026</span><span>Adults only · Play kindly · Consent always</span></footer>
    </main>
  )
}
