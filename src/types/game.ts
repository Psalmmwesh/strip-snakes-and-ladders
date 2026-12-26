export type GameMode = 'couples' | 'group'
export type DeckCategory = 'flirty' | 'sexy' | 'funny' | 'group'
export type ClothingCategory = 'male' | 'female'
export type CardType = 'truth' | 'dare' | 'punishment'
export type CardTarget = 'self' | 'partner' | 'group' | 'choice'

export interface Player {
  id: string
  userId?: string
  name: string
  color: string
  category?: ClothingCategory
  deckCategory?: DeckCategory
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
  type: CardType
  category: DeckCategory | ClothingCategory
  prompt: string
  targetCategory: CardTarget
  playerCategory: ClothingCategory | null
  enabled: boolean
}

export interface ActiveGameCard extends GameCard {
  advancesTurn?: boolean
  clothingPenalty?: string | null
}
