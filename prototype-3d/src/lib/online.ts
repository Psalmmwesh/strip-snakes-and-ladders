import { supabase } from './supabase'

export type OnlineMode = 'couples' | 'group'
export type OnlineCategory = 'flirty' | 'sexy' | 'funny' | 'group'
export type OnlineRoom = {
  id: string
  code: string
  mode: OnlineMode
  host_id: string
  status: 'waiting' | 'playing' | 'finished'
  game_state: Record<string, any>
}
export type OnlinePlayer = {
  id: string
  user_id: string
  display_name: string
  clothing_category: 'male' | 'female'
  deck_category: OnlineCategory
  position: number
  consecutive_non_six: number
  is_host: boolean
  joined_at: string
}
export type OnlineSnapshot = { room: OnlineRoom; players: OnlinePlayer[] }

function client() {
  if (!supabase) throw new Error('Online play is not configured. Add the Supabase URL and anon/publishable key to prototype-3d/.env.local.')
  return supabase
}

export async function createOnlineRoom(code: string, mode: OnlineMode, name: string, clothing: 'male' | 'female', category: OnlineCategory) {
  const { data, error } = await client().rpc('create_game_room', {
    p_code: code, p_mode: mode, p_display_name: name,
    p_clothing_category: clothing, p_deck_category: category,
  })
  if (error) throw error
  return data as string
}

export async function joinOnlineRoom(code: string, name: string, clothing: 'male' | 'female', category: OnlineCategory) {
  const { data, error } = await client().rpc('join_game_room', {
    p_code: code.toUpperCase(), p_display_name: name,
    p_clothing_category: clothing, p_deck_category: category,
  })
  if (error) throw error
  return data as string
}

export async function loadOnlineRoom(roomId: string): Promise<OnlineSnapshot> {
  const db = client()
  const [roomResult, playersResult] = await Promise.all([
    db.from('game_rooms').select('id,code,mode,host_id,status,game_state').eq('id', roomId).single(),
    db.from('game_players').select('id,user_id,display_name,clothing_category,deck_category,position,consecutive_non_six,is_host,joined_at').eq('room_id', roomId).order('joined_at').order('id'),
  ])
  if (roomResult.error) throw roomResult.error
  if (playersResult.error) throw playersResult.error
  return { room: roomResult.data as OnlineRoom, players: (playersResult.data ?? []) as OnlinePlayer[] }
}

export function subscribeOnlineRoom(roomId: string, onChange: () => void) {
  const db = client()
  return db.channel(`3d-room-${roomId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'game_rooms', filter: `id=eq.${roomId}` }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'game_players', filter: `room_id=eq.${roomId}` }, onChange)
    .subscribe()
}

export async function startOnlineGame(roomId: string) {
  const { error } = await client().rpc('start_game', { p_room_id: roomId })
  if (error) throw error
}

export async function rollOnlineTurn(roomId: string) {
  const { data, error } = await client().rpc('roll_game_turn', { p_room_id: roomId })
  if (error) throw error
  return data as { roll: number; from_position: number; to_position: number; event: string; extra_turn: boolean; winner_id: string | null; requires_card: boolean; clothing_penalty: string | null }
}

export async function drawOnlineCard(roomId: string, type: 'truth' | 'dare' | 'punishment') {
  const { data, error } = await client().rpc('draw_game_card', { p_room_id: roomId, p_card_type: type })
  if (error) throw error
  return data as { id?: string; type?: string; category?: string; prompt?: string; advances_turn?: boolean; empty?: boolean; message?: string; clothing_penalty?: string | null }
}

export async function resolveOnlineCard(roomId: string, passed: boolean) {
  const { error } = await client().rpc('resolve_game_card', { p_room_id: roomId, p_skip: passed })
  if (error) throw error
}

export async function resetOnlineGame(roomId: string) {
  const { error } = await client().rpc('reset_game', { p_room_id: roomId })
  if (error) throw error
}

export async function removeOnlineChannel(channel: ReturnType<typeof subscribeOnlineRoom>) {
  if (supabase) await supabase.removeChannel(channel)
}
