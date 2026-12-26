export type CardType = 'truth' | 'dare' | 'punishment'
export type DeckCategory = 'flirty' | 'sexy' | 'funny' | 'group'
export type ClothingCategory = 'male' | 'female'
export type CardTarget = 'self' | 'partner' | 'group' | 'choice'

export interface GameCard {
  id: string
  type: CardType
  category: DeckCategory | ClothingCategory
  prompt: string
  targetCategory: CardTarget
  playerCategory: ClothingCategory | null
  enabled: boolean
}
