import { useEffect, useMemo, useState } from 'react'
import { Check, Dice5, Flag, Heart, MessageCircle, SkipForward, Sparkles, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { initialCards } from '../data/cards'
import type { CardType, Player } from '../types/game'

type BoardCard = { id: string; type: CardType; category: string; prompt: string; target_category: string; player_category?: string | null; advances_turn?: boolean; clothing_penalty?: string | null }
type MoveState = {
  turn_index: number
  last_roll: number | null
  last_player_id: string | null
  winner_id: string | null
  last_move: { from: number; to: number; roll: number; event: string } | null
  active_card?: BoardCard | null
  pending_penalty?: boolean
  pending_clothing?: string | null
  clothing_removed?: Record<string, number>
}
type Props = { roomId: string | null; players: Player[] }
const jumps: Record<number, number> = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91, 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 }
const colors = ['#d86b9c', '#8b78e8', '#e4a45b', '#61b7a5', '#6d9ce8', '#d77d65']
const initial: MoveState = { turn_index: 0, last_roll: null, last_player_id: null, winner_id: null, last_move: null, active_card: null, pending_penalty: false }
const shuffle = (items: string[]) => [...items].sort(() => Math.random() - 0.5)

export default function GameBoard({ roomId, players }: Props) {
  const [game, setGame] = useState<MoveState>(initial)
  const [rolling, setRolling] = useState(false)
  const [previewPositions, setPreviewPositions] = useState<Record<string, number>>({})
  const [message, setMessage] = useState('The host has started the game. Good luck!')
  const [previewTurn, setPreviewTurn] = useState(0)
  const [userId, setUserId] = useState<string | null>(null)
  const [usedPreview, setUsedPreview] = useState<Record<string, string[]>>({})
  const [previewStreak, setPreviewStreak] = useState<Record<string, number>>({})
  const [previewClothingOrders] = useState<Record<string, string[]>>(() => Object.fromEntries(players.map(p => [p.id, shuffle(p.category === 'female' ? ['Blouse','Skirt','Bra','Panty'] : ['Shirt','Trouser','Vest','Boxer'])])))
  const [previewClothingRemoved, setPreviewClothingRemoved] = useState<Record<string, number>>({})
  const online = Boolean(roomId && supabase)
  const activePlayers = players
  const currentPlayer = activePlayers.length ? activePlayers[(online ? game.turn_index : previewTurn) % activePlayers.length] : undefined
  const winner = activePlayers.find(p => p.id === game.winner_id)
  const activeCard = game.active_card ?? null
  const boardRows = useMemo(() => Array.from({ length: 10 }, (_, row) => {
    const rank = 10 - row
    return Array.from({ length: 10 }, (_, col) => rank % 2 === 0 ? rank * 10 - col : (rank - 1) * 10 + col + 1)
  }), [])

  async function loadState() {
    if (!online || !supabase || !roomId) return
    const { data, error } = await supabase.from('game_rooms').select('game_state,status').eq('id', roomId).single()
    if (error) { setMessage(error.message); return }
    if (data?.game_state) setGame(data.game_state as MoveState)
    if (data?.status === 'finished') setMessage('The game has finished!')
  }

  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null))
  }, [])

  useEffect(() => {
    if (!online || !supabase || !roomId) return
    void loadState()
    const channel = supabase.channel(`game-state-${roomId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'game_rooms', filter: `id=eq.${roomId}` }, payload => {
        const next = payload.new as { game_state?: MoveState; status?: string }
        if (next.game_state) setGame(next.game_state)
        if (next.status === 'finished') setMessage('The game has finished!')
      }).subscribe()
    return () => { if (supabase) void supabase.removeChannel(channel) }
  }, [roomId, online])

  async function drawCard(type: CardType) {
    if (rolling || !currentPlayer || activeCard) return
    setRolling(true)
    try {
      if (online && supabase && roomId) {
        const { data, error } = await supabase.rpc('draw_game_card', { p_room_id: roomId, p_card_type: type })
        if (error) throw error
        const result = data as { empty?: boolean; prompt?: string; clothing_penalty?: string | null; message?: string }
        if (result.empty) {
          setMessage([result.message || 'That deck is empty.', result.clothing_penalty ? `Clothing penalty: ${result.clothing_penalty}.` : ''].filter(Boolean).join(' '))
        } else {
          setMessage(`${currentPlayer.name} drew a ${type} card.`)
        }
        await loadState()
      } else {
        const category = currentPlayer.deckCategory ?? 'flirty'
        const effectiveType = type === 'punishment' ? 'dare' : type
        if (type === 'punishment' && activePlayers.length < 3) {
          setPreviewTurn(v => (v + 1) % activePlayers.length)
          setMessage('The Couples punishment deck is empty. Add Male/Female punishment cards in Admin.')
          return
        }
        const deck = initialCards.filter(card => card.type === effectiveType && card.category === category)
        const key = `${effectiveType}:${category}`
        const used = usedPreview[key] ?? []
        const available = deck.filter(card => !used.includes(card.id))
        const pool = available.length ? available : deck
        if (!pool.length) {
          setMessage(type === 'punishment' ? 'The Couples punishment deck is empty. Add cards in Admin.' : 'This deck is empty.')
          if (type === 'punishment') setPreviewTurn(v => (v + 1) % activePlayers.length)
        } else {
          const card = pool[Math.floor(Math.random() * pool.length)]
          setUsedPreview(v => ({ ...v, [key]: available.length ? [...used, card.id] : [card.id] }))
          setGame(v => ({ ...v, active_card: { id: card.id, type: card.type, category: card.category, prompt: card.prompt, target_category: card.targetCategory, player_category: card.playerCategory, advances_turn: type === 'punishment', clothing_penalty: null } }))
          setMessage(`${currentPlayer.name} drew a ${type} card.`)
        }
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not draw a card.') }
    finally { setRolling(false) }
  }

  async function resolveCard(skip: boolean) {
    if (!activeCard || rolling) return
    setRolling(true)
    try {
      if (online && supabase && roomId) {
        const { error } = await supabase.rpc('resolve_game_card', { p_room_id: roomId, p_skip: skip })
        if (error) throw error
        setMessage(skip ? 'Card passed. No explanation needed.' : 'Card completed. Your turn continues.')
        await loadState()
      } else {
        setGame(v => ({ ...v, active_card: null }))
        if (activeCard.advances_turn) setPreviewTurn(v => (v + 1) % activePlayers.length)
        setMessage(skip ? 'Card passed. No explanation needed.' : 'Card completed.')
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not resolve this card.') }
    finally { setRolling(false) }
  }

  async function rollDice() {
    if (rolling || winner || !currentPlayer || activeCard || game.pending_penalty) return
    setRolling(true)
    try {
      if (online && supabase && roomId) {
        const { data, error } = await supabase.rpc('roll_game_turn', { p_room_id: roomId })
        if (error) throw error
        const result = data as { roll: number; event: string; extra_turn: boolean; winner_id: string | null; requires_card: boolean; clothing_penalty: string | null }
        setMessage(`${currentPlayer.name} rolled ${result.roll}: ${result.event}.${result.extra_turn ? ' Roll again!' : result.requires_card ? ' A punishment card is next.' : ''}`)
        if (result.requires_card) {
          const { data: cardResult, error: cardError } = await supabase.rpc('draw_game_card', { p_room_id: roomId, p_card_type: 'punishment' })
          if (cardError) throw cardError
          const card = cardResult as { empty?: boolean; clothing_penalty?: string | null; message?: string }
          if (card.empty) setMessage(`${result.event}. ${card.message || 'No punishment card is available.'} ${card.clothing_penalty ? `Clothing penalty: ${card.clothing_penalty}.` : ''}`)
        }
        await loadState()
      } else {
        const player = activePlayers[previewTurn % activePlayers.length]
        const roll = Math.floor(Math.random() * 6) + 1
        const from = previewPositions[player.id] ?? player.position ?? 0
        let to = from
        let event = ''
        if (from === 0) {
          if (roll === 6) {
            to = 1
            event = 'rolled a six and entered the board at square 1'
          } else {
            event = 'needs a six to enter the board'
          }
        } else {
          to = from + roll
          if (to > 100) to = from
          event = to === from ? 'needs an exact roll for 100' : jumps[to] ? (jumps[to] > to ? 'climbed a ladder' : 'slid down a snake') : 'moved forward'
          if (jumps[to] && to !== from) to = jumps[to]
        }
        const won = to === 100
        setPreviewPositions(v => ({ ...v, [player.id]: to }))
        let streak = roll === 6 ? 0 : (previewStreak[player.id] ?? 0) + 1
        let penaltyText = ''
        if (roll !== 6 && !won && streak >= 6 && activePlayers.length === 2) {
          const removed = previewClothingRemoved[player.id] ?? 0
          const order = previewClothingOrders[player.id] ?? []
          const clothing = order[removed]
          if (clothing) {
            penaltyText = ` Six consecutive non-six rolls: clothing penalty — ${clothing}.`
            setPreviewClothingRemoved(v => ({ ...v, [player.id]: removed + 1 }))
          } else {
            penaltyText = ' Clothing penalty order is complete.'
          }
          streak = 0
        }
        setPreviewStreak(v => ({ ...v, [player.id]: streak }))
        setGame(v => ({ ...v, last_roll: roll, last_player_id: player.id, winner_id: won ? player.id : null, last_move: { from, to, roll, event } }))
        setMessage(`${player.name} rolled ${roll}: ${event}.${roll === 6 && !won ? ' Roll again!' : penaltyText}${roll !== 6 && !won && activePlayers.length === 2 ? ' Couples punishment deck is empty; add cards in Admin.' : ''}`)
        if (roll !== 6 && !won) {
          if (activePlayers.length >= 3) {
            const category = player.deckCategory ?? 'flirty'
            const deck = initialCards.filter(card => card.type === 'dare' && card.category === category)
            const key = `dare:${category}`
            const used = usedPreview[key] ?? []
            const available = deck.filter(card => !used.includes(card.id))
            const pool = available.length ? available : deck
            if (pool.length) {
              const card = pool[Math.floor(Math.random() * pool.length)]
              setUsedPreview(v => ({ ...v, [key]: available.length ? [...used, card.id] : [card.id] }))
              setGame(v => ({ ...v, active_card: { id: card.id, type: card.type, category: card.category, prompt: card.prompt, target_category: card.targetCategory, player_category: card.playerCategory, advances_turn: true, clothing_penalty: null } }))
              setMessage(`${event}. Group punishment: a Dare card is ready.`)
            } else {
              setPreviewTurn(v => (v + 1) % activePlayers.length)
              setMessage('The Group Dare deck is empty. Add cards in Admin.')
            }
          } else {
            setPreviewTurn(v => (v + 1) % activePlayers.length)
          }
        }
      }
    } catch (error) {
      const detail = error && typeof error === 'object' && 'message' in error
        ? String((error as { message: unknown }).message)
        : error instanceof Error ? error.message : 'Unknown error';
      setMessage(`Could not roll the dice: ${detail}`)
    }
    finally { setRolling(false) }
  }

  const positions = (player: Player) => online ? player.position : (previewPositions[player.id] ?? player.position ?? 1)
  const myTurn = Boolean(currentPlayer && (!online || currentPlayer.userId === userId))
  const canAct = myTurn && !rolling && !winner && !activeCard && !game.pending_penalty

  return <div className="game-board-wrap">
    <div className="game-topline"><div><span className="eyebrow">THE GAME IS ON</span><h2>Snakes &amp; Ladders</h2><p>Reach square 100 with an exact roll. A six earns another turn.</p></div><span className="live-game-pill">{online ? 'LIVE ONLINE' : 'LOCAL PREVIEW'}</span></div>
    <div className="game-layout">
      <div className="board-grid" aria-label="100 square Snakes and Ladders board">
        {boardRows.flat().map(square => {
          const jump = jumps[square]
          const occupants = activePlayers.filter(p => positions(p) > 0 && positions(p) === square)
          return <div className={`board-cell ${jump ? (jump > square ? 'ladder-cell' : 'snake-cell') : ''} ${square === 100 ? 'finish-cell' : ''}`} key={square}>
            <small>{square}</small>{jump && <span className="jump-mark">{jump > square ? '↗' : '↘'} {jump}</span>}
            <div className="token-stack">{occupants.map(p => <span key={p.id} className="player-token" style={{ background: p.color }} title={p.name}>{p.name.slice(0,1).toUpperCase()}</span>)}</div>
          </div>
        })}
      </div>
      <aside className="game-sidebar">
        <div className="turn-card"><span className="field-label">CURRENT TURN</span><h3>{winner ? 'Winner!' : currentPlayer?.name ?? 'Waiting for players'}</h3><p>{winner ? `${winner.name} reached square 100.` : `Square ${currentPlayer && positions(currentPlayer) > 0 ? positions(currentPlayer) : 'Start (needs a 6)'}`}</p>
          <div className="dice-result">{game.last_roll ?? '⚄'}</div>
          <button className="primary-btn full-btn" onClick={() => void rollDice()} disabled={!canAct}><Dice5 size={18}/>{rolling ? 'Rolling…' : winner ? 'Game complete' : activeCard ? 'Resolve the card first' : game.pending_penalty ? 'Punishment pending' : online && !myTurn ? 'Waiting for your turn' : 'Roll dice'}</button>
          {online && <small className="waiting-help">Only the active player can roll or draw a card.</small>}
        </div>

        {activeCard ? <div className="active-card">
          <div className="active-card-top"><span>{activeCard.type.toUpperCase()} · {activeCard.category.toUpperCase()}</span><Sparkles size={16}/></div>
          <p>{activeCard.prompt}</p>
          <small>Target: {activeCard.target_category}{activeCard.clothing_penalty ? ` · Clothing penalty: ${activeCard.clothing_penalty}` : ''}</small>
          <div className="active-card-actions"><button className="primary-btn" disabled={rolling || !myTurn} onClick={()=>void resolveCard(false)}><Check size={15}/> Done</button><button className="secondary-btn" disabled={rolling || !myTurn} onClick={()=>void resolveCard(true)}><SkipForward size={15}/> Pass</button></div>
        </div> : <div className="draw-card-actions">
          {game.pending_penalty ? <>
            <div className="card-title">PUNISHMENT REQUIRED</div>
            <button className="primary-btn full-btn" disabled={rolling || !myTurn} onClick={()=>void drawCard('punishment')}><Zap size={15}/> Retry punishment draw</button>
            <small className="waiting-help">Resolve or pass this card before the next player can roll.</small>
          </> : <>
            <div className="card-title">OPTIONAL CARD DRAWS</div>
            <button className="secondary-btn full-btn" disabled={!canAct} onClick={()=>void drawCard('truth')}><MessageCircle size={15}/> Draw a Truth</button>
            <button className="secondary-btn full-btn" disabled={!canAct} onClick={()=>void drawCard('dare')}><Zap size={15}/> Draw a Dare</button>
            <small className="waiting-help">Every non-six roll automatically draws a punishment card (or a Dare in Group Mode).</small>
          </>}
        </div>}

        <div className="game-players-card"><div className="card-title">PLAYERS</div>{activePlayers.map((p,i) => <div className={currentPlayer?.id === p.id && !winner ? 'game-player active' : 'game-player'} key={p.id}><span className="player-token" style={{background:p.color || colors[i % colors.length]}}>{p.name.slice(0,1).toUpperCase()}</span><span>{p.name}<small>{positions(p) > 0 ? `Square ${positions(p)}` : 'At start · needs a 6'} · {p.deckCategory ?? 'Flirty'}</small></span>{winner?.id === p.id && <Flag size={15}/>}</div>)}</div>
        <div className="move-message"><Sparkles size={15}/>{message}</div>
        {game.pending_clothing && <div className="clothing-alert"><Heart size={15}/> Clothing penalty: <b>{game.pending_clothing}</b></div>}
        <small className="board-legend">↗ Ladders move you up · ↘ Snakes slide you down · Any card can be passed.</small>
      </aside>
    </div>
  </div>
}
