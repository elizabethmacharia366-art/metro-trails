import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { OrbitControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/OrbitControls.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#78b9e0');
scene.fog = new THREE.Fog('#78b9e0', 75, 270);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, .1, 600);
camera.position.set(12, 10, 18);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);
const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.maxPolarAngle = 1.42;
scene.add(new THREE.HemisphereLight('#d7f0ff', '#3b5235', 2.4));
const sun = new THREE.DirectionalLight('#fff2c3', 2.2); sun.position.set(-50, 80, 20); sun.castShadow = true; scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(360, 360), new THREE.MeshStandardMaterial({ color: '#5f8957', roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const roadMat = new THREE.MeshStandardMaterial({ color: '#2c353c', roughness: .95 });
for (let coordinate = -72; coordinate <= 72; coordinate += 24) {
  const horizontal = new THREE.Mesh(new THREE.BoxGeometry(180, .12, 8), roadMat); horizontal.position.set(0, .05, coordinate); horizontal.receiveShadow = true; scene.add(horizontal);
  const vertical = new THREE.Mesh(new THREE.BoxGeometry(8, .12, 180), roadMat); vertical.position.set(coordinate, .05, 0); vertical.receiveShadow = true; scene.add(vertical);
}
const buildingColors = ['#d0a470', '#c7d4dc', '#9d7474', '#e6d4ad', '#6d8493'];
for (let x = -60; x <= 60; x += 12) for (let z = -60; z <= 60; z += 12) {
  if (Math.abs(x % 24) < 1 || Math.abs(z % 24) < 1) continue;
  const height = 5 + Math.random() * 23;
  const building = new THREE.Mesh(new THREE.BoxGeometry(7 + Math.random() * 2, height, 7 + Math.random() * 2), new THREE.MeshStandardMaterial({ color: buildingColors[Math.floor(Math.random() * buildingColors.length)], roughness: .8 }));
  building.position.set(x + (Math.random() - .5) * 2, height / 2, z + (Math.random() - .5) * 2); building.castShadow = building.receiveShadow = true; scene.add(building);
}
function addTree(x, z) { const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.35, .45, 2.5), new THREE.MeshStandardMaterial({ color: '#5d3824' })); trunk.position.set(x, 1.25, z); const crown = new THREE.Mesh(new THREE.SphereGeometry(2.1, 10, 8), new THREE.MeshStandardMaterial({ color: '#237a4b' })); crown.position.set(x, 4, z); scene.add(trunk, crown); }
for (let index = 0; index < 75; index++) addTree((Math.random() - .5) * 165, (Math.random() - .5) * 165);

const car = new THREE.Group(); const carBody = new THREE.Mesh(new THREE.BoxGeometry(3.3, .8, 6), new THREE.MeshStandardMaterial({ color: '#e94545', metalness: .3, roughness: .35 })); carBody.position.y = 1.05; carBody.castShadow = true;
const cabin = new THREE.Mesh(new THREE.BoxGeometry(2.5, .85, 3.1), new THREE.MeshStandardMaterial({ color: '#17334d', metalness: .5, roughness: .15 })); cabin.position.set(0, 1.72, -.15); car.add(carBody, cabin);
for (const x of [-1.45, 1.45]) for (const z of [-2, 2]) { const wheel = new THREE.Mesh(new THREE.CylinderGeometry(.65, .65, .38, 14), new THREE.MeshStandardMaterial({ color: '#101217' })); wheel.rotation.z = Math.PI / 2; wheel.position.set(x, .65, z); car.add(wheel); }
car.position.set(0, 0, 8); scene.add(car);

const pedestrians = []; function person(x, z, color) { const group = new THREE.Group(); const body = new THREE.Mesh(new THREE.CylinderGeometry(.35, .48, 1.35, 8), new THREE.MeshStandardMaterial({ color })); body.position.y = 1.15; const head = new THREE.Mesh(new THREE.SphereGeometry(.37, 10, 8), new THREE.MeshStandardMaterial({ color: '#a96f50' })); head.position.y = 2.05; group.add(body, head); group.position.set(x, 0, z); scene.add(group); pedestrians.push({ group, angle: Math.random() * 6.28, speed: .35 + Math.random() * .25 }); }
['#f0c34e','#e1768b','#65b8d6','#8155bd','#e08e3c','#5fc08c'].forEach((color, index) => person(-45 + index * 17, -20 + (index % 3) * 27, color));

const missions = [
  { title: 'First Shift', copy: 'Drive to the glowing garage marker.', target: new THREE.Vector3(-24, 0, 0), reward: 250 },
  { title: 'Market Run', copy: 'Find the supply crate by the market.', target: new THREE.Vector3(24, 0, -24), reward: 400 },
  { title: 'Hill Signal', copy: 'Deliver the signal at the north lookout.', target: new THREE.Vector3(0, 0, -66), reward: 650 }
]; let missionIndex = 0, money = 0;
const marker = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(3.5, .23, 10, 28), new THREE.MeshBasicMaterial({ color: '#ffd34d' })); ring.rotation.x = Math.PI / 2; ring.position.y = .4; const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd34d', transparent: true, opacity: .22, side: THREE.DoubleSide })); beam.position.y = 4; marker.add(ring, beam); scene.add(marker);
const discoveries = []; function discovery(x, z, label) { const gem = new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: '#47f5e7', emissive: '#158a92', emissiveIntensity: 1.3 })); gem.position.set(x, 2, z); scene.add(gem); discoveries.push({ gem, label, found: false }); }
discovery(-47, -47, 'Old cinema ticket: the first film shown here was outdoors.'); discovery(48, 24, 'Street-art note: this mural changes every rainy season.'); discovery(-24, 48, 'Radio fragment: a hidden rooftop party is planned tonight.');
function setMission() { const mission = missions[missionIndex]; if (!mission) { document.querySelector('#mission-title').textContent = 'City Legend'; document.querySelector('#mission-copy').textContent = 'All main missions complete. Search for the turquoise discoveries.'; marker.visible = false; return; } marker.position.copy(mission.target); document.querySelector('#mission-title').textContent = mission.title; document.querySelector('#mission-copy').textContent = mission.copy; document.querySelector('#mission-progress').style.width = `${missionIndex / missions.length * 100}%`; }
setMission();
const keys = {}; addEventListener('keydown', event => keys[event.key.toLowerCase()] = true); addEventListener('keyup', event => keys[event.key.toLowerCase()] = false);
const map = document.querySelector('#map'), mapContext = map.getContext('2d'); function drawMap() { mapContext.clearRect(0, 0, 170, 170); mapContext.fillStyle = '#173248'; mapContext.fillRect(0, 0, 170, 170); mapContext.strokeStyle = '#8295a1'; mapContext.lineWidth = 5; for (let coordinate = 10; coordinate < 170; coordinate += 23) { mapContext.beginPath(); mapContext.moveTo(coordinate, 0); mapContext.lineTo(coordinate, 170); mapContext.stroke(); mapContext.beginPath(); mapContext.moveTo(0, coordinate); mapContext.lineTo(170, coordinate); mapContext.stroke(); } const sx = value => 85 + value * .92; const sz = value => 85 + value * .92; if (missions[missionIndex]) { mapContext.fillStyle = '#ffd34d'; mapContext.beginPath(); mapContext.arc(sx(marker.position.x), sz(marker.position.z), 5, 0, 7); mapContext.fill(); } mapContext.fillStyle = '#e94545'; mapContext.beginPath(); mapContext.arc(sx(car.position.x), sz(car.position.z), 5, 0, 7); mapContext.fill(); }
let last = performance.now(); function animate(now) { requestAnimationFrame(animate); const delta = Math.min((now - last) / 1000, .05); last = now; const forward = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0); const steer = (keys.a || keys.arrowleft ? 1 : 0) - (keys.d || keys.arrowright ? 1 : 0); const speed = (keys[' '] ? 0 : forward * 15); if (forward) car.rotation.y += steer * delta * 1.8 * Math.sign(forward); car.translateZ(speed * delta); car.position.x = THREE.MathUtils.clamp(car.position.x, -85, 85); car.position.z = THREE.MathUtils.clamp(car.position.z, -85, 85);
  pedestrians.forEach(person => { person.group.position.x += Math.sin(person.angle) * person.speed * delta; person.group.position.z += Math.cos(person.angle) * person.speed * delta; person.angle += (Math.random() - .5) * delta; person.group.rotation.y = person.angle; }); marker.rotation.y += delta; marker.children[1].material.opacity = .16 + Math.sin(now / 300) * .07;
  discoveries.forEach(item => { if (item.found) return; item.gem.rotation.y += delta * 2; item.gem.position.y = 2 + Math.sin(now / 240 + item.gem.position.x) * .35; if (car.position.distanceTo(item.gem.position) < 4) { item.found = true; scene.remove(item.gem); money += 100; document.querySelector('#cash').textContent = `$ ${money}`; document.querySelector('#mission-copy').textContent = `Discovery found! ${item.label}`; } });
  if (missions[missionIndex] && car.position.distanceTo(marker.position) < 4.7) { money += missions[missionIndex].reward; document.querySelector('#cash').textContent = `$ ${money}`; missionIndex++; setMission(); }
  const desired = car.position.clone().add(new THREE.Vector3(0, 9, 14).applyAxisAngle(new THREE.Vector3(0, 1, 0), car.rotation.y)); if (!controls.enabled) camera.position.lerp(desired, .08); controls.target.lerp(car.position.clone().add(new THREE.Vector3(0, 1, 0)), .1); controls.update(); drawMap(); renderer.render(scene, camera); }
document.querySelector('#start-button').addEventListener('click', () => { document.querySelector('#start-screen').style.display = 'none'; controls.enabled = false; animate(performance.now()); });
addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); });
