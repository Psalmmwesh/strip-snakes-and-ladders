import { useEffect, useMemo, useState } from 'react'
import { Dice5, Flag, RefreshCw, Sparkles } from 'lucide-react'
import { supabase } from '../lib/supabase'
import type { Player } from '../types/game'

type MoveState = { turn_index: number; last_roll: number | null; last_player_id: string | null; winner_id: string | null; last_move: { from: number; to: number; roll: number; event: string } | null }
type Props = { roomId: string | null; players: Player[]; isHost: boolean }
const jumps: Record<number, number> = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91, 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 }
const colors = ['#d86b9c', '#8b78e8', '#e4a45b', '#61b7a5', '#6d9ce8', '#d77d65']
const initial: MoveState = { turn_index: 0, last_roll: null, last_player_id: null, winner_id: null, last_move: null }

export default function GameBoard({ roomId, players, isHost }: Props) {
  const [game, setGame] = useState<MoveState>(initial)
  const [rolling, setRolling] = useState(false)
  const [previewPositions, setPreviewPositions] = useState<Record<string, number>>({})
  const [message, setMessage] = useState('The host has started the game. Good luck!')
  const [previewTurn, setPreviewTurn] = useState(0)
  const [userId, setUserId] = useState<string | null>(null)
  const online = Boolean(roomId && supabase)
  const activePlayers = players
  const currentPlayer = activePlayers.length ? activePlayers[(online ? game.turn_index : previewTurn) % activePlayers.length] : undefined
  const winner = activePlayers.find(p => p.id === game.winner_id)
  const boardRows = useMemo(() => Array.from({ length: 10 }, (_, row) => {
    const rank = 10 - row
    return Array.from({ length: 10 }, (_, col) => rank % 2 === 0 ? rank * 10 - col * 1 : (rank - 1) * 10 + col + 1)
  }), [])

  async function loadState() {
    if (!online || !supabase || !roomId) return
    const { data, error } = await supabase.from('game_rooms').select('game_state,status').eq('id', roomId).single()
    if (error) { setMessage(error.message); return }
    if (data?.game_state) setGame(data.game_state as MoveState)
    if (data?.status === 'finished') setMessage('The game has finished!')
  }
  useEffect(() => {\n    if (!supabase) return\n    void supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null))\n  }, [])\n\n  useEffect(() => {\n    if (!online || !supabase || !roomId) return
    void loadState()
    const channel = supabase.channel(`game-state-${roomId}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'game_rooms', filter: `id=eq.${roomId}` }, payload => {
        const next = payload.new as { game_state?: MoveState; status?: string }
        if (next.game_state) setGame(next.game_state)
        if (next.status === 'finished') setMessage('The game has finished!')
      }).subscribe()
    return () => { if (supabase) void supabase.removeChannel(channel) }
  }, [roomId, online])

  async function rollDice() {
    if (rolling || winner || !currentPlayer) return
    setRolling(true)
    try {
      if (online && supabase && roomId) {
        const { data, error } = await supabase.rpc('roll_game_turn', { p_room_id: roomId })
        if (error) throw error
        const result = data as { roll: number; from_position: number; to_position: number; event: string; extra_turn: boolean; winner_id: string | null }
        setMessage(`${currentPlayer.name} rolled ${result.roll}: ${result.event}.${result.extra_turn ? ' Roll again!' : ''}`)
        await loadState()
      } else {
        const player = activePlayers[previewTurn % activePlayers.length]
        const roll = Math.floor(Math.random() * 6) + 1
        const from = previewPositions[player.id] ?? player.position ?? 1
        let to = from + roll
        if (to > 100) to = from
        const event = to === from ? 'needs an exact roll for 100' : jumps[to] ? (jumps[to] > to ? 'climbed a ladder' : 'slid down a snake') : 'moved forward'
        if (jumps[to] && to !== from) to = jumps[to]
        const won = to === 100
        setPreviewPositions(v => ({ ...v, [player.id]: to }))
        setGame(v => ({ ...v, last_roll: roll, last_player_id: player.id, winner_id: won ? player.id : null, last_move: { from, to, roll, event } }))
        setMessage(`${player.name} rolled ${roll}: ${event}.${roll === 6 && !won ? ' Roll again!' : ''}`)
        if (roll !== 6 && !won) setPreviewTurn(v => (v + 1) % activePlayers.length)
      }
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not roll the dice.') }
    finally { setRolling(false) }
  }

  const positions = (player: Player) => online ? player.position : (previewPositions[player.id] ?? player.position ?? 1)
  const myTurn = Boolean(currentPlayer && (!online || currentPlayer.userId === userId))
  return <div className="game-board-wrap">
    <div className="game-topline"><div><span className="eyebrow">THE GAME IS ON</span><h2>Snakes &amp; Ladders</h2><p>Reach square 100 with an exact roll. A six earns another turn.</p></div><span className="live-game-pill">{online ? 'LIVE ONLINE' : 'LOCAL PREVIEW'}</span></div>
    <div className="game-layout">
      <div className="board-grid" aria-label="100 square Snakes and Ladders board">
        {boardRows.flat().map(square => {
          const jump = jumps[square]
          const occupants = activePlayers.filter(p => positions(p) === square)
          return <div className={`board-cell ${jump ? (jump > square ? 'ladder-cell' : 'snake-cell') : ''} ${square === 100 ? 'finish-cell' : ''}`} key={square}>
            <small>{square}</small>{jump && <span className="jump-mark">{jump > square ? '↗' : '↘'} {jump}</span>}
            <div className="token-stack">{occupants.map(p => <span key={p.id} className="player-token" style={{ background: p.color || colors[activePlayers.indexOf(p) % colors.length] }} title={p.name}>{p.name.slice(0,1).toUpperCase()}</span>)}</div>
          </div>
        })}
      </div>
      <aside className="game-sidebar">
        <div className="turn-card"><span className="field-label">CURRENT TURN</span><h3>{winner ? 'Winner!' : currentPlayer?.name ?? 'Waiting for players'}</h3><p>{winner ? `${winner.name} reached square 100.` : `Square ${currentPlayer ? positions(currentPlayer) : 1}`}</p>
          <div className="dice-result">{game.last_roll ?? '⚄'}</div>
          <button className="primary-btn full-btn" onClick={() => void rollDice()} disabled={rolling || Boolean(winner) || !currentPlayer || (online && !myTurn)}><Dice5 size={18}/>{rolling ? 'Rolling…' : winner ? 'Game complete' : online && !myTurn ? 'Waiting for your turn' : 'Roll dice'}</button>
          {online && <small className="waiting-help">Only the player whose turn it is can roll.</small>}
        </div>
        <div className="game-players-card"><div className="card-title">PLAYERS</div>{activePlayers.map((p,i) => <div className={currentPlayer?.id === p.id && !winner ? 'game-player active' : 'game-player'} key={p.id}><span className="player-token" style={{background:p.color || colors[i % colors.length]}}>{p.name.slice(0,1).toUpperCase()}</span><span>{p.name}<small>Square {positions(p)}</small></span>{winner?.id === p.id && <Flag size={15}/>}</div>)}</div>
        <div className="move-message"><Sparkles size={15}/>{message}</div>
        <small className="board-legend">↗ Ladders move you up · ↘ Snakes slide you down</small>
      </aside>
    </div>
  </div>
}
