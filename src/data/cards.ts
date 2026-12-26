import type { GameCard } from '../types/game'

// Starter sample cards for interface development. The complete reviewed decks
// remain in MEMORY.md and will be imported into the database in a later phase.
export const sampleCards: GameCard[] = [
  { id: 'flirty-01', category: 'flirty', prompt: 'Try your best pickup line on your partner.' },
  { id: 'flirty-02', category: 'flirty', prompt: 'Show your partner what you want to say using only emojis.' },
  { id: 'sexy-01', category: 'sexy', prompt: 'Give your partner a slow, affectionate massage, if you both want one.' },
  { id: 'sexy-02', category: 'sexy', prompt: 'Share an intimate idea you are curious about and talk about boundaries.' },
  { id: 'funny-01', category: 'funny', prompt: 'Do your funniest impression of someone in the room (keep it kind).' },
  { id: 'group-01', category: 'group', prompt: 'Everyone shares one harmless, funny confession.' },
]
