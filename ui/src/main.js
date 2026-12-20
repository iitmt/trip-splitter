import * as THREE from "three";
import { CSS3DRenderer, CSS3DObject } from "three/addons/renderers/CSS3DRenderer.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const clockText = d => d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

const stage = $("stage");
const gl = new THREE.WebGLRenderer({ antialias: true, alpha: true });
gl.setPixelRatio(Math.min(devicePixelRatio, 2));
gl.toneMapping = THREE.NeutralToneMapping;
gl.shadowMap.enabled = true;
gl.shadowMap.type = THREE.PCFShadowMap;
const css = new CSS3DRenderer();
css.domElement.style.pointerEvents = "none";
stage.append(gl.domElement, css.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
scene.environment = new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.62;
const key = new THREE.DirectionalLight(0xffffff, 1.9);
key.position.set(5, 9, 9);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -8, right: 8, top: 9, bottom: -7, near: 1, far: 30 });
key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03; key.shadow.radius = 5;
scene.add(key);

const device = new THREE.Group();
scene.add(device);

const plastic = (color, roughness, extra) =>
  new THREE.MeshPhysicalMaterial({ color, roughness, clearcoat: 0.35, clearcoatRoughness: 0.35, ...extra });
const white = plastic(0xf4f5f5, 0.42);
const green = plastic(0x0c9a5f, 0.4);
const dark = plastic(0x34373b, 0.62, { clearcoat: 0.1 });
const black = plastic(0x0a0b0c, 0.5);
const seam = plastic(0x8f9697, 0.5);

const W = 3.0, TOP = 3.2, BOTTOM = -3.45;

function mesh(geo, mat, parent = device) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
function roundRect(w, h, rTop, rBottom = rTop) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + rBottom, -y); s.lineTo(x - rBottom, -y); s.absarc(x - rBottom, -y + rBottom, rBottom, -Math.PI / 2, 0);
  s.lineTo(x, y - rTop); s.absarc(x - rTop, y - rTop, rTop, 0, Math.PI / 2);
  s.lineTo(-x + rTop, y); s.absarc(-x + rTop, y - rTop, rTop, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + rBottom); s.absarc(-x + rBottom, -y + rBottom, rBottom, Math.PI, Math.PI * 1.5);
  return s;
}
function sideSolid(shape, width, bevel, mat) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelSize: bevel, bevelThickness: bevel,
    bevelOffset: -bevel, bevelSegments: 8, curveSegments: 64 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  g.rotateY(Math.PI / 2);
  return mesh(g, mat);
}
function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = gl.capabilities.getMaxAnisotropy();
  return t;
}
function decal(w, h, texture) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: texture, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 }));
  device.add(m);
  return m;
}

{
  const h = TOP - BOTTOM, b = 0.1;
  const layer = (depth, front, inset, mat) => {
    const g = new THREE.ExtrudeGeometry(roundRect(W - inset * 2, h - inset * 2, 0.16, 0.42),
      { depth: depth - b * 2, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 8, curveSegments: 24 });
    g.translate(0, (TOP + BOTTOM) / 2, front - depth + b);
    mesh(g, mat);
  };
  layer(0.32, 0, 0, white);
  layer(0.5, -0.1, 0.035, seam);
  layer(0.38, -0.35, 0, white);
}

const C = { d: 1.12, y: 2.52 }, R = 1.06;
const polar = (r, deg) => [C.d + r * Math.cos(deg * Math.PI / 180), C.y + r * Math.sin(deg * Math.PI / 180)];
{
  const r = R - 0.04, s = new THREE.Shape();
  s.moveTo(0.3, 3.2);
  s.lineTo(...polar(r, 90));
  s.absarc(C.d, C.y, r, Math.PI / 2, -Math.PI * 0.62, true);
  s.quadraticCurveTo(0.62, 1.35, 0.62, 0.7);
  s.lineTo(0.3, 0.7);
  sideSolid(s, W - 0.03, 0.07, white);
}
const lidTop = new THREE.QuadraticBezierCurve(new THREE.Vector2(0.06, 3.46), new THREE.Vector2(0.55, C.y + R),
  new THREE.Vector2(C.d, C.y + R));
{
  const s = new THREE.Shape(), end = -8, r = R - 0.24;
  s.moveTo(0, 3.215); s.lineTo(0, 3.4);
  s.quadraticCurveTo(0, 3.455, 0.06, 3.46);
  s.quadraticCurveTo(0.55, C.y + R, C.d, C.y + R);
  s.absarc(C.d, C.y, R, Math.PI / 2, end * Math.PI / 180, true);
  s.lineTo(...polar(r, end));
  s.absarc(C.d, C.y, r, end * Math.PI / 180, Math.PI / 2, false);
  s.quadraticCurveTo(0.7, C.y + r, 0.5, 3.215);
  sideSolid(s, W + 0.02, 0.07, green);
}
const lidAt = t => {
  const p = lidTop.getPoint(t), a = lidTop.getTangent(t);
  return { y: p.y, z: -p.x, slope: Math.atan2(a.y, a.x) };
};

const slit = lidAt(0.22);
{
  const m = mesh(new THREE.BoxGeometry(2.4, 0.05, 0.13), black);
  m.position.set(0, slit.y - 0.005, slit.z); m.rotation.x = slit.slope;
}
{
  const p = lidAt(0.72);
  const m = decal(2.4, 0.42, canvasTexture(1200, 210, (g, w, h) => {
    g.strokeStyle = g.fillStyle = "rgba(255,255,255,.9)"; g.lineWidth = 13; g.lineCap = "round";
    for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(40 + i * 8, h / 2, 26 + i * 24, -0.75, 0.75); g.stroke(); }
    g.font = "700 74px Plex"; g.textAlign = "right"; g.textBaseline = "middle"; g.letterSpacing = "8px";
    g.fillText("TRIP PAY", w - 20, h / 2);
  }));
  m.position.set(0, p.y + 0.008, p.z); m.rotation.x = -Math.PI / 2 + p.slope;
}
for (const side of [1, -1]) {
  const m = decal(1.3, 1.3, canvasTexture(512, 512, (g, w) => {
    g.translate(w / 2, w / 2); g.rotate(side * -1.25);
    g.strokeStyle = "#0c9a5f"; g.lineCap = "round"; g.lineWidth = 17;
    g.beginPath(); g.arc(0, -78, 62, Math.PI * 0.85, Math.PI * 1.95); g.stroke();
    g.lineWidth = 13; g.beginPath(); g.arc(0, -78, 34, -0.15, Math.PI * 0.95); g.stroke();
    g.fillStyle = "#3b4043"; g.font = "500 92px Plex"; g.textAlign = "center"; g.fillText("trip pay", 0, 92);
  }));
  m.position.set(side * (W / 2 - 0.008), C.y - 0.06, -C.d - 0.02); m.rotation.y = side * Math.PI / 2;
}

{
  const s = new THREE.Shape();
  s.moveTo(0.4, 0.85);
  s.quadraticCurveTo(0.42, 1.05, 0.62, 1.16);
  s.lineTo(1.3, 1.56);
  s.quadraticCurveTo(1.5, 1.62, 1.48, 1.36);
  s.quadraticCurveTo(1.34, 0.2, 1.3, -1.35);
  s.quadraticCurveTo(1.28, -1.66, 1.06, -1.84);
  s.lineTo(0.62, -2.16);
  s.quadraticCurveTo(0.4, -2.28, 0.4, -2.0);
  sideSolid(s, W + 0.14, 0.09, dark);
  for (const side of [1, -1]) {
    const line = mesh(new THREE.CapsuleGeometry(0.022, 1.5, 4, 12), black);
    line.position.set(side * (W / 2 + 0.068), -0.35, -0.72); line.scale.x = 0.4;
  }
}

const GW = 2.76, GH = 6.18, GY = 0.07, SW = 2.5, SY = 0.13;
{
  const g = new THREE.ShapeGeometry(roundRect(GW, GH, 0.1, 0.2), 24);
  const uv = g.attributes.uv, pos = g.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / GW + 0.5, pos.getY(i) / GH + 0.5);
  const px = 400, tex = canvasTexture(GW * px, GH * px, (c, w, h) => {
    c.fillStyle = "#08090a"; c.fillRect(0, 0, w, h);
    const cam = (x, r) => {
      const f = c.createRadialGradient(x - r / 3, 128 - r / 3, 1, x, 128, r);
      f.addColorStop(0, "#7d93c4"); f.addColorStop(0.45, "#1d2638"); f.addColorStop(1, "#030405");
      c.fillStyle = f; c.beginPath(); c.arc(x, 128, r, 0, 7); c.fill();
      c.strokeStyle = "#2b2f33"; c.lineWidth = 4; c.stroke();
    };
    cam(120, 22); cam(w - 250, 15);
    c.fillStyle = "#33373b"; c.beginPath(); c.roundRect(w / 2 - 120, 117, 240, 22, 11); c.fill();
    c.fillStyle = "#0f1113"; for (let x = w / 2 - 104; x < w / 2 + 108; x += 13) c.fillRect(x, 122, 5, 12);
    c.strokeStyle = "#a9afb2"; c.lineWidth = 6; c.lineCap = c.lineJoin = "round";
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(w - 150, 128, 12 + i * 13, -0.8, 0.8); c.stroke(); }
    const y = h - 138, x1 = w * 0.2, x2 = w / 2, x3 = w * 0.8;
    c.beginPath(); c.roundRect(x1 - 30, y - 22, 60, 44, 6);
    for (const k of [-8, 8]) { c.moveTo(x1 - 16, y + k); c.lineTo(x1 + 16, y + k); }
    c.stroke();
    c.beginPath(); c.moveTo(x2 - 34, y); c.lineTo(x2, y - 30); c.lineTo(x2 + 34, y);
    c.moveTo(x2 - 23, y - 6); c.lineTo(x2 - 23, y + 27); c.lineTo(x2 + 23, y + 27); c.lineTo(x2 + 23, y - 6); c.stroke();
    c.beginPath(); c.moveTo(x3 - 12, y - 28); c.lineTo(x3 - 30, y - 10); c.lineTo(x3 - 12, y + 8);
    c.moveTo(x3 - 30, y - 10); c.lineTo(x3 + 14, y - 10); c.arc(x3 + 14, y + 8, 18, -Math.PI / 2, Math.PI / 2);
    c.lineTo(x3 - 10, y + 26); c.stroke();
  });
  const m = mesh(g, new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.55 }));
  m.position.set(0, GY, 0.012); m.castShadow = false;
  const logo = decal(0.3, 0.15, canvasTexture(256, 128, c => {
    const tri = (color, ...p) => {
      c.fillStyle = color; c.beginPath();
      for (let i = 0; i < 6; i += 2) c.lineTo(p[i], p[i + 1]);
      c.fill();
    };
    tri("#1d8fd0", 60, 100, 128, 24, 128, 100); tri("#0c9a5f", 196, 100, 128, 24, 128, 100);
  }));
  logo.position.set(0, BOTTOM + 0.22, 0.006);
}

const screenEl = $("screen");
const screen3d = new CSS3DObject(screenEl);
screen3d.scale.setScalar(SW / 520);
screen3d.position.set(0, SY, 0.02);
device.add(screen3d);
screenEl.style.pointerEvents = "auto";

const floor = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 4.2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false,
  map: canvasTexture(256, 256, g => {
    const f = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    f.addColorStop(0, "rgba(20,30,28,.5)"); f.addColorStop(0.35, "rgba(20,30,28,.26)"); f.addColorStop(1, "rgba(20,30,28,0)");
    g.fillStyle = f; g.fillRect(0, 0, 256, 256);
  }) }));
floor.rotation.x = -Math.PI / 2; floor.position.set(-0.5, -4.05, -0.6);
scene.add(floor);

const PW = 2.16, SEG = 80, PX = 720;
const COLORS = { Cheap: "#2e7d32", Normal: "#d35400", Expensive: "#c62828" };
const ARABIC = { Cheap: "طلعة رخيصة", Normal: "طلعة عادية", Expensive: "طلعة غالية" };
let paper = null;

function receiptTexture(data) {
  const rowH = 62, H = 640 + data.names.length * rowH, L = 56, Rr = PX - 56, date = new Date();
  return { H, map: canvasTexture(PX, H, g => {
    g.fillStyle = "#fffefb"; g.beginPath(); g.moveTo(0, H); g.lineTo(0, 30);
    for (let x = 0; x < PX; x += 40) { g.lineTo(x + 20, 0); g.lineTo(x + 40, 30); }
    g.lineTo(PX, H); g.fill();
    const text = (s, x, y, font, align, color = "#2b2b2b", dir = "rtl") => {
      g.font = font + " Plex"; g.textAlign = align; g.direction = dir; g.fillStyle = color; g.fillText(s, x, y);
    };
    const line = (y, dash, x1 = L, x2 = Rr, color = "#8d8d8d") => {
      g.strokeStyle = color; g.lineWidth = 3; g.setLineDash(dash); g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
    };
    const money = (v, y, font) => {
      text("ر.س", L, y, font, "left");
      const x = L + g.measureText("ر.س").width + 10;
      text(v.toFixed(2), x, y, font, "left", "#2b2b2b", "ltr");
      return x + g.measureText(v.toFixed(2)).width;
    };
    text("قسّام الطلعة", PX / 2, 106, "700 50px", "center");
    text("فاتورة رقم " + String(data.number).padStart(4, "0"), PX / 2, 160, "500 33px", "center", "#444");
    text(date.toLocaleDateString("en-GB") + " - " + clockText(date), PX / 2, 206, "500 33px", "center", "#444", "ltr");
    line(240, [12, 9]);
    let y = 298;
    for (const n of data.names) {
      const left = money(data.share, y, "500 36px");
      text(n, Rr, y, "500 36px", "right");
      line(y - 4, [3, 8], left + 14, Rr - g.measureText(n).width - 14, "#b5b5b5");
      y += rowH;
    }
    line(y - 22, [12, 9]);
    money(data.total, y + 44, "700 44px"); text("الإجمالي", Rr, y + 44, "700 44px", "right");
    text(data.names.length + " أشخاص", Rr, y + 98, "500 32px", "right", "#444");
    text("على كل واحد " + data.share.toFixed(2), L, y + 98, "500 32px", "left", "#444");
    text("** " + ARABIC[data.label] + " **", PX / 2, y + 172, "700 40px", "center", COLORS[data.label]);
    text("شكراً لكم", PX / 2, y + 226, "500 33px", "center", "#444");
  }) };
}
function shapePaper() {
  const { mesh: m, length, out } = paper, vis = Math.max(out * length, 0.001);
  const p = m.geometry.attributes.position, uv = m.geometry.attributes.uv, ds = vis / SEG;
  let y = 0, z = 0;
  for (let i = 0; i <= SEG; i++) {
    const s = i * ds, a = 0.03 + 0.2 * (1 - Math.exp(-s * 0.5));
    for (let k = 0; k < 2; k++) {
      p.setXYZ(i * 2 + k, (k - 0.5) * PW, y, z);
      uv.setXY(i * 2 + k, k, 1 - (vis - s) / length);
    }
    y += Math.cos(a) * ds; z -= Math.sin(a) * ds;
  }
  p.needsUpdate = uv.needsUpdate = true;
  m.geometry.computeVertexNormals();
}
function clearPaper() {
  if (!paper) return;
  device.remove(paper.mesh);
  paper.mesh.geometry.dispose(); paper.mesh.material.map.dispose(); paper.mesh.material.dispose();
  paper = null;
}
function makePaper(data) {
  clearPaper();
  const { H, map } = receiptTexture(data);
  const geo = new THREE.BufferGeometry(), idx = [];
  geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((SEG + 1) * 4), 2));
  for (let i = 0; i < SEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  geo.setIndex(idx);
  const mat = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.9, transparent: true, alphaTest: 0.1, forceSinglePass: true });
  mat.onBeforeCompile = sh => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>",
      "#include <map_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = vec3(0.9);");
  };
  const m = mesh(geo, mat);
  m.frustumCulled = false;
  m.position.set(0, slit.y + 0.01, slit.z);
  paper = { mesh: m, length: PW * H / PX, out: 0 };
  shapePaper();
}

const HOME = { x: 0.27, y: -0.5, z: -0.12 };
const rot = { x: HOME.x, y: HOME.y }, now = { x: 0.5, y: -2.2, z: 0, dist: 30, cy: 0 }, hover = { x: 0, y: 0 };
let drag = null, goalTop = 3.75, dirty = true;

const canvas = gl.domElement;
canvas.addEventListener("pointerdown", e => {
  drag = { x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); canvas.classList.add("drag");
});
canvas.addEventListener("pointermove", e => {
  if (!drag) return;
  rot.y += (e.clientX - drag.x) * 0.008;
  rot.x = THREE.MathUtils.clamp(rot.x + (e.clientY - drag.y) * 0.006, -0.9, 1.1);
  drag = { x: e.clientX, y: e.clientY };
});
for (const ev of ["pointerup", "pointercancel"])
  canvas.addEventListener(ev, () => { drag = null; canvas.classList.remove("drag"); });
canvas.addEventListener("dblclick", () => {
  rot.x = HOME.x; rot.y = HOME.y;
  now.y = THREE.MathUtils.euclideanModulo(now.y - HOME.y + Math.PI, Math.PI * 2) - Math.PI + HOME.y;
});
addEventListener("pointermove", e => { hover.x = e.clientX / innerWidth - 0.5; hover.y = e.clientY / innerHeight - 0.5; });
document.documentElement.addEventListener("pointerleave", () => { hover.x = hover.y = 0; });

function resize() {
  gl.setSize(innerWidth, innerHeight); css.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); dirty = true;
}
addEventListener("resize", resize); resize();

const toScreen = new THREE.Vector3(), normal = new THREE.Vector3(), quat = new THREE.Quaternion();
let last = performance.now();
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(Math.max(t - last, 0) / 1000, 0.05); last = t;
  const low = -4.3, half = (goalTop - low) / 2 + 0.3, f = Math.tan(camera.fov * Math.PI / 360);
  const goal = { x: rot.x + hover.y * 0.07, y: rot.y + hover.x * 0.12, z: HOME.z, cy: (goalTop + low) / 2,
    dist: Math.max(half / f, 2.6 / (f * camera.aspect)) + 0.8 };
  let moving = false;
  for (const k in goal) {
    const d = goal[k] - now[k];
    if (Math.abs(d) > 0.0004) { now[k] += d * (1 - Math.exp(-dt * (k === "dist" || k === "cy" ? 3.5 : 5))); moving = true; }
  }
  if (!moving && !dirty) return;
  dirty = false;
  device.rotation.set(now.x, now.y, now.z, "ZXY");
  camera.position.set(0.25, now.cy, now.dist); camera.lookAt(0.25, now.cy, 0);
  device.updateMatrixWorld();
  screen3d.getWorldPosition(toScreen).sub(camera.position);
  normal.set(0, 0, 1).applyQuaternion(device.getWorldQuaternion(quat));
  screen3d.visible = normal.dot(toScreen) < 0;
  gl.render(scene, camera); css.render(scene, camera);
}

const names = [];
let busy = false;
const pop = (el, from, ms = 220) => el.animate([{ transform: `scale(${from})` }, { transform: "scale(1)" }], { duration: ms, easing: "ease-out" });
const flash = color => document.querySelector(".glare").animate(
  [{ boxShadow: `inset 0 0 0 8px ${color}` }, { boxShadow: "inset 0 0 0 8px transparent" }], { duration: 500 });

function drawChips() {
  $("count").textContent = names.length;
  $("chips").replaceChildren(...names.map((n, i) => {
    const chip = document.createElement("div"), x = document.createElement("button");
    chip.className = "chip"; chip.textContent = n;
    x.textContent = "×"; x.setAttribute("aria-label", "حذف " + n);
    x.onclick = () => { names.splice(i, 1); drawChips(); };
    chip.append(x);
    return chip;
  }));
}
function addName() {
  const n = $("name").value.replace(/[,،;]/g, " ").trim();
  if (n === "") return;
  names.push(n);
  $("name").value = ""; $("msg").textContent = "";
  drawChips();
  $("chips").scrollTop = 9999;
  pop($("chips").lastChild, 0.4); flash("#14a06a");
  $("name").focus({ preventScroll: true });
}
function showTotal() {
  const v = parseFloat($("total").value);
  $("show").textContent = isNaN(v) ? "0.00" : v.toFixed(2);
  $("show").parentElement.style.fontSize = v >= 1e6 ? "54px" : "";
}
$("total").addEventListener("input", () => {
  const el = $("total");
  el.value = el.value.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/٫/g, ".")
    .replace(/[^0-9.]/g, "").replace(/(\..*)\./g, "$1");
  showTotal(); pop($("show").parentElement, 1.06, 150);
});

function slide(ms) {
  return new Promise(done => {
    const start = performance.now();
    (function step() {
      const k = Math.min((performance.now() - start) / ms, 1);
      paper.out = k; shapePaper(); dirty = true;
      k < 1 ? requestAnimationFrame(step) : done();
    })();
  });
}
function fail(message) {
  $("msg").textContent = message; flash("#d32f2f");
  document.querySelector(".view").animate([0, -14, 14, -8, 8, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 350 });
}
async function printReceipt() {
  if (busy) return;
  busy = true;
  try {
    if ($("name").value.trim()) addName();
    const data = await window.pywebview.api.calculate(names.join(","), $("total").value);
    if (!data.ok) return fail(data.message);
    $("msg").textContent = "";
    document.activeElement.blur();
    const ov = $("overlay");
    ov.style.display = "flex"; $("spinner").style.display = "block"; $("check").style.display = "none";
    $("ovtext").textContent = "جاري المعالجة...";
    ov.animate([{ opacity: 0 }, { opacity: 1 }], 200);
    makePaper(data);
    goalTop = slit.y + paper.length * 0.98;
    await wait(1200);
    $("spinner").style.display = "none"; $("check").style.display = "flex"; pop($("check"), 0, 350);
    $("ovtext").textContent = "جاري الطباعة...";
    await slide(1700 + data.names.length * 60);
    $("ovtext").textContent = "تمت العملية";
    await wait(600);
    await ov.animate([{ opacity: 1 }, { opacity: 0 }], 250).finished;
    ov.style.display = "none";
    names.length = 0; drawChips(); $("total").value = ""; showTotal();
  } catch (err) {
    console.error(err); $("overlay").style.display = "none"; fail("صار خطأ، جرّب مرة ثانية.");
  } finally { busy = false; }
}
$("add").onclick = addName;
$("name").addEventListener("keydown", e => { if (e.key === "Enter" && !e.isComposing) addName(); });
$("go").onclick = printReceipt;
$("total").addEventListener("keydown", e => { if (e.key === "Enter") printReceipt(); });

const tick = () => { $("clock").textContent = clockText(new Date()); };
tick(); setInterval(tick, 5000);
requestAnimationFrame(frame);
