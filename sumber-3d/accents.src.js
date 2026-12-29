// Small 3D objects around the page: star and gem (hero), microphone (about), clapperboard (film), graduation cap (education).
// One WebGL renderer draws all of them and copies each picture to its own 2D canvas.
import { Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, Shape, ExtrudeGeometry, TorusGeometry, CylinderGeometry, SphereGeometry, IcosahedronGeometry, LatheGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, MeshPhysicalMaterial, DirectionalLight, PointLight, PMREMGenerator, NeutralToneMapping } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const C = { pink: 0xff7fb4, purple: 0x7a4fcb, deep: 0x35186b, lilac: 0xb59aff, butter: 0xffcf4d, sky: 0x7cc8ff, white: 0xfffaff };
const candy = (color, o = {}) => new MeshPhysicalMaterial({ color, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.12, ...o });
const gold = () => new MeshStandardMaterial({ color: 0xf0b545, metalness: 1, roughness: 0.24 });
const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

const metal = (tier) => new MeshStandardMaterial({ gold: { color: 0xf0b545, metalness: 1, roughness: 0.22 }, silver: { color: 0xdfe3f2, metalness: 1, roughness: 0.2 }, bronze: { color: 0xd08a52, metalness: 1, roughness: 0.28 } }[tier]);
const lathe = (pts, seg = 56) => new LatheGeometry(pts.map((p) => new Vector2(...p)), seg);
const starShape = (R, r) => { const s = new Shape(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r : R, a = (i / 10) * Math.PI * 2 + Math.PI / 2; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } s.closePath(); return s; };
const puffy = (shape, d = 0.1, b = 0.05) => { const e = new ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 16 }); e.center(); return e; };

// What stands on top of each cup
const TOPPERS = {
  mic(g, m) {
    const t = new Group(); g.add(t); t.rotation.z = -0.35;
    add(t, new SphereGeometry(0.3, 28, 20), m, 0, 0.42); const r = add(t, new TorusGeometry(0.31, 0.045, 10, 40), candy(C.butter), 0, 0.42); r.rotation.x = Math.PI / 2;
    add(t, new CylinderGeometry(0.17, 0.11, 0.62, 28), candy(C.pink), 0, -0.02);
  },
  play(g) {
    const s = new Shape(); s.moveTo(-0.17, -0.24); s.lineTo(0.27, 0); s.lineTo(-0.17, 0.24); s.closePath();
    const b = add(g, new RoundedBoxGeometry(0.98, 0.72, 0.24, 5, 0.12), candy(C.pink), 0, 0.3); b.name = "b";
    for (const z of [0.15, -0.15]) add(g, puffy(s, 0.04, 0.03), candy(C.white), 0.02, 0.3, z);
  },
  star(g) { add(g, puffy(starShape(0.5, 0.25), 0.12, 0.08), candy(C.butter), 0, 0.38); },
  light(g) {
    add(g, new RoundedBoxGeometry(0.44, 1.02, 0.3, 5, 0.12), candy(C.deep), 0, 0.42);
    [0xff5a6e, 0xffcf4d, 0x4fd08a].forEach((c, i) => { for (const z of [0.15, -0.15]) add(g, new SphereGeometry(0.125, 20, 14), candy(c, { emissive: c, emissiveIntensity: 0.25 }), 0, 0.72 - i * 0.3, z).scale.z = 0.5; });
  },
  note(g) {
    const m = candy(C.lilac);
    for (const x of [-0.26, 0.26]) { const h = add(g, new SphereGeometry(0.17, 22, 16), m, x - 0.08, 0.1); h.scale.set(1.2, 0.85, 0.8); add(g, new CylinderGeometry(0.045, 0.045, 0.62, 10), m, x + 0.08, 0.42); }
    const b = add(g, new RoundedBoxGeometry(0.62, 0.16, 0.12, 3, 0.04), m, 0.08, 0.72); b.rotation.z = 0.06;
  }
};

const MODELS = {
  trophy({ kind }) {
    const [tier, top] = kind.split("-"), g = new Group(), m = metal(tier), body = candy(tier === "gold" ? C.purple : C.pink);
    add(g, new RoundedBoxGeometry(1.35, 0.46, 1.1, 5, 0.1), body, 0, -1.62);
    add(g, new RoundedBoxGeometry(0.78, 0.2, 0.06, 3, 0.02), m, 0, -1.62, 0.56);
    add(g, lathe([[0, -1.4], [0.48, -1.4], [0.46, -1.3], [0.2, -1.16], [0.12, -0.95], [0.12, -0.72], [0.2, -0.62], [0.14, -0.54], [0.16, -0.46], [0.5, -0.28], [0.74, 0.06], [0.82, 0.5], [0.88, 0.62], [0.83, 0.64], [0.74, 0.5], [0.6, 0.1], [0, -0.1]]), Object.assign(m, { side: 2 }));
    for (const k of [-1, 1]) { const h = add(g, new TorusGeometry(0.32, 0.062, 12, 40, Math.PI * 1.25), m, k * 0.84, 0.18); h.rotation.z = k > 0 ? -Math.PI * 0.62 : Math.PI * 0.37; h.scale.y = 1.1; }
    add(g, puffy(starShape(0.24, 0.12), 0.05, 0.03), candy(tier === "gold" ? C.white : C.butter), 0, 0.12, 0.72).rotation.x = -0.2;
    const t = new Group(); t.position.y = 0.72; g.add(t); add(g, new CylinderGeometry(0.5, 0.56, 0.12, 40), candy(C.deep), 0, 0.5); TOPPERS[top](t, m);
    g.children.forEach((c) => (c.position.y += 0.12));
    return { g, size: 2.02, act: (k) => { t.position.y = 0.84 + Math.sin(k * Math.PI) * 0.22; t.rotation.y = k * Math.PI * 2 * (k < 1 ? 1 : 0); } };
  },
  medal({ kind }) {
    const g = new Group(), m = metal(kind), swing = new Group();
    // stand
    add(g, new RoundedBoxGeometry(1.7, 0.24, 0.9, 5, 0.1), candy(C.purple), 0, -1.7);
    for (const x of [-0.78, 0.78]) add(g, new CylinderGeometry(0.055, 0.055, 3.3, 14), gold(), x, -0.05);
    const bar = add(g, new CylinderGeometry(0.065, 0.065, 1.78, 14), gold(), 0, 1.55); bar.rotation.z = Math.PI / 2;
    for (const x of [-0.89, 0.89]) add(g, new SphereGeometry(0.11, 18, 14), candy(C.butter), x, 1.55);
    swing.position.y = 1.55; g.add(swing);
    for (const k of [-1, 1]) {
      const s = new Shape(); s.moveTo(k * 0.52, 0.02); s.lineTo(k * 0.12, 0.02); s.lineTo(k * -0.12, -1.35); s.lineTo(k * 0.2, -1.35); s.closePath();
      add(swing, new ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), candy(k > 0 ? C.pink : C.lilac), 0, 0, k * 0.035);
    }
    const ring = add(swing, new TorusGeometry(0.12, 0.035, 10, 28), m, 0, -1.4, 0.03); ring.rotation.y = 0.2;
    const disc = add(swing, new CylinderGeometry(0.66, 0.66, 0.14, 64), m, 0, -2.12, 0.03); disc.rotation.x = Math.PI / 2;
    add(swing, new TorusGeometry(0.62, 0.06, 14, 64), m, 0, -2.12, 0.03);
    for (const z of [0.12, -0.06]) {
      if (kind === "gold") { const e = candy(C.purple); add(swing, new RoundedBoxGeometry(0.6, 0.16, 0.08, 3, 0.03), e, 0, -2.12, z); add(swing, new RoundedBoxGeometry(0.16, 0.6, 0.08, 3, 0.03), e, 0, -2.12, z); }
      else [0.26, 0.44, 0.62].forEach((h, i) => add(swing, new RoundedBoxGeometry(0.16, h, 0.08, 3, 0.03), candy(C.purple), (i - 1) * 0.23, -2.42 + h / 2, z));
    }
    g.children.forEach((c) => (c.position.y += 0.05));
    return { g, size: 2.05, idle: (q) => { swing.rotation.z = Math.sin(q * 1.3) * 0.05; }, act: (k) => { swing.rotation.x = Math.sin(k * Math.PI * 4) * 0.35 * (1 - k); } };
  },
  sash({ kind }) {
    const g = new Group(), green = kind === "green", bust = new Group(); g.add(bust);
    add(bust, lathe([[0, -1.25], [0.62, -1.25], [0.6, -1.0], [0.55, -0.6], [0.66, -0.1], [0.82, 0.3], [0.84, 0.55], [0.7, 0.78], [0.36, 0.92], [0.24, 1.02], [0.23, 1.26], [0, 1.3]]), candy(green ? C.pink : C.lilac)).scale.z = 0.62;
    add(g, new CylinderGeometry(0.07, 0.07, 0.5, 14), gold(), 0, -1.45);
    add(g, new CylinderGeometry(0.62, 0.7, 0.18, 44), candy(C.purple), 0, -1.72);
    // the sash runs over the left shoulder and round the right hip, just clear of the bust
    const P = [], N = 72, R = (y) => 0.6 + 0.3 * Math.max(0, Math.min(1, (y + 0.7) / 1.05)) - 0.55 * Math.max(0, (y - 0.5) / 0.6);
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, y = Math.cos(a) * 0.86 - 0.02; P.push(new Vector3(Math.cos(a) * -0.62 + 0.02, y, Math.sin(a) * (R(y) * 0.62 + 0.09))); }
    const curve = new CatmullRomCurve3(P, true), flat = new Shape(); flat.moveTo(-0.02, -0.17); flat.lineTo(0.02, -0.17); flat.lineTo(0.02, 0.17); flat.lineTo(-0.02, 0.17); flat.closePath();
    const band = (w, mat, out) => {
      const pos = [], idx = [], S = 160, dir = new Vector3();
      for (let i = 0; i <= S; i++) { const p = curve.getPointAt((i % S) / S), tg = curve.getTangentAt((i % S) / S); const n = new Vector3(p.x * 0.6, 0, p.z * 1.6).normalize(); dir.crossVectors(tg, n).normalize(); for (const k of [-1, 1]) pos.push(p.x + dir.x * w * k + n.x * out, p.y + dir.y * w * k + n.y * out, p.z + dir.z * w * k + n.z * out); if (i < S) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
      const geo = new BufferGeometry(); geo.setAttribute("position", new Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); mat.side = 2; add(bust, geo, mat);
    };
    band(0.24, metal(green ? "gold" : "silver"), 0); band(0.19, candy(green ? 0x1f9d63 : 0xffffff), 0.012);
    add(bust, puffy(starShape(0.2, 0.1), 0.04, 0.03), candy(C.butter), 0.42, -0.52, 0.62);
    // little crown
    const crown = new Group(), cm = metal(green ? "gold" : "silver"); crown.position.y = 1.42; g.add(crown);
    const rim = add(crown, new CylinderGeometry(0.42, 0.38, 0.17, 44, 1, true), cm); cm.side = 2; rim.name = "rim";
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, x = Math.sin(a) * 0.42, z = Math.cos(a) * 0.42; const c = add(crown, new CylinderGeometry(0, 0.12, 0.36, 4), cm, x, 0.24, z); c.rotation.y = a; add(crown, new SphereGeometry(0.055, 14, 10), candy(i % 2 ? C.pink : green ? 0x4fd08a : C.sky), x * 1.02, 0.46, z * 1.02); }
    return { g, size: 2.22, act: (k) => { crown.position.y = 1.42 + Math.sin(k * Math.PI) * 0.3; crown.rotation.y = k * Math.PI * 2 * (k < 1 ? 1 : 0); } };
  },
  star() {
    const g = new Group(), s = new Shape(), pts = [];
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.62 : 1.12, a = (i / 10) * Math.PI * 2 + Math.PI / 2; pts.push(new Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
    // rounded corners: every point becomes the control of a curve between edge midpoints
    const mid = (a, b, t) => a.clone().lerp(b, t);
    pts.forEach((p, i) => { const a = mid(pts[(i + 9) % 10], p, 0.68), b = mid(p, pts[(i + 1) % 10], 0.32); i ? s.lineTo(a.x, a.y) : s.moveTo(a.x, a.y); s.quadraticCurveTo(p.x, p.y, b.x, b.y); });
    s.closePath();
    const geo = new ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.13, bevelThickness: 0.16, bevelSegments: 8, curveSegments: 10 }); geo.center();
    add(g, geo, candy(C.butter));
    return { g, size: 1.45, act: (k) => { g.rotation.z = k * Math.PI * 2 * 0.4; } };
  },
  heart() {
    const g = new Group(), s = new Shape();
    s.moveTo(0, -0.95); s.bezierCurveTo(-0.5, -0.55, -1.12, -0.1, -1.08, 0.42); s.bezierCurveTo(-1.04, 1, -0.28, 1.08, 0, 0.5);
    s.bezierCurveTo(0.28, 1.08, 1.04, 1, 1.08, 0.42); s.bezierCurveTo(1.12, -0.1, 0.5, -0.55, 0, -0.95);
    const geo = new ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.26, bevelSegments: 10, curveSegments: 24 }); geo.center();
    add(g, geo, candy(0xff5f9f));
    return { g, size: 1.5, act: (k) => g.scale.setScalar(1 + Math.max(0, Math.sin(k * Math.PI * 4)) * 0.16 * (1 - k)) };
  },
  bow() {
    const g = new Group(), mat = candy(C.purple), dark = candy(0x5a34a6);
    const puff = (s, depth, m) => add(g, new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.16, bevelSegments: 8, curveSegments: 20 }), m);
    for (const k of [-1, 1]) {
      const l = new Shape(); l.moveTo(k * 0.1, 0.12); l.bezierCurveTo(k * 0.6, 0.75, k * 1.35, 1.05, k * 1.55, 0.7); l.bezierCurveTo(k * 1.72, 0.35, k * 1.72, -0.3, k * 1.5, -0.6); l.bezierCurveTo(k * 1.25, -0.85, k * 0.6, -0.5, k * 0.1, -0.12); l.closePath();
      const m = puff(l, 0.22, mat); m.position.z = -0.1; m.rotation.y = k * -0.18;
      const h = add(g, new SphereGeometry(1, 28, 20), dark, k * 1.05, 0.06, 0.24); h.scale.set(0.36, 0.33, 0.12);
      const t = new Shape(); t.moveTo(k * 0.05, -0.1); t.lineTo(k * 0.42, -0.1); t.lineTo(k * 1.12, -1.2); t.lineTo(k * 0.78, -1.1); t.lineTo(k * 0.55, -1.36); t.closePath();
      puff(t, 0.06, mat).position.z = -0.4;
    }
    add(g, new RoundedBoxGeometry(0.62, 0.66, 0.6, 6, 0.22), candy(C.butter), 0, 0, 0.12);
    g.children.forEach((c) => (c.position.y += 0.15));
    return { g, size: 1.62, act: (k) => { g.rotation.z = Math.sin(k * Math.PI * 4) * 0.16 * (1 - k); } };
  },
  gem() {
    const g = new Group();
    const m = add(g, new IcosahedronGeometry(1, 0), new MeshPhysicalMaterial({ color: C.purple, roughness: 0.06, metalness: 0.3, clearcoat: 1, flatShading: true, emissive: C.purple, emissiveIntensity: 0.3 }));
    m.scale.set(0.85, 1.2, 0.85);
    return { g, size: 1.35, act: (k) => { const s = 1 + Math.sin(k * Math.PI) * 0.15; g.scale.setScalar(s); } };
  },
  mic() {
    const g = new Group(), m = new Group(); g.add(m);
    // head: gold ball under a real wire cage
    const wire = gold(), R = 0.8, y = 1.05;
    add(m, new SphereGeometry(R * 0.93, 40, 30), candy(C.deep, { roughness: 0.6, clearcoat: 0.2 }), 0, y);
    for (let i = 0; i < 9; i++) { const r = add(m, new TorusGeometry(R, 0.022, 8, 64), wire, 0, y); r.rotation.y = (i / 9) * Math.PI; }
    for (const t of [-0.75, -0.5, -0.25, 0.25, 0.5, 0.75]) { const r = add(m, new TorusGeometry(R * Math.sqrt(1 - t * t), 0.022, 8, 64), wire, 0, y + t * R); r.rotation.x = Math.PI / 2; }
    const belt = add(m, new TorusGeometry(R + 0.02, 0.085, 16, 72), candy(C.butter), 0, y); belt.rotation.x = Math.PI / 2;
    // handle
    const prof = [[0, -1.95], [0.26, -1.95], [0.33, -1.88], [0.35, -1.75], [0.47, 0.1], [0.5, 0.26], [0.47, 0.36], [0, 0.36]].map((p) => new Vector2(...p));
    add(m, new LatheGeometry(prof, 56), candy(C.pink));
    const neck = add(m, new CylinderGeometry(0.56, 0.5, 0.2, 48), gold(), 0, 0.36); neck.castShadow = false;
    const ring = add(m, new TorusGeometry(0.375, 0.05, 12, 48), gold(), 0, -1.6); ring.rotation.x = Math.PI / 2;
    add(m, new RoundedBoxGeometry(0.2, 0.4, 0.12, 4, 0.05), candy(C.white), 0, -0.35, 0.44);
    add(m, new SphereGeometry(0.055, 16, 12), candy(C.purple), 0, -0.27, 0.51);
    m.position.y = 0.2; m.rotation.z = -0.5;
    // two notes
    const notes = [[-1.25, 0.75, C.lilac, 0.95], [1.5, -0.55, C.butter, 0.75]].map(([x, yy, col, s]) => {
      const n = new Group(), mat = candy(col); n.position.set(x, yy, 0.2); n.scale.setScalar(s); g.add(n);
      const h = add(n, new SphereGeometry(0.2, 24, 18), mat); h.scale.set(1.2, 0.85, 0.75); h.rotation.z = 0.4;
      add(n, new CylinderGeometry(0.045, 0.045, 0.8, 12), mat, 0.2, 0.42);
      const f = add(n, new TubeGeometry(new CatmullRomCurve3([[0.2, 0.8, 0], [0.34, 0.62, 0], [0.5, 0.5, 0], [0.46, 0.28, 0]].map((p) => new Vector3(...p))), 20, 0.05, 10), mat); f.position.z = 0;
      return { n, y: yy };
    });
    return {
      g, size: 2.35,
      idle: (t) => notes.forEach((o, i) => { o.n.position.y = o.y + Math.sin(t * 1.4 + i * 2) * 0.12; o.n.rotation.z = Math.sin(t * 1.1 + i) * 0.16; }),
      act: (k) => { m.rotation.z = -0.5 + Math.sin(k * Math.PI * 4) * 0.22 * (1 - k); notes.forEach((o, i) => o.n.scale.setScalar((i ? 0.75 : 0.95) * (1 + Math.sin(k * Math.PI) * 0.5))); }
    };
  },
  plane() {
    const g = new Group(), p = new Group(); g.add(p);
    const nose = lathe([[0, -1.35], [0.2, -1.28], [0.34, -1.0], [0.38, -0.5], [0.36, 0.3], [0.2, 1.05], [0.08, 1.25], [0, 1.27]], 40);
    add(p, nose, candy(C.white));
    add(p, lathe([[0.385, -0.52], [0.39, -0.4], [0.385, -0.28]], 40), candy(C.pink));
    add(p, new RoundedBoxGeometry(2.9, 0.62, 0.12, 5, 0.06), candy(C.pink), 0, -0.3, 0.02);
    for (const x of [-1.28, 1.28]) add(p, new RoundedBoxGeometry(0.2, 0.66, 0.16, 4, 0.07), candy(C.purple), x, -0.3, 0.02);
    add(p, new RoundedBoxGeometry(1.15, 0.34, 0.1, 4, 0.045), candy(C.pink), 0, 1.0, 0.02);
    add(p, new RoundedBoxGeometry(0.1, 0.42, 0.52, 4, 0.045), candy(C.purple), 0, 1.02, 0.26);
    const glass = add(p, new SphereGeometry(0.25, 28, 20), candy(C.deep, { roughness: 0.05 }), 0, -0.72, 0.24); glass.scale.set(0.95, 1.25, 0.7);
    const prop = new Group(); prop.position.y = -1.42; p.add(prop);
    add(prop, new SphereGeometry(0.1, 20, 14), gold()); add(prop, new RoundedBoxGeometry(1.0, 0.05, 0.13, 3, 0.02), candy(C.butter));
    return { g, size: 1.65, sway: 0.25, idle: (q) => { prop.rotation.y = q * 14; p.rotation.z = Math.sin(q * 1.2) * 0.12; p.rotation.y = Math.sin(q * 0.9) * 0.3 + 0.35; }, act: (k) => { p.rotation.y = 0.35 + k * Math.PI * 2 * (k < 1 ? 1 : 0); } };
  },
  // Jembatan Ampera over the Musi. Click it and the middle span lifts, as it once did for ships.
  ampera() {
    const g = new Group(), red = candy(0xf0445a), steel = candy(0xc22f48), lamp = candy(C.butter, { emissive: 0xffd978, emissiveIntensity: 1.1 });
    const box = (par, w, h, z, x, y, zz, m) => add(par, new RoundedBoxGeometry(w, h, z, 3, Math.min(w, h, z) * 0.25), m, x, y, zz);
    for (const k of [-1, 1]) {
      const T = new Group(); T.position.x = k * 1.12; g.add(T);
      for (const x of [-0.17, 0.17]) for (const z of [-0.36, 0.36]) box(T, 0.13, 3.0, 0.13, x, 0.12, z, red);
      for (const y of [1.0, 0.45, -0.1]) { for (const z of [-0.36, 0.36]) box(T, 0.36, 0.08, 0.08, 0, y, z, steel); }
      box(T, 0.62, 0.34, 1.0, 0, 1.58, 0, red); box(T, 0.42, 0.16, 0.7, 0, 1.84, 0, steel); add(T, new SphereGeometry(0.09, 18, 14), lamp, 0, 2.0, 0);
      box(T, 0.7, 0.42, 1.25, 0, -1.34, 0, candy(C.lilac));
      // side span with its arch
      box(g, 2.2, 0.13, 0.78, k * 2.36, -0.52, 0, red);
      for (const z of [-0.36, 0.36]) {
        const pts = Array.from({ length: 11 }, (_, i) => { const u = i / 10; return new Vector3(k * (1.3 + u * 2.1), -0.44 + Math.sin(u * Math.PI) * 0.62, z); });
        add(g, new TubeGeometry(new CatmullRomCurve3(pts), 40, 0.045, 10), red);
        for (let i = 1; i < 10; i++) { const u = i / 10, h = Math.sin(u * Math.PI) * 0.62; add(g, new CylinderGeometry(0.018, 0.018, h, 8), steel, k * (1.3 + u * 2.1), -0.44 + h / 2, z); }
      }
      box(g, 0.34, 0.86, 0.9, k * 3.34, -1.0, 0, candy(C.lilac));
      for (const x of [1.8, 2.5, 3.2]) { add(g, new CylinderGeometry(0.018, 0.018, 0.42, 8), gold(), k * x, -0.25, 0.4); add(g, new SphereGeometry(0.055, 14, 10), lamp, k * x, -0.03, 0.4); }
    }
    const lift = new Group(); g.add(lift); box(lift, 1.86, 0.13, 0.78, 0, -0.52, 0, red);
    for (const z of [-0.37, 0.37]) { box(lift, 1.86, 0.05, 0.05, 0, -0.26, z, steel); for (let i = 0; i < 7; i++) add(lift, new CylinderGeometry(0.016, 0.016, 0.24, 8), steel, -0.84 + i * 0.28, -0.38, z); }
    // river, ripples and a small boat
    const waves = []; for (let i = 0; i < 9; i++) { const w = box(g, 0.5 + (i % 3) * 0.2, 0.03, 0.05, -3.3 + i * 0.82, -1.505, 0.65 + ((i * 7) % 5) * 0.14, candy(C.white)); waves.push(w); }
    const boat = new Group(); g.add(boat); boat.position.set(0, -1.3, 1.0); boat.scale.setScalar(1.25);
    const hull = add(boat, new SphereGeometry(0.4, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), candy(C.pink)); hull.scale.set(1.25, 0.5, 0.45);
    hull.material.side = 2; box(boat, 0.86, 0.04, 0.3, 0, -0.02, 0, candy(C.white)); box(boat, 0.5, 0.05, 0.36, 0, 0.25, 0, candy(C.butter)); for (const x of [-0.2, 0.2]) add(boat, new CylinderGeometry(0.018, 0.018, 0.28, 8), gold(), x, 0.13, 0);
    g.children.forEach((c) => (c.position.y -= 0.12));
    const by = boat.position.y;
    return { g, size: 2.16, sway: 0.3, still: true, idle: (q) => { boat.position.x = Math.sin(q * 0.22) * 2.7; boat.rotation.y = Math.cos(q * 0.22) > 0 ? 0 : Math.PI; boat.position.y = by + Math.sin(q * 1.6) * 0.02; waves.forEach((w, i) => { w.position.x = -3.3 + i * 0.82 + Math.sin(q * 0.7 + i) * 0.14; }); }, act: (k) => { lift.position.y = -0.12 + Math.sin(k * Math.PI) * 1.15; } };
  },
  tv() {
    const g = new Group(), ant = new Group();
    add(g, new RoundedBoxGeometry(3, 2.15, 1.1, 6, 0.28), candy(C.pink), 0, -0.2);
    add(g, new RoundedBoxGeometry(2.1, 1.65, 0.2, 5, 0.1), candy(C.white), -0.32, -0.2, 0.52);
    const glow = candy(C.deep, { emissive: C.purple, emissiveIntensity: 0.35, roughness: 0.08 });
    add(g, new RoundedBoxGeometry(1.82, 1.38, 0.16, 5, 0.08), glow, -0.32, -0.2, 0.58);
    const p = new Shape(); p.moveTo(-0.24, -0.34); p.lineTo(0.38, 0); p.lineTo(-0.24, 0.34); p.closePath();
    const play = add(g, puffy(p, 0.06, 0.06), candy(C.butter), -0.32, -0.2, 0.74);
    for (const y of [0.42, -0.02]) { const k = add(g, new CylinderGeometry(0.17, 0.17, 0.16, 32), gold(), 1.1, y, 0.58); k.rotation.x = Math.PI / 2; }
    for (const y of [-0.45, -0.62, -0.79]) add(g, new RoundedBoxGeometry(0.4, 0.07, 0.08, 3, 0.03), candy(C.purple), 1.1, y, 0.56);
    for (const x of [-0.95, 0.95]) { const l = add(g, new CylinderGeometry(0.12, 0.07, 0.42, 20), candy(C.purple), x, -1.42); l.rotation.z = x > 0 ? 0.25 : -0.25; }
    ant.position.set(0, 0.86, 0); g.add(ant); add(ant, new SphereGeometry(0.26, 28, 18), candy(C.purple));
    for (const k of [-1, 1]) { const r = new Group(); r.rotation.z = k * -0.55; ant.add(r); add(r, new CylinderGeometry(0.035, 0.035, 1.05, 12), gold(), 0, 0.55); add(r, new SphereGeometry(0.1, 20, 14), candy(C.butter), 0, 1.1); }
    g.children.forEach((c) => (c.position.y -= 0.12));
    return { g, size: 2.05, act: (k) => { glow.emissiveIntensity = 0.35 + Math.abs(Math.sin(k * Math.PI * 5)) * 2.2 * (1 - k); play.scale.setScalar(1 + Math.sin(k * Math.PI) * 0.35); ant.rotation.z = Math.sin(k * Math.PI * 5) * 0.18 * (1 - k); } };
  },
  camera() {
    const g = new Group();
    add(g, new RoundedBoxGeometry(2.9, 1.85, 0.95, 6, 0.24), candy(C.pink));
    add(g, new RoundedBoxGeometry(2.94, 0.5, 0.98, 5, 0.12), candy(C.white), 0, 0.12);
    add(g, new RoundedBoxGeometry(1.05, 0.5, 0.7, 5, 0.14), candy(C.purple), 0, 1.02);
    const btn = add(g, new CylinderGeometry(0.2, 0.2, 0.22, 32), gold(), -0.98, 1.0);
    const barrel = add(g, new CylinderGeometry(0.78, 0.82, 0.5, 56), candy(C.purple), 0, -0.08, 0.6); barrel.rotation.x = Math.PI / 2;
    add(g, new TorusGeometry(0.74, 0.07, 16, 64), gold(), 0, -0.08, 0.86);
    const glass = add(g, new SphereGeometry(0.62, 40, 28), candy(C.deep, { roughness: 0.04, metalness: 0.3 }), 0, -0.08, 0.72); glass.scale.z = 0.45;
    add(g, new SphereGeometry(0.1, 20, 14), candy(C.white), -0.22, 0.16, 0.97);
    const lampMat = candy(C.butter, { emissive: 0xfff2c0, emissiveIntensity: 0.15 });
    add(g, new RoundedBoxGeometry(0.5, 0.32, 0.12, 4, 0.05), lampMat, 1.02, 0.62, 0.46);
    return { g, size: 1.75, act: (k) => { btn.position.y = 1.0 - Math.max(0, Math.sin(Math.min(1, k * 4) * Math.PI)) * 0.09; const f = k > 0.2 && k < 0.6 ? Math.sin(((k - 0.2) / 0.4) * Math.PI) : 0; lampMat.emissiveIntensity = 0.15 + f * 6; const z = 1 + f * 0.06; g.scale.setScalar(z); } };
  },
  clap() {
    const g = new Group(), W = 3, H = 1.75;
    add(g, new RoundedBoxGeometry(W, H, 0.3, 5, 0.12), candy(C.purple), 0, -0.45);
    // slate lines
    for (const [x, y, w] of [[-0.55, -0.2, 1.4], [0.85, -0.2, 0.75], [-0.55, -0.62, 1.4], [0.85, -0.62, 0.75], [0, -1.02, 2.45]]) add(g, new RoundedBoxGeometry(w, 0.09, 0.05, 3, 0.02), candy(C.white), x, y, 0.16);
    const bar = (parent, y) => {
      add(parent, new RoundedBoxGeometry(W, 0.4, 0.32, 5, 0.09), candy(C.deep), W / 2, y);
      for (let i = 0; i < 5; i++) {
        const s = new Shape(), w = 0.27, x = 0.2 + i * 0.57; s.moveTo(x, -0.17); s.lineTo(x + w, -0.17); s.lineTo(x + w + 0.18, 0.17); s.lineTo(x + 0.18, 0.17); s.closePath();
        add(parent, new ExtrudeGeometry(s, { depth: 0.36, bevelEnabled: false }), candy(i % 2 ? C.butter : C.pink), 0, y, -0.18);
      }
    };
    const low = new Group(); low.position.set(-W / 2, 0.42, 0); g.add(low); bar(low, 0.12);
    const arm = new Group(); arm.position.set(-W / 2 + 0.05, 0.76, 0); g.add(arm); bar(arm, 0.2);
    const pin = add(g, new CylinderGeometry(0.11, 0.11, 0.46, 24), gold(), -W / 2 + 0.17, 0.75); pin.rotation.x = Math.PI / 2;
    const open = 0.42; arm.rotation.z = open;
    g.children.forEach((c) => (c.position.y -= 0.42));
    return { g, size: 2.55, act: (k) => { arm.rotation.z = k <= 0 || k >= 1 ? open : k < 0.3 ? open + Math.sin((k / 0.3) * Math.PI / 2) * 0.08 : k < 0.42 ? (open + 0.08) * (1 - (k - 0.3) / 0.12) : k < 0.6 ? 0 : open * ((k - 0.6) / 0.4); } };
  },
  cap() {
    const g = new Group(), c = new Group(); g.add(c);
    const skull = [[0, 0.02], [0.93, 0.02], [0.99, -0.06], [0.95, -0.62], [0.88, -0.7], [0.8, -0.66]].map((p) => new Vector2(...p));
    const sk = candy(C.lilac); sk.side = 2; add(c, new LatheGeometry(skull, 56), sk);
    const trim = add(c, new TorusGeometry(0.94, 0.055, 12, 64), gold(), 0, -0.6); trim.rotation.x = Math.PI / 2;
    const board = add(c, new RoundedBoxGeometry(2.7, 0.16, 2.7, 5, 0.07), candy(C.pink), 0, 0.1); board.rotation.y = Math.PI / 4;
    add(c, new SphereGeometry(0.13, 24, 16), gold(), 0, 0.22).scale.y = 0.7;
    // tassel: cord over the board, then a swinging end
    add(c, new TubeGeometry(new CatmullRomCurve3([[0, 0.24, 0], [0.6, 0.24, 0.25], [1.15, 0.22, 0.5], [1.32, 0.12, 0.57]].map((p) => new Vector3(...p))), 30, 0.035, 10), candy(C.butter));
    const t = new Group(); t.position.set(1.32, 0.12, 0.57); c.add(t);
    add(t, new CylinderGeometry(0.03, 0.03, 0.5, 10), candy(C.butter), 0, -0.25);
    add(t, new SphereGeometry(0.1, 20, 14), gold(), 0, -0.5);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, s = add(t, new CylinderGeometry(0.026, 0.034, 0.5, 8), candy(C.butter), Math.cos(a) * 0.06, -0.78, Math.sin(a) * 0.06); s.rotation.z = Math.cos(a) * 0.12; s.rotation.x = -Math.sin(a) * 0.12; }
    c.rotation.x = 0.32; c.position.y = 0.1;
    return { g, size: 1.95, idle: (q) => { t.rotation.z = Math.sin(q * 1.8) * 0.16; }, act: (k) => { c.position.y = 0.1 + Math.sin(k * Math.PI) * 0.45; c.rotation.y = k * Math.PI * 2 * (k < 1 ? 1 : 0); } };
  }
};

window.createAccents = function (canvases, { calm }) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = NeutralToneMapping;
  const env = new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.03).texture;
  const dpr = Math.min(devicePixelRatio, 2);
  let bw = 0, bh = 0, raf = 0, last = 0, lost = false, tick = 0;
  // if the device drops the 3D context, every object keeps its last picture
  renderer.domElement.addEventListener("webglcontextlost", () => { lost = true; });

  const items = canvases.map((canvas, idx) => {
    const model = MODELS[canvas.dataset.accent](canvas.dataset);
    const scene = new Scene(); scene.environment = env; scene.environmentIntensity = "shelf" in canvas.dataset ? 1.25 : 0.7;
    const key = new DirectionalLight(0xfff4e6, 2.2); key.position.set(3, 5, 6); scene.add(key);
    const rim = new PointLight(0xff8fc0, 25); rim.position.set(-4, 2, -3); scene.add(rim);
    const holder = new Group(); holder.add(model.g); scene.add(holder);
    const cam = new PerspectiveCamera(28, 1, 0.1, 60);
    const it = { canvas, ctx: canvas.getContext("2d"), model, scene, holder, cam, w: 0, h: 0, seen: false, yaw: 0, spin: 0, k: 1, phase: idx * 1.7, shelf: "shelf" in canvas.dataset, odd: idx % 2, drag: null, moved: 0, dirty: true };
    const size = () => {
      const cw = canvas.clientWidth, ch = canvas.clientHeight; if (!cw || !ch) return;
      it.w = canvas.width = Math.round(cw * dpr); it.h = canvas.height = Math.round(ch * dpr);
      cam.aspect = cw / ch; cam.position.set(0, 0, model.size / Math.tan((14 * Math.PI) / 180) / Math.min(1, cam.aspect)); cam.updateProjectionMatrix(); it.dirty = true; kick();
    };
    new ResizeObserver(size).observe(canvas);
    new IntersectionObserver((e) => { it.seen = e[0].isIntersecting; if (it.seen) { it.dirty = true; kick(); } }, { rootMargin: "80px" }).observe(canvas);
    canvas.addEventListener("pointerdown", (e) => { it.drag = { x: e.clientX, yaw: it.yaw }; it.moved = 0; it.spin = 0; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", (e) => { if (!it.drag) return; const d = e.clientX - it.drag.x; it.moved = Math.max(it.moved, Math.abs(d)); const n = it.drag.yaw + d * 0.012; it.spin = (n - it.yaw) * 25; it.yaw = n; it.dirty = true; kick(); });
    const end = (e) => { if (!it.drag) return; it.drag = null; if (e.type === "pointerup" && it.moved < 6 && !calm) { it.spin = 0; it.k = 0; } it.spin = calm ? 0 : Math.max(-8, Math.min(8, it.spin)); it.dirty = true; kick(); };
    canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
    return it;
  });

  function draw(it, t, dt) {
    if (!it.w || lost) return;
    if (it.k < 1) { it.k = Math.min(1, it.k + dt / 1.1); it.model.act(it.k); }
    if (!it.drag) { it.yaw += it.spin * dt; it.spin *= Math.pow(0.08, dt); if (!calm && Math.abs(it.spin) < 0.4) { const home = Math.round(it.yaw / (Math.PI * 2)) * Math.PI * 2; it.yaw += (home - it.yaw) * Math.min(1, dt * 1.5); } }
    const q = calm ? 0 : t + it.phase;
    it.holder.rotation.set(0.1 + Math.sin(q * 0.7) * 0.06, it.yaw + (Math.sin(q * 0.6) * 0.4 - 0.35) * (it.model.sway ?? 1), 0);
    // things on a shelf turn a little but do not float
    it.holder.position.y = it.shelf || it.model.still ? 0 : Math.sin(q * 1.1) * 0.06 * it.model.size;
    if (it.shelf) it.holder.rotation.x = 0.12;
    if (it.model.idle) it.model.idle(q);
    if (it.w > bw || it.h > bh) { bw = Math.max(bw, it.w); bh = Math.max(bh, it.h); renderer.setSize(bw, bh, false); }
    renderer.setViewport(0, 0, it.w, it.h); renderer.setScissor(0, 0, it.w, it.h); renderer.setScissorTest(true);
    renderer.clear(); renderer.render(it.scene, it.cam);
    if (renderer.getContext().isContextLost()) return;
    it.ctx.clearRect(0, 0, it.w, it.h);
    it.ctx.drawImage(renderer.domElement, 0, bh - it.h, it.w, it.h, 0, 0, it.w, it.h);
    it.dirty = false;
  }
  function loop(ms) {
    raf = 0; const dt = Math.min(0.05, (ms - last) / 1000 || 0.016); last = ms; let more = false;
    tick++;
    for (const it of items) if (it.seen && (!calm || it.dirty)) { const rest = it.shelf && !it.drag && it.k >= 1 && Math.abs(it.spin) < 0.4 && !it.dirty; if (rest && tick % 2 === it.odd) { more = true; continue; } draw(it, ms / 1000, rest ? dt * 2 : dt); more = more || !calm; }
    if (more && !document.hidden) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) kick(); });
  return items.length;
};
