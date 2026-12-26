export type GameMode = 'couples' | 'group'
export type DeckCategory = 'flirty' | 'sexy' | 'funny' | 'group'
export type ClothingCategory = 'male' | 'female'

export interface Player {
  id: string
  userId?: string
  name: string
  color: string
  category?: ClothingCategory
  position: number
  consecutiveNonSix: number
  isHost?: boolean
  isConnected?: boolean
}

export interface GameRoom {
  id: string
  code: string
  mode: GameMode
  hostId: string
  status: 'waiting' | 'playing' | 'finished'
  players: Player[]
}

export interface GameCard {
  id: string
  category: DeckCategory
  prompt: string
}
