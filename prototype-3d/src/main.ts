import {
  ArcRotateCamera, Color3, Color4, DynamicTexture, Engine,
  HemisphericLight, MeshBuilder, PBRMaterial, Scene, StandardMaterial, Vector3,
} from '@babylonjs/core'
import { initialCards } from './data/cards'
import './style.css'

type CardType = 'truth' | 'dare' | 'punishment'
type DeckCategory = 'flirty' | 'sexy' | 'funny' | 'group'
type Card = typeof initialCards[number]
type Player = { name: string; position: number; mesh: ReturnType<typeof MeshBuilder.CreateCapsule> | null; streak: number; clothingRemoved: number; clothingOrder: string[] }

const root = document.querySelector<HTMLDivElement>('#app')
if (!root) throw new Error('App root not found')

root.innerHTML = `
  <header class="topbar">
    <div><span class="eyebrow">AFTER HOURS</span><h1>THE ANCIENT ARENA</h1></div>
    <div class="status"><span class="status-dot"></span> LOCAL PROTOTYPE</div><button id="setupButton" class="secondary">NEW GAME</button>
  </header>
  <main class="stage">
    <canvas id="renderCanvas" aria-label="Interactive 3D Snakes and Ladders arena"></canvas>
    <section class="hud">
      <div class="turn-card"><span class="eyebrow">CURRENT TURN</span><strong id="turnName">Player 1</strong><span id="turnHint">At start · needs a 6</span></div>
      <div class="players" id="players"></div>
      <div class="action-card">
        <div class="dice-face" id="diceFace">⚄</div>
        <button id="rollButton">ROLL DICE</button>
        <p id="message" aria-live="polite">Welcome to the arena. Roll a six to begin.</p>
      </div>
      <div class="card-tools">
        <label for="deckCategory">TRUTH & DARE DECK</label>
        <select id="deckCategory"><option value="flirty">Flirty</option><option value="sexy">Sexy</option><option value="funny">Funny</option><option value="group">Group</option></select>
        <div class="card-buttons"><button id="truthButton" class="secondary">DRAW TRUTH</button><button id="dareButton" class="secondary">DRAW DARE</button></div>
      </div>
      <div class="card-modal" id="cardModal" hidden>
        <div class="card-modal-top"><span id="cardType">TRUTH · FLIRTY</span><span>18+ · CONSENT FIRST</span></div>
        <p id="cardPrompt"></p>
        <small>Any card can be passed. No explanation required.</small>
        <div class="card-buttons"><button id="doneCard">DONE</button><button id="passCard" class="secondary">PASS</button></div>
      </div>
    </section>
    <div class="camera-hint">DRAG TO ORBIT · SCROLL TO ZOOM</div>
  </main>
  <div class="setup-overlay" id="setupOverlay"><section class="setup-panel"><h2>Set up local game</h2><label>Mode <select id="modeSelect"><option value="couples">Couples · 2 players</option><option value="group">Group · 3+ players</option></select></label><div id="setupPlayers"></div><button id="addPlayer" class="secondary">ADD PLAYER</button><button id="startGame">START GAME</button><p id="setupError" aria-live="polite"></p></section></div>
  <footer><span>100 SQUARES · SNAKES & LADDERS</span><span>TRUTH & DARE · LOCAL PLAY</span></footer>
`

const canvas = document.querySelector<HTMLCanvasElement>('#renderCanvas')!
const engine = new Engine(canvas, true, { antialias: true, adaptToDeviceRatio: true })
const scene = new Scene(engine)
scene.clearColor = new Color4(0.035, 0.065, 0.055, 1)

const camera = new ArcRotateCamera('arena-camera', -Math.PI / 2.15, 1.05, 24, new Vector3(0, 0, 0), scene)
camera.lowerRadiusLimit = 13
camera.upperRadiusLimit = 34
camera.lowerBetaLimit = 0.45
camera.upperBetaLimit = 1.42
camera.wheelDeltaPercentage = 0.01
camera.panningSensibility = 65
camera.attachControl(canvas, true)

const hemi = new HemisphericLight('soft-sky-light', new Vector3(0, 1, 0), scene)
hemi.intensity = 0.9
const warm = new HemisphericLight('warm-fill', new Vector3(-0.5, 1, -0.3), scene)
warm.diffuse = new Color3(1, 0.78, 0.52)
warm.intensity = 0.35

const ground = MeshBuilder.CreateGround('arena-ground', { width: 44, height: 44 }, scene)
const groundMat = new PBRMaterial('moss-stone', scene)
groundMat.albedoColor = new Color3(0.12, 0.19, 0.15)
groundMat.roughness = 0.95
ground.material = groundMat

const boardBase = MeshBuilder.CreateBox('board-foundation', { width: 12.8, depth: 12.8, height: 0.55 }, scene)
boardBase.position.y = 0.25
const baseMat = new PBRMaterial('dark-carved-stone', scene)
baseMat.albedoColor = new Color3(0.24, 0.22, 0.16)
baseMat.roughness = 0.86
boardBase.material = baseMat

const tileMaterials: StandardMaterial[] = []
const tileColors = [new Color3(0.63, 0.55, 0.36), new Color3(0.34, 0.48, 0.39), new Color3(0.58, 0.42, 0.27), new Color3(0.39, 0.43, 0.38)]
for (let i = 0; i < tileColors.length; i++) {
  const mat = new StandardMaterial(`tile-tone-${i}`, scene)
  mat.diffuseColor = tileColors[i]
  mat.specularColor = new Color3(0.12, 0.12, 0.12)
  tileMaterials.push(mat)
}

const tileSize = 1.18
const gap = 0.055
function squarePosition(square: number): Vector3 {
  const row = Math.floor((square - 1) / 10)
  const colInRow = (square - 1) % 10
  const col = row % 2 === 0 ? colInRow : 9 - colInRow
  return new Vector3((col - 4.5) * (tileSize + gap), 0.62, (4.5 - row) * (tileSize + gap))
}

for (let n = 1; n <= 100; n++) {
  const tile = MeshBuilder.CreateBox(`square-${n}`, { width: tileSize, depth: tileSize, height: 0.22 }, scene)
  tile.position = squarePosition(n)
  tile.material = tileMaterials[(Math.floor((n - 1) / 10) + (n % 3 === 0 ? 1 : 0)) % tileMaterials.length]
  const label = MeshBuilder.CreatePlane(`number-label-${n}`, { width: 0.56, height: 0.34 }, scene)
  label.position = new Vector3(tile.position.x, 0.755, tile.position.z)
  label.rotation.x = -Math.PI / 2
  const texture = new DynamicTexture(`number-texture-${n}`, { width: 128, height: 80 }, scene, false)
  texture.hasAlpha = true
  const context = texture.getContext()
  context.clearRect(0, 0, 128, 80)
  context.fillStyle = '#211e16'
  context.font = 'bold 46px Georgia'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(String(n), 64, 40)
  texture.update()
  const plaque = new StandardMaterial(`plaque-${n}`, scene)
  plaque.diffuseTexture = texture
  plaque.emissiveColor = new Color3(0.22, 0.2, 0.15)
  plaque.disableLighting = true
  label.material = plaque
}

const snakes: Record<number, number> = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 }
const ladders: Record<number, number> = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 }
const snakeMat = new StandardMaterial('jade-snake-material', scene)
snakeMat.diffuseColor = new Color3(0.12, 0.42, 0.29)
const ladderMat = new StandardMaterial('aged-gold-ladder-material', scene)
ladderMat.diffuseColor = new Color3(0.78, 0.56, 0.22)

for (const [fromText, to] of Object.entries(snakes)) {
  const from = Number(fromText)
  const a = squarePosition(from).add(new Vector3(0, 0.45, 0))
  const b = squarePosition(to).add(new Vector3(0, 0.45, 0))
  const mid = Vector3.Lerp(a, b, 0.5).add(new Vector3(0, 0.55, 0))
  const path = [a, Vector3.Lerp(a, mid, 0.5), mid, Vector3.Lerp(mid, b, 0.5), b]
  const body = MeshBuilder.CreateTube(`giant-snake-${from}`, { path, radius: 0.16, tessellation: 10 }, scene)
  body.material = snakeMat
  const head = MeshBuilder.CreateSphere(`snake-head-${from}`, { diameter: 0.42, segments: 12 }, scene)
  head.position = a
  head.material = snakeMat
}
for (const [fromText, to] of Object.entries(ladders)) {
  const from = Number(fromText)
  const a = squarePosition(from).add(new Vector3(0, 0.38, 0))
  const b = squarePosition(to).add(new Vector3(0, 0.38, 0))
  const direction = b.subtract(a).normalize()
  const side = new Vector3(-direction.z, 0, direction.x).normalize().scale(0.22)
  for (const offset of [-1, 1]) {
    const railPath = [a.add(side.scale(offset)), b.add(side.scale(offset))]
    const rail = MeshBuilder.CreateTube(`ladder-rail-${from}-${offset}`, { path: railPath, radius: 0.055, tessellation: 8 }, scene)
    rail.material = ladderMat
  }
  for (let step = 1; step <= 7; step++) {
    const point = Vector3.Lerp(a, b, step / 8)
    const rung = MeshBuilder.CreateBox(`ladder-rung-${from}-${step}`, { width: 0.48, height: 0.07, depth: 0.09 }, scene)
    rung.position = point
    rung.rotation.y = Math.atan2(direction.x, direction.z)
    rung.material = ladderMat
  }
}

// A physical-looking 3D die. The displayed result remains the local game result;
// the animation is presentation only and does not calculate the roll.
const die = MeshBuilder.CreateBox('rolling-die', { size: 0.92 }, scene)
die.position = new Vector3(8.1, 0.95, 0.2)
const dieMat = new PBRMaterial('ivory-die-material', scene)
dieMat.albedoColor = new Color3(0.91, 0.87, 0.75)
dieMat.roughness = 0.34
die.material = dieMat
const pipMat = new StandardMaterial('die-pip-material', scene)
pipMat.diffuseColor = new Color3(0.12, 0.12, 0.1)
const topPips: [number, number, number][] = [[0, 0.47, 0]]
for (const [index, point] of topPips.entries()) {
  const pip = MeshBuilder.CreateSphere(`die-top-pip-${index}`, { diameter: 0.12, segments: 10 }, scene)
  pip.parent = die
  pip.position = new Vector3(point[0], point[1], point[2])
  pip.material = pipMat
}
// Matching opposite-face values on the remaining five sides.
const sidePips: [number, [number, number, number][]][] = [
  [6, [[-0.27,-0.47,-0.27],[0.27,-0.47,-0.27],[-0.27,-0.47,0],[0.27,-0.47,0],[-0.27,-0.47,0.27],[0.27,-0.47,0.27]]],
  [2, [[-0.27,-0.27,0.47],[0.27,0.27,0.47]]],
  [5, [[-0.27,-0.27,-0.47],[0.27,-0.27,-0.47],[0,0,-0.47],[-0.27,0.27,-0.47],[0.27,0.27,-0.47]]],
  [3, [[0.47,-0.27,-0.27],[0.47,0,0],[0.47,0.27,0.27]]],
  [4, [[-0.47,-0.27,-0.27],[-0.47,0.27,-0.27],[-0.47,-0.27,0.27],[-0.47,0.27,0.27]]],
]
for (const [face, points] of sidePips) {
  for (const [index, point] of points.entries()) {
    const pip = MeshBuilder.CreateSphere(`die-side-pip-${face}-${index}`, { diameter: 0.12, segments: 10 }, scene)
    pip.parent = die
    pip.position = new Vector3(point[0], point[1], point[2])
    pip.material = pipMat
  }
}

async function animateDie(result: number) {
  const targetRotations: Record<number, Vector3> = {
    1: new Vector3(0, 0, 0),
    2: new Vector3(-Math.PI / 2, 0, 0),
    3: new Vector3(0, 0, Math.PI / 2),
    4: new Vector3(0, 0, -Math.PI / 2),
    5: new Vector3(Math.PI / 2, 0, 0),
    6: new Vector3(Math.PI, 0, 0),
  }
  const start = die.rotation.clone()
  const end = targetRotations[result].add(new Vector3(Math.PI * 4, Math.PI * 4, Math.PI * 4))
  const began = performance.now()
  await new Promise<void>(resolve => {
    const tick = () => {
      const t = Math.min(1, (performance.now() - began) / 760)
      const eased = 1 - Math.pow(1 - t, 3)
      die.rotation.copyFrom(Vector3.Lerp(start, end, eased))
      die.position.y = 0.95 + Math.sin(t * Math.PI) * 0.6
      if (t < 1) requestAnimationFrame(tick)
      else {
        die.rotation.copyFrom(targetRotations[result])
        die.position.y = 0.95
        resolve()
      }
    }
    requestAnimationFrame(tick)
  })
}

// Ancient ruin pillars and simple environmental framing.
for (const x of [-7.5, 7.5]) for (const z of [-7.5, 7.5]) {
  const pillar = MeshBuilder.CreateCylinder('ruin-pillar', { height: 3.8, diameter: 0.75, tessellation: 8 }, scene)
  pillar.position = new Vector3(x, 1.9, z)
  const stone = new PBRMaterial('pillar-stone', scene)
  stone.albedoColor = new Color3(0.32, 0.31, 0.25)
  stone.roughness = 0.92
  pillar.material = stone
}

const playerColors = ['#d9402e','#328bd5','#55a85c','#e4a93c','#a66cdb','#36b9b2']
const clothingOptions = [['Shirt','Trouser','Vest','Boxer'], ['Blouse','Skirt','Bra','Panty']]
function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}
type SetupPlayer = { name: string; category: DeckCategory; clothing: number }
type Mode = 'couples' | 'group'
let mode: Mode = 'couples'
let players: (Player & { category: DeckCategory })[] = []
const setupOverlay = document.querySelector<HTMLElement>('#setupOverlay')!
const modeSelect = document.querySelector<HTMLSelectElement>('#modeSelect')!
const setupPlayers = document.querySelector<HTMLElement>('#setupPlayers')!
const addPlayer = document.querySelector<HTMLButtonElement>('#addPlayer')!
let setupDraft: SetupPlayer[] = []
function readDraft() {
  setupDraft = Array.from(setupPlayers.querySelectorAll<HTMLElement>('.setup-player')).map((row, i) => ({
    name: row.querySelector<HTMLInputElement>('input')?.value.trim() || `Player ${i + 1}`,
    category: (row.querySelector<HTMLSelectElement>('.category')?.value || 'flirty') as DeckCategory,
    clothing: Number(row.querySelector<HTMLSelectElement>('.clothing')?.value || 0),
  }))
}
function renderSetup() {
  const group = modeSelect.value === 'group'
  setupPlayers.replaceChildren()
  setupDraft.forEach((p, i) => {
    const row = document.createElement('div')
    row.className = 'setup-player'
    row.innerHTML = `<label>Player ${i + 1} <input maxlength="24" aria-label="Player ${i + 1} name"></label>
      ${group ? '<label>Dare category <select class="category"><option value="flirty">Flirty</option><option value="sexy">Sexy</option><option value="funny">Funny</option><option value="group">Group</option></select></label>' : '<label>Clothing deck <select class="clothing"><option value="0">Male</option><option value="1">Female</option></select></label>'}
      ${group && i >= 3 ? '<button class="secondary remove-player">REMOVE</button>' : ''}`
    row.querySelector<HTMLInputElement>('input')!.value = p.name
    const category = row.querySelector<HTMLSelectElement>('.category')
    const clothing = row.querySelector<HTMLSelectElement>('.clothing')
    if (category) category.value = p.category
    if (clothing) clothing.value = String(p.clothing)
    row.querySelector('button')?.addEventListener('click', () => { readDraft(); setupDraft.splice(i, 1); renderSetup() })
    setupPlayers.appendChild(row)
  })
  addPlayer.hidden = !group
}
function openSetup() {
  setupDraft = players.length ? players.map(p => ({ name: p.name, category: p.category, clothing: p.clothingOrder[0] && clothingOptions[1].includes(p.clothingOrder[0]) ? 1 : 0 })) :
    [0, 1].map(i => ({ name: `Player ${i + 1}`, category: 'flirty', clothing: i }))
  modeSelect.value = mode
  renderSetup()
  setupOverlay.hidden = false
}
modeSelect.addEventListener('change', () => {
  readDraft()
  if (modeSelect.value === 'group') while (setupDraft.length < 3) setupDraft.push({ name: `Player ${setupDraft.length + 1}`, category: 'flirty', clothing: 0 })
  else setupDraft = setupDraft.slice(0, 2)
  renderSetup()
})
addPlayer.addEventListener('click', () => {
  readDraft()
  setupDraft.push({ name: `Player ${setupDraft.length + 1}`, category: 'flirty', clothing: 0 })
  renderSetup()
})
function createToken(p: Player, index: number) {
  const token = MeshBuilder.CreateCapsule(`player-token-${index + 1}`, { height: 0.9, radius: 0.28 }, scene)
  token.position = new Vector3(-5.5 + (index % 10) * 0.45, 1.35, 6.1 + Math.floor(index / 10) * 0.5)
  const mat = new PBRMaterial(`player-material-${index + 1}`, scene)
  mat.albedoColor = Color3.FromHexString(playerColors[index % playerColors.length])
  mat.metallic = 0.08; mat.roughness = 0.42
  token.material = mat; p.mesh = token
}
document.querySelector('#startGame')!.addEventListener('click', () => {
  readDraft()
  if (setupDraft.length < (modeSelect.value === 'group' ? 3 : 2)) return
  players.forEach(p => { p.mesh?.material?.dispose(); p.mesh?.dispose() })
  mode = modeSelect.value as Mode
  players = setupDraft.map(p => ({ name: p.name, category: p.category, position: 0, mesh: null, streak: 0, clothingRemoved: 0, clothingOrder: shuffle(clothingOptions[p.clothing] || clothingOptions[0]) }))
  players.forEach(createToken)
  activePlayer = 0; rolling = false; finished = false; activeCard = null; usedCards = {}; cardAdvancesTurn = false
  cardModal.hidden = true; setupOverlay.hidden = true
  message.textContent = 'Welcome to the arena. Roll a six to begin.'
  diceFace.textContent = '🎲'
  renderHud()
})
document.querySelector('#setupButton')!.addEventListener('click', () => { if (!rolling && !activeCard) openSetup() })

const turnName = document.querySelector<HTMLElement>('#turnName')!
const turnHint = document.querySelector<HTMLElement>('#turnHint')!
const message = document.querySelector<HTMLElement>('#message')!
const diceFace = document.querySelector<HTMLElement>('#diceFace')!
const playersPanel = document.querySelector<HTMLElement>('#players')!
const rollButton = document.querySelector<HTMLButtonElement>('#rollButton')!
const truthButton = document.querySelector<HTMLButtonElement>('#truthButton')!
const dareButton = document.querySelector<HTMLButtonElement>('#dareButton')!
const deckCategory = document.querySelector<HTMLSelectElement>('#deckCategory')!
const cardModal = document.querySelector<HTMLDivElement>('#cardModal')!
const cardType = document.querySelector<HTMLElement>('#cardType')!
const cardPrompt = document.querySelector<HTMLElement>('#cardPrompt')!
const doneCard = document.querySelector<HTMLButtonElement>('#doneCard')!
const passCard = document.querySelector<HTMLButtonElement>('#passCard')!

let activePlayer = 0
let rolling = false
let finished = false
let activeCard: Card | null = null
let cardAdvancesTurn = false
let usedCards: Record<string, string[]> = {}

function renderHud() {
  const player = players[activePlayer]
  turnName.textContent = player.name
  turnHint.textContent = player.position === 0 ? 'At start · needs a 6' : `Square ${player.position} · ${player.streak}/6 non-sixes`
  playersPanel.replaceChildren()
  players.forEach((p, i) => {
    const row = document.createElement('div'); row.className = 'player-row' + (i === activePlayer ? ' active' : '')
    const swatch = document.createElement('span'); swatch.className = 'swatch'; swatch.style.background = playerColors[i % playerColors.length]
    const name = document.createElement('span'); name.textContent = p.name
    const score = document.createElement('b'); score.textContent = p.position === 0 ? 'START' : p.position + '/100'
    row.append(swatch, name, score); playersPanel.appendChild(row)
  })
  ;(document.querySelector('#setupButton') as HTMLButtonElement).disabled = rolling || Boolean(activeCard)
  rollButton.disabled = rolling || finished || Boolean(activeCard)
  truthButton.disabled = rolling || finished || Boolean(activeCard)
  dareButton.disabled = rolling || finished || Boolean(activeCard)
}

function moveToken(index: number) {
  const p = players[index]
  if (!p.mesh) return
  if (p.position === 0) {
    p.mesh.position = new Vector3(-5.5 + (index % 10) * 0.45, 1.35, 6.1 + Math.floor(index / 10) * 0.5)
  } else {
    const target = squarePosition(p.position)
    p.mesh.position = new Vector3(target.x + ((index % 5) - 2) * 0.11, 1.25, target.z)
  }
}

async function animateTraversal(index: number, fromSquare: number, toSquare: number, kind: 'snake' | 'ladder') {
  const mesh = players[index].mesh
  if (!mesh) return
  const offset = index === 0 ? -0.2 : 0.2
  const from = squarePosition(fromSquare)
  const to = squarePosition(toSquare)
  const start = new Vector3(from.x + offset, 1.25, from.z)
  const finish = new Vector3(to.x + offset, 1.25, to.z)
  const began = performance.now()
  const duration = kind === 'ladder' ? 1050 : 900
  await new Promise<void>(resolve => {
    const tick = () => {
      const t = Math.min(1, (performance.now() - began) / duration)
      const eased = t * t * (3 - 2 * t)
      const point = Vector3.Lerp(start, finish, eased)
      if (kind === 'ladder') {
        point.y += Math.sin(t * Math.PI) * 0.9
        mesh.rotation.z = Math.sin(t * Math.PI * 8) * 0.08
      } else {
        point.y += Math.sin(t * Math.PI) * 0.42
        point.x += Math.sin(t * Math.PI * 5) * 0.12
        mesh.rotation.z = Math.sin(t * Math.PI * 5) * 0.14
      }
      mesh.position.copyFrom(point)
      if (t < 1) requestAnimationFrame(tick)
      else {
        mesh.position.copyFrom(finish)
        mesh.rotation.z = 0
        resolve()
      }
    }
    requestAnimationFrame(tick)
  })
}

function nextTurn() {
  activePlayer = (activePlayer + 1) % players.length
  renderHud()
}

function showCard(type: CardType, category: DeckCategory, advancesTurn = false): boolean {
  const deck = initialCards.filter(card => card.enabled && card.type === type && card.category === category)
  const key = `${type}:${category}`
  const used = usedCards[key] ?? []
  const available = deck.filter(card => !used.includes(card.id))
  const pool = available.length ? available : deck
  if (!pool.length) {
    message.textContent = `The ${category} ${type} deck is empty.`
    return false
  }
  const card = pool[Math.floor(Math.random() * pool.length)]
  usedCards = { ...usedCards, [key]: available.length ? [...used, card.id] : [card.id] }
  activeCard = card
  cardAdvancesTurn = advancesTurn
  cardType.textContent = `${card.type.toUpperCase()} · ${card.category.toUpperCase()}`
  cardPrompt.textContent = card.prompt
  cardModal.hidden = false
  message.textContent = `${players[activePlayer].name} drew a ${type} card.`
  renderHud()
  return true
}

function resolveCard(passed: boolean) {
  if (!activeCard) return
  const advance = cardAdvancesTurn
  cardAdvancesTurn = false
  activeCard = null
  cardModal.hidden = true
  message.textContent = passed ? 'Card passed. No explanation needed.' : 'Card completed. Your turn continues.'
  if (advance) nextTurn()
  renderHud()
}

async function animateTo(index: number, destination: number) {
  const player = players[index]
  if (!player.mesh) return
  const start = player.position
  if (start === 0 && destination === 1) {
    const target = squarePosition(1)
    player.mesh.position = new Vector3(target.x + ((index % 5) - 2) * 0.11, 1.25, target.z)
    await new Promise(resolve => setTimeout(resolve, 220))
    return
  }
  for (let square = start + 1; square <= destination; square++) {
    const target = squarePosition(square)
    const landing = new Vector3(target.x + ((index % 5) - 2) * 0.11, 1.25, target.z)
    const from = player.mesh.position.clone()
    const began = performance.now()
    await new Promise<void>(resolve => {
      const tick = () => {
        const t = Math.min(1, (performance.now() - began) / 115)
        player.mesh!.position = Vector3.Lerp(from, landing, t)
        player.mesh!.position.y += Math.sin(t * Math.PI) * 0.34
        if (t < 1) requestAnimationFrame(tick)
        else resolve()
      }
      requestAnimationFrame(tick)
    })
  }
}

async function rollDice() {
  if (rolling || finished || activeCard) return
  rolling = true
  renderHud()
  const roll = Math.floor(Math.random() * 6) + 1
  diceFace.textContent = '🎲'
  message.textContent = 'The dice is rolling…'
  await animateDie(roll)
  diceFace.textContent = String(roll)
  const player = players[activePlayer]
  const from = player.position

  if (from === 0 && roll !== 6) {
    player.streak += 1
    let clothingMessage = ''
    if (mode === 'couples' && player.streak >= 6) {
      const item = player.clothingOrder[player.clothingRemoved]
      if (item) {
        player.clothingRemoved += 1
        clothingMessage = ` Six consecutive non-sixes: clothing penalty — ${item}. Only proceed if everyone is comfortable.`
      } else clothingMessage = ' Clothing penalty order is complete.'
      player.streak = 0
    }
    message.textContent = `${player.name} rolled ${roll}. A six is required to enter. No card is drawn while waiting at start.${clothingMessage}`
    nextTurn()
  } else {
    const steppedTo = from === 0 ? 1 : from + roll
    if (steppedTo > 100) {
      if (roll === 6) player.streak = 0
      else {
        player.streak += 1
        if (mode === 'couples' && player.streak >= 6) {
          const item = player.clothingOrder[player.clothingRemoved]
          if (item) {
            player.clothingRemoved += 1
            message.textContent = `Exact roll needed to reach 100; stay on square ${from}. Six consecutive non-sixes: clothing penalty — ${item}.`
          } else message.textContent = `Exact roll needed to reach 100; stay on square ${from}. Clothing penalty order is complete.`
          player.streak = 0
        } else message.textContent = `Rolled ${roll}. Exact roll needed to reach 100; stay on square ${from}.`
      }
      if (roll !== 6) {
        if (mode !== 'group' || !showCard('dare', player.category, true)) nextTurn()
      } else message.textContent += ' Six! Roll again.'
    } else {
      await animateTo(activePlayer, steppedTo)
      player.position = steppedTo
      moveToken(activePlayer)
      let eventText = `${player.name} moved to square ${steppedTo}.`
      if (snakes[steppedTo]) {
        const landing = snakes[steppedTo]
        await animateTraversal(activePlayer, steppedTo, landing, 'snake')
        player.position = landing
        eventText = `A giant snake! ${player.name} slides from ${steppedTo} to ${player.position}.`
      } else if (ladders[steppedTo]) {
        const landing = ladders[steppedTo]
        await animateTraversal(activePlayer, steppedTo, landing, 'ladder')
        player.position = landing
        eventText = `A ladder! ${player.name} climbs from ${steppedTo} to ${player.position}.`
      }
      const won = player.position === 100
      if (won) {
        finished = true
        message.textContent = `🏆 ${player.name} wins the arena! The victory celebration awaits.`
      } else if (roll === 6) {
        player.streak = 0
        message.textContent = `${eventText} Six! Roll again.`
      } else {
        player.streak += 1
        let clothingMessage = ''
        if (mode === 'couples' && player.streak >= 6) {
          const item = player.clothingOrder[player.clothingRemoved]
          if (item) {
            player.clothingRemoved += 1
            clothingMessage = ` Six consecutive non-sixes: clothing penalty — ${item}. Only proceed if everyone is comfortable.`
          } else {
            clothingMessage = ' Clothing penalty order is complete.'
          }
          player.streak = 0
        }
        message.textContent = `${eventText}${clothingMessage}`
        if (mode === 'group') {
          if (!showCard('dare', player.category, true)) nextTurn()
        } else {
          message.textContent += ' The Couples punishment deck is not populated yet.'
          nextTurn()
        }
      }
    }
  }
  rolling = false
  renderHud()
}

rollButton.addEventListener('click', () => void rollDice())
truthButton.addEventListener('click', () => { if (!rolling && !activeCard && !finished) showCard('truth', deckCategory.value as DeckCategory) })
dareButton.addEventListener('click', () => { if (!rolling && !activeCard && !finished) showCard('dare', deckCategory.value as DeckCategory) })
doneCard.addEventListener('click', () => resolveCard(false))
passCard.addEventListener('click', () => resolveCard(true))
openSetup()

engine.runRenderLoop(() => scene.render())
window.addEventListener('resize', () => engine.resize())
