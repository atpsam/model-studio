'use strict';
/* ============================================================
   模型組合工作室 — M0 原型
   範圍（規格 §17 M0）：手掌游標＋掀盒＋取托盘＋模型剪剪 3 件
   验证重点：核心手感成立
   ============================================================ */

window.__errors = [];
window.addEventListener('error', function (e) { window.__errors.push(String(e.message)); });
const T0 = performance.now();

// ---------- DOM ----------
const container  = document.getElementById('app');
const cursorEl   = document.getElementById('cursor');
const tooltipEl  = document.getElementById('tooltip');
const hudHeldEl  = document.getElementById('hudHeld');
const hudCutEl   = document.getElementById('hudCut');
const overlayEl  = document.getElementById('overlay');
const ovTextEl   = document.getElementById('ovText');

// ---------- renderer / scene / camera ----------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2b2620);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
const camTarget = new THREE.Vector3(0, 0.4, 0.2);
let camDist = 10.5;
function placeCamera() {
  camera.position.set(0, camDist * 0.74, camDist * 0.68);
  camera.lookAt(camTarget);
}
placeCamera();

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0xfff2e0, 0x3a2c1c, 0.5));
const keyLight = new THREE.DirectionalLight(0xffe8c8, 0.95);
keyLight.position.set(5, 9, 5);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -9; keyLight.shadow.camera.right = 9;
keyLight.shadow.camera.top = 9;   keyLight.shadow.camera.bottom = -9;
keyLight.shadow.camera.near = 1;  keyLight.shadow.camera.far = 25;
keyLight.shadow.bias = -0.0006;
scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0xbcd4ff, 0.22);
fillLight.position.set(-6, 4, -3);
scene.add(fillLight);

// ---------- procedural textures ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}
const woodTex = canvasTex(512, 512, function (g) {
  g.fillStyle = '#7c5230'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 110; i++) {
    g.strokeStyle = 'rgba(' + (40 + Math.random() * 30 | 0) + ',' + (22 + Math.random() * 18 | 0) + ',10,' + (0.05 + Math.random() * 0.12).toFixed(2) + ')';
    g.lineWidth = 1 + Math.random() * 3;
    const y = Math.random() * 512;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(170, y + Math.random() * 8 - 4, 340, y + Math.random() * 8 - 4, 512, y + Math.random() * 6 - 3);
    g.stroke();
  }
});
woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping;
woodTex.repeat.set(3, 2);

const matTex = canvasTex(740, 480, function (g) {
  g.fillStyle = '#2c6e4f'; g.fillRect(0, 0, 740, 480);
  g.strokeStyle = 'rgba(255,255,255,0.13)'; g.lineWidth = 1;
  for (let x = 0; x <= 740; x += 37) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 480); g.stroke(); }
  for (let y = 0; y <= 480; y += 37) { g.beginPath(); g.moveTo(0, y); g.lineTo(740, y); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.30)'; g.lineWidth = 3;
  g.strokeRect(8, 8, 724, 464);
  g.fillStyle = 'rgba(255,255,255,0.28)'; g.font = '17px sans-serif';
  g.fillText('CUTTING MAT  ·  M0', 22, 456);
});

// ---------- desk / mat / wall ----------
const desk = new THREE.Mesh(
  new THREE.BoxGeometry(17, 0.5, 11),
  new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.75 }));
desk.position.y = -0.25;
desk.receiveShadow = true;
scene.add(desk);

const mat = new THREE.Mesh(
  new THREE.PlaneGeometry(7.4, 4.8),
  new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.92 }));
mat.rotation.x = -Math.PI / 2;
mat.position.set(0, 0.012, 1.1);
mat.receiveShadow = true;
scene.add(mat);

const wall = new THREE.Mesh(
  new THREE.PlaneGeometry(44, 18),
  new THREE.MeshStandardMaterial({ color: 0x4a4238, roughness: 1 }));
wall.position.set(0, 6, -7.5);
wall.receiveShadow = true;
scene.add(wall);

// ---------- model box ----------
const cardboard = new THREE.MeshStandardMaterial({ color: 0xb98d5f, roughness: 0.9 });
const boxGroup = new THREE.Group();
boxGroup.position.set(-0.2, 0, -2.35);
scene.add(boxGroup);

function boxSlab(w, h, d, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cardboard);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  m.userData = { isTray: false, isBoxPart: true };
  boxGroup.add(m);
  return m;
}
boxSlab(3.6, 0.12, 2.8, 0, 0.06, 0);
boxSlab(3.6, 1.00, 0.10, 0, 0.62, -1.35);
boxSlab(3.6, 1.00, 0.10, 0, 0.62, 1.35);
boxSlab(0.10, 1.00, 2.8, -1.75, 0.62, 0);
boxSlab(0.10, 1.00, 2.8, 1.75, 0.62, 0);

const labelTex = canvasTex(512, 128, function (g) {
  g.fillStyle = '#f3e9d8'; g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#8a2f2f'; g.font = 'bold 46px sans-serif'; g.textAlign = 'center';
  g.fillText('入門級 鋼彈', 256, 60);
  g.fillStyle = '#555'; g.font = '24px sans-serif';
  g.fillText('1/144  PROTOTYPE · M0', 256, 102);
});
const labelMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2.4, 0.6),
  new THREE.MeshStandardMaterial({ map: labelTex }));
labelMesh.position.set(0, 0.62, 1.41);
boxGroup.add(labelMesh);

// ---------- lid (hinged at back top edge) ----------
const lidPivot = new THREE.Group();
lidPivot.position.set(0, 1.12, -1.40);
boxGroup.add(lidPivot);

const lidMat = new THREE.MeshStandardMaterial({ color: 0xc79a68, roughness: 0.85 });
const lid = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.09, 2.9), lidMat);
lid.position.set(0, 0.045, 1.45);
lid.castShadow = true;
lid.userData = { isLid: true };
lidPivot.add(lid);

const lidWin = new THREE.Mesh(
  new THREE.PlaneGeometry(2.2, 1.4),
  new THREE.MeshStandardMaterial({ color: 0xcfe4ee, transparent: true, opacity: 0.32, roughness: 0.2 }));
lidWin.rotation.x = -Math.PI / 2;
lidWin.position.set(0, 0.095, 1.45);
lidWin.userData = { isLid: true };
lidPivot.add(lidWin);

// ---------- runner tray (inside box) ----------
const trayGroup = new THREE.Group();
trayGroup.position.set(0, 0.16, 0);
trayGroup.userData = { isTray: true };
boxGroup.add(trayGroup);

const trayBase = new THREE.Mesh(
  new THREE.BoxGeometry(3.3, 0.10, 2.5),
  new THREE.MeshStandardMaterial({ color: 0xd8cfc0, roughness: 0.9 }));
trayBase.position.y = 0.05;
trayBase.castShadow = true; trayBase.receiveShadow = true;
trayBase.userData = { isTray: true };
trayGroup.add(trayBase);

// stacked placeholder runners below the interactive one
for (let i = 0; i < 3; i++) {
  const r = new THREE.Mesh(
    new THREE.BoxGeometry(2.9, 0.05, 1.9),
    new THREE.MeshStandardMaterial({ color: 0x8b98a5, roughness: 0.6 }));
  r.position.set(0, 0.13 + i * 0.06, (i % 2 ? 0.1 : -0.1));
  r.castShadow = true;
  r.userData = { isTray: true };
  trayGroup.add(r);
}

// ---------- interactive runner (A) with 3 parts ----------
const runnerGroup = new THREE.Group();
runnerGroup.position.set(0, 0.36, 0);
trayGroup.add(runnerGroup);

const framePlastic = new THREE.MeshStandardMaterial({ color: 0x77848f, roughness: 0.5 });
function frameBar(w, d, x, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), framePlastic);
  m.position.set(x, 0, z);
  m.castShadow = true;
  m.userData = { isTray: true };
  runnerGroup.add(m);
  return m;
}
frameBar(2.9, 0.09, 0, -0.95);
frameBar(2.9, 0.09, 0, 0.95);
frameBar(0.09, 1.99, -1.45, 0);
frameBar(0.09, 1.99, 1.45, 0);
frameBar(0.07, 1.90, -0.45, 0);
frameBar(0.07, 1.90, 0.50, 0);

const partPlastic = new THREE.MeshStandardMaterial({ color: 0xb9c6d4, roughness: 0.4 });
const partWhite   = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.4 });
const partYellow  = new THREE.MeshStandardMaterial({ color: 0xf5d33c, roughness: 0.4 });
const partBlue    = new THREE.MeshStandardMaterial({ color: 0x3f6fb5, roughness: 0.4 });
const partDark    = new THREE.MeshStandardMaterial({ color: 0x666a70, roughness: 0.4 });

function makeHead() {
  const g = new THREE.Group();
  const main = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.40, 0.44), partPlastic);
  main.position.y = 0.20; g.add(main);
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.16, 0.10), partWhite);
  face.position.set(0, 0.16, 0.24); g.add(face);
  const finL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.34, 0.05), partYellow);
  finL.position.set(-0.12, 0.50, 0.10); finL.rotation.z = 0.5; g.add(finL);
  const finR = finL.clone(); finR.position.x = 0.12; finR.rotation.z = -0.5; g.add(finR);
  const vulcan = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.16, 8), partDark);
  vulcan.rotation.x = Math.PI / 2; vulcan.position.set(0.18, 0.30, 0.24); g.add(vulcan);
  return g;
}
function makeShoulder() {
  const g = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.16, 0.50), partPlastic);
  top.position.y = 0.30; g.add(top);
  const side = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.40, 0.50), partPlastic);
  side.position.set(-0.28, 0.16, 0); g.add(side);
  const trim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.52), partBlue);
  trim.position.y = 0.41; g.add(trim);
  return g;
}
function makeRifle() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.14, 0.16), partPlastic);
  body.position.y = 0.12; g.add(body);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 10), partDark);
  barrel.rotation.z = Math.PI / 2; barrel.position.set(0.72, 0.14, 0); g.add(barrel);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.12), partPlastic);
  grip.position.set(-0.2, -0.02, 0); g.add(grip);
  return g;
}

const partDefs = [
  { id: 'A1', name: '頭部裝甲', make: makeHead,     pos: new THREE.Vector3(-0.95, 0.04, -0.45), gateAt: new THREE.Vector3(-1.45, 0.03, -0.45) },
  { id: 'A2', name: '肩甲',     make: makeShoulder, pos: new THREE.Vector3(0.02, 0.04, 0.45),   gateAt: new THREE.Vector3(0.02, 0.03, 0.95) },
  { id: 'A3', name: '光束步槍', make: makeRifle,    pos: new THREE.Vector3(0.90, 0.04, -0.50),  gateAt: new THREE.Vector3(1.45, 0.03, -0.50) },
];
const PART_SCALE = 0.7;   // parts fit inside the closed box

const strutMat = new THREE.MeshStandardMaterial({ color: 0x8a97a3, roughness: 0.5 });
function strut(a, b, radius) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 8), strutMat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return m;
}

const markerBaseMat = new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0.9 });

const partsState = [];   // runtime state (distinct names from userData tags)
partDefs.forEach(function (def, i) {
  const g = def.make();
  g.scale.setScalar(PART_SCALE);
  g.position.copy(def.pos);
  // local bounds BEFORE parenting → distance from origin to bottom
  const bb = new THREE.Box3().setFromObject(g);
  const bottomOff = def.pos.y - bb.min.y;

  g.userData = { isPart: true, partId: def.id };
  runnerGroup.add(g);

  // gate strut from part edge toward frame bar
  const partEdge = def.pos.clone().lerp(def.gateAt, 0.55);
  const gateMesh = strut(partEdge, def.gateAt, 0.032);
  gateMesh.userData = { isGate: true, gateId: i };
  runnerGroup.add(gateMesh);

  const marker = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), markerBaseMat.clone());
  marker.position.copy(def.pos).lerp(def.gateAt, 0.5).add(new THREE.Vector3(0, 0.13, 0));
  scene.add(marker); // world-space marker; positioned via runner world matrix below

  partsState.push({
    id: def.id, name: def.name, group: g,
    gateMesh: gateMesh, marker: marker,
    state: 'onRunner',          // 'onRunner' → 'cut'
    bottomOff: bottomOff,
    falling: null,              // {vy, settled}
    gateLocal: def.pos.clone().lerp(def.gateAt, 0.5),
  });
});
// place markers in runner world space (runner lives inside tray/box)
function syncMarkers() {
  runnerGroup.updateWorldMatrix(true, false);
  partsState.forEach(function (ps) {
    const wp = ps.gateLocal.clone();
    runnerGroup.localToWorld(wp);
    ps.marker.position.copy(wp).add(new THREE.Vector3(0, 0.13, 0));
  });
}
syncMarkers();

// ---------- tool bucket + nippers ----------
const bucket = new THREE.Group();
bucket.position.set(-5.0, 0, -1.2);
const bucketMat = new THREE.MeshStandardMaterial({ color: 0x4a6d8c, roughness: 0.6, side: THREE.DoubleSide });
const bucketWall = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.50, 1.0, 24, 1, true), bucketMat);
bucketWall.position.y = 0.5; bucketWall.castShadow = true;
bucketWall.userData = { isBucket: true };
const bucketBottom = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.05, 24), bucketMat);
bucketBottom.position.y = 0.03;
bucketBottom.userData = { isBucket: true };
bucket.add(bucketWall, bucketBottom);
// pencil decoration
const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6),
  new THREE.MeshStandardMaterial({ color: 0xd9a520, roughness: 0.6 }));
pencil.position.set(0.18, 0.85, -0.1); pencil.rotation.z = 0.25;
pencil.userData = { isBucket: true };
bucket.add(pencil);
scene.add(bucket);

const steelMat  = new THREE.MeshStandardMaterial({ color: 0xd8dde2, roughness: 0.3, metalness: 0.6 });
const handleMat = new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.5 });
const toolGroup = new THREE.Group();
const OPEN_ANGLE = 0.12;
const bladeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.50, 0.09), steelMat);
bladeL.position.set(-0.045, 0.25, 0); bladeL.rotation.z = OPEN_ANGLE;
const bladeR = bladeL.clone(); bladeR.position.x = 0.045; bladeR.rotation.z = -OPEN_ANGLE;
const handleL = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.55, 10), handleMat);
handleL.position.set(-0.10, -0.28, 0); handleL.rotation.z = 0.2;
const handleR = handleL.clone(); handleR.position.x = 0.10; handleR.rotation.z = -0.2;
const toolPivot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.13, 12), steelMat);
toolPivot.rotation.x = Math.PI / 2;
toolGroup.add(bladeL, bladeR, handleL, handleR, toolPivot);
toolGroup.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.userData = { isTool: true }; } });
const TOOL_HOME = { pos: new THREE.Vector3(-5.0, 0.72, -1.2), rot: new THREE.Euler(0.35, 0.5, 0.55) };
toolGroup.position.copy(TOOL_HOME.pos);
toolGroup.rotation.copy(TOOL_HOME.rot);
scene.add(toolGroup);

// paint jars decoration (right side, non-interactive)
[[5.2, -1.6, 0x9db4c8], [5.7, -1.2, 0xc8b49d], [5.0, -1.0, 0x7a9a6d]].forEach(function (j) {
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 14),
    new THREE.MeshStandardMaterial({ color: j[2], roughness: 0.5 }));
  jar.position.set(j[0], 0.21, j[1]);
  jar.castShadow = true;
  scene.add(jar);
});

// ---------- audio (WebAudio, synthesized) ----------
let actx = null;
function ensureAudio() {
  if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; } }
  if (actx && actx.state === 'suspended') actx.resume();
}
function noiseSource(dur) {
  const len = Math.max(1, Math.floor(actx.sampleRate * dur));
  const buf = actx.createBuffer(1, len, actx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = actx.createBufferSource(); src.buffer = buf;
  return src;
}
function sndSnip() {
  if (!actx) return;
  const t = actx.currentTime;
  const o = actx.createOscillator(); o.type = 'square';
  o.frequency.setValueAtTime(1800, t);
  o.frequency.exponentialRampToValueAtTime(400, t + 0.04);
  const g = actx.createGain();
  g.gain.setValueAtTime(0.18, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.07);
  const src = noiseSource(0.05);
  const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200;
  const g2 = actx.createGain();
  g2.gain.setValueAtTime(0.3, t);
  g2.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  src.connect(bp); bp.connect(g2); g2.connect(actx.destination); src.start(t);
}
function sndThud(vol) {
  if (!actx) return;
  const t = actx.currentTime;
  const o = actx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(120, t);
  o.frequency.exponentialRampToValueAtTime(55, t + 0.1);
  const g = actx.createGain();
  g.gain.setValueAtTime(vol || 0.25, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.15);
}
let lastCreak = 0;
function sndCreak() {
  if (!actx) return;
  const now = performance.now();
  if (now - lastCreak < 220) return;
  lastCreak = now;
  const t = actx.currentTime;
  const o = actx.createOscillator(); o.type = 'sawtooth';
  o.frequency.setValueAtTime(150, t);
  o.frequency.linearRampToValueAtTime(95, t + 0.16);
  const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
  const g = actx.createGain();
  g.gain.setValueAtTime(0.05, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  o.connect(lp); lp.connect(g); g.connect(actx.destination);
  o.start(t); o.stop(t + 0.2);
}
function sndPop() {
  if (!actx) return;
  const t = actx.currentTime;
  const o = actx.createOscillator(); o.type = 'triangle';
  o.frequency.setValueAtTime(520, t);
  o.frequency.exponentialRampToValueAtTime(180, t + 0.08);
  const g = actx.createGain();
  g.gain.setValueAtTime(0.2, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.1);
}

// ---------- tweens ----------
const tweens = [];
function tween(dur, onUpdate, onDone) {
  tweens.push({ t: 0, dur: dur, onUpdate: onUpdate, onDone: onDone });
}
function stepTweens(dt) {
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i];
    tw.t += dt;
    const k = Math.min(tw.t / tw.dur, 1);
    const ease = k * k * (3 - 2 * k);
    tw.onUpdate(ease);
    if (k >= 1) { tweens.splice(i, 1); if (tw.onDone) tw.onDone(); }
  }
}

// ---------- interaction state ----------
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const lastMouse = { x: -999, y: -999 };
let mode = 'idle';            // idle | lidDrag | trayDrag | partCarry | toolCarry
let heldTool = false;
let toolEverHeld = false;
let heldPart = null;          // partsState entry or null
let rotating = false;
let rotatingPart = null;
let rotLastX = 0, rotLastY = 0;
let partRotatedEver = false;
let lidStartAngle = 0, lidStartY = 0;
let trayDragOff = { x: 0, z: 0 };
let trayBusy = false;      // takeTrayAnim 進行中（抑制 settle lerp）
let cutsDone = 0;
let nearGateIdx = -1;

const deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const carryPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9);
const toolPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55);

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function updatePointer(e) {
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  lastMouse.x = e.clientX; lastMouse.y = e.clientY;
}

// pick roots (rebuilt dynamically via function)
function pickRoots() {
  const roots = [lid, lidWin, trayGroup, toolGroup, bucket];
  partsState.forEach(function (ps) {
    if (ps.state === 'cut' && ps.group.parent === scene) roots.push(ps.group);
  });
  return roots;
}
function tagOf(obj) {
  let o = obj;
  while (o) {
    const u = o.userData;
    if (u) {
      if (u.isPart) return { tag: 'part', obj: o };
      if (u.isLid)  return { tag: 'lid',  obj: o };
      if (u.isTool) return { tag: 'tool', obj: o };
      if (u.isBucket) return { tag: 'bucket', obj: o };
      if (u.isTray) return { tag: 'tray', obj: o };
    }
    o = o.parent;
  }
  return null;
}
function firstActionable(e) {
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(pickRoots(), true);
  for (let i = 0; i < hits.length; i++) {
    const t = tagOf(hits[i].object);
    if (t) return t;
  }
  return null;
}
function partStateById(id) {
  for (let i = 0; i < partsState.length; i++) if (partsState[i].id === id) return partsState[i];
  return null;
}

// ---------- cursor / tooltip / hud ----------
function setCursor(kind) {
  // 持工具時由 3D 模型剪本身擔任圖示；游標用握拳，避免 ✂️ emoji 與 3D 剪形成「兩把剪刀」错觉
  cursorEl.textContent = kind === 'palm' ? '✋' : '✊';
}
function refreshCursor() {
  setCursor(heldPart ? 'fist' : heldTool ? 'tool' : 'palm');
}
function showTooltip(text, x, y) {
  tooltipEl.style.display = 'block';
  tooltipEl.textContent = text;
  tooltipEl.style.left = (x + 22) + 'px';
  tooltipEl.style.top = (y + 18) + 'px';
}
function hideTooltip() { tooltipEl.style.display = 'none'; }
function refreshHUD() {
  let held = '—';
  if (heldPart) held = '零件 ' + heldPart.id + ' ' + heldPart.name + (heldTool ? '＋模型剪' : '');
  else if (heldTool) held = '模型剪';
  hudHeldEl.textContent = '手持：' + held;
  hudCutEl.textContent = '已剪下零件：' + cutsDone + ' / 3';
}
function setChk(id, ok) {
  const el = document.getElementById(id);
  el.className = ok ? 'done' : 'todo';
  el.textContent = (ok ? '☑ ' : '☐ ') + el.textContent.replace(/^[''☐☑]\s*/, '');
}
function updateChecklist() {
  const lidOpen = lidPivot.rotation.x < -1.5;
  const trayWP = new THREE.Vector3(); trayGroup.getWorldPosition(trayWP);
  const trayOut = trayWP.z > -0.9;
  setChk('chkLid', lidOpen);
  setChk('chkTray', trayOut);
  setChk('chkTool', toolEverHeld);
  setChk('chkSpin', partRotatedEver);
  const cutEl = document.getElementById('chkCut');
  cutEl.className = cutsDone >= 3 ? 'done' : 'todo';
  cutEl.textContent = (cutsDone >= 3 ? '☑ ' : '☐ ') + '剪下 ' + cutsDone + ' / 3 個零件';
}

// ---------- cutting ----------
const stubMat = new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.55 });
const burrMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.5 });

function addGateStub(ps) {
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.07, 8), stubMat);
  stub.position.set(0, 0.06, -0.18);
  stub.rotation.x = 0.4;
  ps.group.add(stub);
}
function addBurrs(ps) {
  const bb = new THREE.Box3().setFromObject(ps.group);
  for (let i = 0; i < 2; i++) {
    const burr = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.06, 6), burrMat);
    const px = bb.min.x + Math.random() * (bb.max.x - bb.min.x);
    const pz = bb.min.z + Math.random() * (bb.max.z - bb.min.z);
    burr.position.set(px, bb.max.y - 0.02, pz);
    burr.rotation.set(Math.random() * 0.8 - 0.4, 0, Math.random() * 0.8 - 0.4);
    scene.add(burr);
    // attach burr to part so it moves with it
    ps.group.attach(burr);
  }
}
function surfaceAt(x, z) {
  // tray top?
  const tw = new THREE.Vector3(); trayGroup.getWorldPosition(tw);
  if (Math.abs(x - tw.x) < 1.7 && Math.abs(z - tw.z) < 1.3) return tw.y + 0.42;
  // cutting mat?
  if (Math.abs(x) < 3.7 && z > -1.3 && z < 3.5) return 0.02;
  return 0.01;   // 桌面：微高於桌面避免零件底面共面 z-fighting（看起來像嵌入）
}

// 拖曳托盘時的高度：盒內 rested → 跨過盒壁時提起越過 → 出盒後落到桌面
const TRAY_HALF = { x: 1.65, z: 1.25 };
function trayTargetY(wx, wz) {
  const bx = boxGroup.position.x, bz = boxGroup.position.z;
  const tx1 = wx - TRAY_HALF.x, tx2 = wx + TRAY_HALF.x;
  const tz1 = wz - TRAY_HALF.z, tz2 = wz + TRAY_HALF.z;
  // 四面盒壁的世界空間帶狀範圍（壁厚 0.10，壁頂 ~1.12）
  const walls = [
    { x1: bx - 1.80, x2: bx + 1.80, z1: bz + 1.30, z2: bz + 1.40 },  // 前壁
    { x1: bx - 1.80, x2: bx + 1.80, z1: bz - 1.40, z2: bz - 1.30 },  // 後壁
    { x1: bx - 1.80, x2: bx - 1.70, z1: bz - 1.40, z2: bz + 1.40 },  // 左壁
    { x1: bx + 1.70, x2: bx + 1.80, z1: bz - 1.40, z2: bz + 1.40 },  // 右壁
  ];
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    if (tx2 > w.x1 && tx1 < w.x2 && tz2 > w.z1 && tz1 < w.z2) return 1.45; // 跨壁→提起到壁頂上方
  }
  const insideBox = Math.abs(wx - bx) < 1.75 && Math.abs(wz - bz) < 1.40;
  return insideBox ? 0.16 : 0.0;   // 盒內→置於盒底；盒外→桌面
}
function cutPart(i) {
  const ps = partsState[i];
  if (!ps || ps.state !== 'onRunner') return;
  ps.state = 'cut';
  cutsDone++;
  sndSnip();
  // blade snip animation
  tween(0.25, function (k) {
    const c = Math.sin(k * Math.PI);
    bladeL.rotation.z = OPEN_ANGLE * (1 - c);
    bladeR.rotation.z = -OPEN_ANGLE * (1 - c);
  });
  ps.gateMesh.visible = false;
  ps.marker.visible = false;
  addGateStub(ps);
  addBurrs(ps);
  scene.attach(ps.group);   // preserve world transform
  // toss toward the cutting mat (satisfying "pop", avoids landing inside box)
  const wp = new THREE.Vector3(); ps.group.getWorldPosition(wp);
  const dir = new THREE.Vector3(0 - wp.x, 0, 1.1 - wp.z);
  const dist = dir.length() || 1;
  dir.normalize();
  const speed = clamp(dist * 2, 3, 6.5);
  ps.falling = { vy: 3.0 + Math.random() * 0.8, vx: dir.x * speed, vz: dir.z * speed, settled: false };
  ps.restOnTray = false;
  refreshHUD();
  updateChecklist();
  if (cutsDone >= 3) setTimeout(showComplete, 900);
}
function showComplete() {
  const secs = Math.round((performance.now() - T0) / 1000);
  ovTextEl.textContent = '3 / 3 零件已剪下 · 用時 ' + secs + ' 秒 · 手掌游標／掀蓋／剪切手感验证完成';
  overlayEl.style.display = 'flex';
}

// ---------- tool handling ----------
function grabTool() {
  if (heldTool) return;
  heldTool = true; toolEverHeld = true;
  scene.attach(toolGroup);
  toolGroup.rotation.set(-1.15, 0, 0.18);
  refreshCursor(); refreshHUD(); updateChecklist();
}
function returnTool() {
  if (!heldTool) return;
  heldTool = false;
  const p0 = toolGroup.position.clone();
  const q0 = toolGroup.quaternion.clone();
  const q1 = new THREE.Quaternion().setFromEuler(TOOL_HOME.rot);
  tween(0.35, function (k) {
    toolGroup.position.lerpVectors(p0, TOOL_HOME.pos, k);
    toolGroup.quaternion.copy(q0).slerp(q1, k);
  });
  refreshCursor(); refreshHUD();
}

// ---------- lid ----------
function snapLidOpen() {
  const a0 = lidPivot.rotation.x;
  if (a0 > -1.2) return;
  tween(0.25, function (k) { lidPivot.rotation.x = a0 + (-1.95 - a0) * k; }, function () { sndPop(); updateChecklist(); });
}

// ---------- tray take-out animation (dbg) ----------
function takeTrayAnim() {
  trayBusy = true;
  const p0 = trayGroup.position.clone();
  tween(0.3, function (k) { trayGroup.position.y = p0.y + 1.15 * k; }, function () {
    tween(0.45, function (k) {
      trayGroup.position.z = p0.z + 3.5 * k;
      trayGroup.position.x = p0.x + 2.7 * k;   // slide to the right side of the mat
    }, function () {
      const yTop = trayGroup.position.y;
      tween(0.25, function (k) { trayGroup.position.y = yTop * (1 - k); }, function () {
        sndThud(0.22); updateChecklist(); trayBusy = false;
      });
    });
  });
}

// ---------- pointer events ----------
renderer.domElement.addEventListener('contextmenu', function (e) { e.preventDefault(); });

renderer.domElement.addEventListener('pointerdown', function (e) {
  ensureAudio();
  updatePointer(e);

  if (e.button === 2) {
    // right-drag = rotate part; forgiving pick: direct hit, else nearest part within 70px
    const hit = firstActionable(e);
    let ps = null;
    if (hit && hit.tag === 'part') ps = partStateById(hit.obj.userData.partId);
    if (!ps) {
      let bestD = 70;
      partsState.forEach(function (cand) {
        if (cand.state !== 'cut') return;
        const c = cand.group.position.clone(); c.y += 0.15;
        const sp = worldToScreen(c);
        const d = Math.hypot(sp.x - e.clientX, sp.y - e.clientY);
        if (d < bestD) { bestD = d; ps = cand; }
      });
    }
    if (ps) {
      rotating = true; rotatingPart = ps;
      rotLastX = e.clientX; rotLastY = e.clientY;
    }
    return;
  }
  if (e.button !== 0) return;

  // 1) cutting: tool held + near a gate?
  if (heldTool && nearGateIdx >= 0) {
    cutPart(nearGateIdx);
    return;
  }

  const hit = firstActionable(e);

  // 2) pick up a cut part (allowed even while holding tool)
  if (hit && hit.tag === 'part') {
    const ps = partStateById(hit.obj.userData.partId);
    if (ps && ps.state === 'cut') {
      heldPart = ps;
      ps.falling = null;
      ps.restOnTray = false;
      scene.attach(ps.group);
      mode = 'partCarry';
      refreshCursor(); refreshHUD();
      hideTooltip();
      return;
    }
    if (ps && ps.state === 'onRunner') {
      showTooltip('零件 ' + ps.id + ' 還連在流道板上 — 拿起模型剪对准澆口光點剪下', e.clientX, e.clientY);
      return;
    }
  }

  // 3) grab / return tool
  if (hit && hit.tag === 'tool' && !heldTool) { grabTool(); return; }
  if (hit && hit.tag === 'bucket' && heldTool) { returnTool(); return; }

  // 4) lid drag
  if (hit && hit.tag === 'lid') {
    mode = 'lidDrag';
    lidStartAngle = lidPivot.rotation.x;
    lidStartY = e.clientY;
    setCursor('fist');
    return;
  }

  // 5) tray drag (needs lid open)
  if (hit && hit.tag === 'tray') {
    if (lidPivot.rotation.x < -0.5) {
      mode = 'trayDrag';
      const p = new THREE.Vector3();
      raycaster.setFromCamera(pointerNDC, camera);
      if (raycaster.ray.intersectPlane(deskPlane, p)) {
        trayDragOff.x = p.x - trayGroup.parent.localToWorld(trayGroup.position.clone()).x;
        trayDragOff.z = p.z - trayGroup.parent.localToWorld(trayGroup.position.clone()).z;
      }
      setCursor('fist');
    } else {
      showTooltip('盒蓋還關著 — 先按住盒蓋往上拖掀開', e.clientX, e.clientY);
    }
    return;
  }
});

window.addEventListener('pointermove', function (e) {
  cursorEl.style.transform = 'translate(' + (e.clientX - 9) + 'px,' + (e.clientY - 6) + 'px)';
  updatePointer(e);

  // right-drag rotation (part carried or resting on desk)
  if (rotating) {
    const target = heldPart || rotatingPart;
    if (target && target.state === 'cut') {
      target.group.rotation.y += (e.clientX - rotLastX) * 0.012;
      target.group.rotation.x = clamp(target.group.rotation.x + (e.clientY - rotLastY) * 0.012, -1.3, 1.3);
      rotLastX = e.clientX; rotLastY = e.clientY;
      partRotatedEver = true;
      updateChecklist();
    }
    return;
  }

  // re-cast ray every move (stale-ray pitfall)
  raycaster.setFromCamera(pointerNDC, camera);

  if (mode === 'lidDrag') {
    const dy = e.clientY - lidStartY;
    const prev = lidPivot.rotation.x;
    lidPivot.rotation.x = clamp(lidStartAngle + dy * 0.018, -2.05, 0);
    if (Math.abs(lidPivot.rotation.x - prev) > 0.02) sndCreak();
    syncMarkers();
    return;
  }

  if (mode === 'trayDrag') {
    const p = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(deskPlane, p)) {
      const wx = clamp(p.x - trayDragOff.x, -6.6, 6.6);
      const wz = clamp(p.z - trayDragOff.z, -3.0, 4.6);
      trayGroup.position.x = wx - boxGroup.position.x;
      trayGroup.position.z = wz - boxGroup.position.z;
      const ty = trayTargetY(wx, wz);
      const rate = ty > trayGroup.position.y ? 0.5 : 0.18;  // 提起快、放下慢
      trayGroup.position.y += (ty - trayGroup.position.y) * rate;
      syncMarkers();
    }
    return;
  }

  if (mode === 'partCarry' && heldPart) {
    const p = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(carryPlane, p)) {
      heldPart.group.position.set(clamp(p.x, -7.8, 7.8), 0.9, clamp(p.z, -4.8, 5.2));
    }
    return;
  }

  if (mode === 'toolCarry' || (heldTool && !heldPart)) {
    const p = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(toolPlane, p)) {
      toolGroup.position.set(clamp(p.x, -7.8, 7.8), 0.55, clamp(p.z, -4.8, 5.2));
    }
    return;
  }

  // idle → hover tooltip
  const hit = firstActionable(e);
  if (!hit) { hideTooltip(); return; }
  if (hit.tag === 'lid') showTooltip('盒蓋 — 按住左鍵往上拖曳掀開', e.clientX, e.clientY);
  else if (hit.tag === 'tray') {
    if (lidPivot.rotation.x < -0.5) showTooltip('流道板托盘 — 按住左鍵拖出盒外', e.clientX, e.clientY);
    else showTooltip('流道板托盘（先掀開盒蓋）', e.clientX, e.clientY);
  }
  else if (hit.tag === 'tool') { if (!heldTool) showTooltip('模型剪 — 點擊拿起', e.clientX, e.clientY); else hideTooltip(); }
  else if (hit.tag === 'bucket') { if (heldTool) showTooltip('點擊放回模型剪', e.clientX, e.clientY); else hideTooltip(); }
  else if (hit.tag === 'part') {
    const ps = partStateById(hit.obj.userData.partId);
    if (ps) {
      if (ps.state === 'cut') showTooltip('零件 ' + ps.id + ' ' + ps.name + ' — 撿起搬運 · 右鍵拖曳旋轉檢查', e.clientX, e.clientY);
      else showTooltip('零件 ' + ps.id + ' ' + ps.name + '（還連在流道板上）', e.clientX, e.clientY);
    }
  }
});

window.addEventListener('pointerup', function (e) {
  if (e.button === 2) { rotating = false; rotatingPart = null; return; }
  if (e.button !== 0) return;

  if (mode === 'partCarry' && heldPart) {
    heldPart.falling = { vy: 0, settled: false };
    heldPart = null;
    mode = 'idle';
    refreshCursor(); refreshHUD();
    return;
  }
  if (mode === 'lidDrag') {
    mode = 'idle';
    refreshCursor();
    snapLidOpen();
    updateChecklist();
    return;
  }
  if (mode === 'trayDrag') {
    mode = 'idle';
    refreshCursor();
    sndThud(0.2);
    updateChecklist();
    return;
  }
});

window.addEventListener('wheel', function (e) {
  camDist = clamp(camDist + (e.deltaY > 0 ? 0.6 : -0.6), 6.5, 13);
  placeCamera();
}, { passive: true });

window.addEventListener('keydown', function (e) {
  if (e.key === 'Escape' && heldTool) returnTool();
});

window.addEventListener('resize', function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- main loop ----------
const clock = new THREE.Clock();
let timeAcc = 0;
let chkTimer = 0;
let prevTrayWorld = null;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  timeAcc += dt;

  stepTweens(dt);

  // gate marker pulse + near-highlight
  nearGateIdx = -1;
  if (heldTool) {
    let bestD = 36;
    partsState.forEach(function (ps, i) {
      if (ps.state !== 'onRunner') return;
      const v = ps.marker.position.clone().project(camera);
      const sx = (v.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-v.y * 0.5 + 0.5) * window.innerHeight;
      const d = Math.hypot(sx - lastMouse.x, sy - lastMouse.y);
      if (d < bestD) { bestD = d; nearGateIdx = i; }
    });
  }
  cursorEl.classList.toggle('cut-ready', nearGateIdx >= 0);
  partsState.forEach(function (ps, i) {
    if (ps.state !== 'onRunner') return;
    const s = (i === nearGateIdx ? 1.7 : 1) * (1 + 0.22 * Math.sin(timeAcc * 5 + i * 2));
    ps.marker.scale.setScalar(s);
    ps.marker.material.opacity = i === nearGateIdx ? 1 : 0.85;
  });

  // falling parts physics (with toss velocity + spin)
  partsState.forEach(function (ps) {
    if (!ps.falling || ps.falling.settled) return;
    ps.falling.vy -= 14 * dt;
    ps.group.position.y += ps.falling.vy * dt;
    ps.group.position.x += (ps.falling.vx || 0) * dt;
    ps.group.position.z += (ps.falling.vz || 0) * dt;
    ps.group.rotation.y += 3 * dt;
    const surf = surfaceAt(ps.group.position.x, ps.group.position.z);
    const restY = surf + ps.bottomOff;
    if (ps.group.position.y <= restY) {
      ps.group.position.y = restY;
      if (Math.abs(ps.falling.vy) > 1.4) {
        ps.falling.vy *= -0.3;
        ps.falling.vx = (ps.falling.vx || 0) * 0.5;
        ps.falling.vz = (ps.falling.vz || 0) * 0.5;
        sndThud(0.12);
      } else {
        ps.falling.settled = true;
        const twv = new THREE.Vector3(); trayGroup.getWorldPosition(twv);
        ps.restOnTray = Math.abs(surf - (twv.y + 0.42)) < 0.001;
      }
    }
  });

  // parts resting on the tray ride along when the tray is dragged
  const twNow = new THREE.Vector3(); trayGroup.getWorldPosition(twNow);
  if (prevTrayWorld) {
    const dx = twNow.x - prevTrayWorld.x, dy = twNow.y - prevTrayWorld.y, dz = twNow.z - prevTrayWorld.z;
    if (dx || dy || dz) {
      partsState.forEach(function (ps) {
        if (ps.restOnTray && !ps.falling) {
          ps.group.position.x += dx; ps.group.position.y += dy; ps.group.position.z += dz;
        }
      });
    }
  }
  prevTrayWorld = twNow.clone();

  syncMarkers();

  // 放開拖曳後，托盘自動沉降定位（不懸浮）
  if (mode !== 'trayDrag' && !trayBusy) {
    const twp = new THREE.Vector3(); trayGroup.getWorldPosition(twp);
    const ty = trayTargetY(twp.x, twp.z);
    if (Math.abs(ty - trayGroup.position.y) > 0.005) {
      trayGroup.position.y += (ty - trayGroup.position.y) * 0.15;
    }
  }

  chkTimer += dt;
  if (chkTimer > 0.5) { chkTimer = 0; updateChecklist(); }

  renderer.render(scene, camera);
}
animate();
refreshHUD();
updateChecklist();

// ---------- debug / test API ----------
function worldToScreen(v3) {
  const v = v3.clone().project(camera);
  return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
}
window.dbg = {
  state: function () {
    const tw = new THREE.Vector3(); trayGroup.getWorldPosition(tw);
    return {
      mode: mode, heldTool: heldTool,
      heldPartId: heldPart ? heldPart.id : null,
      cuts: cutsDone,
      lidAngle: +lidPivot.rotation.x.toFixed(2),
      trayWorld: [+tw.x.toFixed(2), +tw.y.toFixed(2), +tw.z.toFixed(2)],
      nearGate: nearGateIdx,
      parts: partsState.map(function (p) { return { id: p.id, state: p.state, y: +p.group.position.y.toFixed(2), ry: +p.group.rotation.y.toFixed(2), x: +p.group.position.x.toFixed(2), z: +p.group.position.z.toFixed(2) }; }),
      errors: window.__errors.slice(),
    };
  },
  openLid: function () { tween(0.4, function (k) { lidPivot.rotation.x = -1.95 * k; }, function () { sndPop(); updateChecklist(); syncMarkers(); }); },
  takeTray: function () { takeTrayAnim(); },
  grabTool: function () { grabTool(); },
  returnTool: function () { returnTool(); },
  cut: function (i) { cutPart(i); },
  cutAll: function () { partsState.forEach(function (_, i) { setTimeout(function () { cutPart(i); }, i * 500); }); },
  screenOf: function (name) {
    if (name === 'lid')  { const v = new THREE.Vector3(); lid.getWorldPosition(v); return worldToScreen(v); }
    if (name === 'tray') { const v = new THREE.Vector3(); trayBase.getWorldPosition(v); return worldToScreen(v); }
    if (name === 'tool') { const v = new THREE.Vector3(); toolGroup.getWorldPosition(v); return worldToScreen(v); }
    if (name.indexOf('gate') === 0) { const i = +name.slice(4); return worldToScreen(partsState[i].marker.position); }
    if (name.indexOf('part') === 0) { const i = +name.slice(4); const v = new THREE.Vector3(); partsState[i].group.getWorldPosition(v); return worldToScreen(v); }
    return null;
  },
  errors: function () { return window.__errors.slice(); },
  countTool: function () {
    let n = 0;
    scene.traverse(function (o) { if (o.userData && o.userData.isTool) n++; });
    return n;   // 一把剪 = 5 個 mesh（兩刃＋兩把＋樞軸）
  },
};