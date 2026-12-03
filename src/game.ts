import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

export type GameEvent = { type: 'mission' | 'discovery' | 'mode' | 'pause' | 'shop' | 'inventory' | 'position' | 'interaction' | 'pickup'; amount?: number; detail?: string; item?: string; x?: number; z?: number }

const roads = [-72, -48, -24, 0, 24, 48, 72]
const buildingColors = ['#d0a470', '#c7d4dc', '#9d7474', '#e6d4ad', '#6d8493']
const clothes = ['#f59e0b', '#ec4899', '#38bdf8', '#8b5cf6', '#34d399', '#fb923c', '#f43f5e', '#22c55e']

function person(color: string, scale = 1, skin = '#b97854') {
  const group = new THREE.Group()
  const fabric = new THREE.MeshStandardMaterial({ color, roughness: .72 })
  const skinMaterial = new THREE.MeshStandardMaterial({ color: skin, roughness: .82 })
  const darkMaterial = new THREE.MeshStandardMaterial({ color: '#18202c', roughness: .9 })
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(.31 * scale, .45 * scale, 1.05 * scale, 12), fabric); torso.position.y = 1.25 * scale
  const hips = new THREE.Mesh(new THREE.CylinderGeometry(.34 * scale, .38 * scale, .24 * scale, 10), darkMaterial); hips.position.y = .72 * scale
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(.13 * scale, .15 * scale, .24 * scale, 10), skinMaterial); neck.position.y = 1.87 * scale
  const head = new THREE.Mesh(new THREE.SphereGeometry(.34 * scale, 16, 12), skinMaterial); head.scale.set(.9, 1.08, .86); head.position.y = 2.16 * scale
  const hair = new THREE.Mesh(new THREE.SphereGeometry(.35 * scale, 14, 9, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#291b16', roughness: 1 })); hair.position.y = 2.31 * scale
  const eyeMaterial = new THREE.MeshBasicMaterial({ color: '#101827' }); const smileMaterial = new THREE.MeshBasicMaterial({ color: '#7d342d' })
  ;[-.115, .115].forEach((x) => { const eye = new THREE.Mesh(new THREE.SphereGeometry(.042 * scale, 8, 6), eyeMaterial); eye.position.set(x * scale, 2.21 * scale, -.292 * scale); group.add(eye) })
  const nose = new THREE.Mesh(new THREE.ConeGeometry(.04 * scale, .12 * scale, 7), skinMaterial); nose.rotation.x = -Math.PI / 2; nose.position.set(0, 2.1 * scale, -.315 * scale)
  const smile = new THREE.Mesh(new THREE.BoxGeometry(.15 * scale, .028 * scale, .02 * scale), smileMaterial); smile.position.set(0, 1.99 * scale, -.3 * scale)
  const legs = [-.18, .18].map((x) => { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.13 * scale, .16 * scale, .7 * scale, 9), darkMaterial); leg.position.set(x * scale, .37 * scale, 0); const shoe = new THREE.Mesh(new THREE.BoxGeometry(.2 * scale, .12 * scale, .36 * scale), new THREE.MeshStandardMaterial({ color: '#121722' })); shoe.position.set(x * scale, .04 * scale, -.07 * scale); group.add(leg, shoe); return leg })
  const arms = [-1, 1].map((side) => { const arm = new THREE.Mesh(new THREE.CylinderGeometry(.105 * scale, .13 * scale, .68 * scale, 9), fabric); arm.position.set(side * .47 * scale, 1.3 * scale, 0); arm.rotation.z = side * .18; const hand = new THREE.Mesh(new THREE.SphereGeometry(.12 * scale, 9, 7), skinMaterial); hand.position.set(side * .56 * scale, .91 * scale, -.02 * scale); group.add(arm, hand); return arm })
  group.userData.legs = legs; group.userData.arms = arms; group.add(torso, hips, neck, head, hair, nose, smile)
  return group
}

function moneyBundle() {
  const group = new THREE.Group(); const note = new THREE.MeshStandardMaterial({ color: '#3ca76a', roughness: .72 }); const band = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: .52 })
  for (let layer = 0; layer < 3; layer += 1) { const bill = new THREE.Mesh(new THREE.BoxGeometry(.82, .08, .48), note); bill.position.y = .12 + layer * .08; group.add(bill) }
  const wrap = new THREE.Mesh(new THREE.BoxGeometry(.2, .28, .51), band); wrap.position.y = .2; group.add(wrap)
  return group
}

function trainingGear() {
  const group = new THREE.Group(); const material = new THREE.MeshStandardMaterial({ color: '#26374d', metalness: .2, roughness: .6 })
  const grip = new THREE.Mesh(new THREE.BoxGeometry(.2, .3, .16), material); grip.position.set(0, .16, .05); const top = new THREE.Mesh(new THREE.BoxGeometry(.56, .16, .18), material); top.position.set(.12, .34, 0); group.add(grip, top)
  return group
}

export function createCity(canvas: HTMLCanvasElement, onEvent: (event: GameEvent) => void, initialMission = 0) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#73b7dc'); scene.fog = new THREE.Fog('#73b7dc', 74, 250)
  const camera = new THREE.PerspectiveCamera(58, 1, .1, 500); camera.position.set(0, 12, 21)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true
  scene.add(new THREE.HemisphereLight('#e1f5ff', '#2e5335', 2.4)); const sun = new THREE.DirectionalLight('#fff0c0', 2.1); sun.position.set(-50, 75, 40); sun.castShadow = true; scene.add(sun)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), new THREE.MeshStandardMaterial({ color: '#628b59', roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground)
  const roadMaterial = new THREE.MeshStandardMaterial({ color: '#303940', roughness: .9 })
  roads.forEach((road) => { const h = new THREE.Mesh(new THREE.BoxGeometry(190, .1, 8), roadMaterial); h.position.set(0, .06, road); const v = new THREE.Mesh(new THREE.BoxGeometry(8, .1, 190), roadMaterial); v.position.set(road, .06, 0); scene.add(h, v) })
  const walls: THREE.Box3[] = []
  for (let x = -60; x <= 60; x += 12) for (let z = -60; z <= 60; z += 12) {
    if (roads.some((road) => Math.abs(road - x) < 3 || Math.abs(road - z) < 3)) continue
    const height = 5 + Math.random() * 21; const building = new THREE.Mesh(new THREE.BoxGeometry(7.2, height, 7.2), new THREE.MeshStandardMaterial({ color: buildingColors[Math.floor(Math.random() * buildingColors.length)], roughness: .78 }))
    building.position.set(x, height / 2, z); building.castShadow = building.receiveShadow = true; scene.add(building); walls.push(new THREE.Box3().setFromCenterAndSize(building.position, new THREE.Vector3(7.2, height, 7.2)))
    const windowMaterial = new THREE.MeshStandardMaterial({ color: '#9be7ff', emissive: '#507f96', emissiveIntensity: .6 })
    for (let level = 2; level < Math.min(height - 1, 16); level += 3) for (const offset of [-2.1, 0, 2.1]) { const window = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.3), windowMaterial); window.position.set(x + offset, level, z + 3.62); scene.add(window) }
  }
  const vehicle = (color: string) => { const group = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, .8, 5.8), new THREE.MeshStandardMaterial({ color, metalness: .25, roughness: .25 })); body.position.y = 1.05; const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.45, .9, 3), new THREE.MeshStandardMaterial({ color: '#0f3556', metalness: .35, roughness: .15 })); cabin.position.set(0, 1.72, -.2); group.add(body, cabin); const lightMaterial = new THREE.MeshBasicMaterial({ color: '#fff6bd' }); [-1.05, 1.05].forEach((x) => { const light = new THREE.Mesh(new THREE.BoxGeometry(.42, .24, .06), lightMaterial); light.position.set(x, 1.05, -2.93); group.add(light) }); [-1.4, 1.4].forEach((x) => [-1.9, 1.9].forEach((z) => { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .35, 12), new THREE.MeshStandardMaterial({ color: '#101217' })); wheel.rotation.z = Math.PI / 2; wheel.position.set(x, .63, z); group.add(wheel) })); return group }
  let car = vehicle('#ef4444')
  car.position.set(0, 0, 9); scene.add(car)
  const player = person('#f8fafc', 1.12); player.position.set(3.3, 0, 9); player.visible = false; scene.add(player)
  let playerMixer: THREE.AnimationMixer | undefined; let playerAction: THREE.AnimationAction | undefined
  new GLTFLoader().load('/assets/soldier.glb', (gltf) => { player.children.forEach((part) => part.visible = false); const model = gltf.scene; model.scale.setScalar(1.05); model.rotation.y = Math.PI; player.add(model); playerMixer = new THREE.AnimationMixer(model); playerAction = playerMixer.clipAction(gltf.animations[1] ?? gltf.animations[0]); playerAction.play(); playerAction.paused = true })
  const crowd: { mesh: THREE.Group; speed: number; limit: number; active: boolean; line: string }[] = []
  const dialogue = ['Beautiful day for a city drive.', 'The market has useful gear if you have cash.', 'Stay clear of traffic at the crossroads.', 'I heard there is a discovery near the old cinema.', 'The city changes when the lights come on.']
  const skinTones = ['#f0c3a4', '#c98e6b', '#9f6248', '#70412f', '#e1ad87']
  for (let index = 0; index < 36; index += 1) {
    const walker = person(clothes[index % clothes.length], .88 + (index % 4) * .06, skinTones[index % skinTones.length]); const horizontal = index % 2 === 0; const lane = roads[index % roads.length] + (index % 3 - 1) * 5.8
    walker.position.set(horizontal ? -82 + Math.random() * 164 : lane, 0, horizontal ? lane : -82 + Math.random() * 164); walker.rotation.y = horizontal ? Math.PI / 2 : 0; scene.add(walker); crowd.push({ mesh: walker, speed: .5 + Math.random() * .5, limit: 76, active: true, line: dialogue[index % dialogue.length] })
  }
  const shopPosition = new THREE.Vector3(-16, 0, -14); const shop = new THREE.Group(); const shopFront = new THREE.Mesh(new THREE.BoxGeometry(7, 4, 5), new THREE.MeshStandardMaterial({ color: '#445a70' })); shopFront.position.y = 2; const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.7, 1), new THREE.MeshBasicMaterial({ color: '#facc15' })); sign.position.set(0, 3.3, 2.52); shop.add(shopFront, sign); shop.position.copy(shopPosition); scene.add(shop)
  const traffic: { mesh: THREE.Group; speed: number; horizontal: boolean; limit: number; stoppedUntil: number }[] = []
  const trafficColors = ['#0ea5e9', '#f97316', '#a855f7', '#eab308', '#10b981']
  for (let index = 0; index < 16; index += 1) { const horizontal = index % 2 === 0; const trafficCar = vehicle(trafficColors[index % trafficColors.length]); const lane = roads[index % roads.length] + (index % 2 ? 2.1 : -2.1); trafficCar.position.set(horizontal ? -86 + Math.random() * 172 : lane, 0, horizontal ? lane : -86 + Math.random() * 172); trafficCar.rotation.y = horizontal ? Math.PI / 2 : 0; scene.add(trafficCar); traffic.push({ mesh: trafficCar, speed: 6 + Math.random() * 5, horizontal, limit: 88, stoppedUntil: 0 }) }
  const targets = [new THREE.Vector3(-24, 0, 0), new THREE.Vector3(24, 0, -24), new THREE.Vector3(0, 0, -66)]; let mission = initialMission
  const marker = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(3.5, .23, 10, 28), new THREE.MeshBasicMaterial({ color: '#facc15' })); ring.rotation.x = Math.PI / 2; ring.position.y = .4
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.65, 8, 18, 1, true), new THREE.MeshBasicMaterial({ color: '#facc15', transparent: true, opacity: .18, side: THREE.DoubleSide })); beam.position.y = 4; marker.add(ring, beam); if (targets[mission]) marker.position.copy(targets[mission]); else marker.visible = false; scene.add(marker)
  const discoveries = [[-47, -47, 'Cinema cash stash'], [48, 24, 'Street-art cash stash'], [-24, 48, 'Radio cash stash']].map(([x, z, detail]) => { const gem = moneyBundle(); gem.position.set(Number(x), .2, Number(z)); scene.add(gem); return { gem, detail: String(detail), found: false } })
  const drops: { mesh: THREE.Group; amount?: number; item?: string }[] = []
  const keys = new Set<string>(); let started = false; let driving = true; let paused = false; let verticalVelocity = 0; let shopPrompted = false; let playerWalking = false; let looking = false; let cameraPitch = .38
  const canMove = (position: THREE.Vector3, radius: number) => !walls.some((wall) => wall.clone().expandByScalar(radius).containsPoint(position))
  const move = (object: THREE.Object3D, speed: number, delta: number, radius: number) => { const next = new THREE.Vector3(0, 0, -speed * delta).applyQuaternion(object.quaternion).add(object.position); if (canMove(next, radius)) object.position.copy(next) }
  const toggleVehicle = () => {
    if (!started) return
    if (driving) { player.position.copy(car.position).add(new THREE.Vector3(3.1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), car.rotation.y)); player.rotation.y = car.rotation.y; player.visible = true; driving = false; onEvent({ type: 'mode', detail: 'On foot — press Enter beside a car to take it.' }) }
    else { const nearby = [car, ...traffic.map((entry) => entry.mesh)].sort((first, second) => player.position.distanceTo(first.position) - player.position.distanceTo(second.position))[0]; if (nearby && player.position.distanceTo(nearby.position) < 4.5) { car = nearby; player.visible = false; driving = true; onEvent({ type: 'mode', detail: 'Vehicle taken — drive carefully through traffic.' }) } else onEvent({ type: 'mode', detail: 'Move closer to a car to take it.' }) }
  }
  const dropFrom = (position: THREE.Vector3) => { const cash = Math.random() < .78; const mesh = cash ? moneyBundle() : trainingGear(); mesh.position.copy(position).add(new THREE.Vector3((Math.random() - .5) * .7, .12, (Math.random() - .5) * .7)); scene.add(mesh); drops.push({ mesh, amount: cash ? 35 : undefined, item: cash ? undefined : 'Training sidearm' }) }
  const knockDown = (target: { mesh: THREE.Group; active: boolean }) => { if (!target.active) return; target.active = false; target.mesh.rotation.z = Math.PI / 2; dropFrom(target.mesh.position); onEvent({ type: 'mode', detail: 'Resident incapacitated. A dropped item is nearby.' }) }
  const hitNearest = () => { const target = crowd.filter((npc) => npc.active).sort((a, b) => player.position.distanceTo(a.mesh.position) - player.position.distanceTo(b.mesh.position))[0]; if (target && player.position.distanceTo(target.mesh.position) < 3.3) knockDown(target); else onEvent({ type: 'mode', detail: 'No NPC close enough to interact with.' }) }
  const talkNearest = () => { const target = crowd.filter((npc) => npc.active).sort((a, b) => player.position.distanceTo(a.mesh.position) - player.position.distanceTo(b.mesh.position))[0]; if (target && player.position.distanceTo(target.mesh.position) < 4) onEvent({ type: 'interaction', detail: `Resident: “${target.line}”` }); else onEvent({ type: 'interaction', detail: 'Walk close to a resident to talk.' }) }
  const down = (event: KeyboardEvent) => { const key = event.key.toLowerCase(); if (key === 'enter' && !event.repeat) toggleVehicle(); if (key === 'escape' && !event.repeat) { paused = !paused; onEvent({ type: 'pause', detail: paused ? 'paused' : 'playing' }) } if (key === 'i' && !event.repeat) onEvent({ type: 'inventory' }); if (key === 'f' && !event.repeat && !driving && !paused) hitNearest(); if (key === 'q' && !event.repeat && !driving && !paused) talkNearest(); keys.add(key) }; const up = (event: KeyboardEvent) => keys.delete(event.key.toLowerCase()); const beginLook = () => { looking = true; canvas.style.cursor = 'grabbing' }; const endLook = () => { looking = false; canvas.style.cursor = 'grab' }; const look = (event: MouseEvent) => { if (!looking || !started || paused) return; const actor = driving ? car : player; actor.rotation.y -= event.movementX * .007; cameraPitch = THREE.MathUtils.clamp(cameraPitch + event.movementY * .006, .16, .8) }; canvas.style.cursor = 'grab'; canvas.addEventListener('mousedown', beginLook); addEventListener('mouseup', endLook); addEventListener('mousemove', look); addEventListener('keydown', down); addEventListener('keyup', up)
  let frame = 0; let last = performance.now(); let lastMapUpdate = 0; let lastTrafficImpact = 0
  const resize = () => { const { clientWidth: width, clientHeight: height } = canvas; renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix() }; const observer = new ResizeObserver(resize); observer.observe(canvas); resize()
  const tick = (now: number) => {
    const delta = Math.min((now - last) / 1000, .05); last = now
    const daylight = .42 + (Math.sin(now / 45000) + 1) * .29; scene.background = new THREE.Color().setHSL(.57, .5, Math.max(.13, daylight)); scene.fog?.color.copy(scene.background); sun.intensity = daylight * 2.8
    if (started && !paused) {
      const forward = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0); const turn = (keys.has('a') || keys.has('arrowleft') ? 1 : 0) - (keys.has('d') || keys.has('arrowright') ? 1 : 0); const actor = driving ? car : player
      playerWalking = !driving && forward !== 0
      if (forward) actor.rotation.y += turn * delta * (driving ? 1.8 : 2.6) * Math.sign(forward); move(actor, forward * (driving ? (keys.has(' ') ? 0 : 15) : 7), delta, driving ? 2.6 : .7)
      if (!driving && keys.has('shift')) move(player, forward * 4, delta, .7)
      if (!driving && keys.has(' ') && player.position.y <= 0.01) verticalVelocity = 7
      if (!driving) { verticalVelocity -= 18 * delta; player.position.y = Math.max(0, player.position.y + verticalVelocity * delta); if (player.position.y === 0) verticalVelocity = 0 }
      actor.position.x = THREE.MathUtils.clamp(actor.position.x, -85, 85); actor.position.z = THREE.MathUtils.clamp(actor.position.z, -85, 85)
      const cameraDistance = driving ? 16 : 11; const cameraHeight = (driving ? 6 : 4) + cameraPitch * 10; const desired = actor.position.clone().add(new THREE.Vector3(0, cameraHeight, cameraDistance).applyAxisAngle(new THREE.Vector3(0, 1, 0), actor.rotation.y)); camera.position.lerp(desired, .065); camera.lookAt(actor.position.x, driving ? 1.1 : 1.35, actor.position.z)
      if (now - lastMapUpdate > 180) { lastMapUpdate = now; onEvent({ type: 'position', x: actor.position.x, z: actor.position.z }) }
      discoveries.forEach((item) => { if (item.found) return; item.gem.rotation.y += delta * 2; item.gem.position.y = .25 + Math.sin(now / 260) * .16; if (actor.position.distanceTo(item.gem.position) < 4) { item.found = true; scene.remove(item.gem); onEvent({ type: 'discovery', amount: 100, detail: item.detail }) } })
      for (let index = drops.length - 1; index >= 0; index -= 1) { const drop = drops[index]; drop.mesh.rotation.y += delta * 2; if (actor.position.distanceTo(drop.mesh.position) < 2.2) { scene.remove(drop.mesh); drops.splice(index, 1); onEvent({ type: 'pickup', amount: drop.amount, item: drop.item, detail: drop.amount ? 'Cash collected: $35.' : 'Training sidearm added to inventory.' }) } }
      if (driving) traffic.forEach((entry) => { if (entry.mesh === car || car.position.distanceTo(entry.mesh.position) > 3.8 || now - lastTrafficImpact < 900) return; lastTrafficImpact = now; entry.stoppedUntil = now + 1200; entry.mesh.rotation.y += .6; car.position.add(new THREE.Vector3(0, 0, 1.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), car.rotation.y)); onEvent({ type: 'mode', detail: 'Traffic collision — the other car spun out.' }) })
      if (mission < targets.length && actor.position.distanceTo(marker.position) < 4.7) { onEvent({ type: 'mission', amount: [250, 400, 650][mission] }); mission += 1; if (mission < targets.length) marker.position.copy(targets[mission]); else marker.visible = false }
      if (actor.position.distanceTo(shopPosition) < 7 && !shopPrompted) { shopPrompted = true; onEvent({ type: 'shop', detail: 'Metro Market is open — buy gear with your cash.' }) }
    }
    if (!paused) { crowd.forEach((npc) => { const { mesh, speed, limit, active } = npc; if (!active) return; mesh.translateZ(speed * delta); if (Math.abs(mesh.position.x) > limit || Math.abs(mesh.position.z) > limit) mesh.rotation.y += Math.PI; const legs = mesh.userData.legs as THREE.Mesh[]; const arms = mesh.userData.arms as THREE.Mesh[]; legs.forEach((leg, index) => leg.rotation.x = Math.sin(now / 120 * speed + index * Math.PI) * .55); arms.forEach((arm, index) => arm.rotation.x = Math.sin(now / 120 * speed + (index + 1) * Math.PI) * .45); if (driving && car.position.distanceTo(mesh.position) < 2.7) knockDown(npc) }); traffic.forEach(({ mesh, speed, limit, stoppedUntil }) => { if (mesh === car || now < stoppedUntil) return; mesh.translateZ(speed * delta); if (Math.abs(mesh.position.x) > limit || Math.abs(mesh.position.z) > limit) mesh.position.multiplyScalar(-.98) }); if (!driving) { const legs = player.userData.legs as THREE.Mesh[]; const arms = player.userData.arms as THREE.Mesh[]; legs.forEach((leg, index) => leg.rotation.x = playerWalking ? Math.sin(now / 90 + index * Math.PI) * .6 : 0); arms.forEach((arm, index) => arm.rotation.x = playerWalking ? Math.sin(now / 90 + (index + 1) * Math.PI) * .5 : 0) } }
    if (playerAction) playerAction.paused = driving || !playerWalking; playerMixer?.update(delta); marker.rotation.y += delta; renderer.render(scene, camera); frame = requestAnimationFrame(tick)
  }; frame = requestAnimationFrame(tick)
  return { start: () => { started = true; onEvent({ type: 'mode', detail: 'Driving — drag the mouse to look and steer.' }) }, togglePause: () => { paused = !paused; onEvent({ type: 'pause', detail: paused ? 'paused' : 'playing' }) }, stop: () => { cancelAnimationFrame(frame); observer.disconnect(); canvas.removeEventListener('mousedown', beginLook); removeEventListener('mouseup', endLook); removeEventListener('mousemove', look); removeEventListener('keydown', down); removeEventListener('keyup', up); renderer.dispose() } }
}
