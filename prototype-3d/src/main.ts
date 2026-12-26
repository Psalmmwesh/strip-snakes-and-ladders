import {
  ArcRotateCamera,
  Color3,
  Color4,
  DynamicTexture,
  Engine,
  HemisphericLight,
  MeshBuilder,
  PBRMaterial,
  Scene,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core'
import './style.css'

const root = document.querySelector<HTMLDivElement>('#app')
if (!root) throw new Error('App root not found')

root.innerHTML = `
  <header class="topbar">
    <div><span class="eyebrow">AFTER HOURS</span><h1>THE ANCIENT ARENA</h1></div>
    <div class="status"><span class="status-dot"></span> LOCAL PROTOTYPE</div>
  </header>
  <main class="stage">
    <canvas id="renderCanvas" aria-label="Interactive 3D Snakes and Ladders arena"></canvas>
    <section class="hud">
      <div class="turn-card"><span class="eyebrow">CURRENT TURN</span><strong id="turnName">Player 1</strong><span id="turnHint">Roll a six to enter the board</span></div>
      <div class="players" id="players"></div>
      <div class="action-card">
        <div class="dice-face" id="diceFace">⚄</div>
        <button id="rollButton">ROLL DICE</button>
        <p id="message" aria-live="polite">Welcome to the arena. Roll a six to begin.</p>
      </div>
    </section>
    <div class="camera-hint">DRAG TO ORBIT · SCROLL TO ZOOM</div>
  </main>
  <footer><span>100 SQUARES · SNAKES & LADDERS</span><span>3D PROTOTYPE · LOCAL PLAY</span></footer>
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
const key = new HemisphericLight('warm-fill', new Vector3(-0.5, 1, -0.3), scene)
key.diffuse = new Color3(1, 0.78, 0.52)
key.intensity = 0.35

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
for (let i = 0; i < 4; i++) {
  const mat = new StandardMaterial(`tile-tone-${i}`, scene)
  mat.diffuseColor = [new Color3(0.63, 0.55, 0.36), new Color3(0.34, 0.48, 0.39), new Color3(0.58, 0.42, 0.27), new Color3(0.39, 0.43, 0.38)][i]
  mat.specularColor = new Color3(0.12, 0.12, 0.12)
  tileMaterials.push(mat)
}

const squareMeshes = new Map<number, ReturnType<typeof MeshBuilder.CreateBox>>()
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
  squareMeshes.set(n, tile)
  const label = MeshBuilder.CreatePlane(`number-label-${n}`, { width: 0.56, height: 0.34 }, scene)
  label.position = new Vector3(tile.position.x, 0.755, tile.position.z)
  label.rotation.x = -Math.PI / 2
  const numberTexture = new DynamicTexture(`number-texture-${n}`, { width: 128, height: 80 }, scene, false)
  numberTexture.hasAlpha = true
  const context = numberTexture.getContext()
  context.clearRect(0, 0, 128, 80)
  context.fillStyle = '#211e16'
  context.font = 'bold 46px Georgia'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(String(n), 64, 40)
  numberTexture.update()
  const plaqueMat = new StandardMaterial(`plaque-${n}`, scene)
  plaqueMat.diffuseTexture = numberTexture
  plaqueMat.emissiveColor = new Color3(0.22, 0.2, 0.15)
  plaqueMat.disableLighting = true
  label.material = plaqueMat
}

// Simple stylized stone pillars frame the board while detailed assets are sourced.
for (const x of [-7.5, 7.5]) {
  for (const z of [-7.5, 7.5]) {
    const pillar = MeshBuilder.CreateCylinder('ruin-pillar', { height: 3.8, diameter: 0.75, tessellation: 8 }, scene)
    pillar.position = new Vector3(x, 1.9, z)
    const stone = new PBRMaterial('pillar-stone', scene)
    stone.albedoColor = new Color3(0.32, 0.31, 0.25)
    stone.roughness = 0.92
    pillar.material = stone
  }
}

const playerColors = [new Color3(0.85, 0.25, 0.16), new Color3(0.18, 0.55, 0.86)]
const players = [
  { name: 'Player 1', position: 0, mesh: null as ReturnType<typeof MeshBuilder.CreateCapsule> | null },
  { name: 'Player 2', position: 0, mesh: null as ReturnType<typeof MeshBuilder.CreateCapsule> | null },
]
players.forEach((player, index) => {
  const token = MeshBuilder.CreateCapsule(`player-token-${index + 1}`, { height: 0.9, radius: 0.28 }, scene)
  token.position = new Vector3(-5.5 + index * 0.45, 1.35, 6.1)
  const mat = new PBRMaterial(`player-material-${index + 1}`, scene)
  mat.albedoColor = playerColors[index]
  mat.metallic = 0.08
  mat.roughness = 0.42
  token.material = mat
  player.mesh = token
})

const snakes: Record<number, number> = { 17: 7, 54: 34, 62: 19, 98: 79 }
const ladders: Record<number, number> = { 3: 22, 8: 30, 28: 48, 71: 91 }
const turnName = document.querySelector<HTMLElement>('#turnName')!
const turnHint = document.querySelector<HTMLElement>('#turnHint')!
const message = document.querySelector<HTMLElement>('#message')!
const diceFace = document.querySelector<HTMLElement>('#diceFace')!
const playersPanel = document.querySelector<HTMLElement>('#players')!
const rollButton = document.querySelector<HTMLButtonElement>('#rollButton')!

let activePlayer = 0
let rolling = false
let finished = false

function renderHud() {
  turnName.textContent = players[activePlayer].name
  turnHint.textContent = players[activePlayer].position === 0 ? 'At start · needs a 6' : `Square ${players[activePlayer].position}`
  playersPanel.innerHTML = players.map((p, i) => `<div class="player-row ${i === activePlayer ? 'active' : ''}"><span class="swatch" style="background:${i === 0 ? '#d9402e' : '#328bd5'}"></span><span>${p.name}</span><b>${p.position === 0 ? 'START' : p.position + '/100'}</b></div>`).join('')
}
function moveToken(index: number) {
  const p = players[index]
  if (!p.mesh) return
  if (p.position === 0) {
    p.mesh.position = new Vector3(-5.5 + index * 0.45, 1.35, 6.1)
  } else {
    const target = squarePosition(p.position)
    p.mesh.position = new Vector3(target.x + (index === 0 ? -0.2 : 0.2), 1.25, target.z)
  }
}
function nextTurn() {
  activePlayer = (activePlayer + 1) % players.length
  renderHud()
}
async function rollDice() {
  if (rolling || finished) return
  rolling = true
  rollButton.disabled = true
  const roll = Math.floor(Math.random() * 6) + 1
  diceFace.textContent = '🎲'
  message.textContent = 'The dice is rolling…'
  await new Promise(resolve => setTimeout(resolve, 700))
  diceFace.textContent = String(roll)
  const player = players[activePlayer]
  if (player.position === 0 && roll !== 6) {
    message.textContent = `${player.name} rolled ${roll}. A six is required to enter. Turn passes.`
    nextTurn()
  } else {
    const destination = player.position === 0 ? 1 : player.position + roll
    if (destination > 100) {
      message.textContent = `Rolled ${roll}. Exact roll needed to reach 100; stay on ${player.position}.`
      nextTurn()
    } else {
      player.position = destination
      moveToken(activePlayer)
      if (snakes[destination]) {
        player.position = snakes[destination]
        message.textContent = `A snake! ${player.name} slides down to square ${player.position}.`
      } else if (ladders[destination]) {
        player.position = ladders[destination]
        message.textContent = `A ladder! ${player.name} climbs to square ${player.position}.`
      } else if (player.position === 100) {
        finished = true
        message.textContent = `🏆 ${player.name} wins the arena!`
      } else {
        message.textContent = `${player.name} moves to square ${player.position}.`
      }
      moveToken(activePlayer)
      if (!finished && roll !== 6) nextTurn()
      else if (!finished) message.textContent += ' Roll again!'
    }
  }
  renderHud()
  rolling = false
  rollButton.disabled = finished
}
rollButton.addEventListener('click', () => void rollDice())
renderHud()

engine.runRenderLoop(() => scene.render())
window.addEventListener('resize', () => engine.resize())
