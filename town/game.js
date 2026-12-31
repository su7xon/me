/* ==========================================================================
   Ayush का Nagar: a small 3D town to walk around in.
   Loaded by start.js the first time somebody enters, together with three.js
   and pics.js. Shops, signs and cards are read from the same data as the rooms,
   so editing a project in script.js changes the town too. (The pictures on the
   buildings are packed in pics.js.)

   x runs east, z runs south. You start at the south gate, looking north.
   ========================================================================== */
window.TOWN_GAME = function (ui) {
  'use strict';
  const T = THREE;
  const PF = window.PORTFOLIO;
  const PICS = window.TOWN_PICS;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer: coarse)').matches;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const { PI, sin, cos, hypot, abs, max, min, exp, floor } = Math;
  const clamp = (v, a, b) => max(a, min(b, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const turn = (a, b) => Math.atan2(sin(b - a), cos(b - a)); // shortest way round
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const strip = (s) => { const d = document.createElement('div'); d.innerHTML = s; return d.textContent; };

  /* ------------------------------------------------------------------------
     THE LAND
     ------------------------------------------------------------------------ */
  const EDGE = 64;
  const LAKE = { x: 36, z: 39, rx: 21, rz: 17 };
  const HILL = { x: -42, z: -38, h: 7, s: 8.5 };
  const DOCK = [[13, 31, 36.6, 39.4], [30, 36, 34, 42]]; // x from, x to, z from, z to
  const lakeAt = (x, z) => hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz);
  const onDock = (x, z) => DOCK.some(([a, b, c, d]) => x > a && x < b && z > c && z < d);
  function land(x, z) {
    const d2 = (x - HILL.x) ** 2 + (z - HILL.z) ** 2;
    const r = hypot(x, z);
    return HILL.h * exp(-d2 / (2 * HILL.s ** 2)) + (r > 67 ? (r - 67) * 0.32 : 0) - 2.4 * smooth(1.04, 0.72, lakeAt(x, z));
  }
  const floorAt = (x, z) => (onDock(x, z) ? 0.42 : land(x, z));
  const floorHere = (x, z) => { // the floor you are standing on: a venue's upper floor counts, the town's ground otherwise
    if (!inside) return floorAt(x, z);
    const u = inside.upper;
    return u && x > u.x1 && x < u.x2 && z > u.z1 && z < u.z2 ? u.y : 0;
  };

  const ROADS = [
    { w: 5.4, p: [[0, 58], [0, 11]] },
    { w: 5.4, p: [[-10, 0], [-57, 0]] },
    { w: 5.4, p: [[10, 0], [57, 0]] },
    { w: 5.4, p: [[0, -10], [0, -33]] },
    { w: 2.6, p: [[-54, -2], [-54, -18.6]] },
    { w: 2.6, p: [[2, 30.5], [6, 30.5]] },
    { w: 2.6, p: [[2, 38], [14, 38]] },
    { w: 2.6, p: [[-2, 31], [-9, 31]] },
    { w: 2.6, p: [[2, -21], [44, -21]] },
    { w: 2.6, p: [[-2, -18], [-13, -19], [-23, -24], [-32, -30], [-42, -38]] }
  ];
  function roadGap(x, z) { // distance to the nearest road edge
    let best = hypot(x, z) - 11.5;
    for (const { w, p } of ROADS) for (let i = 1; i < p.length; i++) {
      const [ax, az] = p[i - 1], [bx, bz] = p[i];
      const t = clamp(((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2), 0, 1);
      best = min(best, hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t) - w / 2);
    }
    return best;
  }

  /* ------------------------------------------------------------------------
     DRAWING KIT: many simple shapes are merged into one mesh, and a second
     copy pushed outwards along the normals gives the ink outline.
     ------------------------------------------------------------------------ */
  const steps = new T.DataTexture(new Uint8Array([118, 196, 255]), 3, 1, T.RedFormat);
  steps.minFilter = steps.magFilter = T.NearestFilter;
  steps.needsUpdate = true;
  const toon = new T.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
  const ink = new T.MeshBasicMaterial({ color: '#33202f', side: T.BackSide });
  ink.onBeforeCompile = (s) => {
    s.vertexShader = 'attribute vec3 soft;\n' + s.vertexShader.replace('#include <begin_vertex>',
      'vec3 transformed = position; transformed += soft * clamp(-(modelViewMatrix * vec4(position, 1.0)).z * 0.0021, 0.012, 0.085);');
  };
  const glow = new T.MeshBasicMaterial({ color: '#ffd27a' });

  const shapes = {};
  function shape(key, make) {
    if (shapes[key]) return shapes[key];
    let g = make();
    if (g.index) g = g.toNonIndexed();
    if (!g.attributes.normal) g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal, sums = {};
    const id = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
    for (let i = 0; i < p.count; i++) {
      const s = sums[id(i)] || (sums[id(i)] = { v: new T.Vector3(), seen: new Set() });
      const k = `${n.getX(i).toFixed(2)},${n.getY(i).toFixed(2)},${n.getZ(i).toFixed(2)}`;
      if (!s.seen.has(k)) { s.seen.add(k); s.v.add(new T.Vector3(n.getX(i), n.getY(i), n.getZ(i))); }
    }
    const soft = [];
    for (let i = 0; i < p.count; i++) { const v = sums[id(i)].v.clone().normalize(); soft.push(v.x, v.y, v.z); }
    return (shapes[key] = { p: p.array, n: n.array, s: soft, count: p.count });
  }
  const BOX = () => shape('box', () => new T.BoxGeometry(1, 1, 1));
  const CYL = (k = 1, seg = 12) => shape(`cyl${k}/${seg}`, () => new T.CylinderGeometry(k, 1, 1, seg));
  const CONE = (seg = 8) => shape(`cone${seg}`, () => new T.ConeGeometry(1, 1, seg));
  const BALL = (d = 1) => shape(`ball${d}`, () => {
    const g = new T.IcosahedronGeometry(1, d);
    g.setAttribute('normal', g.attributes.position.clone());
    return g;
  });
  const GABLE = () => shape('gable', () => {
    const g = new T.BufferGeometry(), a = [-0.5, 0, 0.5], b = [0.5, 0, 0.5], c = [0, 1, 0.5], d = [-0.5, 0, -0.5], e = [0.5, 0, -0.5], f = [0, 1, -0.5];
    g.setAttribute('position', new T.Float32BufferAttribute([a, b, c, e, d, f, b, e, f, b, f, c, d, a, c, d, c, f, d, e, b, d, b, a].flat(), 3));
    g.computeVertexNormals();
    return g;
  });
  const CUP = () => shape('cup', () => new T.LatheGeometry(
    [[0, 0], [0.42, 0], [0.42, 0.1], [0.14, 0.2], [0.11, 0.42], [0.3, 0.55], [0.5, 0.8], [0.56, 1.15], [0.5, 1.15], [0.42, 0.85], [0, 0.65]].map(([x, y]) => new T.Vector2(x, y)), 14));
  const RING = () => shape('ring', () => new T.TorusGeometry(1, 0.16, 6, 14));

  class Kit {
    constructor() { this.m = new T.Matrix4(); this.a = { p: [], n: [], c: [] }; this.o = { p: [], s: [] }; this.g = []; }
    at(x, y, z, ry, fn) { // draw inside a moved and turned space
      const keep = this.m;
      this.m = keep.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(x, y, z));
      fn();
      this.m = keep;
    }
    put(s, color, x, y, z, sx, sy, sz, { ry = 0, rx = 0, rz = 0, line = true, lit = false } = {}) {
      const m = this.m.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, 'YXZ')), new T.Vector3(sx, sy, sz)));
      const nm = new T.Matrix3().getNormalMatrix(m), v = new T.Vector3(), c = new T.Color(color);
      for (let i = 0; i < s.count; i++) {
        v.fromArray(s.p, i * 3).applyMatrix4(m);
        if (lit) { this.g.push(v.x, v.y, v.z); continue; }
        this.a.p.push(v.x, v.y, v.z);
        if (line) this.o.p.push(v.x, v.y, v.z);
        v.fromArray(s.n, i * 3).applyMatrix3(nm).normalize();
        this.a.n.push(v.x, v.y, v.z);
        this.a.c.push(c.r, c.g, c.b);
        if (line) { v.fromArray(s.s, i * 3).applyMatrix3(nm).normalize(); this.o.s.push(v.x, v.y, v.z); }
      }
    }
    // x and z are centres, y is the bottom
    box(c, x, y, z, w, h, d, o) { this.put(BOX(), c, x, y + h / 2, z, w, h, d, o); }
    tube(c, x, y, z, r, h, o = {}) { this.put(CYL(o.top ?? 1, o.seg ?? 12), c, x, y + h / 2, z, r, h, r, o); }
    cone(c, x, y, z, r, h, o = {}) { this.put(CONE(o.seg ?? 8), c, x, y + h / 2, z, r, h, r, o); }
    ball(c, x, y, z, r, o = {}) { this.put(BALL(o.fine ? 2 : 1), c, x, y, z, r * (o.wx ?? 1), r * (o.wy ?? 1), r * (o.wz ?? 1), o); }
    gable(c, x, y, z, w, h, d, o) { this.put(GABLE(), c, x, y, z, w, h, d, o); }
    cup(c, x, y, z, k, o) {
      this.put(CUP(), c, x, y, z, k, k, k, o);
      this.put(RING(), c, x - 0.6 * k, y + 0.88 * k, z, 0.2 * k, 0.22 * k, 0.3 * k, o);
      this.put(RING(), c, x + 0.6 * k, y + 0.88 * k, z, 0.2 * k, 0.22 * k, 0.3 * k, o);
    }
    build(shadow = true) {
      const out = new T.Group(), f = (a) => new T.Float32BufferAttribute(a, 3);
      if (this.a.p.length) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', f(this.a.p)); g.setAttribute('normal', f(this.a.n)); g.setAttribute('color', f(this.a.c));
        const mesh = new T.Mesh(g, toon);
        mesh.castShadow = mesh.receiveShadow = shadow;
        out.add(mesh);
      }
      if (this.o.p.length) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', f(this.o.p)); g.setAttribute('soft', f(this.o.s));
        out.add(new T.Mesh(g, ink));
      }
      if (this.g.length) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', f(this.g));
        out.add(new T.Mesh(g, glow));
      }
      return out;
    }
  }
  const model = (fn) => { const k = new Kit(); fn(k); return k.build(false); };

  /* Flat pictures and signs: two textures, two meshes */
  class Flats {
    constructor() { this.p = []; this.uv = []; }
    add(kit, [x, y, w, h], size, px, py, pz, ry, pw, ph) {
      const m = kit.m.clone().multiply(new T.Matrix4().makeRotationY(ry).setPosition(px, py, pz)), v = new T.Vector3();
      const u0 = x / size, u1 = (x + w) / size, v0 = 1 - (y + h) / size, v1 = 1 - y / size;
      for (const [a, b, u, t] of [[-1, -1, u0, v0], [1, -1, u1, v0], [1, 1, u1, v1], [-1, -1, u0, v0], [1, 1, u1, v1], [-1, 1, u0, v1]]) {
        v.set(a * pw / 2, b * ph / 2, 0).applyMatrix4(m);
        this.p.push(v.x, v.y, v.z); this.uv.push(u, t);
      }
    }
    build(map) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2));
      return new T.Mesh(g, new T.MeshBasicMaterial({ map }));
    }
  }
  const SIGN = 2048;
  const signCanvas = Object.assign(document.createElement('canvas'), { width: SIGN, height: SIGN });
  const pen = signCanvas.getContext('2d');
  const shelf = { x: 0, y: 0, h: 0 };
  function lettering(text, w, h, bg, fg, { font = '700 {}px Onest, sans-serif', px = 78, fill = 0.56, sub = '' } = {}) {
    const W = Math.round(w * px), H = Math.round(h * px);
    if (shelf.x + W > SIGN) { shelf.x = 0; shelf.y += shelf.h + 4; shelf.h = 0; }
    const at = [shelf.x, shelf.y, W, H];
    shelf.x += W + 4; shelf.h = max(shelf.h, H);
    pen.fillStyle = bg; pen.fillRect(...at);
    pen.fillStyle = fg; pen.textAlign = 'center'; pen.textBaseline = 'middle';
    const line = (str, size, y) => {
      pen.font = font.replace('{}', size);
      const wide = pen.measureText(str).width;
      if (wide > W * 0.88) pen.font = font.replace('{}', (size * W * 0.88) / wide);
      pen.fillText(str, at[0] + W / 2, at[1] + y);
    };
    line(text, H * (sub ? fill * 0.8 : fill), H * (sub ? 0.38 : 0.53));
    if (sub) line(sub, H * 0.22, H * 0.78);
    return at;
  }

  /* ------------------------------------------------------------------------
     BUILDING THE TOWN
     ------------------------------------------------------------------------ */
  const scene = new T.Scene();
  const town = new Kit(), pics = new Flats(), signs = new Flats();
  const walls = [];   // things you cannot walk through: { x, z, w, d, h } or { x, z, r, h }
  const places = [];  // things you can open
  const doors = [];   // the ways into shops, lab and cafe; the rooms behind them are in rooms.js
  const homes = [];   // every house, with its doorstep: townsfolk walk home to these at night
  const lamps = [];   // pools of light at night
  const block = (x, z, w, d, h = 4) => walls.push({ x, z, w: w / 2, d: d / 2, h });
  const post = (x, z, r, h = 2) => walls.push({ x, z, r, h });
  const pic = (key, x, y, z, ry, w, h) => pics.add(town, PICS.at[key], 2048, x, y, z, ry, w, h);
  const sign = (text, x, y, z, ry, w, h, bg, fg, o) => signs.add(town, lettering(text, w, h, bg, fg, o), SIGN, x, y, z, ry, w, h);
  const place = (x, z, r, verb, name, card) => places.push({ x, z, r, verb, name, card });

  /* --- ground, roads, square --- */
  {
    const g = new T.PlaneGeometry(220, 220, 150, 150).rotateX(-PI / 2).toNonIndexed(), p = g.attributes.position, col = [];
    const shades = ['#93b65a', '#8db056', '#99bb60'].map((c) => new T.Color(c)), sand = new T.Color('#ecd9a4'), rock = new T.Color('#74984f');
    for (let i = 0; i < p.count; i++) p.setY(i, land(p.getX(i), p.getZ(i)));
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3, z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
      const c = lakeAt(x, z) < 1.09 ? sand : hypot(x, z) > 74 ? rock : shades[floor((sin(x * 0.21) + cos(z * 0.17 + x * 0.05) + 2) * 0.74) % 3];
      for (let k = 0; k < 3; k++) col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    const m = new T.Mesh(g, toon);
    m.receiveShadow = true;
    scene.add(m);
  }
  function ribbon(points, w, lift, color) {
    const pos = [], up = [], line = [];
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1], [bx, bz] = points[i], n = max(1, Math.ceil(hypot(bx - ax, bz - az) / 1.2));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) line.push([mix(ax, bx, k / n), mix(az, bz, k / n)]);
    }
    const edge = line.map(([x, z], i) => {
      const [ax, az] = line[max(0, i - 1)], [bx, bz] = line[min(line.length - 1, i + 1)], l = hypot(bx - ax, bz - az);
      const nx = -(bz - az) / l * w / 2, nz = (bx - ax) / l * w / 2;
      return [[x + nx, land(x + nx, z + nz) + lift, z + nz], [x - nx, land(x - nx, z - nz) + lift, z - nz]];
    });
    for (let i = 1; i < edge.length; i++) {
      const [a, b] = edge[i - 1], [c, d] = edge[i];
      pos.push(...a, ...c, ...b, ...b, ...c, ...d);
      for (let k = 0; k < 6; k++) up.push(0, 1, 0);
    }
    flat(pos, up, color);
  }
  function flat(pos, up, color) {
    const g = new T.BufferGeometry(), c = new T.Color(color), col = [];
    for (let i = 0; i < pos.length; i += 3) col.push(c.r, c.g, c.b);
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(up, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    const m = new T.Mesh(g, toon);
    m.receiveShadow = true;
    scene.add(m);
  }
  function disc(x, z, r, lift, color, seg = 48) {
    const pos = [], up = [];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * PI * 2, b = ((i + 1) / seg) * PI * 2;
      pos.push(x, lift, z, x + sin(a) * r, lift, z + cos(a) * r, x + sin(b) * r, lift, z + cos(b) * r);
      for (let k = 0; k < 3; k++) up.push(0, 1, 0);
    }
    flat(pos, up, color);
  }
  ROADS.forEach(({ w, p }) => { ribbon(p, w + 0.7, 0.04, '#8a6a58'); });
  disc(0, 0, 11.9, 0.055, '#8a6a58');
  ROADS.forEach(({ w, p }) => { ribbon(p, w, 0.07, w > 3 ? '#e9d3b4' : '#e2bd8c'); });
  disc(0, 0, 11.5, 0.085, '#f0dcc0');
  disc(0, 0, 8.6, 0.1, '#e8a274');
  disc(0, 0, 8.1, 0.115, '#f0dcc0');
  disc(0, 0, 4.4, 0.13, '#e8a274');
  ROADS.filter((r) => r.w > 3).forEach(({ p: [[ax, az], [bx, bz]] }) => { // centre dashes
    const n = floor(hypot(bx - ax, bz - az) / 3);
    for (let i = 1; i < n; i++) {
      const x = mix(ax, bx, i / n), z = mix(az, bz, i / n), dx = (bx - ax) / hypot(bx - ax, bz - az) * 0.6, dz = (bz - az) / hypot(bx - ax, bz - az) * 0.6;
      ribbon([[x - dx, z - dz], [x + dx, z + dz]], 0.2, 0.09, '#fff6e6');
    }
  });

  /* --- pieces used many times --- */
  function lamp(x, z) {
    town.at(x, land(x, z), z, 0, () => {
      town.tube('#33404f', 0, 0, 0, 0.16, 0.3);
      town.tube('#33404f', 0, 0, 0, 0.07, 3.1, { seg: 6 });
      town.ball('#fff', 0, 3.3, 0, 0.27, { lit: true });
      town.cone('#33404f', 0, 3.5, 0, 0.36, 0.26);
    });
    post(x, z, 0.2, 3);
    lamps.push([x, z, 4.6]);
  }
  const leafy = []; // tree crowns, so the camera can step in front of them
  function pine(x, z, k) {
    leafy.push({ x, z, r: 1.25 * k, lo: 0.8 * k, hi: 4.6 * k });
    town.at(x, land(x, z) - 0.1, z, rnd() * 3, () => {
      const c = ['#2f7d5b', '#3a8a5c', '#28704f'][floor(rnd() * 3)];
      town.tube('#7a5040', 0, 0, 0, 0.17 * k, 0.9 * k, { seg: 6, line: false });
      town.cone(c, 0, 0.7 * k, 0, 1.15 * k, 1.6 * k, { seg: 7 });
      town.cone(c, 0, 1.6 * k, 0, 0.9 * k, 1.4 * k, { seg: 7 });
      town.cone(c, 0, 2.4 * k, 0, 0.6 * k, 1.3 * k, { seg: 7 });
    });
  }
  function buransh(x, z, k) { // rhododendron, the red-flowering tree of these hills
    leafy.push({ x, z, r: 1.15 * k, lo: 1.1 * k, hi: 3.4 * k });
    town.at(x, land(x, z) - 0.1, z, rnd() * 3, () => {
      const c = rnd() < 0.45 ? '#e8543f' : '#6fae4d';
      town.tube('#7a5040', 0, 0, 0, 0.16 * k, 1.6 * k, { seg: 6 });
      town.ball(c, 0, 2.1 * k, 0, 0.95 * k);
      town.ball(c, 0.6 * k, 1.8 * k, 0.3 * k, 0.6 * k);
      town.ball(c, -0.55 * k, 1.85 * k, -0.3 * k, 0.65 * k);
    });
  }
  function windows(x, y, z, n, gap, w = 0.75, h = 0.95) {
    for (let i = 0; i < n; i++) {
      const at = x + (i - (n - 1) / 2) * gap;
      town.box('#fff4e2', at, y - 0.08, z, w + 0.2, h + 0.18, 0.1);
      town.box('#fff', at, y, z + 0.04, w, h, 0.08, { lit: true });
      town.box('#8a5a44', at, y, z + 0.09, 0.06, h, 0.04, { line: false });
    }
  }
  function awning(x, y, z, w, a, b) {
    const n = Math.round(w / 0.7), s = w / n;
    for (let i = 0; i < n; i++) town.box(i % 2 ? a : b, x + (i - (n - 1) / 2) * s, y, z + 0.6, s, 0.1, 1.4, { rx: 0.36, line: false });
    town.box(a, x, y - 0.32, z + 1.24, w, 0.16, 0.08);
  }
  function house(x, z, ry, wall, roof, tall = 3.2, w = 6, d = 5) {
    town.at(x, land(x, z), z, ry, () => {
      town.box('#b9a48e', 0, -0.4, 0, w + 0.4, 0.7, d + 0.4);
      town.box(wall, 0, 0.3, 0, w, tall, d);
      town.gable(roof, 0, tall + 0.3, 0, w + 1, 1.9, d + 1);
      town.box('#7d4a3a', 0, 0.3, d / 2, 1.1, 1.9, 0.14);
      windows(-w * 0.31, 1.3, d / 2, 1, 1); windows(w * 0.31, 1.3, d / 2, 1, 1);
      if (tall > 4) windows(0, 3.4, d / 2, 3, w * 0.31);
      town.box('#a4552c', w * 0.28, tall + 0.9, -0.6, 0.6, 1.6, 0.6);
      if ([0, 5, 8].includes(homes.length)) { // the three homes you can step into say so on the wall
        town.box('#24324e', w * 0.31, 0.45, d / 2 + 0.12, 2.3, 0.6, 0.1);
        sign('ANDAR GHAR HAI · E DABAO', w * 0.31, 0.75, d / 2 + 0.2, 0, 2.2, 0.5, '#24324e', '#ffd84d');
      }
    });
    const side = abs(sin(ry)) > 0.7;
    block(x, z, side ? d + 0.5 : w + 0.5, side ? w + 0.5 : d + 0.5, tall + 2);
    homes.push({
      x, z, ry, w, d, tall,
      doorX: x + sin(ry) * d / 2, doorZ: z + cos(ry) * d / 2,                 // the door face (local +z, turned by ry)
      stepX: x + sin(ry) * (d / 2 + 1.7), stepZ: z + cos(ry) * (d / 2 + 1.7)  // where you stand to knock
    });
  }
  function string(ax, ay, az, bx, by, bz, colors, step = 0.75) { // a line of little flags
    const n = Math.round(hypot(bx - ax, bz - az) / step);
    let px = ax, py = ay, pz = az;
    for (let i = 1; i <= n; i++) {
      const t = i / n, x = mix(ax, bx, t), z = mix(az, bz, t), y = mix(ay, by, t) - sin(t * PI) * 0.9;
      const l = hypot(x - px, y - py, z - pz), ry = Math.atan2(x - px, z - pz);
      town.put(BOX(), '#5a4038', (x + px) / 2, (y + py) / 2, (z + pz) / 2, 0.03, 0.03, l, { ry, rx: -Math.asin((y - py) / l), line: false });
      if (i < n) town.put(CONE(3), colors[i % colors.length], x, y - 0.24, z, 0.24, 0.46, 0.05, { rx: PI, ry: ry + PI / 2, line: false });
      px = x; py = y; pz = z;
    }
  }

  /* --- south gate --- */
  town.at(0, 0, 43, 0, () => {
    for (const s of [-1, 1]) {
      town.box('#b9a48e', s * 4.4, 0, 0, 1.7, 0.6, 1.7);
      town.box('#f2672a', s * 4.4, 0.6, 0, 1.2, 4.6, 1.2);
      town.box('#fff4e2', s * 4.4, 4.2, 0, 1.4, 0.3, 1.4);
      town.cup('#f7c843', s * 4.4, 5.2, 0, 0.9);
    }
    town.box('#22304a', 0, 4.8, 0, 9.2, 1.7, 0.5);
    town.gable('#a4552c', 0, 6.5, 0, 10.4, 1.1, 1.5);
    sign('Ayush का Nagar', 0, 5.86, 0.27, 0, 7.4, 0.95, '#22304a', '#ffd84d', { font: '800 {}px "Baloo 2", sans-serif', fill: 0.86 });
    sign('Population 102', 0, 5.14, 0.27, 0, 7.4, 0.48, '#22304a', '#f4f0eb', { fill: 0.62 });
    sign('Come back soon', 0, 5.65, -0.27, PI, 7.4, 1.1, '#22304a', '#ffd84d');
  });
  block(-4.4, 43, 1.7, 1.7); block(4.4, 43, 1.7, 1.7);
  string(-4.4, 4.2, 43.7, -9, 3, 47, ['#f2672a', '#ffd84d', '#3d5bff', '#19a974']);
  string(4.4, 4.2, 43.7, 9, 3, 47, ['#f2672a', '#ffd84d', '#3d5bff', '#19a974']);
  town.tube('#7a5040', -9, 0, 47, 0.1, 3.1, { seg: 6 }); town.tube('#7a5040', 9, 0, 47, 0.1, 3.1, { seg: 6 });

  /* --- the cup in the square --- */
  town.tube('#b9a48e', 0, 0, 0, 2.7, 0.35, { seg: 8 });
  town.tube('#fff4e2', 0, 0.35, 0, 2.1, 1.5, { seg: 8, top: 0.9 });
  town.tube('#b9a48e', 0, 1.85, 0, 2.15, 0.25, { seg: 8 });
  post(0, 0, 2.9, 6);
  for (let i = 0; i < 4; i++) {
    const a = PI / 4 + (i * PI) / 2;
    town.at(sin(a) * 9.6, 0, cos(a) * 9.6, a + PI, () => { // benches
      town.box('#a4552c', 0, 0.5, 0, 2.3, 0.14, 0.75); town.box('#a4552c', 0, 0.75, -0.36, 2.3, 0.6, 0.12);
      town.box('#33404f', -0.9, 0, 0, 0.14, 0.5, 0.6); town.box('#33404f', 0.9, 0, 0, 0.14, 0.5, 0.6);
    });
    post(sin(a) * 9.6, cos(a) * 9.6, 1, 1);
    lamp(sin(a + 0.32) * 10.6, cos(a + 0.32) * 10.6);
  }

  /* --- bazaar: one shop per live site --- */
  const web = PF.rooms.web.projects.map((p, i) => ({ ...p, i }));
  const PAINT = [['#f3b6a5', '#8d2531', '#c8323a'], ['#ffe08a', '#b3341f', '#d8432b'], ['#cdb7f0', '#5a3d94', '#7b52c7'], ['#e9c7a0', '#5a2f24', '#7d2430'], ['#b8d8d0', '#1f4a4a', '#23262b'], ['#f7c1cf', '#8a2442', '#a33352'], ['#dfe3e6', '#3a3f47', '#b61f28'], ['#bfe3ef', '#24617a', '#2f8aa0']];
  web.filter((p) => p.live).slice(0, 8).forEach((p, n) => {
    const x = -19 - floor(n / 2) * 9.2, north = n % 2 === 0, [wall, roof, trim] = PAINT[n], tall = [5.6, 6.2, 5.9, 5.5][(n * 3) % 4];
    town.at(x, 0, north ? -8.9 : 8.9, north ? 0 : PI, () => {
      town.box('#b9a48e', 0, 0, 0.2, 8, 0.25, 6.6);
      town.box(wall, 0, 0.25, 0, 7.4, tall, 5.6);
      if (n % 3 === 1) { town.box(roof, 0, tall + 0.25, 0, 8, 0.5, 6.2); town.box(wall, 0, tall + 0.75, -0.6, 3, 1.3, 2.6); town.gable(roof, 0, tall + 2.05, -0.6, 3.6, 0.9, 3.1); }
      else town.gable(roof, 0, tall + 0.25, 0, 8.3, 2, 6.5);
      town.box('#33202f', 0, 2.72, 2.82, 5.3, 3.24, 0.12);
      pic(`web${p.i}`, 0, 4.34, 2.9, 0, 5, 2.96);
      awning(0, 2.62, 2.75, 7.2, trim, '#fff4e2');
      town.box('#7d4a3a', 2.3, 0.25, 2.8, 1.2, 1.95, 0.12); town.box('#fff', 2.3, 1.1, 2.85, 0.7, 0.8, 0.1, { lit: true });
      town.box('#33202f', 1.25, 2.26, 4.24, 0.07, 0.75, 0.07, { line: false }); town.box('#33202f', 3.35, 2.26, 4.24, 0.07, 0.75, 0.07, { line: false });
      town.box(trim, 2.3, 1.64, 4.26, 2.85, 0.62, 0.1);
      sign('ANDAR DEMO ROOM HAI · E', 2.3, 1.95, 4.34, 0, 2.75, 0.54, trim, '#fff');
      town.box('#fff', -1, 0.75, 2.8, 4, 1.4, 0.1, { lit: true });
      for (const w of [-3.05, -1, 1.05]) town.box(trim, w, 0.7, 2.86, 0.12, 1.5, 0.08, { line: false });
      town.box(trim, -1, 0.55, 2.95, 4.3, 0.2, 0.4);
      town.box(trim, 0, 0.35, 5.2, 0.12, 0.7, 0.12); town.box(trim, 0, 0.95, 5.2, 3.5, 0.82, 0.16); // name board by the kerb
      sign(p.name, 0, 1.36, 5.29, 0, 3.3, 0.66, trim, '#fff');
      town.tube('#c9774d', -3.3, 0.25, 3.6, 0.32, 0.5); town.ball('#4c9a4f', -3.3, 1.05, 3.6, 0.45);
    });
    block(x, north ? -8.9 : 8.9, 7.8, 6, tall + 2);
    post(x, north ? -3.7 : 3.7, 0.45, 1);
    const s = north ? 1 : -1;
    place(x - 2.1 * s, -3.1 * s, 1.5, 'Open', `${p.name}, the real site`, () => projectCard(p));
    doors.push({ kind: 'shop', p, x: x + 2.1 * s, z: -4.7 * s, home: { stepX: x + 2.3 * s, stepZ: -4.6 * s, ry: north ? 0 : PI } });
  });
  [-14.4, -23.6, -32.8, -42].forEach((x, i) => {
    lamp(x, -3.9); lamp(x, 3.9);
    if (i < 4) string(x, 5.4, -6, x - 4.6, 5.4, 6, ['#f2672a', '#ffd84d', '#ff6fae', '#19a974', '#3d5bff']);
  });

  /* --- AI lab --- */
  town.at(-61, 0, 0, PI / 2, () => {
    town.box('#b9a48e', 0, 0, 0, 19, 0.3, 7);
    town.box('#24324e', 0, 0.3, 0, 18, 6, 6);
    town.box('#f2672a', 0, 6.3, 0, 18.8, 0.5, 6.8);
    town.ball('#dfe9ee', -5.4, 6.8, -0.4, 2.2, { fine: true }); town.box('#f2672a', -5.4, 7.6, 1.4, 0.5, 1.6, 0.6, { rx: -0.6 });
    town.tube('#dfe9ee', 5.4, 6.8, 0, 0.1, 2.6, { seg: 6 }); town.cone('#fff4e2', 5.4, 9, 0.4, 1.1, 0.7, { rx: 1.9 });
    sign('AI Lab', 0, 7.5, 0.1, 0, 5, 1.2, '#f2672a', '#1a1818'); town.box('#f2672a', 0, 6.8, 0, 5.3, 1.4, 0.14);
    PF.rooms.ai.projects.slice(0, 3).forEach((p, i) => {
      const x = (i - 1) * 5.7;
      town.box('#33202f', x, 2, 3.02, 5.1, 3.1, 0.12);
      pic(`ai${i}`, x, 3.55, 3.1, 0, 4.8, 2.84);
      if (i === 1) { // the way in, under the middle screen
        town.box('#f2672a', 0, 0.3, 3.05, 3.2, 1.7, 0.2); town.box('#fff', 0, 0.3, 3.12, 2.6, 1.55, 0.14, { lit: true }); town.box('#24324e', 0, 0.3, 3.2, 0.08, 1.55, 0.06, { line: false });
        town.box('#24324e', 0, 0.95, 3.16, 3.3, 1.1, 0.08);
        sign('MISSION CONTROL ANDAR HAI · E', 0, 1.5, 3.24, 0, 3.2, 0.85, '#24324e', '#ffd84d');
        return;
      }
      sign(p.name, x, 1.45, 3.08, 0, 4.6, 0.72, '#fff4e2', '#24324e');
      place(-55.6, -x, 2.3, 'Open', p.name, () => projectCard(p, 'ai'));
    });
  });
  block(-61, 0, 7, 19, 7);
  doors.push({ kind: 'lab', x: -55.9, z: 0, home: { stepX: -55.4, stepZ: 0, ry: PI / 2 } });

  /* --- app park: phones as tall as houses --- */
  PF.rooms.app.projects.slice(0, 5).forEach((p, i) => {
    const x = 19 + i * 8.4;
    town.at(x, 0, -8.2, 0, () => {
      town.tube('#b9a48e', 0, 0, 0.2, 2.9, 0.35, { seg: 10 });
      town.box('#e4e0db', 0, 0.3, 0, 4, 8.1, 0.62);
      town.box('#15131a', 0, 0.45, 0.06, 3.74, 7.8, 0.6);
      pic(`app${i}`, 0, 4.36, 0.38, 0, 3.46, 7.4);
      town.box('#15131a', 0, 7.78, 0.42, 1, 0.22, 0.06, { line: false });
      sign(p.name, 0, 0.98, 2.35, 0, 3.4, 0.62, p.iconBg, '#fff'); town.box(p.iconBg, 0, 0.6, 2.26, 3.6, 0.76, 0.14); town.box('#33404f', 0, 0.1, 2.26, 0.14, 0.6, 0.12);
    });
    block(x, -8.2, 4.2, 1.2, 8); post(x, -5.9, 0.5, 1);
    lamps.push([x, -5, 4.2]);
    place(x, -4.6, 3.4, 'Open', p.name, () => projectCard(p, 'app', i));
  });
  /* --- design studio: three big screens --- */
  PF.rooms.uiux.projects.slice(0, 3).forEach((p, i) => {
    const x = 21.5 + i * 11.5;
    town.at(x, 0, 9, PI, () => {
      town.tube('#b9a48e', 0, 0, 0, 2.4, 0.3, { seg: 10 });
      town.box('#c9c4bd', 0, 0.3, 0, 1.3, 1.5, 0.5);
      town.box('#1d1a20', 0, 1.7, 0, 8, 5, 0.6);
      pic(`ui${i}`, 0, 4.2, 0.33, 0, 7.6, 4.56);
      town.box(p.iconBg, 0, 1.95, -0.31, 7.5, 4.5, 0.1); sign(p.name, 0, 4.2, -0.37, PI, 6.6, 1.3, p.iconBg, '#fff'); // the back faces the gate
      sign(p.name, 0, 1.05, 1.9, 0, 5, 0.66, p.iconBg, '#fff'); town.box(p.iconBg, 0, 0.66, 1.81, 5.2, 0.8, 0.14); town.box('#33404f', 0, 0.1, 1.81, 0.14, 0.6, 0.12);
    });
    block(x, 9, 8, 1.2, 6); post(x, 7.1, 0.6, 1);
    lamps.push([x, 5.4, 4.4]);
    place(x, 5.6, 3.8, 'Open', p.name, () => projectCard(p, 'ui', i));
  });
  [15.7, 27.2, 38.8, 50.4].forEach((x) => { lamp(x, 3.9); });

  /* --- hall of wins --- */
  const wins = [...document.querySelectorAll('.hall__list li')].map((li, i) => ({
    i, img: li.querySelector('img').getAttribute('src'), result: li.querySelector('.hall__result').textContent,
    name: li.querySelector('h3').textContent, text: li.querySelector('.hall__text p:last-child').textContent
  }));
  town.at(0, 0, -43, 0, () => {
    town.box('#b9a48e', 0, 0, 1.6, 40, 0.3, 14); town.box('#d8c4aa', 0, 0.3, 1.2, 38.6, 0.2, 12.6);
    town.box('#f7e6cf', 0, 0.5, -1, 36, 7, 6);
    town.box('#a4552c', 0, 7.5, 0.6, 38.4, 0.7, 10.4);
    town.gable('#f2672a', 0, 8.2, 0.6, 39, 3.4, 10.8);
    town.box('#fff4e2', 0, 8.35, 5.95, 15, 1.7, 0.2); sign('Hall of wins', 0, 9.2, 6.07, 0, 14, 1.4, '#fff4e2', '#a4552c', { fill: 0.72 });
    wins.slice(0, 7).forEach((w, i) => {
      const x = (i - 3) * 5;
      town.box('#c99a3c', x, 1.95, 2.02, 4.1, 3.2, 0.16);
      pic(`win${w.i}`, x, 3.55, 2.13, 0, 3.8, 2.86);
      sign(w.result, x, 1.4, 2.06, 0, 3.6, 0.68, '#22304a', '#ffd84d');
      lamps.push([x, -38.4, 3.2]);
    });
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 5;
      town.tube('#fff4e2', x, 0.5, 5, 0.42, 7, { seg: 10, top: 0.88 }); town.box('#d8c4aa', x, 0.5, 5, 1.1, 0.35, 1.1); town.box('#d8c4aa', x, 7.15, 5, 1.1, 0.35, 1.1);
      post(x, -38, 0.6, 7);
    }
  });
  block(0, -44, 36.4, 6.6, 9);
  place(0, -38.4, 9, 'See', 'all the wins', () => ({
    kicker: 'Hall of wins', title: 'Every win so far', list: wins.map((w) => [w.result, w.name]),
    go: ['Walk the hall on the page', () => leaveTo('#wins')]
  }));

  /* --- posters on a washing line --- */
  const line0 = PF.rooms.graphic.worlds[0];
  town.at(33, 0, -25, 0, () => {
    for (const x of [-11, 0, 11]) { town.tube('#7a5040', x, 0, 0, 0.14, 4.7, { seg: 6 }); post(33 + x, -25, 0.25, 4); }
    town.box('#fff4e2', 0, 4.45, 0, 22, 0.05, 0.05, { line: false });
    line0.prints.slice(0, 6).forEach((p, i) => {
      const x = [-9.2, -5.6, -2, 2, 5.6, 9.2][i];
      town.box('#fffaf0', x, 1.02, 0, 2.9, 3.4, 0.08); pic(`post${i}`, x, 2.74, 0.06, 0, 2.62, 3.16); pic(`post${i}`, x, 2.74, -0.06, PI, 2.62, 3.16);
      town.box('#d9a066', x - 0.9, 4.25, 0, 0.14, 0.42, 0.16); town.box('#d9a066', x + 0.9, 4.25, 0, 0.14, 0.42, 0.16);
    });
  });
  // no wall along the washing line: the posters hang over head height between their poles, and folk pass through the gaps
  place(33, -22.6, 8, 'See', 'the posters', () => ({
    kicker: 'Graphic design', title: 'Posters on the line', img: line0.prints[1].img, text: 'Six posters, pegged up to dry. The Graphic Design room has them full size, along with the win photos.',
    go: ['Open the Graphic Design room', () => leaveTo('graphic')]
  }));
  lamp(18, -23.2); lamp(46, -23.2);

  /* --- story path: a milestone for every step --- */
  const story = [...document.querySelectorAll('.tl-item')].map((el) => ({
    year: el.dataset.year, name: el.querySelector('h3').textContent, sub: el.querySelector('.tl-item__sub').textContent,
    list: [...el.querySelectorAll('li')].map((l) => l.textContent)
  })).reverse();
  [[-7.6, -16.4], [-15.6, -17.8], [-22.2, -21], [-28.6, -25.4], [-34.6, -29.6]].forEach(([x, z], i) => {
    const s = story[i];
    if (!s) return;
    town.at(x, land(x, z) - 0.15, z, 0.35, () => { // Indian road milestone: yellow cap, white body
      town.box('#fff8ea', 0, 0, 0, 1.5, 1.5, 0.5); town.box('#f7c843', 0, 1.5, 0, 1.5, 0.5, 0.5);
      town.put(CYL(1, 16), '#f7c843', 0, 2, 0, 0.75, 0.5, 0.75, { rx: PI / 2 });
      sign(s.year, 0, 1.02, 0.27, 0, 1.3, 0.62, '#fff8ea', '#1a1818', { fill: 0.86 });
    });
    post(x, z, 0.85, 2);
    place(x + 0.6, z - 1, 2.7, 'Read', `${s.year} milestone`, () => ({
      kicker: s.year, title: s.name, text: s.sub, bullets: s.list, go: ['See the whole story', () => leaveTo('#about')]
    }));
  });
  /* hilltop */
  town.at(HILL.x, land(HILL.x, HILL.z) - 0.05, HILL.z, 0, () => {
    town.tube('#b9a48e', 0, 0, 0, 2.6, 0.2, { seg: 10 });
    for (const s of [-1, 1]) town.tube('#a4552c', s * 3.4, -0.6, -1.4, 0.12, 4.6, { seg: 6 });
    string(-3.4, 3.9, -1.4, 3.4, 3.9, -1.4, ['#3d5bff', '#fffaf0', '#e5313f', '#19a974', '#f7c843'], 0.55);
  });

  /* --- dock, boats --- */
  DOCK.forEach(([a, b, c, d], k) => {
    const along = k === 0, n = Math.round((along ? b - a : d - c) / 0.62);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, col = ['#c98a55', '#d19660', '#be7f4c'][i % 3];
      if (along) town.box(col, mix(a, b, t), 0.26, (c + d) / 2, 0.56, 0.14, d - c); else town.box(col, (a + b) / 2, 0.26, mix(c, d, t), b - a, 0.14, 0.56);
    }
  });
  [[15.5, 36.7], [15.5, 39.3], [22, 36.7], [22, 39.3], [30.2, 34.2], [30.2, 41.8], [35.8, 34.2], [35.8, 41.8]].forEach(([x, z]) => town.tube('#7a5040', x, -2.4, z, 0.16, 3.4, { seg: 6 }));
  lamps.push([33, 38, 4]);
  town.tube('#33404f', 35.4, 0.4, 38, 0.07, 2.6, { seg: 6 }); town.ball('#fff', 35.4, 3.2, 38, 0.27, { lit: true });

  /* --- chai stall and post box --- */
  town.at(-14, 0, 31, PI / 2, () => {
    town.box('#b9a48e', 0, 0, 0, 6.6, 0.2, 5);
    town.box('#19715c', 0, 0.2, -1.6, 5.6, 3.2, 1.6);
    town.box('#19a974', 0, 0.2, 1, 5.6, 1.1, 0.8); town.box('#fff4e2', 0, 1.3, 1, 5.9, 0.14, 1.1);
    for (const s of [-1, 1]) town.box('#7a5040', s * 2.7, 0.2, 1.3, 0.16, 3.2, 0.16);
    awning(0, 3.7, 0.3, 6.2, '#f2672a', '#fff4e2'); town.box('#a4552c', 0, 3.6, -0.9, 6.2, 0.16, 3);
    town.tube('#c4ccd2', -1.6, 1.44, 1, 0.42, 0.55); town.cone('#c4ccd2', -1.6, 1.99, 1, 0.4, 0.2); town.box('#c4ccd2', -1.05, 1.75, 1, 0.5, 0.1, 0.1);
    for (let i = 0; i < 4; i++) town.tube('#e0a066', 0.1 + i * 0.4, 1.44, 1.2, 0.11, 0.26, { seg: 7 });
    sign('Chai and contact', 0, 2.7, -0.77, 0, 4.8, 0.9, '#19715c', '#fff4e2');
  });
  block(-14, 31, 4.6, 6.2, 4);
  town.at(-9.4, 0, 26.6, 0.9, () => {
    town.tube('#1a1818', 0, 0, 0, 0.62, 0.4); town.tube('#d8232f', 0, 0.4, 0, 0.55, 1.9); town.put(CYL(1, 12), '#b81822', 0, 2.36, 0, 0.68, 0.16, 0.68); town.ball('#d8232f', 0, 2.42, 0, 0.55, { wy: 0.5 });
    town.box('#1a1818', 0, 1.8, 0.5, 0.6, 0.12, 0.14); sign('POST', 0, 1.35, 0.565, 0, 0.62, 0.3, '#fff4e2', '#d8232f');
  });
  post(-9.4, 26.6, 0.8, 2);
  const contactCard = () => ({
    kicker: 'Chai is on me', title: 'Tell me what you want built', text: 'Pick whatever is easiest. I read all of it.',
    links: [['WhatsApp', 'https://wa.me/917302203921'], ['Email', 'mailto:ayushsinghop08@gmail.com'], ['GitHub', 'https://github.com/su7xon']],
    go: ['Start a project', () => document.querySelector('.hero [data-open-hire]').click()]
  });
  place(-9.6, 31, 3, 'Stop for', 'chai and contact', contactCard);
  place(-8.6, 27.6, 2.2, 'Post', 'a letter to Ayush', contactCard);
  lamp(-8.4, 34.6); lamp(3.9, 34.6); lamp(-3.9, 24); lamp(3.9, 24); lamp(3.9, 16.4); lamp(-3.9, 48); lamp(-4.2, -15); lamp(4.2, -27);

  /* --- taxi stand --- */
  town.at(10.6, 0, 21.4, -PI / 2, () => {
    town.box('#33404f', 0, 0, 0, 0.16, 3.3, 0.16); town.box('#1a1818', 0, 2.6, 0, 2.7, 1.1, 0.2);
    sign('Taxi', 0, 3.15, 0.12, 0, 2.5, 0.9, '#f2c230', '#1a1818', { sub: 'DoorWay, door to door' }); sign('Taxi', 0, 3.15, -0.12, PI, 2.5, 0.9, '#f2c230', '#1a1818', { sub: 'DoorWay, door to door' });
  });
  post(10.6, 21.4, 0.3, 3);

  window.TOWN_ROOMS.outside({ town, sign, block, post, lamp, RING, CYL }); // rocket pad and lake cafe
  doors.push({ kind: 'cafe', x: 5.6, z: 30.5, home: { stepX: 4.9, stepZ: 30.5, ry: -PI / 2 } });

  /* --- homes, trees, flowers --- */
  house(-28, 21, 0, '#ffe2b8', '#4f6d8f', 3.2); house(-39, 22, 0, '#d5e6c4', '#a4552c', 5.2); house(-50, 21, 0.0, '#f6cbb7', '#56606e', 3.4);
  house(-27, 44, PI, '#cfe0ee', '#a4552c', 5.2); house(-40, 38, PI / 2, '#ffe2b8', '#7a4436', 3.4);
  house(14, 51, PI, '#f6cbb7', '#4f6d8f', 3.2); house(-24, 54, PI, '#cfe0ee', '#7a4436', 5.2); house(-44, 50, PI, '#ffe2b8', '#4f6d8f', 3.4); house(52, -20, -PI / 2, '#d5e6c4', '#a4552c', 3.2);

  /* --- fences, guard booths and supercars (used by the college and the office below) --- */
  const fenceRun = (x1, z1, x2, z2) => { // a straight fenced run: posts, two rails and a collider
    const horiz = z1 === z2, len = horiz ? abs(x2 - x1) : abs(z2 - z1), mx = (x1 + x2) / 2, mz = (z1 + z2) / 2;
    town.box('#8a97a8', mx, 0.58, mz, horiz ? len : 0.09, 0.09, horiz ? 0.09 : len);
    town.box('#8a97a8', mx, 1.08, mz, horiz ? len : 0.09, 0.09, horiz ? 0.09 : len);
    for (let d = 0; d <= len; d += 2) { const px = horiz ? x1 + Math.sign(x2 - x1) * d : x1, pz = horiz ? z1 : z1 + Math.sign(z2 - z1) * d; town.box('#5b6472', px, 0, pz, 0.14, 1.25, 0.14); }
    block(mx, mz, horiz ? len : 0.3, horiz ? 0.3 : len, 1.3);
  };
  const guardBooth = (x, z, ry) => {
    town.at(x, land(x, z), z, ry, () => {
      town.box('#e8dcc0', 0, 0, 0, 1.9, 2.3, 1.9);
      town.box('#24324e', 0, 2.3, 0, 2.3, 0.25, 2.3);
      town.box('#9fd8ee', 0, 1.15, 0.97, 1.3, 0.85, 0.07, { lit: true });
      town.box('#24324e', 0, 2.02, 0.98, 1.7, 0.42, 0.08);
      sign('SECURITY', 0, 2.23, 1.04, 0, 1.6, 0.36, '#24324e', '#7ff0ff');
    });
    block(x, z, 2.1, 2.1, 2.6);
  };
  const supercar = (x, z, ry, c, bw, bd) => {
    town.at(x, land(x, z), z, ry, () => {
      town.box(c, 0, 0.32, 0, 1.85, 0.5, 4.4);
      town.box(c, 0, 0.62, 1.55, 1.8, 0.35, 1.1, { rx: 0.35 });
      town.box('#26323f', 0, 0.95, -0.25, 1.6, 0.5, 2.0);
      town.box('#1a1818', 0, 1.05, -2.05, 1.95, 0.09, 0.5);
      for (const sx of [-1, 1]) {
        town.box('#1a1818', sx * 0.7, 0.72, -2.0, 0.09, 0.45, 0.09, { line: false });
        town.box('#fff', sx * 0.55, 0.55, 2.21, 0.5, 0.18, 0.06, { lit: true, line: false });
        town.put(CYL(1, 10), '#15131a', sx * 0.85, 0.38, 1.4, 0.42, 0.3, 0.42, { rz: PI / 2 });
        town.put(CYL(1, 10), '#15131a', sx * 0.85, 0.38, -1.4, 0.42, 0.3, 0.42, { rz: PI / 2 });
      }
    });
    block(x, z, bw, bd, 1.4);
  };

  /* --- college campus, beside the Hall of Wins (north-east) --- */
  town.at(28, land(28, -41), -41, 0, () => { // main block, front faces south across the campus lawn
    town.box('#b9a48e', 0, -0.4, 0, 18.6, 0.7, 8.6);
    town.box('#f3e3c2', 0, 0.3, 0, 18, 7.2, 8);
    town.box('#a4552c', 0, 3.85, 3.9, 18.2, 0.35, 0.3, { line: false });
    town.gable('#8d3b26', 0, 7.5, 0, 19, 2.2, 9);
    windows(-5.2, 1.5, 4, 2, 3.2, 1.5, 1.3); windows(5.2, 1.5, 4, 2, 3.2, 1.5, 1.3); windows(0, 5.2, 4, 5, 3.6, 1.4, 1.2);
    town.box('#7d4a3a', 0, 0.3, 4, 1.7, 2.6, 0.14); town.box('#fff', 0, 0.45, 4.08, 1.2, 2.2, 0.06, { lit: true });
    town.box('#b9a48e', 0, 0, 5.2, 3.4, 0.3, 1.6);
    town.box('#22304a', 0, 6.7, 4.06, 10.5, 1.15, 0.12);
    sign('AYUSH COLLEGE', 0, 7.27, 4.15, 0, 10, 1.0, '#22304a', '#ffd84d');
    town.box('#24324e', 0, 2.15, 4.1, 3.4, 0.62, 0.1);
    sign('ANDAR COLLEGE HAI · E', 0, 2.46, 4.18, 0, 3.3, 0.54, '#24324e', '#ffd84d');
    town.tube('#33404f', -7, 7.5, 0, 0.06, 3.2, { seg: 6 }); town.box('#f2672a', -6.55, 8.9, 0, 0.85, 0.5, 0.05, { line: false });
  });
  block(28, -41, 18.6, 8.6, 9.5);
  doors.push({ kind: 'college', x: 28, z: -36.6, home: { stepX: 28, stepZ: -35.3, ry: 0 } });
  town.at(50, land(50, -38), -38, 0, () => { // classroom block
    town.box('#b9a48e', 0, -0.4, 0, 14.6, 0.7, 7.6);
    town.box('#d5e6c4', 0, 0.3, 0, 14, 5.8, 7);
    town.gable('#4f6d8f', 0, 6.1, 0, 15, 1.8, 8);
    windows(-4, 1.5, 3.5, 2, 3.4, 1.4, 1.2); windows(4, 1.5, 3.5, 2, 3.4, 1.4, 1.2); windows(0, 4.4, 3.5, 4, 3.4, 1.3, 1.1);
    town.box('#7d4a3a', 0, 0.3, 3.5, 1.6, 2.5, 0.14); town.box('#fff', 0, 0.45, 3.58, 1.1, 2.1, 0.06, { lit: true });
    town.box('#22304a', 0, 5.15, 3.56, 5.2, 0.7, 0.1);
    sign('CLASSROOMS', 0, 5.5, 3.64, 0, 5, 0.6, '#22304a', '#fff');
    town.box('#22304a', 0, 2.15, 3.6, 3.2, 0.6, 0.1);
    sign('ANDAR CLASSES HAI · E', 0, 2.45, 3.68, 0, 3.1, 0.52, '#22304a', '#ffd84d');
  });
  block(50, -38, 14.6, 7.6, 8);
  doors.push({ kind: 'classes', x: 50, z: -34.1, home: { stepX: 50, stepZ: -32.8, ry: 0 } });
  town.at(19, land(19, -34), -34, 0, () => { // canteen stall inside the campus fence
    town.box('#b9a48e', 0, -0.2, 0, 7.6, 0.5, 5.4);
    town.box('#fff4e2', 0, 0.3, -1.8, 7, 3.2, 1.2);
    for (const sx of [-1, 1]) town.box('#8d2531', sx * 3.2, 0.3, 1.8, 0.4, 3.1, 0.4);
    town.box('#e8543f', 0, 3.4, 0, 7.6, 0.3, 5.6);
    town.box('#8d2531', 0, 3.0, 2.72, 5.4, 0.8, 0.12);
    sign('COLLEGE CANTEEN', 0, 3.4, 2.8, 0, 5.2, 0.7, '#8d2531', '#ffe08a');
    town.box('#e8543f', 0, 0.3, 1.6, 6.4, 1.1, 0.9); town.box('#fff4e2', 0, 1.4, 1.6, 6.7, 0.09, 1.15);
    awning(0, 3.1, 2.2, 7, '#e8543f', '#fff4e2');
    for (const sx of [-1, 1]) { town.tube('#8a5a3c', sx * 2, 0.3, 4.4, 0.55, 0.75, { seg: 8 }); town.ball('#4c9a4f', sx * 2, 1.25, 4.4, 0.4); }
  });
  block(19, -34, 7.8, 5.6, 4);
  place(19, -31.9, 2.4, 'Order', 'canteen snacks', () => ({
    kicker: 'COLLEGE CANTEEN', title: 'Chai, samosa aur maggi', text: 'Break ke 15 minute. Counter pe bheed lagi hai.',
    bullets: ['Cutting chai — ₹10', 'Samosa — ₹15', 'Maggi point — sabse famous', 'Cold drink — thandi wali']
  }));
  town.box('#3f7d4c', 28, land(28, -34) + 0.02, -34, 9, 0.12, 5.5, { line: false }); // sports court in front of the main block
  town.box('#fffaf0', 28, land(28, -34) + 0.15, -34, 0.18, 0.03, 5.5, { line: false });
  town.box('#fffaf0', 28, land(28, -34) + 0.15, -36.4, 9, 0.03, 0.18, { line: false }); town.box('#fffaf0', 28, land(28, -34) + 0.15, -31.6, 9, 0.03, 0.18, { line: false });
  town.tube('#33404f', 24.2, land(24.2, -34), -34, 0.09, 3.4, { seg: 6 }); town.box('#fff4e2', 24.3, land(24.2, -34) + 2.9, -34, 0.08, 0.9, 1.5);
  town.put(RING(), '#f2672a', 24.5, land(24.2, -34) + 2.95, -34, 0.3, 0.3, 0.1, { rx: PI / 2, line: false });
  town.ball('#f2672a', 27.5, land(27.5, -33.5) + 0.35, -33.5, 0.35);
  post(24.2, -34, 0.25, 3.4);
  town.tube('#33404f', 31.5, land(31.5, -31.8), -31.8, 0.07, 1.9, { seg: 6 }); town.box('#22304a', 31.5, land(31.5, -31.8) + 1.15, -31.8, 2.4, 0.65, 0.1);
  sign('SPORTS COURT', 31.5, land(31.5, -31.8) + 1.47, -31.72, 0, 2.3, 0.55, '#22304a', '#ffd84d');
  disc(38, -34, 3.1, 0.05, '#b9a48e'); // fountain between court and classroom block
  town.tube('#7fb8c9', 38, 0.32, -34, 2.5, 0.25, { seg: 18 });
  town.tube('#b9a48e', 38, 0, -34, 0.5, 1.5, { seg: 8 }); town.ball('#7fd8e8', 38, 1.7, -34, 0.55);
  for (const a of [0, 1.6, 3.1, 4.7]) town.ball('#7fd8e8', 38 + sin(a) * 0.75, 1.35, -34 + cos(a) * 0.75, 0.2, { line: false });
  post(38, -34, 3.2, 1.6);
  ribbon([[28.5, -21], [28, -35.3]], 3, 0.06, '#e9d3b4'); // main gate path, crossing the lawn well clear of the posters
  ribbon([[28, -35.3], [38, -34], [50, -32.8]], 2.4, 0.06, '#e9d3b4');
  disc(28, -35.5, 5, 0.055, '#e8dcc0');
  lamp(24, -32.5); lamp(44, -32); lamp(56, -43);
  pine(17, -44, 1.1); post(17, -44, 0.4, 2); buransh(40, -44, 1); post(40, -44, 0.4, 2); pine(56, -32, 1.1); post(56, -32, 0.4, 2); buransh(23.5, -36.2, 0.9); post(23.5, -36.2, 0.4, 2);
  /* campus fence with two gates, a guard booth by the main gate, and the staff parking */
  fenceRun(16, -31, 26, -31); fenceRun(31, -31, 34, -31); fenceRun(39, -31, 48, -31);
  fenceRun(16, -46, 58, -46);
  fenceRun(16, -46, 16, -31); fenceRun(58, -46, 58, -31);
  for (const gx of [26, 31]) town.tube('#33404f', gx, 0, -31, 0.14, 3.1, { seg: 8 });
  town.box('#24324e', 28.5, 2.75, -31, 5.6, 0.35, 0.3);
  town.box('#24324e', 28.5, 3.1, -30.92, 6.4, 0.85, 0.12);
  sign('AYUSH COLLEGE · MAIN GATE', 28.5, 3.52, -30.84, 0, 6.2, 0.75, '#24324e', '#ffd84d');
  guardBooth(24.8, -32.7, 0);
  town.box('#5b6472', 17.8, land(17.8, -40) + 0.02, -40, 3.4, 0.1, 11, { line: false });
  supercar(17.8, -38.3, 0, '#24617a', 2.1, 4.6);
  supercar(17.8, -43.3, 0, '#f2672a', 2.1, 4.6);

  /* --- AWWFISS: the two-floor office (south-east) --- */
  town.at(38, land(38, -19), -19, 0, () => { // office plot in the empty grass north of the east road
    town.box('#b9a48e', 0, -0.4, 0, 16.6, 0.7, 9.6);
    town.box('#dfe6ee', 0, 0.3, 0, 16, 4.2, 9);
    town.box('#24324e', 0, 4.5, 4.4, 16.2, 0.35, 0.3, { line: false });
    town.box('#eef2f6', 0, 4.85, 0, 15.4, 3.6, 8.4);
    town.box('#24324e', 0, 8.45, 0, 16.2, 0.4, 9.2);
    town.box('#f2672a', 0, 8.85, 0, 6, 0.5, 3);
    for (const wx of [-5.2, 5.2]) { town.box('#22304a', wx, 0.9, 4.52, 4.6, 2.4, 0.1); town.box('#fff', wx, 1.05, 4.56, 4.3, 2.1, 0.08, { lit: true }); }
    for (let i = 0; i < 5; i++) { const wx = -6 + i * 3; town.box('#22304a', wx, 5.6, 4.22, 2.1, 1.7, 0.1); town.box('#fff', wx, 5.72, 4.26, 1.85, 1.45, 0.08, { lit: true }); }
    town.box('#22304a', 0, 0.3, 4.52, 2.2, 3.0, 0.12); town.box('#9fd8ee', 0, 0.45, 4.56, 1.7, 2.6, 0.08, { lit: true });
    town.box('#24324e', 0, 3.35, 5.1, 4.6, 0.22, 2.2);
    for (const sx of [-1, 1]) town.tube('#33404f', sx * 2, 0.3, 5.9, 0.08, 3.05, { seg: 6 });
    town.box('#1a1818', 0, 7.35, 4.35, 9.5, 1.0, 0.14);
    sign('AWWFISS', 0, 7.85, 4.45, 0, 8.6, 0.9, '#1a1818', '#7ff0ff');
    town.box('#f2672a', 0, 2.32, 4.6, 3.6, 0.62, 0.1);
    sign('ANDAR OFFICE HAI · E', 0, 2.63, 4.68, 0, 3.5, 0.54, '#f2672a', '#1a1818');
  });
  block(38, -19, 16.6, 9.6, 9.2);
  doors.push({ kind: 'office', x: 38, z: -14.1, home: { stepX: 38, stepZ: -12.9, ry: 0 } });
  town.box('#5b6472', 44, land(44, -18.5) + 0.02, -18.5, 4.5, 0.1, 9, { line: false });
  supercar(44, -16.2, 0, '#e5313f', 2.1, 4.6);
  supercar(44, -21.4, 0, '#ffd84d', 2.1, 4.6);
  fenceRun(29, -12, 36, -12); fenceRun(40, -12, 47, -12);
  fenceRun(29, -26, 47, -26); fenceRun(29, -26, 29, -12); fenceRun(47, -26, 47, -12);
  for (const gx of [36, 40]) town.tube('#33404f', gx, 0, -12, 0.14, 3.1, { seg: 8 });
  town.box('#1a1818', 38, 2.75, -12, 4.6, 0.35, 0.3);
  town.box('#1a1818', 38, 3.1, -11.92, 5.2, 0.85, 0.12);
  sign('AWWFISS · MAIN GATE', 38, 3.52, -11.84, 0, 5, 0.75, '#1a1818', '#7ff0ff');
  guardBooth(34.8, -13.6, 0);
  lamp(41, -12.8); pine(30.5, -24.5, 1.1); post(30.5, -24.5, 0.4, 2); buransh(45.5, -13.5, 1); post(45.5, -13.5, 0.4, 2);
  const clear = (x, z, r) => roadGap(x, z) > r && lakeAt(x, z) > 1.12 && !(abs(x) < 23 && z < -32 && z > -52)
    && walls.every((w) => (w.r !== undefined ? hypot(x - w.x, z - w.z) > w.r + r : abs(x - w.x) > w.w + r || abs(z - w.z) > w.d + r));
  for (let i = 0, n = 0; i < 900 && n < 62; i++) {
    const a = rnd() * PI * 2, r = 12 + rnd() * 50, x = sin(a) * r, z = cos(a) * r;
    if (!clear(x, z, 2.6) || hypot(x - HILL.x, z - HILL.z) < 5) continue;
    if (rnd() < 0.55) pine(x, z, 0.9 + rnd() * 0.6); else buransh(x, z, 0.9 + rnd() * 0.5);
    post(x, z, 0.4, 2); n++;
  }
  for (let i = 0; i < (small ? 110 : 170); i++) { const a = rnd() * PI * 2, r = 67 + rnd() * 20; if (lakeAt(sin(a) * r, cos(a) * r) > 1.1) pine(sin(a) * r, cos(a) * r, 1.3 + rnd() * 1.2); }
  for (let i = 0, n = 0; i < 700 && n < 150; i++) {
    const a = rnd() * PI * 2, r = 8 + rnd() * 54, x = sin(a) * r, z = cos(a) * r;
    if (!clear(x, z, 0.5)) continue;
    const y = land(x, z), c = ['#fffaf0', '#ffd84d', '#ff8fc0', '#f2672a'][floor(rnd() * 4)];
    for (let k = 0; k < 3; k++) town.ball(c, x + (rnd() - 0.5) * 0.9, y + 0.16, z + (rnd() - 0.5) * 0.9, 0.09, { line: false });
    town.cone('#7fae48', x, y, z, 0.12, 0.4, { seg: 4, line: false });
    n++;
  }

  /* --- far hills and snow peaks --- */
  const far = new Kit();
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * PI * 2 + rnd() * 0.12, r = 112 + rnd() * 26;
    far.ball(['#6fa35a', '#5f9660', '#7fae62'][i % 3], sin(a) * r, -8, cos(a) * r, 26 + rnd() * 12, { wy: 0.8, fine: true, line: false });
  }
  for (let i = 0; i < 15; i++) {
    const a = PI + (i / 14 - 0.5) * 3.5, r = 205 + (i % 3) * 14, h = 62 + ((i * 37) % 5) * 9, x = sin(a) * r, z = cos(a) * r;
    far.cone('#8fa9c9', x, -6, z, 40, h, { seg: 6, line: false, ry: i });
    far.cone('#ffffff', x, -6 + h * 0.62, z, 40 * 0.385, h * 0.385, { seg: 6, line: false, ry: i });
  }
  const farMesh = far.build(false);
  scene.add(farMesh);
  const clouds = model((k) => {
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * PI * 2, r = 120 + rnd() * 40, y = 46 + rnd() * 24, x = sin(a) * r, z = cos(a) * r, s = 5 + rnd() * 4;
      for (const [dx, dy, q] of [[-1.1, -0.1, 0.7], [0, 0.2, 1], [1.1, -0.1, 0.75], [2, -0.25, 0.45]]) k.ball('#ffffff', x + cos(a) * dx * s, y + dy * s, z - sin(a) * dx * s, s * q, { line: false, wy: 0.62, fine: true });
    }
  });
  scene.add(clouds);
  const townMesh = town.build();
  scene.add(townMesh);

  /* ------------------------------------------------------------------------
     PICTURES, SKY, WATER, LIGHT
     ------------------------------------------------------------------------ */
  const picTex = new T.Texture();
  picTex.colorSpace = T.SRGBColorSpace;
  const ready = new Promise((done) => {
    const im = new Image();
    im.onload = () => { picTex.image = im; picTex.needsUpdate = true; done(); };
    im.onerror = done;
    im.src = PICS.src;
  });
  const signTex = new T.CanvasTexture(signCanvas);
  signTex.colorSpace = T.SRGBColorSpace;
  const picMesh = pics.build(picTex), signMesh = signs.build(signTex);
  scene.add(picMesh, signMesh);

  const night = { value: 0 }, clock = { value: 0 };
  const sky = new T.Mesh(new T.SphereGeometry(420, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, uniforms: { night, clock },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec3 d; uniform float night, clock;
      float hash(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.5); }
      void main(){
        vec3 v = normalize(d); float h = clamp(v.y, 0.0, 1.0);
        vec3 day = mix(vec3(1.0, 0.86, 0.70), vec3(0.32, 0.68, 0.90), smoothstep(0.0, 0.42, h));
        vec3 dark = mix(vec3(0.24, 0.23, 0.42), vec3(0.05, 0.07, 0.19), smoothstep(0.0, 0.5, h));
        vec3 sun = normalize(vec3(-0.5, 0.62, 0.45)), moon = normalize(vec3(0.42, 0.42, -0.8));
        float s = dot(v, sun), m = dot(v, moon);
        day = mix(day, vec3(1.0, 0.95, 0.78), smoothstep(0.985, 0.988, s) * 0.45 + smoothstep(0.9945, 0.9955, s) * 0.55);
        dark += smoothstep(0.93, 1.0, m) * 0.10;
        dark = mix(dark, vec3(0.98, 0.95, 0.84), smoothstep(0.9970, 0.9975, m) * (1.0 - smoothstep(0.9962, 0.9968, dot(v, normalize(moon + vec3(0.05, 0.03, 0.0))))));
        vec3 c = floor(v * 90.0); float r = hash(c);
        dark += step(0.9965, r) * smoothstep(0.06, 0.3, h) * (0.6 + 0.4 * sin(clock * 2.0 + r * 900.0));
        gl_FragColor = vec4(mix(day, dark, night), 1.0);
      }`
  }));
  scene.add(sky);
  const water = new T.Mesh(new T.PlaneGeometry(LAKE.rx * 2.3, LAKE.rz * 2.3).rotateX(-PI / 2), new T.ShaderMaterial({
    uniforms: { night, clock },
    vertexShader: 'varying vec2 p; void main(){ p = uv * 2.3 - 1.15; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `varying vec2 p; uniform float night, clock;
      void main(){
        float e = length(p); vec2 q = p * vec2(21.0, 17.0);
        float w = sin(q.x * 0.9 + sin(q.y * 0.7 + clock * 0.6) * 1.6) + sin(q.y * 2.1 - clock * 0.8 + sin(q.x * 0.5) * 2.0);
        vec3 deep = mix(vec3(0.16, 0.62, 0.68), vec3(0.07, 0.13, 0.30), night), pale = mix(vec3(0.42, 0.82, 0.80), vec3(0.18, 0.28, 0.50), night), foam = mix(vec3(1.0, 0.98, 0.92), vec3(0.45, 0.52, 0.74), night);
        vec3 c = mix(deep, pale, smoothstep(0.55, 0.95, e) * 0.7);
        c = mix(c, pale, step(1.62, w)); c = mix(c, foam, step(1.93, w) * 0.7);
        float edge = 0.945 + 0.012 * sin(clock * 1.1 + atan(p.y, p.x) * 9.0);
        c = mix(c, foam, step(edge, e) * step(e, edge + 0.035) * 0.9);
        gl_FragColor = vec4(c, 1.0);
      }`
  }));
  water.position.set(LAKE.x, -0.42, LAKE.z);
  scene.add(water);

  const hemi = new T.HemisphereLight(), sun = new T.DirectionalLight();
  sun.position.set(-50, 62, 45);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -78, right: 78, top: 78, bottom: -78, near: 1, far: 200 });
  sun.shadow.mapSize.setScalar(small ? 2048 : 4096);
  sun.shadow.normalBias = 0.12;
  scene.add(hemi, sun);
  scene.fog = new T.Fog('#f7dcc0', 70, 330);

  function softDot(inner, outer) {
    const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }
  const pools = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: softDot('rgba(255,190,96,.95)', 'rgba(255,160,60,0)'), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }), lamps.length);
  lamps.forEach(([x, z, r], i) => pools.setMatrixAt(i, new T.Matrix4().makeScale(r, 1, r).setPosition(x, floorAt(x, z) + (z < -36 ? 0.55 : 0.2), z)));
  scene.add(pools);
  const shade = new T.MeshBasicMaterial({ map: softDot('rgba(40,20,40,.5)', 'rgba(40,20,40,0)'), transparent: true, depthWrite: false });
  const blob = (r) => { const m = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2).rotateX(-PI / 2), shade); scene.add(m); return m; };

  const C = (a, b) => [new T.Color(a), new T.Color(b)], tint = new T.Color();
  const hue = { sky: C('#d8efff', '#5b6cb4'), ground: C('#c79a78', '#2c2a52'), sun: C('#fff0d2', '#8fa4ee'), fog: C('#f7dcc0', '#2b2c50'), glow: C('#7fa6b8', '#ffd27a'), flat: C('#ffffff', '#d2cbe0') };
  let nightGoal = 0; // the town always opens in daytime; the Night button is there when you want it
  let indoors = () => false;
  function paintLight() {
    const real = night.value, n = indoors() ? real * 0.3 : real, to = (k, c) => c.lerpColors(hue[k][0], hue[k][1], n);
    // rooms keep their lamps on, so night is only a hint in there
    to('sky', hemi.color); to('ground', hemi.groundColor); to('sun', sun.color); to('fog', scene.fog.color); glow.color.lerpColors(hue.glow[0], hue.glow[1], real); scene.fog.color.lerpColors(hue.fog[0], hue.fog[1], real);
    hemi.intensity = mix(1.75, 2.3, n); sun.intensity = mix(2.6, 1.7, n);
    to('flat', tint); picMesh.material.color.copy(tint); signMesh.material.color.copy(tint);
    pools.material.opacity = n * 0.62; pools.visible = n > 0.02;
  }
  night.value = nightGoal;
  paintLight();

  /* ------------------------------------------------------------------------
     WHO AND WHAT MOVES
     ------------------------------------------------------------------------ */
  const big = model((k) => k.cup('#f7c843', 0, 0, 0, 3.1));
  big.position.y = 2.1;
  scene.add(big);

  const hero = new T.Group(), parts = {};
  {
    const add = (name, y, x, fn, parent = hero) => { const g = model(fn); g.position.set(x, y, 0); parent.add(g); parts[name] = g; return g; };
    const body = add('body', 0.82, 0, (k) => {
      k.put(CYL(0.82, 10), '#1f1b1f', 0, 0.36, 0, 0.33, 0.74, 0.23);
      k.box('#f2672a', 0, 0.36, 0.2, 0.36, 0.13, 0.06, { line: false });
      k.put(CYL(1, 10), '#5b6472', 0, -0.02, 0, 0.3, 0.16, 0.22);
    });
    add('head', 0.88, 0, (k) => {
      k.tube('#c68f67', 0, -0.16, 0, 0.09, 0.14, { seg: 8, line: false });
      k.ball('#d39c72', 0, 0.2, 0, 0.27, { fine: true, wy: 1.06 });
      k.ball('#1b1517', 0, 0.31, -0.05, 0.29, { fine: true, wy: 0.82 });
      for (const [x, y, z, r] of [[-0.14, 0.45, 0.14, 0.13], [0.02, 0.5, 0.17, 0.14], [0.16, 0.45, 0.12, 0.12]]) k.ball('#1b1517', x, y, z, r);
      for (const s of [-1, 1]) { k.ball('#1b1517', s * 0.1, 0.2, 0.25, 0.034, { line: false }); k.box('#1b1517', s * 0.1, 0.27, 0.25, 0.09, 0.022, 0.03, { line: false }); }
      k.box('#8f4f3c', 0, 0.085, 0.255, 0.1, 0.022, 0.03, { line: false });
    }, body);
    for (const s of [-1, 1]) {
      add(s < 0 ? 'armL' : 'armR', 0.68, s * 0.37, (k) => { k.tube('#1f1b1f', 0, -0.26, 0, 0.1, 0.3, { seg: 8 }); k.tube('#d39c72', 0, -0.55, 0, 0.072, 0.32, { seg: 8 }); k.ball('#d39c72', 0, -0.58, 0, 0.09); }, body);
      add(s < 0 ? 'legL' : 'legR', 0.84, s * 0.15, (k) => { k.tube('#5b6472', 0, -0.66, 0, 0.115, 0.68, { seg: 8 }); k.box('#fffaf0', 0, -0.84, 0.06, 0.22, 0.17, 0.4); k.box('#f2672a', 0, -0.84, 0.06, 0.24, 0.05, 0.42, { line: false }); });
    }
    scene.add(hero);
  }
  const me = { x: 0, z: 50.5, y: 0, vy: 0, a: PI, v: 0, step: 0, air: false, shadow: blob(0.62) };

  const cab = new T.Group(), wheels = [];
  cab.add(model((k) => {
    k.box('#f2c230', 0, 0.42, 0, 1.9, 0.72, 4); k.box('#1a1818', 0, 0.36, 0, 1.94, 0.14, 4.04, { line: false });
    k.box('#f2c230', 0, 1.14, -0.25, 1.66, 0.68, 2.1); k.box('#26323f', 0, 1.2, -0.25, 1.7, 0.48, 1.84); k.box('#26323f', 0, 1.2, -0.25, 1.46, 0.48, 2.14);
    k.box('#f2c230', 0, 1.18, -0.25, 1.72, 0.54, 0.14);
    k.box('#fffaf0', 0, 1.82, -0.25, 0.95, 0.3, 0.42);
    for (const s of [-1, 1]) { k.box('#fff', s * 0.66, 0.72, 2, 0.34, 0.24, 0.06, { lit: true }); k.box('#d8232f', s * 0.68, 0.74, -2, 0.34, 0.2, 0.06); for (let i = 0; i < 9; i++) if (i % 2) k.box('#1a1818', s * 0.96, 0.86, -1.6 + i * 0.4, 0.02, 0.16, 0.4, { line: false }); }
    k.box('#fffaf0', 0, 0.62, 2.01, 0.6, 0.2, 0.04, { line: false });
  }));
  for (const [x, z] of [[-0.88, 1.25], [0.88, 1.25], [-0.88, -1.25], [0.88, -1.25]]) {
    const w = model((k) => { k.put(CYL(1, 14), '#1a1818', 0, 0, 0, 0.42, 0.3, 0.42, { rz: PI / 2 }); k.put(CYL(1, 8), '#fffaf0', 0, 0, 0, 0.2, 0.34, 0.2, { rz: PI / 2, line: false }); });
    w.position.set(x, 0.42, z); w.rotation.order = 'YXZ'; cab.add(w); wheels.push(w);
  }
  scene.add(cab);
  const taxi = { x: 7.4, z: 21.4, a: PI, v: 0, steer: 0, shadow: blob(2.3) };
  let driving = false;
  const parkedWall = { x: taxi.x, z: taxi.z, r: 1.45, h: 2 };
  walls.push(parkedWall);

  const cat = new T.Group();
  cat.add(model((k) => {
    k.ball('#8d8f98', 0, 0.3, 0, 0.26, { wz: 1.5 }); k.ball('#8d8f98', 0, 0.55, 0.4, 0.21); k.ball('#fffaf0', 0, 0.48, 0.52, 0.12);
    for (const s of [-1, 1]) { k.cone('#8d8f98', s * 0.12, 0.68, 0.38, 0.08, 0.17, { seg: 4 }); k.ball('#1a1818', s * 0.08, 0.58, 0.58, 0.025, { line: false }); k.tube('#fffaf0', s * 0.12, 0, 0.24, 0.05, 0.2, { seg: 6 }); k.tube('#fffaf0', s * 0.12, 0, -0.24, 0.05, 0.2, { seg: 6 }); }
  }));
  const tail = model((k) => k.tube('#8d8f98', 0, 0, 0, 0.05, 0.6, { seg: 6 }));
  tail.position.set(0, 0.36, -0.36); cat.add(tail); scene.add(cat);
  const billi = { x: -8, z: 33.4, a: 0, tx: -8, tz: 33.4, wait: 0, shadow: blob(0.45) };
  const catPlace = { x: 0, z: 0, r: 1.7, verb: 'Pet', name: 'the cat', act: () => { chirp([660, 880, 760], 0.09, 'triangle'); ui.toast('Meow.', 'The cat has approved your visit.'); billi.wait = 4; } };
  places.push(catPlace);

  /* ------------------------------------------------------------------------
     TOWNSFOLK: little people built like the hero, but in every colour and
     height. They walk the roads, work, chat, play and argue, and at night
     they go home. Three houses have real interiors behind their doors.
     ------------------------------------------------------------------------ */
  let rocket = null; // flies beside the AI Lab, see rooms.js
  let inside = null; // the interior the player is standing in, if any
  const pickOf = (arr) => arr[floor(Math.random() * arr.length)];

  function makeBubble() {
    const cv = Object.assign(document.createElement('canvas'), { width: 384, height: 150 });
    const ctx = cv.getContext('2d');
    const tex = new T.CanvasTexture(cv);
    tex.colorSpace = T.SRGBColorSpace;
    const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(2.7, 1.05, 1);
    sp.visible = false;
    scene.add(sp);
    return {
      sp,
      say(text) {
        const W = 384, H = 150;
        ctx.clearRect(0, 0, W, H);
        const x = 10, y = 10, w = W - 20, h = 94, r = 28;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
        ctx.fillStyle = 'rgba(255,250,240,0.97)'; ctx.fill();
        ctx.lineWidth = 5; ctx.strokeStyle = '#33202f'; ctx.stroke();
        ctx.beginPath(); // tail
        ctx.moveTo(W / 2 - 16, y + h - 4); ctx.lineTo(W / 2 + 18, y + h - 4); ctx.lineTo(W / 2 + 2, y + h + 32);
        ctx.closePath(); ctx.fillStyle = 'rgba(255,250,240,0.97)'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#26202a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const wrap = (size) => {
          ctx.font = `600 ${size}px Onest, sans-serif`;
          const words = text.split(' '), lines = [];
          let line = '';
          for (const word of words) {
            const test = line ? `${line} ${word}` : word;
            if (ctx.measureText(test).width > w - 44 && line) { lines.push(line); line = word; } else line = test;
          }
          if (line) lines.push(line);
          return lines;
        };
        let lines = wrap(29);
        if (lines.length > 2) lines = wrap(24);
        if (lines.length > 3) lines = [lines[0], lines[1], `${lines[2]}…`];
        const lh = lines.length > 2 ? 30 : 36, cy = y + h / 2 - (lines.length - 1) * lh / 2;
        lines.forEach((l, i) => ctx.fillText(l, W / 2, cy + i * lh));
        tex.needsUpdate = true;
      }
    };
  }
  function say(n, text, dur = 3.4) {
    if (!n.bubble) return;
    n.bubble.say(text); n.lineT = dur; n.bubble.sp.visible = true;
  }
  function pickLine(n) {
    if (!n.lines || !n.lines.length) return '…';
    let i; do { i = floor(Math.random() * n.lines.length); } while (i === n.lastLine && n.lines.length > 1);
    n.lastLine = i;
    return n.lines[i];
  }
  /* Talking: every press goes one step further. A hello that fits the moment, what
     they have to say, something true about the town, then a tip about a lost cup. */
  const cupTip = () => {
    const c = cups.filter((q) => !q.got).sort((a, b) => hypot(a.x - me.x, a.z - me.z) - hypot(b.x - me.x, b.z - me.z))[0];
    if (!c) return 'Saaton cups mil gaye! Poora town tumhari baat kar raha hai.';
    const by = STOPS.reduce((a, b) => (hypot(a[1] - c.x, a[2] - c.z) < hypot(b[1] - c.x, b[2] - c.z) ? a : b));
    return `Suna hai ek cup "${by[0]}" ke aas paas chamak raha hai.`;
  };
  const townFact = () => pickOf([
    `AI Lab mein ${PF.rooms.ai.projects.length} projects hain, zaroor dekhna.`,
    `Bazaar ki har dukaan asli website hai. ${pickOf(PF.rooms.web.projects).name} dekhi?`,
    `App park mein ${pickOf(PF.rooms.app.projects).name} laga hai, dekh lo.`,
    `Hall of wins mein ${wins.length} jeet lagi hain.`,
    'AI Lab ke andar robot naach raha hai, sach mein!',
    'Rocket pad pe launch ka button koi bhi daba sakta hai.',
    'Jheel Cafe ke beech mein ek poora ped ugta hai.',
    'Kaam ki baat karni ho to chai stall pe postbox hai.'
  ]);
  function greet(n) {
    n.talkN = (n.talkN ?? -1) + 1;
    const step = n.talkN % 5;
    let line;
    if (n.goingHome) line = 'Raat ho gayi, ghar pahunchna hai. Kal milte hain!';
    else if (step === 0) line = n.talkN ? pickOf(['Phir mil gaye hum!', 'Arre, wapas aa gaye?', 'Haan haan, bolo!']) : nightGoal > 0.5 ? 'Itni raat ko? Aao, baat karte hain.' : pickOf(['Namaste! Ayush ke Nagar mein swagat hai.', 'Namaste! Pehli baar aaye ho?', 'Arre, naya chehra! Kaise ho?']);
    else if (step === 3) line = townFact();
    else if (step === 4) line = cupTip();
    else line = pickLine(n);
    n.talkT = 3.4;
    say(n, line, 3.8);
    chirp(n.scale < 0.8 ? [990, 1240] : n.she ? [760, 960] : [520, 680], 0.07, 'triangle', 0.04);
    ui.toast(n.name, line);
  }

  function makePerson(cfg = {}) {
    const top = cfg.top || '#f2672a', bottom = cfg.bottom || '#33404f', skin = cfg.skin || '#d39c72';
    const hairC = cfg.hairColor || '#1b1517', capC = cfg.capColor || '#22304a';
    const knee = cfg.sitting && !cfg.floorSit; // only people who sit on something need knees
    const shoe = (k, up) => { k.box(cfg.shoes || '#fffaf0', 0, up - 0.84, 0.06, 0.22, 0.17, 0.4); k.box(cfg.accent || '#f2672a', 0, up - 0.84, 0.06, 0.24, 0.05, 0.42, { line: false }); };
    const g = new T.Group(), parts = {};
    const attach = (parent, fn, x, y, z, rx = 0, ry = 0, rz = 0) => {
      const m = model(fn); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); parent.add(m); return m;
    };
    const add = (name, parent, y, x, fn) => { const p = attach(parent, fn, x, y, 0); parts[name] = p; return p; };

    const body = add('body', g, 0.82, 0, (k) => {
      k.put(CYL(0.82, 10), top, 0, 0.36, 0, 0.33, 0.74, 0.23);
      const trim = cfg.accent || '#fff4e2';
      if (cfg.wear === 'apron') { k.box('#fff4e2', 0, -0.3, 0.2, 0.42, 0.86, 0.07); k.box(trim, 0, -0.1, 0.245, 0.24, 0.14, 0.03, { line: false }); }
      else if (cfg.wear === 'sash') { k.box(trim, 0, 0.08, 0.2, 0.13, 0.66, 0.08, { rz: 0.62, line: false }); k.box(trim, 0, 0.08, -0.2, 0.13, 0.66, 0.08, { rz: -0.62, line: false }); }
      else if (cfg.wear === 'band') k.box(trim, 0, 0.36, 0, 0.62, 0.13, 0.44, { line: false });
      else { k.box(trim, 0, 0.06, 0.2, 0.06, 0.62, 0.06, { line: false }); for (const s of [-1, 1]) k.box(trim, s * 0.07, 0.62, 0.17, 0.14, 0.08, 0.1, { rz: s * 0.5, line: false }); } // shirt front and collar
      if (cfg.pack) { k.box(cfg.pack, 0, 0.12, -0.3, 0.42, 0.52, 0.22); k.box(trim, 0, 0.2, -0.42, 0.28, 0.2, 0.05, { line: false }); }
      k.put(CYL(1, 10), bottom, 0, -0.02, 0, 0.3, 0.16, 0.22);
      if (cfg.dress) k.put(CYL(0.5, 10), cfg.skirt || bottom, 0, -0.08, 0, 0.46, 0.52, 0.46); // flared skirt
    });
    const head = add('head', body, 0.88, 0, (k) => {
      k.tube(skin, 0, -0.16, 0, 0.09, 0.14, { seg: 8, line: false });
      k.ball(skin, 0, 0.2, 0, 0.27, { wy: 1.06 });
      const style = cfg.hairStyle || 'short';
      if (style === 'bun') {
        k.ball(hairC, 0, 0.33, -0.05, 0.29, { wy: 0.82 });
        k.ball(hairC, 0, 0.47, -0.25, 0.13);
      } else if (style === 'long') {
        k.ball(hairC, 0, 0.32, -0.06, 0.29, { wy: 0.85 });
        k.box(hairC, 0, -0.05, -0.24, 0.38, 0.55, 0.12);
      } else if (style === 'cap') {
        k.ball(capC, 0, 0.36, -0.03, 0.29, { wy: 0.62 });
        k.box(capC, 0, 0.3, 0.28, 0.44, 0.05, 0.26, { line: false });
      } else if (style === 'turban') {
        k.ball(capC, 0, 0.38, -0.02, 0.34, { wy: 0.72 });
        k.ball(capC, 0, 0.55, 0, 0.2);
      } else if (style === 'bald') {
        for (const s of [-1, 1]) k.ball(hairC, s * 0.24, 0.26, -0.03, 0.1, { line: false });
      } else { // short hair with a tuft
        k.ball(hairC, 0, 0.32, -0.05, 0.29, { wy: 0.8 });
        for (const [x, y, z, r] of [[-0.13, 0.44, 0.13, 0.12], [0.02, 0.49, 0.15, 0.13], [0.15, 0.44, 0.11, 0.11]]) k.ball(hairC, x, y, z, r);
      }
      if (cfg.beard) k.ball(cfg.beardColor || hairC, 0, 0.03, 0.15, 0.18, { wy: 0.9 });
      for (const s of [-1, 1]) { k.ball('#1b1517', s * 0.1, 0.2, 0.25, 0.034, { line: false }); k.box('#1b1517', s * 0.1, 0.28, 0.25, 0.09, 0.025, 0.03, { line: false }); }
      if (!cfg.beard) { k.box('#8f4f3c', 0, 0.085, 0.255, 0.1, 0.022, 0.03, { line: false }); for (const s of [-1, 1]) k.box('#8f4f3c', s * 0.062, 0.092, 0.25, 0.045, 0.022, 0.03, { rz: s * 0.7, line: false }); } // a smile
      if (cfg.stache) for (const s of [-1, 1]) k.box(hairC, s * 0.05, 0.12, 0.265, 0.12, 0.04, 0.04, { rz: s * -0.25, line: false });
      if (cfg.glasses) { for (const s of [-1, 1]) { k.box('#26202a', s * 0.1, 0.145, 0.262, 0.15, 0.12, 0.02, { line: false }); k.box('#dff1f7', s * 0.1, 0.16, 0.27, 0.115, 0.09, 0.02, { line: false }); k.ball('#1b1517', s * 0.1, 0.2, 0.28, 0.026, { line: false }); } k.box('#26202a', 0, 0.2, 0.27, 0.06, 0.02, 0.02, { line: false }); }
      if (cfg.she && (cfg.scale || 1) > 0.7) { k.ball('#c8232f', 0, 0.315, 0.245, 0.022, { line: false }); for (const s of [-1, 1]) k.ball('#f7c843', s * 0.265, 0.09, 0.03, 0.035, { line: false }); }
      if ((cfg.scale || 1) < 0.7) for (const s of [-1, 1]) k.ball('#e88a7a', s * 0.165, 0.115, 0.2, 0.04, { line: false });
    });
    for (const s of [-1, 1]) {
      add(s < 0 ? 'armL' : 'armR', body, 0.68, s * 0.37, (k) => {
        k.tube(top, 0, -0.28, 0, 0.1, 0.32, { seg: 8 });
        k.tube(skin, 0, -0.57, 0, 0.072, 0.32, { seg: 8 });
        k.ball(skin, 0, -0.6, 0, 0.09);
      });
      add(s < 0 ? 'legL' : 'legR', g, 0.84, s * 0.15, (k) => {
        k.tube(cfg.dress ? skin : bottom, 0, knee ? -0.36 : -0.66, 0, 0.115, knee ? 0.38 : 0.68, { seg: 8 });
        if (!knee) shoe(k, 0);
      });
      if (knee) parts[s < 0 ? 'shinL' : 'shinR'] = attach(parts[s < 0 ? 'legL' : 'legR'], (k) => { k.tube(cfg.dress ? skin : bottom, 0, -0.32, 0, 0.11, 0.34, { seg: 8 }); shoe(k, 0.34); }, 0, -0.34, 0);
    }
    /* things people carry */
    if (cfg.prop === 'cup') attach(parts.armR, (k) => k.cup('#fffaf0', 0, 0, 0, 0.24), 0, -0.68, 0.14, 0.3);
    else if (cfg.prop === 'bag') attach(parts.armR, (k) => { k.box('#c98a55', 0, -0.24, 0, 0.36, 0.44, 0.18); k.box('#8a5a3c', 0, 0, 0, 0.3, 0.08, 0.1, { line: false }); }, 0, -0.66, 0.06);
    else if (cfg.prop === 'stick') attach(parts.armR, (k) => k.tube('#7a5040', 0, -1.02, 0, 0.035, 1.02, { seg: 6 }), 0, -0.2, 0.1, 0.35);
    else if (cfg.prop === 'letter') attach(parts.armL, (k) => k.box('#fffaf0', 0, 0, 0, 0.34, 0.05, 0.24), 0, -0.66, 0.14, -0.35);
    else if (cfg.prop === 'box') attach(parts.armL, (k) => { k.box('#c98a55', 0, -0.2, 0, 0.56, 0.4, 0.42); k.box('#a4552c', 0, 0, 0, 0.58, 0.08, 0.44, { line: false }); k.ball('#4c9a4f', -0.12, 0.08, 0.1, 0.11, { line: false }); }, 0, -0.62, 0.16);
    else if (cfg.prop === 'broom') attach(parts.armR, (k) => { k.tube('#a97c50', 0, 0, 0, 0.035, 1.1, { seg: 6 }); k.box('#e8c96a', 0, 0.95, 0, 0.34, 0.3, 0.14); }, 0, -0.55, 0.15, 2.75); // handle up at the hand, brush down at the ground
    else if (cfg.prop === 'bouquet') attach(parts.armL, (k) => { k.tube('#7a5040', 0, -0.12, 0, 0.05, 0.3, { seg: 6 }); k.cone('#4c9a4f', 0, 0.14, 0, 0.16, 0.3, { seg: 7, rx: PI }); for (const [bx, by, bc] of [[-0.1, 0.3, '#e5313f'], [0.1, 0.32, '#ffd84d'], [0, 0.4, '#ff8fc0']]) k.ball(bc, bx, by, 0, 0.09, { line: false }); }, 0, -0.62, 0.16, 0.4);
    else if (cfg.prop === 'rod') attach(body, (k) => { k.tube('#5a3d2b', 0, 0, 0, 0.028, 2, { seg: 6 }); k.ball('#e5313f', 0, 2, 0, 0.05, { line: false }); }, 0.24, 0.45, 0.3, 1.05);
    else if (cfg.prop === 'book') attach(parts.armL, (k) => { k.box('#8d2531', 0, 0, 0, 0.34, 0.44, 0.07); k.box('#fffaf0', 0, 0, 0.045, 0.29, 0.39, 0.03, { line: false }); }, 0, -0.62, 0.18, 0.5);
    g.scale.setScalar(cfg.scale || 1);
    return { g, parts, shadow: blob((cfg.scale || 1) * 0.52) };
  }

  /* --- the walking graph: pavement corners the folk actually use --- */
  const NODES = [
    [6.5, 0], [0, 6.5], [-6.5, 0], [0, -6.5],           // 0-3  the square ring
    [3.8, 16], [3.8, 28], [3.8, 40], [3.8, 50],         // 4-7  south road to the gate
    [-14, -3.9], [-26, -3.9], [-38, -3.9], [-50, -3.9], // 8-11 bazaar, north pavement
    [-14, 3.9], [-26, 3.9], [-38, 3.9],                 // 12-14 bazaar, south pavement
    [16, -3.9], [28, -3.9], [40, -3.9], [52, -3.9],     // 15-18 apps side, north pavement
    [16, 3.9], [28, 3.9], [40, 3.9], [52, 3.9],         // 19-22 design side, south pavement
    [3.8, -16], [3.8, -27], [0, -35],                   // 23-25 north road to the hall
    [10, 38], [15, 38], [24, 38], [29, 38],             // 26-29 lake road and dock
    [-8.5, 34.5], [-17, 36.5], [-27, 27], [-38, 26.5], [-48, 26.5], // 30-34 chai and the homes row
    [14, -20.5], [26, -20], [36, -19.8],                // 35-37 posters park
    [29.2, -22], [29.2, -28.5],                         // 38-39 through the gap between the poster boards
    [-54, -4], [-54, -14], [4.7, 30.5],                // 40-42 rocket pad and cafe
    [28.5, -32.5], [28.5, -21.8], [38, -13.2], [38, -10.8] // 43-46 college and office main gates, inside and out
  ].map(([x, z]) => ({ x, z }));
  const BASE_NODES = NODES.length;
  const ADJ = NODES.map(() => new Set());
  const linkNodes = (a, b) => { ADJ[a].add(b); ADJ[b].add(a); };
  [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [4, 5], [5, 6], [6, 7],
    [2, 8], [8, 9], [9, 10], [10, 11], [2, 12], [12, 13], [13, 14], [8, 12], [9, 13],
    [0, 15], [15, 16], [16, 17], [17, 18], [0, 19], [19, 20], [20, 21], [21, 22], [15, 19],
    [3, 23], [23, 24], [24, 25], [6, 26], [26, 27], [27, 28], [28, 29],
    [5, 30], [30, 31], [31, 32], [32, 33], [33, 34],
    [24, 35], [35, 36], [36, 37], [17, 37], [36, 38], [38, 39], [11, 40], [40, 41], [5, 42], [6, 42],
    [39, 43], [43, 44], [44, 37], [44, 36], [45, 46], [46, 21]
  ].forEach(([a, b]) => linkNodes(a, b));
  homes.forEach((h) => { // every doorstep joins the graph at its nearest corner
    h.node = NODES.length;
    NODES.push({ x: h.stepX, z: h.stepZ });
    ADJ.push(new Set());
    let best = 0, bd = Infinity;
    for (let i = 0; i < BASE_NODES; i++) { const d = hypot(h.stepX - NODES[i].x, h.stepZ - NODES[i].z); if (d < bd) { bd = d; best = i; } }
    linkNodes(h.node, best);
  });
  const nearestNode = (x, z) => {
    let best = 0, bd = Infinity;
    NODES.forEach((n, i) => { const d = hypot(x - n.x, z - n.z); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  function pathTo(x, z, tx, tz, lane = 0) {
    const from = nearestNode(x, z), to = nearestNode(tx, tz); // shortest by distance walked, not by number of corners
    const N = NODES.length, prev = new Array(N).fill(-1), cost = new Array(N).fill(Infinity), seen = new Array(N).fill(false);
    cost[from] = 0;
    for (;;) {
      let cur = -1;
      for (let i = 0; i < N; i++) if (!seen[i] && cost[i] < Infinity && (cur < 0 || cost[i] < cost[cur])) cur = i;
      if (cur < 0) break;
      seen[cur] = true;
      if (cur === to) break;
      for (const nx of ADJ[cur]) { const c = cost[cur] + hypot(NODES[nx].x - NODES[cur].x, NODES[nx].z - NODES[cur].z); if (c < cost[nx]) { cost[nx] = c; prev[nx] = cur; } }
    }
    const pts = [];
    if (seen[to]) { for (let cur = to; cur !== -1; cur = prev[cur]) pts.unshift({ x: NODES[cur].x, z: NODES[cur].z }); }
    pts.push({ x: tx, z: tz });
    if (lane && pts.length > 1) { // each walker keeps their own side of the pavement, so nobody trails in a single-file queue
      const orig = pts.map((p) => ({ ...p }));
      for (let i = 0; i < pts.length - 1; i++) {
        const ax = i === 0 ? x : orig[i - 1].x, az = i === 0 ? z : orig[i - 1].z;
        const dx = orig[i].x - ax, dz = orig[i].z - az, l = hypot(dx, dz) || 1;
        pts[i].x += (dz / l) * lane;
        pts[i].z += (-dx / l) * lane;
      }
    }
    while (pts.length > 1 && openWay(x, z, pts[1].x, pts[1].z)) pts.shift(); // no walking back to a corner that is already behind them
    return pts;
  }

  /* --- the folk themselves --- */
  const folk = [];
  function addFolk(cfg) {
    cfg.she = !!cfg.dress || cfg.hairStyle === 'long' || cfg.hairStyle === 'bun';
    cfg.wear = cfg.wear || (cfg.dress ? 'sash' : ['shirt', 'band'][folk.length % 2]);
    const p = makePerson(cfg);
    const n = {
      role: 'walker', mode: 'post', duty: 5 + rnd() * 12, ...cfg, p, g: p.g, parts: p.parts, shadow: p.shadow,
      x: cfg.x, z: cfg.z, a: cfg.a || 0, y: 0, phase: rnd() * 6, seed: rnd() * 20,
      wait: rnd() * 2, path: null, walkAmt: 0, speed: cfg.speed || 1.35,
      scale: cfg.scale || 1, home: homes[cfg.homeIdx ?? (folk.length % homes.length)],
      lineT: 0, talkT: 0, lastLine: -1, goingHome: false, away: false, leaving: false, enterT: 0,
      lastX: cfg.x, lastZ: cfg.z, stuckT: 0,
      lane: (rnd() - 0.5) * 1.15, destNode: -1, faceA: cfg.a || 0, spotX: cfg.x, spotZ: cfg.z,
      idleKind: 'look', idleT: 2 + rnd() * 3, bounceY: 0
    };
    n.reach = cfg.indoor ? 1.9 : ['walker', 'patrol', 'duel'].includes(n.role) ? 2.5 : 1.8; // people on the move stop a little way off
    if (cfg.bubble !== false) n.bubble = makeBubble();
    if (cfg.talk !== false) {
      n.place = { x: cfg.x, z: cfg.z, r: n.reach, verb: 'Talk to', name: cfg.name, act: () => greet(n) };
      n.place.folk = n;
      places.push(n.place);
    }
    n.y = cfg.indoor ? 0 : floorAt(n.x, n.z) + (n.seatOff || 0);
    p.g.position.set(n.x, n.y, n.z);
    p.g.rotation.y = n.a;
    n.shadow.position.set(n.x, (cfg.indoor ? 0 : floorAt(n.x, n.z)) + 0.13, n.z);
    folk.push(n);
    scene.add(p.g);
    return n;
  }
  const ALL_BASE = Array.from({ length: BASE_NODES }, (_, i) => i);
  const nodesOf = (...hs) => [...hs.map((h) => homes[h].node)];

  /* walkers: people with somewhere to be */
  addFolk({ name: 'Rani', x: 3.8, z: 16, top: '#e8543f', bottom: '#7a4436', skirt: '#f2c230', dress: true, skin: '#b97a56', hairStyle: 'bun', accent: '#fff4e2', speed: 1.3, homeIdx: 1, prop: 'bag', nodes: [0, 1, 2, 3, 4, 5, 8, 9, 10, 12, 13, 14, 30], lines: ['Bazaar ja rahi hoon, fresh deals dekhne.', 'Kya tumne woh nayi dukaan dekhi?', 'Chai pehle, kaam baad mein!', 'Yeh town kitna pyaara hai, hai na?'] });
  addFolk({ name: 'Kabir', pack: '#f2672a', x: -16, z: -3.9, top: '#1f7a6d', bottom: '#22304a', skin: '#8a5a3c', hairStyle: 'short', accent: '#ffd84d', speed: 1.45, homeIdx: 2, prop: 'bag', nodes: [0, 2, 8, 9, 10, 11, 12, 13, 14], lines: ['Ek aur app download kar liya maine!', 'AI Lab ki taraf ja raha hoon.', 'Yeh gali shortcut hai, trust me.', 'Phone ki battery hamesha khatam kyun hoti hai?'] });
  addFolk({ name: 'Mohan Uncle', glasses: true, x: 6.5, z: 0, top: '#7a8aa0', bottom: '#5b4a3a', skin: '#c68f67', hairStyle: 'bald', hairColor: '#c9c9c9', beard: true, beardColor: '#e8e8e8', scale: 0.94, speed: 0.85, homeIdx: 6, prop: 'stick', accent: '#8d2531', nodes: [0, 1, 2, 3, 23, 24, 25], lines: ['Hall of wins dekha? Saat jeet, saat cups!', 'Beta, kursi pe baitho, chai peete hain.', 'Hamare zamane mein town chhota tha.', 'Raat hone se pehle ghar pahunchna hai.'] });
  addFolk({ name: 'Priya', x: 16, z: 3.9, top: '#7b52c7', bottom: '#33404f', skirt: '#ffd84d', dress: true, skin: '#c68f67', hairStyle: 'long', accent: '#ff8fc0', speed: 1.4, homeIdx: 7, nodes: [0, 15, 16, 17, 19, 20, 21, 22, 36, 37], lines: ['Design studio ke screens kamaal hain!', 'Main ek poster bana rahi hoon kal ke liye.', 'Kya tumne bowling wala app dekha?', 'Chalo chai stall tak ghoomte hain.'] });
  addFolk({ name: 'Dev the postman', stache: true, pack: '#8a5a3c', x: -8.5, z: 34.5, top: '#b8a05a', bottom: '#5a4632', skin: '#8a5a3c', hairStyle: 'cap', capColor: '#d8232f', accent: '#d8232f', speed: 1.5, homeIdx: 3, prop: 'letter', nodes: [5, 30, 31, 32, 33, 34], lines: ['Ek letter tumhare liye bhi hai!', 'Postbox laal hai, dhoondhna aasaan hai.', 'Har ghar ka pata yaad hai mujhe.', 'Barish ho ya dhoop, dak hamesha time pe!'] });
  addFolk({ name: 'Imran', x: 28, z: -3.9, top: '#f2c230', bottom: '#22304a', skin: '#6e4530', hairStyle: 'turban', capColor: '#f2672a', accent: '#22304a', speed: 1.35, homeIdx: 8, nodes: [0, 15, 16, 17, 18, 23, 24, 35, 36, 37], lines: ['Taxi stand gate ke paas hai.', 'Posters wali gali bahut sundar hai.', 'Main app park mein ja raha hoon.', 'Ek cup tumne dhoondha kya?'] });
  addFolk({ name: 'Sara', x: 0, z: -16, top: '#ff8fc0', bottom: '#fff4e2', skin: '#d39c72', hairStyle: 'long', accent: '#e5313f', speed: 1.25, homeIdx: 4, nodes: [1, 3, 4, 5, 6, 7, 23, 24, 26, 27, 28, 29], lines: ['Jheel ke paas hawa kitni thandi hai!', 'Dock pe machliyan dekhi tumne?', 'Main gate tak walk kar rahi hoon.', 'Raat ko yeh town aur sundar lagta hai.'] });

  addFolk({ name: 'Chandni', x: -26, z: 3.9, top: '#f2c230', bottom: '#fff4e2', skirt: '#e5313f', dress: true, skin: '#d39c72', hairStyle: 'bun', accent: '#19715c', speed: 1.3, homeIdx: 2, prop: 'bag', nodes: [0, 2, 3, 8, 9, 10, 12, 13, 14, 23], lines: ['Yeh dukaan wala poster kamaal hai!', 'Main har roz bazaar ghoomti hoon.', 'Tumne AI Lab dekha?', 'Ek chai tumhare naam bhi!'] });
  addFolk({ name: 'Deepak', pack: '#ffd84d', x: 0, z: 6.5, top: '#24617a', bottom: '#1a1818', skin: '#8a5a3c', hairStyle: 'short', accent: '#fff4e2', speed: 1.55, homeIdx: 7, nodes: ALL_BASE, lines: ['Main poora din ghoom sakta hoon!', 'Taxi chalani aati hai tumhe?', 'Hall of wins mein milte hain.', 'Yeh town mera playground hai.'] });
  addFolk({ name: 'Tara', x: 3.8, z: 40, top: '#19a974', bottom: '#33404f', skirt: '#fff4e2', dress: true, skin: '#b97a56', hairStyle: 'long', accent: '#ffd84d', speed: 1.15, homeIdx: 4, prop: 'bag', nodes: [1, 4, 5, 6, 7, 26, 27, 28, 29], lines: ['Jheel tak walk meri pasandeeda hai.', 'Dock pe baithkar chai peena best hai.', 'Machhuaare ko dekha tumne?', 'Gate se town kitna sundar dikhta hai!'] });

  /* workers, holding their posts (until night sends them home) */
  addFolk({ name: 'Bhola the chaiwala', wear: 'apron', stache: true, x: -14.25, z: 31, a: PI / 2, top: '#e8543f', bottom: '#fff4e2', skin: '#8a5a3c', hairStyle: 'short', accent: '#f2c230', role: 'worker', job: 'chai', homeIdx: 3, pace: 1.3, prop: 'cup', placeOff: [2.7, 0], lines: ['Ek cutting chai ready hai!', 'Chai peete peete contact bhi ho jayega.', 'Garam chai, thandi hawa — perfect!', 'Paise baad mein, pehle chai!'] });
  addFolk({ name: 'Rita the shopkeeper', x: -21, z: -4.4, a: 0, top: '#b3341f', bottom: '#fff4e2', skirt: '#8d2531', dress: true, skin: '#b97a56', hairStyle: 'bun', accent: '#ffd84d', role: 'worker', job: 'shop', homeIdx: 1, prop: 'box', placeOff: [0, 1.3], act: 'give', tour: [[-28.4, -3.6, -28.4, 0], [-14.4, -3.6, -14.4, 0]], lines: ['Fresh websites, hot apps — andar aaiye!', 'Har dukaan ek project hai, dekhiye!', 'Yeh wala model sabse best hai!', 'Aaj discount hai, kal pata nahi!'] });
  addFolk({ name: 'Salim the driver', stache: true, x: 9.6, z: 20, a: -PI / 2, top: '#f2c230', bottom: '#1a1818', skin: '#6e4530', hairStyle: 'cap', capColor: '#1a1818', accent: '#f2672a', role: 'worker', job: 'driver', homeIdx: 6, act: 'wipe', tour: 'taxi', lines: ['Taxi ready hai, baithiye!', 'Main poore town ka chakkar lagata hoon.', 'Meter chal raha hai boss!', 'DoorWay — ghar tak chhod dunga.'] });
  addFolk({ name: 'Kamla the sweeper', x: -24, z: 27, a: PI, top: '#4f6d8f', bottom: '#33404f', skirt: '#7fae48', dress: true, skin: '#b97a56', hairStyle: 'bun', accent: '#fff4e2', role: 'patrol', job: 'sweep', homeIdx: 2, prop: 'broom', points: [[-24, 27], [-31, 26.5], [-38, 26.5], [-31, 26.5]], lines: ['Safai rakho, town apna hai.', 'Panchhi bhi yahan kooda nahi karte... zyada.', 'Subah subah saari gali saaf!', 'Ek jhaadu, saara town!'] });
  const fisher = addFolk({ name: 'Javed the fisherman', x: 27, z: 39.2, a: 0.15, top: '#24617a', bottom: '#5b4a3a', skin: '#8a5a3c', hairStyle: 'cap', capColor: '#fff4e2', accent: '#fff4e2', role: 'worker', job: 'fish', homeIdx: 7, sitting: true, seatOff: -0.74, prop: 'rod', placeOff: [0, -1.6], lines: ['Shh... machliyan so rahi hain.', 'Ek bada wala aaj pakdunga!', 'Jheel ki machliyan smart hain.', 'Baitho, paani dekho, chain milega.'] });
  const bobber = model((k) => { k.ball('#e5313f', 0, 0, 0, 0.11, { line: false }); k.ball('#fffaf0', 0, 0.09, 0, 0.06, { line: false }); });
  bobber.position.set(27.6, -0.3, 41.6);
  scene.add(bobber);

  /* two pairs who only meet to talk */
  function chatPair(cfgA, cfgB, lines, spots) { // spots: where they stand and talk, one after the other
    const a = addFolk({ ...cfgA, role: 'chat', lines });
    const b = addFolk({ ...cfgB, role: 'chat', lines });
    const chat = { a, b, t: 2.2, active: b, spots, at: 0, stay: 16 + rnd() * 10 };
    a.lane = 0.55; b.lane = -0.55; // they stroll side by side
    a.partner = b; b.partner = a; a.chat = chat; b.chat = chat;
    return [a, b];
  }
  chatPair(
    { name: 'Ashok', x: -8.2, z: 29.6, a: 0, top: '#d8432b', bottom: '#33404f', skin: '#c68f67', hairStyle: 'short', accent: '#fff4e2', homeIdx: 4 },
    { name: 'Leela', x: -8.2, z: 31.4, a: PI, top: '#19a974', bottom: '#fff4e2', skirt: '#f2c230', dress: true, skin: '#d39c72', hairStyle: 'bun', accent: '#19715c', homeIdx: 5 },
    ['Chai ready hai, ek cutting!', 'Contact bhi yahi se hota hai, postbox dekha?', 'Arre wah, town kitna badh gaya!', 'Haan, har dukaan ek project hai.', 'Kal phir milte hain, yahin chai pe.'],
    [[-8.2, 30.5], [-2.4, 11], [-19, 1]]
  );
  chatPair(
    { name: 'Guru', x: 5.6, z: 4.4, a: 2.35, top: '#5a3d94', bottom: '#1a1818', skin: '#6e4530', hairStyle: 'turban', capColor: '#c9c4bd', accent: '#ffd84d', homeIdx: 6 },
    { name: 'Naina', x: 6.9, z: 5.5, a: -0.8, top: '#f2672a', bottom: '#22304a', skin: '#b97a56', hairStyle: 'long', accent: '#fff4e2', homeIdx: 2 },
    ['Saat cups khoye hain suna hai?', 'Hall of wins ki taraf hai ek, suna maine.', 'Taxi chala ke dekho, maza aata hai!', 'Raat ko ghar jaldi jaana padta hai...', 'Tumne ek dhoondha kya?'],
    [[6.25, 4.95], [1.6, -21], [23, 0.6]]
  );

  /* children playing jump-rope on the grass by the app park: nobody chases anybody */
  const KIDS = [
    addFolk({ name: 'Chotu', x: 28.4, z: -15, a: PI / 2, top: '#3d5bff', bottom: '#e5313f', skin: '#b97a56', hairStyle: 'cap', capColor: '#ffd84d', scale: 0.62, role: 'kid', kidRole: 'rope', homeIdx: 0, lines: ['Lo lo, rassi ghumata hoon!', 'Koodo koodo, girna mat!', 'Ek do teen chaar!', 'Meri baari kab aayegi?'] }),
    addFolk({ name: 'Mithi', x: 29.85, z: -15, a: 0, top: '#ff8fc0', bottom: '#fff4e2', skirt: '#e5313f', dress: true, skin: '#d39c72', hairStyle: 'bun', scale: 0.58, role: 'kid', kidRole: 'jump', homeIdx: 0, lines: ['Main girti hi nahi!', 'Kitni baar kood lungi main!', 'Dekho, bina rassi ke bhi!', 'Agli baari main ghumaaungi!'] }),
    addFolk({ name: 'Babloo', x: 31.3, z: -15, a: -PI / 2, top: '#19a974', bottom: '#33404f', skin: '#8a5a3c', hairStyle: 'short', scale: 0.66, role: 'kid', kidRole: 'rope', homeIdx: 5, lines: ['Aur tez ghumaun?', 'Mithi gir gayi to maza aayega!', 'Ball se khelunga baad mein.', 'Ek aur baar, ek aur baar!'] })
  ];
  const kidBall = model((k) => { k.ball('#e5313f', 0, 0, 0, 0.27, { fine: true }); k.ball('#fffaf0', 0.16, 0.08, 0.14, 0.13, { line: false }); });
  scene.add(kidBall);
  const ropeGroup = new T.Group();
  {
    const bow = Array.from({ length: 13 }, (_, i) => new T.Vector3(-1.12 + i * 2.24 / 12, -(max(0, sin(i / 12 * PI)) ** 0.7) * 0.64, 0)); // held at both ends, swinging in the middle
    ropeGroup.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(bow), 28, 0.026, 6), new T.MeshBasicMaterial({ color: '#e5313f' })));
    ropeGroup.position.set(29.85, floorAt(29.85, -15) + 0.72, -15);
    scene.add(ropeGroup);
  }

  /* two men who meet in the bazaar, argue loudly, and forgive each other */
  const DUEL_LINES = ['Arre! Yeh meri chai ki line hai!', 'Line? Pehle main aaya tha!', 'Tumne meri jagah le li!', 'Jhooth! Sabne dekha main pehle tha!', 'Chai wala mera yaar hai!', 'Haan to? Mera bhi hai!', 'Bas bas, gale milo ab.', 'Chalo, ek ek cutting lete hain.'];
  const DUEL = { stage: 'calm', t: 9, idx: 0, sayT: 0 };
  DUEL.a = addFolk({ name: 'Ramu', stache: true, x: -16, z: -3.9, top: '#e5313f', bottom: '#1a1818', skin: '#8a5a3c', hairStyle: 'short', accent: '#fff4e2', scale: 1.03, role: 'duel', homeIdx: 1, speed: 1.5, nodes: [0, 2, 8, 9, 12, 13], lines: ['Subah subah bahas mat karo yaar.', 'Mera din accha ja raha tha...', 'Chai piyo, thande pad jao.'] });
  DUEL.b = addFolk({ name: 'Shyam', x: -26, z: 3.9, top: '#3d5bff', bottom: '#fff4e2', skin: '#c68f67', hairStyle: 'cap', capColor: '#3d5bff', accent: '#ffd84d', scale: 1.0, role: 'duel', homeIdx: 4, speed: 1.5, nodes: [0, 2, 8, 9, 12, 13], lines: ['Main shant hoon, bilkul shant.', 'Jhagda khatam, chai shuru.', 'Tum theek keh rahe the, ammm... nahi.'] });

  DUEL.a.rival = DUEL.b; DUEL.b.rival = DUEL.a;

  /* --- interiors: three homes you can step into (out at x=182, far from the map) --- */
  const HOME_NAMES = ['Sharma', 'Gupta', 'Verma', 'Khan', 'Das', 'Rana', 'Bisht', 'Thapa', 'Rawat'];
  const INTERIORS = [
    { homeIdx: 0, cx: 182, cz: -36, kind: 'living', wall: '#ffe9c4', accent: '#e8543f', floor: '#c08a54' },
    { homeIdx: 5, cx: 182, cz: 0, kind: 'study', wall: '#dcede8', accent: '#19715c', floor: '#a97c50' },
    { homeIdx: 8, cx: 182, cz: 36, kind: 'dining', wall: '#ffe2b8', accent: '#7b52c7', floor: '#bd8552' }
  ];
  INTERIORS.forEach((it) => { it.home = homes[it.homeIdx]; });

  function buildInterior(it) {
    const m = it.kind === 'study' ? -1 : 1; // the study is mirrored, so the three homes feel different
    const X = (v) => v * m;
    const kit = new Kit();
    kit.at(it.cx, 0, it.cz, 0, () => {
      kit.box('#93b65a', 0, -0.55, 0.5, 30, 0.5, 24, { line: false }); // lawn patch the house sits on
      kit.box('#ecd9a4', 0, -0.04, 7.6, 2.2, 0.06, 4.6, { line: false }); // path from the door
      kit.box(it.floor, 0, -0.1, 0, 11.8, 0.18, 9.8, { line: false });
      kit.box(it.accent, 0, 0.03, -0.4, 5.6, 0.05, 3.8, { line: false });
      kit.box('#fff4e2', 0, 0.07, -0.4, 4.6, 0.03, 2.9, { line: false });
      kit.box(it.wall, 0, 0, -4.5, 11, 2.4, 0.25);
      kit.box(it.wall, -5.5, 0, 0, 0.25, 2.4, 9);
      kit.box(it.wall, 5.5, 0, 0, 0.25, 2.4, 9);
      kit.box(it.wall, -3.2, 0, 4.5, 4.6, 2.4, 0.25);
      kit.box(it.wall, 3.2, 0, 4.5, 4.6, 2.4, 0.25);
      kit.box('#7a4a34', 0, 2.34, -4.5, 11.1, 0.12, 0.36, { line: false });
      kit.box('#7a4a34', -5.5, 2.34, 0, 0.36, 0.12, 9.1, { line: false });
      kit.box('#7a4a34', 5.5, 2.34, 0, 0.36, 0.12, 9.1, { line: false });
      /* door, mat and window */
      kit.box('#8d2531', 0, 0.04, 3.85, 1.8, 0.05, 1.1, { line: false });
      kit.box('#7a4a34', -0.98, 0, 4.45, 0.2, 2.05, 0.34);
      kit.box('#7a4a34', 0.98, 0, 4.45, 0.2, 2.05, 0.34);
      kit.box('#7a4a34', 0, 1.98, 4.45, 2.16, 0.22, 0.34);
      kit.box('#fff', -2.9, 1.02, -4.32, 1.6, 1.0, 0.07, { lit: true });
      kit.box('#7a4a34', -2.9, 1.02, -4.27, 0.08, 1.0, 0.05, { line: false });
      kit.box('#7a4a34', -2.9, 1.48, -4.27, 1.6, 0.08, 0.05, { line: false });
      kit.box(it.accent, -3.85, 0.95, -4.3, 0.34, 1.25, 0.09, { line: false });
      kit.box(it.accent, -1.95, 0.95, -4.3, 0.34, 1.25, 0.09, { line: false });
      kit.box('#c99a3c', 2.7, 1.15, -4.34, 1.8, 1.1, 0.07);
      kit.box(it.accent, 2.7, 1.28, -4.29, 1.55, 0.85, 0.05, { line: false });
      kit.ball('#ffd84d', 2.7, 1.62, -4.25, 0.22, { line: false });

      const sofa = (lx, lz, w) => {
        kit.box(it.accent, X(lx), 0.22, lz, w, 0.55, 1.05);
        kit.box(it.accent, X(lx), 0.72, lz - 0.48, w, 0.8, 0.24);
        kit.box('#7a4a34', X(lx - w / 2 - 0.04), 0.4, lz, 0.26, 0.65, 1.05);
        kit.box('#7a4a34', X(lx + w / 2 + 0.04), 0.4, lz, 0.26, 0.65, 1.05);
        for (const s of [-1, 1]) kit.box('#fff4e2', X(lx + s * w * 0.24), 0.78, lz + 0.04, w * 0.42, 0.14, 0.8, { line: false });
      };
      const table = (lx, lz, w, d, topY, c1, c2) => {
        kit.box(c1, X(lx), topY, lz, w, 0.09, d);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) kit.box(c2, X(lx + sx * (w / 2 - 0.12)), 0, lz + sz * (d / 2 - 0.12), 0.1, topY, 0.1);
      };
      if (it.kind === 'study') {
        sofa(-4.2, -3.4, 1.6); // armchair
        table(3.4, -3.55, 2.4, 1.05, 0.78, '#7a4a34', '#5d3626'); // desk
        kit.box('#26323f', X(3.4), 0.87, -3.5, 0.75, 0.04, 0.5, { line: false });
        kit.box('#1d1a20', X(3.4), 0.92, -3.78, 0.75, 0.5, 0.05, { rx: -0.22 });
        kit.box('#fff', X(3.4), 1.0, -3.73, 0.6, 0.36, 0.02, { rx: -0.22, lit: true, line: false });
        kit.box('#8d2531', X(2.6), 0.87, -3.6, 0.5, 0.09, 0.35, { line: false });
        kit.box('#24617a', X(2.6), 0.96, -3.6, 0.44, 0.08, 0.3, { line: false });
        kit.box('#7a4a34', X(3.4), 0.2, -2.95, 0.62, 0.52, 0.55); // desk chair, seat top at 0.72
        kit.box('#7a4a34', X(3.4), 0.72, -2.66, 0.62, 0.8, 0.08);
        const toyC = ['#e5313f', '#ffd84d', '#3d5bff', '#19a974', '#ff8fc0'];
        [[-0.55, 0.15], [-0.2, 0.45], [0.18, 0.1], [0.45, 0.42], [-0.35, 0.75]].forEach(([dx, dz], i) => {
          kit.box(toyC[i], X(-0.2 + dx), 0.03, 0.35 + dz, 0.24, 0.24, 0.24, { ry: i * 0.5 });
        });
        kit.tube('#e8543f', X(1.5), 0.08, 1.3, 0.42, 0.16, { seg: 10 }); // floor cushion
      } else {
        sofa(-2.8, -3.35, 3.4);
        table(-2.8, -1.7, 1.9, 0.95, 0.42, '#7a4a34', '#5d3626'); // coffee table
        kit.tube('#c4ccd2', X(-3.1), 0.51, -1.7, 0.15, 0.24, { seg: 8 });
        kit.tube('#fffaf0', X(-2.5), 0.51, -1.55, 0.07, 0.14, { seg: 7, line: false });
        kit.tube('#fffaf0', X(-2.5), 0.51, -1.9, 0.07, 0.14, { seg: 7, line: false });
        table(3.1, 2.3, 2.3, 1.3, 0.72, '#8a5a3c', '#6b4530'); // dining table
        for (const sx of [-0.65, 0.65]) for (const sz of [-1, 1]) {
          kit.box('#7a4a34', X(3.1 + sx), 0.2, 2.3 + sz * 0.95, 0.55, 0.52, 0.5);
          kit.box('#7a4a34', X(3.1 + sx), 0.72, 2.3 + sz * 1.18, 0.55, 0.8, 0.08);
        }
        kit.tube('#fffaf0', X(2.7), 0.81, 2.1, 0.16, 0.03, { seg: 10, line: false });
        kit.tube('#fffaf0', X(3.5), 0.81, 2.5, 0.16, 0.03, { seg: 10, line: false });
      }
      if (it.kind === 'living') { // television under the picture
        kit.box('#5d3626', X(2.7), 0.1, -4.05, 2.2, 0.5, 0.5);
        kit.box('#1d1a20', X(2.7), 0.62, -4.18, 2.0, 1.15, 0.09);
        kit.box('#fff', X(2.7), 0.72, -4.12, 1.8, 0.95, 0.03, { lit: true, line: false });
      }
      if (it.kind === 'dining') { // daybed along the front wall
        kit.box('#7a4a34', X(4.1), 0.15, 3.75, 2.4, 0.4, 1.0);
        kit.box('#fff4e2', X(4.1), 0.55, 3.75, 2.3, 0.22, 0.92, { line: false });
        kit.box(it.accent, X(3.75), 0.74, 3.75, 1.5, 0.14, 0.94, { line: false });
        kit.box('#fffaf0', X(4.95), 0.78, 3.75, 0.5, 0.16, 0.7, { line: false });
      }
      /* bookshelf on the side wall, kitchen counter on the other */
      kit.box('#7a4a34', X(4.9), 0, -2, 0.45, 2.0, 2.4);
      const bookC = ['#e5313f', '#ffd84d', '#3d5bff', '#19a974', '#ff8fc0', '#f2672a', '#7b52c7'];
      for (const ry2 of [0.16, 0.78, 1.4]) {
        kit.box('#a97c50', X(4.9) - m * 0.16, ry2 - 0.05, -2, 0.36, 0.06, 2.3, { line: false });
        for (let i = 0; i < 7; i++) kit.box(bookC[(i + (ry2 > 1 ? 2 : 0)) % 7], X(4.9) - m * 0.27, ry2, -2.95 + i * 0.32, 0.12, 0.44, 0.24, { line: false });
      }
      kit.box('#2a7a68', X(-4.9), 0, 2.4, 0.95, 0.95, 2.8);
      kit.box('#fff4e2', X(-4.9), 0.95, 2.4, 1.08, 0.08, 2.95, { line: false });
      kit.box('#1a1818', X(-4.9), 1.03, 3.1, 0.7, 0.03, 0.7, { line: false });
      kit.tube('#c4ccd2', X(-4.9), 1.03, 1.8, 0.17, 0.3, { seg: 8 });
      for (let i = 0; i < 3; i++) kit.tube('#fffaf0', X(-4.9), 1.03, 2.35 + i * 0.35, 0.07, 0.16, { seg: 7, line: false });
      /* lamp and plant */
      kit.tube('#33404f', X(-4.85), 0, -3.7, 0.16, 0.25, { seg: 6 });
      kit.tube('#33404f', X(-4.85), 0.25, -3.7, 0.05, 1.3, { seg: 6 });
      kit.ball('#fff', X(-4.85), 1.66, -3.7, 0.27, { lit: true, line: false });
      const px = it.kind === 'dining' ? 4.85 : 4.85, pz = it.kind === 'dining' ? -3.8 : 3.8;
      kit.tube('#c9774d', X(px), 0, pz, 0.3, 0.5, { seg: 8 });
      kit.ball('#4c9a4f', X(px), 0.85, pz, 0.48);
      kit.ball('#5da85c', X(px) + 0.3 * m, 1.05, pz + 0.18, 0.32, { line: false });
    });
    scene.add(kit.build(false));
    const glowLamp = new T.PointLight('#ffd9a0', 16, 13, 2);
    glowLamp.position.set(it.cx, 2.0, it.cz);
    it.lamp = glowLamp;
    scene.add(glowLamp);
    /* colliders: walls, then furniture */
    block(it.cx, it.cz - 4.5, 11.4, 0.4, 2.4);
    block(it.cx - 5.5, it.cz, 0.4, 9.4, 2.4);
    block(it.cx + 5.5, it.cz, 0.4, 9.4, 2.4);
    block(it.cx - 3.2, it.cz + 4.5, 4.8, 0.4, 2.4);
    block(it.cx + 3.2, it.cz + 4.5, 4.8, 0.4, 2.4);
    if (it.kind === 'study') {
      block(it.cx + X(-4.2), it.cz - 3.4, 2.1, 1.35, 1.4);
      block(it.cx + X(3.4), it.cz - 3.55, 2.6, 1.25, 1);
      block(it.cx + X(3.4), it.cz - 2.95, 0.85, 0.85, 1);
    } else {
      block(it.cx + X(-2.8), it.cz - 3.35, 3.9, 1.35, 1.4);
      block(it.cx + X(-2.8), it.cz - 1.7, 2.1, 1.15, 0.6);
      block(it.cx + X(3.1), it.cz + 2.3, 2.6, 2.6, 1);
    }
    if (it.kind === 'living') block(it.cx + X(2.7), it.cz - 4.05, 2.4, 0.85, 1.2);
    if (it.kind === 'dining') block(it.cx + X(4.1), it.cz + 3.75, 2.65, 1.25, 1);
    block(it.cx + X(4.9), it.cz - 2, 0.9, 2.65, 2);
    block(it.cx + X(-4.9), it.cz + 2.4, 1.3, 3.1, 1.1);
    post(it.cx + X(-4.85), it.cz - 3.7, 0.28, 1.8);
    post(it.cx + X(4.85), it.cz + (it.kind === 'dining' ? -3.8 : 3.8), 0.38, 1.2);
    /* the way in, and the way out */
    places.push({
      x: it.home.stepX, z: it.home.stepZ, r: 2.3, verb: 'Enter', name: `${HOME_NAMES[it.homeIdx]} home`,
      act: () => enterInterior(it)
    });
    places.push({
      x: it.cx, z: it.cz + 3.8, r: 1.8, verb: 'Step out', name: `${HOME_NAMES[it.homeIdx]} home`,
      act: () => exitInterior()
    });
  }
  INTERIORS.forEach(buildInterior);

  /* shops, lab and cafe: the camera walks in with you */
  let rooms = null, crossing = false;
  function showRoom(v) { // inside a room the town is not drawn, and the other way round
    for (const m of [townMesh, farMesh, picMesh, signMesh, water]) m.visible = !v;
    venues.forEach((o) => { if (o.group) o.group.visible = o === v; });
    folk.forEach((n) => { if (n.room) { n.g.visible = n.shadow.visible = n.room === v; if (n.bubble) n.bubble.sp.visible = false; n.lineT = 0; } });
    const it = INTERIORS[0]; // one lamp is shared: adding lights later would make every material compile again
    if (v) it.lamp.position.set(v.cx - 2, 3.6, v.cz + 3); else it.lamp.position.set(it.cx, 2, it.cz);
    paintLight();
    it.lamp.distance = v ? 30 : 13; it.lamp.intensity = v ? 13 : 16;
  }
  function enterVenue(v) {
    if (driving || inside || crossing) return;
    crossing = true;
    chirp([330, 440], 0.09, 'triangle');
    ui.fade(() => {
      crossing = false;
      if (driving || inside) return;
      if (!v.built) { rooms.build(v); scene.add(v.group); }
      inside = v;
      showRoom(v);
      me.x = v.cx; me.z = v.cz + v.D - 2.5; me.y = 0; me.vy = 0; me.air = false; me.v = 0; me.a = PI;
      view.yaw = 0; view.pitch = v.camPitch ?? 0.5; view.dist = v.camDist ?? 7; view.intro = 0; near = undefined;
      view.x = me.x; view.y = 1.55; view.z = me.z;
      v.update(clock.value, 0.016);
      follow(0.016, true);
      ui.toast(v.name, v.hello);
    });
  }
  function leaveVenue() { if (crossing) return; crossing = true; ui.fade(() => { crossing = false; exitInterior(); }); }

  function enterInterior(it) {
    if (driving || inside) return;
    inside = it;
    me.x = it.cx; me.z = it.cz + 2.7; me.y = 0; me.vy = 0; me.air = false; me.v = 0;
    me.a = PI; me.lastX = me.x; me.lastZ = me.z;
    view.yaw = 0; view.pitch = 0.92; view.dist = 11.5; view.intro = 0; near = undefined;
    view.x = me.x; view.y = me.y + 1.55; view.z = me.z;
    chirp([330, 220], 0.09, 'triangle');
    follow(0.016, true);
    ui.toast(`${HOME_NAMES[it.homeIdx]} home`, 'Mind the chai. The red mat takes you back out.');
  }
  function exitInterior() {
    if (!inside) return;
    const h = inside.home;
    const walked = inside.walk;
    inside = null;
    if (walked) showRoom(null);
    me.x = h.stepX; me.z = h.stepZ; me.y = floorAt(me.x, me.z);
    me.vy = 0; me.air = false; me.v = 0; me.a = h.ry;
    view.yaw = h.ry + PI; view.pitch = 0.2; view.intro = 0; near = undefined;
    view.x = me.x; view.y = me.y + 1.55; view.z = me.z;
    chirp([220, 330], 0.09, 'triangle');
    follow(0.016, true);
  }

  /* the rooms themselves are drawn in rooms.js, each the first time it is entered */
  const venues = [];
  function openDoors() {
    indoors = () => !!(inside && inside.walk);
    rooms = window.TOWN_ROOMS({ T, Kit, Flats, model, CYL, CONE, BALL, RING, picAt: PICS.at, picMat: () => picMesh.material, places, folk, addFolk, say, clock, me, PF, projectCard, chirp, ui, small, still, land, inside: () => !!(inside && inside.walk), leave: leaveVenue });
    rocket = rooms.makeRocket(scene, burst);
    doors.forEach((d) => {
      const v = d.kind === 'lab' ? rooms.venue('AI Lab', d.home, (S) => rooms.lab(S, rocket), { hello: 'Seven rooms, all working. There is something to try in each one.' })
        : d.kind === 'cafe' ? rooms.venue('Jheel Cafe', d.home, rooms.cafe, { hello: 'Find a seat by the stream. The cat is the manager.' })
          : d.kind === 'college' ? rooms.venue('Ayush College', d.home, rooms.college, { hello: 'Classes chal rahi hain. Chup chaap andar aaiye.', camPitch: 0.3, camDist: 5.2 })
            : d.kind === 'classes' ? rooms.venue('Classrooms', d.home, rooms.classrooms, { hello: 'Science west mein, computers east mein.', camPitch: 0.3, camDist: 5.2 })
              : d.kind === 'office' ? rooms.venue('AWWFISS Office', d.home, rooms.office, { hello: 'Welcome to AWWFISS. Do floor hai — seedhi beech mein hai.', camPitch: 0.32, camDist: 5.4 })
                : rooms.venue(d.p.name, d.home, (S) => rooms.SHOPS[rooms.shopOf(d.p)](S, rooms.live.find((l) => l.name === d.p.name)), { hello: 'Look around. The real site is at the counter.' });
      venues.push(v);
      places.push({ x: d.x, z: d.z, r: d.kind === 'shop' ? 3.4 : 2.6, verb: 'Go into', name: d.kind === 'lab' ? 'the AI Lab' : v.name, act: () => enterVenue(v) });
    });
    places.push({ x: -53.2, z: -16.4, r: 2, verb: 'Launch', name: 'the rocket', act: () => { if (rocket.launch()) { chirp([440, 440, 440, 880], 0.16, 'square', 0.04); ui.toast('Launch started', 'Stand still and look up. It may even land.'); } } });
    const crew = { top: '#f2672a', bottom: '#22304a', role: 'worker', job: 'crew', hairStyle: 'cap', capColor: '#fffaf0' };
    rocket.crew.push(
      addFolk({ ...crew, name: 'Captain Joshi', x: -55.2, z: -17, a: PI, skin: '#8a5a3c', stache: true, homeIdx: 0, lines: ['Teen, do, ek... aur ungli dabao!', 'Kabhi land, kabhi dhamaka. Science hai.', 'Peeche raho, garam hai!'] }),
      addFolk({ ...crew, name: 'Swati the engineer', x: -48.8, z: -21.4, a: -PI / 2 - 0.35, skin: '#c68f67', hairStyle: 'long', homeIdx: 2, wear: 'band', lines: ['Is baar legs theek khulenge.', 'Hawa ki speed perfect hai.', 'Pichli baar tedha land hua tha.'] })
    );
    rocket.crew.forEach((n) => { n.pose = (p, t) => { // hands up for a landing, heads down for a bang
      const s = rocket.state;
      if (s === 'landed' && rocket.t > 3) { p.armL.rotation.x = p.armR.rotation.x = -2.8 + sin(t * 9 + n.seed) * 0.25; p.armL.rotation.z = -0.4; p.armR.rotation.z = 0.4; } else if (s === 'wreck' && rocket.t > 4) { p.armL.rotation.x = p.armR.rotation.x = -2.3; p.armL.rotation.z = 0.5; p.armR.rotation.z = -0.5; p.head.rotation.x = 0.35; } else if (s === 'up' || s === 'fall') { p.head.rotation.x = -0.6; p.armR.rotation.x = -2.2; p.armR.rotation.z = -0.35; } else rooms.POSE.clip(p, t, n);
    }; });
    addFolk({ name: 'Aarav', x: 6.3, z: 26.75, a: 0, top: '#3d5bff', bottom: '#33404f', skin: '#d39c72', role: 'sitter', sitting: true, actPose: 'sit', homeIdx: 5, lines: ['Yahan se jheel bhi dikhti hai.', 'Andar ek ped hai, sach mein!'] });
    addFolk({ name: 'Kavya', x: 6.3, z: 28.85, a: PI, top: '#ffd84d', bottom: '#33404f', skirt: '#e8543f', dress: true, skin: '#b97a56', hairStyle: 'long', role: 'sitter', sitting: true, actPose: 'sit', homeIdx: 5, lines: ['Cold coffee yahan ki best hai.', 'Andar guitar baj raha hai, suno.'] });
  }

  /* the people who live in those three homes */
  addFolk({ name: 'Meera · Sharma home', x: INTERIORS[0].cx - 2.8, z: INTERIORS[0].cz - 3.05, a: 0, top: '#e8543f', bottom: '#7b52c7', skirt: '#7b52c7', dress: true, skin: '#b97a56', hairStyle: 'bun', accent: '#ffd84d', indoor: true, resident: true, sitting: true, actPose: 'sit', homeIdx: 0, lines: ['Aao aao, baitho. Chai ban rahi hai.', 'Yeh ghar mera sabse pyaara kona hai.', 'Tum cups dhoondh rahe ho na?', 'Bahar town kaisa lag raha hai aaj?'] });
  addFolk({ name: 'Prakash · Sharma home', wear: 'apron', x: INTERIORS[0].cx - 4.15, z: INTERIORS[0].cz + 2.4, a: -PI / 2, top: '#19715c', bottom: '#33404f', skin: '#8a5a3c', hairStyle: 'short', accent: '#fff4e2', indoor: true, resident: true, actPose: 'cook', prop: 'cup', homeIdx: 0, lines: ['Khana-bas 5 minute!', 'Kitchen se town bahut sundar dikhta hai.', 'Chai mein elaichi meri secret hai.', 'Raat ko sab ghar aa jate hain.'] });
  addFolk({ name: 'Dadi Ji · Rana home', glasses: true, x: INTERIORS[1].cx - 3.4, z: INTERIORS[1].cz - 2.95, a: PI, top: '#8a7a5f', bottom: '#7a6a55', skirt: '#b8a48e', dress: true, skin: '#c68f67', hairStyle: 'bun', hairColor: '#d8d8d8', scale: 0.92, indoor: true, resident: true, sitting: true, actPose: 'read', prop: 'book', homeIdx: 5, lines: ['Kitab padh rahi hoon, adab se baitho.', 'Yeh town mere haathon basa hai.', 'Laptop dekha? Hum bhi digital hain!', 'Chai la raha hai koi?'] });
  addFolk({ name: 'Vivaan · Rana home', floorSit: true, x: INTERIORS[1].cx + 0.2, z: INTERIORS[1].cz + 1.15, a: PI, top: '#3d5bff', bottom: '#e5313f', skin: '#d39c72', hairStyle: 'short', scale: 0.6, indoor: true, resident: true, sitting: true, actPose: 'play', homeIdx: 5, lines: ['Dekho mera tower!', 'Main bada hokar taxi driver banunga!', 'Dadi Ji ki kitabein meri hain.', 'Bahar bache khel rahe hain!'] });
  addFolk({ name: 'Arjun · Rawat home', glasses: true, x: INTERIORS[2].cx + 4.3, z: INTERIORS[2].cz - 2, a: PI / 2, top: '#22304a', bottom: '#5b6472', skin: '#6e4530', hairStyle: 'short', accent: '#ffd84d', indoor: true, resident: true, actPose: 'read', prop: 'book', homeIdx: 8, lines: ['Bas ek page aur... theek hai, do page.', 'Yeh kitaab tumhe bhi padhni chahiye.', 'Library wali deewar meri jaan hai.', 'Raat ko yahan lamp jalega.'] });
  addFolk({ name: 'Sana · Rawat home', x: INTERIORS[2].cx + 3.1, z: INTERIORS[2].cz + 3.25, a: PI, top: '#7b52c7', bottom: '#fff4e2', skirt: '#ffd84d', dress: true, skin: '#d39c72', hairStyle: 'long', accent: '#ff8fc0', indoor: true, resident: true, sitting: true, actPose: 'sit', homeIdx: 8, lines: ['Dinner ready hai, baitho.', 'Is ghar ki khushboo alag hai.', 'Tum town ghoom aaye saara?', 'Window se raat ke taare dikhte hain.'] });

  /* --- behaviour: walking, working, chatting, playing, arguing, going home --- */
  let recoveries = 0;
  const pointFree = (x, z) => { // is a spot clear of walls, the lake and the valley edge?
    if (hypot(x, z) > 63 || wet(x, z)) return false;
    for (const w of walls) {
      if (w.r !== undefined) { if (hypot(x - w.x, z - w.z) < w.r + 0.5) return false; }
      else if (abs(x - w.x) < w.w + 0.5 && abs(z - w.z) < w.d + 0.5) return false;
    }
    return true;
  };
  const openWay = (x, z, tx, tz, far = 12) => { // could someone walk straight there?
    const d = hypot(tx - x, tz - z), k = Math.ceil(d / 0.5);
    if (d > far) return false;
    for (let i = 1; i <= k; i++) if (!pointFree(mix(x, tx, i / k), mix(z, tz, i / k))) return false;
    return true;
  };
  const onMap = (n) => !n.away && !n.indoor && !(n.enterT > 0);
  const settled = (n) => n.sitting ? posted(n) : n.role === 'duel' ? DUEL.stage === 'argue' : n.role !== 'walker' && n.role !== 'patrol' && !n.goingHome && (n.mode === 'busy' || (n.mode === 'post' && hypot(n.x - n.spotX, n.z - n.spotZ) < 0.7));
  const rest = (n, dt) => { n.walkAmt *= exp(-dt * 8); };
  function sidestep(n, want) { // someone in the way: pass on the free side instead of walking through them
    const c = cos(want), s = sin(want);
    let bend = 0;
    const look = (o) => {
      const dx = o.x - n.x, dz = o.z - n.z, d = hypot(dx, dz);
      if (d > 1.9 || d < 0.01 || dx * s + dz * c < 0.05) return;
      const side = dx * c - dz * s;
      if (abs(side) < 0.75) { const b = (side < -0.06 ? 1 : -1) * (1.15 - d * 0.5); if (abs(b) > abs(bend)) bend = b; }
    };
    for (const o of folk) if (o !== n && o !== n.rival && onMap(o)) look(o);
    if (!driving && !inside) look(me);
    for (const b of [bend, -bend]) if (b && pointFree(n.x + sin(want + b) * 0.8, n.z + cos(want + b) * 0.8)) return want + b;
    return want;
  }
  function stepToPoint(n, tx, tz, dt, speed) {
    if (!isFinite(tx) || !isFinite(tz) || !isFinite(n.x) || !isFinite(n.z)) { n.walkAmt = 0; return true; }
    const dx = tx - n.x, dz = tz - n.z, d = hypot(dx, dz);
    if (d < 0.2) { n.walkAmt = 0; return true; }
    let want = Math.atan2(dx, dz);
    if (d > 1.3) { // look ahead: steer around a wall or post instead of pressing into it
      const probe = (a) => pointFree(n.x + sin(a) * 0.95, n.z + cos(a) * 0.95);
      if (!probe(want)) {
        if (probe(want - 0.85)) want -= 0.85;
        else if (probe(want + 0.85)) want += 0.85;
        else if (probe(want - 1.7)) want -= 1.7;
        else if (probe(want + 1.7)) want += 1.7;
      }
    }
    if (d > 0.8 && !n.leaving) want = sidestep(n, want);
    n.a += turn(n.a, want) * min(1, dt * 7);
    const ox = n.x, oz = n.z;
    move(n, sin(n.a) * speed * dt, cos(n.a) * speed * dt, 0.34, false);
    const moved = hypot(n.x - ox, n.z - oz);
    n.walkAmt = mix(n.walkAmt, clamp(moved / max(dt * speed, 0.001), 0, 1.3), 0.4);
    n.phase += moved * 3.3;
    return d < 0.85;
  }
  function followPath(n, dt, speed, loose = false) {
    if (!n.path || !n.path.length) { n.walkAmt *= 0.8; return true; }
    // stuck means barely moving while trying to move (walkAmt alone decays too fast to spot it)
    if (hypot(n.x - n.lastX, n.z - n.lastZ) < speed * dt * 0.35) n.stuckT += dt; else n.stuckT = 0;
    n.lastX = n.x; n.lastZ = n.z;
    if (n.stuckT > 1.4) {
      recoveries++;
      const fin = n.path[n.path.length - 1];
      n.stuckT = 0;
      let side = null;
      for (const s of [1, -1]) { // sidestep to whichever side is clear, then re-route from there
        const px = n.x + cos(n.a) * 1.4 * s + sin(n.a) * 0.6;
        const pz = n.z - sin(n.a) * 1.4 * s + cos(n.a) * 0.6;
        if (pointFree(px, pz)) { side = { x: px, z: pz }; break; }
      }
      if (!side && pointFree(n.x - sin(n.a) * 1.2, n.z - cos(n.a) * 1.2)) side = { x: n.x - sin(n.a) * 1.2, z: n.z - cos(n.a) * 1.2 };
      if (side) n.path = [side, ...pathTo(side.x, side.z, fin.x, fin.z)];
      else { n.path = null; n.wait = 0.6; n.walkAmt = 0; return true; }
    }
    const target = n.path[0];
    const done = stepToPoint(n, target.x, target.z, dt, speed);
    const arrived = n.path.length === 1 && loose ? hypot(target.x - n.x, target.z - n.z) < 1.05 : done;
    if (arrived) n.path.shift();
    return !n.path.length;
  }
  /* A post and a round: people with a job do it for a while, take a short round
     (carry, sell, wipe the taxi, stretch their legs), then come back to it. */
  const posted = (n) => n.resident || n.mode === 'post';
  function route(n, x, z) { // straight there if nothing is in the way, otherwise along the pavements
    const d = hypot(x - n.x, z - n.z), k = Math.ceil(d / 0.6);
    let clear = d < 16;
    for (let i = 3; clear && i < k - 2; i++) clear = pointFree(mix(n.x, x, i / k), mix(n.z, z, i / k));
    n.lastX = n.x; n.lastZ = n.z; n.stuckT = 0;
    return clear ? [{ x, z }] : pathTo(n.x, n.z, x, z, n.lane || 0);
  }
  const tourOf = (n) => n.tour !== 'taxi' ? n.tour : [2.1, -2.1].map((s) => [taxi.x + cos(taxi.a) * s, taxi.z - sin(taxi.a) * s, taxi.x, taxi.z]);
  function postStep(n, dt) { // true while they are at their post
    const far = hypot(n.x - n.spotX, n.z - n.spotZ), pace = n.commute ? 3.2 : n.speed || 1.35; // brisk on the way to work
    if (n.mode === 'post') {
      if (n.pace) { // busy behind a counter: a few steps along it and back
        n.duty -= dt;
        if (n.duty <= 0) { n.duty = 3 + Math.random() * 3; n.side = n.side ? 0 : pickOf([-1, 1]); }
        const to = n.spotZ + (n.side || 0) * n.pace, dz = to - n.z;
        if (abs(dz) > 0.05) { const q = clamp(dz, -dt * 0.9, dt * 0.9); n.z += q; n.phase += abs(q) * 3.3; n.walkAmt = 0.6; n.a += turn(n.a, dz > 0 ? 0 : PI) * min(1, dt * 7); }
        else { n.walkAmt *= exp(-dt * 8); n.a += turn(n.a, n.faceA) * min(1, dt * 5); }
        return true;
      }
      if (far > 0.6) { n.mode = 'back'; n.path = null; n.tries = 0; return false; }
      n.walkAmt *= exp(-dt * 8);
      n.a += turn(n.a, n.faceA) * min(1, dt * 4);
      if (n.tour && (n.duty -= dt) <= 0 && !(n.tour === 'taxi' && (driving || hypot(taxi.x - n.x, taxi.z - n.z) > 14))) { n.mode = 'go'; n.stop = 0; n.path = null; }
      return n.mode === 'post';
    }
    if (n.mode === 'go') {
      const stops = tourOf(n), q = stops[n.stop];
      if (!q || (n.tour === 'taxi' && driving)) { n.mode = 'back'; n.path = null; n.tries = 0; return false; }
      n.path = n.path || route(n, q[0], q[1]);
      if (followPath(n, dt, pace, true)) { n.path = null; n.mode = 'busy'; n.wait = 3.5 + Math.random() * 2.5; n.look = [q[2], q[3]]; }
    } else if (n.mode === 'busy') {
      n.walkAmt *= exp(-dt * 8); faceTo(n, n.look[0], n.look[1], dt);
      if ((n.wait -= dt) <= 0) { n.stop++; n.mode = 'go'; }
    } else if (n.mode === 'back') {
      n.path = n.path || route(n, n.spotX, n.spotZ);
      const there = followPath(n, dt, pace, true);
      if (far < 1.5 || (far < 4.6 && n.stuckT > 0.5) || (there && ++n.tries > 3)) { n.mode = 'settle'; n.path = null; } else if (there) n.path = null;
    } else { // settle: the last steps, onto the bench or behind the counter
      const q = min(1, dt * 1.5 / max(far, 0.001));
      if (far > 0.25) faceTo(n, n.spotX, n.spotZ, dt * 2);
      n.x = mix(n.x, n.spotX, q); n.z = mix(n.z, n.spotZ, q);
      n.phase += min(far, dt * 1.5) * 3.3; n.walkAmt = 0.8;
      if (far < 0.05) { n.mode = 'post'; n.commute = false; n.duty = 12 + Math.random() * 14; }
    }
    return false;
  }
  function moveChat(c, dt) { // after a while they wander off together and carry on talking somewhere else
    if (!posted(c.a) || !posted(c.b) || (c.stay -= dt) > 0) return;
    c.stay = 18 + Math.random() * 12; c.at = (c.at + 1) % c.spots.length;
    const [x, z] = c.spots[c.at];
    c.a.spotX = c.b.spotX = x; c.a.spotZ = z - 0.9; c.b.spotZ = z + 0.9; c.a.faceA = 0; c.b.faceA = PI;
  }
  function walkerStep(n, dt) {
    if (n.path) { if (followPath(n, dt, n.speed)) { n.path = null; n.wait = 0.8 + Math.random() * 2.2; } }
    else if (n.wait > 0) { n.wait -= dt; n.walkAmt *= exp(-dt * 8); }
    else {
      let dest, idx = -1, tries = 0; // head somewhere nobody else is already heading: no two people trailing the same errand
      do {
        idx = pickOf(n.nodes || ALL_BASE);
        dest = NODES[idx];
      } while (tries++ < 8 && (hypot(dest.x - n.x, dest.z - n.z) < 6 || folk.some((o) => o !== n && o.destNode === idx && o.path)));
      n.destNode = idx;
      n.path = pathTo(n.x, n.z, dest.x, dest.z, n.lane || 0);
    }
  }
  function pickIdleKind(n) { // what a person does with a spare moment instead of just standing there
    const nearSomeone = hypot(me.x - n.x, me.z - n.z) < 8 || folk.some((o) => o !== n && !o.away && hypot(o.x - n.x, o.z - n.z) < 7);
    return pickOf(nearSomeone ? ['look', 'phone', 'wave', 'stretch', 'look'] : ['look', 'phone', 'stretch', 'look']);
  }
  const faceTo = (n, x, z, dt) => { if (!isFinite(x) || !isFinite(z) || !isFinite(n.x) || !isFinite(n.z)) return; n.a += turn(n.a, Math.atan2(x - n.x, z - n.z)) * min(1, dt * 5); };
  function startHome(n) {
    n.goingHome = true; n.leaving = false; if (n.role !== 'walker') { n.mode = 'back'; n.tries = 0; n.bounceY = 0; n.commute = true; } n.talkT = 0; n.enterT = 0; n.homeT = 0;
    if (n.role === 'duel') { DUEL.stage = 'calm'; DUEL.t = 18; } // tomorrow they argue again, from the start
    n.path = pathTo(n.x, n.z, n.home.stepX, n.home.stepZ); // to the doorstep first; the walk through the door is the last step (in updatePeople)
    n.lastX = n.x; n.lastZ = n.z; n.stuckT = 0;
    n.pauseT = 0;
    if (hypot(me.x - n.x, me.z - n.z) < 14 && folk.filter((o) => o.homeSay && o.lineT > 0).length < 2) { // one or two say it, not a chorus
      n.homeSay = true;
      say(n, n.scale < 0.7 ? 'Mummy bula rahi hai, bye!' : pickOf([`Ghar ja ${n.she ? 'rahi' : 'raha'} hoon, raat ho gayi!`, 'Chalo, kal milte hain!', 'Andhera ho gaya, ghar chalein.']), 2.6);
    }
  }
  const held = (n) => n.talkT > 0 || n.pauseT > 0 || n.dodge > 0;
  function updateDuel(dt) { // once a frame
    const { a, b } = DUEL;
    if (a.away || b.away || a.goingHome || b.goingHome || a.leaving || b.leaving) return;
    const apart = hypot(a.x - b.x, a.z - b.z), heard = hypot(me.x - a.x, me.z - a.z) < 12;
    const send = (n, x, z) => { n.path = route(n, x, z); n.wait = 0; };
    const walk = (n, speed) => { if (held(n)) return false; if (!n.path) { rest(n, dt); return true; } if (followPath(n, dt, speed, true)) n.path = null; return !n.path; };
    if (DUEL.stage === 'calm') {
      DUEL.t -= dt;
      if (DUEL.t > 0 || held(a) || held(b)) return;
      if (apart < 3.4 && openWay(a.x, a.z, b.x, b.z)) { DUEL.stage = 'argue'; DUEL.t = 14; DUEL.idx = -1; DUEL.sayT = 0; a.path = b.path = null; } // their errands crossed
      else if (DUEL.t < -20) { DUEL.stage = 'meet'; DUEL.t = 60; send(a, -18.9, 0.7); send(b, -17.5, 0.7); } // or both turn up at the same spot in the bazaar
    } else if (DUEL.stage === 'meet') {
      const da = walk(a, 1.6), db = walk(b, 1.6);
      if (da && db) { DUEL.stage = 'argue'; DUEL.t = 14; DUEL.idx = -1; DUEL.sayT = 0; }
      else if ((DUEL.t -= dt) < 0) { DUEL.stage = 'calm'; DUEL.t = 14; a.path = b.path = null; }
    } else if (DUEL.stage === 'argue') {
      for (const [n, o] of [[a, b], [b, a]]) {
        if (held(n)) continue;
        if (apart > 1.35) stepToPoint(n, o.x, o.z, dt, 1.2); else { rest(n, dt); faceTo(n, o.x, o.z, dt); }
      }
      if ((DUEL.t -= dt) < -12) DUEL.idx = 99; // never stuck shouting at each other
      if (apart < 2 && (DUEL.sayT -= dt) <= 0) {
        DUEL.sayT = 1.75; DUEL.idx++;
        if (DUEL.idx < DUEL_LINES.length) {
          say(DUEL.idx % 2 ? b : a, DUEL_LINES[DUEL.idx], 1.65);
          if (heard) chirp([DUEL.idx % 2 ? 210 : 160], 0.08, DUEL.idx > 5 ? 'triangle' : 'sawtooth', 0.025);
        }
      }
      if (DUEL.idx >= DUEL_LINES.length) { // forgiven: off to the chai stall together
        DUEL.stage = 'storm'; DUEL.t = 70;
        a.path = pathTo(a.x, a.z, -5.4, 33.4, 0.5); b.path = pathTo(b.x, b.z, -5.4, 34.8, -0.5);
        for (const n of [a, b]) { n.lastX = n.x; n.lastZ = n.z; n.stuckT = 0; }
      }
    } else if (DUEL.stage === 'storm') {
      const da = walk(a, 1.5), db = walk(b, 1.5);
      if ((da && db) || (DUEL.t -= dt) < 0) { DUEL.stage = 'calm'; DUEL.t = 16 + Math.random() * 12; a.path = b.path = null; a.wait = b.wait = 3; say(a, 'Bhola, do cutting!', 2.4); }
    }
  }

  /* --- sharing the street: nobody passes through anybody, and the taxi has right of way --- */
  const DODGE = ['Arre! Dekh ke chalao!', 'Bach gaye!', 'Aaram se, taxi hai ya rocket?', 'Oye oye oye!', 'Horn to bajao!'];
  let hornT = 0, dodgeSay = 0;
  function jumpAside(n, dt) { // true while they are leaping out of the taxi's way
    if (n.dodge > 0) {
      n.dodge -= dt;
      move(n, n.dvx * dt, n.dvz * dt, 0.34, false);
      n.bounceY = max(0, sin(clamp(n.dodge / 0.5, 0, 1) * PI)) * 0.55;
      if (n.dodge <= 0) { n.bounceY = 0; n.pauseT = 1.1; n.wavePause = false; n.path = n.path && n.path.length ? pathTo(n.x, n.z, n.path[n.path.length - 1].x, n.path[n.path.length - 1].z, n.lane) : null; }
      faceTo(n, taxi.x, taxi.z, dt * 2);
      return true;
    }
    if (!driving || abs(taxi.v) < 1.5 || n.pace || (n.sitting && posted(n))) return false;
    const dir = taxi.v < 0 ? -1 : 1, fx = sin(taxi.a) * dir, fz = cos(taxi.a) * dir, dx = n.x - taxi.x, dz = n.z - taxi.z;
    const ahead = dx * fx + dz * fz, side = dx * fz - dz * fx;
    if (ahead < -0.8 || ahead > 2.4 + abs(taxi.v) * (hornT > 0 ? 0.8 : 0.5) || abs(side) > 1.9) return false;
    let s = side < 0 ? -1 : 1;
    const gap = (k) => 2.5 - side * k; // how far they must go on that side
    if (!pointFree(n.x + fz * s * gap(s), n.z - fx * s * gap(s)) && pointFree(n.x - fz * s * gap(-s), n.z + fx * s * gap(-s))) s = -s;
    n.dodge = 0.5; n.dvx = fz * s * gap(s) / 0.5; n.dvz = -fx * s * gap(s) / 0.5;
    if (dodgeSay <= 0) { dodgeSay = 1.2; say(n, pickOf(DODGE), 1.9); chirp([700, 980], 0.06, 'triangle', 0.04); }
    return true;
  }
  function keepApart(dt) {
    for (let i = 0; i < folk.length; i++) {
      const a = folk[i];
      if (!onMap(a) || a.leaving || (a.mode === 'settle' && (a.sitting || a.pace))) continue;
      for (let j = i + 1; j < folk.length; j++) {
        const b = folk[j];
        if (!onMap(b) || b.leaving || (b.mode === 'settle' && (b.sitting || b.pace))) continue;
        let dx = a.x - b.x, dz = a.z - b.z, d = hypot(dx, dz);
        if (!isFinite(d)) continue; // one bad position must never poison everyone else
        const m = 0.34 * (a.scale + b.scale);
        if (d >= m) continue;
        const fa = settled(a), fb = settled(b);
        if (fa && fb) continue;
        if (d < 0.01) { dx = 0.01; dz = 0; d = 0.01; }
        const q = min(m - d, dt * 4) / d, half = fa || fb ? 1 : 0.5;
        if (!fa) move(a, dx * q * half, dz * q * half, 0.34, false);
        if (!fb) move(b, -dx * q * half, -dz * q * half, 0.34, false);
      }
    }
    for (const n of folk) { // you, on foot or at the wheel
      if (n.away || n.enterT > 0 || !!n.indoor !== !!inside) continue;
      const dx = n.x - me.x, dz = n.z - me.z, d = hypot(dx, dz) || 0.01;
      if (!isFinite(dx) || !isFinite(dz)) continue;
      if (driving) {
        if (d > 1.72 || n.pace || (n.sitting && posted(n))) continue;
        move(n, 0, 0, 0.34, false);
        const e = hypot(n.x - taxi.x, n.z - taxi.z) || 0.01;
        if (e < 1.5) { move(taxi, (taxi.x - n.x) / e * (1.6 - e), (taxi.z - n.z) / e * (1.6 - e), 1.35, true); taxi.v *= 0.4; me.x = taxi.x; me.z = taxi.z; } // nowhere left to jump: the taxi stops
        continue;
      }
      const m = 0.36 + 0.34 * n.scale;
      if (d >= m || me.y > n.y + 1.2) continue;
      const q = (m - d) / d, give = n.resident || settled(n) ? 0 : 0.5;
      if (give) move(n, dx * q * give, dz * q * give, 0.34, false);
      move(me, -dx * q * (1 - give), -dz * q * (1 - give), 0.38, false);
      hero.position.x = me.x; hero.position.z = me.z;
    }
  }
  const HELLO = ['Namaste!', 'Aur, sab badhiya?', 'Kaise ho?', 'Ghoomne nikle ho?', 'Suno, ek baat bataun?'];
  function notice(n, dt) { // someone comes close: they stop, look up and wave, so you can talk without chasing them
    n.coolN = (n.coolN || 0) - dt;
    if (n.pauseT > 0) {
      n.pauseT -= dt;
      if (near && near === n.place && me.v < 1 && (n.holdT -= dt) > 0) n.pauseT = max(n.pauseT, 0.4);
      return;
    }
    if (n.coolN > 0 || driving || inside || n.talkT > 0 || !(n.role === 'walker' || n.role === 'patrol' || (n.role === 'duel' && DUEL.stage === 'calm'))) return;
    if (hypot(me.x - n.x, me.z - n.z) > 3 || me.v > 6.5) return;
    n.pauseT = 2.6; n.holdT = 8; n.coolN = 18; n.wavePause = true;
    if (Math.random() < 0.6) say(n, nightGoal > 0.5 ? 'Shubh raatri!' : pickOf(HELLO), 2.2);
  }

  function syncFolk(n, t, dt) {
    const p = n.parts, k = dt ? min(1, dt * 10) : 1;
    const at = posted(n), job = at || n.role === 'patrol' || n.job === 'vendor' ? n.job : null;
    if (n.sitting && at && n.walkAmt <= 0.03) { p.legL.rotation.x = -1.35; p.legR.rotation.x = -1.35; } // seated, until they actually walk somewhere
    else if (n.walkAmt > 0.03) {
      const s = sin(n.phase), amt = n.walkAmt;
      p.legL.rotation.x = s * 0.62 * amt; p.legR.rotation.x = -s * 0.62 * amt;
      p.armL.rotation.x = -s * 0.55 * amt; p.armR.rotation.x = s * 0.55 * amt;
      p.armL.rotation.z = -0.1; p.armR.rotation.z = 0.1;
      p.body.position.y = 0.82 + abs(cos(n.phase)) * 0.05 * amt;
      p.body.rotation.x = (n.stoop || 0) + 0.12 * amt;
    } else {
      p.legL.rotation.x = mix(p.legL.rotation.x, 0, k);
      p.legR.rotation.x = mix(p.legR.rotation.x, 0, k);
      p.armL.rotation.x = mix(p.armL.rotation.x, sin(t * 1.4 + n.seed) * 0.07, k);
      p.armR.rotation.x = mix(p.armR.rotation.x, sin(t * 1.4 + n.seed + 1.3) * 0.07, k);
      p.armL.rotation.z = mix(p.armL.rotation.z, -0.1, k);
      p.armR.rotation.z = mix(p.armR.rotation.z, 0.1, k);
      p.body.position.y = mix(p.body.position.y, 0.82 + sin(t * 1.6 + n.seed) * 0.012, k);
      p.body.rotation.x = mix(p.body.rotation.x, n.stoop || 0, k);
    }
    p.body.rotation.y = 0;
    p.head.rotation.set(0, 0, 0);
    if (!n.chat && n.walkAmt <= 0.03) p.head.rotation.y = sin(t * 0.4 + n.seed * 2) * 0.35;

    /* job and situation poses layer over the walking/idle base */
    if (job === 'chai' || (at && n.actPose === 'cook')) {
      p.armR.rotation.x = -0.85 + sin(t * (n.job ? 5.2 : 3.4) + n.seed) * 0.38;
      p.armR.rotation.z = 0.3; p.armL.rotation.x = -0.7;
      p.head.rotation.y = sin(t * 0.45 + n.seed) * 0.5;
    } else if (job === 'shop') {
      if (hypot(me.x - n.x, me.z - n.z) < 11) { p.armR.rotation.x = -2.45 + sin(t * 6) * 0.3; p.armR.rotation.z = 0.35; }
      else { p.armR.rotation.x = sin(t * 1.3 + n.seed) * 0.08; p.armR.rotation.z = 0.1; }
      p.armL.rotation.x = -0.9; p.armL.rotation.z = -0.2;
    } else if (job === 'driver') {
      if (hypot(me.x - n.x, me.z - n.z) < 8) { p.armR.rotation.x = -2.4 + sin(t * 6.5) * 0.3; p.armR.rotation.z = 0.35; p.armL.rotation.z = -0.1; p.armL.rotation.x *= 0.5; }
      else { p.armL.rotation.x = -0.8; p.armL.rotation.z = -0.55; p.armR.rotation.x = -0.8; p.armR.rotation.z = 0.55; }
      p.legR.rotation.x += sin(t * 2.2 + n.seed) * 0.1;
    } else if (job === 'sweep') {
      p.body.rotation.y = sin(t * 2.1 + n.seed) * 0.4;
      p.armR.rotation.x = -0.75 + sin(t * 2.1 + n.seed) * 0.32; p.armR.rotation.z = 0.2;
      p.armL.rotation.x = -0.55 + sin(t * 2.1 + n.seed + 0.5) * 0.28;
      p.head.rotation.x = 0.3;
    } else if (job === 'fish') {
      const pull = max(0, sin(clamp((t + 4) % 13, 0, 1.6) / 1.6 * PI)); // every so often something bites
      p.armR.rotation.x = -0.78 + sin(t * 1.2 + n.seed) * 0.05 - pull * 1.1; p.body.rotation.x = -pull * 0.22;
      p.armL.rotation.x = -0.62;
      p.head.rotation.y = sin(t * 0.3 + n.seed) * 0.3;
      p.body.position.y = 0.82 + sin(t * 1.1 + n.seed) * 0.012;
    } else if (job === 'vendor') {
      p.armL.rotation.x = -1.05 + sin(t * 1.6 + n.seed) * 0.12; // bouquet presented to the square
      p.armR.rotation.x = -0.55 + sin(t * 2.2 + n.seed) * 0.2;
      p.head.rotation.y = sin(t * 0.5 + n.seed) * 0.45;
    } else if (job === 'carry') {
      p.armL.rotation.x = -0.95; p.armL.rotation.z = -0.25;
      p.armR.rotation.x = -0.95; p.armR.rotation.z = 0.25;
      if (n.walkAmt <= 0.05) p.body.rotation.x = 0.38; // arrived: bending to put the parcel down
    } else if (job === 'pump') {
      const push = sin(t * 2.4 + n.seed);
      p.body.rotation.x = 0.28 + push * 0.18;
      p.armR.rotation.x = -0.75 + push * 0.3;
      p.armL.rotation.x = -0.65 + push * 0.26;
      p.head.rotation.x = 0.3;
    } else if (job === 'guard') {
      p.armL.rotation.x = -0.82; p.armL.rotation.z = -0.55;
      p.armR.rotation.x = -0.82; p.armR.rotation.z = 0.55;
      p.head.rotation.y = sin(t * 0.45 + n.seed) * 0.5;
      if (hypot(me.x - n.x, me.z - n.z) < 7) { p.armR.rotation.x = -2.5 + sin(t * 7 + n.seed) * 0.35; p.armR.rotation.z = 0.4; }
    }
    if (at && n.actPose === 'read') {
      p.armL.rotation.x = -0.95; p.armL.rotation.z = -0.15;
      p.armR.rotation.x = -0.8; p.armR.rotation.z = 0.2;
      p.head.rotation.x = 0.32;
    } else if (at && n.actPose === 'play') {
      p.armR.rotation.x = -0.7 + sin(t * 1.8 + n.seed) * 0.25;
      p.armL.rotation.x = -0.55 + cos(t * 1.5 + n.seed) * 0.2;
      p.head.rotation.x = 0.35;
    } else if (at && n.actPose === 'sit') {
      p.armL.rotation.x = -0.35; p.armL.rotation.z = -0.25;
      p.armR.rotation.x = -0.35; p.armR.rotation.z = 0.25;
    }
    if (n.mode === 'busy') { // on their round
      if (n.act === 'wipe') { p.body.rotation.x = 0.3; p.armR.rotation.x = -1.35 + sin(t * 5) * 0.28; p.armR.rotation.z = cos(t * 5) * 0.35; p.armL.rotation.x = -0.9; }
      else if (n.act === 'pour') { p.body.rotation.x = 0.35; p.armR.rotation.x = p.armL.rotation.x = -0.95 + sin(t * 1.6) * 0.2; p.head.rotation.x = 0.25; }
      else if (n.act === 'give') { p.armR.rotation.x = -1.25 + sin(t * 3) * 0.3; p.armL.rotation.x = -1.05; p.head.rotation.y = sin(t * 0.9 + n.seed) * 0.5; }
      else p.head.rotation.x = -0.15;
    }
    if (!n.job && (n.role === 'walker' || n.role === 'duel') && n.walkAmt <= 0.05 && !n.path) { // spare-moment activities, never just standing
      if (n.idleKind === 'phone') {
        p.head.rotation.x = 0.45; p.armR.rotation.x = -0.95; p.armR.rotation.z = 0.3; p.armL.rotation.x = -0.15;
      } else if (n.idleKind === 'stretch') {
        p.armL.rotation.x = -2.7 + sin(t * 1.8 + n.seed) * 0.12; p.armR.rotation.x = -2.7 + cos(t * 1.8 + n.seed) * 0.12;
        p.armL.rotation.z = -0.4; p.armR.rotation.z = 0.4; p.head.rotation.x = -0.18;
      } else if (n.idleKind === 'wave') {
        p.armR.rotation.x = -2.5 + sin(t * 7 + n.seed) * 0.35; p.armR.rotation.z = 0.4;
      } else {
        p.head.rotation.y = sin(t * 0.7 + n.seed) * 0.75;
      }
    }
    if (n.role === 'chat' && at && posted(n.partner)) {
      const speaking = n.chat.active === n;
      p.armR.rotation.x = speaking ? -0.9 + sin(t * 4 + n.seed) * 0.35 : -0.15;
      p.armL.rotation.x = speaking ? -0.5 + cos(t * 3.4 + n.seed) * 0.2 : -0.1;
      p.head.rotation.x = speaking ? 0.06 : 0.14;
      p.head.rotation.z = sin(t * 1.7 + n.seed) * 0.06;
    }
    if (n.role === 'duel' && DUEL.stage === 'argue' && DUEL.idx > 5) { // arms out: made up
      p.armL.rotation.x = p.armR.rotation.x = -1.25; p.armL.rotation.z = -0.35; p.armR.rotation.z = 0.35;
    } else if (n.role === 'duel' && DUEL.stage === 'argue' && n.walkAmt < 0.1) {
      p.armR.rotation.x = -1.1 + sin(t * 11 + n.seed * 3) * 0.55;
      p.armL.rotation.x = -0.9 + cos(t * 9 + n.seed * 2) * 0.45;
      p.armR.rotation.z = 0.35; p.armL.rotation.z = -0.35;
      p.body.rotation.x = 0.26 + sin(t * 9 + n.seed) * 0.05;
      p.head.rotation.x = 0.1 + sin(t * 7 + n.seed) * 0.07;
    }
    if (n.role === 'kid' && at) {
      if (n.kidRole === 'rope') { // cranking the rope round and round
        const c = cos(t * 5.6) * 0.16;
        p.armL.rotation.x = p.armR.rotation.x = -0.95 + c;
        p.armL.rotation.z = 0.42; p.armR.rotation.z = -0.42;
        p.head.rotation.x = 0.12;
      } else if (n.kidRole === 'jump') { // mid-air, again and again
        const up = n.bounceY / 0.36; p.legL.rotation.x = -0.55 * up; p.legR.rotation.x = 0.35 * up;
        p.armL.rotation.z = -0.55; p.armR.rotation.z = 0.55;
        p.armL.rotation.x = -0.3 + sin(t * 5.6) * 0.15; p.armR.rotation.x = -0.3 + cos(t * 5.6) * 0.15;
      }
    }
    if (n.carry) { p.armL.rotation.x = p.armR.rotation.x = -1.15; p.armL.rotation.z = 0.12; p.armR.rotation.z = -0.12; }
    if (n.pose && at && n.walkAmt <= 0.05 && n.talkT <= 0) n.pose(p, t, n);
    if (p.shinL) { const bend = n.sitting && at && n.walkAmt <= 0.03 ? 1.4 : 0; p.shinL.rotation.x = mix(p.shinL.rotation.x, bend, k); p.shinR.rotation.x = mix(p.shinR.rotation.x, bend * 0.92, k); }
    if (n.dodge > 0) { p.armL.rotation.x = p.armR.rotation.x = -2.8; p.armL.rotation.z = -0.5; p.armR.rotation.z = 0.5; p.legL.rotation.x = -0.6; p.legR.rotation.x = 0.4; }
    else if (n.pauseT > 0 && n.wavePause && n.pauseT > 0.9 && n.talkT <= 0) { p.armR.rotation.x = -2.6; p.armR.rotation.z = 0.35 + sin(t * 9) * 0.28; }
    { // eyes follow you when you are close and in front of them
      const to = turn(n.a, Math.atan2(me.x - n.x, me.z - n.z)), mind = hypot(me.x - n.x, me.z - n.z) < 5.5 && abs(to) < 1.5;
      n.lookW = mix(n.lookW || 0, mind ? 1 : 0, dt ? min(1, dt * 5) : 1);
      if (n.lookW > 0.01) { p.head.rotation.y = mix(p.head.rotation.y, clamp(to, -0.95, 0.95), n.lookW); p.head.rotation.x = mix(p.head.rotation.x, n.scale < 0.7 ? -0.2 : 0, n.lookW * 0.8); }
    }
    if (n.talkT > 0) { // talking to the player: gesture and turn the head their way
      p.armR.rotation.x = -0.85 + sin(t * 5 + n.seed) * 0.3;
      p.armL.rotation.x = -0.6 + cos(t * 4.3 + n.seed) * 0.25;
      p.armR.rotation.z = 0.25; p.armL.rotation.z = -0.25;
      p.head.rotation.y = clamp(turn(n.a, Math.atan2(me.x - n.x, me.z - n.z)), -0.75, 0.75);
      p.head.rotation.x = 0.08;
    }

    const groundY = n.indoor ? (n.room && n.room.upper && n.x > n.room.upper.x1 && n.x < n.room.upper.x2 && n.z > n.room.upper.z1 && n.z < n.room.upper.z2 ? n.room.upper.y : 0) : floorAt(n.x, n.z); // upstairs folk stand on their floor
    const seat = at ? n.seatOff || 0 : 0;
    n.y = dt ? mix(n.y, groundY + seat, min(1, dt * 14)) : groundY + seat;
    n.g.position.set(n.x, n.y + (n.bounceY || 0), n.z);
    n.g.rotation.y = n.a;
    n.shadow.position.set(n.x, groundY + 0.13, n.z);
    if (n.bubble) {
      const show = n.lineT > 0 && !n.away;
      n.bubble.sp.visible = show;
      if (show) n.bubble.sp.position.set(n.x, groundY + (n.sitting ? 2.0 : 2.5) * n.scale + sin(t * 2 + n.seed) * 0.05, n.z);
    }
    if (n.place && n.place.r > 0) {
      n.place.x = n.x + (n.placeOff && at ? n.placeOff[0] : 0);
      n.place.z = n.z + (n.placeOff && at ? n.placeOff[1] : 0);
    }
  }

  function updatePeople(dt) {
    const t = clock.value, nightOn = nightGoal > 0.5;
    hornT -= dt; dodgeSay -= dt;
    updateDuel(dt);
    for (const n of folk) {
      if (n.lineT > 0) n.lineT -= dt;
      if (n.room && n.room !== inside) continue;
      if (n.resident) {
        if (n.talkT > 0) n.talkT -= dt;
        syncFolk(n, t, dt);
        continue;
      }
      if (n.away) {
        if (!nightOn) {
          if ((n.outT = (n.outT ?? folk.filter((o) => o.home === n.home && o.away).indexOf(n) * 0.9) - dt) > 0) continue; // out of the door one by one
          n.outT = undefined;
          n.away = false; n.g.visible = true; n.shadow.visible = true;
          n.x = n.home.doorX; n.z = n.home.doorZ; n.y = floorAt(n.x, n.z); n.a = n.home.ry;
          n.lastX = n.x; n.lastZ = n.z; n.stuckT = 0;
          n.path = pathTo(n.x, n.z, n.home.stepX, n.home.stepZ);
          n.leaving = true;
          if (n.place) n.place.r = n.reach;
        } else continue;
      }
      if (!n.goingHome && nightOn) startHome(n);
      if (!n.leaving && !(n.enterT > 0) && jumpAside(n, dt)) { syncFolk(n, t, dt); continue; }
      if (n.goingHome) {
        if (!nightOn) { // morning came mid-journey: turn back to the day's business
          n.goingHome = false; n.enterT = 0; n.path = null; n.wait = 0.3;
        } else if (n.enterT > 0) { // at the doorstep: walk through the door and in
          n.enterT -= dt;
          const ix = n.home.doorX + sin(n.home.ry) * 0.9, iz = n.home.doorZ + cos(n.home.ry) * 0.9;
          faceTo(n, ix, iz, dt);
          n.x += (ix - n.x) * min(1, dt * 3.4);
          n.z += (iz - n.z) * min(1, dt * 3.4);
          n.walkAmt = 1; n.phase += dt * 9;
          if (n.enterT <= 0 || hypot(n.x - n.home.doorX, n.z - n.home.doorZ) < 0.3) {
            n.away = true; n.outT = undefined; n.goingHome = false; n.enterT = 0; n.g.visible = false; n.shadow.visible = false;
            if (n.bubble) n.bubble.sp.visible = false;
            if (n.place) n.place.r = 0;
            n.walkAmt = 0;
          }
        } else if (n.talkT > 0) { // stopped for a word on the way
          n.talkT -= dt; rest(n, dt); faceTo(n, me.x, me.z, dt);
        } else {
          n.homeT = (n.homeT || 0) + dt;
          if (n.homeT > 50) { n.homeT = 25; n.path = hypot(me.x - n.x, me.z - n.z) > 24 ? null : pathTo(n.x, n.z, n.home.stepX, n.home.stepZ); } // watchdog: a journey this long starts over, or ends if nobody is there to see it
          if (followPath(n, dt, n.speed * 2.6, true)) { // evening hurry: home before the lamps settle
            if (hypot(n.x - n.home.stepX, n.z - n.home.stepZ) < 1.7) n.enterT = 0.85;
            else { // route abandoned far from home: still better in than standing outside forever
              n.away = true; n.outT = undefined; n.goingHome = false; n.g.visible = false; n.shadow.visible = false;
              if (n.bubble) n.bubble.sp.visible = false;
              if (n.place) n.place.r = 0;
              n.walkAmt = 0;
            }
          }
        }
        syncFolk(n, t, dt);
        continue;
      }
      notice(n, dt);
      const frozen = n.talkT > 0 || n.pauseT > 0;
      if (frozen) {
        if (n.talkT > 0) n.talkT -= dt;
        n.walkAmt *= exp(-dt * 6);
        if (!n.sitting) faceTo(n, me.x, me.z, dt);
      }
      if (n.leaving) {
        if (!frozen && followPath(n, dt, 2.3)) n.leaving = false; // morning: out of the door and into the day, quickly
        syncFolk(n, t, dt);
        continue;
      }
      if ((n.role === 'walker' || n.role === 'duel') && !n.path && !n.goingHome) {
        n.idleT = (n.idleT ?? 2) - dt;
        if (n.idleT <= 0) { n.idleT = 3 + Math.random() * 3.5; n.idleKind = pickIdleKind(n); }
      }
      if (!frozen) {
        if (n.role === 'duel') {
          if (DUEL.stage === 'calm') walkerStep(n, dt);
        } else if (n.role === 'walker') walkerStep(n, dt);
        else if (n.role === 'sitter') {
          postStep(n, dt);
        } else if (n.role === 'patrol') {
          if (n.path) { if (followPath(n, dt, n.speed || 0.9)) { n.path = null; n.wait = 3.5; n.pt = ((n.pt || 0) + 1) % n.points.length; } }
          else if (n.wait > 0) { n.wait -= dt; n.walkAmt *= exp(-dt * 8); }
          else { const pt = n.points[n.pt || 0]; n.path = pathTo(n.x, n.z, pt[0], pt[1], n.lane || 0); n.lastX = n.x; n.lastZ = n.z; }
        } else if (n.role === 'worker') {
          postStep(n, dt);
          if (n.job === 'shop') {
            n.sayCool = (n.sayCool ?? 6) - dt;
            if (n.sayCool <= 0) { n.sayCool = 11 + Math.random() * 5; if (hypot(me.x - n.x, me.z - n.z) < 16) say(n, pickLine(n), 3); }
          }
        } else if (n.role === 'chat') {
          const o = n.partner;
          if (postStep(n, dt) && o && !o.away && posted(o)) faceTo(n, o.x, o.z, dt);
          if (n === n.chat.a) {
            const c = n.chat; if (posted(c.a) && posted(c.b)) c.t -= dt; moveChat(c, dt);
            if (c.t <= 0) { c.t = 3 + Math.random() * 2; c.active = c.active === c.a ? c.b : c.a; say(c.active, pickLine(c.active), 2.8); }
          }
        } else if (n.role === 'kid') {
          if (!postStep(n, dt)) n.bounceY = 0;
          else {
            n.bounceY = n.kidRole === 'jump' && ropeGroup.visible ? max(0, cos(t * 5.6)) ** 0.7 * 0.36 : 0; // off the ground just as the rope sweeps under
            if (n.kidRole === 'rope' && hypot(me.x - n.x, me.z - n.z) < 10) {
              n.sayCool = (n.sayCool ?? 5) - dt;
              if (n.sayCool <= 0) { n.sayCool = 7; say(n, pickLine(n), 2); }
            }
          }
        }
      }
      syncFolk(n, t, dt);
    }
    if (!KIDS[2].away && posted(KIDS[2])) { // Babloo's ball bounces beside the game
      kidBall.position.set(31.9, floorAt(31.9, -13.6) + 0.27 + abs(sin(t * 3.1)) * 0.22, -13.6);
      kidBall.rotation.y = t * 2;
    }
    ropeGroup.rotation.x = t * 5.6;
    ropeGroup.visible = KIDS.every((n) => posted(n) && !n.away && !n.goingHome && !(n.dodge > 0) && hypot(n.x - n.spotX, n.z - n.spotZ) < 0.35);
    keepApart(dt);
    pumpHandle.rotation.z = pumpWorker.away || !posted(pumpWorker) ? 0 : sin(t * 2.4) * 0.45;
    bobber.position.y = -0.34 + sin(t * 1.7) * 0.05;
  }

  /* more life, spread around town: a flower seller, bench-sitters, a delivery boy, the handpump */
  addFolk({ name: 'Phoolwati', x: 10.8, z: 8.5, a: Math.atan2(-10.8, -8.5), top: '#ff8fc0', bottom: '#fff4e2', skirt: '#e8543f', dress: true, skin: '#b97a56', hairStyle: 'bun', accent: '#4c9a4f', role: 'worker', job: 'vendor', homeIdx: 4, prop: 'bouquet', placeOff: [-1.2, -1.2], act: 'give', tour: [[4.6, 9.2, 0, 14], [-5.2, 8.4, -9, 12], [9, 0.8, 14, 0]], lines: ['Phool lo, taaza phool!', 'Ek gajra tumhare liye?', 'Subah ke phool, shaam tak mehakte hain.', 'Yeh gulab dekho, kitna laal!'] });
  scene.add(model((k) => { // her flower crates by the square path
    const crate = (x, z, c1, c2) => {
      k.box('#8a5a3c', x, 0, z, 1.1, 0.45, 0.7);
      for (let i = 0; i < 5; i++) { k.ball(i % 2 ? c1 : c2, x - 0.4 + i * 0.2, 0.55, z + ((i % 2) ? 0.12 : -0.12), 0.14, { line: false }); k.tube('#4c9a4f', x - 0.4 + i * 0.2, 0.3, z + ((i % 2) ? 0.12 : -0.12), 0.03, 0.25, { seg: 5, line: false }); }
    };
    crate(11.9, 9.6, '#e5313f', '#ff8fc0');
    crate(11.7, 10.6, '#ffd84d', '#fffaf0');
  }));
  post(11.9, 9.6, 0.6, 0.6); post(11.7, 10.6, 0.6, 0.6);
  addFolk({ name: 'Seeta', x: 6.4, z: 6.4, a: -2.36, top: '#7b52c7', bottom: '#33404f', skirt: '#f2c230', dress: true, skin: '#d39c72', hairStyle: 'long', accent: '#fff4e2', role: 'sitter', sitting: true, actPose: 'sit', homeIdx: 1, tour: [[9.4, 7.4, 10.8, 8.5]], lines: ['Yahan baithkar town dekho, chain milta hai.', 'Chai yahin peeni chahiye thi.', 'Bench pe hawa kitni thandi hai.', 'Tum bhi baitho, ghoomte rahoge?'] });
  addFolk({ name: 'Vinod', glasses: true, x: 8.65, z: -6.47, a: -0.93, top: '#24617a', bottom: '#5b6472', skin: '#8a5a3c', hairStyle: 'short', accent: '#ffd84d', role: 'sitter', sitting: true, actPose: 'read', prop: 'book', homeIdx: 7, tour: [[1.4, -8.6, 0, 0]], lines: ['Bas ek page aur...', 'Bench colony ka best office hai.', 'Kitaab aur hawa, aur kya chahiye?', 'Shhh, climax chal raha hai.'] });
  addFolk({ name: 'Raja the delivery boy', x: -20, z: -4.2, a: PI / 2, top: '#3d5bff', bottom: '#111318', skin: '#6e4530', hairStyle: 'cap', capColor: '#e5313f', accent: '#fff4e2', role: 'patrol', job: 'carry', homeIdx: 3, speed: 1.65, prop: 'box', points: [[-20, -4.2], [-13.5, 0], [-11.8, 30.5]], lines: ['Delivery! Rasta dijiye!', 'Yeh parcel chai stall ka hai.', 'Tez chal raha hoon, order hai!', 'Ek minute mein pahunchta hoon.'] });
  const pumpHandle = new T.Group();
  scene.add(model((k) => { // the handpump by the homes row
    k.tube('#c8323a', 0, 0, 0, 0.22, 0.5, { seg: 8 });
    k.tube('#c8323a', 0, 0.5, 0, 0.13, 0.55, { seg: 8 });
    k.put(CYL(1, 8), '#c8323a', -0.28, 0.98, 0, 0.09, 0.45, 0.09, { rz: PI / 2.6 });
    k.box('#8d2531', 0, 1.05, 0, 0.34, 0.12, 0.34);
  }));
  scene.children[scene.children.length - 1].position.set(-37.2, land(-37.2, 28.8), 28.8);
  pumpHandle.position.set(-37.2, land(-37.2, 28.8) + 1.05, 28.8);
  {
    const arm = model((k) => { k.put(CYL(1, 8), '#7a2b30', 0.55, 0, 0, 0.05, 1.05, 0.05, { rz: PI / 2 }); k.ball('#7a2b30', 1.05, 0, 0, 0.09, { line: false }); });
    pumpHandle.add(arm);
  }
  scene.add(pumpHandle);
  post(-37.2, 28.8, 0.38, 1.2);
  disc(-37.4, 29.7, 1.0, 0.06, '#7fb8c9');
  const pumpWorker = addFolk({ name: 'Ganga', x: -36.3, z: 28.8, a: -PI / 2, top: '#19a974', bottom: '#33404f', skirt: '#ffd84d', dress: true, skin: '#b97a56', hairStyle: 'bun', accent: '#e5313f', role: 'worker', job: 'pump', homeIdx: 2, placeOff: [1.2, 0], act: 'pour', tour: [[-31, 27.4, -31, 30], [-44, 27.2, -44, 30]], lines: ['Paani bhar lo, thanda hai!', 'Pump chalana roz ka kaam hai.', 'Yeh wala paani sabse meetha!', 'Balti bhar gayi, ab chalti hoon.'] });
  addFolk({ name: 'Guard Ramesh', x: 27, z: -32.3, a: 0, top: '#22304a', bottom: '#1a1818', skin: '#8a5a3c', hairStyle: 'cap', capColor: '#22304a', accent: '#ffd84d', role: 'worker', job: 'guard', homeIdx: 3, tour: [[25.5, -33.5, 29.5, -33.5]], lines: ['Gate pe rukiye, naam likhna hai.', 'College andar hai, seedha jaaiye.', 'Raat ko fence band rehta hai.'] });
  addFolk({ name: 'Guard Suresh', x: 34.5, z: -12.9, a: 0, top: '#1a1818', bottom: '#33404f', skin: '#6e4530', hairStyle: 'cap', capColor: '#f2672a', accent: '#7ff0ff', role: 'worker', job: 'guard', homeIdx: 7, tour: [[33.2, -12.9, 35.8, -12.9]], lines: ['Visitor pass dikhaiye.', 'Parking east side hai.', 'AWWFISS mein welcome hai.'] });
  scene.add(model((k) => { k.tube('#24617a', 0, 0, 0, 0.26, 0.5, { seg: 8 }); k.put(CYL(0.7, 8), '#7fb8c9', 0, 0.5, 0, 0.22, 0.06, 0.22, { line: false }); }));
  scene.children[scene.children.length - 1].position.set(-36.7, land(-36.7, 29.6), 29.6);

  const boats = [[27, 47, '#e5313f'], [45, 34, '#3d5bff'], [42, 47, '#ffd84d']].map(([x, z, c], i) => {
    const g = model((k) => {
      k.box('#8a5a3c', 0, 0, 0, 1.3, 0.45, 3); k.put(CONE(4), '#8a5a3c', 0, 0.225, 1.95, 0.92, 0.95, 0.32, { rx: PI / 2, line: false });
      k.tube('#7a5040', 0, 0.4, 0.2, 0.06, 3.1, { seg: 6 }); k.put(GABLE(), c, 0.06, 0.95, 0.2, 0.05, 2.3, 1.9);
    });
    g.position.set(x, -0.5, z); g.userData = { x, z, i }; scene.add(g);
    return g;
  });
  const birds = Array.from({ length: 7 }, (_, i) => {
    const g = new T.Group();
    g.wings = [-1, 1].map((s) => { const w = model((k) => k.box('#fffaf0', s * 0.42, 0, 0, 0.85, 0.05, 0.3)); g.add(w); return w; });
    scene.add(g); g.i = i;
    return g;
  });
  const steam = Array.from({ length: 5 }, () => { const m = new T.Mesh(new T.IcosahedronGeometry(0.14, 1), new T.MeshBasicMaterial({ color: '#fffaf0', transparent: true })); scene.add(m); return m; });
  const dust = Array.from({ length: 10 }, () => { const m = new T.Mesh(new T.IcosahedronGeometry(0.13, 0), new T.MeshBasicMaterial({ color: '#f3e2c6', transparent: true })); m.visible = false; m.life = 0; scene.add(m); return m; });
  let dustAt = 0, dustGap = 0;
  function puff(x, y, z) { const d = dust[dustAt++ % dust.length]; d.life = 1; d.visible = true; d.position.set(x, y + 0.12, z); }

  /* Seven lost cups, one for every win in the hall */
  const HIDE = [[33, 38], [HILL.x, HILL.z], [-60.4, 13.4], [0, 17], [35.8, -13], [48.6, -28.6], [-20.6, 36]];
  const ORDER = ['github', 'smart india', 'startup', 'ide', 'sgu', 'sandhaan', 'revibe'];
  const spotFor = { github: 3, 'smart india': 0, startup: 4, ide: 1, sgu: 2, sandhaan: 5, revibe: 6 };
  const beamMat = new T.MeshBasicMaterial({ color: '#ffd84d', transparent: true, opacity: 0.26, depthWrite: false, side: T.DoubleSide, fog: false });
  const cups = wins.slice(0, 7).map((w, i) => {
    const key = ORDER.find((k) => w.name.toLowerCase().includes(k)), [x, z] = HIDE[spotFor[key] ?? i];
    const g = new T.Group(), c = model((k) => k.cup('#f7c843', 0, 0, 0, 0.75));
    g.add(c, new T.Mesh(new T.CylinderGeometry(0.34, 0.5, 9, 12, 1, true).translate(0, 4.4, 0), beamMat));
    g.position.set(x, floorAt(x, z) + 0.35, z);
    scene.add(g);
    return { w, g, c, x, z, got: false };
  });
  const found = () => cups.filter((c) => c.got).length;

  const bits = new T.InstancedMesh(new T.PlaneGeometry(0.17, 0.26), new T.MeshBasicMaterial({ side: T.DoubleSide }), 140), shard = [];
  bits.frustumCulled = false; bits.visible = false; scene.add(bits);
  { const cs = ['#f2672a', '#ffd84d', '#3d5bff', '#ff6fae', '#19a974', '#fffaf0'].map((c) => new T.Color(c)); for (let i = 0; i < 140; i++) { bits.setColorAt(i, cs[i % 6]); shard.push({ p: new T.Vector3(), v: new T.Vector3(), r: rnd() * 6, life: 0 }); } }
  let shardAt = 0;
  function burst(x, y, z, n = 60) {
    if (still) return;
    for (let i = 0; i < n; i++) { const s = shard[shardAt++ % 140], a = Math.random() * PI * 2, q = 1.5 + Math.random() * 3.6; s.p.set(x, y, z); s.v.set(sin(a) * q, 5 + Math.random() * 5, cos(a) * q); s.life = 2.6; }
    bits.visible = true;
  }

  openDoors();
  const arrow = model((k) => { k.put(CONE(4), '#f2672a', 0, 0.25, 0, 0.34, 0.5, 0.34, { rx: PI }); });
  scene.add(arrow);

  /* ------------------------------------------------------------------------
     SOUND: a few short tones, no files
     ------------------------------------------------------------------------ */
  let audio = null, loud = true;
  function chirp(notes, len = 0.1, type = 'square', vol = 0.05) {
    if (!loud) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      notes.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * len;
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0008, t + len * 1.7);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + len * 1.8);
      });
    } catch (e) { loud = false; }
  }

  /* ------------------------------------------------------------------------
     CARDS
     ------------------------------------------------------------------------ */
  function projectCard(p, kind, i) {
    return {
      kicker: strip(p.cat), title: p.name, text: strip(p.desc), tags: p.tags, img: p.img, art: p.art, tall: kind === 'app',
      links: p.url ? [[p.live ? 'Visit the live site' : 'See the code', p.url]] : [],
      go: kind ? [{ ai: 'Open the AI/ML room', app: 'Open the App room', ui: 'Open the UI/UX room' }[kind], () => leaveTo(kind === 'ui' ? 'uiux' : kind)] : null
    };
  }
  function leaveTo(where) { ui.exit(where); }

  /* ------------------------------------------------------------------------
     MOVING ABOUT
     ------------------------------------------------------------------------ */
  const keys = new Set(), stick = { x: 0, y: 0 };
  function push(o, r) { // out of walls, out of the lake, inside the valley
    for (const w of o.x > 300 && inside && inside.walls ? inside.walls : walls) {
      if (w === parkedWall && o === taxi) continue;
      if (w.r !== undefined) {
        const dx = o.x - w.x, dz = o.z - w.z, d = hypot(dx, dz), m = w.r + r;
        if (d < m && d > 0.001) { o.x = w.x + dx / d * m; o.z = w.z + dz / d * m; }
      } else {
        const nx = clamp(o.x, w.x - w.w, w.x + w.w), nz = clamp(o.z, w.z - w.d, w.z + w.d), dx = o.x - nx, dz = o.z - nz, d = hypot(dx, dz);
        if (d > 0.0001) { if (d < r) { o.x = nx + dx / d * r; o.z = nz + dz / d * r; } } else {
          const px = w.w + r - abs(o.x - w.x), pz = w.d + r - abs(o.z - w.z);
          if (px < pz) o.x += (o.x < w.x ? -px : px); else o.z += (o.z < w.z ? -pz : pz);
        }
      }
    }
    if (o.x < 150) { // interiors sit far outside the valley, so the town edge only applies outdoors
      const d = hypot(o.x, o.z);
      if (d > EDGE) { o.x *= EDGE / d; o.z *= EDGE / d; }
    }
  }
  const wet = (x, z) => lakeAt(x, z) < 1.03 && !onDock(x, z);
  function move(o, dx, dz, r, dry) {
    const ox = o.x, oz = o.z;
    o.x += dx; o.z += dz;
    push(o, r);
    const bad = (x, z) => (dry ? lakeAt(x, z) < 1.1 : wet(x, z));
    if (bad(o.x, o.z)) { // slide along the shore if one direction still works
      if (!bad(o.x, oz)) o.z = oz; else if (!bad(ox, o.z)) o.x = ox; else { o.x = ox; o.z = oz; }
    }
  }

  const cam = new T.PerspectiveCamera(50, 1, 0.3, 700);
  const view = { yaw: 0, pitch: 0.2, dist: 7, rest: 0, x: 0, y: 1.6, z: 50.5, intro: still ? 0 : 1 };
  let near = null, paused = false, busy = 0;

  function board() {
    driving = true; hero.visible = false; me.shadow.visible = false; taxi.v = 0;
    chirp([392, 392], 0.16, 'square', 0.04); ui.mode(true);
  }
  function getOut() {
    driving = false; taxi.v = 0;
    parkedWall.x = taxi.x; parkedWall.z = taxi.z;
    for (const s of [1, -1, 2, -2]) { // first side that is free
      const q = { x: taxi.x + cos(taxi.a) * 2 * s, z: taxi.z - sin(taxi.a) * 2 * s }, was = { ...q };
      push(q, 0.4);
      if (!wet(q.x, q.z) && hypot(q.x - was.x, q.z - was.z) < 0.8) { me.x = q.x; me.z = q.z; break; }
    }
    near = undefined; me.y = floorAt(me.x, me.z); me.a = taxi.a; hero.visible = me.shadow.visible = true; ui.mode(false);
  }
  function use() {
    if (paused || busy > 0) return;
    if (driving) return getOut();
    if (!near) return;
    if (near === 'taxi') return board();
    if (near.act) return near.act();
    chirp([520, 780], 0.07, 'triangle');
    ui.card(near.card());
  }
  function jump() { if (!driving && !me.air && !paused) { me.vy = 6.4; me.air = true; chirp([300, 420], 0.06, 'triangle', 0.035); } else if (driving && !paused) { hornT = 1; chirp([392, 392], 0.16, 'square', 0.04); } }

  function tick(dt) {
    let ix = stick.x, iy = stick.y;
    if (!paused) {
      if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
      if (keys.has('KeyW') || keys.has('ArrowUp')) iy += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) iy -= 1;
    } else { ix = iy = 0; }
    const size = hypot(ix, iy), run = keys.has('ShiftLeft') || keys.has('ShiftRight') || hypot(stick.x, stick.y) > 0.92;

    if (driving) {
      const top = 17, go = clamp(iy, -1, 1);
      if (go) taxi.v += go * (taxi.v * go < 0 ? 26 : 11) * dt; else taxi.v *= exp(-dt * 1.5);
      taxi.v = clamp(taxi.v, -5.5, top);
      taxi.steer = mix(taxi.steer, clamp(ix, -1, 1), 1 - exp(-dt * 7));
      taxi.a -= taxi.steer * dt * 1.9 * clamp(taxi.v / 6, -1, 1);
      const wx = taxi.x, wz = taxi.z;
      move(taxi, sin(taxi.a) * taxi.v * dt, cos(taxi.a) * taxi.v * dt, 1.35, true);
      const went = hypot(taxi.x - wx, taxi.z - wz), want = abs(taxi.v) * dt;
      if (want > 0.02 && went < want * 0.6) { if (abs(taxi.v) > 5) chirp([110], 0.12, 'sawtooth', 0.05); taxi.v *= 0.45; }
      wheels.forEach((w, i) => { w.rotation.x += taxi.v * dt / 0.42; if (i < 2) w.rotation.y = -taxi.steer * 0.45; });
      me.x = parkedWall.x = taxi.x; me.z = parkedWall.z = taxi.z; me.y = land(taxi.x, taxi.z);
      if (abs(taxi.v) > 6 && (dustGap -= dt) < 0) { dustGap = 0.09; puff(taxi.x - sin(taxi.a) * 2 + (Math.random() - 0.5), me.y, taxi.z - cos(taxi.a) * 2); }
    } else {
      let goal = 0;
      if (size > 0.12) {
        const a = view.yaw + PI + Math.atan2(-ix, iy); // relative to where the camera looks
        goal = (run ? 8.6 : 5) * min(1, size);
        me.a += turn(me.a, a) * (1 - exp(-dt * 12));
      }
      me.v = mix(me.v, goal, 1 - exp(-dt * 10));
      if (me.v > 0.05) move(me, sin(me.a) * me.v * dt, cos(me.a) * me.v * dt, 0.38, false);
      const ground = floorHere(me.x, me.z);
      if (me.air) {
        me.vy -= 17 * dt; me.y += me.vy * dt;
        if (me.y <= ground) { me.y = ground; me.air = false; me.vy = 0; puff(me.x, me.y, me.z); }
      } else me.y = mix(me.y, ground, 1 - exp(-dt * 18));
      me.step += me.v * dt * 1.75;
      const s = sin(me.step), swing = min(1, me.v / 5) * (me.v > 6 ? 0.95 : 0.62);
      parts.legL.rotation.x = me.air ? 0.5 : s * swing; parts.legR.rotation.x = me.air ? -0.35 : -s * swing;
      parts.armL.rotation.x = me.air ? -2.4 : -s * swing; parts.armR.rotation.x = me.air ? -2.4 : s * swing;
      parts.armL.rotation.z = -0.1; parts.armR.rotation.z = 0.1;
      parts.body.position.y = 0.82 + abs(cos(me.step)) * 0.05 * swing + sin(clock.value * 2) * 0.008;
      parts.body.rotation.x = swing * 0.12;
      if (me.v > 6.5 && !me.air && (dustGap -= dt) < 0) { dustGap = 0.16; puff(me.x, me.y, me.z); }
    }
    hero.position.set(me.x, me.y, me.z); hero.rotation.y = me.a;
    me.shadow.position.set(me.x, floorHere(me.x, me.z) + 0.15, me.z);
    const ty = land(taxi.x, taxi.z), fx = sin(taxi.a), fz = cos(taxi.a);
    cab.position.set(taxi.x, ty + 0.04, taxi.z); cab.rotation.set(-Math.atan2(land(taxi.x + fx, taxi.z + fz) - land(taxi.x - fx, taxi.z - fz), 2), taxi.a, 0, 'YXZ');
    taxi.shadow.position.set(taxi.x, ty + 0.14, taxi.z);

    /* what is within reach */
    let best = null, gap = 1;
    if (!driving) {
      for (const p of places) { const d = hypot(me.x - p.x, me.z - p.z) / p.r; if (d < gap) { gap = d; best = p; } }
      if (hypot(me.x - taxi.x, me.z - taxi.z) < 3) best = 'taxi';
    }
    if (best !== near) { near = best; if (!driving) ui.near(near === 'taxi' ? ['Drive', 'the DoorWay taxi'] : near ? [near.verb, near.name] : null); }
    arrow.visible = !!near && !driving && !(near.folk && near.folk.lineT > 0); // the speech bubble takes its place
    if (arrow.visible) { const q = near === 'taxi' ? { x: taxi.x, z: taxi.z, up: 2.7 } : near.folk ? { x: near.folk.x, z: near.folk.z, up: (near.folk.sitting && posted(near.folk) ? 2.35 : 2.5) * near.folk.scale + 0.1 + (near.folk.sitting && posted(near.folk) ? near.folk.seatOff || 0 : 0) } : { x: near.x, z: near.z, up: near === catPlace ? 1.2 : 2.5 }; arrow.position.set(q.x, floorHere(q.x, q.z) + q.up + sin(clock.value * 4) * 0.12, q.z); arrow.rotation.y = clock.value * 1.6; }

    for (const c of cups) {
      if (c.got) continue;
      c.c.rotation.y = clock.value * 1.8; c.c.position.y = sin(clock.value * 2.2 + c.x) * 0.12;
      if (hypot(me.x - c.x, me.z - c.z) < (driving ? 2.3 : 1.3) && me.y - c.g.position.y < 2) {
        c.got = true; c.g.visible = false;
        chirp([523, 659, 784, 1047], 0.1, 'triangle', 0.07); burst(c.x, c.g.position.y + 0.8, c.z);
        ui.found(c.w, found(), cups.length);
        if (found() === cups.length) { party = 7; chirp([523, 523, 659, 784, 659, 784, 1047], 0.14, 'triangle', 0.07); }
      }
    }
  }

  let party = 0;
  function life(dt) { // everything that moves by itself
    const t = clock.value;
    if (abs(night.value - nightGoal) > 0.001) { night.value = still ? nightGoal : mix(night.value, nightGoal, 1 - exp(-dt * 2.6)); if (abs(night.value - nightGoal) < 0.002) night.value = nightGoal; paintLight(); }
    clouds.rotation.y = t * 0.004;
    big.rotation.y = t * (party > 0 ? 3 : 0.35);
    boats.forEach((b) => { const { x, z, i } = b.userData; b.position.set(x + sin(t * 0.13 + i * 2) * 2.2, -0.52 + sin(t * 1.3 + i) * 0.06, z + cos(t * 0.11 + i) * 1.6); b.rotation.set(sin(t * 1.1 + i) * 0.04, i * 2 + sin(t * 0.13) * 0.4, sin(t * 0.9 + i) * 0.05); });
    birds.forEach((b) => { const a = t * 0.17 + b.i * 0.11, r = 34 + (b.i % 3) * 3; b.position.set(sin(a) * r + 8, 17 + b.i % 4 + sin(t + b.i), cos(a) * r); b.rotation.y = a + PI / 2; const f = sin(t * 7 + b.i * 1.7) * 0.55; b.wings[0].rotation.z = -f; b.wings[1].rotation.z = f; });
    steam.forEach((m, i) => { const q = (t * 0.45 + i / 5) % 1; m.position.set(-13 + sin(q * 5 + i) * 0.16, 2.2 + q * 1.7, 32.6); m.scale.setScalar(0.5 + q * 1.3); m.material.opacity = (1 - q) * 0.65; });
    dust.forEach((d) => { if (!d.visible) return; d.life -= dt * 2.2; if (d.life <= 0) { d.visible = false; return; } d.scale.setScalar(1.8 - d.life); d.material.opacity = d.life * 0.7; d.position.y += dt * 0.5; });
    if (bits.visible) {
      const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), one = new T.Vector3(1, 1, 1), none = new T.Vector3(); let alive = 0;
      shard.forEach((s, i) => {
        if (s.life > 0) { s.life -= dt; s.v.y -= 9 * dt; s.v.multiplyScalar(1 - dt * 0.9); s.p.addScaledVector(s.v, dt); alive++; }
        bits.setMatrixAt(i, m.compose(s.p, q.setFromEuler(e.set(s.r + t * 6, s.r + t * 4, 0)), s.life > 0 ? one : none));
      });
      bits.instanceMatrix.needsUpdate = true; bits.visible = alive > 0;
    }
    if (party > 0) { const was = party; party -= dt; if (floor(was * 2.5) !== floor(party * 2.5)) burst(me.x + (Math.random() - 0.5) * 9, me.y + 2 + Math.random() * 3, me.z + (Math.random() - 0.5) * 9, 34); }
    /* the cat strolls, and stops when you come near */
    if (billi.wait > 0) billi.wait -= dt; else {
      const dx = billi.tx - billi.x, dz = billi.tz - billi.z, d = hypot(dx, dz);
      if (d < 0.2) { billi.tx = -8 + (Math.random() - 0.5) * 5; billi.tz = 33.6 + (Math.random() - 0.5) * 4.4; billi.wait = 1 + Math.random() * 4; }
      else if (hypot(me.x - billi.x, me.z - billi.z) > 1.7) { billi.a += turn(billi.a, Math.atan2(dx, dz)) * min(1, dt * 6); billi.x += dx / d * dt * 0.9; billi.z += dz / d * dt * 0.9; }
    }
    cat.position.set(billi.x, 0.06, billi.z); cat.rotation.y = billi.a; tail.rotation.set(-0.5, 0, sin(t * 2.4) * 0.5);
    catPlace.x = billi.x; catPlace.z = billi.z; billi.shadow.position.set(billi.x, 0.14, billi.z);
    rocket.update(dt, t);
    if (inside && inside.walk) inside.update(t, dt);
    updatePeople(dt); // the townsfolk: walking, working, chatting, and heading home at night
  }

  function follow(dt, snap) {
    const tall = cam.aspect < 0.8, h = driving ? 1.9 : 1.55;
    const speed = driving ? taxi.v : me.v, face = driving ? taxi.a : me.a;
    if (view.rest > 0) view.rest -= dt;
    else if (abs(speed) > 0.6) {
      const off = turn(view.yaw, face + PI);
      view.yaw += driving ? off * (1 - exp(-dt * 2.6)) : sin(off) * dt * 1.25; // walking towards the camera does not spin it
    }
    const k = snap ? 1 : 1 - exp(-dt * 11);
    view.x = mix(view.x, me.x, k); view.y = mix(view.y, me.y + h, k); view.z = mix(view.z, me.z, k);
    let dist = (driving ? 10.5 : 6.6) * (tall ? 1.18 : 1), pitch = view.pitch;
    if (view.intro > 0) { view.intro = max(0, view.intro - dt / 3.2); const q = view.intro ** 2 * (3 - 2 * view.intro); dist = mix(dist, 46, q); pitch = mix(pitch, 0.62, q); }
    if (inside && inside.walk) { dist = (inside.camDist || 7.4) * (tall ? 1.2 : 1); pitch = clamp(inside.camPitch ?? view.pitch, 0.18, 1.1); } else if (inside) { dist = 11.5 * (tall ? 1.18 : 1); pitch = 0.92; } // dollhouse view: you look down into the room you are in
    const dx = sin(view.yaw) * cos(pitch), dy = sin(pitch), dz = cos(view.yaw) * cos(pitch);
    if (view.intro === 0) for (let s = 0.8; s < dist; s += 0.35) { // step in front of a wall instead of looking through it
      const x = view.x + dx * s, y = view.y + dy * s, z = view.z + dz * s;
      if ((inside && inside.walls ? inside.walls : walls).some((w) => w.w !== undefined && w.h > 2.5 && y < w.h && abs(x - w.x) < w.w + 0.3 && abs(z - w.z) < w.d + 0.3) || (!inside && s > 1 && leafy.some((q) => { if (hypot(x - q.x, z - q.z) > q.r) return false; const up = y - land(q.x, q.z); return up > q.lo && up < q.hi; }))) { dist = max(1.6, s - 0.3); break; }
    }
    view.dist = dist < view.dist ? mix(view.dist, dist, snap ? 1 : 1 - exp(-dt * 16)) : mix(view.dist, dist, snap ? 1 : 1 - exp(-dt * 3.5));
    if (view.intro > 0) view.dist = dist;
    const cx = view.x + dx * view.dist, cz = view.z + dz * view.dist;
    cam.position.set(cx, max(view.y + dy * view.dist, (inside ? 0.6 : land(cx, cz) + 0.6)), cz); // no terrain under a house interior
    /* stand still by the pad and your eyes follow the rocket */
    const watch = rocket && !inside && !driving && view.intro === 0 && view.rest <= 0 && me.v < 0.4 && (['up', 'fall', 'tip'].includes(rocket.state) || (rocket.state === 'wreck' && rocket.t > 4.8)) && hypot(me.x - rooms.PAD.x, me.z - rooms.PAD.z) < 30;
    view.sky = mix(view.sky || 0, watch ? 1 : 0, 1 - exp(-dt * (watch ? 2.4 : 4)));
    if (view.sky > 0.01) { const q = view.sky * 0.8; cam.position.y = mix(cam.position.y, max(land(cx, cz) + 0.7, view.y - 0.5), q); cam.lookAt(mix(view.x, rocket.pos.x, q), mix(view.y + 0.25, rocket.pos.y, q), mix(view.z, rocket.pos.z, q)); } else cam.lookAt(view.x, view.y + 0.25, view.z);
    sky.position.copy(cam.position);
  }

  /* ------------------------------------------------------------------------
     SCREEN
     ------------------------------------------------------------------------ */
  const gl = new T.WebGLRenderer({ canvas: ui.canvas, antialias: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  gl.shadowMap.autoUpdate = false; // nothing that casts a shadow ever moves
  gl.shadowMap.needsUpdate = true;
  picTex.anisotropy = signTex.anisotropy = min(8, gl.capabilities.getMaxAnisotropy());
  let sharp = min(devicePixelRatio || 1, touch ? 1.75 : 2);
  function resize() {
    const w = ui.canvas.clientWidth || innerWidth, h = ui.canvas.clientHeight || innerHeight;
    gl.setPixelRatio(sharp); gl.setSize(w, h, false);
    cam.aspect = w / h; cam.fov = cam.aspect < 0.8 ? 62 : 50; cam.updateProjectionMatrix();
  }
  let raf = 0, last = 0, slow = 0, count = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    const real = now - last, dt = min(0.05, real / 1000);
    last = now;
    clock.value += dt;
    if (busy > 0) busy -= dt; else tick(dt);
    life(dt); follow(dt);
    gl.render(scene, cam);
    ui.dot(...(inside ? [inside.home.stepX, inside.home.stepZ, me.a] : [me.x, me.z, driving ? taxi.a : me.a])); // on the map you stay at your own doorstep while inside
    /* slower machines get a softer picture instead of a stutter */
    if (real < 200 && ++count > 20) {
      slow += real > 23 ? 1 : -0.6; slow = max(0, slow);
      if (slow > 45 && sharp > 0.75) { sharp = max(0.75, sharp * 0.8); slow = 0; count = 0; resize(); }
    }
  }
  function photo(c, w, h, dark, plain) { // one still picture, without disturbing the game
    const room = inside && inside.walk ? inside : null;
    if (room && plain) showRoom(null);
    const n = night.value, fog = [scene.fog.near, scene.fog.far], extras = [clouds, hero, me.shadow, ...birds], was = extras.map((o) => o.visible);
    if (plain) { extras.forEach((o) => { o.visible = false; }); scene.fog.near = 900; scene.fog.far = 1000; }
    night.value = dark ? 1 : 0; paintLight(); sky.position.copy(c.position);
    gl.setPixelRatio(1); gl.setSize(w, h, false); gl.render(scene, c);
    const url = gl.domElement.toDataURL('image/webp', 0.86);
    extras.forEach((o, i) => { o.visible = was[i]; }); [scene.fog.near, scene.fog.far] = fog;
    if (room && plain) showRoom(room);
    night.value = n; paintLight(); resize(); sky.position.copy(cam.position); gl.render(scene, cam);
    return url;
  }
  function overhead(size) { // the map is a photo from above
    const c = new T.OrthographicCamera(-68, 68, 68, -68, 1, 400);
    c.position.set(0, 200, 0); c.up.set(0, 0, -1); c.lookAt(0, 0, 0);
    return photo(c, size, size, false, true);
  }
  function postcard(from, to, dark) { // images/town-day.webp and town-night.webp come from here
    const c = new T.PerspectiveCamera(42, 16 / 9, 0.3, 700);
    c.position.set(...from); c.lookAt(...to);
    return photo(c, 1600, 900, dark, false);
  }

  const STOPS = [['Gate', 0, 49, PI], ['Chai and contact', -7.1, 31, -PI / 2, 31, -20], ['Lake', 20, 38, PI / 2, 42, 38], ['Taxi', 4.8, 21.4, PI / 2, 18.5, 9], ['Bazaar', -23.6, 0, -PI / 2], ['AI Lab', -53.8, 0, -PI / 2], ['Apps', 19, -1.8, PI, -7], ['Design studio', 44.5, 2.3, 0, 8], ['Hall of wins', 0, -33, PI], ['Posters', 33, -19.6, PI], ['My story', -12.7, -19, -PI / 2, -21], ['Rocket pad', -53.2, -15, PI, -20, -46], ['Lake cafe', 3.4, 30.5, PI / 2, 30, 19]];
  function goTo(i) {
    const [, x, z, a] = STOPS[i];
    if (inside) exitInterior();
    if (driving) getOut();
    me.x = x; me.z = z; me.y = floorAt(x, z); me.a = a; me.v = 0; me.air = false;
    view.yaw = a + PI; view.pitch = 0.2; view.intro = 0; near = undefined; follow(0.016, true);
  }

  return {
    ready, folk, walls, places, taxi, me, venues, rocket, enterVenue, // all but the first are for checks
    start() { resize(); follow(0, true); last = performance.now(); count = 0; if (!raf) raf = requestAnimationFrame(frame); },
    stop() { cancelAnimationFrame(raf); raf = 0; keys.clear(); stick.x = stick.y = 0; if (audio) audio.suspend(); },
    warm() { gl.compile(scene, cam); resize(); follow(0, true); gl.render(scene, cam); },
    resize, use, jump, goTo, overhead, postcard, stops: STOPS, keys, stick,
    look(dx, dy) { view.yaw -= dx * 0.0052; view.pitch = clamp(view.pitch + dy * 0.0036, -0.12, 1.1); view.rest = 1.6; },
    pause(v) { paused = v; if (v) { keys.clear(); stick.x = stick.y = 0; } },
    night(v) { nightGoal = v ? 1 : 0; },
    sound(v) { loud = v; if (v) chirp([660, 880], 0.07, 'triangle'); },
    cups: () => cups.map((c) => ({ x: c.x, z: c.z, got: c.got, name: c.w.name })),
    state: () => ({ x: me.x, z: me.z, y: me.y, driving, near: near && (near === 'taxi' ? 'taxi' : near.name), found: found(), sharp, calls: gl.info.render.calls, tris: gl.info.render.triangles, night: nightGoal, pitch: Math.round(view.pitch * 100) / 100, dist: Math.round(view.dist * 10) / 10, people: folk.filter((n) => !n.away && !n.room).length, room: inside ? inside.name || 'home' : null, rocket: rocket.state, duel: DUEL.stage, stuck: folk.filter((n) => n.stuckT > 0.6).map((n) => `${n.name}@${Math.round(n.x)},${Math.round(n.z)}`), recoveries, folkpos: folk.map((n) => `${n.name}:${Math.round(n.x * 10) / 10},${Math.round(n.z * 10) / 10}:${n.resident ? 'res' : n.away ? 'in' : n.goingHome ? (n.enterT > 0 ? 'enter' : 'home') : n.leaving ? 'out' : 'free'}`) }),
    warp(x, z) { if (driving) { taxi.x = x; taxi.z = z; } me.x = x; me.z = z; me.y = floorAt(x, z); view.intro = 0; }
  };
};
