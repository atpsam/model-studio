'use strict';
/* ============================================================
   模型組合工作室 — M1 核心循環（chunk 1/3：場景核心）
   M0 全數承襲（含三項修正）＋ 55 件資料驅動 ＋ 組裝 ＋ 說明書
   ============================================================ */

window.__errors = [];
window.addEventListener('error', function (e) { window.__errors.push(String(e.message)); });
const T0 = performance.now();

// ---------- DOM ----------
const container  = document.getElementById('app');
const cursorEl   = document.getElementById('cursor');
const crosshairEl = document.getElementById('crosshair');
const tooltipEl  = document.getElementById('tooltip');
const hudHeldEl  = document.getElementById('hudHeld');
const hudCutEl   = document.getElementById('hudCut');
const hudAsmEl   = document.getElementById('hudAsm');
const hudPaintEl = document.getElementById('hudPaint');
const boardTabsEl= document.getElementById('boardTabs');
const overlayEl  = document.getElementById('overlay');
const ovTitleEl  = document.getElementById('ovTitle');
const ovTextEl   = document.getElementById('ovText');
const manualBtnEl= document.getElementById('manualBtn');
const manualOvEl = document.getElementById('manualOverlay');
const manualStepsEl = document.getElementById('manualSteps');
const manualCloseEl = document.getElementById('manualClose');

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
  g.fillText('CUTTING MAT  ·  M1', 22, 456);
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
  m.userData = { isBoxPart: true };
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
  g.fillText('1/144  FULL KIT · M1 · 55 PARTS', 256, 102);
});
const labelMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(2.4, 0.6),
  new THREE.MeshStandardMaterial({ map: labelTex }));
labelMesh.position.set(0, 0.62, 1.41);
boxGroup.add(labelMesh);

// ---------- lid ----------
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

// ---------- runner tray (8 boards stacked; boards built in chunk 2) ----------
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

// ---------- assembly BASE stand (mat back edge; root parts anchor here) ----------
// 第五轮修正：模型台从盒前壁下方前移 0.4——不再被盒子壓住
const baseGroup = new THREE.Group();
baseGroup.position.set(0, 0.02, -0.15);
baseGroup.userData = { isBase: true };
const basePlate = new THREE.Mesh(
  new THREE.CylinderGeometry(0.55, 0.6, 0.06, 24),
  new THREE.MeshStandardMaterial({ color: 0x555a60, roughness: 0.5, metalness: 0.3 }));
basePlate.position.y = 0.03;
basePlate.castShadow = true; basePlate.receiveShadow = true;
basePlate.userData = { isBase: true };
const basePeg = new THREE.Mesh(
  new THREE.CylinderGeometry(0.05, 0.05, 0.14, 10),
  new THREE.MeshStandardMaterial({ color: 0x8a9199, roughness: 0.4, metalness: 0.5 }));
basePeg.position.y = 0.13;
basePeg.userData = { isBase: true };
baseGroup.add(basePlate, basePeg);
scene.add(baseGroup);

// ---------- tool bucket + nippers + sandpaper ----------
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
// M1 手感修正：刀鋒尖端瞄準點——剪切判定用刀尖而非游標圓圈
const bladeTip = new THREE.Object3D();
bladeTip.position.set(0, 0.54, 0);
toolGroup.add(bladeL, bladeR, handleL, handleR, toolPivot, bladeTip);
toolGroup.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.userData = { isTool: true }; } });
// M1 手感修正：刀鋒朝左斜上方（Euler XYZ 依預設相機方位校準）
const TOOL_HOME = { pos: new THREE.Vector3(-5.0, 0.72, -1.2), rot: new THREE.Euler(-0.3, -0.5, 0.9) };
toolGroup.position.copy(TOOL_HOME.pos);
toolGroup.rotation.copy(TOOL_HOME.rot);
scene.add(toolGroup);

// （第四轮修正b：桌上砂紙已移除——打磨統一走入零件放大後的 1銼刀/2砂紙 模式）

// paint jars decoration (right side)
[[5.2, -1.6, 0x9db4c8], [5.7, -1.2, 0xc8b49d], [5.0, -1.0, 0x7a9a6d]].forEach(function (j) {
  const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 14),
    new THREE.MeshStandardMaterial({ color: j[2], roughness: 0.5 }));
  jar.position.set(j[0], 0.21, j[1]);
  jar.castShadow = true;
  scene.add(jar);
});

// ---------- manual book on desk (right side; click to open) ----------
const bookGroup = new THREE.Group();
const bookCover = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 1.2),
  new THREE.MeshStandardMaterial({ color: 0x8a2f2f, roughness: 0.7 }));
bookCover.castShadow = true;
const bookPages = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 1.12),
  new THREE.MeshStandardMaterial({ color: 0xf3e9d8, roughness: 0.9 }));
bookPages.position.y = 0.02;
bookGroup.add(bookCover, bookPages);
bookGroup.traverse(function (o) { if (o.isMesh) o.userData = { isBook: true }; });
bookGroup.position.set(4.6, 0.05, 0.6);
bookGroup.rotation.y = -0.3;
scene.add(bookGroup);

// ---------- audio ----------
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
function sndSnap() {  // 組裝吸附「咖」
  if (!actx) return;
  const t = actx.currentTime;
  const o = actx.createOscillator(); o.type = 'square';
  o.frequency.setValueAtTime(900, t);
  o.frequency.exponentialRampToValueAtTime(300, t + 0.03);
  const g = actx.createGain();
  g.gain.setValueAtTime(0.22, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.06);
}
function sndSand() {  // 打磨沙沙
  if (!actx) return;
  const t = actx.currentTime;
  const src = noiseSource(0.12);
  const bp = actx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 0.7;
  const g = actx.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.12, t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
  src.connect(bp); bp.connect(g); g.connect(actx.destination); src.start(t);
}
function sndPage() {  // 說明書翻頁
  if (!actx) return;
  const t = actx.currentTime;
  const src = noiseSource(0.18);
  const hp = actx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
  const g = actx.createGain();
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(0.09, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  src.connect(hp); hp.connect(g); g.connect(actx.destination); src.start(t);
}

// ---------- M2 著色系統：每零件 6 面 CanvasTexture 漆層＋桌面污漬層 ----------
let paintColor = '#3a5ba0';   // 'base'＝原廠色（漆層塗回純白＝還原塑膠色）
let spaceHeld = false;         // M2第四轮：按住空白鍵＝工具生效（銼刀/砂紙/筆塗/噴筆/布巾）
let rmbDown = false;           // 右鍵按住＝旋轉零件模式（期間不觸發工作衝程）
let pendingPick = null;        // M2第五轮：按下已組裝零件→拖>9px才拆下搬運；短點＝原地塗裝
let spraying = false, sprayTickT = 0;
function paintHex() { return paintColor === 'base' ? '#ffffff' : paintColor; }
let hissSrc = null, hissGain = null;
let lastDabT = 0, lastPaintTipT = 0;
let lastPaintX = -999, lastPaintY = -999;
let paintDoneShown = false;
let stainPlane = null, stainCtx = null, stainTex = null;
const STAIN_W = 512, STAIN_H = 384, STAIN_XW = 17, STAIN_ZD = 11;   // 桌面污漬貼圖（17×11 世界單位）

function ensureStainLayer() {
  if (stainPlane) return;
  const c = document.createElement('canvas'); c.width = STAIN_W; c.height = STAIN_H;
  stainCtx = c.getContext('2d');
  stainTex = new THREE.CanvasTexture(c);
  stainPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(STAIN_XW, STAIN_ZD),
    new THREE.MeshBasicMaterial({ map: stainTex, transparent: true, depthWrite: false }));
  stainPlane.rotation.x = -Math.PI / 2;
  stainPlane.position.set(0, 0.018, 0);
  stainPlane.renderOrder = 5;
  stainPlane.userData.isStain = true;
  scene.add(stainPlane);
}
// 桌面/裁剪墊污漬：世界 XZ → 貼圖（噴霧無視範圍，噴到哪裡都留印）
function stainAtWorld(px, pz, hexColor, radiusPx, alpha, erase) {
  ensureStainLayer();
  const u = (px + STAIN_XW / 2) / STAIN_XW;
  const v = (pz + STAIN_ZD / 2) / STAIN_ZD;
  const x = u * STAIN_W, y = (1 - v) * STAIN_H;
  stainCtx.save();
  stainCtx.globalAlpha = clamp(alpha, 0.02, 0.9);
  stainCtx.fillStyle = erase ? 'rgba(0,0,0,0)' : hexColor;
  stainCtx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
  for (let k = 0; k < 4; k++) {
    stainCtx.beginPath();
    stainCtx.arc(x + (Math.random() - 0.5) * radiusPx * 1.4, y + (Math.random() - 0.5) * radiusPx * 1.4,
      radiusPx * (0.4 + Math.random() * 0.6), 0, Math.PI * 2);
    stainCtx.fill();
  }
  stainCtx.restore();
  stainTex.needsUpdate = true;
}
// 每零件漆層：6 面各 128×128 canvas，初始全白（map×baseColor＝原塑膠色，未塗時外觀不變）
function initPaint(ps) {
  if (ps.paint !== undefined) return;
  const body = ps.mesh.children.find(function (o) { return o.isMesh && o.userData.paintable; });
  if (!body) { ps.paint = null; return; }
  const S = 128, texs = [], ctxs = [];
  for (let i = 0; i < 6; i++) {
    const c = document.createElement('canvas'); c.width = c.height = S;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, S, S);
    texs.push(new THREE.CanvasTexture(c)); ctxs.push(ctx);
  }
  const baseHex = body.material.color.getHex();
  body.material = [0, 1, 2, 3, 4, 5].map(function (i) {
    return new THREE.MeshStandardMaterial({ color: baseHex, roughness: 0.4, map: texs[i] });
  });
  ps.paint = { body: body, texs: texs, ctxs: ctxs };
}
// 濕漆印章：沿游標路徑堆疊不規則圓斑，邊緣參差、有濃淡（uv 落點＝游標實際位置）
function stampFaceAt(ps, h, radius, alpha, hexColor, erase) {
  if (!ps.paint) return;
  const fi = (h.face ? h.face.materialIndex : 0) | 0;
  const ctx = ps.paint.ctxs[fi], S = 128;
  const x = h.uv.x * S, y = (1 - h.uv.y) * S;
  ctx.save();
  ctx.globalAlpha = erase ? Math.max(alpha, 0.94) : clamp(alpha, 0.02, 0.9);   // M2第四轮：布巾近全覆蓋（溶劑擦拭），上漆仍半透明
  ctx.fillStyle = erase ? '#ffffff' : hexColor;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    const jr = erase ? radius * (0.9 + Math.random() * 0.2) : radius * (0.5 + Math.random() * 0.5);
    const jx = erase ? (Math.random() - 0.5) * radius * 0.15 : (Math.random() - 0.5) * radius * 0.8;
    const jy = jx;
    ctx.arc(x + jx, y + jy, jr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ps.paint.texs[fi].needsUpdate = true;
  if (!erase && !ps.paintDone) { ps.paintDone = true; onPartPainted(ps); }
}
function onPartPainted(ps) {
  refreshHUD(); updateChecklist();
  if (reqPaint() >= REQUIRED_TOTAL && !paintDoneShown) {
    paintDoneShown = true;
    setTimeout(function () {
      ovTitleEl.textContent = '🎨 塗裝完成！';
      ovTextEl.textContent = '46 件必要零件全部上漆！成品已可放在模型台上欣賞。';
      overlayEl.style.display = 'flex';
    }, 600);
  }
}
// 射線取「被塗裝面」命中（材質為陣列的主體 mesh）
function paintRayHitOn(ps, cx, cy) {
  pointerNDC.x = (cx / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(cy / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObject(ps.mesh, true);
  for (let i = 0; i < hits.length; i++) {
    const h = hits[i];
    if (h.object.isMesh && Array.isArray(h.object.material) && h.uv) return h;
  }
  return null;
}
// 筆塗/布巾：游標移動即刷（同打磨手感）——快筆淡、慢筆濃
function tryDetailPaint(cx, cy) {
  if (!detail.working || !heldPart) return;
  if (!spaceHeld || rmbDown) return;   // M2第四轮：按住空白鍵才畫；右鍵旋轉期間不上色
  const erase = detail.tool === 'rag';
  if (detail.tool !== 'brush' && !erase) return;
  const ox = lastPaintX, oy = lastPaintY;
  const dist = Math.hypot(cx - ox, cy - oy);
  if (dist < 4) return;
  lastPaintX = cx; lastPaintY = cy;
  const wp = new THREE.Vector3(); heldPart.mesh.getWorldPosition(wp);
  const sp = worldToScreen(wp);
  if (Math.hypot(sp.x - cx, sp.y - cy) > 150) return;          // 游標須在零件附近
  if (!erase && heldPart.masked) return;                        // 遮蔽保護
  initPaint(heldPart);
  const steps = Math.min(6, Math.max(1, Math.floor(dist / 8)));
  let hitAny = false;
  for (let s = 1; s <= steps; s++) {
    const px = ox + (cx - ox) * (s / steps);
    const py = oy + (cy - oy) * (s / steps);
    const h = paintRayHitOn(heldPart, px, py);
    if (!h) continue;
    hitAny = true;
    const speedA = clamp(0.5 - dist * 0.012, 0.15, 0.5);        // 快筆淡
    const r = erase ? 18 : clamp(14 - dist * 0.12, 6, 14);      // 慢筆濃
    stampFaceAt(heldPart, h, r, erase ? 0.85 : speedA, paintHex(), erase);
  }
  if (!hitAny && performance.now() - lastPaintTipT > 2500) {
    lastPaintTipT = performance.now();
    showTooltip('按住空白鍵不放＋在零件表面移動＝上漆（放開不畫）');
  }
  if (hitAny) sndDab();
}
function sndDab() {  // 筆塗「點」
  const now = performance.now();
  if (now - lastDabT < 90) return;
  lastDabT = now;
  if (!actx) return;
  const t = actx.currentTime;
  const o = actx.createOscillator(); o.type = 'sine';
  o.frequency.setValueAtTime(620, t);
  o.frequency.exponentialRampToValueAtTime(280, t + 0.05);
  const g = actx.createGain();
  g.gain.setValueAtTime(0.05, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.07);
}
function startHiss() {  // 噴筆持續嘶聲
  if (!actx || hissSrc) return;
  ensureStainLayer();   // 預建污漬層
  hissSrc = noiseSource(1.6); hissSrc.loop = true;
  const bp = actx.createBiquadFilter(); bp.type = 'highpass'; bp.frequency.value = 2400;
  hissGain = actx.createGain();
  hissGain.gain.setValueAtTime(0.0001, actx.currentTime);
  hissGain.gain.linearRampToValueAtTime(0.15, actx.currentTime + 0.08);
  hissSrc.connect(bp); bp.connect(hissGain); hissGain.connect(actx.destination);
  hissSrc.start();
}
function stopHiss() {
  if (hissGain && actx) {
    try {
      hissGain.gain.cancelScheduledValues(actx.currentTime);
      hissGain.gain.setValueAtTime(Math.max(0.0002, hissGain.gain.value), actx.currentTime);
      hissGain.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + 0.06);
    } catch (e) {}
  }
  if (hissSrc) { const s = hissSrc; hissSrc = null; try { s.stop(actx.currentTime + 0.08); } catch (e) {} }
  hissGain = null;
}
function stopSpray() {
  spraying = false;
  stopHiss();
  if (airCone) airCone.visible = false;
}
// 遮蔽膠帶：主體外包一層半透明灰殼——噴霧跳過被遮蔽件
function toggleMask(ps) {
  initPaint(ps);
  if (!ps.paint) { showTooltip('這件沒有可遮蔽的大平面'); return; }
  if (!ps.maskMesh) {
    const b = ps.paint.body, sz = b.geometry.parameters;
    ps.maskMesh = new THREE.Mesh(
      new THREE.BoxGeometry(sz.width * 1.07, sz.height * 1.07, sz.depth * 1.07),
      new THREE.MeshStandardMaterial({ color: 0xbfc5cc, roughness: 0.9, transparent: true, opacity: 0.34, depthWrite: false }));
    ps.maskMesh.position.copy(b.position);
    ps.maskMesh.renderOrder = 3;
    ps.mesh.add(ps.maskMesh);
  }
  ps.masked = !ps.masked;
  ps.maskMesh.visible = ps.masked;
  showTooltip(ps.masked ? '已遮蔽——此件不會再吃漆（再按 5 拆除）' : '遮蔽已拆除');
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

// ---------- shared state ----------
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
const lastMouse = { x: -999, y: -999 };
let mode = 'idle';            // idle | lidDrag | trayDrag | partCarry | toolCarry
let heldTool = false;
let toolEverHeld = false;
let sandEverUsed = false;
let heldPart = null;
let rotating = false;
let rotatingPart = null;
let rotLastX = 0, rotLastY = 0;
let partRotatedEver = false;
let lidStartAngle = 0, lidStartY = 0;
let trayDragOff = { x: 0, z: 0 };
let trayBusy = false;
let cutsDone = 0;
let nearGateIdx = -1;
let activeBoard = 0;          // index into boards[] (chunk 2)
let assembledCount = 0;
let manualOpen = false;
let highlightIds = [];
const deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const carryPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.9);
const toolPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.55);

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function updatePointer(e) {
  pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
  lastMouse.x = e.clientX; lastMouse.y = e.clientY;
}
function worldToScreen(v3) {
  const v = v3.clone().project(camera);
  return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
}

// ---------- surfaces (M0 fixes carried over) ----------
function surfaceAt(x, z) {
  const tw = new THREE.Vector3(); trayGroup.getWorldPosition(tw);
  if (Math.abs(x - tw.x) < 1.7 && Math.abs(z - tw.z) < 1.3) return tw.y + 0.42;
  if (Math.abs(x) < 3.7 && z > -1.3 && z < 3.5) return 0.02;
  return 0.01;   // M0 fix #3: epsilon over desk to avoid z-fighting
}
const TRAY_HALF = { x: 1.65, z: 1.25 };
function trayTargetY(wx, wz) {
  const bx = boxGroup.position.x, bz = boxGroup.position.z;
  const tx1 = wx - TRAY_HALF.x, tx2 = wx + TRAY_HALF.x;
  const tz1 = wz - TRAY_HALF.z, tz2 = wz + TRAY_HALF.z;
  const walls = [
    { x1: bx - 1.80, x2: bx + 1.80, z1: bz + 1.30, z2: bz + 1.40 },
    { x1: bx - 1.80, x2: bx + 1.80, z1: bz - 1.40, z2: bz - 1.30 },
    { x1: bx - 1.80, x2: bx - 1.70, z1: bz - 1.40, z2: bz + 1.40 },
    { x1: bx + 1.70, x2: bx + 1.80, z1: bz - 1.40, z2: bz + 1.40 },
  ];
  for (let i = 0; i < walls.length; i++) {
    const w = walls[i];
    if (tx2 > w.x1 && tx1 < w.x2 && tz2 > w.z1 && tz1 < w.z2) return 1.45;  // M0 fix #1: lift over wall
  }
  const insideBox = Math.abs(wx - bx) < 1.75 && Math.abs(wz - bz) < 1.40;
  return insideBox ? 0.16 : 0.0;
}

// ============================================================
// chunk 2/3：55 件幾何、流道板、剪切、打磨
// ============================================================

// ---------- 55 件幾何生成器 ----------
const partMeshes = {};  // id → THREE.Group
const partStates = {};  // id → { state:'onBoard'|'cut'|'assembled', board:idx, mesh, gate, marker, ... }

function makePartMesh(def) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.4 });
  
  switch (def.make) {
    case 'head': {
      const main = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      main.position.y = def.size[1] / 2;
      g.add(main);
      break;
    }
    case 'face':
    case 'vulcan':
    case 'antenna':
    case 'neck': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
      break;
    }
    case 'chestL':
    case 'chestR':
    case 'cockpit':
    case 'backpack':
    case 'thruster':
    case 'skirtF':
    case 'skirtL':
    case 'skirtR':
    case 'skirtB1':
    case 'skirtB2': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
      break;
    }
    case 'shoulder': {
      const top = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      top.position.y = def.size[1] / 2;
      g.add(top);
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.40, 0.50), mat);
      side.position.set(-0.28, 0.16, 0);
      g.add(side);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.52),
        new THREE.MeshStandardMaterial({ color: 0x3f6fb5, roughness: 0.4 }));
      trim.position.y = 0.41;
      g.add(trim);
      break;
    }
    case 'upperarm':
    case 'elbow':
    case 'forearm':
    case 'handOpen':
    case 'handFist':
    case 'handGrip': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
      break;
    }
    case 'hipJoint':
    case 'thigh':
    case 'knee':
    case 'shin':
    case 'ankle':
    case 'foot':
    case 'calfThruster': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
      break;
    }
    case 'rifle': {
      const body = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      body.position.y = def.size[1] / 2;
      g.add(body);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.5, 10),
        new THREE.MeshStandardMaterial({ color: 0x666a70, roughness: 0.4 }));
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0.72, def.size[1] / 2, 0);
      g.add(barrel);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.12), mat);
      grip.position.set(-0.2, -0.02, 0);
      g.add(grip);
      break;
    }
    case 'scope': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
      break;
    }
    case 'saber': {
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, def.size[1], 12),
        new THREE.MeshStandardMaterial({ color: 0x4af5d3, roughness: 0.2, emissive: 0x4af5d3, emissiveIntensity: 0.3 }));
      blade.position.y = def.size[1] / 2;
      g.add(blade);
      const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.15, 10),
        new THREE.MeshStandardMaterial({ color: 0x666a70, roughness: 0.4 }));
      hilt.position.y = 0.075;
      g.add(hilt);
      break;
    }
    case 'shield': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
      break;
    }
    case 'shieldMount': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
      break;
    }
    case 'stand':
    case 'standArm':
    case 'standBase': {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
      break;
    }
    case 'decal': {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(def.size[0], def.size[2]),
        new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.3, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.005;
      g.add(m);
      break;
    }
    default: {
      const m = new THREE.Mesh(new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]), mat);
      m.position.y = def.size[1] / 2;
      g.add(m);
    }
  }
  
  g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // M2：標記主體（第一個 BoxGeometry 子 mesh）為可塗裝面
  let pb = null;
  g.children.forEach(function (o) { if (!pb && o.isMesh && o.geometry && o.geometry.type === 'BoxGeometry') pb = o; });
  if (pb) pb.userData.paintable = true;
  g.userData = { isPart: true, partId: def.id };
  return g;
}

// ---------- 8 片流道板 ----------
const boards = [];  // [{ id, label, group, parts:[{id,mesh,gate,marker,state,...}] }]
const allParts = [];  // flat list of all 55 parts

function buildBoards() {
  const framePlastic = new THREE.MeshStandardMaterial({ color: 0x77848f, roughness: 0.5 });
  
  BOARDS.forEach(function (boardDef, boardIdx) {
    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, 0.36, 0);  // tray holds the active board only
    boardGroup.visible = (boardIdx === 0);
    trayGroup.add(boardGroup);
    
    // frame bars (auto-size to parts)
    const partsOnBoard = PARTS_M1.filter(function (p) { return p.board === boardDef.id; });
    const maxX = Math.max(...partsOnBoard.map(function (p) { return Math.abs(p.pos[0]); })) + 0.5;
    const maxZ = Math.max(...partsOnBoard.map(function (p) { return Math.abs(p.pos[2]); })) + 0.5;
    const fw = maxX * 2, fd = maxZ * 2;
    
    function frameBar(w, d, x, z) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, d), framePlastic);
      m.position.set(x, 0, z);
      m.castShadow = true;
      m.userData = { isTray: true };
      boardGroup.add(m);
      return m;
    }
    frameBar(fw, 0.09, 0, -maxZ);
    frameBar(fw, 0.09, 0, maxZ);
    frameBar(0.09, fd, -maxX, 0);
    frameBar(0.09, fd, maxX, 0);
    
    const board = {
      id: boardDef.id,
      label: boardDef.label,
      group: boardGroup,
      parts: [],
    };
    
    // build each part on this board
    partsOnBoard.forEach(function (def) {
      const mesh = makePartMesh(def);
      mesh.position.set(def.pos[0], def.pos[1], def.pos[2]);
      mesh.scale.setScalar(0.7);  // M0 fix: parts fit inside closed box
      boardGroup.add(mesh);
      
      // compute local bounds for bottomOff
      const bb = new THREE.Box3().setFromObject(mesh);
      const bottomOff = def.pos[1] - bb.min.y;
      
      // gate strut from part edge toward frame
      const gateAt = new THREE.Vector3(def.gate[0], def.gate[1], def.gate[2]);
      const partEdge = new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]).lerp(gateAt, 0.55);
      const strutMat = new THREE.MeshStandardMaterial({ color: 0x8a97a3, roughness: 0.5 });
      const dir = new THREE.Vector3().subVectors(gateAt, partEdge);
      const len = dir.length();
      const gate = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 8), strutMat);
      gate.position.copy(partEdge).addScaledVector(dir, 0.5);
      gate.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
      gate.userData = { isGate: true, gateId: def.id };
      boardGroup.add(gate);
      
      // gate marker (pulsing yellow sphere)
      const markerMat = new THREE.MeshBasicMaterial({ color: 0xffd54a, transparent: true, opacity: 0.9 });
      const marker = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), markerMat);
      marker.position.copy(partEdge).lerp(gateAt, 0.5).add(new THREE.Vector3(0, 0.13, 0));
      scene.add(marker);
      
      const partState = {
        id: def.id,
        name: def.name,
        board: boardIdx,
        mesh: mesh,
        gate: gate,
        marker: marker,
        state: 'onBoard',  // 'onBoard' → 'cut' → 'assembled'
        bottomOff: bottomOff,
        falling: null,
        gateLocal: new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]).lerp(gateAt, 0.5),
        burrs: [],
        stub: null,
        chip: null,
      };
      
      board.parts.push(partState);
      allParts.push(partState);
      partStates[def.id] = partState;
    });
    
    boards.push(board);
  });
}
buildBoards();

// ---------- board tabs UI ----------
function buildBoardTabs() {
  boards.forEach(function (board, idx) {
    const tab = document.createElement('div');
    tab.className = 'btab' + (idx === 0 ? ' active' : '');
    tab.innerHTML = board.id + '<span class="cnt">' + board.parts.length + '件</span>';
    tab.dataset.board = idx;
    tab.addEventListener('click', function () { switchBoard(idx); });
    boardTabsEl.appendChild(tab);
  });
}
buildBoardTabs();

function switchBoard(idx) {
  if (idx === activeBoard) return;
  boards[activeBoard].group.visible = false;
  activeBoard = idx;
  const board = boards[idx];
  board.group.visible = true;
  document.querySelectorAll('.btab').forEach(function (t, i) {
    t.classList.toggle('active', i === idx);
  });
  // flip-in animation
  board.group.scale.set(1, 0.15, 1);
  tween(0.25, function (k) {
    board.group.scale.set(1, 0.15 + 0.85 * k, 1);
  });
  syncMarkers();
  refreshHUD();
}

let nearGatePart = null;   // M1 手感修正：刀尖最近的最佳澆口目標（syncMarkers 每幀讀此做綠色高亮）
// ---------- marker sync (only active board visible) ----------
function syncMarkers() {
  boards.forEach(function (board, boardIdx) {
    board.parts.forEach(function (ps) {
      if (ps.state !== 'onBoard') { ps.marker.visible = false; return; }
      if (boardIdx !== activeBoard || lidPivot.rotation.x > -0.5) { ps.marker.visible = false; return; }
      ps.marker.visible = true;
      // M1 手感修正：刀尖對準中的目標澆口亮綠色（其餘黃白）
      ps.marker.material.color.setHex(ps === nearGatePart ? 0x7cfc00 : 0xffd54a);
      const wp = ps.gateLocal.clone();
      board.group.localToWorld(wp);
      ps.marker.position.copy(wp).add(new THREE.Vector3(0, 0.13, 0));
    });
  });
}
syncMarkers();

// ---------- cutting (M1: quality judgment + chip) ----------
const stubMat = new THREE.MeshStandardMaterial({ color: 0xe8e8e4, roughness: 0.55 });
const burrMat = new THREE.MeshStandardMaterial({ color: 0xf5f5f0, roughness: 0.5 });
const chipMat = new THREE.MeshStandardMaterial({ color: 0x8a7a6a, roughness: 0.6 });

function addGateStub(ps) {
  const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.07, 8), stubMat);
  stub.position.set(0, 0.06, -0.18);
  stub.rotation.x = 0.4;
  ps.mesh.add(stub);
  ps.stub = stub;
}

function addBurrs(ps) {
  const bb = new THREE.Box3().setFromObject(ps.mesh);
  for (let i = 0; i < 2; i++) {
    const burr = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.15, 6), burrMat); // M1 修正：加大毛邊（原 0.06 幾乎看不見）
    const px = bb.min.x + Math.random() * (bb.max.x - bb.min.x);
    const pz = bb.min.z + Math.random() * (bb.max.z - bb.min.z);
    burr.position.set(px, bb.max.y - 0.02, pz);
    burr.rotation.set(Math.random() * 0.8 - 0.4, 0, Math.random() * 0.8 - 0.4);
    scene.add(burr);
    ps.mesh.attach(burr);
    ps.burrs.push(burr);
  }
}

function addChip(ps) {
  // 剪歪 → 缺角：random corner chip
  const bb = new THREE.Box3().setFromObject(ps.mesh);
  const corner = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.08, 0.08),
    chipMat);
  const cx = bb.max.x - 0.04;
  const cy = bb.max.y - 0.04;
  const cz = bb.max.z - 0.04;
  corner.position.set(cx, cy, cz);
  corner.rotation.set(Math.random() * 0.3, Math.random() * 0.3, Math.random() * 0.3);
  ps.mesh.add(corner);
  ps.chip = corner;
  ps.hasChip = true;
}

// 第四轮：尖角标记（打磨磨平）＋磨過頭刮傷＋浮動 labels
const tipMat = new THREE.MeshStandardMaterial({ color: 0xfff6dd, roughness: 0.35 });
const scratchMat = new THREE.MeshStandardMaterial({ color: 0x6a5f52, roughness: 0.9 });
function addTips(ps) {
  ps.tips = ps.tips || [];
  ps.mesh.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(ps.mesh);
  const corners = [
    [bb.min.x, bb.max.y - 0.02, bb.min.z], [bb.max.x, bb.max.y - 0.02, bb.min.z],
    [bb.min.x, bb.max.y - 0.02, bb.max.z], [bb.max.x, bb.max.y - 0.02, bb.max.z]];
  const n = 2 + Math.floor(Math.random() * 2);
  const idx = [0, 1, 2, 3].sort(function () { return Math.random() - 0.5; }).slice(0, n);
  idx.forEach(function (ci) {
    const c = new THREE.Vector3(corners[ci][0], corners[ci][1], corners[ci][2]);
    ps.mesh.worldToLocal(c);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 5), tipMat);
    tip.position.copy(c);
    tip.rotation.set(Math.random() * 0.6 - 0.3, 0, Math.random() * 0.6 - 0.3);
    ps.mesh.add(tip);
    ps.tips.push(tip);
  });
}
function addScratch(ps) {
  ps.scratchCount = (ps.scratchCount || 0) + 1;
  ps.mesh.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(ps.mesh);
  const p = new THREE.Vector3(
    bb.min.x + 0.05 + Math.random() * Math.max(0.01, (bb.max.x - bb.min.x) - 0.1),
    bb.max.y - 0.015,
    bb.min.z + Math.random() * (bb.max.z - bb.min.z));
  ps.mesh.worldToLocal(p);
  const sc = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.01, 0.03), scratchMat);
  sc.position.copy(p);
  sc.rotation.y = Math.random() * Math.PI;
  ps.mesh.add(sc);
}
let tipHoldUntil = 0; // 修正d：重要 toast（打磨完成）短路帶資訊 tooltip 的覆蓋
function floatLabel(ps, text, dur) {
  const s = makeTextSprite(text);
  scene.add(s);
  // 修正d：標籤放在零件「實際頂面」之上（放大時也不擋零件）
  ps.mesh.updateMatrixWorld(true);
  const bb = new THREE.Box3().setFromObject(ps.mesh);
  const wp = new THREE.Vector3(); ps.mesh.getWorldPosition(wp);
  s.position.set(wp.x, Math.max(bb.max.y, wp.y + 0.2) + 0.28, wp.z);
  setTimeout(function () {
    scene.remove(s);
    if (s.material.map) s.material.map.dispose();
    s.material.dispose();
  }, dur || 1300);
}

function cutPart(partId, cutQuality) {
  const ps = partStates[partId];
  if (!ps || ps.state !== 'onBoard') return;
  ps.state = 'cut';
  cutsDone++;
  sndSnip();
  
  // blade snip animation
  tween(0.25, function (k) {
    const c = Math.sin(k * Math.PI);
    bladeL.rotation.z = OPEN_ANGLE * (1 - c);
    bladeR.rotation.z = -OPEN_ANGLE * (1 - c);
  });
  
  ps.gate.visible = false;
  ps.marker.visible = false;
  
  // detach to scene FIRST (burrs/chips are placed in scene space)
  scene.attach(ps.mesh);
  addGateStub(ps);
  
  // quality judgment: perfect (<12px), normal (<24px), miss (>24px → chip)
  if (cutQuality === 'miss') {
    addChip(ps);
  } else {
    addBurrs(ps);  // both perfect & normal get burrs (must sand)
    addTips(ps);   // 第四轮：尖角标记—打磨可磨平
  }
  
  // toss toward a random mat spot (55 parts shouldn't all land on one point)
  const wp = new THREE.Vector3(); ps.mesh.getWorldPosition(wp);
  const tx = -2.2 + Math.random() * 4.4, tz = 0.2 + Math.random() * 2.6;
  const dir = new THREE.Vector3(tx - wp.x, 0, tz - wp.z);
  const dist = dir.length() || 1;
  dir.normalize();
  const speed = clamp(dist * 2, 3, 6.5);
  ps.falling = { vy: 3.0 + Math.random() * 0.8, vx: dir.x * speed, vz: dir.z * speed, settled: false };
  ps.restOnTray = false;
  
  refreshHUD();
  updateChecklist();
}

// ---------- sanding (remove burrs, 第四轮：先毛邊→再尖角；全平滑給提示) ----------
function sandPart(ps) {
  if (ps.burrs.length > 0) {
    const burr = ps.burrs.pop();
    sandEverUsed = true;
    sndSand();
    // M1 修正：縮小消失動畫——毛邊被磨掉的過程清楚可見
    tween(0.25, function (k) {
      const s = Math.max(0.001, 1 - k);
      burr.scale.set(s, s, s);
    }, function () { if (burr.parent) burr.parent.remove(burr); });
  } else if (ps.tips && ps.tips.length > 0) {
    // 第四轮：毛邊磨完換磨尖角（同樣縮小消失動畫）
    const tip = ps.tips.pop();
    sandEverUsed = true;
    sndSand();
    tween(0.25, function (k) {
      const s = Math.max(0.001, 1 - k);
      tip.scale.set(s, s, s);
    }, function () { if (tip.parent) tip.parent.remove(tip); });
  } else {
    return;
  }
  if (ps.burrs.length === 0 && (!ps.tips || ps.tips.length === 0) && !ps.smoothFlag) {
    ps.smoothFlag = true;
    // 修正d：精細模式下用 toast 提示（3D 標籤會與名牌重疊擋畫面）
    if (heldPart === ps && detail.bar) { showTooltip('✨ ' + ps.id + ' 表面打磨平滑'); tipHoldUntil = performance.now() + 1800; }
    else floatLabel(ps, ps.id + ' 表面平滑 ✔');
  }
  refreshHUD();
  updateChecklist();
}

// ---------- falling physics ----------
function updateFalling(dt) {
  allParts.forEach(function (ps) {
    if (!ps.falling || ps.falling.settled) return;
    ps.falling.vy -= 14 * dt;
    ps.mesh.position.y += ps.falling.vy * dt;
    ps.mesh.position.x += (ps.falling.vx || 0) * dt;
    ps.mesh.position.z += (ps.falling.vz || 0) * dt;
    ps.mesh.rotation.y += 3 * dt;
    const surf = surfaceAt(ps.mesh.position.x, ps.mesh.position.z);
    const restY = surf + ps.bottomOff;
    if (ps.mesh.position.y <= restY) {
      ps.mesh.position.y = restY;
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
}

// ============================================================
// chunk 3/3：組裝、說明書、輸入、HUD、迴圈、dbg
// ============================================================

// ---------- 必要件定義（50 件非 H － 4 件備用替換手 ＝ 46）----------
// 備用替換手（C6/C7/C13/C14 與 C5/C12 共享手腕槽位）不計入必要件——
// 玩家裝其中一只即可，備用的可以收在底座上但不強制計數
const SPARE_IDS = new Set(['C6', 'C7', 'C13', 'C14']);
function reqAsm() {
  let n = 0;
  for (let i = 0; i < allParts.length; i++) {
    const p = allParts[i];
    if (p.state === 'assembled' && p.id.charAt(0) !== 'H' && !SPARE_IDS.has(p.id)) n++;
  }
  return n;
}
const REQUIRED_TOTAL = 46;
// M2：必要件塗裝進度
function reqPaint() {
  let n = 0;
  for (let i = 0; i < allParts.length; i++) {
    const p = allParts[i];
    if (p.paintDone && p.id.charAt(0) !== 'H' && !SPARE_IDS.has(p.id)) n++;
  }
  return n;
}

// ---------- 組裝：槽位 / 幽靈 / 吸附 / 拆解 ----------
const occupiedSlots = new Set();
const ghosts = [];
const baseChildren = [];
let ghostTargetCount = 0;   // 当前有效目标接口数（不含底座）— 用于自由顺序提示
let carryLabel = null;      // 携带零件的编号浮动标签
let carryLabelYOff = 0.3;

function slotKey(link) { return link.to + '|' + link.offset.join(','); }

function nextBaseOffset() {
  const n = baseChildren.length;
  return [(n % 3 - 1) * 0.6, 0.06, Math.floor(n / 3) * 0.5 - 0.3];
}

function clearGhosts() {
  ghosts.forEach(function (g) { scene.remove(g.mesh); g.mesh.geometry.dispose(); g.mesh.material.dispose(); });
  ghosts.length = 0;
}

function buildGhosts(ps) {
  clearGhosts();
  ghostTargetCount = 0;
  const def = PARTS_M1.find(function (p) { return p.id === ps.id; });
  if (!def) return;
  for (let i = 0; i < ASSEMBLY_LINKS.length; i++) {
    const link = ASSEMBLY_LINKS[i];
    if (link.from !== ps.id) continue;
    const tp = partStates[link.to];
    // 第五轮修正：目标零件「已组装」或「剪下后静置在 MAT 上」都可作为组装目标
    // ——零件可在切割垫上互相组装成群组，根零件再整组搬到模型台
    if (!tp || (tp.state !== 'assembled' && tp.state !== 'cut')) continue;
    if (tp.falling && !tp.falling.settled) continue;
    const key = slotKey(link);
    if (occupiedSlots.has(key)) continue;
    const geo = new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x8fd48a, transparent: true, opacity: 0.3, depthWrite: false }));
    const v = new THREE.Vector3(link.offset[0], link.offset[1] + def.size[1] / 2, link.offset[2]);
    tp.mesh.localToWorld(v);
    m.position.copy(v);
    scene.add(m);
    ghosts.push({ mesh: m, key: key, isBase: false, offset: link.offset, toId: link.to });
    ghostTargetCount++;
  }
  // BASE 幽靈（根零件永遠可以先裝底座）
  const bo = nextBaseOffset();
  const geo2 = new THREE.BoxGeometry(def.size[0], def.size[1], def.size[2]);
  const m2 = new THREE.Mesh(geo2, new THREE.MeshBasicMaterial({ color: 0x6ab8ff, transparent: true, opacity: 0.28, depthWrite: false }));
  const v2 = new THREE.Vector3(bo[0], bo[1] + def.size[1] / 2, bo[2]);
  baseGroup.localToWorld(v2);
  m2.position.copy(v2);
  scene.add(m2);
  ghosts.push({ mesh: m2, key: 'BASE|' + ps.id, isBase: true, offset: bo, toId: null });
}

function snapTo(ps, socket) {
  const parent = socket.isBase ? baseGroup : partStates[socket.toId].mesh;
  parent.attach(ps.mesh);
  ps.mesh.position.set(socket.offset[0], socket.offset[1], socket.offset[2]);
  ps.mesh.rotation.set(0, 0, 0);
  const pw = new THREE.Vector3();
  parent.getWorldScale(pw);
  ps.mesh.scale.setScalar(1 / (pw.y || 1));   // 組裝後世界尺寸 = 1.0（接口 offsets 設計單位）
  ps.state = 'assembled';
  ps.attachedKey = socket.key;
  ps.falling = null;
  ps.restOnTray = false;
  if (socket.isBase) baseChildren.push(ps);
  occupiedSlots.add(socket.key);
  assembledCount++;
  sndSnap();
  refreshHUD(); updateChecklist(); checkCompletion();
}

function detachPart(ps) {
  if (ps.state !== 'assembled') return;
  if (ps.attachedKey) occupiedSlots.delete(ps.attachedKey);
  const bi = baseChildren.indexOf(ps);
  if (bi >= 0) baseChildren.splice(bi, 1);
  scene.attach(ps.mesh);
  ps.state = 'cut';
  ps.attachedKey = null;
  ps.mesh.scale.setScalar(0.7);
  const bb = new THREE.Box3().setFromObject(ps.mesh);
  ps.bottomOff = ps.mesh.position.y - bb.min.y;
  assembledCount--;
  sndPop();
  refreshHUD(); updateChecklist();
}

// ---------- 携带零件编号浮动标签（M1 手感修正：拿起即显示编号） ----------
function makeTextSprite(text) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(24,21,16,0.88)';
  g.beginPath();
  if (g.roundRect) { g.roundRect(8, 8, 496, 112, 26); } else { g.rect(8, 8, 496, 112); }
  g.fill();
  g.strokeStyle = 'rgba(255,217,138,0.9)'; g.lineWidth = 4; g.stroke();
  g.font = 'bold 54px "Microsoft JhengHei", sans-serif';
  g.fillStyle = '#ffd98a';
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 256, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  const spr = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  spr.scale.set(1.35, 0.34, 1);
  spr.renderOrder = 999;
  return spr;
}
function showCarryLabel(ps) {
  hideCarryLabel();
  carryLabel = makeTextSprite(ps.id + '・' + ps.name);
  scene.add(carryLabel);
  const bb = new THREE.Box3().setFromObject(ps.mesh);
  carryLabelYOff = Math.max(0.18, bb.max.y - ps.mesh.position.y);
}
function hideCarryLabel() {
  if (!carryLabel) return;
  scene.remove(carryLabel);
  if (carryLabel.material.map) carryLabel.material.map.dispose();
  carryLabel.material.dispose();
  carryLabel = null;
}

function startCarry(ps) {
  heldPart = ps;
  ps.falling = null;
  ps.restOnTray = false;
  scene.attach(ps.mesh);
  mode = 'partCarry';
  buildGhosts(ps);
  setCursor('fist');
  showCarryLabel(ps);
  openDetailUI(ps);   // 第四轮：拿起即進入精細打磨模式（放大＋工具列）
  refreshHUD();
}

function trySnapOrDrop() {
  const ps = heldPart;
  if (!ps) { mode = 'idle'; return; }
  closeDetailInstant();   // 第四轮：先還原放大/相機/工具列再落地
  let best = null, bestD = 44;
  for (let i = 0; i < ghosts.length; i++) {
    const sp = worldToScreen(ghosts[i].mesh.position);
    const d = Math.hypot(sp.x - lastMouse.x, sp.y - lastMouse.y);
    if (d < bestD) { bestD = d; best = ghosts[i]; }
  }
  if (best) {
    snapTo(ps, best);
  } else {
    ps.falling = { vy: 0, vx: 0, vz: 0, settled: false };
    ps.restOnTray = false;
    sndThud(0.08);
  }
  heldPart = null;
  clearGhosts();
  hideCarryLabel();
  if (ownTooltip) { tooltipEl.style.display = 'none'; ownTooltip = false; }
  mode = 'idle';
  setCursor('palm');
  refreshHUD();
}

// ---------- autoAssemble（測試用：拓扑排序全部裝完）----------
function autoAssemble() {
  allParts.forEach(function (p) { if (p.state === 'onBoard') cutPart(p.id, 'perfect'); });
  allParts.forEach(function (p) { if (p.falling) p.falling.settled = true; });
  let progress = true, guard = 0;
  while (progress && guard++ < 300) {
    progress = false;
    for (let i = 0; i < ASSEMBLY_LINKS.length; i++) {
      const link = ASSEMBLY_LINKS[i];
      const ps = partStates[link.from];
      const tp = partStates[link.to];
      if (!ps || ps.state === 'assembled' || !tp) continue;
      if (tp.state !== 'assembled') continue;
      const key = slotKey(link);
      if (occupiedSlots.has(key)) continue;
      snapTo(ps, { isBase: false, toId: link.to, offset: link.offset, key: key });
      progress = true;
    }
    for (let j = 0; j < allParts.length; j++) {
      const ps = allParts[j];
      if (ps.state === 'assembled') continue;
      const links = ASSEMBLY_LINKS.filter(function (l) { return l.from === ps.id; });
      if (links.length === 0) {
        snapTo(ps, { isBase: true, toId: null, offset: nextBaseOffset(), key: 'BASE|' + ps.id });
        progress = true;
        continue;
      }
      const anyAsm = links.some(function (l) { return partStates[l.to] && partStates[l.to].state === 'assembled'; });
      const openLink = links.some(function (l) {
        return partStates[l.to] && partStates[l.to].state === 'assembled' && !occupiedSlots.has(slotKey(l));
      });
      if (anyAsm && !openLink) {
        snapTo(ps, { isBase: true, toId: null, offset: nextBaseOffset(), key: 'BASE|' + ps.id });
        progress = true;
      }
    }
  }
  clearGhosts();
  refreshHUD(); updateChecklist(); checkCompletion();
}

// ---------- 說明書 ----------
function buildManual() {
  MANUAL_STEPS.forEach(function (st, i) {
    const div = document.createElement('div');
    div.className = 'mstep';
    div.innerHTML = '<span class="num">' + st.step + '</span><span class="ttl">' + st.title +
      '</span><span class="dsc">' + st.desc + '</span><span class="pts">' + st.parts.join(' ') + '</span>';
    div.addEventListener('click', function () { highlightStep(i); });
    manualStepsEl.appendChild(div);
  });
}
function highlightStep(i) {
  document.querySelectorAll('.mstep').forEach(function (el, j) { el.classList.toggle('hl', j === i); });
  allParts.forEach(function (p) { if (p.state === 'onBoard') p.mesh.scale.setScalar(0.7); });
  highlightIds = MANUAL_STEPS[i].parts.slice();
  for (let k = 0; k < highlightIds.length; k++) {
    const ps = partStates[highlightIds[k]];
    if (ps && ps.state === 'onBoard') { switchBoard(ps.board); break; }
  }
  sndPage();
}
function openManual() {
  manualOpen = true;
  manualOvEl.style.display = 'flex';
  document.body.style.cursor = 'auto';
  cursorEl.style.display = 'none';
  crosshairEl.style.display = 'none';
  sndPage();
}
function closeManual() {
  manualOpen = false;
  manualOvEl.style.display = 'none';
  document.body.style.cursor = 'none';
  setCursor((heldTool || heldPart) ? 'fist' : 'palm');
  highlightIds = [];
  document.querySelectorAll('.mstep').forEach(function (el) { el.classList.remove('hl'); });
}
manualBtnEl.addEventListener('click', openManual);
manualCloseEl.addEventListener('click', closeManual);

// ---------- 游標 / HUD / 清單 ----------
function setCursor(kind) {
  // M1 手感修正：持物時完全隱藏 emoji（✊ 會擋住 3D 工具/零件導致無法對準），
  // 改用定位在滑鼠實際點的精準小十字準星；空手時保留 ✋
  // 注意：拖曳盒蓋/托盘結束等路徑會傳 'palm'，但若仍持物必须維持隐藏（自動降級）
  const palm = (kind === 'palm') && !heldTool && !heldPart;
  if (palm) {
    cursorEl.style.display = '';
    cursorEl.textContent = '✋';
    crosshairEl.style.display = 'none';
  } else {
    cursorEl.style.display = 'none';
    // M1 修正：持剪/砂紙時不顯示圓圈游標——刀鋒/砂紙本體即瞄準indicator
    crosshairEl.style.display = heldTool ? 'none' : 'block';
    crosshairEl.style.left = lastMouse.x + 'px';
    crosshairEl.style.top = lastMouse.y + 'px';
  }
}
function refreshHUD() {
  hudHeldEl.textContent = '手持：' + (heldTool ? '模型剪' : heldPart ? heldPart.id + '·' + heldPart.name : '—');
  hudCutEl.textContent = '已剪下：' + cutsDone + ' / 55';
  hudAsmEl.textContent = '已組裝：' + reqAsm() + ' / ' + REQUIRED_TOTAL + '（必要件）';
  hudPaintEl.textContent = '已塗裝：' + reqPaint() + ' / ' + REQUIRED_TOTAL + '（必要件）';
}
function setChk(el, done, label) {
  el.className = done ? 'done' : 'todo';
  el.textContent = (done ? '☑ ' : '☐ ') + label;
}
function updateChecklist() {
  setChk(document.getElementById('chkLid'), lidPivot.rotation.x < -0.5, '掀開盒蓋');
  const trayOut = Math.abs(trayGroup.position.x) > 1.8 || trayGroup.position.z > 1.5;
  setChk(document.getElementById('chkTray'), trayOut, '取出流道板托盘');
  setChk(document.getElementById('chkCut'), cutsDone >= 55, '剪下零件（' + cutsDone + '/55）');
  setChk(document.getElementById('chkSand'), sandEverUsed, '打磨修毛邊');
  setChk(document.getElementById('chkAsm'), reqAsm() >= REQUIRED_TOTAL, '組裝必要件（' + reqAsm() + '/' + REQUIRED_TOTAL + '）');
  setChk(document.getElementById('chkPaint'), reqPaint() >= REQUIRED_TOTAL, '塗裝必要件（' + reqPaint() + '/' + REQUIRED_TOTAL + '）');
}
let completedShown = false;
// 第五轮修正：MAT 上组装的群组不算「完成」——必要件每个群组的根零件都要落在模型台上
function isAnchoredToBase(mesh) {
  let m = mesh;
  while (m.parent && m.parent !== scene) {
    if (m.parent === baseGroup) return true;
    m = m.parent;
  }
  return false;
}
function checkCompletion() {
  if (reqAsm() >= REQUIRED_TOTAL && !completedShown) {
    for (let i = 0; i < allParts.length; i++) {
      const ps = allParts[i];
      if (ps.state === 'assembled' && !isAnchoredToBase(ps.mesh)) return;   // 还有群组留在 MAT 上
    }
    completedShown = true;
    setTimeout(function () {
      ovTitleEl.textContent = '🎉 組裝完成！';
      ovTextEl.textContent = '46 件必要零件全部組裝完成！按「繼續玩」後【直接點任一零件＝原地塗裝】，逐件上色；按住拖曳才拆下搬運。';
      overlayEl.style.display = 'flex';
    }, 600);
  }
}

// ---------- 选取 ----------
function isVisibleChain(o) {
  let x = o;
  while (x) { if (x.visible === false) return false; x = x.parent; }
  return true;
}
function pickAt(cx, cy) {
  pointerNDC.x = (cx / window.innerWidth) * 2 - 1;
  pointerNDC.y = -(cy / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(scene.children, true);
  for (let i = 0; i < hits.length; i++) {
    const h = hits[i];
    if (!isVisibleChain(h.object)) continue;
    let o = h.object;
    while (o) {
      const ud = o.userData;
      if (ud) {
        if (ud.isPart) return { kind: 'part', ps: partStates[ud.partId], point: h.point };
        if (ud.isGate) return { kind: 'gate', gateId: ud.gateId, point: h.point };
        if (ud.isLid) return { kind: 'lid', point: h.point };
        if (ud.isTray) return { kind: 'tray', point: h.point };
        if (ud.isTool) return { kind: 'tool', point: h.point };
        if (ud.isBook) return { kind: 'book', point: h.point };
        if (ud.isBase) return { kind: 'base', point: h.point };
      }
      o = o.parent;
    }
  }
  return null;
}
function rayOnPlane(plane) {
  raycaster.setFromCamera(pointerNDC, camera);
  const p = new THREE.Vector3();
  return raycaster.ray.intersectPlane(plane, p) ? p : null;
}

// ---------- 剪切品質 / 澆口 proximity ----------
// M1 手感修正：瞄準點＝持鉗時的刀鋒尖端（不再是游標圓圈）
function aimScreenPoint() {
  if (heldTool) {
    const v = new THREE.Vector3();
    bladeTip.getWorldPosition(v);
    return worldToScreen(v);
  }
  return lastMouse;
}
function cutQualityFor(ps) {
  if (!ps || !ps.marker.visible) return 'normal';
  const aim = aimScreenPoint();
  const sp = worldToScreen(ps.marker.position);
  const d = Math.hypot(sp.x - aim.x, sp.y - aim.y);
  if (d < 12) return 'perfect';
  if (d < 24) return 'normal';
  return 'miss';
}
function updateGateProximity() {
  nearGatePart = null;
  if (!heldTool || manualOpen || lidPivot.rotation.x > -0.5) {
    crosshairEl.classList.remove('cut-ready');
    return;
  }
  const board = boards[activeBoard];
  const aim = aimScreenPoint();
  let best = null, bestD = 40;
  for (let i = 0; i < board.parts.length; i++) {
    const ps = board.parts[i];
    if (ps.state !== 'onBoard') continue;
    const sp = worldToScreen(ps.marker.position);
    const d = Math.hypot(sp.x - aim.x, sp.y - aim.y);
    if (d < bestD) { bestD = d; best = ps; }
  }
  nearGatePart = best;
  crosshairEl.classList.toggle('cut-ready', !!best);
  // 綠色高亮由 syncMarkers 每幀統一處理（此處不再直接改色，避免被覆寫）
}

// ---------- 工具拿起 / 放回 ----------
function returnToolHome() {
  heldTool = false;
  const sp = toolGroup.position.clone(), sr = toolGroup.rotation.clone();
  tween(0.3, function (k) {
    toolGroup.position.lerpVectors(sp, TOOL_HOME.pos, k);
    toolGroup.rotation.set(sr.x + (TOOL_HOME.rot.x - sr.x) * k, sr.y + (TOOL_HOME.rot.y - sr.y) * k, sr.z + (TOOL_HOME.rot.z - sr.z) * k);
  });
  mode = 'idle';
  setCursor('palm');
  refreshHUD();
}
function pickUpTool() {
  if (heldPart) { showTooltip('先放下零件再拿工具'); return; }
  heldTool = true;
  toolEverHeld = true;
  mode = 'toolCarry';
  sndPop();
  setCursor('fist');
  refreshHUD();
}

// ---------- 盒蓋 / 托盘拖曳 ----------
function startLidDrag(e) {
  mode = 'lidDrag';
  lidStartAngle = lidPivot.rotation.x;
  lidStartY = e.clientY;
}
function startTrayDrag(e) {
  mode = 'trayDrag';
  const p = rayOnPlane(deskPlane);
  if (!p) return;
  const tw = new THREE.Vector3();
  trayGroup.getWorldPosition(tw);
  trayDragOff = { x: tw.x - p.x, z: tw.z - p.z };
}
function endTrayDrag() {
  mode = 'idle';
  setCursor('palm');
}

// ---------- tooltip ----------
let tooltipTimer = null;
let ownTooltip = false;
function showTooltip(text) {
  ownTooltip = false;
  tooltipEl.textContent = text;
  tooltipEl.style.display = 'block';
  tooltipEl.style.left = (lastMouse.x + 18) + 'px';
  tooltipEl.style.top = (lastMouse.y + 14) + 'px';
  clearTimeout(tooltipTimer);
  tooltipTimer = setTimeout(function () { tooltipEl.style.display = 'none'; }, 1600);
}

// ============================================================
// 第四轮（2026-12-07）：精細打磨模式
// 拿起零件 → 局部放大＋旁側浮出工具列（[銼刀][完成]，預留[上色]接口=M2）
// → 選銼刀：場景真實出現 3D 銼刀（木柄＋鋼刃＋單面銼齒）進入持物手
// → 左鍵按住、游標在零件附近往復磨 = 打磨：先磨掉毛邊→再磨平尖角
// → 磨過頭（毛邊尖角都磨完還繼續磨）→ 表面刮傷（不可逆）
// → 右鍵：銼刀翻面（無齒面不能磨，提示用）
// 修正b：桌上砂紙已移除；打磨工具改由鍵盤 1＝銼刀（粗快醜）／2＝砂紙（細慢美觀）選擇
// ============================================================
const detail = { bar: false, working: false, part: null, tool: null, flipped: false, savedCam: null };
let fileGroup = null, fileKick = 0, camExitAnim = false;
let lastDetailTick = 0, lastRubX = -999, lastRubY = -999;
const dtlBarEl = document.getElementById('detailBar');
const dtlIdEl = document.getElementById('dtlId');
const dtlStatusEl = document.getElementById('dtlStatus');
const dtlFileBtn = document.getElementById('dtlFile');
const dtlPaperBtn = document.getElementById('dtlPaper');
const dtlPaintBtn = document.getElementById('dtlPaint');
const dtlAirBtn = document.getElementById('dtlAir');
const dtlTapeBtn = document.getElementById('dtlTape');
const dtlRagBtn = document.getElementById('dtlRag');
const dtlCloseBtn = document.getElementById('dtlClose');
const TOOL_HINTS = {
  file: '銼刀：按住空白鍵＋移動來回磨（粗・快・磨過頭會刮傷）；右鍵拖曳＝旋轉零件',
  paper: '砂紙：按住空白鍵＋移動來回研磨（細・慢・美觀）；右鍵拖曳＝旋轉零件',
  brush: '筆塗：按住空白鍵＋游標在零件表面移動＝上漆（放開即停；慢筆濃快筆淡）',
  air: '噴筆：按住空白鍵噴霧——噴霧無視範圍，會噴到相鄰零件與桌面！',
  rag: '布巾：按住空白鍵＋拖過零件面＝擦漆；拖過桌面＝擦污漬',
  tape: ''
};

function makeFileTool() {
  // 真實銼刀：木柄＋鋼刃＋頂面銼齒（只有 +y 面有齒＝打磨面）
  // 外層 group 管方向（刃朝左上）、內層 inner 管翻面（繞刃軸翻 → 齒面朝下）
  const g = new THREE.Group();
  const inner = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.85 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xb9c2cc, roughness: 0.35, metalness: 0.55 });
  const toothMat = new THREE.MeshStandardMaterial({ color: 0x5d666f, roughness: 0.6, metalness: 0.4 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.2, 10), woodMat);
  handle.rotation.z = Math.PI / 2; handle.position.set(-0.2, 0, 0);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.022, 0.075), steelMat);
  blade.position.set(0.08, 0, 0);
  inner.add(handle); inner.add(blade);
  for (let i = 0; i < 9; i++) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.008, 0.075), toothMat);
    t.position.set(-0.06 + i * 0.035, 0.015, 0);
    inner.add(t);
  }
  g.add(inner);
  g.userData.inner = inner;
  g.scale.setScalar(1.3);   // 零件放大 1.9× 后銼刀同步放大，比例协调、看得清楚
  g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
  return g;
}
function makePaperTool() {
  // 砂紙（修正b）：對折 V 形、研磨面朝上——細・慢・美觀不刮傷
  const g = new THREE.Group();
  const backMat = new THREE.MeshStandardMaterial({ color: 0xd8cbb2, roughness: 0.9 });
  const abrasMat = new THREE.MeshStandardMaterial({ color: 0x55565a, roughness: 1 });
  const half = new THREE.Group();
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.2), backMat);
  const face = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.006, 0.19), abrasMat);
  face.position.y = 0.009;
  half.add(sheet); half.add(face);
  half.rotation.x = 0.45;
  half.position.set(0.05, 0, 0);
  const grip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.035, 0.07),
    new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.85 }));
  grip.position.set(-0.17, 0, 0);
  g.add(half); g.add(grip);
  g.userData.inner = null;         // 砂紙兩面都能磨，不必翻面
  g.scale.setScalar(1.3);
  g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
  return g;
}
// ---------- M2 塗裝工具 ----------
function makeBrushTool() {   // 模型筆：木柄＋銅箍＋收尖筆毛
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: 0x7a4a28, roughness: 0.8 });
  const ferr = new THREE.MeshStandardMaterial({ color: 0xb08d57, roughness: 0.4, metalness: 0.5 });
  const bristle = new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: 0.95 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, 0.3, 10), wood);
  handle.rotation.z = Math.PI / 2; handle.position.set(-0.13, 0, 0);
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.07, 10), ferr);
  ferrule.rotation.z = Math.PI / 2; ferrule.position.set(0.045, 0, 0);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 0.1, 10), bristle);
  tip.rotation.z = Math.PI / 2; tip.position.set(0.13, 0, 0);
  g.add(handle); g.add(ferrule); g.add(tip);
  g.userData.inner = null;
  g.scale.setScalar(1.3);
  g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
  return g;
}
function makeAirbrushTool() {   // 噴筆：金屬筆身＋噴嘴＋漆杯
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0xc8ced4, roughness: 0.25, metalness: 0.7 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3c4148, roughness: 0.5, metalness: 0.4 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.034, 0.3, 12), metal);
  body.rotation.z = Math.PI / 2; body.position.set(-0.05, 0, 0);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 0.1, 10), dark);
  nozzle.rotation.z = Math.PI / 2; nozzle.position.set(0.15, 0, 0);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.09, 12),
    new THREE.MeshStandardMaterial({ color: 0xdfe5ea, roughness: 0.2, metalness: 0.5, transparent: true, opacity: 0.85 }));
  cup.position.set(-0.1, 0.07, 0);
  g.add(body); g.add(nozzle); g.add(cup);
  g.userData.inner = null;
  g.scale.setScalar(1.3);
  g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
  return g;
}
function makeRagTool() {   // 溶劑布巾：揉皺的雙層布
  const g = new THREE.Group();
  const cloth = new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 1 });
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.025, 0.16), cloth);
  a.rotation.z = 0.18; a.position.set(0.02, 0, 0);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.13), cloth);
  b.rotation.z = -0.3; b.position.set(-0.03, 0.02, 0.02);
  g.add(a); g.add(b);
  g.userData.inner = null;
  g.scale.setScalar(1.3);
  g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
  return g;
}
function makeDetailTool(tool) {
  if (tool === 'file') return makeFileTool();
  if (tool === 'paper') return makePaperTool();
  if (tool === 'brush') return makeBrushTool();
  if (tool === 'air') return makeAirbrushTool();
  if (tool === 'rag') return makeRagTool();
  return makePaperTool();
}
// 噴霧錐（可視）：無視零件邊界——噴到哪裡都畫到哪裡
let airCone = null;
function ensureAirCone() {
  if (airCone) return;
  airCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.3, 1.35, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x3a5ba0, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  airCone.visible = false;
  airCone.renderOrder = 6;
  scene.add(airCone);
}
function updateAirCone() {
  ensureAirCone();
  if (!fileGroup) return;
  airCone.visible = true;
  airCone.material.color.set(paintHex() === '#ffffff' ? '#cccccc' : paintColor);
  airCone.material.opacity = 0.12 + 0.05 * Math.sin(timeAcc * 40);
  const nozzle = fileGroup.position.clone(); nozzle.y += 0.02;
  const hit = pickAt(lastMouse.x, lastMouse.y);
  let tp;
  if (hit) tp = hit.point.clone();
  else { const p = rayOnPlane(carryPlane); tp = p ? p.clone() : new THREE.Vector3(nozzle.x, 0.5, nozzle.z + 0.5); }
  const dir = tp.clone().sub(nozzle);
  const len = Math.max(0.4, Math.min(2.2, dir.length()));
  dir.normalize();
  airCone.scale.set(1, len / 1.35, 1);
  airCone.position.copy(nozzle).addScaledVector(dir, len / 2);
  airCone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().negate());
}
// 噴霧落點判定：零件→該件漆層（遮蔽保護）；其餘表面（桌面/裁剪墊/托盘/盒子/工具）→桌面污漬
function doSprayTick() {
  // M2第四轮：手持件瞄到即命中（與筆塗同源直瞄，不被盒蓋/底座遮擋）；其餘走全場景命中
  if (heldPart) {
    const h = paintRayHitOn(heldPart, lastMouse.x, lastMouse.y);
    if (h) {
      if (heldPart.masked) {
        if (Math.random() < 0.12) showTooltip('遮蔽保護了這件——沒有吃漆');
        return;
      }
      initPaint(heldPart);
      if (heldPart.paint) stampFaceAt(heldPart, h, 24, 0.055, paintHex(), false);
      return;
    }
  }
  const hit = pickAt(lastMouse.x, lastMouse.y);
  if (hit && hit.kind === 'part' && hit.ps) {
    const ps = hit.ps;
    if (ps.masked) {
      if (Math.random() < 0.12) showTooltip('遮蔽保護了這件——沒有吃漆');
      return;
    }
    initPaint(ps);
    if (!ps.paint) return;
    const h = paintRayHitOn(ps, lastMouse.x, lastMouse.y);
    if (h) stampFaceAt(ps, h, 24, 0.055, paintHex(), false);
  } else {
    let px, pz;
    if (hit && hit.point) { px = hit.point.x; pz = hit.point.z; }
    else { const p = rayOnPlane(deskPlane); if (!p) return; px = p.x; pz = p.z; }
    if (Math.abs(px) > STAIN_XW / 2 || Math.abs(pz) > STAIN_ZD / 2) return;
    stainAtWorld(px, pz, paintHex(), 15, 0.09, false);
  }
}
function openDetailUI(ps) {
  detail.bar = true; detail.part = ps;
  detail.flipped = false;
  dtlIdEl.textContent = ps.id + ' · ' + ps.name;
  dtlFileBtn.classList.remove('active');
  dtlPaperBtn.classList.remove('active');
  dtlPaintBtn.classList.remove('active');
  dtlAirBtn.classList.remove('active');
  dtlRagBtn.classList.remove('active');
  Array.prototype.forEach.call(document.querySelectorAll('#dtlSwatches .dtl-swatch'),
    function (el) { el.classList.toggle('active', el.dataset.color === paintColor); });
  dtlBarEl.style.display = 'block';
  // 修正b：工具列固定於畫面上方中央（CSS），不再釘選在零件旁——永不擋住零件
}
function startWork(tool) {
  if (!detail.bar || !heldPart) return;
  if (tool === 'tape') { toggleMask(heldPart); return; }   // 遮蔽＝瞬間動作，不收工具
  if (detail.working && detail.tool === tool) return;
  if (detail.working) stopWorkTool();   // 直接換工具（相機保持放大）
  initPaint(heldPart);
  detail.working = true; detail.tool = tool;
  if (!detail.savedCam) detail.savedCam = { dist: camDist, target: camTarget.clone() };
  fileGroup = makeDetailTool(tool);
  scene.add(fileGroup);
  // 初始定位在零件右下側（工作面朝左上＝對著零件）；M2第五轮：用世界座標（原地塗裝時零件掛在組裝層級下）
  const wpt = new THREE.Vector3(); heldPart.mesh.getWorldPosition(wpt);
  fileGroup.position.set(wpt.x + 0.18, wpt.y + 0.06, wpt.z + 0.18);
  fileGroup.rotation.set(-0.12, 2.36, 0.10);
  dtlFileBtn.classList.toggle('active', tool === 'file');
  dtlPaperBtn.classList.toggle('active', tool === 'paper');
  dtlPaintBtn.classList.toggle('active', tool === 'brush');
  dtlAirBtn.classList.toggle('active', tool === 'air');
  dtlRagBtn.classList.toggle('active', tool === 'rag');
  showTooltip(TOOL_HINTS[tool]);
  // 局部放大＋視點 pan 向零件（M2 修正：避免零件縮放後躲到固定工具列後面）
  const d0 = camDist, d1 = Math.min(d0, 7.0);
  const wp0 = new THREE.Vector3(); heldPart.mesh.getWorldPosition(wp0);
  const tg0 = camTarget.clone();
  const tg1 = new THREE.Vector3(wp0.x, Math.min(wp0.y, 0.95), wp0.z);
  tween(0.35, function (k) {
    camDist = d0 + (d1 - d0) * k;
    camTarget.lerpVectors(tg0, tg1, k);
    placeCamera();
  });
}
function stopWorkTool() {
  detail.working = false; detail.tool = null; detail.flipped = false;
  stopSpray();
  if (fileGroup) { scene.remove(fileGroup); fileGroup = null; }
  dtlFileBtn.classList.remove('active');
  dtlPaperBtn.classList.remove('active');
  dtlPaintBtn.classList.remove('active');
  dtlAirBtn.classList.remove('active');
  dtlRagBtn.classList.remove('active');
}
function endWorkCam(instant) {
  const s = detail.savedCam;
  if (!s) return;
  if (instant) { camDist = s.dist; camTarget.copy(s.target); placeCamera(); detail.savedCam = null; return; }
  camExitAnim = true;
  const d0 = camDist, tg = camTarget.clone();
  tween(0.4, function (k) {
    camDist = d0 + (s.dist - d0) * k;
    camTarget.lerpVectors(tg, s.target, k);
    placeCamera();
  }, function () { camExitAnim = false; detail.savedCam = null; });
}
function closeDetailSoft() {   // [完成]：收工具還原放大，零件仍手持（繼續自由搬運）
  if (!detail.bar) return;
  detail.bar = false;
  dtlBarEl.style.display = 'none';
  stopWorkTool();
  endWorkCam(false);
}
function closeDetailInstant() { // 放下/吸附前強制還原（instant，避免狀態殘留）
  if (!detail.bar && !detail.working) return;
  detail.bar = false;
  dtlBarEl.style.display = 'none';
  stopWorkTool();
  endWorkCam(true);
  if (heldPart) heldPart.mesh.scale.setScalar(0.7);
}
// ---------- M2第五轮：組裝後原地塗裝（不用拆下；點哪個零件就上哪個） ----------
function openInPlacePaint(ps) {
  if (ps.state !== 'assembled') return;
  if (detail.bar && detail.inPlace && detail.part === ps) { closeDetailInPlace(); return; }   // 再點同一件＝退出
  heldPart = ps; detail.inPlace = true;
  openDetailUI(ps);
  showTooltip('原地選中 ' + ps.id + '·' + ps.name + '：按 1~6 選工具（按住空白鍵工作）；點其他零件＝換目標上漆；Esc／點空白＝離開');
  const wp = new THREE.Vector3(); ps.mesh.getWorldPosition(wp);
  const d0 = camDist, tg0 = camTarget.clone();
  const d1 = clamp(d0, 6.2, 9.0);
  const tg1 = new THREE.Vector3(wp.x, Math.min(wp.y, 0.95), wp.z);
  tween(0.35, function (k) { camDist = d0 + (d1 - d0) * k; camTarget.lerpVectors(tg0, tg1, k); placeCamera(); });
}
function closeDetailInPlace() {
  if (!detail.bar || !detail.inPlace) return;
  detail.bar = false; dtlBarEl.style.display = 'none';
  stopWorkTool(); detail.inPlace = false; detail.part = null; heldPart = null;
  endWorkCam(false);
}
function tryDetailRub(cx, cy) {
  if (!detail.working || !heldPart) return;
  if (detail.tool !== 'file' && detail.tool !== 'paper') return;   // M2：塗裝工具不做打磨判定
  if (!spaceHeld || rmbDown) return;   // M2第四轮：銼刀/砂紙也要按住空白鍵才磨
  if (detail.tool === 'file' && detail.flipped) return;   // 只有銼刀有翻面概念
  if (Math.hypot(cx - lastRubX, cy - lastRubY) < 12) return;   // 需要實際往復移動
  lastRubX = cx; lastRubY = cy;
  const wp = new THREE.Vector3(); heldPart.mesh.getWorldPosition(wp);
  const sp = worldToScreen(wp);
  if (Math.hypot(sp.x - cx, sp.y - cy) > 120) return;          // 游標須在零件附近才磨得到
  const now = performance.now();
  const isFile = detail.tool === 'file';
  const tickMs = isFile ? 150 : 420;   // 銼刀粗而快／砂紙細而慢
  if (now - lastDetailTick < tickMs) return;
  lastDetailTick = now;
  fileKick = 1;
  sandEverUsed = true;
  const had = heldPart.burrs.length > 0 || ((heldPart.tips || []).length > 0);
  if (had) {
    sandPart(heldPart);   // 內部含音效＋HUD
  } else if (isFile) {
    sndSand();            // 銼刀磨過頭：沒得磨了，開始刮傷表面（粗・醜）
    heldPart.overCount = (heldPart.overCount || 0) + 1;
    if (heldPart.overCount >= 3 && (heldPart.scratchCount || 0) < 3) {
      addScratch(heldPart);
      heldPart.overFlagged = true;
      sndThud(0.1);
      showTooltip('磨過頭了——銼刀把表面刮傷了！');
    }
  } else {
    sndSand();            // 砂紙永遠不刮傷——美觀結尾
    heldPart.overCount = (heldPart.overCount || 0) + 1;
    if (heldPart.overCount % 6 === 1) showTooltip('表面已經很平滑了✨（砂紙不會刮傷）');
  }
  refreshHUD();
  updateChecklist();
}
dtlFileBtn.addEventListener('click', function (ev) { ev.stopPropagation(); startWork('file'); });
dtlPaperBtn.addEventListener('click', function (ev) { ev.stopPropagation(); startWork('paper'); });
dtlPaintBtn.addEventListener('click', function (ev) { ev.stopPropagation(); startWork('brush'); });
dtlAirBtn.addEventListener('click', function (ev) { ev.stopPropagation(); startWork('air'); });
dtlTapeBtn.addEventListener('click', function (ev) { ev.stopPropagation(); startWork('tape'); });
dtlRagBtn.addEventListener('click', function (ev) { ev.stopPropagation(); startWork('rag'); });
dtlCloseBtn.addEventListener('click', function (ev) { ev.stopPropagation(); if (detail.inPlace) closeDetailInPlace(); else closeDetailSoft(); });
// M2第二轮：24 色＋原廠色＋混色调色盘（自命名色號不用商標——規格 §8.5）
const PALETTE = [
  ['base', '原廠色（塗回塑膠底色）'],
  ['#f2efe9', '鋼普拉白'], ['#efe3c8', '米白'], ['#f2b8c6', '粉'], ['#e8a3a3', '膚色'],
  ['#cfd4da', '淺灰'], ['#8a8f98', '中灰'], ['#4a4e57', '深灰'], ['#c0c6cf', '金屬銀'],
  ['#23262b', '黑'], ['#7a4a2a', '棕'], ['#8a5a2b', '褐'],
  ['#c62828', '紅'], ['#8e1c1c', '暗紅'], ['#e57326', '橙'], ['#f26d21', '橘橙'],
  ['#f9a825', '黃'], ['#ffd95b', '金黃'],
  ['#2e7d32', '草綠'], ['#5b7747', '軍綠'], ['#39a1a5', '青綠'],
  ['#4a90d9', '天藍'], ['#3a5ba0', '藍'], ['#1f3d7a', '深藍'], ['#7b4fa1', '紫'],
];
function setPaintColor(c, tip) {
  paintColor = c;
  Array.prototype.forEach.call(document.querySelectorAll('#dtlSwatches .dtl-swatch'),
    function (x) { x.classList.toggle('active', x.dataset.color === c); });
  if (airCone) airCone.material.color.set(paintHex() === '#ffffff' ? '#cccccc' : paintColor);
  if (tip) showTooltip(tip);
}
(function buildSwatches() {
  const box = document.getElementById('dtlSwatches');
  function mk(color, title, extraCls) {
    const d = document.createElement('div');
    d.className = 'dtl-swatch' + (extraCls ? ' ' + extraCls : '');
    d.dataset.color = color;
    if (color !== 'base') d.style.background = color;
    d.title = title;
    d.addEventListener('click', function (ev) { ev.stopPropagation(); setPaintColor(color, '選色：' + title); });
    box.appendChild(d);
    return d;
  }
  PALETTE.forEach(function (q) { mk(q[0], q[1], q[0] === 'base' ? 'base' : ''); });
  mk('#888888', '我的混色（用下方調色盤調出）', 'custom');
  setPaintColor('#3a5ba0');
})();
// 調色盤：色A ＋ 比例滑桿 ＋ 色B → 預覽；「混色→漆色」放進自訂色票
const mixAEl = document.getElementById('mixA'), mixBEl = document.getElementById('mixB'),
      mixWEl = document.getElementById('mixW'), mixOutEl = document.getElementById('mixOut');
function mixPreview() {
  const a = mixAEl.value, b = mixBEl.value, w = (+mixWEl.value) / 100;
  const pa = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); });
  const pb = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); });
  const hex = '#' + pa.map(function (v, i) {
    return Math.round(v * (1 - w) + pb[i] * w).toString(16).padStart(2, '0');
  }).join('');
  mixOutEl.style.background = hex;
  return hex;
}
[mixAEl, mixBEl, mixWEl].forEach(function (el) { el.addEventListener('input', mixPreview); });
mixPreview();
document.getElementById('mixApply').addEventListener('click', function (ev) {
  ev.stopPropagation();
  const hex = mixPreview();
  const cs = document.querySelector('#dtlSwatches .dtl-swatch.custom');
  cs.dataset.color = hex; cs.style.background = hex;
  setPaintColor(hex, '我的混色：' + hex);
});

// ---------- 输入事件 ----------
window.addEventListener('contextmenu', function (e) { e.preventDefault(); });

function onPointerMove(e) {
  updatePointer(e);
  cursorEl.style.transform = 'translate(' + (e.clientX - 20) + 'px,' + (e.clientY - 30) + 'px)';
  crosshairEl.style.left = e.clientX + 'px';
  crosshairEl.style.top = e.clientY + 'px';
  // M2第五轮：按住已組裝零件拖曳超過門檻＝拆下搬運（拆卸功能保留）
  if (pendingPick && (e.buttons & 1)) {
    if (Math.hypot(e.clientX - pendingPick.x, e.clientY - pendingPick.y) > 9) {
      const pp = pendingPick; pendingPick = null;
      detachPart(pp.ps); startCarry(pp.ps);
    }
    return;
  }
  if (manualOpen) return;
  if (e.target && e.target.closest && e.target.closest('.dtl-ui')) return;  // 第四轮：工具列上不触发游戏动作
  if (detail.working) tryDetailRub(e.clientX, e.clientY);   // 第四轮：銼刀打磨判定
  if (detail.working && (detail.tool === 'brush' || detail.tool === 'rag')) {   // M2：筆塗/布巾隨游標刷
    tryDetailPaint(e.clientX, e.clientY);
  }

  if (rotating && rotatingPart) {
    const dx = e.clientX - rotLastX, dy = e.clientY - rotLastY;
    rotLastX = e.clientX; rotLastY = e.clientY;
    rotatingPart.mesh.rotation.y += dx * 0.012;
    rotatingPart.mesh.rotation.x = clamp(rotatingPart.mesh.rotation.x + dy * 0.008, -1.3, 1.3);
    partRotatedEver = true;
    return;
  }
  if (mode === 'lidDrag') {
    const dy = e.clientY - lidStartY;
    const prev = lidPivot.rotation.x;
    lidPivot.rotation.x = clamp(lidStartAngle + dy * 0.018, -2.05, 0);
    if (Math.abs(lidPivot.rotation.x - prev) > 0.004) sndCreak();
    return;
  }
  if (mode === 'trayDrag') {
    const p = rayOnPlane(deskPlane);
    if (p) {
      const tx = clamp(p.x + trayDragOff.x, -6, 6);
      const tz = clamp(p.z + trayDragOff.z, -4, 4.6);
      trayGroup.position.x = tx - boxGroup.position.x;
      trayGroup.position.z = tz - boxGroup.position.z;
      const ty = trayTargetY(tx, tz);
      trayGroup.position.y += (ty - trayGroup.position.y) * 0.35;
    }
    return;
  }
  if (mode === 'partCarry' && heldPart && !detail.working) {
    // 第四轮修正：打磨工作中（銼刀或砂紙）零件定住（游標改控制工具），其餘時候零件跟游標
    // M2第二轮：游標進入上方工具列/色票區＝零件凍結在原地——不再追著滑鼠跑遮住色票
    const nearBar = lastMouse.y < 150 && Math.abs(lastMouse.x - window.innerWidth / 2) < 320;
    const p = rayOnPlane(carryPlane);
    if (p && !nearBar) {
      heldPart.mesh.position.set(clamp(p.x, -7.5, 7.5), 0.9, clamp(p.z, -4.5, 5));
    }
    // 携带 tooltip：编号＋名称＋自由顺序提示（此分支提前 return，须在此更新）
    ownTooltip = true;
    tooltipEl.style.display = 'block';
    tooltipEl.textContent = heldPart.id + '・' + heldPart.name + (ghostTargetCount === 0
      ? '（尚無可組接口—組裝順序自由：先組其他零件，或暫放底座）'
      : '（绿色幽霊＝可裝位置・右键旋转・左键点击放置／吸附）');
    tooltipEl.style.left = (lastMouse.x + 18) + 'px';
    tooltipEl.style.top = (lastMouse.y + 14) + 'px';
    return;
  }
  updateGateProximity();
  // tooltip: 持零件或对准澆口時顯示（打磨完成 toast 顯示短期內不覆蓋）
  if (heldPart && performance.now() >= tipHoldUntil) {
    ownTooltip = true;
    tooltipEl.style.display = 'block';
    tooltipEl.textContent = heldPart.id + '・' + heldPart.name + (ghostTargetCount === 0
      ? '（尚無可組接口—組裝順序自由：先組其他零件，或暫放底座）'
      : '（绿色幽霊＝可裝位置・右键旋转・左键点击放置／吸附）');
    tooltipEl.style.left = (lastMouse.x + 18) + 'px';
    tooltipEl.style.top = (lastMouse.y + 14) + 'px';
  } else if (nearGatePart) {
    const q = cutQualityFor(nearGatePart);
    ownTooltip = true;
    tooltipEl.style.display = 'block';
    tooltipEl.textContent = nearGatePart.id + '・' + nearGatePart.name + ' 澆口（' + (q === 'perfect' ? '完美角度！' : q === 'normal' ? '普通' : '偏掉—会缺角！') + '）';
    tooltipEl.style.left = (lastMouse.x + 18) + 'px';
    tooltipEl.style.top = (lastMouse.y + 14) + 'px';
  } else if (ownTooltip) {
    tooltipEl.style.display = 'none';
    ownTooltip = false;
  }
}

function onPointerDown(e) {
  ensureAudio();
  if (manualOpen) return;
  if (e.target && e.target.closest && e.target.closest('.dtl-ui')) return;  // 第四轮：工具列点击不穿透
  updatePointer(e);
  lastRubX = -999; lastRubY = -999;
  lastPaintX = -999; lastPaintY = -999;
  if (e.button === 2) {
    // M2第四轮：右鍵統一語意——手持工具(剪)＝歸位；其餘（含五個細節工具工作中）＝旋轉零件。
    // 打磨/上漆/噴霧/擦拭一律由空白鍵門閂：按住空白＋移動才工作
    if (heldTool) { returnToolHome(); return; }
    rmbDown = true;
    rotating = true;
    rotLastX = e.clientX; rotLastY = e.clientY;
    rotatingPart = heldPart || nearestLoosePart(70);
    if (rotatingPart) partRotatedEver = true;
    return;
  }
  if (e.button !== 0) return;

  // 第四轮修正：黏性搬运——手持零件时，左键点击＝先放下（点工具列已被上方 guard 挡下，
  // 所以拿起后可以自由点[銼刀][完成]；放下后同一击不再触发其他拾取）
  if (heldPart && mode === 'partCarry') { trySnapOrDrop(); return; }

  const hit = pickAt(e.clientX, e.clientY);

  // 持剪 → 剪切（M1 修正：盒蓋未掀開時不得剪切；判定用刀鋒瞄準點）
  if (heldTool) {
    let target = null;
    if (hit && hit.kind === 'gate') target = partStates[hit.gateId];
    else if (hit && hit.kind === 'part' && hit.ps && hit.ps.state === 'onBoard' && hit.ps.board === activeBoard) target = hit.ps;
    else if (nearGatePart) target = nearGatePart;
    if (target && target.state === 'onBoard') {
      if (lidPivot.rotation.x > -0.5) { showTooltip('盒蓋還沒掀開—先掀開盒蓋才能剪零件'); return; }
      cutPart(target.id, cutQualityFor(target));
      updateGateProximity();
      return;
    }
  }

  if (!hit) {
    if (heldTool) returnToolHome();
    if (detail.bar && detail.inPlace) closeDetailInPlace();
    return;
  }

  switch (hit.kind) {
    case 'lid': startLidDrag(e); break;
    case 'tray':
      // M1 修正：盒蓋未掀開時不允許拖出托盘（防止托盘穿透盒蓋）
      if (lidPivot.rotation.x > -0.5) { showTooltip('盒蓋還沒掀開—先掀開盒蓋再拿托盘'); break; }
      startTrayDrag(e);
      break;
    case 'tool': pickUpTool(); break;
    case 'book': openManual(); break;
    case 'base': showTooltip('組裝底座：根零件可以先裝在这里'); break;
    case 'part': {
      const ps = hit.ps;
      if (!ps) break;
      if (heldPart === ps) break;   // 第四轮：已手持此件時不重複觸發（避免重開工具列）
      if (ps.state === 'assembled') {
        // M2第五轮：已組裝零件——精細模式中原地点擊＝換目標原地塗裝；否则 pendingPick（短點開塗裝／拖曳拆下）
        if (detail.bar && detail.inPlace) { openInPlacePaint(ps); return; }
        if (!heldPart && !heldTool && mode === 'idle') { pendingPick = { ps: ps, x: e.clientX, y: e.clientY }; return; }
        detachPart(ps); startCarry(ps);
      }
      else if (ps.state === 'cut') { startCarry(ps); }
      else if (ps.state === 'onBoard') {
        showTooltip(ps.board === activeBoard ? '用模型剪剪下澆口才能拿' : '換到這片流道板再剪');
      }
      break;
    }
  }
}

function nearestLoosePart(px) {
  let best = null, bestD = px;
  for (let i = 0; i < allParts.length; i++) {
    const ps = allParts[i];
    if (ps.state !== 'cut') continue;
    const wp = new THREE.Vector3();
    ps.mesh.getWorldPosition(wp);
    const sp = worldToScreen(wp);
    const d = Math.hypot(sp.x - lastMouse.x, sp.y - lastMouse.y);
    if (d < bestD) { bestD = d; best = ps; }
  }
  return best;
}

function onPointerUp(e) {
  if (e.target && e.target.closest && e.target.closest('.dtl-ui')) return;  // 第四轮
  if (e.button === 2) {
    if (spraying) stopSpray();   // M2：右鍵放開＝停止噴霧
    rotating = false; rotatingPart = null; return;
  }
  if (manualOpen) return;
  if (mode === 'lidDrag') { mode = 'idle'; setCursor('palm'); updateChecklist(); }
  else if (mode === 'trayDrag') { endTrayDrag(); updateChecklist(); }
  // 第四轮修正：partCarry 改为黏性——放开左键不再掉下零件，改为下一次左键点击时放置
}

document.getElementById('ovClose').addEventListener('click', function () { overlayEl.style.display = 'none'; });
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('wheel', function (e) {
  if (camExitAnim) return;   // 第四轮：相机回位动画中锁定缩放
  camDist = clamp(camDist + e.deltaY * 0.004, 5, 16);
  placeCamera();
}, { passive: true });
window.addEventListener('keydown', function (e) {
  // M2第四轮：空白鍵＝五工具門閂（按住才工作；噴筆按住＝持續噴）
  if (e.code === 'Space') {
    if (detail.bar && !manualOpen) {
      spaceHeld = true;
      if (detail.working && detail.tool === 'air' && heldPart && !spraying) { spraying = true; sprayTickT = 0; startHiss(); }
      e.preventDefault();
    }
    return;
  }
  if (e.key === 'Escape') {
    if (manualOpen) closeManual();
    else if (detail.bar) { if (detail.inPlace) closeDetailInPlace(); else closeDetailSoft(); }   // Esc 收精細模式
    else if (heldTool) returnToolHome();
  }
  // 第四轮修正b：精細模式鍵盤選工具 1＝銼刀（粗快醜）／2＝砂紙（細慢美觀）
  // M2：3＝筆塗 4＝噴筆 5＝遮蔽 6＝布巾
  else if (detail.bar && heldPart && !manualOpen) {
    if (e.key === '1') startWork('file');
    else if (e.key === '2') startWork('paper');
    else if (e.key === '3') startWork('brush');
    else if (e.key === '4') startWork('air');
    else if (e.key === '5') startWork('tape');
    else if (e.key === '6') startWork('rag');
  }
});
window.addEventListener('mouseup', function (e) {
  if (e.button === 2) { rmbDown = false; return; }
  if (e.button === 0 && pendingPick) {
    const pp = pendingPick; pendingPick = null;
    if (mode === 'idle' && !heldPart && !heldTool) openInPlacePaint(pp.ps);
    else { detachPart(pp.ps); startCarry(pp.ps); }
  }
});
window.addEventListener('keyup', function (e) { if (e.code !== 'Space') return; spaceHeld = false; if (spraying) stopSpray(); });
window.addEventListener('blur', function () { rmbDown = false; spaceHeld = false; if (spraying) stopSpray(); });
window.addEventListener('resize', function () {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- animate ----------
const clock = new THREE.Clock();
let timeAcc = 0, frameCount = 0, fpsTimer = 0, lastFps = 0;

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  timeAcc += dt;

  stepTweens(dt);
  updateFalling(dt);

  // tray settle（M0 fix：放開後自動沉降，不懸浮）
  if (mode !== 'trayDrag' && !trayBusy) {
    const tw = new THREE.Vector3();
    trayGroup.getWorldPosition(tw);
    const ty = trayTargetY(tw.x, tw.z);
    trayGroup.position.y += (ty - trayGroup.position.y) * 0.15;
  }

  syncMarkers();
  for (let i = 0; i < allParts.length; i++) {
    const ps = allParts[i];
    if (ps.marker.visible) ps.marker.scale.setScalar(1 + 0.18 * Math.sin(timeAcc * 5));
  }

  if (heldTool) {
    const p = rayOnPlane(toolPlane);
    if (p) {
      toolGroup.position.lerp(new THREE.Vector3(p.x, 0.55, p.z), 0.4);
      toolGroup.rotation.z = 0.9 + 0.18 * Math.sin(timeAcc * 8); // 基礎角度：刀鋒朝左斜上方
    }
  }

  for (let i = 0; i < ghosts.length; i++) {
    ghosts[i].mesh.material.opacity = 0.22 + 0.14 * Math.sin(timeAcc * 6);
  }

  if (heldPart && carryLabel) {
    // 修正c：名牌偏移隨放大比例同步抬高＋放大時加額外加距——不再壓住零件
    const yScale = heldPart.mesh.scale.x / 0.7;
    carryLabel.position.set(heldPart.mesh.position.x,
      heldPart.mesh.position.y + carryLabelYOff * yScale + 0.16 + Math.max(0, yScale - 1) * 0.35,
      heldPart.mesh.position.z);
  }

  // 第四轮：精細打磨模式視覺——手持放大/縮小、工具列跟隨、銼刀跟隨、相機聚焦
  if (heldPart && !detail.inPlace) {   // M2第五轮：原地塗裝不放大零件（掛在組裝層級，放大会爆开）
    const ts = detail.bar ? 0.7 * 1.9 : 0.7;
    const cs = heldPart.mesh.scale.x;
    if (Math.abs(cs - ts) > 0.002) heldPart.mesh.scale.setScalar(cs + (ts - cs) * Math.min(1, dt * 7));
  }
  if (detail.bar && heldPart) {
    // 工具列固定於畫面上方中央（CSS），此處只更新狀態文字
    const nb = heldPart.burrs.length, nt = (heldPart.tips || []).length;
    const toolTxt = TOOL_HINTS[detail.tool] ? ({ file: '銼刀：␣按住＋移動磨', paper: '砂紙：␣按住＋移動磨', brush: '筆塗：␣按住＋移動上漆', air: '噴筆：␣按住噴霧', rag: '布巾：␣按住拖過擦除' })[detail.tool] : '';
    dtlStatusEl.textContent = detail.working
      ? (detail.flipped ? '⚠ 無齒面—右鍵翻面' : toolTxt + '　毛邊 ' + nb + '・尖角 ' + nt + (heldPart.overFlagged ? '・⚠已刮傷' : ''))
        + (heldPart.masked ? '・已遮蔽🛡' : '')
      : '按 1＝銼刀 2＝砂紙 3＝筆塗 4＝噴筆 5＝遮蔽 6＝布巾';
  }
  // M2：噴筆噴霧——錐體跟瞄＋定時落漆（零件漆層/桌面污漬）
  if (spraying && !rmbDown && detail.working && detail.tool === 'air' && heldPart) {
    updateAirCone();
    sprayTickT += 1 / 60;
    if (sprayTickT >= 0.045) { sprayTickT = 0; doSprayTick(); }
  }
  if (detail.working && fileGroup && heldPart) {
    // 第四轮修正：打磨时零件定住（左手拿住）、游標控制工具自由移动（右手磨）
    // 工作面朝左上；摩擦时沿刃轴往复＝真实锉磨动作；相机不追逐零件
    const p = rayOnPlane(carryPlane);
    fileKick = Math.max(0, fileKick - dt * 3.5);
    if (p) {
      const stroke = Math.sin(timeAcc * 28) * 0.09 * fileKick;
      const tx = p.x + 0.18 - 0.707 * stroke;
      const tz = p.z + 0.18 - 0.707 * stroke;
      const wy = new THREE.Vector3(); heldPart.mesh.getWorldPosition(wy);   // M2第五轮：世界 y（原地塗裝時 local y 是接口偏移）
      fileGroup.position.lerp(new THREE.Vector3(tx, wy.y + 0.06, tz), 0.5);
    }
    fileGroup.rotation.set(-0.12, 2.36, 0.10);
    const inner = fileGroup.userData.inner;
    if (inner) inner.rotation.x += ((detail.flipped ? Math.PI : 0) - inner.rotation.x) * Math.min(1, dt * 10);
  }

  if (highlightIds.length) {
    const t = timeAcc * 6;
    for (let i = 0; i < highlightIds.length; i++) {
      const ps = partStates[highlightIds[i]];
      // 說明書 highlights work on both on-board and cut (loose) parts
      if (ps && ps !== heldPart && (ps.state === 'cut' || (ps.state === 'onBoard' && ps.board === activeBoard))) {
        ps.mesh.scale.setScalar(0.7 * (1 + 0.08 * Math.sin(t)));
      }
    }
  }

  frameCount++; fpsTimer += dt;
  if (fpsTimer >= 1) { lastFps = frameCount; frameCount = 0; fpsTimer = 0; }

  renderer.render(scene, camera);
}

// ---------- 托盘取出动画（dbg/快速取用）----------
function takeTrayAnim() {
  if (trayBusy) return;
  trayBusy = true;
  const sx = trayGroup.position.x, sy = trayGroup.position.y, sz = trayGroup.position.z;
  const ex = 2.9, ez = 3.35;
  tween(0.3, function (k) { trayGroup.position.y = sy + 1.15 * k; }, function () {
    tween(0.45, function (k) {
      trayGroup.position.x = sx + (ex - sx) * k;
      trayGroup.position.z = sz + (ez - sz) * k;
    }, function () {
      tween(0.25, function (k) { trayGroup.position.y = 1.15 * (1 - k); }, function () {
        trayBusy = false;
        sndThud(0.2);
        updateChecklist();
      });
    });
  });
}

// ---------- dbg API ----------
function trayWorldPos() {
  const v = new THREE.Vector3();
  trayGroup.getWorldPosition(v);
  return [ +v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2) ];
}
window.dbg = {
  state: function () {
    return {
      mode: mode, heldTool: heldTool,
      heldPart: heldPart ? heldPart.id : null,
      cutsDone: cutsDone, assembledCount: assembledCount, nonHAsm: reqAsm(),
      activeBoard: activeBoard, boards: boards.length, totalParts: allParts.length,
      lidAngle: +lidPivot.rotation.x.toFixed(2),
      trayWorld: trayWorldPos(),
      ghosts: ghosts.length,
      partRotatedEver: partRotatedEver,
      sandEverUsed: sandEverUsed,
      paintedCount: reqPaint(),
      paintColor: paintColor,
      spraying: spraying,
      spaceHeld: spaceHeld, rmbDown: rmbDown,
      fps: lastFps,
      errors: window.__errors,
      parts: allParts.map(function (p) {
        return { id: p.id, state: p.state, y: +p.mesh.position.y.toFixed(2), burrs: p.burrs.length, tips: (p.tips || []).length, scratch: p.scratchCount || 0, chip: !!p.hasChip, painted: !!p.paintDone, masked: !!p.masked };
      }),
    };
  },
  detail: function () {
    return { bar: detail.bar, working: detail.working, tool: detail.tool, flipped: detail.flipped, camDist: +camDist.toFixed(2), part: detail.part ? detail.part.id : null };
  },
  paintPixels: function (id) {
    const ps = partStates[id];
    if (!ps || !ps.paint) return null;
    let nz = 0;
    for (let i = 0; i < 6; i++) {
      const d = ps.paint.ctxs[i].getImageData(0, 0, 128, 128).data;
      for (let k = 0; k < d.length; k += 4) if (d[k] < 250 || d[k + 1] < 250 || d[k + 2] < 250) nz++;
    }
    return { nonzero: nz, color: paintColor, space: spaceHeld, masked: !!ps.masked };
  },
  grabPart: function (id) {
    const ps = partStates[id];
    if (ps && (ps.state === 'cut' || ps.state === 'assembled')) {
      if (ps.state === 'assembled') detachPart(ps);
      startCarry(ps);
      return true;
    }
    return false;
  },
  openLid: function () {
    tween(0.6, function (k) { lidPivot.rotation.x = -1.95 * k; });
  },
  takeTray: function () { takeTrayAnim(); },
  grabTool: function () { heldTool = true; toolEverHeld = true; mode = 'toolCarry'; refreshHUD(); },
  switchBoard: function (i) { switchBoard(i); },
  cut: function (id) { cutPart(id, 'perfect'); },
  cutAll: function () { allParts.forEach(function (p) { if (p.state === 'onBoard') cutPart(p.id, 'perfect'); }); },
  cutMiss: function (id) { cutPart(id, 'miss'); },
  autoAssemble: function () { autoAssemble(); },
  screenOf: function (name) {
    let v = null;
    if (name === 'lid') { v = new THREE.Vector3(); lid.getWorldPosition(v); }
    else if (name === 'tray') { v = new THREE.Vector3(); trayBase.getWorldPosition(v); }
    else if (name === 'tool') { v = new THREE.Vector3(); toolGroup.getWorldPosition(v); }
    else if (name === 'book') { v = new THREE.Vector3(); bookGroup.getWorldPosition(v); }
    else if (name === 'base') { v = new THREE.Vector3(); baseGroup.getWorldPosition(v); }
    else if (partStates[name]) { v = new THREE.Vector3(); partStates[name].mesh.getWorldPosition(v); }
    return v ? worldToScreen(v) : null;
  },
  errors: function () { return window.__errors; },
  // M2 測試輔助
  paintFill: function (id, hex) {
    const ps = partStates[id];
    if (!ps) return false;
    initPaint(ps);
    if (!ps.paint) return false;
    ps.paint.ctxs.forEach(function (ctx, i) {
      ctx.save(); ctx.globalAlpha = 0.9; ctx.fillStyle = hex || '#c62828';
      ctx.fillRect(0, 0, 128, 128); ctx.restore();
      ps.paint.texs[i].needsUpdate = true;
    });
    if (!ps.paintDone) { ps.paintDone = true; onPartPainted(ps); }
    return true;
  },
  stain: function (x, z, hex) { stainAtWorld(x, z, hex || '#c62828', 18, 0.6, false); return true; },
  clearStain: function () { if (stainCtx) { stainCtx.clearRect(0, 0, STAIN_W, STAIN_H); stainTex.needsUpdate = true; } return true; },
};

// ---------- init ----------
buildManual();
refreshHUD();
updateChecklist();
setCursor('palm');
animate();
console.log('M2 booted: ' + allParts.length + ' parts, ' + boards.length + ' boards, ' + ASSEMBLY_LINKS.length + ' links');