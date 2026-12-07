// PFO Énergies · Ferké Solar en 3D (jour / nuit, compteur de production en illustration)
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { setup, onPick, onHover, fly, stopFly, labels, banner, ready, canvasTex, speckle, std, rng, nf, $, FILM, isMobile } from "./common/common.js";

/* Chiffres publiés (pfoafrica.com : page projet Ferké Solar ; article du 18/01/2024 ; article « Ferké Solar … 52 MWc ») :
   52 MWc, 73 143 panneaux, 70 ha, près de 90 GWh/an, ligne 90 kV de 8,5 km, 39 000 t de CO2 évitées par an,
   plus de 370 000 habitants, concession et contrat d'achat d'électricité sur 25 ans (conception, financement,
   construction, exploitation, transfert), 39,5 milliards de FCFA, 14 mois de travaux, Sokhoro (Tchologo).
   Le compteur est une illustration : journée type calée sur 90 GWh/an. */
const R = rng(52);
const ANNUAL_MWH = 90000, DAY_MWH = ANNUAL_MWH / 365;           // ≈ 246,6 MWh
const SUNRISE = 6.1, SUNSET = 18.4, DAYLEN = SUNSET - SUNRISE;
// courbe en cloche sin^1.25 ; intégrale numérique pour caler le pic
const shape = h => (h <= SUNRISE || h >= SUNSET) ? 0 : Math.pow(Math.sin(Math.PI * (h - SUNRISE) / DAYLEN), 1.25);
let I = 0; for (let k = 0; k < 2400; k++) I += shape(k / 100) / 100;
const PEAK = DAY_MWH / I;                                          // MW (reste sous 52 MWc)
const powerAt = h => PEAK * shape(h);
const energyTo = h => { let e = 0; const n = Math.max(1, Math.round(h * 20)); for (let k = 0; k < n; k++) e += powerAt((k + .5) * h / n) * h / n; return e; };

/* ------------------------------------------------------------------ scène */
const S = setup({ fov: 36, near: 2, far: 9000, bg: 0xbcd3e4 });
const { scene, camera, controls, renderer, stage, canvas } = S;
renderer.toneMappingExposure = 1;
scene.fog = new THREE.Fog(0xbcd3e4, 2200, 5200);
camera.position.set(-760, 520, 820);
controls.target.set(0, 0, 0);
controls.minDistance = 60; controls.maxDistance = 2400; controls.maxPolarAngle = Math.PI * .45;
controls.autoRotate = !FILM; controls.autoRotateSpeed = .25;

// ciel dynamique
const skyU = { top: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, night: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(6000, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
  fragmentShader: `uniform vec3 top, bot, sunCol, sunDir; uniform float night; varying vec3 vP;
    float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,45.164))) * 43758.5453); }
    void main(){ float y = clamp(vP.y, 0., 1.); vec3 c = mix(bot, top, pow(y, .55));
      float s = max(dot(vP, normalize(sunDir)), 0.); c += sunCol * (pow(s, 600.) * 2. + pow(s, 12.) * .35);
      vec3 q = floor(vP * 420.); float st = step(.9965, h(q)) * night * smoothstep(.05, .3, vP.y); c += vec3(st);
      gl_FragColor = vec4(c, 1.); }`,
}));
scene.add(sky);
const hemi = new THREE.HemisphereLight(0xdbe9ff, 0x7a6a50, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1dc, 2.6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -620, right: 620, top: 620, bottom: -620, near: 100, far: 3000 });
sun.shadow.bias = -.0005; sun.shadow.normalBias = 1.2;
scene.add(sun, sun.target);
const moon = new THREE.DirectionalLight(0x8fa8d8, 0); moon.position.set(400, 900, -300); scene.add(moon);

// sol : savane et latérite
const groundT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#86884c"; g.fillRect(0, 0, w, h); speckle(g, w, h, ["#7b7f45", "#929254", "#73793f", "#8f8652", "#6f7f43"], 14000, 3); }, { repeat: [60, 60] });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), std(0xffffff, { map: groundT, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const fieldT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = "#9c9466"; g.fillRect(0, 0, w, h); speckle(g, w, h, ["#91895c", "#a69e70", "#8c8758", "#97905f"], 9000, 2); }, { repeat: [10, 8] });
const FW = 1060, FD = 680;                                         // emprise ≈ 72 ha
const field = new THREE.Mesh(new THREE.PlaneGeometry(FW, FD), std(0xffffff, { map: fieldT, roughness: 1 }));
field.rotation.x = -Math.PI / 2; field.position.y = .15; field.receiveShadow = true; scene.add(field);
const lat = std(0xa77552, { roughness: .95 });
const flat = (w, d, mat, x, z, y = .3) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; scene.add(m); return m; };
const box = (w, h, d, mat, x, y, z, p = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };

/* ------------------------------------------------------------------ champ de panneaux
   Tables de 2 × 28 modules en portrait, inclinées vers le sud, en 12 blocs (4 × 3). */
const TL = 31.5, TD = 4.6, PITCH = 9.2, TILT = THREE.MathUtils.degToRad(12);
const BX = 4, BZ = 3, TPR = 5, ROWS = 22, GAP_X = 14, GAP_Z = 16;
const blockW = TPR * TL + (TPR - 1) * 1.2, blockD = ROWS * PITCH;
const totalW = BX * blockW + (BX - 1) * GAP_X, totalD = BZ * blockD + (BZ - 1) * GAP_Z;
const X0 = -totalW / 2 + 20, Z0 = -totalD / 2 + 8;
const panelT = canvasTex(512, 128, (g, w, h) => {
  g.fillStyle = "#1a2c52"; g.fillRect(0, 0, w, h);
  const cw = w / 28, ch = h / 2;
  for (let i = 0; i < 28; i++) for (let j = 0; j < 2; j++) {
    const gr = g.createLinearGradient(0, j * ch, 0, j * ch + ch); gr.addColorStop(0, "#26407a"); gr.addColorStop(1, "#16264a");
    g.fillStyle = gr; g.fillRect(i * cw + 1, j * ch + 1, cw - 2, ch - 2);
    g.strokeStyle = "rgba(160,185,230,.25)"; g.lineWidth = .6;
    for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(i * cw + 1, j * ch + k * ch / 6); g.lineTo(i * cw + cw - 1, j * ch + k * ch / 6); g.stroke(); }
  }
}, { aniso: 8 });
const panelMat = new THREE.MeshStandardMaterial({ map: panelT, color: 0xffffff, roughness: .18, metalness: .45, envMapIntensity: 1.2 });
const tables = [];
for (let bx = 0; bx < BX; bx++) for (let bz = 0; bz < BZ; bz++) {
  const ox = X0 + bx * (blockW + GAP_X), oz = Z0 + bz * (blockD + GAP_Z);
  for (let r = 0; r < ROWS; r++) for (let t = 0; t < TPR; t++) tables.push([ox + t * (TL + 1.2) + TL / 2, oz + r * PITCH + TD / 2, bx, bz]);
}
const NT = tables.length;
const tGeo = new THREE.BoxGeometry(TL, .12, TD); tGeo.rotateX(-TILT); tGeo.translate(0, 1.55, 0);
// matériau : tranche aluminium + face texturée
const pm = new THREE.InstancedMesh(tGeo, [std(0xb8bec8, { metalness: .6, roughness: .4 }), std(0xb8bec8, { metalness: .6, roughness: .4 }), panelMat, std(0x8d939c), std(0xb8bec8), std(0xb8bec8)], NT);
const legGeo = (() => { const a = []; for (let i = 0; i < 6; i++) for (const dz of [-1.3, 1.3]) { const g = new THREE.BoxGeometry(.12, dz < 0 ? 1.9 : 1.1, .12); g.translate(-TL / 2 + 1 + i * (TL - 2) / 5, dz < 0 ? .95 : .55, -dz); a.push(g); } return mergeGeometries(a); })();
const lm = new THREE.InstancedMesh(legGeo, std(0x9aa0a8, { metalness: .5, roughness: .5 }), NT);
const d = new THREE.Object3D();
tables.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); pm.setMatrixAt(i, d.matrix); lm.setMatrixAt(i, d.matrix); });
pm.castShadow = true; pm.receiveShadow = true; lm.castShadow = true;
scene.add(pm, lm);

// pistes internes (latérite) et onduleurs
for (let bx = 1; bx < BX; bx++) flat(GAP_X - 4, totalD + 20, lat, X0 + bx * (blockW + GAP_X) - GAP_X / 2, Z0 + totalD / 2 - 8);
for (let bz = 1; bz < BZ; bz++) flat(totalW + 20, GAP_Z - 6, lat, X0 + totalW / 2 - 20, Z0 + bz * (blockD + GAP_Z) - GAP_Z / 2);
flat(FW - 20, 10, lat, 0, -FD / 2 + 14); flat(FW - 20, 10, lat, 0, FD / 2 - 14);
flat(10, FD - 20, lat, -FW / 2 + 14, 0); flat(10, FD - 20, lat, FW / 2 - 14, 0);
const accessRoad = flat(12, 1400, lat, -FW / 2 - 60, 0, .2);                // voie d'accès ouest
flat(60, 12, lat, -FW / 2 - 30, -40, .25);
const white = std(0xf1efe9, { roughness: .7 }), grey = std(0x8f969e, { roughness: .5, metalness: .4 }), green = std(0x4f8a2b);
const inverters = [];
for (let bx = 0; bx < BX; bx++) for (let bz = 0; bz < BZ; bz++) {
  const x = X0 + bx * (blockW + GAP_X) + blockW + GAP_X / 2, z = Z0 + bz * (blockD + GAP_Z) + blockD / 2;
  if (bx === BX - 1) continue;
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  box(2.6, 2.9, 12, white, 0, 1.45, 0, g); box(2.8, .2, 12.4, grey, 0, 3, 0, g); box(.1, 1.4, 1.2, green, 1.36, 1.6, 4, g);
  inverters.push(g);
}

/* ------------------------------------------------------------------ postes, bâtiments, ligne */
// poste de livraison 90 kV + salle de commande (sud-est)
const SUB = new THREE.Group(); SUB.position.set(FW / 2 - 90, 0, FD / 2 - 60); scene.add(SUB);
flat(130, 80, std(0xb9b5ab, { roughness: 1 }), 0, 0, .35).position.set(SUB.position.x, .35, SUB.position.z);
box(16, 5, 9, std(0x6d7783, { metalness: .4, roughness: .45 }), -20, 2.5, 8, SUB);
for (let i = 0; i < 6; i++) box(.5, 3.2, .5, grey, -26 + i * 2.4, 6.6, 8, SUB);
for (let i = 0; i < 3; i++) { box(1.2, 10, 1.2, grey, 10 + i * 12, 5, -14, SUB); box(1.2, 10, 1.2, grey, 10 + i * 12, 5, 14, SUB); box(1, 1, 30, grey, 10 + i * 12, 10, 0, SUB); }
box(24, 5, 12, white, 28, 2.5, 24, SUB); box(25, .5, 13, std(0x1d377e), 28, 5.2, 24, SUB);
const ctrlWin = std(0x2b3a4f, { emissive: 0xffd28a, emissiveIntensity: 0 }); box(18, 1.4, .2, ctrlWin, 28, 2.8, 30.1, SUB);
// clôture
{
  const g = []; const add = (x1, z1, x2, z2) => { const L = Math.hypot(x2 - x1, z2 - z1); const b = new THREE.BoxGeometry(L, 2.2, .1); b.rotateY(-Math.atan2(z2 - z1, x2 - x1)); b.translate((x1 + x2) / 2, 1.1, (z1 + z2) / 2); g.push(b); };
  add(-FW / 2, -FD / 2, FW / 2, -FD / 2); add(FW / 2, -FD / 2, FW / 2, FD / 2); add(FW / 2, FD / 2, -FW / 2, FD / 2); add(-FW / 2, FD / 2, -FW / 2, -30); add(-FW / 2, -50, -FW / 2, -FD / 2);
  scene.add(new THREE.Mesh(mergeGeometries(g), new THREE.MeshStandardMaterial({ color: 0x8b939c, transparent: true, opacity: .45, metalness: .5 })));
}
// bâtiment d'exploitation (nord-ouest)
const OPS = new THREE.Group(); OPS.position.set(-FW / 2 + 70, 0, -FD / 2 + 50); scene.add(OPS);
box(30, 4.2, 14, white, 0, 2.1, 0, OPS); box(32, .5, 16, std(0x1d377e), 0, 4.45, 0, OPS);
const opsWin = std(0x2b3a4f, { emissive: 0xffd28a, emissiveIntensity: 0 }); box(24, 1.6, .2, opsWin, 0, 2.4, 7.1, OPS);
box(18, 3, 10, std(0x6c7480, { metalness: .3 }), 0, 1.5, -18, OPS);
const ppm = []; for (let i = 0; i < 6; i++) { const g = new THREE.BoxGeometry(4, .1, 2.2); g.rotateX(-TILT); g.translate(-12 + i * 4.8, 3.2, -18); ppm.push(g); } OPS.add(new THREE.Mesh(mergeGeometries(ppm), panelMat));
for (let i = 0; i < 5; i++) box(2, 1.4, 4.4, std([0xf1efe9, 0x1d377e, 0x8a8f96, 0xb0b5bb, 0x2f3b4a][i]), -12 + i * 6, .7, 16, OPS);
// ligne 90 kV vers le nord-est (8,5 km, on en montre le départ)
const towers = [];
{
  const tg = []; const leg = (x1, z1, x2, z2, y1, y2) => { const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2); const L = a.distanceTo(b); const g = new THREE.CylinderGeometry(.18, .18, L, 4); g.translate(0, L / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.applyQuaternion(q); g.translate(a.x, a.y, a.z); tg.push(g); };
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) leg(sx * 3, sz * 3, sx * .8, sz * .8, 0, 28);
  for (const y of [8, 15, 21]) { leg(-2.5, -2.5, 2.5, 2.5, y, y + 4); leg(2.5, -2.5, -2.5, 2.5, y, y + 4); }
  leg(-9, 0, 9, 0, 24, 24); leg(-6, 0, 6, 0, 30, 30); leg(0, 0, 0, 0, 28, 34);
  const towerGeo = mergeGeometries(tg);
  const start = new THREE.Vector3(SUB.position.x + 40, 0, SUB.position.z);
  const dir = new THREE.Vector3(.55, 0, -1).normalize();
  const tm = new THREE.InstancedMesh(towerGeo, grey, 9);
  for (let i = 0; i < 9; i++) { const p = start.clone().addScaledVector(dir, 90 + i * 300); towers.push(p); d.position.copy(p); d.rotation.set(0, Math.atan2(dir.x, dir.z) + Math.PI / 2, 0); d.updateMatrix(); tm.setMatrixAt(i, d.matrix); }
  tm.castShadow = true; scene.add(tm);
  // câbles (chaînette)
  const pts = []; const perp = new THREE.Vector3(-dir.z, 0, dir.x);
  for (const [off, y] of [[-9, 23], [9, 23], [-6, 29], [6, 29]]) {
    let prev = start.clone().addScaledVector(perp, off * .4).setY(10);
    for (let i = 0; i < 9; i++) {
      const p = towers[i].clone().addScaledVector(perp, off).setY(y);
      for (let k = 1; k <= 12; k++) { const t = k / 12; const a = prev.clone().lerp(p, (k - 1) / 12), b = prev.clone().lerp(p, t); a.y -= Math.sin(Math.PI * (k - 1) / 12) * 4; b.y -= Math.sin(Math.PI * t) * 4; pts.push(a.x, a.y, a.z, b.x, b.y, b.z); }
      prev = p;
    }
  }
  const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.LineSegments(cg, new THREE.LineBasicMaterial({ color: 0x3a3f46, transparent: true, opacity: .8 })));
}

// végétation de savane (karités, néré) hors emprise
{
  const crown = new THREE.IcosahedronGeometry(5, 1); crown.scale(1.2, .7, 1.2); crown.translate(0, 8, 0);
  const trunk = new THREE.CylinderGeometry(.5, .8, 6, 6); trunk.translate(0, 3, 0);
  const list = [];
  for (let i = 0; i < 2600 && list.length < 520; i++) {
    const x = (R() - .5) * 3400, z = (R() - .5) * 2600;
    if (Math.abs(x) < FW / 2 + 25 && Math.abs(z) < FD / 2 + 25) continue;
    if (Math.abs(x - (-FW / 2 - 60)) < 14) continue;
    list.push([x, z, .7 + R() * .9]);
  }
  const cm = new THREE.InstancedMesh(crown, std(0xffffff, { flatShading: true }), list.length), tm = new THREE.InstancedMesh(trunk, std(0x5d4a38), list.length);
  const c = new THREE.Color();
  list.forEach(([x, z, s], i) => { d.position.set(x, 0, z); d.rotation.set(0, R() * 6, 0); d.scale.setScalar(s); d.updateMatrix(); cm.setMatrixAt(i, d.matrix); tm.setMatrixAt(i, d.matrix); cm.setColorAt(i, c.setHSL(.2 + R() * .07, .35, .27 + R() * .08)); });
  d.scale.setScalar(1);
  cm.castShadow = tm.castShadow = true; scene.add(cm, tm);
}
// projecteurs de nuit (clôture et postes)
const lampGeo = new THREE.SphereGeometry(1.2, 8, 6), lampMat = new THREE.MeshBasicMaterial({ color: 0xffd58a, transparent: true, opacity: 0 });
const lamps = new THREE.InstancedMesh(lampGeo, lampMat, 40); let nl = 0;
for (let i = 0; i < 10; i++) for (const z of [-FD / 2, FD / 2]) { d.position.set(-FW / 2 + 50 + i * 105, 7, z); d.rotation.set(0, 0, 0); d.updateMatrix(); lamps.setMatrixAt(nl++, d.matrix); }
for (const p of [[SUB.position.x - 50, SUB.position.z - 30], [SUB.position.x + 40, SUB.position.z + 30], [OPS.position.x - 20, OPS.position.z + 12], [OPS.position.x + 20, OPS.position.z + 12]]) { d.position.set(p[0], 8, p[1]); d.updateMatrix(); lamps.setMatrixAt(nl++, d.matrix); }
lamps.count = nl; scene.add(lamps);
const nightLight = new THREE.PointLight(0xffc77a, 0, 260, 1.6); nightLight.position.set(SUB.position.x, 20, SUB.position.z); scene.add(nightLight);
const nightLight2 = new THREE.PointLight(0xffc77a, 0, 200, 1.6); nightLight2.position.set(OPS.position.x, 18, OPS.position.z + 10); scene.add(nightLight2);

/* ------------------------------------------------------------------ étiquettes + éléments cliquables */
const L = labels(camera, stage);
const PARTS = {
  champ: { n: "Champ photovoltaïque", t: "73 143 panneaux sur 70 hectares, orientés plein sud. Une capacité installée de 52 MWc, la plus grande centrale solaire portée par un producteur indépendant ivoirien.", s: [["73 143", "panneaux"], ["70 ha", "de site"], ["52 MWc", "installés"], ["≈ 90 GWh", "par an"]], at: () => [-150, 0, -60], cam: [[-330, 120, 160], [-150, 0, -60]] },
  onduleurs: { n: "Postes onduleurs", t: "Répartis entre les blocs de panneaux, ils transforment le courant continu des panneaux en courant alternatif avant son départ vers le poste de livraison.", s: [], at: () => inverters[4].position.toArray(), cam: [[inverters[4].position.x + 60, 40, inverters[4].position.z + 70], inverters[4].position.toArray()] },
  poste: { n: "Poste de livraison 90 kV", t: "Le courant est élevé à 90 kV puis injecté sur le réseau national au poste de Ferkessédougou.", s: [["90 kV", "tension de raccordement"]], at: () => SUB.position.toArray(), cam: [[SUB.position.x + 90, 70, SUB.position.z + 110], SUB.position.toArray()] },
  ligne: { n: "Ligne d'évacuation", t: "Une ligne haute tension relie la centrale au poste de Ferkessédougou.", s: [["8,5 km", "de ligne 90 kV"]], at: () => towers[2].toArray(), cam: [[towers[1].x - 160, 120, towers[1].z + 220], towers[2].toArray()] },
  exploitation: { n: "Bâtiment d'exploitation", t: "La base de l'équipe qui exploite et entretient la centrale, pendant toute la durée de la concession.", s: [["25 ans", "de concession"]], at: () => OPS.position.toArray(), cam: [[OPS.position.x + 80, 55, OPS.position.z + 100], OPS.position.toArray()] },
};
const pickables = [];
for (const [k, p] of Object.entries(PARTS)) {
  const [x, y, z] = p.at();
  p.lbl = L.add([x, (k === "ligne" ? 40 : 16) + y, z], p.n, { onClick: () => openPart(k), maxDist: k === "onduleurs" ? 900 : 4000 });
}
pm.userData.part = "champ"; pickables.push(pm);
inverters.forEach(g => g.children.forEach(m => { m.userData.part = "onduleurs"; pickables.push(m); }));
SUB.children.forEach(m => { m.userData.part = "poste"; pickables.push(m); });
OPS.children.forEach(m => { m.userData.part = "exploitation"; pickables.push(m); });

/* ------------------------------------------------------------------ panneau */
const P = $("#panel");
const NOTE = `<p class="note">Chiffres publiés par PFO Africa (pages Ferké Solar et communiqué du 18 janvier 2024). Implantation 3D d'après le plan de masse publié ; compteur de production : illustration d'une journée type calée sur près de 90 GWh par an.</p>`;
function home() {
  P.innerHTML = `<div class="kick">PFO Énergies · Côte d'Ivoire</div><h1 class="h1">Ferké Solar</h1>
  <p class="lead">À Sokhoro, dans la région du Tchologo, la centrale photovoltaïque de PFO Énergies produira près de 90 GWh d'énergie propre par an pour le réseau national.</p>
  <div class="photo"><img src="img/ferke.jpg" alt="Ferké Solar" width="800" height="450"></div>
  <div class="stats"><div class="stat"><b>52 MWc</b><span>de capacité installée</span></div><div class="stat"><b>73 143</b><span>panneaux</span></div>
  <div class="stat"><b>≈ 90 GWh</b><span>par an</span></div><div class="stat"><b>70 ha</b><span>de site</span></div>
  <div class="stat"><b>+370 000</b><span>habitants alimentés</span></div><div class="stat"><b>39 000 t</b><span>de CO₂ évitées par an</span></div></div>
  <div class="h2">Un partenariat public-privé</div>
  <p class="lead" style="font-size:13px">Convention de concession et contrat d'achat d'électricité sur 25 ans avec l'État de Côte d'Ivoire : PFO Énergies conçoit, finance, construit, exploite puis transfère la centrale. Investissement : 39,5 milliards de FCFA ; 14 mois de travaux.</p>
  <div class="h2">Explorer la centrale</div>
  <div class="parts">${Object.entries(PARTS).map(([k, p], i) => `<button class="part" data-p="${k}"><i>${i + 1}</i><b>${p.n}</b><span>${p.s[0] ? p.s[0][0] : ""}</span></button>`).join("")}</div>
  <a class="btn" href="https://pfoafrica.com/projets/centrale-solaire-ferke-solar/" target="_blank" rel="noopener">Voir le projet sur pfoafrica.com</a>${NOTE}`;
  bind();
}
function openPart(k) {
  const p = PARTS[k]; stopAuto();
  P.innerHTML = `<button class="back" data-home>← Ferké Solar</button><div class="kick">Ferké Solar</div><h1 class="h1">${p.n}</h1>
  <p class="lead">${p.t}</p>${p.s.length ? `<div class="stats">${p.s.map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div>` : ""}
  <div class="parts">${Object.entries(PARTS).filter(([j]) => j !== k).map(([j, q]) => `<button class="part" data-p="${j}"><i>→</i><b>${q.n}</b></button>`).join("")}</div>${NOTE}`;
  bind();
  for (const [j, q] of Object.entries(PARTS)) q.lbl.el.classList.toggle("k", j === k);
  fly(camera, controls, p.cam[0], p.cam[1], 1400);
  $("#hint").style.opacity = 0;
}
function bind() {
  P.querySelectorAll("[data-p]").forEach(e => e.onclick = () => openPart(e.dataset.p));
  P.querySelectorAll("[data-home]").forEach(e => e.onclick = () => { home(); flyHome(); for (const q of Object.values(PARTS)) q.lbl.el.classList.remove("k"); });
  P.parentElement.scrollTop = 0;
}
const HOME = () => isMobile ? [[-900, 820, 1050], [0, 0, 40]] : [[-760, 520, 820], [0, 0, 0]];
const flyHome = () => { const [a, b] = HOME(); fly(camera, controls, a, b, 1400); };

onPick(canvas, camera, () => pickables, hit => { if (hit) openPart(hit.object.userData.part || "champ"); });
onHover(canvas, camera, () => pickables, hit => { canvas.style.cursor = hit ? "pointer" : ""; });
const fT = $("#f-turn");
const stopAuto = () => { controls.autoRotate = false; fT.classList.remove("on"); };
fT.onclick = () => { controls.autoRotate = !controls.autoRotate; fT.classList.toggle("on", controls.autoRotate); };
$("#f-home").onclick = () => { home(); flyHome(); };
canvas.addEventListener("pointerdown", () => { stopAuto(); stopFly(); $("#hint").style.opacity = 0; }, { capture: true });
banner("PFO Énergies · Ferké Solar en 3D");

/* ------------------------------------------------------------------ jour / nuit */
const C = {
  nightTop: new THREE.Color(0x0a1430), nightBot: new THREE.Color(0x1b2b52),
  dayTop: new THREE.Color(0x3f7fc4), dayBot: new THREE.Color(0xcfe0ea),
  duskTop: new THREE.Color(0x35508a), duskBot: new THREE.Color(0xf0a46a),
};
const tmpA = new THREE.Color(), tmpB = new THREE.Color();
let hour = 9.5, playing = true;
const mP = $("#m-p"), mE = $("#m-e"), mBar = $("#m-bar"), mT = $("#m-t"), mH = $("#m-h"), mPlay = $("#m-play");
const fmtH = h => String(Math.floor(h) % 24).padStart(2, "0") + ":" + String(Math.floor((h % 1) * 60)).padStart(2, "0");
function setHour(h) {
  hour = (h + 24) % 24;
  const k = (hour - SUNRISE) / DAYLEN;                                   // 0 → 1 pendant le jour
  const alt = Math.sin(Math.PI * k);                                     // hauteur relative
  const az = Math.PI * (k - .5);
  const el = Math.max(-.35, alt) * 1.25;
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el) * 1, Math.sin(el), -Math.cos(el) * .35 - .25).normalize();
  // le soleil se lève à l'est (x+) et se couche à l'ouest
  dir.x = -dir.x;
  sun.position.copy(dir).multiplyScalar(1600); sun.target.position.set(0, 0, 0);
  const day = THREE.MathUtils.smoothstep(alt, -.08, .25);              // 0 nuit, 1 plein jour
  const dusk = Math.max(0, 1 - Math.abs(alt - .05) / .22) * (alt > -.15 ? 1 : 0);
  tmpA.copy(C.nightTop).lerp(C.dayTop, day).lerp(C.duskTop, dusk * .5);
  tmpB.copy(C.nightBot).lerp(C.dayBot, day).lerp(C.duskBot, dusk * .8);
  skyU.top.value.copy(tmpA); skyU.bot.value.copy(tmpB); skyU.sunDir.value.copy(dir);
  skyU.sunCol.value.setRGB(1, .85 - dusk * .3, .6 - dusk * .3).multiplyScalar(day > .02 ? 1 : 0); skyU.night.value = 1 - day;
  scene.fog.color.copy(tmpB); renderer.setClearColor(tmpB);
  sun.intensity = 2.8 * day; sun.color.setRGB(1, .93 - dusk * .25, .82 - dusk * .35);
  hemi.intensity = .07 + 1.1 * day; hemi.color.setRGB(.55 + .4 * day, .62 + .33 * day, .8 + .2 * day);
  moon.intensity = .22 * (1 - day);
  const n = 1 - day;
  lampMat.opacity = n; nightLight.intensity = 4000 * n; nightLight2.intensity = 3000 * n;
  ctrlWin.emissiveIntensity = opsWin.emissiveIntensity = 1.4 * n;
  renderer.toneMappingExposure = .75 + .3 * day;
  // compteur
  const p = powerAt(hour), e = energyTo(hour);
  mP.innerHTML = nf(p, 1) + "<small>MW</small>"; mE.innerHTML = nf(e) + "<small>MWh</small>";
  mBar.style.width = (p / 52 * 100).toFixed(1) + "%";
  mT.value = Math.round(hour * 60); mH.textContent = fmtH(hour);
}
mT.addEventListener("input", () => { setHour(mT.value / 60); });
mT.addEventListener("pointerdown", () => { playing = false; playIcon(); });
const playIcon = () => { mPlay.innerHTML = playing ? '<svg viewBox="0 0 12 12" fill="currentColor"><rect x="2" y="1.5" width="2.8" height="9" rx=".6"/><rect x="7.2" y="1.5" width="2.8" height="9" rx=".6"/></svg>' : '<svg viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z"/></svg>'; mPlay.setAttribute("aria-label", playing ? "Pause" : "Lecture"); };
mPlay.onclick = () => { playing = !playing; playIcon(); };

home();
if (isMobile) { const [a, b] = HOME(); camera.position.set(...a); controls.target.set(...b); }
setHour(hour);
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), .1);
  if (playing) setHour(hour + dt * .4);                                   // 1 journée ≈ 60 s
  controls.update(dt); L.update(); renderer.render(scene, camera);
}
if (FILM) {
  window.__film = t => {
    setHour(6.2 + t * 17.3);                                             // de l'aube à la nuit
    const a = -2.3 + t * 1.6, r = 1150 - 300 * t, h = 560 - 260 * t;
    camera.position.set(Math.sin(a) * r, h, Math.cos(a) * r); controls.target.set(0, 0, 0); camera.lookAt(controls.target);
    L.update(); renderer.render(scene, camera);
  };
  window.__film(0);
} else renderer.setAnimationLoop(frame);
frame();
requestAnimationFrame(() => ready($("#load")));
