// PFO Africa · carte 3D des grands chantiers (4 pays)
import * as THREE from "three";
import { setup, onPick, onHover, fly, stopFly, labels, banner, ready, std, nf, $, FILM, isMobile } from "./common/common.js";

/* Chiffres : pages projets de pfoafrica.com (déc. 2026) ; Fada N'Gourma–Bogandé : Sidwaya, 06/11/2019. */
const SITES = [
  { id: "pont", nom: "Pont de Cocody", lieu: "Abidjan", pays: "CIV", lat: 5.331, lon: -4.012, img: "img/pont.jpg", statut: "done", annee: "Livré en août 2023",
    big: ["634 m", "de pont haubané"], stats: [["100 m", "de hauteur du mât unique"], ["24 m", "de largeur du tablier"], ["1 600 m", "d'ouvrages cumulés"], ["200 m", "de travée unique"]],
    txt: "La liaison Bingerville – Cocody – Plateau évite le carrefour de l'Indénié. Conception de l'architecte Pierre Fakhoury avec PFO Construction.", url: "https://pfoafrica.com/projets/pont-de-cocody/" },
  { id: "esplanade", nom: "L'Esplanade", lieu: "Abidjan, Plateau", pays: "CIV", lat: 5.3215, lon: -4.0205, img: "img/esplanade.jpg", statut: "done", annee: "Livrée en 2021",
    big: ["27 600 m²", "de planchers"], stats: [["3 400 m²", "de mur-rideau"], ["20 m", "de porte-à-faux à chaque extrémité"], ["300", "places de stationnement"], ["27 mois", "de travaux"]],
    txt: "Extension du palais de la Présidence de la République, œuvre de l'architecte Pierre Fakhoury, en conception-réalisation.", url: "https://pfoafrica.com/projets/esplanade/" },
  { id: "akouedo", nom: "Parc urbain d'Akouédo", lieu: "Abidjan", pays: "CIV", lat: 5.356, lon: -3.94, img: "img/akouedo.jpg", statut: "done", annee: "Livré en 2024",
    big: ["112 ha", "de site réhabilité"], stats: [["83 ha", "occupés par les déchets"], ["600 m", "de passerelle dans la forêt des géants"], ["36 mois", "de travaux"], ["2021", "Grand prix économie circulaire"]],
    txt: "L'ancienne décharge d'Abidjan devient un parc botanique ; le biogaz alimente une centrale de cogénération sur place. Avec Veolia et Niez Studio.", url: "https://pfoafrica.com/projets/le-parc-dakouedo/" },
  { id: "la-me", nom: "Usine d'eau potable de la Mé", lieu: "25 km au nord-est d'Abidjan", pays: "CIV", lat: 5.47, lon: -3.86, img: "img/la-me.jpg", statut: "done", annee: "Achevée",
    big: ["240 000 m³", "d'eau potable par jour"], stats: [["2 × 5 000 m³", "châteaux d'eau"], ["30 km", "de canalisation"]],
    txt: "Prise d'eau dans la rivière, usine de potabilisation (assistance technique de Veolia) et adduction vers l'agglomération d'Abidjan.", url: "https://pfoafrica.com/projets/usine-deau-potable-de-la-me/" },
  { id: "ferke", nom: "Centrale solaire Ferké Solar", lieu: "Ferkessédougou", pays: "CIV", lat: 9.6, lon: -5.2, img: "img/ferke.jpg", statut: "go", annee: "En cours",
    big: ["73 143", "panneaux photovoltaïques"], stats: [["70 ha", "de site"], ["90 GWh", "par an"], ["8,5 km", "de ligne 90 kV"], ["52 MWc", "de puissance"]],
    txt: "La centrale de PFO Énergies dans le nord du pays, raccordée au réseau national via le poste de Ferkessédougou.", url: "https://pfoafrica.com/projets/centrale-solaire-ferke-solar/" },
  { id: "lome2", nom: "Cité ministérielle de Lomé II", lieu: "Lomé", pays: "TGO", lat: 6.17, lon: 1.215, img: "img/lome2.jpg", statut: "go", annee: "Travaux lancés le 23/11/2026",
    big: ["90 000 m²", "construits"], stats: [["18", "bâtiments, dont 8 tours"], ["3 700", "postes de travail"], ["12", "cabinets ministériels"], ["300 m", "de diamètre de l'enceinte"]],
    txt: "Le nouveau centre administratif de l'État togolais : 18 bâtiments disposés en arcs de cercle autour d'un grand jardin intérieur.", url: "https://pfoafrica.com/projets/la-cite-ministerielle/" },
  { id: "kara", nom: "Usine d'eau potable de Kara", lieu: "Kara", pays: "TGO", lat: 9.55, lon: 1.19, img: "img/kara.jpg", statut: "done", annee: "Achevée",
    big: ["12 000 m³", "d'eau produite par jour"], stats: [["4", "filtres à sable réhabilités"], ["20", "collecteurs remplacés"]],
    txt: "Modernisation de la station de traitement alimentée par le barrage de la Kozah, pour la ville de Kara et ses environs.", url: "https://pfoafrica.com/projets/usine-deau-potable-de-kara/" },
  { id: "dakar", nom: "Autoroute Dakar – Tivaouane", lieu: "Sénégal", pays: "SEN", lat: 14.9, lon: -17.08, img: "img/dakar.jpg", statut: "go", annee: "Livraison prévue en 2027",
    big: ["55 km", "en 2 × 2 voies"], stats: [["33", "ouvrages d'art"], ["4", "échangeurs"], ["36 mois", "de travaux"]],
    txt: "Premier tronçon de l'autoroute A3 Dakar – Saint-Louis, du Lac Rose à Tivaouane par Kayar et Noto. PFO Africa Sénégal et PFO Construction.", url: "https://pfoafrica.com/projets/autoroute-dakar-saint-louis/",
    trace: [[14.84, -17.23], [14.88, -17.12], [14.93, -17.0], [14.95, -16.82]] },
  { id: "fada", nom: "Route Fada N'Gourma – Bogandé", lieu: "Région de l'Est", pays: "BFA", lat: 12.5, lon: 0.13, img: null, statut: "done", annee: "Route nationale 18",
    big: ["129 km", "de route bitumée"], stats: [["22 mois", "de travaux annoncés"], ["11 m", "de largeur en zone urbaine"]],
    txt: "Le bitumage de la RN18 Bogandé – Piéla – Bilanga – Fada N'Gourma désenclave la Gnagna. PFO Africa est implantée au Burkina Faso depuis 2019.", url: "https://www.sidwaya.info/2019/11/06/bitumage-du-troncon-fada-ngourma-bogande-finie-la-gnagna-profonde-dans-22-mois/", src: "Sidwaya",
    trace: [[12.97, -0.14], [12.75, 0.0], [12.42, 0.12], [12.06, 0.36]] },
];
const PAYS = { CIV: "Côte d'Ivoire", BFA: "Burkina Faso", SEN: "Sénégal", TGO: "Togo" };
const CITIES = [["Abidjan", 5.36, -4.01, 1], ["Yamoussoukro", 6.82, -5.28], ["Ouagadougou", 12.37, -1.52], ["Dakar", 14.69, -17.45], ["Lomé", 6.13, 1.22], ["Bouaké", 7.69, -5.03]];

const K = 10, LON0 = -6.5, LAT0 = 10.5;
const P2 = (lat, lon) => [(lon - LON0) * K, -(lat - LAT0) * K];
const LAND_H = .6, PFO_H = 2.2;

const S = setup({ fov: 34, near: .5, far: 3000, bg: 0xcfdde6 });
const { scene, camera, controls, renderer, stage, canvas } = S;
scene.fog = new THREE.Fog(0xcfdde6, 280, 620);
camera.position.set(-10, 210, 165);
controls.target.set(-14, 0, 2);
controls.minDistance = 4; controls.maxDistance = 420; controls.maxPolarAngle = Math.PI * .44;
controls.autoRotate = false; controls.autoRotateSpeed = .4;
controls.zoomSpeed = 1.2;

scene.add(new THREE.HemisphereLight(0xeaf2ff, 0x55657a, 1.25));
const sun = new THREE.DirectionalLight(0xfff3e2, 2.2); sun.position.set(-120, 220, 90); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -170, right: 170, top: 140, bottom: -140, near: 10, far: 600 }); sun.shadow.bias = -.0005;
scene.add(sun);

// océan
const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1000), new THREE.MeshStandardMaterial({ color: 0x9fbfd2, roughness: .6 }));
sea.rotation.x = -Math.PI / 2; sea.position.y = -.05; sea.receiveShadow = true; scene.add(sea);
// fin quadrillage de méridiens
{
  const pts = [];
  for (let lon = -20; lon <= 6; lon += 2) { const [x] = P2(0, lon); pts.push(x, .01, -140, x, .01, 140); }
  for (let lat = 2; lat <= 20; lat += 2) { const [, z] = P2(lat, 0); pts.push(-220, .01, z, 160, .01, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  scene.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xb6cedc, transparent: true, opacity: .7 })));
}

const L = labels(camera, stage);
const pins = [], pinTargets = [];
const mats = {
  land: std(0xe9e4d8, { roughness: .95 }), landSide: std(0xd6cfbf),
  pfo: std(0x1d377e, { roughness: .7 }), pfoSide: std(0x14213f),
  pfoTop: std(0x2a4a9a, { roughness: .75 }),
};

async function build() {
  const data = await (await fetch("pays.json")).json();
  for (const c of data) {
    const shapes = [];
    for (const poly of c.polys) {
      const sh = new THREE.Shape(poly[0].map(([lo, la]) => new THREE.Vector2(...P2(la, lo).map((v, i) => i ? -v : v))));
      for (const hole of poly.slice(1)) sh.holes.push(new THREE.Path(hole.map(([lo, la]) => new THREE.Vector2(...P2(la, lo).map((v, i) => i ? -v : v)))));
      shapes.push(sh);
    }
    const h = c.pfo ? PFO_H : LAND_H;
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: h, bevelEnabled: c.pfo, bevelThickness: .25, bevelSize: .25, bevelSegments: 2, curveSegments: 1 });
    geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, c.pfo ? [mats.pfoTop, mats.pfoSide] : [mats.land, mats.landSide]);
    m.castShadow = c.pfo; m.receiveShadow = true; scene.add(m);
    // frontières
    const eg = new THREE.EdgesGeometry(geo, 40);
    const e = new THREE.LineSegments(eg, new THREE.LineBasicMaterial({ color: c.pfo ? 0x8ea6dc : 0xc9c1b0, transparent: true, opacity: c.pfo ? .55 : .8 }));
    scene.add(e);
    if (c.pfo) {
      // centroïde approximatif (plus grand anneau)
      const ring = c.polys.map(p => p[0]).sort((a, b) => b.length - a.length)[0];
      let sx = 0, sy = 0; ring.forEach(([lo, la]) => { sx += lo; sy += la; });
      const pos = { CIV: [7.6, -5.6], BFA: [12.2, -2.0], SEN: [15.2, -14.6], TGO: [8.2, 1.05] }[c.iso];
      const [x, z] = P2(pos[0], pos[1]);
      const it = L.add([x, PFO_H + .3, z], PAYS[c.iso], { cls: "pays", minDist: 60 });
    } else if (["GHA", "MLI", "GIN", "NER", "MRT", "BEN", "LBR", "NGA"].includes(c.iso)) {
      const pos = { GHA: [7.9, -1.1], MLI: [16, -4], GIN: [10.6, -11], NER: [16.8, 2], MRT: [17.2, -11.5], BEN: [9.8, 2.3], LBR: [6.6, -9.4], NGA: [9, 4.2] }[c.iso];
      const [x, z] = P2(pos[0], pos[1]);
      L.add([x, LAND_H + .2, z], c.nom, { cls: "city", minDist: 120 });
    }
  }
  // villes
  for (const [n, la, lo] of CITIES) {
    const [x, z] = P2(la, lo);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, .2, 16), std(0xffffff)); d.position.set(x, PFO_H + .35, z); scene.add(d);
    L.add([x, PFO_H + .3, z - .4], n, { cls: "city", minDist: n === "Abidjan" ? 18 : 0, maxDist: 300 });
  }
  // tracés routiers
  for (const s of SITES.filter(s => s.trace)) {
    const pts = s.trace.map(([la, lo]) => { const [x, z] = P2(la, lo); return new THREE.Vector3(x, PFO_H + .5, z); });
    const curve = new THREE.CatmullRomCurve3(pts);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .28, 6), std(0xc9a45c, { emissive: 0x6b5220, emissiveIntensity: .4 }));
    scene.add(tube);
  }
  // repères
  const pinGeo = new THREE.CylinderGeometry(.12, .12, 1, 8); pinGeo.translate(0, .5, 0);
  const headGeo = new THREE.SphereGeometry(1, 24, 16);
  const ringGeo = new THREE.RingGeometry(.8, 1, 40); ringGeo.rotateX(-Math.PI / 2);
  for (const s of SITES) {
    const [x, z] = P2(s.lat, s.lon);
    const g = new THREE.Group(); g.position.set(x, PFO_H + .25, z); scene.add(g);
    const col = s.statut === "go" ? 0xc9a45c : 0xffffff;
    const stem = new THREE.Mesh(pinGeo, std(0x14213f)); stem.scale.y = 4.2; g.add(stem);
    const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: col, roughness: .35, metalness: .1, emissive: col, emissiveIntensity: .12 }));
    head.position.y = 4.6; head.scale.setScalar(.9); head.castShadow = true; g.add(head);
    const core = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 12), std(0x1d377e)); core.position.y = 4.6; g.add(core);
    const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: col === 0xffffff ? 0xffffff : 0xc9a45c, transparent: true, opacity: .8, depthWrite: false }));
    ring.position.y = .05; g.add(ring);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(2, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 4.2; hit.userData.site = s; g.add(hit);
    s.g = g; s.head = head; s.ring = ring; s.x = x; s.z = z; pins.push(s); pinTargets.push(hit);
    s.lbl = L.add([x, PFO_H + 6.4, z], s.nom, { cls: "pin", onClick: () => openSite(s) });
    s.lblY = 6.4;
  }
}

/* ------------------------------------------------------------------ panneau */
const P = $("#panel");
const statPill = s => `<span class="pill ${s.statut}">${s.statut === "go" ? "En cours" : "Achevé"}</span>`;
const thumb = s => s.img ? `<img src="${s.img}" alt="" loading="lazy" width="64" height="44">` : `<span class="ph"></span>`;
function routeSVG(s) {
  const pts = s.trace.map(([la, lo]) => [(lo + .14) * 165 + 120, (12.97 - la) * 165 + 22]);
  return `<svg viewBox="0 0 400 225" role="img" aria-label="Tracé de la route"><rect width="400" height="225" fill="#EFEBE2"/>
  <g><polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="#C9A45C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
  ${[[0, "Bogandé"], [3, "Fada N'Gourma"]].map(([i, n]) => `<circle cx="${pts[i][0]}" cy="${pts[i][1]}" r="7" fill="#1D377E"/><text x="${pts[i][0] + 14}" y="${pts[i][1] + 5}" font-family="Montserrat" font-size="15" font-weight="600" fill="#14213F">${n}</text>`).join("")}
  <circle cx="${pts[1][0]}" cy="${pts[1][1]}" r="4" fill="#fff" stroke="#1D377E" stroke-width="2"/><text x="${pts[1][0] + 12}" y="${pts[1][1] + 4}" font-family="Montserrat" font-size="12" fill="#5D6681">Piéla</text>
  <circle cx="${pts[2][0]}" cy="${pts[2][1]}" r="4" fill="#fff" stroke="#1D377E" stroke-width="2"/><text x="${pts[2][0] + 12}" y="${pts[2][1] + 4}" font-family="Montserrat" font-size="12" fill="#5D6681">Bilanga</text></g>
  <text x="388" y="212" text-anchor="end" font-family="Montserrat" font-size="12" fill="#5D6681">RN18 · région de l'Est, Burkina Faso</text></svg>`;
}
function home() {
  sel(null);
  const by = Object.keys(PAYS).map(k => [k, SITES.filter(s => s.pays === k)]);
  P.innerHTML = `<div class="kick">Groupe PFO Africa</div><h1 class="h1">Nos grands chantiers sur la carte</h1>
  <p class="lead">Ponts, usines d'eau, parcs, sièges d'institutions, routes et énergie : neuf ouvrages emblématiques dans quatre pays. Touchez un repère pour voir le chantier et ses chiffres clés.</p>
  <div class="stats"><div class="stat"><b>4</b><span>pays sur la carte</span></div><div class="stat"><b>9</b><span>chantiers présentés</span></div></div>
  <div class="chips"><span class="chip"><i style="background:#fff;border:1.5px solid #1D377E"></i>Achevé</span><span class="chip"><i style="background:#C9A45C"></i>En cours</span></div>
  <div class="list">${by.map(([k, l]) => `<div class="flag">${PAYS[k]}</div>` + l.map(s => `<button class="it" data-s="${s.id}">${thumb(s)}<div><b>${s.nom}</b><small>${s.lieu} · ${s.statut === "go" ? "en cours" : "achevé"}</small></div><span class="c">${s.big[0]}</span></button>`).join("")).join("")}</div>
  <p class="note">Chiffres clés publiés sur pfoafrica.com, pages projets ; route Fada N'Gourma – Bogandé : Sidwaya, 6 novembre 2019. Photos : PFO Africa.</p>`;
  bind();
}
function openSite(s, noFly) {
  sel(s);
  P.innerHTML = `<button class="back" data-home>← Tous les chantiers</button>
  <div class="kick">${PAYS[s.pays]} · ${s.lieu}</div><h1 class="h1">${s.nom}</h1>
  <div class="photo">${s.img ? `<img src="${s.img}" alt="${s.nom}" width="800" height="450">` : routeSVG(s)}</div>
  ${statPill(s)} <span class="badge" style="margin-left:4px">${s.annee}</span>
  <div class="big"><b>${s.big[0]}</b><span>${s.big[1]}</span></div>
  <div class="stats">${s.stats.map(([v, l]) => `<div class="stat"><b>${v}</b><span>${l}</span></div>`).join("")}</div>
  <p class="lead">${s.txt}</p>
  <a class="btn" href="${s.url}" target="_blank" rel="noopener">${s.src ? "Lire l'article (" + s.src + ")" : "Voir le projet sur pfoafrica.com"}</a>
  <p class="note">Source : ${s.src ? s.src + ", 6 novembre 2019" : "pfoafrica.com, page du projet"}.${s.img ? " Photo : PFO Africa." : ""}</p>`;
  bind();
  if (!noFly) {
    const d = ["pont", "esplanade", "akouedo", "la-me"].includes(s.id) ? (s.id === "la-me" ? 30 : 16) : 44;
    fly(camera, controls, [s.x + d * .25, PFO_H + d * .85, s.z + d * .8], [s.x, PFO_H + 2, s.z - 1], 1400);
  }
}
function bind() {
  P.querySelectorAll("[data-s]").forEach(e => e.onclick = () => openSite(SITES.find(s => s.id === e.dataset.s)));
  P.querySelectorAll("[data-home]").forEach(e => e.onclick = () => { home(); flyHome(); });
  P.parentElement.scrollTop = 0;
  if (isMobile && selected) P.scrollIntoView({ behavior: "smooth", block: "start" });
}
let selected = null;
function sel(s) {
  selected = s;
  for (const p of pins) { const on = p === s; p.head.scale.setScalar(on ? 1.25 : .9); p.lbl.el.classList.toggle("k", on); }
  if (s) $("#hint").style.opacity = 0;
}
const HOME = () => isMobile ? [[-14, 300, 210], [-14, 0, 4]] : [[-10, 210, 165], [-14, 0, 2]];
const flyHome = () => { const [p, t] = HOME(); fly(camera, controls, p, t, 1400); };

onPick(canvas, camera, () => pinTargets, hit => { stopAuto(); if (hit) openSite(hit.object.userData.site); });
onHover(canvas, camera, () => pinTargets, hit => { canvas.style.cursor = hit ? "pointer" : ""; });
const fT = $("#f-turn");
const stopAuto = () => { controls.autoRotate = false; fT.classList.remove("on"); };
fT.onclick = () => { controls.autoRotate = !controls.autoRotate; fT.classList.toggle("on", controls.autoRotate); };
$("#f-home").onclick = () => { home(); flyHome(); };
$("#f-abj").onclick = () => { const [x, z] = P2(5.36, -3.96); fly(camera, controls, [x + 6, 30, z + 24], [x, PFO_H, z - 1], 1400); };
canvas.addEventListener("pointerdown", () => { stopAuto(); stopFly(); $("#hint").style.opacity = 0; }, { capture: true });
banner("PFO Africa · Nos grands chantiers en 3D");

/* ------------------------------------------------------------------ boucle */
await build();
home();
if (isMobile) { const [p, t] = HOME(); camera.position.set(...p); controls.target.set(...t); }
const clock = new THREE.Clock();
function anim(t) {
  for (const p of pins) {
    const k = (t * .6 + p.x * .01) % 1; p.ring.scale.setScalar(1 + k * 2.6); p.ring.material.opacity = .8 * (1 - k);
    const sc = THREE.MathUtils.clamp(camera.position.distanceTo(p.g.position) / 170, .14, 1); p.g.scale.setScalar(sc);
    if (p.lbl.pos) p.lbl.pos.y = PFO_H + .25 + 6.1 * sc;
  }
}
function frame() {
  controls.update(clock.getDelta()); anim(clock.elapsedTime); L.update(); renderer.render(scene, camera);
}
if (FILM) {
  // tour : vue d'ensemble -> survol des 4 pays -> plongée sur Abidjan
  const path = [
    [0, [-40, 230, 190], [-14, 0, 4]],
    [.3, [40, 150, 150], [-8, 0, 10]],
    [.55, [-60, 120, 110], [-24, 0, -10]],
    [.8, [34, 60, 95], [22, 0, 45]],
    [1, [29, 20, 72], [25, 0, 51]],
  ];
  const v = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
  window.__film = t => {
    let i = 0; while (i < path.length - 2 && t > path[i + 1][0]) i++;
    const [t0, p0, q0] = path[i], [t1, p1, q1] = path[i + 1];
    const k = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    camera.position.set(...v(p0, p1, e)); controls.target.set(...v(q0, q1, e)); camera.lookAt(controls.target);
    anim(t * 12); L.update(); renderer.render(scene, camera);
  };
  window.__film(0);
} else renderer.setAnimationLoop(frame);
frame();
requestAnimationFrame(() => ready($("#load")));
