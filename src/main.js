import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const SKILLS = ['Java','Spring Boot','PostgreSQL','pgvector','Ollama','React','Docker','Git'];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = innerWidth < 760;

const cards = [...document.querySelectorAll('.card')];
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('in-view')), { threshold: 0.2 });
cards.forEach(c => { seen.observe(c); c.addEventListener('click', () => c.matches(':hover') && matchMedia('(hover: hover)').matches || c.classList.toggle('flip')); });
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('c'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color('#140a06');
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.z = 14;
scene.add(new THREE.HemisphereLight('#fff3e8', '#4a2414', 1.6));
const sun = new THREE.DirectionalLight('#ffd2a8', 1.6);
sun.position.set(3, 4, 6); scene.add(sun);

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...o });
const skin = mat('#d99a73'), hair = mat('#1c1210', { roughness: 0.45, side: THREE.DoubleSide }),
  navy = mat('#f2650f'), white = mat('#fff8f0'), dark = mat('#201210', { roughness: 0.2 });
function add(parent, geo, m, x = 0, y = 0, z = 0) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); parent.add(o); return o;
}
const ball = (r) => new THREE.SphereGeometry(r, 32, 24);
function limb(parent, a, b, r, m) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A);
  const o = add(parent, new THREE.CapsuleGeometry(r, d.length(), 6, 16), m);
  o.position.copy(A).add(B).multiplyScalar(0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
}

// Heroine
const hero = new THREE.Group(); scene.add(hero);
add(hero, new THREE.CylinderGeometry(0.5, 0.75, 1.4, 32), navy, 0, -0.5);
add(hero, ball(0.5), navy, 0, 0.1).scale.set(1.3, 0.5, 1);
add(hero, new THREE.CylinderGeometry(0.24, 0.26, 0.5, 24), skin, 0, 0.3);
limb(hero, [-0.2, 0.2, 0.55], [-0.24, -0.45, 0.75], 0.035, white);
limb(hero, [0.2, 0.2, 0.55], [0.24, -0.45, 0.75], 0.035, white);
// matcha arm
limb(hero, [-0.65, 0.05, 0], [-1, -0.65, 0.2], 0.23, navy);
limb(hero, [-1, -0.65, 0.2], [-0.7, -0.5, 0.85], 0.2, navy);
add(hero, ball(0.18), skin, -0.68, -0.48, 0.9);
add(hero, new THREE.CylinderGeometry(0.23, 0.18, 0.55, 24), mat('#8fb84e'), -0.68, -0.3, 1.02);
add(hero, new THREE.CylinderGeometry(0.24, 0.24, 0.08, 24), white, -0.68, 0, 1.02);
limb(hero, [-0.68, 0, 1.02], [-0.55, 0.4, 1.02], 0.025, white);
// waving arm
limb(hero, [0.65, 0.05, 0], [1.2, -0.3, 0.2], 0.23, navy);
const wave = new THREE.Group(); wave.position.set(1.2, -0.3, 0.2); hero.add(wave);
limb(wave, [0, 0, 0], [0.2, 0.85, 0.1], 0.19, navy);
add(wave, ball(0.2), skin, 0.23, 1.02, 0.12).scale.set(1, 1.2, 0.6);
for (let i = -1; i < 3; i++) limb(wave, [0.2 + i * 0.09, 1.15, 0.12], [0.18 + i * 0.14, 1.37, 0.12], 0.04, skin);

const head = new THREE.Group(); head.position.y = 1.25; hero.add(head);
add(head, ball(1), skin);
add(head, new THREE.SphereGeometry(1.08, 32, 24, Math.PI, Math.PI), hair);
add(head, new THREE.SphereGeometry(1.07, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.3), hair).rotation.x = -0.3;
for (let k = 0; k < 18; k++) { // long wavy locks
  const a = Math.PI * (0.94 + (k / 17) * 1.12), pts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, r = 0.45 + 0.6 * Math.min(1, t * 3), w = Math.sin(t * 16 + k) * 0.15 * t;
    pts.push(new THREE.Vector3(Math.cos(a) * (r + w), 0.95 - t * 3, Math.sin(a) * (r + w) * (t > 0.6 ? 0.75 : 1)));
  }
  add(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.13, 8), hair);
  add(head, ball(0.13), hair).position.copy(pts[12]);
}
for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { // long side bangs
  const p = [[0.03,1.08,0.3],[0.45,0.82,0.66],[0.82,0.38,0.7],[0.98,-0.25,0.52],[0.86,-0.8,0.68],[1.08,-1.3,0.6],[0.92,-1.8,0.68]]
    .map(([x, y, z], i) => new THREE.Vector3(s * (x + k * 0.07), y - k * 0.03 * i, z - k * 0.14));
  add(head, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 48, 0.1, 8), hair);
  add(head, ball(0.1), hair).position.copy(p[6]);
}
const eyes = [], frame = new THREE.MeshBasicMaterial({ color: '#050403' });
function box(w, h, r, P) {
  P.moveTo(-w + r, -h); P.lineTo(w - r, -h); P.quadraticCurveTo(w, -h, w, -h + r); P.lineTo(w, h - r); P.quadraticCurveTo(w, h, w - r, h);
  P.lineTo(-w + r, h); P.quadraticCurveTo(-w, h, -w, h - r); P.lineTo(-w, -h + r); P.quadraticCurveTo(-w, -h, -w + r, -h); return P;
}
const rim = box(0.29, 0.23, 0.07, new THREE.Shape()); rim.holes.push(box(0.235, 0.175, 0.04, new THREE.Path()));
const rimGeo = new THREE.ExtrudeGeometry(rim, { depth: 0.05, bevelEnabled: false });
for (const s of [-1, 1]) {
  const eye = new THREE.Group(); eye.position.set(s * 0.34, 0.03, 0.93); head.add(eye); eyes.push(eye);
  add(eye, ball(0.11), dark).scale.set(1, 1.15, 0.5);
  add(eye, ball(0.032), white, 0.035, 0.045, 0.07);
  add(head, rimGeo, frame, s * 0.34, 0.02, 1.05);
  limb(head, [s * 0.6, 0.05, 1.07], [s * 1.02, 0.08, 0.2], 0.022, frame);
  limb(head, [s * 0.2, 0.37, 0.95], [s * 0.5, 0.36, 0.9], 0.028, hair);
  add(head, ball(0.065), mat('#ffc45a', { metalness: 0.8, roughness: 0.25 }), s * 1.02, -0.22, 0.12);
  add(head, ball(0.13), mat('#e27863'), s * 0.55, -0.27, 0.79).scale.set(1, 0.6, 0.35);
}
limb(head, [-0.08, 0.06, 1.09], [0.08, 0.06, 1.09], 0.022, frame);
add(head, ball(0.08), skin, 0, -0.18, 0.99);
add(head, new THREE.CircleGeometry(0.23, 32, Math.PI, Math.PI), white, 0, -0.37, 0.97);
add(head, new THREE.TorusGeometry(0.23, 0.028, 8, 32, Math.PI), mat('#b8434a'), 0, -0.37, 0.975).rotation.z = Math.PI;

// Canvas textures
function tex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const world = new THREE.Group(); hero.add(world);
const tiles = SKILLS.map(name => {
  const face = new THREE.MeshBasicMaterial({ map: tex(256, 256, g => {
    g.fillStyle = '#3a2015'; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#ff7a1a'; g.lineWidth = 8; g.strokeRect(0, 0, 256, 256);
    g.fillStyle = '#fff3e8'; g.font = '600 48px Outfit, sans-serif'; g.textAlign = 'center'; g.fillText(name, 128, 145, 230);
  }) });
  const side = mat('#ff7a1a');
  return add(world, new THREE.BoxGeometry(0.85, 0.85, 0.16), [side, side, side, side, face, side]);
});
const shape = new THREE.Shape([[0.15,0.7],[-0.35,-0.05],[-0.03,-0.05],[-0.15,-0.7],[0.38,0.12],[0.06,0.12]].map(p => new THREE.Vector2(...p)));
const boltGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelSize: 0.05, bevelThickness: 0.05 });
const gloss = mat('#ff7a1a', { emissive: '#ff5a00', emissiveIntensity: 0.9, roughness: 0.15 });
const bolts = [[-2.7, -2], [3.1, 2.7]].map(([x, y]) => add(world, boltGeo, gloss, x, y));
const laptop = new THREE.Group(); world.add(laptop);
add(laptop, new THREE.BoxGeometry(1.7, 0.1, 1.1), mat('#6b5a52', { metalness: 0.6 }));
add(laptop, new THREE.BoxGeometry(1.7, 1.1, 0.07), mat('#6b5a52', { metalness: 0.6 }), 0, 0.57, -0.55);
add(laptop, new THREE.PlaneGeometry(1.58, 0.98), new THREE.MeshBasicMaterial({ map: tex(512, 320, g => {
  g.fillStyle = '#140d0a'; g.fillRect(0, 0, 512, 320); g.font = '26px monospace';
  ['@RestController','class Hello {','  @GetMapping("/")','  String hi() {','    return "Hi, I’m Smriti";','  }','}']
    .forEach((s, i) => { g.fillStyle = i % 2 ? '#fff3e8' : '#ffb347'; g.fillText(s, 26, 48 + i * 40); });
}) }), 0, 0.57, -0.51);

for (const r of [2.55, 2.9]) add(world, new THREE.TorusGeometry(r, 0.01, 8, 120), new THREE.MeshBasicMaterial({ color: '#a8561f' }), 0, 0.35, -0.3);
add(hero, new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ transparent: true, map: tex(256, 128, g => {
  g.fillStyle = '#fff3e8'; g.font = '800 80px monospace'; g.textAlign = 'center'; g.fillText('</>', 128, 92);
}) }), 0, -0.75, 0.82);

// Glow behind her
add(hero, new THREE.PlaneGeometry(11, 11), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: tex(256, 256, g => {
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, 'rgba(210,70,20,.7)'); r.addColorStop(1, 'rgba(210,70,20,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
}) }), 0, 0.4, -3);

// Globe
const globe = new THREE.Group(); scene.add(globe);
function points(n, size, color, place) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) p.set(place(i, n), i * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ color, size }));
}
globe.add(points(phone ? 900 : 1800, 0.055, '#ffa23a', (i, n) => {
  const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.39996;
  return [Math.cos(a) * r * 2.4, y * 2.4, Math.sin(a) * r * 2.4];
}));
add(globe, new THREE.TorusGeometry(3, 0.015, 8, 100), gloss).rotation.x = 1.25;
const dust = points(phone ? 150 : 500, 0.035, '#8a4a22', () => [(Math.random() - 0.5) * 24, 6 - Math.random() * 34, -3 - Math.random() * 6]);
scene.add(dust);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), phone ? 0.35 : 0.55, 0.4, 0.8));
composer.addPass(new OutputPass());

const VH = 2 * 14 * Math.tan(THREE.MathUtils.degToRad(17.5));
function place(group, id, w, h, dy) {
  const r = document.getElementById(id).getBoundingClientRect(), u = VH / innerHeight;
  const s = Math.min(r.width * u / w, r.height * u / h);
  group.scale.setScalar(s);
  group.position.set((r.left + r.width / 2 - innerWidth / 2) * u, -(r.top + scrollY + r.height / 2 - innerHeight / 2) * u + dy * s, 0);
}
function resize() {
  renderer.setSize(innerWidth, innerHeight, false); composer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  place(hero, 'heroSlot', 7.6, 6.8, -0.35); place(globe, 'globeSlot', 6.4, 6, 0);
}
addEventListener('resize', resize); resize(); document.fonts.ready.then(resize);

const mouse = { x: 0, y: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; });
let cy = 0;
renderer.setAnimationLoop(ms => {
  const t = still ? 0 : ms / 1000;
  const target = -scrollY * VH / innerHeight;
  cy = still ? target : cy + (target - cy) * 0.12;
  camera.position.y = cy;
  head.rotation.y += (mouse.x * 0.45 - head.rotation.y) * 0.08;
  head.rotation.x += (mouse.y * 0.22 - head.rotation.x) * 0.08;
  eyes.forEach((e, i) => { e.position.x = (i ? 0.34 : -0.34) + mouse.x * 0.05; e.position.y = 0.03 - mouse.y * 0.04; });
  wave.rotation.z = Math.sin(t * 5) * 0.25;
  tiles.forEach((m, i) => {
    const a = t * 0.25 + i / tiles.length * Math.PI * 2;
    m.position.set(Math.cos(a) * 2.9, 0.35 + Math.sin(a) * 2.9, 0); m.rotation.y = Math.sin(t + i) * 0.35;
  });
  laptop.position.set(3.6, 0.1 + Math.sin(t * 1.4) * 0.12, -0.8); laptop.rotation.set(0.2, -0.4, 0);
  bolts.forEach((b, i) => { b.rotation.y = Math.sin(t + i * 2) * 0.6; });
  globe.rotation.y = t * 0.15 + mouse.x * 0.3;
  composer.render();
});
document.getElementById('cv').onclick = () => document.getElementById('resume').showModal();
