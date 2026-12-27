import {
  ArcRotateCamera, Color3, Color4, DynamicTexture, Engine,
  HemisphericLight, MeshBuilder, PBRMaterial, PhysicsAggregate, PhysicsShapeType,
  Scene, StandardMaterial, Vector3,
} from '@babylonjs/core'
import HavokPhysics from '@babylonjs/havok'
import { HavokPlugin } from '@babylonjs/core/Physics/v2/Plugins/havokPlugin.js'
import { initialCards } from './data/cards'
import { ensureAnonymousSession } from './lib/supabase'
import {
  createOnlineRoom, joinOnlineRoom, loadOnlineRoom, subscribeOnlineRoom,
  startOnlineGame, rollOnlineTurn, drawOnlineCard, resolveOnlineCard, resetOnlineGame,
  removeOnlineChannel,
  type OnlineMode, type OnlineCategory, type OnlineSnapshot,
} from './lib/online'
import './style.css'

type CardType = 'truth' | 'dare' | 'punishment'
type DeckCategory = 'flirty' | 'sexy' | 'funny' | 'group'
type Card = typeof initialCards[number]
type Player = { id?: string; userId?: string; isHost?: boolean; clothingCategory?: 'male' | 'female'; name: string; position: number; mesh: ReturnType<typeof MeshBuilder.CreateCapsule> | null; streak: number; clothingRemoved: number; clothingOrder: string[] }

const root = document.querySelector<HTMLDivElement>('#app')
if (!root) throw new Error('App root not found')

root.innerHTML = `
  <header class="topbar">
    <div><span class="eyebrow">AFTER HOURS</span><h1>THE ANCIENT ARENA</h1></div>
    <div class="status"><span class="status-dot"></span><span id="statusText">LOCAL PROTOTYPE</span></div><button id="soundToggle" class="secondary sound-toggle" type="button" aria-pressed="true">SOUND ON</button><button id="onlineButton" class="secondary">ONLINE PLAY</button><button id="setupButton" class="secondary">NEW GAME</button>
  </header>
  <main class="stage">
    <canvas id="renderCanvas" aria-label="Interactive 3D Snakes and Ladders arena"></canvas>
    <section class="hud">
      <div class="turn-card"><span class="eyebrow">CURRENT TURN</span><strong id="turnName">Player 1</strong><span id="turnHint">At start · needs a 6</span></div>
      <div class="players" id="players"></div>
      <div class="action-card">
        <div class="dice-face" id="diceFace">⚄</div>
        <button id="rollButton">ROLL DICE</button><button id="restartOnline" class="secondary" hidden>PLAY ANOTHER ROUND</button>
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
  <div class="setup-overlay" id="setupOverlay"><section class="setup-panel"><h2>Set up local game</h2><label>Mode <select id="modeSelect"><option value="couples">Couples · 2 players</option><option value="group">Group · 3+ players</option></select></label><div id="setupPlayers"></div><button id="addPlayer" class="secondary">ADD PLAYER</button><button id="onlineFromSetup" class="secondary">PLAY ONLINE WITH FRIENDS</button><button id="startGame">START LOCAL GAME</button><p id="setupError" aria-live="polite"></p></section></div>
  <div class="setup-overlay" id="onlineOverlay" hidden><section class="setup-panel online-panel"><div class="online-heading"><div><span class="eyebrow">PLAY TOGETHER, ANYWHERE</span><h2>Online multiplayer</h2></div><button id="closeOnline" class="secondary online-close">CLOSE</button></div>
    <label>Your display name <input id="onlineName" maxlength="20" value="Player 1"></label>
    <label>Game mode <select id="onlineMode"><option value="couples">Couples · 2 players</option><option value="group">Group · 3+ players</option></select></label>
    <label>Player category <select id="onlineClothing"><option value="male">Male</option><option value="female">Female</option></select></label>
    <label>Your card deck <select id="onlineCategory"><option value="flirty">Flirty</option><option value="sexy">Sexy</option><option value="funny">Funny</option><option value="group">Group</option></select></label>
    <div class="card-buttons"><button id="createOnline">CREATE ROOM</button></div>
    <div class="online-join"><label>Join with six-character code <input id="onlineCode" maxlength="6" placeholder="ABC123" autocapitalize="characters"></label><button id="joinOnline" class="secondary">JOIN ROOM</button></div>
    <div id="onlineLobby" hidden><div class="room-code-line">ROOM CODE <strong id="onlineRoomCode"></strong><button id="copyOnlineCode" class="secondary">COPY</button></div><p id="onlineRoomInfo"></p><div id="onlinePlayerList"></div><button id="startOnline" disabled>START ONLINE GAME</button></div>
    <p id="onlineError" aria-live="polite"></p><small class="online-note">18+ only · Private invite code · Any card can be passed · Consent first</small>
  </section></div>
  <footer><span>100 SQUARES · SNAKES & LADDERS</span><span>TRUTH & DARE · LOCAL & ONLINE PLAY</span></footer>
`


let soundEnabled = localStorage.getItem('after-hours-sound') !== 'off'
let audioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (!soundEnabled || !('AudioContext' in window)) return null
  audioContext ??= new AudioContext()
  if (audioContext.state === 'suspended') void audioContext.resume()
  return audioContext
}

function playTone(startFrequency: number, duration: number, volume = 0.045, endFrequency = startFrequency, type: OscillatorType = 'sine', delay = 0) {
  const context = getAudioContext()
  if (!context) return
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const startAt = context.currentTime + delay
  oscillator.type = type
  oscillator.frequency.setValueAtTime(startFrequency, startAt)
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, endFrequency), startAt + duration)
  gain.gain.setValueAtTime(0.0001, startAt)
  gain.gain.linearRampToValueAtTime(volume, startAt + Math.min(0.012, duration * 0.2))
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start(startAt)
  oscillator.stop(startAt + duration + 0.015)
}

function playNoise(duration: number, volume: number, cutoff: number, delay = 0) {
  const context = getAudioContext()
  if (!context) return
  const length = Math.max(1, Math.floor(context.sampleRate * duration))
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const channel = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) channel[i] = Math.random() * 2 - 1
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  const startAt = context.currentTime + delay
  source.buffer = buffer
  filter.type = 'lowpass'
  filter.frequency.setValueAtTime(cutoff, startAt)
  gain.gain.setValueAtTime(0.0001, startAt)
  gain.gain.linearRampToValueAtTime(volume, startAt + 0.025)
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration)
  source.connect(filter)
  filter.connect(gain)
  gain.connect(context.destination)
  source.start(startAt)
  source.stop(startAt + duration + 0.02)
}

function playDiceRollSound() {
  playNoise(0.42, 0.075, 1800)
  ;[220, 310, 185, 275, 205].forEach((frequency, i) => {
    playTone(frequency, 0.055, 0.035, frequency * 0.72, 'triangle', i * 0.075)
  })
}

function playDiceLandSound() {
  playTone(145, 0.22, 0.13, 48, 'sine')
  playTone(720, 0.045, 0.035, 260, 'triangle', 0.025)
}

function playStepSound() {
  playTone(125, 0.075, 0.018, 78, 'triangle')
}

function playTraversalSound(kind: 'snake' | 'ladder') {
  if (kind === 'snake') {
    playNoise(0.72, 0.055, 720)
    playTone(390, 0.68, 0.045, 105, 'sine')
  } else {
    playTone(245, 0.2, 0.045, 330, 'triangle')
    playTone(330, 0.22, 0.04, 440, 'triangle', 0.17)
    playTone(440, 0.25, 0.035, 590, 'sine', 0.34)
  }
}

function playCardSound() {
  playTone(520, 0.12, 0.045, 690, 'triangle')
  playTone(780, 0.18, 0.035, 980, 'sine', 0.1)
}

function playStartSound() {
  playTone(260, 0.2, 0.045, 330, 'triangle')
  playTone(390, 0.24, 0.04, 520, 'sine', 0.13)
}

const soundToggle = document.querySelector<HTMLButtonElement>('#soundToggle')!
function updateSoundToggle() {
  soundToggle.textContent = soundEnabled ? 'SOUND ON' : 'SOUND OFF'
  soundToggle.setAttribute('aria-pressed', String(soundEnabled))
}
updateSoundToggle()
soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled
  localStorage.setItem('after-hours-sound', soundEnabled ? 'on' : 'off')
  updateSoundToggle()
  if (soundEnabled) playCardSound()
})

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

// Light atmospheric depth and a small set of low-poly ruin details.
scene.fogMode = Scene.FOGMODE_EXP2
scene.fogColor = new Color3(0.035, 0.065, 0.055)
scene.fogDensity = 0.006

const ruinStone = new StandardMaterial('ruin-stone-material', scene)
ruinStone.diffuseColor = new Color3(0.29, 0.31, 0.25)
ruinStone.specularColor = new Color3(0.08, 0.08, 0.07)
const torchMetal = new StandardMaterial('torch-bronze-material', scene)
torchMetal.diffuseColor = new Color3(0.34, 0.23, 0.12)
const emberMaterial = new StandardMaterial('torch-ember-material', scene)
emberMaterial.diffuseColor = new Color3(1, 0.38, 0.08)
emberMaterial.emissiveColor = new Color3(1, 0.2, 0.025)

for (const x of [-8.4, 8.4]) {
  for (const z of [-8.4, 8.4]) {
    const pillar = MeshBuilder.CreateCylinder('ruin-pillar', { height: 3.2, diameterTop: 0.72, diameterBottom: 0.9, tessellation: 8 }, scene)
    pillar.position = new Vector3(x, 1.6, z)
    pillar.material = ruinStone
    const capital = MeshBuilder.CreateBox('ruin-pillar-capital', { width: 1.12, height: 0.22, depth: 1.12 }, scene)
    capital.position = new Vector3(x, 3.22, z)
    capital.material = ruinStone
  }
}

const torchFlames = [] as ReturnType<typeof MeshBuilder.CreateSphere>[]
for (const [x, z] of [[-8.25, 0], [8.25, 0], [0, -8.25], [0, 8.25]]) {
  const stem = MeshBuilder.CreateCylinder('torch-stem', { height: 1.35, diameterTop: 0.16, diameterBottom: 0.24, tessellation: 8 }, scene)
  stem.position = new Vector3(x, 0.85, z)
  stem.material = torchMetal
  const cup = MeshBuilder.CreateCylinder('torch-brazier', { height: 0.22, diameterTop: 0.58, diameterBottom: 0.4, tessellation: 8 }, scene)
  cup.position = new Vector3(x, 1.58, z)
  cup.material = torchMetal
  const flame = MeshBuilder.CreateSphere('torch-flame', { diameter: 0.38, segments: 6 }, scene)
  flame.position = new Vector3(x, 1.88, z)
  flame.scaling = new Vector3(0.72, 1.35, 0.72)
  flame.material = emberMaterial
  torchFlames.push(flame)
}
scene.onBeforeRenderObservable.add(() => {
  const t = performance.now() * 0.006
  torchFlames.forEach((flame, index) => {
    const pulse = Math.sin(t + index * 1.7)
    flame.scaling.y = 1.25 + pulse * 0.18
    flame.scaling.x = flame.scaling.z = 0.68 + Math.cos(t * 1.3 + index) * 0.07
  })
})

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
  ;(context as unknown as CanvasRenderingContext2D).textAlign = 'center'
  ;(context as unknown as CanvasRenderingContext2D).textBaseline = 'middle'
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

// A 3D die with a Havok rigid body during each roll. Physics controls the
// tumble and collisions; the game/server result controls the final upward face.
const die = MeshBuilder.CreateBox('rolling-die', { size: 0.92 }, scene)
die.position = new Vector3(8.1, 0.48, 0.2)
const dieMat = new PBRMaterial('ivory-die-material', scene)
dieMat.albedoColor = new Color3(0.91, 0.87, 0.75)
dieMat.roughness = 0.34
die.material = dieMat
const pipMat = new StandardMaterial('die-pip-material', scene)
pipMat.diffuseColor = new Color3(0.12, 0.12, 0.1)
const topPips: [number, number, number][] = [[0, 0.47, 0]]
for (const [index, point] of topPips.entries()) {
  const pip = MeshBuilder.CreateSphere('die-top-pip-' + index, { diameter: 0.12, segments: 10 }, scene)
  pip.parent = die
  pip.position = new Vector3(point[0], point[1], point[2])
  pip.material = pipMat
}
const sidePips: [number, [number, number, number][]][] = [
  [6, [[-0.27,-0.47,-0.27],[0.27,-0.47,-0.27],[-0.27,-0.47,0],[0.27,-0.47,0],[-0.27,-0.47,0.27],[0.27,-0.47,0.27]]],
  [2, [[-0.27,-0.27,0.47],[0.27,0.27,0.47]]],
  [5, [[-0.27,-0.27,-0.47],[0.27,-0.27,-0.47],[0,0,-0.47],[-0.27,0.27,-0.47],[0.27,0.27,-0.47]]],
  [3, [[0.47,-0.27,-0.27],[0.47,0,0],[0.47,0.27,0.27]]],
  [4, [[-0.47,-0.27,-0.27],[-0.47,0.27,-0.27],[-0.47,-0.27,0.27],[-0.47,0.27,0.27]]],
]
for (const [face, points] of sidePips) {
  for (const [index, point] of points.entries()) {
    const pip = MeshBuilder.CreateSphere('die-side-pip-' + face + '-' + index, { diameter: 0.12, segments: 10 }, scene)
    pip.parent = die
    pip.position = new Vector3(point[0], point[1], point[2])
    pip.material = pipMat
  }
}

const targetDieRotations: Record<number, Vector3> = {
  1: new Vector3(0, 0, 0),
  2: new Vector3(-Math.PI / 2, 0, 0),
  3: new Vector3(0, 0, Math.PI / 2),
  4: new Vector3(0, 0, -Math.PI / 2),
  5: new Vector3(Math.PI / 2, 0, 0),
  6: new Vector3(Math.PI, 0, 0),
}
let diePhysicsAggregate: PhysicsAggregate | null = null
let dicePhysicsInit: Promise<boolean> = Promise.resolve(false)

async function initializeDicePhysics(): Promise<boolean> {
  try {
    const havokInstance = await HavokPhysics()
    const havokPlugin = new HavokPlugin(true, havokInstance)
    scene.enablePhysics(new Vector3(0, -9.81, 0), havokPlugin)
    new PhysicsAggregate(ground, PhysicsShapeType.BOX, {
      mass: 0, friction: 0.82, restitution: 0.08,
    }, scene)
    return true
  } catch (error) {
    console.warn('Havok dice physics could not initialize; using the visual fallback.', error)
    return false
  }
}

async function animateDieFallback(result: number) {
  playDiceRollSound()
  const start = die.rotation.clone()
  const end = targetDieRotations[result].add(new Vector3(Math.PI * 4, Math.PI * 4, Math.PI * 4))
  const began = performance.now()
  await new Promise<void>(resolve => {
    const tick = () => {
      const t = Math.min(1, (performance.now() - began) / 760)
      const eased = 1 - Math.pow(1 - t, 3)
      die.rotation.copyFrom(Vector3.Lerp(start, end, eased))
      die.position.y = 0.48 + Math.sin(t * Math.PI) * 0.6
      if (t < 1) requestAnimationFrame(tick)
      else {
        die.rotation.copyFrom(targetDieRotations[result])
        die.position.y = 0.48
        playDiceLandSound()
        resolve()
      }
    }
    requestAnimationFrame(tick)
  })
}

async function animateDie(result: number) {
  const physicsAvailable = await dicePhysicsInit
  if (!physicsAvailable) {
    await animateDieFallback(result)
    return
  }

  playDiceRollSound()
  diePhysicsAggregate?.dispose()
  diePhysicsAggregate = null
  die.rotationQuaternion = null
  die.rotation = new Vector3(
    (Math.random() - 0.5) * 1.2,
    (Math.random() - 0.5) * 1.2,
    (Math.random() - 0.5) * 1.2,
  )
  die.position = new Vector3(8.1, 2.35, 0.2)

  const physicsAggregate = new PhysicsAggregate(die, PhysicsShapeType.BOX, {
    mass: 1,
    friction: 0.58,
    restitution: 0.28,
  }, scene)
  diePhysicsAggregate = physicsAggregate

  const tossSide = Math.random() > 0.5 ? 1 : -1
  physicsAggregate.body.applyImpulse(
    new Vector3(-2.2 * tossSide, 4.6, 1.65 * tossSide),
    die.getAbsolutePosition().add(new Vector3(0.38, 0.12, -0.3)),
  )

  await new Promise(resolve => window.setTimeout(resolve, 1420))
  physicsAggregate.dispose()
  diePhysicsAggregate = null

  const settleStart = die.rotation.clone()
  die.rotationQuaternion = null
  die.rotation.copyFrom(settleStart)
  const settleEnd = targetDieRotations[result]
  const settleBegan = performance.now()
  await new Promise<void>(resolve => {
    const tick = () => {
      const t = Math.min(1, (performance.now() - settleBegan) / 210)
      const eased = t * t * (3 - 2 * t)
      die.rotation.copyFrom(Vector3.Lerp(settleStart, settleEnd, eased))
      die.position.y = 0.48 + Math.sin(t * Math.PI) * 0.045
      if (t < 1) requestAnimationFrame(tick)
      else {
        die.rotation.copyFrom(settleEnd)
        die.position.y = 0.48
        playDiceLandSound()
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
type AvatarRig = {
  head: ReturnType<typeof MeshBuilder.CreateSphere>
  leftArm: ReturnType<typeof MeshBuilder.CreateCapsule>
  rightArm: ReturnType<typeof MeshBuilder.CreateCapsule>
  leftLeg: ReturnType<typeof MeshBuilder.CreateCapsule>
  rightLeg: ReturnType<typeof MeshBuilder.CreateCapsule>
}
const avatarRigs = new Map<number, AvatarRig>()

function createToken(p: Player, index: number) {
  // The root remains a lightweight movable body; the attached details give it
  // a clearer stylized adventurer silhouette without external model assets.
  const token = MeshBuilder.CreateCapsule(`player-token-${index + 1}`, { height: 0.9, radius: 0.235, tessellation: 12 }, scene)
  token.position = new Vector3(-5.5 + (index % 10) * 0.45, 1.35, 6.1 + Math.floor(index / 10) * 0.5)
  const mat = new PBRMaterial(`player-material-${index + 1}`, scene)
  mat.albedoColor = Color3.FromHexString(playerColors[index % playerColors.length])
  mat.metallic = 0.04
  mat.roughness = 0.68
  token.material = mat
  p.mesh = token

  const skin = new PBRMaterial(`player-skin-material-${index + 1}`, scene)
  skin.albedoColor = index % 2 === 0 ? new Color3(0.55, 0.34, 0.23) : new Color3(0.78, 0.57, 0.42)
  skin.roughness = 0.82
  const hair = new PBRMaterial(`player-hair-material-${index + 1}`, scene)
  hair.albedoColor = index % 2 === 0 ? new Color3(0.075, 0.045, 0.028) : new Color3(0.19, 0.105, 0.055)
  hair.roughness = 0.9
  const dark = new StandardMaterial(`player-detail-dark-${index + 1}`, scene)
  dark.diffuseColor = new Color3(0.055, 0.045, 0.035)
  const eyeWhite = new StandardMaterial(`player-eye-white-${index + 1}`, scene)
  eyeWhite.diffuseColor = new Color3(0.94, 0.88, 0.75)

  const attach = <T extends ReturnType<typeof MeshBuilder.CreateSphere>>(mesh: T, position: Vector3, material: PBRMaterial | StandardMaterial) => {
    mesh.parent = token
    mesh.position = position
    mesh.material = material
    return mesh
  }
  const head = attach(MeshBuilder.CreateSphere(`player-head-${index + 1}`, { diameter: 0.37, segments: 16 }, scene), new Vector3(0, 0.57, 0), skin)
  const neck = MeshBuilder.CreateCylinder(`player-neck-${index + 1}`, { height: 0.14, diameter: 0.15, tessellation: 10 }, scene)
  neck.parent = token; neck.position = new Vector3(0, 0.36, 0); neck.material = skin

  // Hair cap and rear hair mass, plus ears, eyes and a small nose.
  const hairCap = attach(MeshBuilder.CreateSphere(`player-hair-cap-${index + 1}`, { diameter: 0.39, segments: 12 }, scene), new Vector3(0, 0.68, 0), hair)
  hairCap.scaling = new Vector3(1.02, 0.52, 1.02)
  const hairBack = attach(MeshBuilder.CreateSphere(`player-hair-back-${index + 1}`, { diameter: 0.31, segments: 10 }, scene), new Vector3(0.045, 0.55, 0), hair)
  hairBack.scaling = new Vector3(0.75, 0.9, 1)
  for (const side of [-1, 1]) {
    const ear = attach(MeshBuilder.CreateSphere(`player-ear-${index + 1}-${side}`, { diameter: 0.095, segments: 8 }, scene), new Vector3(0, 0.56, side * 0.19), skin)
    ear.scaling = new Vector3(0.72, 1, 0.8)
    const eye = attach(MeshBuilder.CreateSphere(`player-eye-${index + 1}-${side}`, { diameter: 0.055, segments: 8 }, scene), new Vector3(-0.165, 0.59, side * 0.073), eyeWhite)
    eye.scaling = new Vector3(0.65, 1, 0.8)
    const pupil = attach(MeshBuilder.CreateSphere(`player-pupil-${index + 1}-${side}`, { diameter: 0.026, segments: 6 }, scene), new Vector3(-0.19, 0.59, side * 0.073), dark)
    pupil.scaling = new Vector3(0.55, 1, 0.8)
  }
  const nose = attach(MeshBuilder.CreateSphere(`player-nose-${index + 1}`, { diameter: 0.07, segments: 8 }, scene), new Vector3(-0.19, 0.53, 0), skin)
  nose.scaling = new Vector3(0.75, 0.8, 0.8)

  const makeLimb = (name: string, height: number, radius: number, x: number, y: number, material: PBRMaterial = mat) => {
    const limb = MeshBuilder.CreateCapsule(name, { height, radius, tessellation: 10 }, scene)
    limb.parent = token
    limb.position = new Vector3(x, y, 0)
    limb.material = material
    return limb
  }
  const leftArm = makeLimb(`player-left-arm-${index + 1}`, 0.48, 0.085, -0.29, 0.02)
  const rightArm = makeLimb(`player-right-arm-${index + 1}`, 0.48, 0.085, 0.29, 0.02)
  const leftLeg = makeLimb(`player-left-leg-${index + 1}`, 0.43, 0.105, -0.13, -0.48, mat)
  const rightLeg = makeLimb(`player-right-leg-${index + 1}`, 0.43, 0.105, 0.13, -0.48, mat)

  for (const side of [-1, 1]) {
    const hand = attach(MeshBuilder.CreateSphere(`player-hand-${index + 1}-${side}`, { diameter: 0.15, segments: 8 }, scene), new Vector3(-side * 0.29, -0.25, 0), skin)
    hand.scaling = new Vector3(0.9, 1, 0.9)
    const shoe = attach(MeshBuilder.CreateBox(`player-shoe-${index + 1}-${side}`, { width: 0.19, height: 0.12, depth: 0.25 }, scene), new Vector3(side * 0.13 - 0.035, -0.69, -0.045), dark)
    shoe.rotation.y = -0.12
  }
  const belt = MeshBuilder.CreateCylinder(`player-belt-${index + 1}`, { height: 0.12, diameter: 0.43, tessellation: 12 }, scene)
  belt.parent = token; belt.position = new Vector3(0, -0.19, 0); belt.scaling.z = 0.78
  belt.material = dark

  avatarRigs.set(index, { head, leftArm, rightArm, leftLeg, rightLeg })
}

function poseAvatar(index: number, phase = 0, moving = false) {
  const rig = avatarRigs.get(index)
  const body = players[index]?.mesh
  if (!rig || !body) return
  const swing = moving ? Math.sin(phase) * 0.62 : 0
  rig.leftArm.rotation.x = swing
  rig.rightArm.rotation.x = -swing
  rig.leftLeg.rotation.x = -swing * 0.72
  rig.rightLeg.rotation.x = swing * 0.72
  rig.head.rotation.z = moving ? Math.sin(phase * 0.5) * 0.035 : 0
}
document.querySelector('#startGame')!.addEventListener('click', () => {
  readDraft()
  if (setupDraft.length < (modeSelect.value === 'group' ? 3 : 2)) return
  players.forEach((p, index) => {
    p.mesh?.material?.dispose()
    p.mesh?.dispose()
    avatarRigs.delete(index)
  })
  mode = modeSelect.value as Mode
  players = setupDraft.map(p => ({ name: p.name, category: p.category, position: 0, mesh: null, streak: 0, clothingRemoved: 0, clothingOrder: shuffle(clothingOptions[p.clothing] || clothingOptions[0]) }))
  players.forEach(createToken)
  playStartSound()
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
const restartOnlineButton = document.querySelector<HTMLButtonElement>('#restartOnline')!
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

let onlineRoomId: string | null = null
let onlineUserId: string | null = null
let onlineIsHost = false
let onlineSnapshot: OnlineSnapshot | null = null
let onlineChannel: ReturnType<typeof subscribeOnlineRoom> | null = null
let onlineActiveCard: Record<string, any> | null = null
let onlineBusy = false
let onlineRoomCode = ''
const onlineOverlay = document.querySelector<HTMLElement>('#onlineOverlay')!
const onlineNameInput = document.querySelector<HTMLInputElement>('#onlineName')!
const onlineModeInput = document.querySelector<HTMLSelectElement>('#onlineMode')!
const onlineClothingInput = document.querySelector<HTMLSelectElement>('#onlineClothing')!
const onlineCategoryInput = document.querySelector<HTMLSelectElement>('#onlineCategory')!
const onlineCodeInput = document.querySelector<HTMLInputElement>('#onlineCode')!
const onlineError = document.querySelector<HTMLElement>('#onlineError')!
const onlineLobby = document.querySelector<HTMLElement>('#onlineLobby')!
const onlinePlayerList = document.querySelector<HTMLElement>('#onlinePlayerList')!
const onlineRoomInfo = document.querySelector<HTMLElement>('#onlineRoomInfo')!
const onlineRoomCodeLabel = document.querySelector<HTMLElement>('#onlineRoomCode')!
const onlineCreateButton = document.querySelector<HTMLButtonElement>('#createOnline')!
const onlineJoinButton = document.querySelector<HTMLButtonElement>('#joinOnline')!
const onlineStartButton = document.querySelector<HTMLButtonElement>('#startOnline')!
const statusText = document.querySelector<HTMLElement>('#statusText')!

scene.onBeforeRenderObservable.add(() => {
  const time = performance.now() * 0.001
  players.forEach((player, index) => {
    if (!player.mesh || (rolling && index === activePlayer)) return
    player.mesh.scaling.y = 1 + Math.sin(time * 2.1 + index * 0.8) * 0.018
    const rig = avatarRigs.get(index)
    if (rig) rig.head.rotation.y = Math.sin(time * 0.7 + index) * 0.08
  })
})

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
  ;(document.querySelector('#setupButton') as HTMLButtonElement).disabled = rolling || onlineBusy || Boolean(activeCard) || Boolean(onlineActiveCard)
  const onlineTurnBlocked = Boolean(onlineRoomId && players[activePlayer]?.userId !== onlineUserId)
  rollButton.disabled = rolling || finished || Boolean(activeCard) || Boolean(onlineActiveCard) || onlineBusy || onlineTurnBlocked
  truthButton.disabled = rolling || finished || Boolean(activeCard) || Boolean(onlineActiveCard) || onlineBusy || onlineTurnBlocked
  dareButton.disabled = rolling || finished || Boolean(activeCard) || Boolean(onlineActiveCard) || onlineBusy || onlineTurnBlocked
  restartOnlineButton.hidden = !(onlineRoomId && finished && onlineIsHost)
  restartOnlineButton.disabled = onlineBusy
  ;(document.querySelector('#onlineButton') as HTMLButtonElement).disabled = Boolean(onlineRoomId && onlineSnapshot?.room.status !== 'waiting')
  doneCard.disabled = Boolean(onlineRoomId && players[activePlayer]?.userId !== onlineUserId)
  passCard.disabled = Boolean(onlineRoomId && players[activePlayer]?.userId !== onlineUserId)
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
  playTraversalSound(kind)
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
      poseAvatar(index, t * Math.PI * 10, true)
      if (t < 1) requestAnimationFrame(tick)
      else {
        mesh.position.copyFrom(finish)
        mesh.rotation.z = 0
        poseAvatar(index)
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
  playCardSound()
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
    player.mesh.scaling.y = 0.88
    await new Promise(resolve => setTimeout(resolve, 90))
    player.mesh.scaling.y = 1
    return
  }
  for (let square = start + 1; square <= destination; square++) {
    playStepSound()
    const target = squarePosition(square)
    const landing = new Vector3(target.x + ((index % 5) - 2) * 0.11, 1.25, target.z)
    const from = player.mesh.position.clone()
    const direction = landing.subtract(from)
    player.mesh.rotation.y = Math.atan2(direction.x, direction.z)
    const began = performance.now()
    await new Promise<void>(resolve => {
      const tick = () => {
        const t = Math.min(1, (performance.now() - began) / 145)
        const eased = t * t * (3 - 2 * t)
        player.mesh!.position = Vector3.Lerp(from, landing, eased)
        player.mesh!.position.y += Math.sin(t * Math.PI) * 0.34
        player.mesh!.scaling.y = 1 - Math.sin(t * Math.PI) * 0.09
        poseAvatar(index, t * Math.PI * 2.4, true)
        if (t < 1) requestAnimationFrame(tick)
        else {
          player.mesh!.position.copyFrom(landing)
          player.mesh!.scaling.y = 1
          poseAvatar(index)
          resolve()
        }
      }
      requestAnimationFrame(tick)
    })
  }
}

async function rollDice() {
  if (onlineRoomId) { await rollOnlineDice(); return }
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
truthButton.addEventListener('click', () => {
  if (onlineRoomId) void drawOnlinePrompt('truth')
  else if (!rolling && !activeCard && !finished) showCard('truth', deckCategory.value as DeckCategory)
})
dareButton.addEventListener('click', () => {
  if (onlineRoomId) void drawOnlinePrompt('dare')
  else if (!rolling && !activeCard && !finished) showCard('dare', deckCategory.value as DeckCategory)
})
doneCard.addEventListener('click', () => { if (onlineRoomId) void resolveOnlinePrompt(false); else resolveCard(false) })
passCard.addEventListener('click', () => { if (onlineRoomId) void resolveOnlinePrompt(true); else resolveCard(true) })

function makeOnlineCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = new Uint8Array(6)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, byte => alphabet[byte % alphabet.length]).join('')
}

function setOnlineBusy(busy: boolean) {
  onlineBusy = busy
  onlineCreateButton.disabled = busy
  onlineJoinButton.disabled = busy
  onlineStartButton.disabled = busy || !onlineIsHost || !onlineSnapshot ||
    onlineSnapshot.players.length < (onlineSnapshot.room.mode === 'couples' ? 2 : 3)
  if (players.length) renderHud()
}

function renderOnlineLobby() {
  if (!onlineSnapshot) return
  const { room, players: members } = onlineSnapshot
  onlineLobby.hidden = false
  onlineRoomCodeLabel.textContent = room.code
  onlineRoomInfo.textContent = room.status === 'waiting'
    ? (room.mode === 'couples' ? `Couples room · ${members.length}/2 players joined` : `Group room · ${members.length} players joined`)
    : room.status === 'finished' ? 'Game finished. The host can start another round.' : 'Game in progress. Re-enter this code after refresh to reconnect.'
  onlinePlayerList.replaceChildren()
  members.forEach((member, index) => {
    const row = document.createElement('div')
    row.className = 'online-player'
    const dot = document.createElement('span')
    dot.className = 'swatch'
    dot.style.background = playerColors[index % playerColors.length]
    const name = document.createElement('strong')
    name.textContent = member.display_name
    const meta = document.createElement('small')
    meta.textContent = `${member.is_host ? 'HOST' : 'PLAYER'} · ${member.clothing_category.toUpperCase()} · ${member.deck_category.toUpperCase()}`
    row.append(dot, name, meta)
    onlinePlayerList.appendChild(row)
  })
  onlineStartButton.hidden = room.status !== 'waiting'
  onlineStartButton.disabled = onlineBusy || !onlineIsHost ||
    members.length < (room.mode === 'couples' ? 2 : 3)
  if (!onlineIsHost && room.status === 'waiting') onlineRoomInfo.textContent += ' · Waiting for host to start.'
}

async function refreshOnlineRoom() {
  if (!onlineRoomId) return
  const previousMove = onlineSnapshot?.room.game_state?.last_move
  const previousMoveKey = previousMove
    ? `${onlineSnapshot?.room.game_state?.last_player_id}:${previousMove.roll}:${previousMove.from}:${previousMove.to}`
    : null
  const previousCardId = onlineActiveCard?.id ?? null
  const snapshot = await loadOnlineRoom(onlineRoomId)
  const nextMove = snapshot.room.game_state?.last_move
  const nextMoveKey = nextMove
    ? `${snapshot.room.game_state?.last_player_id}:${nextMove.roll}:${nextMove.from}:${nextMove.to}`
    : null
  const remoteMove = Boolean(previousMoveKey && nextMoveKey && previousMoveKey !== nextMoveKey &&
    snapshot.room.game_state?.last_player_id !== onlineUserId)
  onlineSnapshot = snapshot
  const memberIds = new Set(snapshot.players.map(member => member.id))
  players.filter(player => !player.id || !memberIds.has(player.id)).forEach(player => {
    player.mesh?.material?.dispose()
    player.mesh?.dispose()
    player.mesh = null
  })
  const oldPlayers = new Map<string, Player & { category: DeckCategory }>(
    players.filter((p): p is Player & { category: DeckCategory } => Boolean(p.id)).map(p => [p.id!, p] as const),
  )
  players = snapshot.players.map((member, index) => {
    const existing = oldPlayers.get(member.id)
    const player: Player & { category: DeckCategory } = existing ?? {
      id: member.id, userId: member.user_id, isHost: member.is_host,
      name: member.display_name, position: 0, mesh: null, streak: 0,
      clothingRemoved: 0, clothingOrder: [], category: member.deck_category,
    }
    player.id = member.id
    player.userId = member.user_id
    player.isHost = member.is_host
    player.name = member.display_name
    player.position = member.position
    player.streak = member.consecutive_non_six
    player.category = member.deck_category
    player.clothingCategory = member.clothing_category
    if (!player.mesh && snapshot.room.status === 'playing') createToken(player, index)
    return player
  })
  players.forEach((_player, index) => moveToken(index))
  mode = snapshot.room.mode
  onlineActiveCard = snapshot.room.game_state?.active_card &&
    snapshot.room.game_state.active_card !== null ? snapshot.room.game_state.active_card : null
  if (remoteMove) {
    playDiceRollSound()
    window.setTimeout(playDiceLandSound, 430)
  }
  if (onlineActiveCard?.id && onlineActiveCard.id !== previousCardId) playCardSound()
  const turnIndex = Number(snapshot.room.game_state?.turn_index ?? 0)
  activePlayer = players.length ? turnIndex % players.length : 0
  finished = snapshot.room.status === 'finished'
  if (snapshot.room.status === 'playing') {
    setupOverlay.hidden = true
    onlineOverlay.hidden = true
    statusText.textContent = `ONLINE · ${snapshot.room.code}`
    const lastMove = snapshot.room.game_state?.last_move
    if (lastMove?.event) message.textContent = lastMove.event
    if (onlineActiveCard) {
      cardType.textContent = `${String(onlineActiveCard.type ?? 'CARD').toUpperCase()} · ${String(onlineActiveCard.category ?? '').toUpperCase()}`
      cardPrompt.textContent = String(onlineActiveCard.prompt ?? '')
      cardModal.hidden = false
    } else {
      cardModal.hidden = true
    }
    if (snapshot.room.game_state?.last_roll) diceFace.textContent = String(snapshot.room.game_state.last_roll)
  } else {
    statusText.textContent = `ROOM · ${snapshot.room.code}`
    renderOnlineLobby()
  }
  renderHud()
}


function getOnlineSnapshot(): OnlineSnapshot | null {
  // TypeScript cannot infer assignments made inside refreshOnlineRoom().
  return onlineSnapshot as OnlineSnapshot | null
}

async function enterOnlineRoom(roomId: string, isHost: boolean) {
  onlineRoomId = roomId
  onlineIsHost = isHost
  onlineSnapshot = null
  onlineError.textContent = ''
  if (onlineChannel) await removeOnlineChannel(onlineChannel)
  await refreshOnlineRoom()
  const currentSnapshot = getOnlineSnapshot()
  onlineIsHost = isHost || currentSnapshot?.room.host_id === onlineUserId
  if (currentSnapshot?.room.status === 'waiting') renderOnlineLobby()
  renderHud()
  onlineChannel = subscribeOnlineRoom(roomId, () => {
    if (!rolling && !onlineBusy) void refreshOnlineRoom().catch(error => {
      onlineError.textContent = error instanceof Error ? error.message : 'Could not refresh the room.'
    })
  })
  if (getOnlineSnapshot()?.room.status === 'waiting') onlineOverlay.hidden = false
}

async function createOnline() {
  if (onlineBusy) return
  const name = onlineNameInput.value.trim()
  if (name.length < 2) { onlineError.textContent = 'Enter a name with at least two characters.'; return }
  setOnlineBusy(true)
  getAudioContext()
  onlineError.textContent = ''
  try {
    onlineUserId = await ensureAnonymousSession()
    const code = makeOnlineCode()
    const roomId = await createOnlineRoom(code, onlineModeInput.value as OnlineMode, name,
      onlineClothingInput.value as 'male' | 'female', onlineCategoryInput.value as OnlineCategory)
    onlineRoomCode = code
    await enterOnlineRoom(roomId, true)
  } catch (error) {
    onlineError.textContent = error instanceof Error ? error.message : 'Could not create the room.'
  } finally { setOnlineBusy(false) }
}

async function joinOnline() {
  if (onlineBusy) return
  const name = onlineNameInput.value.trim()
  const code = onlineCodeInput.value.trim().toUpperCase()
  if (name.length < 2) { onlineError.textContent = 'Enter a name with at least two characters.'; return }
  if (!/^[A-Z0-9]{6}$/.test(code)) { onlineError.textContent = 'Enter the six-character room code.'; return }
  setOnlineBusy(true)
  getAudioContext()
  onlineError.textContent = ''
  try {
    onlineUserId = await ensureAnonymousSession()
    const roomId = await joinOnlineRoom(code, name, onlineClothingInput.value as 'male' | 'female',
      onlineCategoryInput.value as OnlineCategory)
    onlineRoomCode = code
    await enterOnlineRoom(roomId, false)
  } catch (error) {
    onlineError.textContent = error instanceof Error ? error.message : 'Could not join the room.'
  } finally { setOnlineBusy(false) }
}

async function restartOnline() {
  if (!onlineRoomId || !onlineIsHost || !finished || onlineBusy) return
  setOnlineBusy(true)
  try {
    await resetOnlineGame(onlineRoomId)
    await refreshOnlineRoom()
    onlineOverlay.hidden = false
    message.textContent = 'The room is ready for another round.'
  } catch (error) {
    message.textContent = error instanceof Error ? error.message : 'Could not restart the online game.'
  } finally { setOnlineBusy(false) }
}

async function startOnline() {
  if (!onlineRoomId || !onlineIsHost || onlineBusy) return
  setOnlineBusy(true)
  onlineError.textContent = ''
  try {
    await startOnlineGame(onlineRoomId)
    await refreshOnlineRoom()
  } catch (error) {
    onlineError.textContent = error instanceof Error ? error.message : 'Could not start the online game.'
  } finally { setOnlineBusy(false) }
}

async function rollOnlineDice() {
  if (!onlineRoomId || rolling || onlineBusy || finished || onlineActiveCard) return
  rolling = true
  renderHud()
  try {
    const moverIndex = activePlayer
    const from = players[moverIndex]?.position ?? 0
    const result = await rollOnlineTurn(onlineRoomId)
    await animateDie(result.roll)
    diceFace.textContent = String(result.roll)
    if (result.to_position !== from) {
      if (from === 0 && result.to_position === 1) {
        await animateTo(moverIndex, 1)
      } else if (from > 0) {
        const rawLanding = from + result.roll
        if (rawLanding <= 100) {
          await animateTo(moverIndex, rawLanding)
          if (snakes[rawLanding]) await animateTraversal(moverIndex, rawLanding, result.to_position, 'snake')
          else if (ladders[rawLanding]) await animateTraversal(moverIndex, rawLanding, result.to_position, 'ladder')
        }
      }
    }
    const movementMessage = result.clothing_penalty
      ? `${result.event}. Clothing penalty: ${result.clothing_penalty}. Only proceed if everyone is comfortable.`
      : result.event
    await refreshOnlineRoom()
    if (result.requires_card && onlineRoomId) {
      const card = await drawOnlineCard(onlineRoomId, 'punishment')
      await refreshOnlineRoom()
      message.textContent = card.empty
        ? `${movementMessage} ${card.message ?? 'The configured punishment deck is empty; the turn has advanced.'}`
        : movementMessage
    } else if (result.extra_turn) {
      message.textContent = `${movementMessage}. Six! Roll again.`
    } else {
      message.textContent = movementMessage
    }
  } catch (error) {
    message.textContent = error instanceof Error ? error.message : 'Online roll failed.'
  } finally {
    rolling = false
    renderHud()
  }
}

async function drawOnlinePrompt(type: 'truth' | 'dare' | 'punishment') {
  if (!onlineRoomId || onlineBusy || rolling || finished || onlineActiveCard) return
  setOnlineBusy(true)
  try {
    const card = await drawOnlineCard(onlineRoomId, type)
    await refreshOnlineRoom()
    if (card.empty) message.textContent = card.message ?? `The ${type} deck is empty.`
  } catch (error) {
    message.textContent = error instanceof Error ? error.message : 'Could not draw a card.'
  } finally { setOnlineBusy(false) }
}

async function resolveOnlinePrompt(passed: boolean) {
  if (!onlineRoomId || !onlineActiveCard || onlineBusy) return
  setOnlineBusy(true)
  try {
    await resolveOnlineCard(onlineRoomId, passed)
    await refreshOnlineRoom()
    message.textContent = passed ? 'Card passed. No explanation needed.' : 'Card completed.'
  } catch (error) {
    message.textContent = error instanceof Error ? error.message : 'Could not resolve the card.'
  } finally { setOnlineBusy(false) }
}

async function leaveOnlineRoom() {
  if (onlineChannel) {
    await removeOnlineChannel(onlineChannel)
    onlineChannel = null
  }
  onlineRoomId = null
  onlineSnapshot = null
  onlineActiveCard = null
  onlineIsHost = false
  players.forEach(player => { player.mesh?.material?.dispose(); player.mesh?.dispose(); player.mesh = null })
  players = []
  statusText.textContent = 'LOCAL PROTOTYPE'
  finished = false
}

document.querySelector('#onlineFromSetup')!.addEventListener('click', () => {
  setupOverlay.hidden = true
  onlineOverlay.hidden = false
  onlineError.textContent = ''
})
document.querySelector('#onlineButton')!.addEventListener('click', () => {
  onlineOverlay.hidden = false
  onlineError.textContent = ''
})
document.querySelector('#closeOnline')!.addEventListener('click', () => { onlineOverlay.hidden = true; if (!onlineRoomId && !players.length) setupOverlay.hidden = false })
document.querySelector('#setupButton')!.addEventListener('click', () => {
  if (onlineRoomId) void leaveOnlineRoom()
})
onlineCreateButton.addEventListener('click', () => void createOnline())
onlineJoinButton.addEventListener('click', () => void joinOnline())
onlineStartButton.addEventListener('click', () => void startOnline())
restartOnlineButton.addEventListener('click', () => void restartOnline())
document.querySelector('#copyOnlineCode')!.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(onlineRoomCode); onlineError.textContent = 'Room code copied.' }
  catch { onlineError.textContent = `Share this code: ${onlineRoomCode}` }
})
onlineCodeInput.addEventListener('input', () => { onlineCodeInput.value = onlineCodeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6) })

// Initialize Havok once; the first roll waits for this promise.
dicePhysicsInit = initializeDicePhysics()
openSetup()

engine.runRenderLoop(() => scene.render())
window.addEventListener('resize', () => engine.resize())
