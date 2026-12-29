// Crown 3D: one jewel per achievement. Built into assets/crown.js.
import { Scene, PerspectiveCamera, WebGLRenderer, Group, Mesh, Shape, Path, ExtrudeGeometry, TorusGeometry, CylinderGeometry, SphereGeometry, OctahedronGeometry, IcosahedronGeometry, MeshStandardMaterial, MeshPhysicalMaterial, DirectionalLight, PointLight, Raycaster, Vector2, Color, PMREMGenerator, NeutralToneMapping, DoubleSide } from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

window.createCrown = function (canvas, items, opts) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.75;
  const camera = new PerspectiveCamera(30, 1, 0.1, 50);

  const key = new DirectionalLight(0xfff1d6, 2.6); key.position.set(3, 5, 6); scene.add(key);
  const rim = new PointLight(0xff5c8a, 40); rim.position.set(-5, 2, -3); scene.add(rim);
  const rim2 = new PointLight(0x4cc9ff, 30); rim2.position.set(5, 0, -3); scene.add(rim2);

  const gold = new MeshStandardMaterial({ color: 0xf0b545, metalness: 1, roughness: 0.24, side: DoubleSide });
  const goldDeep = new MeshStandardMaterial({ color: 0xc98a2b, metalness: 1, roughness: 0.38, side: DoubleSide });
  const pearl = new MeshPhysicalMaterial({ color: 0xfff6ea, roughness: 0.22, clearcoat: 1 });

  const tilt = new Group(); scene.add(tilt);
  const crown = new Group(); tilt.add(crown);
  const R = 1.95, n = items.length;

  // Band
  const band = new Mesh(new CylinderGeometry(R, R * 0.97, 0.46, 96, 1, true), goldDeep); crown.add(band);
  for (const [y, r, t] of [[0.25, R, 0.06], [-0.25, R * 0.97, 0.075]]) {
    const ring = new Mesh(new TorusGeometry(r, t, 14, 120), gold); ring.rotation.x = Math.PI / 2; ring.position.y = y; crown.add(ring);
  }
  // Diamond row on the band, after the lozenge pattern of woven songket
  const m = n * 3;
  for (let i = 0; i < m; i++) {
    const a = (i / m) * Math.PI * 2;
    const d = new Mesh(new OctahedronGeometry(0.105), i % 3 ? gold : pearl);
    d.scale.set(1, 1.45, 0.5); d.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); d.rotation.y = a; crown.add(d);
  }

  const leaf = (w, h) => {
    const s = new Shape();
    s.moveTo(0, 0); s.bezierCurveTo(w * 0.35, 0, w * 0.62, h * 0.2, w * 0.5, h * 0.46);
    s.bezierCurveTo(w * 0.42, h * 0.68, w * 0.1, h * 0.74, 0, h);
    s.bezierCurveTo(-w * 0.1, h * 0.74, -w * 0.42, h * 0.68, -w * 0.5, h * 0.46);
    s.bezierCurveTo(-w * 0.62, h * 0.2, -w * 0.35, 0, 0, 0);
    return s;
  };
  const inner = (w, h, y) => {
    const p = new Path();
    p.moveTo(0, y); p.bezierCurveTo(w * 0.35, y, w * 0.6, y + h * 0.25, w * 0.48, y + h * 0.5);
    p.bezierCurveTo(w * 0.36, y + h * 0.75, w * 0.08, y + h * 0.78, 0, y + h);
    p.bezierCurveTo(-w * 0.08, y + h * 0.78, -w * 0.36, y + h * 0.75, -w * 0.48, y + h * 0.5);
    p.bezierCurveTo(-w * 0.6, y + h * 0.25, -w * 0.35, y, 0, y);
    return p;
  };

  const gems = [], pickables = [];
  items.forEach((it, i) => {
    // first item in front, the rest fan out to both sides
    const slot = i === 0 ? 0 : i % 2 ? (i + 1) / 2 : -i / 2;
    const a = (slot / n) * Math.PI * 2;
    const front = (Math.cos(a) + 1) / 2;
    const h = 0.95 + 1.35 * Math.pow(front, 1.6), w = Math.min(0.8, 10.4 / n);
    const holder = new Group(); holder.rotation.y = a; crown.add(holder);
    const spire = new Group(); spire.position.set(0, 0.24, R); spire.rotation.x = 0.17; holder.add(spire);
    const s = leaf(w, h); s.holes.push(inner(w * 0.82, h * 0.82, h * 0.055));
    const frame = new Mesh(new ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 20 }), gold);
    frame.position.z = -0.03; spire.add(frame);
    const stem = new Mesh(new CylinderGeometry(0.018, 0.026, h * 0.3, 8), gold); stem.position.y = h * 0.2; spire.add(stem);
    const mat = new MeshPhysicalMaterial({ color: it.color, roughness: 0.06, metalness: 0.35, clearcoat: 1, flatShading: true, emissive: it.color, emissiveIntensity: 0.38 });
    const gem = new Mesh(new IcosahedronGeometry(0.165 + 0.05 * front, 0), mat);
    gem.scale.set(0.95, 1.35, 0.7); gem.position.set(0, h * 0.43, 0.02); gem.userData = { i }; spire.add(gem);
    // filigree: collar round the jewel, scrolls either side, a second leaf above
    const collar = new Mesh(new TorusGeometry(0.2 + 0.05 * front, 0.016, 8, 40), gold); collar.scale.y = 1.4; collar.position.set(0, h * 0.43, 0.02); spire.add(collar);
    for (const sgn of [-1, 1]) {
      const c1 = new Mesh(new TorusGeometry(0.085, 0.014, 8, 28, Math.PI * 1.5), gold); c1.position.set(sgn * 0.13, h * 0.2, 0); c1.rotation.z = sgn > 0 ? -1.9 : 0.4; spire.add(c1);
      const c2 = new Mesh(new SphereGeometry(0.026, 12, 10), pearl); c2.position.set(sgn * 0.13, h * 0.2, 0.01); spire.add(c2);
    }
    const up = new Mesh(new OctahedronGeometry(0.055 + 0.02 * front), pearl); up.scale.set(0.8, 1.7, 0.6); up.position.set(0, h * 0.7, 0.01); spire.add(up);
    const tip = new Mesh(new SphereGeometry(0.036 + 0.018 * front, 20, 16), pearl); tip.position.y = h + 0.03; spire.add(tip);
    // small bud between two spires
    const bud = new Group(); bud.rotation.y = a + Math.PI / n; crown.add(bud);
    const st = new Mesh(new CylinderGeometry(0.02, 0.02, 0.36, 8), gold); st.position.set(0, 0.42, R); bud.add(st);
    const bl = new Mesh(new SphereGeometry(0.042, 16, 12), pearl); bl.position.set(0, 0.64, R); bud.add(bl);
    frame.userData = { i };
    pickables.push(gem, frame);
    gems.push({ a, gem, mat, color: new Color(it.color), on: 1, cur: 1 });
  });

  let rot = -0.35, target = rot, vel = 0, drag = null, moved = 0, hover = -1, auto = opts.autoplay, visible = true, raf = 0, last = 0;
  const grey = new Color(0x39405c), tmp = new Color();
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    const dist = Math.max(8.7, 9.4 / Math.min(1.35, camera.aspect));
    camera.position.set(0, 1.55, dist); camera.lookAt(0, 0.92, 0); camera.updateProjectionMatrix(); kick();
  }
  function frame(t) {
    raf = 0; const dt = Math.min(0.05, (t - last) / 1000 || 0.016); last = t;
    if (!drag) { if (auto && hover < 0) target += dt * 0.28; target += vel * dt; vel *= Math.pow(0.05, dt); }
    rot += (target - rot) * Math.min(1, dt * 9); crown.rotation.y = rot; tilt.rotation.x = 0.13;
    let busy = Math.abs(target - rot) > 0.0005 || Math.abs(vel) > 0.01;
    gems.forEach((g, i) => {
      if (Math.abs(g.on - g.cur) > 0.004) { g.cur += (g.on - g.cur) * Math.min(1, dt * 8); busy = true; }
      g.mat.color.copy(tmp.copy(grey).lerp(g.color, g.cur)); g.mat.emissive.copy(g.mat.color);
      g.mat.emissiveIntensity = i === hover ? 1 : 0.05 + 0.25 * g.cur;
      const k = (i === hover ? 1.3 : 1) * (0.8 + 0.2 * g.cur); g.gem.scale.set(0.95 * k, 1.35 * k, 0.7 * k);
    });
    renderer.render(scene, camera);
    if (visible && (busy || auto || drag)) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(frame); }
  const ray = new Raycaster(), pt = new Vector2();
  function pick(e) {
    const b = canvas.getBoundingClientRect();
    pt.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    ray.setFromCamera(pt, camera);
    const hit = ray.intersectObjects(pickables, false).find((x) => gems[x.object.userData.i].on);
    return hit ? hit.object.userData.i : -1;
  }
  canvas.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, t: target }; moved = 0; vel = 0; canvas.setPointerCapture(e.pointerId); kick(); });
  canvas.addEventListener("pointermove", (e) => {
    if (drag) { const d = e.clientX - drag.x; moved = Math.max(moved, Math.abs(d)); const nt = drag.t + d * 0.008; vel = (nt - target) * 30; target = nt; kick(); return; }
    const h = pick(e); if (h !== hover) { hover = h; canvas.style.cursor = h < 0 ? "grab" : "pointer"; opts.onHover(h); kick(); }
  });
  const end = (e) => { if (!drag) return; drag = null; vel = Math.max(-3, Math.min(3, vel)); if (e.type === "pointerup" && moved < 6) { vel = 0; const h = pick(e); if (h >= 0) opts.onSelect(h); } kick(); };
  canvas.addEventListener("pointerup", end); canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("pointerleave", () => { if (hover >= 0) { hover = -1; opts.onHover(-1); kick(); } });
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver((en) => { visible = en[0].isIntersecting; if (visible) kick(); }).observe(canvas);
  size();
  return {
    filter(fn, face) {
      gems.forEach((g, i) => (g.on = fn(i) ? 1 : 0));
      const g = face && gems.find((x) => x.on);
      // shortest way round to bring the first matching jewel to the front
      if (g) { vel = 0; const d = -g.a - target; target += d - Math.round(d / (Math.PI * 2)) * Math.PI * 2; }
      kick();
    },
    play(v) { auto = v; kick(); },
    turn(d) { target += d; kick(); }
  };
};
