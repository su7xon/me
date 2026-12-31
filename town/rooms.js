/* ==========================================================================
   Ayush का Nagar, the insides: the AI Lab, the eight shops and the lake cafe,
   plus the rocket pad beside the lab. game.js hands over its drawing kit.
   A room is only built the first time somebody walks into it.
   ========================================================================== */
window.TOWN_ROOMS = (g) => {
  'use strict';
  const { T, Kit, Flats, model, CYL, CONE, BALL, RING, picAt, picMat, places, folk, addFolk, say, clock, me, PF, projectCard, chirp, ui, small, still, land } = g;
  const { sin, cos, abs, min, max, hypot, floor, PI } = Math;
  const pickOf = (a) => a[floor(Math.random() * a.length)];
  const clamp = (v, a, b) => max(a, min(b, v));
  const plain = (color, o = {}) => new T.MeshBasicMaterial({ color, ...o });

  /* ------------------------------------------------------------------------
     ROCKET PAD: it goes up, and it comes down one way or another
     ------------------------------------------------------------------------ */
  const PAD = window.TOWN_ROOMS.PAD;
  const PLAN = ['land', 'hard', 'land', 'tip', 'land', 'air']; // what happens next, in turn
  function makeRocket(scene, burst) {
    const y0 = 0.62, ship = new T.Group(), tilt = new T.Group();
    tilt.add(model((k) => {
      k.tube('#fffaf0', 0, 0.7, 0, 0.62, 3.7, { seg: 12 });
      k.tube('#f2672a', 0, 1.5, 0, 0.65, 0.35, { seg: 12, line: false }); k.tube('#22304a', 0, 3.3, 0, 0.65, 0.5, { seg: 12, line: false });
      k.cone('#f2672a', 0, 4.4, 0, 0.62, 1.5, { seg: 12 });
      k.ball('#9fd8ee', 0, 3, 0.52, 0.24); k.ball('#9fd8ee', 0, 2.2, 0.58, 0.18); k.ball('#f2672a', 0, 5.85, 0, 0.12, { line: false }); k.tube('#33404f', 0, 0.35, 0, 0.42, 0.4, { seg: 10, top: 0.7 });
      for (let i = 0; i < 4; i++) k.at(0, 0, 0, i * PI / 2 + PI / 4, () => { k.box('#d8432b', 0, 0.75, 0.78, 0.1, 1.1, 0.5); k.box('#33404f', 0, 0.02, 0.95, 0.09, 1.05, 0.09, { rx: -0.35 }); k.box('#33404f', 0, 0, 1.12, 0.34, 0.07, 0.34); });
    }));
    const flame = new T.Group();
    flame.add(new T.Mesh(new T.ConeGeometry(0.42, 2.2, 9).rotateX(PI).translate(0, -1.1, 0), plain('#ff8a2a')), new T.Mesh(new T.ConeGeometry(0.22, 1.4, 8).rotateX(PI).translate(0, -0.7, 0), plain('#fff0a8')));
    flame.position.y = 0.4; tilt.add(flame); ship.add(tilt); scene.add(ship);
    ship.scale.set(1.75, 2.2, 1.75); // a proper rocket now: taller than the lab building it stands beside
    const N = 46, cloud = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), new T.MeshBasicMaterial(), N), puffs = [], m4 = new T.Matrix4(), tint = new T.Color();
    cloud.frustumCulled = false; scene.add(cloud);
    for (let i = 0; i < N; i++) { puffs.push({ p: new T.Vector3(0, -50, 0), v: new T.Vector3(), life: 0, max: 1, r: 1 }); cloud.setColorAt(i, tint.set('#ffffff')); cloud.setMatrixAt(i, m4.makeScale(0, 0, 0)); }
    let at = 0, alive = 0;
    const smoke = (x, y, z, vx, vy, vz, r, life, color) => { const i = at++ % N, q = puffs[i]; q.p.set(x, y, z); q.v.set(vx, vy, vz); q.r = r; q.life = q.max = life; cloud.setColorAt(i, tint.set(color)); cloud.instanceColor.needsUpdate = true; };
    const scorch = new T.Mesh(new T.CircleGeometry(2.7, 22).rotateX(-PI / 2), plain('#2b2527', { transparent: true, opacity: 0.55, depthWrite: false }));
    scorch.position.set(PAD.x, y0 + 0.03, PAD.z); scorch.visible = false; scene.add(scorch);
    const shadow = new T.Mesh(new T.CircleGeometry(2.3, 18).rotateX(-PI / 2), plain('#2a1c2c', { transparent: true, opacity: 0.3, depthWrite: false }));
    shadow.position.set(PAD.x, y0 + 0.02, PAD.z); scene.add(shadow);
    const R = { state: 'idle', t: still ? Infinity : 14, y: 0, v: 0, x: 0, lean: 0, turn: 0, plan: '', runs: 0, log: [], crew: [], fly: false, pos: new T.Vector3(PAD.x, y0 + 2.5, PAD.z), near: () => hypot(me.x - PAD.x, me.z - PAD.z) < 34 };
    let puffT = 0, humT = 0, said = 9;
    const call = (i, text, d) => { const n = R.crew[i]; if (n && !n.away) say(n, text, d); };
    const go = (s, t = 0) => { R.state = s; R.t = t; };
    R.launch = () => {
      if (R.state !== 'idle') { ui.toast('Launch pad', R.state === 'lift' ? 'A new rocket is on its way up.' : 'Already flying. Look up!'); return false; }
      R.plan = PLAN[R.runs++ % PLAN.length]; said = 4; go('count', 3.4); return true;
    };
    function boom(y) {
      for (let i = 0; i < 30; i++) { const a = Math.random() * PI * 2, q = 2 + Math.random() * 7; smoke(PAD.x + R.x, y + 0.6, PAD.z, sin(a) * q, 1 + Math.random() * 8, cos(a) * q, 0.9 + Math.random() * 1.8, 1.1 + Math.random() * 1.3, pickOf(['#ff8a2a', '#ffd84d', '#e5313f', '#4a4046', '#6d6268'])); }
      ship.visible = false; R.fly = false; scorch.visible = y < 3;
      if (R.near()) { chirp([120, 80, 55, 40], 0.13, 'sawtooth', 0.11); ui.toast('Boom!', pickOf(['Rapid unscheduled disassembly. A new one is coming up.', 'That one was for science. The next one is on its way.'])); }
      R.log.push(0); call(0, 'Koi baat nahi, data mil gaya!', 3); call(1, 'Phir se try karenge!', 3.2);
      go('wreck', 6.5);
    }
    R.update = (dt, t) => {
      const near = R.near(); let burn = 0;
      if (R.state === 'idle') { if ((R.t -= dt) <= 0) R.launch(); if ((puffT -= dt) < 0) { puffT = 0.5; smoke(PAD.x + 0.5, y0 + 1, PAD.z + 0.4, 0.5, 0.25, 0.3, 0.16, 1.2, '#ffffff'); } } else if (R.state === 'count') {
        R.t -= dt; const n = Math.ceil(R.t);
        if (n !== said && n > 0 && n < 4) { said = n; call(0, `${n}...`, 0.95); if (near) chirp([440], 0.12, 'square', 0.03); }
        if (R.t < 0.7) burn = 0.6;
        if (R.t <= 0) { go('up'); R.v = 0; R.fly = true; call(0, 'Liftoff!', 2); }
      } else if (R.state === 'up') {
        R.t += dt; burn = 1.25; R.v += 7 * dt; R.y += R.v * dt; R.lean = sin(R.t * 2.2) * 0.025;
        if (R.plan === 'air' && R.t > 2) R.lean = (R.t - 2) * 1.1;
        if (R.plan === 'air' && R.t > 2.7) return boom(R.y + y0 + 2);
        if (R.t > 2.8) go('fall');
      } else if (R.state === 'fall') {
        R.t += dt; R.v -= 12 * dt; R.x = sin(min(1, R.t / 3) * PI) * 1.4 * (R.y > 0.5 ? 1 : 0);
        R.lean = sin(R.t * 1.7) * 0.1 * min(1, R.y / 8);
        if (R.plan === 'hard') R.lean += min(0.55, R.t * 0.08);
        else { const cap = -Math.sqrt(2 * 7.5 * max(0, R.y)) - 0.35; if (R.v < cap) { R.v = cap; burn = 0.75; } }
        R.y += R.v * dt;
        if (R.y <= 0) {
          R.y = 0; R.x = 0; R.v = 0; R.fly = false;
          if (R.plan === 'hard') return boom(y0);
          if (R.plan === 'tip') { go('tip'); call(1, 'Arre arre arre...', 2); } else {
            go('landed', 7); R.lean = 0; R.log.push(1); burst(PAD.x, y0 + 5, PAD.z, 70); call(0, 'Touchdown! Perfect landing!', 3.4); call(1, 'Yesss!', 3);
            if (near) { chirp([523, 659, 784, 1047], 0.1, 'triangle', 0.06); ui.toast('Touchdown!', 'Straight back onto the pad.'); }
          }
        }
      } else if (R.state === 'tip') { R.t += dt; R.lean = min(1.5, 0.04 + R.t ** 3 * 0.45); if (R.lean >= 1.5) return boom(y0); } else if (R.state === 'landed') { if ((R.t -= dt) <= 0) go('idle', 20 + Math.random() * 12); } else if (R.state === 'wreck') {
        if ((puffT -= dt) < 0) { puffT = 0.22; smoke(PAD.x + (Math.random() - 0.5) * 2, y0 + 0.2, PAD.z + (Math.random() - 0.5) * 2, 0.4, 1.8, 0.2, 0.95, 1.9, '#5d5459'); }
        if ((R.t -= dt) <= 0) { go('lift', 0); R.y = -6.2; R.x = R.lean = 0; ship.visible = true; scorch.visible = false; }
      } else if (R.state === 'lift') { R.y = min(0, R.y + dt * 1.9); if (R.y >= 0) go('idle', 14 + Math.random() * 10); }
      ship.position.set(PAD.x + R.x, y0 + R.y, PAD.z); tilt.rotation.z = -R.lean;
      R.pos.set(PAD.x + R.x, y0 + R.y + 5.2, PAD.z);
      flame.visible = burn > 0; if (burn) flame.scale.set(1, burn * (0.85 + Math.random() * 0.35), 1);
      if (burn && (puffT -= dt) < 0) {
        puffT = 0.05; const low = R.y < 5, a = Math.random() * PI * 2;
        smoke(PAD.x + R.x, low ? y0 + 0.2 : y0 + R.y - 1.2, PAD.z, low ? sin(a) * 5 : 0, low ? 0.5 : -2, low ? cos(a) * 5 : 0, low ? 1.25 : 0.7, low ? 1.5 : 1.0, pickOf(['#ffffff', '#f3e8dc', '#e8ddd2']));
      }
      if (burn && near && !g.inside() && (humT -= dt) < 0) { humT = 0.14; chirp([58 + Math.random() * 26], 0.15, 'sawtooth', 0.05 * min(1, 14 / max(8, R.y))); }
      shadow.visible = ship.visible && R.y >= 0; shadow.scale.setScalar(1 + R.y * 0.013); shadow.material.opacity = 0.3 / (1 + R.y * 0.12);
      alive = 0;
      puffs.forEach((q, i) => { if (q.life <= 0) return; q.life -= dt; alive++; q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(1 - min(1, dt * 1.6)); const s = q.life > 0 ? q.r * (1.5 - q.life / q.max * 0.8) * min(1, q.life / q.max * 2.5) : 0; cloud.setMatrixAt(i, m4.makeScale(s, s, s).setPosition(q.p)); });
      if (alive) cloud.instanceMatrix.needsUpdate = true;
    };
    return R;
  }

  /* ------------------------------------------------------------------------
     ROOM KIT
     ------------------------------------------------------------------------ */
  function studio(v) { // everything a room is drawn with, in the room's own coordinates
    const k = new Kit(), pf = new Flats(), sf = new Flats(), group = new T.Group();
    group.position.set(v.cx, 0, v.cz);
    const cv = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 }), pen = cv.getContext('2d'), at = { x: 0, y: 0, h: 0 };
    const S = { k, group, v, tick: [], people: [] };
    v.walls = []; v.D = 5;
    S.block = (x, z, w, d, h = 1) => v.walls.push({ x: v.cx + x, z: v.cz + z, w: w / 2, d: d / 2, h });
    S.post = (x, z, r, h = 1) => v.walls.push({ x: v.cx + x, z: v.cz + z, r, h });
    S.pic = (key, x, y, z, ry, w, h) => picAt[key] && pf.add(k, picAt[key], 2048, x, y, z, ry, w, h);
    S.sign = (text, x, y, z, ry, w, h, bg = '#22304a', fg = '#fff4e2') => {
      const W = min(1020, Math.round(w * 110)), H = Math.round(W * h / w);
      if (at.x + W > 1024) { at.x = 0; at.y += at.h + 4; at.h = 0; }
      pen.fillStyle = bg; pen.fillRect(at.x, at.y, W, H); pen.fillStyle = fg; pen.textAlign = 'center'; pen.textBaseline = 'middle';
      let px = H * 0.6; pen.font = `700 ${px}px Onest, sans-serif`; const wide = pen.measureText(text).width; if (wide > W * 0.9) pen.font = `700 ${px * W * 0.9 / wide}px Onest, sans-serif`;
      pen.fillText(text, at.x + W / 2, at.y + H * 0.54);
      sf.add(k, [at.x, at.y, W, H], 1024, x, y, z, ry, w, h);
      at.x += W + 4; at.h = max(at.h, H);
    };
    S.add = (fn, x = 0, y = 0, z = 0) => { const m = typeof fn === 'function' ? model(fn) : fn; m.position.set(x, y, z); group.add(m); return m; };
    S.mesh = (geo, color, x = 0, y = 0, z = 0, o) => S.add(new T.Mesh(geo, plain(color, o)), x, y, z);
    S.place = (x, z, r, verb, name, act) => places.push({ x: v.cx + x, z: v.cz + z, r, verb, name, ...(act.length || act.isAct ? { act } : { card: act }) });
    S.doing = (x, z, r, verb, name, act) => places.push({ x: v.cx + x, z: v.cz + z, r, verb, name, act });
    S.person = (name, x, z, a, cfg) => {
      const n = addFolk({ skin: pickOf(['#d39c72', '#b97a56', '#c68f67', '#8a5a3c', '#6e4530']), ...cfg, name, x: v.cx + x, z: v.cz + z, a, indoor: true, resident: true, room: v });
      if (cfg.loop) { n.loop = cfg.loop.map(([lx, lz, w = 0, la]) => [v.cx + lx, v.cz + lz, w, la]); n.li = 0; n.lw = Math.random() * 2; }
      S.people.push(n); return n;
    };
    S.done = () => {
      group.add(k.build(false));
      if (pf.p.length) { const m = pf.build(null); m.material = picMat(); group.add(m); }
      if (sf.p.length) { const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; group.add(sf.build(tex)); }
      let sayT = 1.5;
      S.tick.push((t, dt) => { // somebody in the room always has something to say
        for (const n of S.people) if (n.loop) stroll(n, dt);
        if ((sayT -= dt) > 0) return; sayT = 3.2 + Math.random() * 2.4;
        const n = pickOf(S.people); if (n && n.lineT <= 0 && n.talkT <= 0 && n.lines) say(n, pickOf(n.lines), 2.8);
      });
    };
    return S;
  }
  function stroll(n, dt) { // a fixed round inside a room
    if (n.talkT > 0) { n.walkAmt *= 0.8; n.a += Math.atan2(sin(Math.atan2(me.x - n.x, me.z - n.z) - n.a), cos(Math.atan2(me.x - n.x, me.z - n.z) - n.a)) * min(1, dt * 6); return; }
    const [x, z, wait, face] = n.loop[n.li], dx = x - n.x, dz = z - n.z, d = hypot(dx, dz), spin = (a) => { n.a += Math.atan2(sin(a - n.a), cos(a - n.a)) * min(1, dt * 7); };
    if (d < 0.08) { n.walkAmt *= 0.8; if (face !== undefined) spin(face); if (n.lw === null) n.lw = wait; if ((n.lw -= dt) <= 0) { n.lw = null; n.li = (n.li + 1) % n.loop.length; } return; }
    const px = me.x - n.x, pz = me.z - n.z;
    if (hypot(px, pz) < 0.95 && px * dx + pz * dz > 0) { n.walkAmt *= 0.8; return; } // you are in the way: they wait
    const q = min(d, dt * 1.25); n.x += dx / d * q; n.z += dz / d * q; n.phase += q * 3.3; n.walkAmt = 0.8; spin(Math.atan2(dx, dz));
  }
  /* how people hold themselves while they do a thing */
  const POSE = {
    type: (p, t, n) => { p.armL.rotation.x = -1.05 + sin(t * 11 + n.seed) * 0.07; p.armR.rotation.x = -1.05 + cos(t * 13 + n.seed) * 0.07; p.armL.rotation.z = 0.16; p.armR.rotation.z = -0.16; p.head.rotation.x = 0.12; },
    eat: (p, t, n) => { const u = max(0, sin(t * 1.1 + n.seed)); p.armR.rotation.x = -0.95 - u * 1.25; p.armR.rotation.z = -0.3 * u; p.armL.rotation.x = -0.75; p.head.rotation.x = 0.16 - u * 0.1; },
    sip: (p, t, n) => { const u = max(0, sin(t * 0.7 + n.seed)) ** 3; p.armR.rotation.x = -0.9 - u * 1.2; p.armR.rotation.z = -0.25 * u; p.armL.rotation.x = -0.6; },
    clip: (p, t, n) => { p.armL.rotation.x = -1.1; p.armL.rotation.z = 0.25; p.armR.rotation.x = -1.05 + sin(t * 8 + n.seed) * 0.06; p.armR.rotation.z = -0.35; p.head.rotation.x = sin(t * 0.6 + n.seed) > 0 ? 0.35 : 0; },
    reach: (p, t, n) => { const u = 0.5 + sin(t * 0.9 + n.seed) * 0.5; p.armR.rotation.x = -1.3 - u * 0.5; p.armL.rotation.x = -0.9 * u; p.head.rotation.x = -0.05; p.head.rotation.y = sin(t * 0.5 + n.seed) * 0.4; },
    work: (p, t, n) => { p.armR.rotation.x = -1.1 + sin(t * 5 + n.seed) * 0.22; p.armL.rotation.x = -1.05 + sin(t * 2.4 + n.seed) * 0.08; p.armR.rotation.z = -0.15; p.body.rotation.x = 0.16; p.head.rotation.x = 0.28; },
    pilot: (p, t, n) => { p.armL.rotation.x = p.armR.rotation.x = -1.15; p.armL.rotation.z = 0.35; p.armR.rotation.z = -0.35; p.head.rotation.x = -0.18; p.head.rotation.y = sin(t * 0.9) * 0.5; },
    guitar: (p, t) => { p.armR.rotation.x = -0.75 + sin(t * 9) * 0.12; p.armR.rotation.z = -0.5; p.armL.rotation.x = -1.15; p.armL.rotation.z = 0.15 + sin(t * 1.5) * 0.08; p.head.rotation.x = 0.12; p.head.rotation.z = sin(t * 2.2) * 0.1; },
    dance: (p, t, n) => { p.body.rotation.z = sin(t * 5 + n.seed) * 0.08; p.armL.rotation.x = -1 + sin(t * 5) * 0.4; p.armR.rotation.x = -1 - sin(t * 5) * 0.4; p.head.rotation.x = abs(sin(t * 5)) * 0.18; },
    toss: (p, t) => { const u = sin(t * 2.6); p.armL.rotation.x = p.armR.rotation.x = -1.5 - max(0, u) * 0.6; p.head.rotation.x = -0.25; }
  };

  /* four walls, a floor, a door at the front. The front wall is kept low so you can see in */
  function shell(S, { w, d, wall, trim, floor: fl, planks = true, h = 3.2, name, windows = true }) {
    const { k, block } = S, W = w / 2, D = d / 2;
    S.v.D = D;
    k.box('#93b65a', 0, -0.9, 0, w + 34, 0.5, d + 34, { line: false });
    k.box('#b9a48e', 0, -0.4, 0, w + 1, 0.36, d + 1); k.box(fl, 0, -0.2, 0, w, 0.21, d, { line: false });
    if (planks) for (let i = 0; i < w; i += 2) k.box('#000', -W + i + 0.5, 0.005, 0, 0.03, 0.01, d, { line: false });
    k.box('#e9d3b4', 0, -0.35, D + 5, 2.6, 0.3, 9, { line: false });
    k.box(wall, 0, 0, -D, w + 0.3, h, 0.3); k.box(wall, -W, 0, 0, 0.3, h, d); k.box(wall, W, 0, 0, 0.3, h, d);
    for (const [x, z, a, b] of [[0, -D, w + 0.5, 0.42], [-W, 0, 0.42, d], [W, 0, 0.42, d]]) { k.box(trim, x, h, z, a, 0.16, b, { line: false }); k.box(trim, x, 0, z, a, 0.2, b, { line: false }); }
    const side = (w - 2.4) / 2;
    for (const s of [-1, 1]) { k.box(wall, s * (1.2 + side / 2), 0, D, side, 0.85, 0.3); k.box(trim, s * (1.2 + side / 2), 0.85, D, side, 0.12, 0.42, { line: false }); block(s * (1.2 + side / 2), D, side, 0.4, 0.9); k.box(trim, s * 1.2, 0, D, 0.22, 1.1, 0.44); }
    block(0, -D, w + 0.4, 0.4, h); block(-W, 0, 0.4, d + 0.4, h); block(W, 0, 0.4, d + 0.4, h);
    block(0, D + 0.7, 3, 0.3, 0.5); // nobody walks out onto the lawn: the mat takes you back to town
    if (windows) for (const s of [-1, 1]) for (const z of [-D * 0.45, D * 0.35]) { k.box(trim, s * (W - 0.16), 1.1, z, 0.1, 1.35, 1.9, { line: false }); k.box('#fff', s * (W - 0.2), 1.2, z, 0.1, 1.15, 1.7, { lit: true, line: false }); k.box(trim, s * (W - 0.24), 1.2, z, 0.08, 1.15, 0.07, { line: false }); }
    k.box('#8d2531', 0, 0.01, D - 0.75, 1.9, 0.04, 1.1, { line: false });
    S.place(0, D - 0.6, 1.5, 'Step out of', name, Object.assign(() => g.leave(), { isAct: true }));
  }
  const table = (S, x, z, w, d, h = 1, c = '#a4703f', solid = true) => { const k = S.k; k.box(c, x, h - 0.09, z, w, 0.09, d); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box('#5d3a26', x + a * (w / 2 - 0.1), 0, z + b * (d / 2 - 0.1), 0.09, h - 0.09, 0.09, { line: false }); if (solid) S.block(x, z, w + 0.1, d + 0.1, 0.9); };
  const round = (S, x, z, r = 0.65, c = '#a4703f') => { S.k.tube(c, x, 0.92, z, r, 0.08, { seg: 14 }); S.k.tube('#5d3a26', x, 0, z, 0.08, 0.92, { seg: 6 }); S.k.tube('#5d3a26', x, 0, z, 0.32, 0.06, { seg: 10 }); S.post(x, z, r); };
  const chair = (S, x, z, ry, c = '#8a5a3c') => { S.k.at(x, 0, z, ry, () => { S.k.box(c, 0, 0.6, 0, 0.55, 0.1, 0.52); S.k.box(c, 0, 0.7, -0.25, 0.55, 0.65, 0.07); for (const a of [-1, 1]) for (const b of [-1, 1]) S.k.box('#5d3a26', a * 0.22, 0, b * 0.2, 0.07, 0.6, 0.07, { line: false }); }); S.post(x, z, 0.3); };
  const plant = (S, x, z, s = 1, pot = '#c9774d') => { const k = S.k; k.tube(pot, x, 0, z, 0.27 * s, 0.45 * s, { seg: 8, top: 1.2 }); for (let i = 0; i < 6; i++) k.ball(i % 2 ? '#4c9a4f' : '#6fae4d', x + sin(i * 1.05) * 0.26 * s, (0.8 + (i % 3) * 0.24) * s, z + cos(i * 1.05) * 0.26 * s, 0.27 * s, { line: i < 3, wy: 1.25 }); S.post(x, z, 0.32 * s); };
  const counter = (S, x, z, w, c, top = '#fff4e2', d = 0.9) => { S.k.box(c, x, 0, z, w, 0.98, d); S.k.box(top, x, 0.98, z, w + 0.16, 0.09, d + 0.16); S.block(x, z, w + 0.1, d + 0.1, 1.1); };
  const screen = (k, x, y, z, ry, w, h, c = '#1d1a20') => k.at(x, y, z, ry, () => k.box(c, 0, -h / 2 - 0.06, -0.06, w + 0.14, h + 0.12, 0.08));
  const pizza = (k, x, y, z, r = 0.34, slice) => { k.tube('#d9964a', x, y, z, r, 0.05, { seg: 12, line: false }); k.tube('#ffd76a', x, y + 0.03, z, r * 0.86, 0.035, { seg: 12, line: false }); for (let i = 0; i < 6; i++) k.ball(i % 3 ? '#c8323a' : '#4c9a4f', x + sin(i * 1.05) * r * 0.5, y + 0.065, z + cos(i * 1.05) * r * 0.5, r * 0.15, { wy: 0.35, line: false }); if (slice) k.box('#fffaf0', x + r * 0.5, y + 0.02, z + r * 0.4, r * 0.7, 0.06, r * 0.6, { line: false, ry: 0.5 }); };
  function garment(k, x, y, z, ry, c, kind = 'hoodie', extra = '#fffaf0') { // hanging, shoulders at y
    k.at(x, y, z, ry, () => {
      if (kind === 'saree') { k.box(c, 0, -1.35, 0, 0.5, 1.35, 0.07); k.box(extra, 0, -1.35, 0.01, 0.52, 0.16, 0.09, { line: false }); k.box(extra, -0.18, -1.2, 0.04, 0.06, 1.2, 0.04, { line: false }); return; }
      k.box(c, 0, -0.78, 0, 0.52, 0.78, 0.15); for (const s of [-1, 1]) k.box(c, s * 0.33, -0.72, 0, 0.17, 0.7, 0.14, { rz: s * 0.16 });
      if (kind === 'hoodie') { k.ball(c, 0, 0, -0.04, 0.17, { wy: 0.7 }); k.box(extra, 0, -0.42, 0.085, 0.24, 0.16, 0.02, { line: false }); } else if (kind === 'shirt') { k.box(extra, 0, -0.74, 0.08, 0.04, 0.7, 0.02, { line: false }); k.box(extra, 0, -0.08, 0.06, 0.22, 0.08, 0.06, { line: false }); } else if (kind === 'jacket') { k.box(extra, 0, -0.74, 0.08, 0.14, 0.72, 0.02, { line: false }); k.box('#1a1818', 0, -0.78, 0.01, 0.54, 0.08, 0.15, { line: false }); }
      k.box('#c4ccd2', 0, 0.02, 0, 0.03, 0.2, 0.03, { line: false });
    });
  }
  function rack(S, x, z, ry, len, colors, kind, extra) { // clothes seen from the side on a rail
    const n = floor(len / 0.3);
    S.k.at(x, 0, z, ry, () => { S.k.box('#33404f', 0, 1.66, 0, len, 0.05, 0.05, { line: false }); for (const s of [-1, 1]) { S.k.box('#33404f', s * len / 2, 0, 0, 0.06, 1.7, 0.06); S.k.box('#33404f', s * len / 2, 0, 0, 0.08, 0.06, 0.7); } for (let i = 0; i < n; i++) garment(S.k, (i - (n - 1) / 2) * 0.3, 1.46, 0, PI / 2 - 0.25, colors[i % colors.length], kind, extra); });
    const flat = abs(sin(ry)) > 0.7; S.block(x, z, flat ? 0.75 : len + 0.2, flat ? len + 0.2 : 0.75, 1);
  }
  function mannequin(S, x, z, ry, top, bottom, kind) {
    const k = S.k;
    k.at(x, 0, z, ry, () => {
      k.tube('#c4ccd2', 0, 0, 0, 0.36, 0.08, { seg: 12 }); k.ball('#efe3d2', 0, 1.98, 0, 0.2, { wy: 1.15 }); k.tube('#efe3d2', 0, 1.66, 0, 0.07, 0.2, { seg: 7, line: false });
      if (kind === 'saree') { k.cone(bottom, 0, 0.08, 0, 0.5, 1.5, { seg: 10 }); k.tube(top, 0, 0.98, 0, 0.27, 0.68, { seg: 9 }); k.box(bottom, 0.02, 0.95, 0.2, 0.2, 0.95, 0.08, { rz: 0.6 }); k.box('#f7c843', 0, 0.12, 0, 0.98, 0.07, 0.98, { line: false, ry: 0.4 }); k.box(bottom, -0.32, 0.6, -0.14, 0.2, 1.1, 0.06); } else { for (const s of [-1, 1]) k.tube(bottom, s * 0.13, 0.08, 0, 0.12, 0.86, { seg: 7 }); k.box(top, 0, 0.9, 0, 0.56, 0.78, 0.3); for (const s of [-1, 1]) k.box(top, s * 0.36, 0.9, 0, 0.16, 0.74, 0.18, { rz: s * 0.1 }); if (kind === 'suit') { k.box('#fffaf0', 0, 1.2, 0.14, 0.16, 0.47, 0.05, { line: false }); k.box('#8d2531', 0, 1.18, 0.17, 0.06, 0.42, 0.04, { line: false }); } else k.ball(top, 0, 1.68, -0.08, 0.2, { wy: 0.6 }); }
    });
    S.post(x, z, 0.4);
  }

  /* ------------------------------------------------------------------------
     THE SHOPS
     ------------------------------------------------------------------------ */
  const web = PF.rooms.web.projects, live = web.map((p, i) => ({ ...p, i })).filter((p) => p.live).slice(0, 8);
  const till = (S, p, x, z) => S.place(x, z, 1.9, 'Open', `${p.name}, the real site`, () => projectCard(p));
  const SHOPS = {
    mauli(S, p) {
      const { k } = S; shell(S, { w: 13, d: 10, wall: '#f6d5cb', trim: '#8d2531', floor: '#e8ddd0', name: p.name });
      const phone = (x, y, z, c) => { k.box('#15131a', x, y, z, 0.2, 0.42, 0.04, { rx: -0.35 }); k.box(c, x, y + 0.03, z + 0.03, 0.17, 0.35, 0.03, { rx: -0.35, line: false }); };
      const cs = ['#3d9bff', '#ff8fc0', '#ffd84d', '#19c98a', '#b58cff', '#ff8a4d'];
      for (const x of [-3.2, 0, 3.2]) { table(S, x, 0.2, 2.2, 1.1, 1, '#fffaf0'); for (let i = 0; i < 5; i++) phone(x - 0.8 + i * 0.4, 1.02, 0.2, cs[(i + x + 6 | 0) % 6]); }
      for (let r = 0; r < 3; r++) { k.box('#8a5a3c', -3.6, 0.85 + r * 0.7, -4.65, 5, 0.07, 0.42); for (let i = 0; i < 10; i++) phone(-5.8 + i * 0.49, 0.92 + r * 0.7, -4.62, cs[(i * 2 + r) % 6]); }
      S.pic(`web${p.i}`, 3.1, 2.1, -4.8, 0, 3.2, 1.9); screen(k, 3.1, 2.1, -4.82, 0, 3.2, 1.9);
      for (let i = 0; i < 3; i++) { k.box('#1d1a20', 6.2, 1.35, -3 + i * 2.4, 0.1, 1.1, 1.8); k.box(cs[i * 2], 6.13, 1.42, -3 + i * 2.4, 0.06, 0.96, 1.64, { line: false }); }
      counter(S, 3.1, -3, 3.4, '#c8323a'); k.box('#26323f', 3.9, 1.07, -3, 0.5, 0.35, 0.3); S.sign('Repair and billing', 3.1, 0.55, -2.53, 0, 2.6, 0.5, '#fff4e2', '#8d2531');
      for (let i = 0; i < 4; i++) { k.put(RING(), cs[i], -5.9, 1.35, -1.5 + i * 0.8, 0.2, 0.22, 0.2, { ry: PI / 2 }); k.box('#8a5a3c', -6.1, 1.02, -1.5 + i * 0.8, 0.4, 0.08, 0.5, { line: false }); }
      S.person('Amit, phone seller', 3.1, -3.9, 0, { top: '#c8323a', bottom: '#22304a', lines: ['Naya model aaj hi aaya hai!', 'Cover aur tempered glass free!', 'EMI pe bhi mil jayega.'], pose: POSE.type });
      S.person('Neha', -3.2, 1.35, PI, { top: '#19a974', bottom: '#33404f', hairStyle: 'long', lines: ['Camera kaisa hai iska?', 'Yeh pink wala dikhao!', 'Battery kitni chalti hai?'], pose: POSE.reach });
      S.person('Rohit', 0.4, -0.95, 0, { top: '#3d5bff', bottom: '#1a1818', glasses: true, lines: ['Storage 256 chahiye.', 'Online se sasta hai!', 'Gaming ke liye theek rahega?'], pose: POSE.reach });
      S.person('Pinky', -3.4, -3.7, PI, { top: '#ffd84d', bottom: '#7b52c7', dress: true, hairStyle: 'bun', loop: [[-5, -3.7, 3, PI], [-2, -3.7, 3, PI], [1.4, -1.6, 2, PI]], lines: ['Itne saare phone!', 'Papa ke liye bada screen wala.'] });
      till(S, p, 3.1, -1.6);
    },
    pizza(S, p) {
      const { k } = S; shell(S, { w: 14, d: 11, wall: '#ffe3a3', trim: '#b3341f', floor: '#e9c79a', name: p.name });
      for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) k.box('#d8432b', -6.5 + i, 0.012, -1.1 + j - 0.4, 1, 0.012, 1, { line: false });
      counter(S, -1, -2.7, 7, '#b3341f'); S.sign('7 Cheese Pizza', -1, 0.55, -2.22, 0, 4.4, 0.62, '#b3341f', '#ffe08a');
      k.at(4.7, 0, -4.2, 0, () => { k.tube('#c2694a', 0, 0, 0, 1.45, 1, { seg: 12 }); k.ball('#d17a57', 0, 1, 0, 1.45, { wy: 0.85, fine: true }); k.box('#33202f', 0, 1, 1.12, 1.1, 0.62, 0.5); k.box('#fff', 0, 1.05, 1.3, 0.85, 0.36, 0.2, { lit: true }); k.tube('#8a5a3c', 0, 2, -0.3, 0.3, 1.6, { seg: 8 }); }); S.post(4.7, -4.2, 1.6);
      const fire = S.mesh(new T.ConeGeometry(0.28, 0.6, 6), '#ff8a2a', 4.7, 1.35, -2.75);
      for (let i = 0; i < 4; i++) pizza(k, -3.6 + i * 1.3, 1.08, -2.7, 0.36, i % 2);
      S.pic(`web${p.i}`, -3.6, 2.15, -5.3, 0, 3, 1.78); screen(k, -3.6, 2.15, -5.32, 0, 3, 1.78); S.sign('Garam garam, cheese extra', 0.6, 2.4, -5.3, 0, 3.6, 0.6, '#8d2531', '#ffe08a');
      k.box('#8a5a3c', 0.6, 1.4, -5.1, 3.4, 0.07, 0.4); for (let i = 0; i < 7; i++) k.tube(['#c8323a', '#4c9a4f', '#ffd84d'][i % 3], -0.8 + i * 0.46, 1.47, -5.1, 0.13, 0.32, { seg: 7 });
      const eat = [['Golu', '#3d5bff', 'cap'], ['Simran', '#ff8fc0', 'long'], ['Harsh', '#19a974', 'short'], ['Isha', '#7b52c7', 'bun'], ['Bunty', '#f2672a', 'short'], ['Pooja', '#24617a', 'long']];
      const said = ['Cheese dekho, kitna khinch raha hai!', 'Ek slice aur!', 'Oregano pass karna.', 'Yeh to asli maza hai!', 'Aaj diet cancel.', 'Farmhouse best hai yaar.'];
      [[-4.2, 0.6], [0, 0.9], [4.2, 0.6]].forEach(([x, z], i) => {
        table(S, x, z, 1.3, 1.1, 1, '#a4552c'); pizza(k, x, 1, z, 0.42, true); for (const s of [-1, 1]) k.tube('#c8323a', x + s * 0.42, 1, z - 0.38, 0.07, 0.24, { seg: 7, line: false });
        [-1, 1].forEach((s, j) => { chair(S, x + s * 1.05, z, s > 0 ? -PI / 2 : PI / 2, '#b3341f'); const [n, c, h] = eat[i * 2 + j]; const e = S.person(n, x + s * 1.02, z, s > 0 ? -PI / 2 : PI / 2, { top: c, bottom: '#33404f', hairStyle: h, capColor: '#e5313f', sitting: true, lines: said, pose: POSE.eat }); const sl = model((q) => { q.put(CONE(3), '#ffd76a', 0, 0, 0, 0.15, 0.3, 0.04, { line: false }); q.ball('#c8323a', 0, 0, 0.03, 0.04, { line: false }); }); sl.position.set(0, -0.68, 0.1); sl.rotation.x = 1.3; e.parts.armR.add(sl); });
      });
      const chef = S.person('Chef Marco Lal', 1.2, -3.7, 0, { top: '#fffaf0', bottom: '#33404f', wear: 'apron', stache: true, hairStyle: 'turban', capColor: '#fffaf0', lines: ['Dough hawa mein, pizza dil mein!', 'Saat cheese, ek pizza!', 'Do minute, garam garam!'], pose: POSE.toss });
      const dough = S.add((q) => q.tube('#f3d9a8', 0, 0, 0, 0.36, 0.05, { seg: 12 }), 1.2, 2, -3.2);
      S.person('Lucky, pizza maker', 4.6, -2.15, PI, { top: '#fffaf0', bottom: '#22304a', wear: 'apron', hairStyle: 'cap', capColor: '#b3341f', lines: ['Oven 400 degree pe hai!', 'Yeh ready hai, le jao!'], pose: POSE.work });
      const w = S.person('Chhotu, waiter', -2, -1.6, 0, { top: '#d8432b', bottom: '#1a1818', loop: [[-2, -1.6, 2.5, PI], [-2.1, 2.3, 0.2], [-4.2, 2.3, 2, PI], [2.1, 2.6, 0.2], [4.2, 2.3, 2, PI], [2.1, 2.3, 0.2], [2.1, -1.6, 0.2]], lines: ['Order number saat!', 'Ek farmhouse aa raha hai!', 'Garam hai, sambhal ke!'] });
      const tray = model((q) => { q.tube('#c4ccd2', 0, 0, 0, 0.42, 0.04, { seg: 12 }); pizza(q, 0, 0.04, 0, 0.34); }); tray.position.set(0, 0.42, 0.52); w.parts.body.add(tray); w.pose = null; w.carry = true;
      S.tick.push((t) => { const u = max(0, sin(t * 2.6)); dough.position.y = 1.72 + u * 0.95; dough.rotation.y = t * 7; dough.rotation.x = sin(t * 2.6) * 0.2; fire.scale.y = 0.8 + sin(t * 17) * 0.2 + sin(t * 29) * 0.15; });
      void chef; till(S, p, -1, -1.4);
    },
    shunyethra(S, p) {
      const { k } = S; shell(S, { w: 12, d: 10, wall: '#cdb7f0', trim: '#5a3d94', floor: '#8f7a68', name: p.name });
      const cs = ['#b58cff', '#ff8fc0', '#7fd8e8', '#ffd84d', '#9be08a', '#ff9d6b'];
      const gem = (x, y, z, s, c) => { k.put(CONE(6), c, x, y + 0.3 * s, z, 0.13 * s, 0.6 * s, 0.13 * s); k.put(CONE(6), c, x + 0.13 * s, y + 0.18 * s, z + 0.04, 0.09 * s, 0.36 * s, 0.09 * s, { rz: -0.35 }); k.put(CONE(6), c, x - 0.13 * s, y + 0.18 * s, z, 0.09 * s, 0.38 * s, 0.09 * s, { rz: 0.35 }); };
      for (let r = 0; r < 3; r++) { k.box('#5d3a26', -3.4, 0.7 + r * 0.75, -4.65, 4.4, 0.07, 0.5); for (let i = 0; i < 7; i++) gem(-5.2 + i * 0.6, 0.77 + r * 0.75, -4.65, 0.75 + (i % 3) * 0.12, cs[(i + r * 2) % 6]); }
      S.pic(`web${p.i}`, 2.8, 2.1, -4.8, 0, 3, 1.78); screen(k, 2.8, 2.1, -4.82, 0, 3, 1.78);
      k.tube('#5a3d94', 0, 0.02, 0.6, 2.4, 0.03, { seg: 20, line: false }); k.put(RING(), '#ffd84d', 0, 0.06, 0.6, 2, 2, 0.06, { rx: PI / 2, line: false });
      round(S, 0, 0.6, 0.85, '#7b52c7'); for (let i = 0; i < 5; i++) k.box(i % 2 ? '#fff4e2' : '#ffd84d', -0.44 + i * 0.22, 1.01, 0.75, 0.17, 0.02, 0.28, { ry: (2 - i) * 0.12, line: false });
      chair(S, 0, -0.7, 0, '#5a3d94'); chair(S, 0, 1.9, PI, '#5a3d94');
      S.person('Tara Didi, tarot reader', 0, -0.68, 0, { top: '#7b52c7', bottom: '#33404f', skirt: '#ffd84d', dress: true, hairStyle: 'long', sitting: true, pose: POSE.work, lines: ['Card keh raha hai: sab accha hoga.', 'Ek card uthao...', 'Sitare tumhare saath hain.'] });
      S.person('Nisha', 0, 1.88, PI, { top: '#ff8fc0', bottom: '#33404f', hairStyle: 'bun', sitting: true, lines: ['Mera exam kaisa jayega?', 'Ooh, yeh card kya hai?'], actPose: 'sit' });
      counter(S, 3.4, -2.8, 2.8, '#5a3d94'); for (let i = 0; i < 4; i++) gem(2.4 + i * 0.65, 1.07, -2.8, 0.7, cs[i]);
      S.person('Om, shopkeeper', 3.4, -3.8, 0, { top: '#fff4e2', bottom: '#5a4632', beard: true, lines: ['Amethyst shaanti ke liye.', 'Rose quartz sabse zyada bikta hai.'], pose: POSE.work });
      S.person('Diya', -3.2, -3.5, PI, { top: '#19a974', bottom: '#fff4e2', dress: true, hairStyle: 'long', loop: [[-4.6, -3.5, 3, PI], [-2.2, -3.5, 3.5, PI], [-4.4, 0.6, 2, -PI / 2]], lines: ['Yeh purple wala kitna sundar hai!', 'Ghar ke liye ek le lun?'] });
      const big = S.add((q) => { q.put(CONE(6), '#b58cff', 0, 0.5, 0, 0.42, 1, 0.42); q.put(CONE(6), '#b58cff', 0, -0.35, 0, 0.42, 0.7, 0.42, { rx: PI }); }, -4.6, 1.75, 2.2); k.tube('#5d3a26', -4.6, 0, 2.2, 0.6, 0.7, { seg: 8 }); S.post(-4.6, 2.2, 0.65);
      const flames = [[-1.7, 0.3], [1.7, 0.3], [4.6, 1.5], [4.9, 2.3], [4.3, 2.4]].map(([x, z]) => { k.tube('#fff4e2', x, 0, z, 0.1, 0.5, { seg: 8 }); return S.mesh(new T.ConeGeometry(0.06, 0.2, 6), '#ffc04d', x, 0.62, z); });
      S.tick.push((t) => { big.rotation.y = t * 0.8; big.position.y = 1.7 + sin(t * 1.3) * 0.14; flames.forEach((f, i) => f.scale.set(1, 1 + sin(t * 13 + i * 2) * 0.25, 1)); });
      till(S, p, 3.4, -1.6);
    },
    roven(S, p) {
      const { k } = S; shell(S, { w: 12, d: 10, wall: '#e9c7a0', trim: '#5a2f24', floor: '#a97c50', name: p.name });
      const cs = ['#5a2f24', '#1a1818', '#a4552c', '#8a5a3c', '#7d2430', '#c98a55'];
      const belt = (x, y, z, c, l = 1.3) => { k.box(c, x, y - l, z, 0.11, l, 0.035); k.box('#f7c843', x, y - 0.14, z + 0.02, 0.19, 0.17, 0.05); k.box(c, x, y - 0.1, z + 0.045, 0.08, 0.08, 0.03, { line: false }); };
      for (const [y, off] of [[2.85, 0], [1.4, 1]]) { k.box('#5d3a26', -2.9, y, -4.7, 5.2, 0.08, 0.16); for (let i = 0; i < 17; i++) belt(-5.3 + i * 0.3, y, -4.6, cs[(i + off * 3) % 6]); }
      S.pic(`web${p.i}`, 2.9, 2.1, -4.8, 0, 3, 1.78); screen(k, 2.9, 2.1, -4.82, 0, 3, 1.78);
      table(S, -3.2, 0.9, 3, 1.3, 1, '#8a5a3c'); for (let i = 0; i < 3; i++) k.box(cs[i * 2], -3.9 + i * 0.7, 1, 0.8, 0.12, 0.03, 1.05, { line: false }); k.box('#c98a55', -2.4, 1, 1.1, 0.8, 0.05, 0.6); k.box('#33404f', -2.1, 1.05, 0.7, 0.4, 0.05, 0.05, { ry: 0.5 });
      table(S, 2.6, 0.9, 2.4, 1.2, 1, '#8a5a3c'); for (let i = 0; i < 6; i++) { const x = 1.8 + (i % 3) * 0.8, z = 0.6 + floor(i / 3) * 0.55; k.put(RING(), cs[i], x, 1.08, z, 0.17, 0.17, 0.4, { rx: PI / 2 }); k.box('#f7c843', x + 0.17, 1.02, z, 0.1, 0.12, 0.1, { line: false }); }
      k.at(4.9, 0, -0.6, -PI / 2, () => { for (let i = 0; i < 4; i++) k.put(CYL(1, 9), cs[i], -0.6 + i * 0.42, 0.45 + (i % 2) * 0.12, 0, 0.2, 1.5, 0.2, { rx: PI / 2 }); }); S.block(4.9, -0.6, 1.7, 1.9);
      counter(S, 2.9, -2.9, 3, '#7d2430'); S.sign('Factory se seedha', 2.9, 0.55, -2.42, 0, 2.5, 0.5, '#5a2f24', '#ffe9c4');
      S.person('Karim Chacha, karigar', -3.2, -0.2, 0, { top: '#8a7a5f', bottom: '#33404f', wear: 'apron', beard: true, beardColor: '#e8e8e8', hairColor: '#d8d8d8', glasses: true, pose: POSE.work, lines: ['Haath ka kaam hai, saalon chalega.', 'Asli leather ki khushboo alag hoti hai.', 'Ek ek silai dhyan se.'] });
      S.person('Varun, sales', 2.9, -3.8, 0, { top: '#7d2430', bottom: '#1a1818', pose: POSE.type, lines: ['Gift box free hai!', 'Bulk order bhi lete hain.'] });
      S.person('Manish', 2.6, 2.15, PI, { top: '#24617a', bottom: '#5b4a3a', stache: true, pose: POSE.reach, lines: ['Black ya brown?', 'Shaadi ke liye chahiye.'] });
      S.person('Ritu', -1.6, -3.5, PI, { top: '#f2c230', bottom: '#33404f', hairStyle: 'long', loop: [[-4.6, -3.4, 3, PI], [-1.4, -3.4, 3.5, PI]], lines: ['Papa ko yeh pasand aayega.', 'Buckle kitna shiny hai!'] });
      till(S, p, 2.9, -1.7);
    },
    monks(S, p) {
      const { k } = S; shell(S, { w: 13, d: 10, wall: '#3a4a50', trim: '#1a1d21', floor: '#6d6a68', name: p.name, planks: false });
      const cs = ['#1a1818', '#8d2531', '#e8e0d2', '#24617a', '#4c6b4a', '#f2672a'];
      rack(S, -3.6, -3.9, 0, 4, cs, 'hoodie'); rack(S, -5.4, 0, PI / 2, 3.6, ['#4c6b4a', '#1a1818', '#c9774d', '#33404f'], 'jacket', '#c4ccd2'); rack(S, 0.2, 0.9, 0, 2.6, ['#e8e0d2', '#f2672a', '#7b52c7', '#1a1818'], 'hoodie', '#ffd84d');
      for (let r = 0; r < 3; r++) { k.box('#8a5a3c', 6.15, 0.7 + r * 0.7, 0.2, 0.45, 0.07, 4.2); for (let i = 0; i < 6; i++) k.at(6.1, 0.77 + r * 0.7, -1.6 + i * 0.7, -PI / 2, () => { k.box('#fffaf0', 0, 0, 0, 0.2, 0.08, 0.46); k.box(cs[(i + r) % 6], 0, 0.08, -0.06, 0.19, 0.14, 0.32); }); } S.block(6.1, 0.2, 0.7, 4.3);
      mannequin(S, -1, -3.6, 0.2, '#8d2531', '#1a1818'); mannequin(S, 0.1, -3.9, -0.1, '#e8e0d2', '#4c6b4a'); mannequin(S, 3.6, 2.3, PI + 0.5, '#f2672a', '#22304a');
      S.pic(`web${p.i}`, 3.7, 2.15, -4.8, 0, 3, 1.78); screen(k, 3.7, 2.15, -4.82, 0, 3, 1.78);
      counter(S, 3.7, -2.9, 3, '#1a1d21', '#8a5a3c'); for (const s of [-1, 1]) k.tube('#33404f', 3.7 + s * 0.55, 1.07, -2.9, 0.34, 0.06, { seg: 14 });
      const cones = [1.9, 5.6].map((x) => { k.box('#15131a', x, 0, -4, 0.75, 1.5, 0.6); return S.add((q) => { q.put(CYL(1, 12), '#5b6472', 0, 0, 0, 0.26, 0.06, 0.26, { rx: PI / 2 }); q.ball('#c4ccd2', 0, 0, 0.03, 0.1, { line: false }); }, x, 0.9, -3.68); });
      S.person('DJ Monk', 3.7, -3.8, 0, { top: '#e8e0d2', bottom: '#1a1818', hairStyle: 'cap', capColor: '#8d2531', pose: POSE.dance, lines: ['Bass check, one two!', 'Drop kal aa raha hai.', 'COD bhi chalega bro.'] });
      S.person('Aryan', -3.6, -2.8, PI, { top: '#f2672a', bottom: '#1a1818', pose: POSE.reach, lines: ['Oversized fit chahiye.', 'Yeh hoodie solid hai!', 'Mirror kahan hai?'] });
      S.person('Zoya', 0.2, 2, PI, { top: '#7b52c7', bottom: '#33404f', hairStyle: 'long', pose: POSE.reach, lines: ['Yeh colour mast hai.', 'M size milega?'] });
      S.person('Kunal', 2.4, 0.4, PI / 2, { top: '#4c6b4a', bottom: '#22304a', loop: [[4.9, 0.6, 3, PI / 2], [4.9, -1, 2.5, PI / 2], [2.4, -0.6, 1.5, PI]], lines: ['Sneakers wall insane hai.', 'Dono le leta hoon.'] });
      S.tick.push((t) => cones.forEach((c) => c.scale.setScalar(1 + abs(sin(t * 5)) * 0.14))); till(S, p, 3.7, -1.7);
    },
    designer(S, p) {
      const { k } = S; shell(S, { w: 13, d: 10, wall: '#f9d5df', trim: '#8a2442', floor: '#d8b48c', name: p.name });
      const cs = ['#e5313f', '#f7a8c4', '#19715c', '#f2c230', '#7b52c7', '#24617a', '#f2672a'];
      rack(S, -3.6, -4, 0, 4.4, cs, 'saree', '#f7c843');
      for (let r = 0; r < 4; r++) { k.box('#8a5a3c', 6.1, 0.35 + r * 0.6, 0.4, 0.6, 0.07, 4.4); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) k.box(cs[(i + r * 2 + j) % 7], 6.05, 0.42 + r * 0.6 + j * 0.14, -1.4 + i * 0.72, 0.5, 0.13, 0.58, { line: j === 0 }); } S.block(6.1, 0.4, 0.8, 4.6);
      k.tube('#fff4e2', 0, 0, 0.7, 1.7, 0.2, { seg: 18 }); S.post(0, 0.7, 1.75);
      mannequin(S, 0, 0.1, 0, '#f7c843', '#c8232f', 'saree'); k.at(0, 0.2, 0, 0, () => { mannequin({ ...S, post() {} }, -0.9, 1.2, -0.2, '#8a2442', '#f7a8c4', 'saree'); mannequin({ ...S, post() {} }, 0.9, 1.2, 0.2, '#f2c230', '#19715c', 'saree'); });
      S.pic(`web${p.i}`, 3, 2.1, -4.8, 0, 3, 1.78); screen(k, 3, 2.1, -4.82, 0, 3, 1.78);
      table(S, -4.4, 1, 1.6, 1, 1, '#8a5a3c'); k.box('#1a1818', -4.4, 1, 1, 0.8, 0.14, 0.3); k.box('#1a1818', -4.1, 1.14, 1, 0.14, 0.42, 0.2); k.box('#1a1818', -4.4, 1.46, 1, 0.74, 0.14, 0.2); k.box('#e5313f', -4.7, 1.01, 1.2, 0.8, 0.03, 0.7, { line: false }); const wheel = S.add((q) => q.put(RING(), '#f7c843', 0, 0, 0, 0.17, 0.17, 0.2, { ry: PI / 2 }), -3.95, 1.4, 1); const needle = S.add((q) => q.box('#c4ccd2', 0, 0, 0, 0.03, 0.3, 0.03, { line: false }), -4.72, 1.1, 1);
      chair(S, -4.4, -0.05, 0, '#8a2442');
      for (let i = 0; i < 5; i++) k.put(CYL(1, 9), cs[i], -5.9, 0.4 + i * 0.32, 2.9, 0.16, 1.4, 0.16, { rx: PI / 2 });
      counter(S, 3, -2.8, 3, '#8a2442');
      S.person('Shona Aunty', 3, -3.7, 0, { top: '#c8232f', bottom: '#8a2442', skirt: '#f7c843', dress: true, hairStyle: 'bun', pose: POSE.work, lines: ['Yeh pure silk hai, haath lagao.', 'Jamdani bilkul asli!', 'Bridal collection andar hai.'] });
      S.person('Masterji, tailor', -4.4, -0.03, 0, { top: '#fff4e2', bottom: '#33404f', glasses: true, hairStyle: 'bald', hairColor: '#c9c9c9', sitting: true, pose: POSE.work, lines: ['Blouse shaam tak ready.', 'Naap phir se lena padega.'] });
      S.person('Megha', 0.2, 3.1, PI, { top: '#7b52c7', bottom: '#fff4e2', skirt: '#f2c230', dress: true, hairStyle: 'long', pose: POSE.reach, lines: ['Shaadi ke liye yahi wali!', 'Laal ya gulabi?', 'Border kitna sundar hai!'] });
      S.person('Sunita Aunty', -2, -2.9, PI, { top: '#19715c', bottom: '#33404f', skirt: '#e5313f', dress: true, hairStyle: 'bun', loop: [[-5, -2.9, 3, PI], [-2.2, -2.9, 3.4, PI], [2.6, -1.5, 2.5, PI]], lines: ['Organza dikhaiye.', 'Thoda discount to banta hai!'] });
      S.tick.push((t) => { wheel.rotation.x = t * 9; needle.position.y = 1.05 + abs(sin(t * 9)) * 0.12; }); till(S, p, 3, -1.6);
    },
    hidden(S, p) {
      const { k } = S; shell(S, { w: 13, d: 10, wall: '#dfe3e6', trim: '#3a3f47', floor: '#b58a5e', name: p.name });
      rack(S, -3.8, -3.9, 0, 4, ['#9fc6e8', '#fffaf0', '#f7a8c4', '#24617a', '#c8323a'], 'shirt', '#fffaf0'); rack(S, -5.4, 0.2, PI / 2, 3.6, ['#33404f', '#5b4a3a', '#1a1818', '#7a8aa0'], 'jacket', '#fffaf0');
      mannequin(S, -1.1, -3.7, 0.1, '#22304a', '#22304a', 'suit'); mannequin(S, 0, -3.9, 0, '#5b4a3a', '#5b4a3a', 'suit');
      table(S, -1.4, 0.8, 2.4, 1.2, 1, '#8a5a3c'); ['#24617a', '#f2c230', '#c8323a', '#19715c', '#fffaf0', '#7a8aa0'].forEach((c, i) => { for (let j = 0; j < 3; j++) k.box(c, -2.2 + (i % 3) * 0.8, 1 + j * 0.09, 0.5 + floor(i / 3) * 0.58, 0.58, 0.085, 0.46, { line: j === 0 }); });
      S.pic(`web${p.i}`, 3.6, 2.15, -4.8, 0, 3, 1.78); screen(k, 3.6, 2.15, -4.82, 0, 3, 1.78);
      counter(S, 3.6, -2.9, 3, '#3a3f47');
      /* the AI stylist: a screen that keeps dressing the dummy next to it */
      k.box('#1d1a20', 5.9, 0, 1.1, 0.2, 2.3, 1.3); S.sign('AI stylist', 5.78, 2, 1.1, -PI / 2, 1.1, 0.3, '#b61f28', '#fff'); S.block(5.9, 1.1, 0.4, 1.4, 1);
      const looks = [['#24617a', '#e8dcc6'], ['#fffaf0', '#22304a'], ['#c8323a', '#1a1818'], ['#f2c230', '#33404f'], ['#19715c', '#c98a55']];
      const shirt = [[4.6, 0.9, 2.2, 1], [5.76, 0.95, 1.1, 0.55]].map(([x, y, z, s]) => { const top = new T.Mesh(new T.BoxGeometry(s < 1 ? 0.03 : 0.56, 0.78 * s, (s < 1 ? 0.9 : 0.32) * (s < 1 ? s : 1)), new T.MeshToonMaterial()), low = new T.Mesh(new T.BoxGeometry(s < 1 ? 0.03 : 0.42, 0.85 * s, (s < 1 ? 0.7 : 0.26) * (s < 1 ? s : 1)), new T.MeshToonMaterial()); S.add(top, x, y + 0.4 * s + (s < 1 ? 0.25 : 0), z); S.add(low, x, y - 0.42 * s + (s < 1 ? 0.25 : 0), z); return [top, low]; });
      k.tube('#c4ccd2', 4.6, 0, 2.2, 0.36, 0.08, { seg: 12 }); k.ball('#efe3d2', 4.6, 1.95, 2.2, 0.2, { wy: 1.15 }); k.tube('#efe3d2', 4.6, 1.62, 2.2, 0.07, 0.2, { seg: 7 }); S.post(4.6, 2.2, 0.4);
      let look = -1; S.tick.push((t) => { const i = floor(t / 2.4) % looks.length; if (i === look) return; look = i; shirt.forEach(([a, b]) => { a.material.color.set(looks[i][0]); b.material.color.set(looks[i][1]); }); });
      S.person('Sameer, style guide', 3.6, -3.8, 0, { top: '#22304a', bottom: '#33404f', pose: POSE.type, lines: ['WhatsApp pe bhi order hota hai.', 'Haldwani ka apna store!', 'Slim fit ya regular?'] });
      S.person('Nitin', 4.4, 0.9, PI / 2, { top: '#fffaf0', bottom: '#33404f', pose: POSE.reach, lines: ['AI ne yeh outfit bola!', 'Wah, yeh to jach raha hai.', 'Agla look dikhao!'] });
      S.person('Gopal Ji', -1.4, 2, PI, { top: '#5b4a3a', bottom: '#22304a', stache: true, pose: POSE.reach, lines: ['XL hai kya isme?', 'Formal chahiye, office ke liye.'] });
      S.person('Yash', -2.6, -2.8, PI, { top: '#19a974', bottom: '#1a1818', loop: [[-5, -2.8, 3, PI], [-2.6, -2.8, 3, PI], [-4.2, 0.4, 2.5, -PI / 2]], lines: ['Party ke liye kya lun?', 'Yeh check wali sahi hai.'] });
      till(S, p, 3.6, -1.7);
    },
    scale(S, p) {
      const { k } = S; shell(S, { w: 15, d: 11, wall: '#1f4a63', trim: '#0f2c3d', floor: '#35657c', name: p.name, planks: false, windows: false, h: 3.6 });
      const whale = S.add((q) => { q.ball('#4f86b5', 0, 0, 0, 1, { wx: 3.4, wy: 0.95, fine: true }); q.ball('#dfe9ee', 0.6, -0.22, 0, 0.92, { wx: 2.6, wy: 0.82, fine: true, line: false }); q.box('#4f86b5', -3.5, 0.05, 0, 1.3, 0.22, 0.4, { rz: -0.15 }); for (const s of [-1, 1]) { q.box('#4f86b5', -4.2, 0.12, s * 0.55, 0.75, 0.14, 1.1, { ry: s * 0.5 }); q.box('#4f86b5', 0.9, -0.55, s * 1.05, 0.8, 0.12, 1, { rx: s * 0.4 }); q.ball('#15131a', 2.6, 0.05, s * 0.55, 0.08, { line: false }); } }, -1.4, 3.05, -3.4);
      const steps = [['Blue whale', -5.4], ['Insaan', -2.7], ['Cheenti', 0], ['Cell', 2.7], ['Bacteria', 5.4]];
      steps.forEach(([n, x], i) => { k.tube('#0f2c3d', x, 0, -1.2, 0.85, 0.55, { seg: 14 }); k.put(RING(), '#ffd84d', x, 0.56, -1.2, 0.72, 0.72, 0.1, { rx: PI / 2, line: false }); S.sign(n, x, 0.3, -0.33, 0, 1.3, 0.34, '#fff4e2', '#0f2c3d'); S.post(x, -1.2, 0.9); if (i < 4) k.box('#ffd84d', x + 1.35, 0.02, -1.2, 0.5, 0.02, 0.1, { line: false }); });
      const spin = [S.add((q) => { q.ball('#4f86b5', 0, 0, 0, 0.24, { wx: 2.4 }); q.box('#4f86b5', -0.62, -0.05, 0, 0.2, 0.08, 0.4); }, -5.4, 1.2, -1.2), S.add((q) => { q.tube('#f2672a', 0, 0.25, 0, 0.14, 0.36, { seg: 8 }); q.ball('#d39c72', 0, 0.75, 0, 0.14); for (const s of [-1, 1]) { q.tube('#33404f', s * 0.07, -0.08, 0, 0.055, 0.34, { seg: 6 }); q.tube('#f2672a', s * 0.19, 0.28, 0, 0.05, 0.3, { seg: 6 }); } }, -2.7, 0.75, -1.2),
        S.add((q) => { for (const [x, r] of [[-0.32, 0.2], [0, 0.13], [0.26, 0.16]]) q.ball('#8d2531', x, 0, 0, r); for (const s of [-1, 1]) for (const x of [-0.14, 0, 0.14]) q.box('#5a2f24', x, -0.22, s * 0.2, 0.03, 0.26, 0.03, { rx: s * -0.6 }); for (const s of [-1, 1]) q.box('#5a2f24', 0.42, 0.1, s * 0.07, 0.03, 0.2, 0.03, { rz: -0.6 }); }, 0, 1.15, -1.2), S.add((q) => { q.ball('#f7a8c4', 0, 0, 0, 0.42, { fine: true }); for (let i = 0; i < 7; i++) q.ball(i ? '#e06a94' : '#7b52c7', sin(i * 2.4) * 0.3, cos(i * 1.7) * 0.25, 0.28 * cos(i), i ? 0.09 : 0.18, { line: false }); }, 2.7, 1.25, -1.2),
        S.add((q) => { q.put(CYL(1, 10), '#9be08a', 0, 0, 0, 0.2, 0.55, 0.2, { rz: PI / 2 }); q.ball('#9be08a', 0.28, 0, 0, 0.2); q.ball('#9be08a', -0.28, 0, 0, 0.2); for (let i = 0; i < 4; i++) q.box('#4c9a4f', -0.55 - i * 0.1, sin(i * 1.6) * 0.08, 0, 0.13, 0.03, 0.03, { rz: cos(i * 1.6) * 0.5, line: false }); }, 5.4, 1.2, -1.2)];
      S.sign('Bade se chhote tak', 4.4, 2.5, -5.3, 0, 4.4, 0.7, '#ffd84d', '#0f2c3d');
      for (let i = 0; i < 26; i++) k.ball('#fff', (Math.random() - 0.5) * 14.4, 0.8 + Math.random() * 2.6, -5.3, 0.03 + Math.random() * 0.03, { lit: true });
      S.person('Rhea, science guide', -4, 1.2, 0.4, { top: '#ffd84d', bottom: '#33404f', hairStyle: 'long', glasses: true, loop: [[-4, 1, 3.5, PI], [-1.3, 1, 3, PI], [1.4, 1, 3, PI], [4, 1, 3.5, PI]], lines: ['Whale ka dil gaadi jitna bada hota hai!', 'Ab chalte hain metre se micrometre tak.', 'Bacteria? Aankh se dikhega hi nahi!'] });
      for (const [n, x, z, c, h] of [['Mini', -2.4, 2.4, '#ff8fc0', 'bun'], ['Tinku', -1.3, 2.7, '#3d5bff', 'cap'], ['Sonu', 4.4, 0.4, '#19a974', 'short']]) S.person(n, x, z, PI, { top: c, bottom: '#e5313f', hairStyle: h, capColor: '#ffd84d', scale: 0.62, pose: n === 'Tinku' ? POSE.dance : POSE.reach, lines: ['Itni badi whale!', 'Main cheenti se bada hoon!', 'Yeh germ hai? Eww!'] });
      S.person('Verma Sir', 1.9, 2.6, PI, { top: '#7a8aa0', bottom: '#33404f', glasses: true, hairStyle: 'bald', hairColor: '#c9c9c9', pose: POSE.clip, lines: ['Notes likho bachcho.', 'Power of ten yaad rakhna.'] });
      S.tick.push((t) => { whale.position.y = 3.05 + sin(t * 0.8) * 0.14; whale.rotation.set(0, sin(t * 0.3) * 0.1, sin(t * 0.8) * 0.04); spin.forEach((m, i) => { m.rotation.y = t * 0.7 + i; m.position.y += (1.2 + sin(t * 1.4 + i) * 0.06 - (i === 1 ? 0.4 : 0) - m.position.y) * 0.1; }); });
      till(S, p, 5.2, 2.6); k.box('#ffd84d', 5.2, 0, 3.4, 1.4, 1, 0.5); k.box('#fff', 5.2, 1, 3.4, 1.1, 0.06, 0.36, { lit: true }); S.block(5.2, 3.4, 1.5, 0.6);
    }
  };
  const KEYS = ['mauli', 'pizza', 'shunyethra', 'roven', 'monks', 'designer', 'hidden', 'scale'];
  const HINT = { mauli: 'maulimobile', pizza: 'pizza', shunyethra: 'shunyethra', roven: 'roven', monks: 'monks', designer: 'designer', hidden: 'hidden', scale: 'scale' };
  const shopOf = (p) => KEYS.find((q) => p.name.toLowerCase().replace(/\s/g, '').includes(HINT[q])) || KEYS[live.findIndex((l) => l.name === p.name)];

  /* ------------------------------------------------------------------------
     THE CAFE
     ------------------------------------------------------------------------ */
  function cafe(S) {
    const { k } = S; shell(S, { w: 17, d: 13, wall: '#e8d9bd', trim: '#5d3a26', floor: '#a4703f', name: 'Jheel Cafe', windows: false });
    /* back wall is a view over the water */
    k.box('#7a5040', 0, 0.9, -6.3, 11.4, 2.15, 0.1); k.box('#a8dbe8', 0, 1, -6.24, 11.1, 1.95, 0.06, { line: false }); k.box('#3fa9b5', 0, 1, -6.2, 11.1, 0.75, 0.05, { line: false });
    for (let i = 0; i < 9; i++) k.put(CONE(5), ['#6fa35a', '#5f9660', '#7fae62'][i % 3], -5 + i * 1.25, 1.95, -6.19, 1.05, 0.6 + (i * 5 % 4) * 0.16, 0.02, { line: false });
    k.ball('#ffd84d', 3.4, 2.55, -6.19, 0.24, { line: false, wz: 0.1 }); for (let i = 0; i < 10; i++) k.box('#dff3f2', -5 + i * 1.1, 1.15 + (i % 4) * 0.13, -6.16, 0.55, 0.04, 0.02, { line: false }); for (const x of [-2.8, 0, 2.8]) k.box('#5d3a26', x, 0.95, -6.14, 0.12, 2.05, 0.08);
    /* moss walls with flowers */
    for (const s of [-1, 1]) { k.box('#4c8a45', s * 8.25, 0.5, -1.5, 0.2, 2.3, 7.4); for (let i = 0; i < 44; i++) k.ball(['#5da85c', '#6fae4d', '#4c9a4f', '#8ac46a', '#ff8fc0', '#ffd84d'][i % 11 === 0 ? 4 : i % 13 === 0 ? 5 : i % 4], s * 8.1, 0.7 + (i * 37 % 100) / 50, -5 + (i * 61 % 100) / 14, 0.18 + (i % 4) * 0.05, { line: i % 5 === 0 }); }
    /* a tree in the middle, with a round bench */
    k.tube('#8a6a4a', 0, 0, -0.4, 1.15, 0.5, { seg: 14 }); k.tube('#6b4a2f', 0, 0.45, -0.4, 0.95, 0.08, { seg: 14, line: false }); k.tube('#7a5040', 0, 0.5, -0.4, 0.3, 2.9, { seg: 8, top: 0.7 }); k.box('#7a5040', 0.5, 2.5, -0.4, 0.16, 1.2, 0.16, { rz: -0.8 }); k.box('#7a5040', -0.5, 2.6, -0.3, 0.16, 1.1, 0.16, { rz: 0.8 }); S.post(0, -0.4, 1.2);
    const crown = S.add((q) => { for (const [x, y, z, r, c] of [[0, 0.5, 0, 1.25, '#6fae4d'], [1.2, 0.1, 0.2, 0.85, '#5da85c'], [-1.2, 0.2, 0.1, 0.9, '#8ac46a'], [0.2, 0.1, -1, 0.85, '#4c9a4f']]) q.ball(c, x, y, z, r); for (let i = 0; i < 9; i++) q.ball('#ff8fc0', sin(i * 2.4) * 1.5, 0.3 + cos(i * 1.9) * 0.6, cos(i * 2.4) * 1, 0.11, { line: false }); }, 0, 3.9, -0.4);
    /* a stream with fish and stepping stones */
    k.box('#c9b896', 5.7, 0.005, 1.9, 2.3, 0.05, 7); k.box('#4fbccb', 5.7, 0.03, 1.9, 1.8, 0.05, 6.6, { line: false }); for (let i = 0; i < 16; i++) k.ball(['#b9b2a8', '#a39a90', '#cfc8bd'][i % 3], 5.7 + (i % 2 ? 1.05 : -1.05), 0.08, -1.3 + i * 0.44, 0.2 + (i % 3) * 0.05, { wy: 0.6 }); for (const [x, z] of [[5.3, 0], [6.2, 3.4], [5.4, 4.4]]) { k.tube('#5da85c', x, 0.08, z, 0.24, 0.02, { seg: 9, line: false }); k.ball('#ff8fc0', x, 0.14, z, 0.08, { line: false }); } S.block(5.7, 2, 2.4, 6.8, 0.2);
    const fish = [0, 1, 2, 3].map((i) => S.add((q) => { q.ball(i % 2 ? '#fffaf0' : '#f2672a', 0, 0, 0, 0.1, { wz: 2, wy: 0.6, line: false }); q.box(i % 2 ? '#f2672a' : '#fffaf0', 0, -0.02, -0.22, 0.14, 0.04, 0.12, { line: false }); }, 5.7, 0.1, 2));
    /* the bar */
    counter(S, -4.6, -4.2, 5.2, '#2f5d46', '#d9b483'); S.sign('Coffee, chai, hariyali', -4.6, 0.55, -3.73, 0, 3.6, 0.5, '#2f5d46', '#ffe9b8');
    k.box('#c4ccd2', -5.9, 1.07, -4.3, 1, 0.65, 0.6); k.box('#1a1818', -5.9, 1.2, -3.98, 0.8, 0.12, 0.06, { line: false }); for (const s of [-0.2, 0.2]) k.tube('#fffaf0', -5.9 + s, 1.07, -3.92, 0.08, 0.14, { seg: 7, line: false });
    k.box('#dff1f7', -3.3, 1.07, -4.2, 1.5, 0.5, 0.55); for (let i = 0; i < 4; i++) k.tube(['#8a5a3c', '#ff8fc0', '#ffd84d', '#5d3a26'][i], -3.85 + i * 0.36, 1.57, -4.2, 0.14, 0.16, { seg: 9 });
    /* tables, people */
    const T1 = [[-5.7, 0.2], [-3, 2.6], [2.6, 2.7], [2.8, -3.4]];
    T1.forEach(([x, z], i) => { round(S, x, z); k.tube('#c9774d', x, 1, z, 0.09, 0.14, { seg: 7, line: false }); k.ball('#6fae4d', x, 1.22, z, 0.14, { line: false }); for (const s of [-1, 1]) { chair(S, x + s * 1.02, z, s > 0 ? -PI / 2 : PI / 2); k.tube('#fffaf0', x + s * 0.4, 1, z + 0.16, 0.09, 0.14, { seg: 8, line: false }); } if (i % 2 === 0) { k.box('#c4ccd2', x - 0.36, 1, z - 0.12, 0.34, 0.03, 0.44, { line: false }); k.box('#c4ccd2', x - 0.18, 1.02, z - 0.12, 0.03, 0.32, 0.44, { rz: -0.25 }); } });
    const chat = ['Yahan baith ke code apne aap likhta hai.', 'Paani ki awaaz suno...', 'Ek aur cold coffee!', 'Yeh jagah sukoon hai.', 'Wifi bhi tez hai!', 'Barish mein aur accha lagta hai.'];
    const sit = (n, i, s, cfg) => S.person(n, T1[i][0] + s, T1[i][1], s > 0 ? -PI / 2 : PI / 2, { sitting: true, lines: chat, bottom: '#33404f', ...cfg });
    sit('Ananya', 0, -1, { top: '#f2c230', hairStyle: 'long', glasses: true, pose: POSE.type }); sit('Kartik', 1, -1, { top: '#24617a', pose: POSE.sip, prop: 'cup' }); sit('Riya', 1, 1, { top: '#ff8fc0', hairStyle: 'bun', pose: POSE.sip, prop: 'cup' }); sit('Dhruv', 2, -1, { top: '#5a3d94', pose: POSE.type }); sit('Mira', 3, 1, { top: '#19a974', hairStyle: 'long', actPose: 'read', prop: 'book' }); sit('Joshi Ji', 3, -1, { top: '#8a7a5f', hairStyle: 'bald', hairColor: '#c9c9c9', beard: true, beardColor: '#e8e8e8', pose: POSE.sip, prop: 'cup' });
    S.person('Bela, barista', -5.6, -5.2, 0, { top: '#fff4e2', bottom: '#2f5d46', wear: 'apron', hairStyle: 'bun', pose: POSE.work, lines: ['Latte art mein patta banaun?', 'Aapki filter coffee ready!', 'Honey lavender try karo.'] });
    const wt = S.person('Tenzin', -3, -3, 0, { top: '#2f5d46', bottom: '#33404f', loop: [[-3, -3, 2.5, PI], [-3.4, 0.2, 0.1], [-4.1, 0.4, 2, -PI / 2], [-3.2, 1.2, 1.6, 0], [0.2, 2, 0.1], [0.9, 2.5, 2, PI / 2], [-2, 1.2, 0.1], [-2.4, -2.2, 0.1]], lines: ['Do cappuccino, table teen!', 'Ghar jaisa hi samjho.'] }); wt.carry = true; const tr = model((q) => { q.tube('#8a5a3c', 0, 0, 0, 0.34, 0.04, { seg: 12 }); for (const s of [-1, 1]) q.tube('#fffaf0', s * 0.13, 0.04, 0, 0.08, 0.14, { seg: 7, line: false }); }); tr.position.set(0, 0.42, 0.5); wt.parts.body.add(tr);
    /* a corner for music */
    k.tube('#8a5a3c', -6.6, 0, 4.3, 1.3, 0.16, { seg: 14 }); k.tube('#5d3a26', -6.7, 0.16, 4.2, 0.3, 0.52, { seg: 9 }); S.post(-6.6, 4.3, 1.25);
    const gt = S.person('Kabeer, guitar', -6.7, 4.25, 0.7, { top: '#24617a', bottom: '#33404f', hairStyle: 'short', beard: true, sitting: true, seatOff: 0.06, pose: POSE.guitar, lines: ['La la laa...', 'Agla gaana aapki farmaish pe.', 'Yeh dhun jheel ke naam.'] }); const gm = model((q) => { q.ball('#c9774d', 0, 0, 0, 0.24, { wz: 0.4 }); q.ball('#c9774d', 0.24, 0.05, 0, 0.18, { wz: 0.5 }); q.ball('#33202f', 0.05, 0.01, 0.1, 0.07, { wz: 0.3, line: false }); q.box('#5d3a26', 0.62, 0.1, 0.02, 0.75, 0.07, 0.05, { rz: 0.2 }); }); gm.position.set(-0.05, 0.12, 0.38); gt.parts.body.add(gm);
    /* reading nook, plants, hanging lights */
    k.box('#d8b48c', 6.4, 0, -4.9, 2.6, 0.45, 1.6); k.box('#ff9d6b', 5.9, 0.45, -5, 0.8, 0.26, 0.8); k.box('#7fd8c0', 6.9, 0.45, -4.9, 0.8, 0.22, 0.8, { ry: 0.3 }); S.block(6.4, -4.9, 2.7, 1.7, 0.5); k.box('#8a5a3c', 4.7, 0, -5.8, 0.9, 2.1, 0.5); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) k.box(['#e5313f', '#ffd84d', '#3d5bff', '#19a974', '#ff8fc0'][(i + r) % 5], 4.38 + i * 0.16, 0.25 + r * 0.62, -5.53, 0.12, 0.44, 0.08, { line: false }); S.block(4.7, -5.8, 1, 0.6);
    for (const [x, z, s] of [[-7.7, 1.6, 1.2], [-1.5, 5.6, 1.1], [7.7, 5.6, 1.3], [1.6, 5.7, 1], [0.6, -5.6, 1.1], [-7.7, -5.7, 1]]) plant(S, x, z, s, pickOf(['#c9774d', '#fff4e2', '#2f5d46']));
    const bulbs = []; for (const [ax, az, bx, bz] of [[-8, -5.5, 0, -0.4], [8, -5.5, 0, -0.4], [-8, 5.8, 0, -0.4], [8, 5.8, 0, -0.4]]) for (let i = 0; i <= 11; i++) { const u = i / 11, y = 3.15 - sin(u * PI) * 0.45; k.ball('#fff', ax + (bx - ax) * u, y, az + (bz - az) * u, 0.065, { lit: true }); }
    for (const [x, z] of [[-7.4, -2.6], [3.2, -5.6], [7.4, 0.6]]) { k.box('#5d3a26', x, 2.35, z, 0.02, 1.2, 0.02, { line: false }); k.tube('#c9774d', x, 2.1, z, 0.2, 0.26, { seg: 8, top: 1.2 }); for (let i = 0; i < 6; i++) k.box(i % 2 ? '#6fae4d' : '#4c9a4f', x + sin(i) * 0.22, 1.7 - (i % 3) * 0.14, z + cos(i) * 0.22, 0.08, 0.6 + (i % 3) * 0.12, 0.05, { line: false }); }
    const cat = S.add((q) => { q.ball('#f2a65a', 0, 0.16, 0, 0.25, { wz: 1.4, wy: 0.75 }); q.ball('#f2a65a', 0.05, 0.22, 0.32, 0.15); for (const s of [-1, 1]) q.cone('#f2a65a', 0.05 + s * 0.08, 0.32, 0.32, 0.05, 0.1, { seg: 4 }); q.ball('#fffaf0', -0.15, 0.1, -0.3, 0.09, { wx: 2, line: false }); }, 6.9, 0.67, -4.9);
    S.doing(6.2, -3.6, 1.4, 'Pet', 'the sleeping cat', () => { chirp([520, 460, 500], 0.14, 'triangle', 0.05); ui.toast('Purrr.', 'Do not wake the manager.'); });
    const fly = [0, 1, 2, 3, 4].map((i) => { const w = [-1, 1].map((s) => new T.Mesh(new T.PlaneGeometry(0.17, 0.2).translate(s * 0.09, 0, 0).rotateX(-PI / 2), plain(['#ff8fc0', '#ffd84d', '#7fd8e8'][i % 3], { side: T.DoubleSide }))); const m = new T.Group(); m.add(...w); m.w = w; group(S).add(m); return m; });
    const petal = Array.from({ length: 12 }, (_, i) => S.mesh(new T.PlaneGeometry(0.12, 0.08), i % 3 ? '#8ac46a' : '#ff8fc0', 0, 0, 0, { side: T.DoubleSide }));
    const steam = [0, 1, 2].map(() => S.mesh(new T.IcosahedronGeometry(0.1, 0), '#ffffff', -5.9, 2, -4.2, { transparent: true, opacity: 0.5 }));
    const tune = [392, 440, 494, 587, 494, 440, 392, 330]; let note = 0, nT = 1;
    S.tick.push((t, dt) => {
      crown.rotation.z = sin(t * 0.7) * 0.02; cat.scale.y = 1 + sin(t * 1.6) * 0.05;
      fish.forEach((f, i) => { const a = t * (0.35 + i * 0.06) + i * 1.7; f.position.set(5.7 + cos(a) * 0.6, 0.1, 1.9 + sin(a) * 2.7); f.rotation.y = Math.atan2(-sin(a) * 0.6, cos(a) * 2.7); });
      fly.forEach((m, i) => { const a = t * 0.4 + i * 2; m.position.set(sin(a) * (3 + i), 1.9 + sin(t * 1.3 + i) * 0.5, cos(a * 1.3) * 3.6); m.rotation.y = a; const f = sin(t * 14 + i) * 0.9; m.w[0].rotation.z = f; m.w[1].rotation.z = -f; });
      petal.forEach((m, i) => { const q = (t * 0.13 + i / 12) % 1; m.position.set(sin(i * 2.4) * 1.9 + sin(t + i) * 0.3, 3.7 * (1 - q) + 0.04, -0.4 + cos(i * 2.4) * 1.9); m.rotation.set(t * 1.3 + i, t + i, 0); });
      steam.forEach((m, i) => { const q = (t * 0.5 + i / 3) % 1; m.position.y = 1.8 + q * 0.9; m.scale.setScalar(0.6 + q); m.material.opacity = (1 - q) * 0.55; });
      if ((nT -= dt) < 0) { nT = 0.42; if (note % 16 < 12) chirp([tune[note % 8]], 0.3, 'triangle', 0.012); note++; }
    });
    void bulbs;
    S.place(-4.6, -2.9, 1.7, 'Order', 'something warm', Object.assign(() => { chirp([660, 784, 988], 0.09, 'triangle'); ui.toast(pickOf(['Filter coffee', 'Pahadi chai', 'Honey lavender latte', 'Cold coffee']), 'On the house. Take any seat by the water.'); }, { isAct: true }));
  }
  /* ------------------------------------------------------------------------
     AYUSH COLLEGE: two classrooms around a library, principal and canteen in the lobby
     ------------------------------------------------------------------------ */
  function college(S) {
    const { k } = S;
    shell(S, { w: 22, d: 16, wall: '#ffe9c4', trim: '#a4552c', floor: '#c9a876', name: 'Ayush College' });
    const part = (x, z, w, d) => { k.box('#e8d3ae', x, 0, z, w, 3, d); S.block(x, z, w, d, 3); };
    /* separate rooms off a middle corridor: library at the far end, classrooms either side, principal and canteen by the lobby */
    part(-4.5, -5.5, 0.25, 5); part(4.5, -5.5, 0.25, 5); // library sides
    part(-3.15, -3, 2.7, 0.25); part(3.15, -3, 2.7, 0.25); // library front, corridor opening in the middle
    part(-1.8, -2.6, 0.25, 0.8); part(-1.8, -0.6, 0.25, 1.2); part(-1.8, 0.9, 0.25, 1.8); // corridor west wall: class A door -2.2..-1.2, principal door 1.8..3
    part(1.8, -2.6, 0.25, 0.8); part(1.8, -0.6, 0.25, 1.2); part(1.8, 0.9, 0.25, 1.8); // corridor east wall: class B door, canteen door
    part(-6.4, -2, 9.2, 0.25); part(6.4, -2, 9.2, 0.25); // classroom / office dividers
    part(-6.4, 3, 9.2, 0.25); part(6.4, 3, 9.2, 0.25); // principal & canteen south walls, lobby beyond
    const board = (x, bc, lc, label, bg) => {
      k.box(bc, x, 1.15, -7.82, 4.6, 1.7, 0.12);
      for (let i = 0; i < 3; i++) k.box(lc, x - 0.4 + (i % 2) * 0.5, 1.55 + i * 0.45, -7.74, 3.4 - i * 0.7, 0.05, 0.03, { line: false });
      S.sign(label, x, 3.02, -7.8, 0, 3.8, 0.5, bg, '#fff');
    };
    const std = (name, x, z, top, h) => S.person(name, x, z, PI, { top, bottom: '#33404f', hairStyle: h, sitting: true, pose: pickOf([POSE.type, POSE.type, POSE.clip]), lines: ['Notes likh raha hoon!', 'Yeh wala sum phir se samjhao?', 'Homework kal tak hai na?', 'Exam mein yahi aayega!'] });
    /* classroom A, west */
    board(-7.2, '#2f4f3e', '#fffaf0', 'CLASS 10-A · SCIENCE', '#2f4f3e');
    table(S, -7.2, -6.9, 2.2, 0.85, 0.9, '#8a5a3c');
    S.person('Mrs. Kapoor, Science', -7.2, -6.1, 0, { top: '#7b52c7', skirt: '#33404f', dress: true, hairStyle: 'bun', pose: POSE.clip, lines: ['Paani ka formula sabko yaad?', 'Experiment dhyan se dekho.', 'Kal test hai: fractions!'] });
    for (const [x, z] of [[-9.3, -6], [-6.6, -6], [-9.3, -4.6], [-6.6, -4.6], [-9.3, -3.2], [-6.6, -3.2]]) { table(S, x, z, 1.7, 0.85, 0.85); chair(S, x, z + 0.85, PI); k.box(pickOf(['#e5313f', '#24617a', '#f2c230']), x - 0.3, 0.87, z, 0.42, 0.05, 0.3, { line: false }); }
    std('Priya S', -9.3, -5.15, '#ff8fc0', 'long'); std('Rohan', -6.6, -5.15, '#3d5bff', 'short'); std('Sneha K', -9.3, -3.75, '#19a974', 'bun'); std('Kabir S', -6.6, -3.75, '#f2672a', 'cap'); std('Tina S', -9.3, -2.35, '#e5313f', 'long'); std('Arjun S', -6.6, -2.35, '#24617a', 'short');
    /* classroom B, east */
    board(7.2, '#e8eef2', '#33404f', 'CLASS 12-C · MATHS', '#24617a');
    table(S, 7.2, -6.9, 2.2, 0.85, 0.9, '#8a5a3c');
    S.person('Mr. Verma, Maths', 7.2, -6.1, 0, { top: '#24617a', bottom: '#33404f', pose: POSE.clip, lines: ['x ki value nikaalo, jaldi!', 'Formula board pe likha hai.', 'Integration kal test mein hai.'] });
    for (const [x, z] of [[6.6, -6], [9.3, -6], [6.6, -4.6], [9.3, -4.6], [6.6, -3.2], [9.3, -3.2]]) { table(S, x, z, 1.7, 0.85, 0.85); chair(S, x, z + 0.85, PI); k.box(pickOf(['#24617a', '#19a974', '#7b52c7']), x + 0.3, 0.87, z, 0.42, 0.05, 0.3, { line: false }); }
    std('Ananya', 6.6, -5.15, '#f2c230', 'long'); std('Dev M', 9.3, -5.15, '#19a974', 'short'); std('Isha', 6.6, -3.75, '#e5313f', 'bun'); std('Yuvraj', 9.3, -3.75, '#3d5bff', 'cap'); std('Meera C', 6.6, -2.35, '#ff8fc0', 'long'); std('Rahul C', 9.3, -2.35, '#f2672a', 'short');
    /* library, far end of the corridor */
    for (const x of [-2.8, 0, 2.8]) {
      k.box('#8a5a3c', x, 0, -7.55, 1.7, 2.2, 0.45); S.block(x, -7.55, 1.8, 0.6, 2);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) k.box(['#e5313f', '#ffd84d', '#24617a', '#19a974', '#7b52c7', '#f2672a'][(i + r * 2) % 6], x - 0.65 + i * 0.26, 0.35 + r * 0.62, -7.27, 0.2, 0.42, 0.3, { line: false });
    }
    S.sign('LIBRARY', 0, 2.62, -7.8, 0, 3, 0.55, '#a4552c', '#fff');
    round(S, -1.6, -4.8, 0.85); round(S, 1.6, -4.8, 0.85);
    chair(S, -2.45, -4.8, PI / 2); chair(S, -0.75, -4.8, -PI / 2); chair(S, 1.6, -3.95, 0);
    S.person('Tara, library', -2.45, -4.8, PI / 2, { top: '#24617a', hairStyle: 'long', sitting: true, actPose: 'read', prop: 'book', lines: ['Shhh... library hai.', 'Yeh novel bahut acchi hai.', 'Do kitaabein aur le loon?'] });
    S.person('Om library mein', -0.75, -4.8, -PI / 2, { top: '#5a3d94', sitting: true, actPose: 'read', prop: 'book', lines: ['Exam notes mil gayi!', 'Yahan padhai focus hoti hai.'] });
    S.person('Naina library', 1.6, -3.95, 0, { top: '#e8543f', hairStyle: 'bun', sitting: true, actPose: 'read', prop: 'book', lines: ['Atlas mein duniya dekho!', 'Yeh wali kahani best hai.'] });
    S.person('Ms. Librarian', 0, -5.9, 0, { top: '#8a5a3c', hairStyle: 'bun', pose: POSE.clip, loop: [[-2.5, -5.6, 2, PI], [0, -4.6, 1.5, 0], [2.5, -5.6, 2, PI]], lines: ['Kitaab time pe wapas karo.', 'Nayi science wali aa gayi hai.', 'Shanti rakho bachcho.'] });
    /* corridor lockers */
    for (const s of [-1, 1]) {
      k.box('#7a8aa0', s * 1.35, 0, 0.4, 0.5, 1.85, 2.6); S.block(s * 1.35, 0.4, 0.6, 2.8, 1.85);
      for (let i = 0; i < 4; i++) k.box(['#e5313f', '#24617a', '#f2c230', '#19a974'][i], s * 1.08, 0.25, -0.55 + i * 0.63, 0.05, 1.35, 0.52, { line: false });
    }
    /* principal room, west */
    table(S, -7.8, 0.5, 2.6, 1.1, 1, '#7a4a34'); chair(S, -8.9, 0.5, PI / 2, '#5d3a26');
    chair(S, -6.2, 0.1, -PI / 2, '#5d3a26'); chair(S, -6.2, 1.2, -PI / 2, '#5d3a26');
    S.person('Principal Sir', -8.9, 0.5, PI / 2, { top: '#33404f', bottom: '#1a1818', glasses: true, sitting: true, pose: POSE.work, lines: ['Discipline sabse pehle.', 'Results is saal best aaye hain!', 'Assembly kal 8 baje hai.'] });
    S.sign('PRINCIPAL', -7, 1.95, -1.85, 0, 2.4, 0.5, '#7a4a34', '#ffd84d');
    k.box('#8a5a3c', -10.65, 0, 0.5, 0.45, 1.9, 2.4); S.block(-10.65, 0.5, 0.6, 2.6, 1.9);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) k.box(['#e5313f', '#ffd84d', '#24617a', '#19a974'][(i + r) % 4], -10.38, 0.3 + r * 0.58, -0.5 + i * 0.38, 0.12, 0.42, 0.3, { line: false });
    /* canteen room, east */
    k.box('#e8543f', 10.35, 0, 0.5, 0.95, 1.05, 4.2); k.box('#fff4e2', 10.35, 1.05, 0.5, 1.1, 0.09, 4.4); S.block(10.35, 0.5, 1.1, 4.4, 1.1);
    S.sign('CANTEEN', 9.85, 0.62, 0.5, -PI / 2, 2.6, 0.5, '#e8543f', '#fff');
    for (let i = 0; i < 3; i++) k.tube('#fffaf0', 10.2, 1.14, -0.6 + i * 0.8, 0.07, 0.16, { seg: 7, line: false });
    S.person('Bablu, canteen', 9.5, 0.5, PI / 2, { top: '#fff4e2', wear: 'apron', pose: POSE.work, lines: ['Garam samosa ready hai!', 'Chai ek cutting, ek full?', 'Maggi 5 minute mein!'] });
    round(S, 7.6, -1.2, 0.8); round(S, 8.4, 1.6, 0.8);
    chair(S, 6.85, -1.2, PI / 2); chair(S, 8.4, 2.35, 0); chair(S, 9.15, 1.6, -PI / 2);
    S.person('Golu, canteen', 6.85, -1.2, PI / 2, { top: '#3d5bff', hairStyle: 'cap', capColor: '#e5313f', sitting: true, pose: POSE.eat, prop: 'cup', lines: ['Samosa khatam hone wala hai!', 'Break khatam hone se pehle chai!'] });
    S.person('Simran, canteen', 8.4, 2.35, 0, { top: '#ff8fc0', hairStyle: 'long', sitting: true, pose: POSE.sip, prop: 'cup', lines: ['Cold drink thandi hai aaj.', 'Maggi share karte hain?'] });
    S.person('Harsh canteen', 9.15, 1.6, -PI / 2, { top: '#19a974', sitting: true, pose: POSE.eat, prop: 'cup', lines: ['Aaj ka menu best hai!', 'Ek aur samosa please.'] });
    /* lobby: reception, notice board, waiting bench */
    counter(S, -3.2, 7.4, 3.4, '#a4552c'); S.sign('RECEPTION', -3.2, 0.55, 7.88, 0, 2.4, 0.5, '#a4552c', '#fff');
    chair(S, -3.2, 6.55, 0, '#7a4a34');
    S.person('Ritu, reception', -3.2, 6.55, 0, { top: '#f2c230', bottom: '#33404f', hairStyle: 'bun', sitting: true, pose: POSE.type, lines: ['Goodmorning! Class kahan hai?', 'Principal sir andar hain.', 'ID card dikhaiye please.'] });
    k.box('#c9a061', -10.82, 0.9, 5.5, 0.12, 1.6, 2.6); S.sign('NOTICE BOARD', -10.74, 2.05, 5.5, PI / 2, 2.4, 0.45, '#7a4a34', '#fff');
    for (let i = 0; i < 5; i++) k.box('#fffaf0', -10.74, 1.05 + (i % 2) * 0.5, 4.65 + floor(i / 2) * 0.6, 0.04, 0.42, 0.5, { line: false });
    k.box('#7b52c7', 10.5, 0.25, 6.8, 0.9, 0.5, 2.6); k.box('#7b52c7', 10.9, 0.55, 6.8, 0.3, 0.9, 2.6);
    plant(S, -10.3, 7.3, 1.1); plant(S, 10.3, 7.3, 1.1);
  }

  function classrooms(S) {
    const { k } = S;
    shell(S, { w: 16, d: 12, wall: '#d5e6c4', trim: '#4f6d8f', floor: '#b98a5e', name: 'Classrooms' });
    const part = (x, z, w, d) => { k.box('#cfdcc0', x, 0, z, w, 3, d); S.block(x, z, w, d, 3); };
    /* a corridor along the front, two proper rooms behind it */
    part(-6, 2, 4, 0.25); part(-1.25, 2, 2.5, 0.25); part(1.25, 2, 2.5, 0.25); part(6, 2, 4, 0.25); // door gaps at x -4..-2.5 and 2.5..4
    part(0, -2, 0.25, 8); // science | computers divider
    const std = (name, x, z, top, h) => S.person(name, x, z, PI, { top, bottom: '#33404f', hairStyle: h, sitting: true, pose: POSE.type, lines: ['Notes likh raha hoon!', 'Yeh wala dobara batayein?', 'Homework kal tak hai na?'] });
    /* science class, west room */
    k.box('#2f4f3e', -4, 1.15, -5.82, 4.6, 1.7, 0.12);
    for (let i = 0; i < 3; i++) k.box('#fffaf0', -4.4 + (i % 2) * 0.5, 1.55 + i * 0.45, -5.74, 3.4 - i * 0.7, 0.05, 0.03, { line: false });
    S.sign('CLASS 11-B · SCIENCE', -4, 3.02, -5.8, 0, 3.8, 0.5, '#2f4f3e', '#fff');
    S.person('Dr. Rao, Chemistry', -4, -4.9, 0, { top: '#fffaf0', wear: 'shirt', glasses: true, pose: POSE.clip, lines: ['H2SO4 ka matlab sabko pata hai?', 'Experiment dhyan se dekho.', 'Safety glasses pehno pehle!'] });
    table(S, -4, -3.4, 3.2, 1.1, 1, '#9fb3c8');
    for (let i = 0; i < 5; i++) { k.tube(['#3fa9c9', '#19a974', '#e5313f', '#ffd84d', '#7b52c7'][i], -4.9 + i * 0.45, 1.0, -3.4, 0.09, 0.32, { seg: 8 }); k.ball(['#3fa9c9', '#19a974', '#e5313f', '#ffd84d', '#7b52c7'][i], -4.9 + i * 0.45, 1.36, -3.4, 0.09, { line: false }); }
    for (const [x, z] of [[-6, -1.6], [-2, -1.6], [-6, -0.1], [-2, -0.1]]) { table(S, x, z, 1.7, 0.85, 0.85); chair(S, x, z + 0.9, PI); k.box(pickOf(['#e5313f', '#24617a', '#f2c230']), x - 0.3, 0.87, z, 0.42, 0.05, 0.3, { line: false }); }
    std('Tina', -6, -0.7, '#ff8fc0', 'long'); std('Rahul V', -2, -0.7, '#24617a', 'short'); std('Zoya', -6, 0.8, '#19a974', 'bun'); std('Kunal', -2, 0.8, '#f2672a', 'cap');
    /* computer lab, east room */
    k.box('#e8eef2', 4, 1.15, -5.82, 4.6, 1.7, 0.12);
    for (let i = 0; i < 3; i++) k.box('#33404f', 3.6 + (i % 2) * 0.5, 1.55 + i * 0.45, -5.74, 3.4 - i * 0.7, 0.05, 0.03, { line: false });
    S.sign('COMPUTER LAB', 4, 3.02, -5.8, 0, 3.8, 0.5, '#24617a', '#fff');
    for (const [x, z] of [[2.2, -3.4], [5.8, -3.4], [2.2, -1.4], [5.8, -1.4]]) {
      table(S, x, z, 2.2, 0.95, 1, '#dfe6ee');
      screen(k, x, 1.42, z - 0.28, 0, 1.1, 0.62);
      k.box('#bfe9ff', x, 1.3, z - 0.2, 0.98, 0.5, 0.03, { lit: true, line: false });
      chair(S, x, z + 0.95, PI, '#24324e');
    }
    S.person('Ms. Khan, Computers', 4, -4.9, 0, { top: '#24617a', hairStyle: 'long', pose: POSE.clip, loop: [[2.2, -2.3, 2, PI], [5.8, -2.3, 2, PI], [4, -4.6, 1.5, 0]], lines: ['Code save karna bhoolna mat!', 'Yeh wala program kal chala tha.', 'Internet band hai, offline kaam karo.'] });
    std('Om C', 2.2, -2.45, '#3d5bff', 'short'); std('Riya C', 5.8, -2.45, '#e5313f', 'long'); std('Dev C', 2.2, -0.45, '#19a974', 'cap'); std('Tara C', 5.8, -0.45, '#7b52c7', 'bun');
    /* corridor: trophy shelf on the west wall, notice board east, lockers by the divider */
    k.box('#8a5a3c', -7.7, 0, 4.5, 0.45, 1.9, 2.6); S.block(-7.7, 4.5, 0.6, 2.8, 1.9);
    for (let i = 0; i < 3; i++) k.cup('#f7c843', -7.55, 1.9, 3.8 + i * 0.7, 0.32);
    S.sign('HALL OF FAME', -7.4, 2.5, 4.5, PI / 2, 2.4, 0.45, '#7a4a34', '#ffd84d');
    k.box('#c9a061', 7.82, 0.9, 4.5, 0.12, 1.6, 2.6); S.sign('NOTICE BOARD', 7.74, 2.05, 4.5, -PI / 2, 2.4, 0.45, '#4f6d8f', '#fff');
    for (let i = 0; i < 4; i++) k.box('#fffaf0', 7.74, 1.05 + (i % 2) * 0.5, 3.8 + floor(i / 2) * 0.7, 0.04, 0.42, 0.55, { line: false });
    k.box('#7a8aa0', 0, 0, 2.45, 2.6, 1.85, 0.45); S.block(0, 2.45, 2.8, 0.6, 1.85);
    for (let i = 0; i < 4; i++) k.box(['#e5313f', '#24617a', '#f2c230', '#19a974'][i], -0.95 + i * 0.63, 0.25, 2.2, 0.52, 1.35, 0.05, { line: false });
    plant(S, -7.4, 5.5, 1); plant(S, 7.4, 5.5, 1);
  }

  function office(S) {
    const { k } = S, U = 3.3;
    shell(S, { w: 18, d: 12, wall: '#dfe6ee', trim: '#24324e', floor: '#aeb9c6', name: 'AWWFISS Office', planks: false, windows: false, h: 3.4 });
    S.v.upper = { x1: S.v.cx - 9, x2: S.v.cx + 9, z1: S.v.cz - 6, z2: S.v.cz + 0.2, y: U };
    const part = (x, z, w, d, h = 3) => { k.box('#d5dde8', x, 0, z, w, h, d); S.block(x, z, w, d, h); };
    const partU = (x, z, w, d) => { k.box('#d5dde8', x, U, z, w, 2.8, d); S.block(x, z, w, d, 2.8); };
    /* first floor over the back half; the ground floor's back wall runs under its edge, stairs in the middle */
    k.box('#c9d2dc', 0, U - 0.25, -3, 18, 0.25, 6);
    k.box('#24324e', 0, U - 0.68, 0.06, 7.5, 0.55, 0.12);
    S.sign('AWWFISS · FIRST FLOOR', 0, U - 0.4, 0.14, 0, 7, 0.48, '#24324e', '#7ff0ff');
    for (const px of [-8.7, 8.7]) { k.box('#9fb3c8', px, 0, 0, 0.45, U - 0.25, 0.45); S.block(px, 0, 0.6, 0.6, U); }
    for (let i = 0; i < 8; i++) k.box('#9fb3c8', 0, 0, 3.2 - i * 0.42, 1.7, (i + 1) * (U / 8), 0.48); // stairs, centre
    k.box('#24324e', -4.95, U + 0.88, 0, 8.1, 0.09, 0.09); k.box('#24324e', 4.95, U + 0.88, 0, 8.1, 0.09, 0.09); // balcony rails, gap at the stairs
    for (let x = -8.6; x <= -1.2; x += 1.5) k.box('#9fb3c8', x, U, 0, 0.07, 0.9, 0.07, { line: false });
    for (let x = 1.2; x <= 8.6; x += 1.5) k.box('#9fb3c8', x, U, 0, 0.07, 0.9, 0.07, { line: false });
    part(-4.92, 0.2, 8.15, 0.25, 3.05); part(4.92, 0.2, 8.15, 0.25, 3.05); // ground-floor back wall under the slab (gap at the stairs)
    /* lobby + reception, centre-west */
    counter(S, -1.8, 5.0, 3.4, '#24324e'); S.sign('AWWFISS', -1.8, 0.55, 5.48, 0, 2.6, 0.55, '#24324e', '#7ff0ff');
    chair(S, -1.8, 4.15, 0, '#24324e');
    S.person('Reema, reception', -1.8, 4.15, 0, { top: '#f2672a', bottom: '#24324e', hairStyle: 'bun', sitting: true, pose: POSE.type, lines: ['Welcome to AWWFISS!', 'Meeting room east side hai.', 'Visitor pass bana deti hoon.'] });
    /* HR room, own room south-west with a door gap in its north wall */
    part(-7.1, 2.6, 3.8, 0.25); part(-4.1, 2.6, 0.2, 0.25); part(-4, 4.3, 0.25, 3.4);
    table(S, -6.8, 4.8, 2.4, 1, 1, '#8a5a3c'); chair(S, -6.8, 3.95, 0, '#24324e'); chair(S, -6.8, 5.55, PI, '#5d3a26'); chair(S, -7.6, 5.55, PI, '#5d3a26');
    S.person('HR Kavita', -6.8, 3.95, 0, { top: '#7b52c7', bottom: '#33404f', hairStyle: 'long', sitting: true, pose: POSE.type, lines: ['Leave application yahin milegi.', 'Interview kal 10 baje hai.', 'Policy manual padh lena please.'] });
    S.sign('HR ROOM', -6.9, 1.95, 2.78, 0, 2, 0.45, '#24324e', '#fff');
    k.box('#8a5a3c', -8.65, 0, 4.6, 0.45, 1.9, 2.2); S.block(-8.65, 4.6, 0.6, 2.4, 1.9);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) k.box(['#e5313f', '#ffd84d', '#24617a', '#19a974'][(i + r) % 4], -8.35, 0.35 + r * 0.58, 3.85 + i * 0.38, 0.12, 0.42, 0.28, { line: false });
    /* canteen room, centre-east: own room beside the stairs */
    part(1.5, 2.9, 0.25, 0.6); part(1.5, 5, 0.25, 2); part(2.2, 2.6, 1.4, 0.25); part(4.35, 2.6, 0.3, 0.25);
    k.box('#c98a55', 3.0, 0, 5.35, 2.9, 1.05, 0.95); k.box('#fff4e2', 3.0, 1.05, 5.35, 3.1, 0.09, 1.1); S.block(3.0, 5.35, 3.1, 1.1, 1.1);
    S.sign('CANTEEN', 3.0, 0.62, 4.84, PI, 2.2, 0.45, '#e8543f', '#fff');
    for (let i = 0; i < 3; i++) k.tube('#fffaf0', 2.3 + i * 0.7, 1.14, 5.35, 0.07, 0.16, { seg: 7, line: false });
    S.person('Bablu, canteen', 3.0, 5.75, PI, { top: '#fff4e2', wear: 'apron', pose: POSE.work, lines: ['Chai ready hai!', 'Poha aaj special hai.', 'Coffee machine kal saaf ki.'] });
    round(S, 2.5, 3.9, 0.75); chair(S, 1.85, 3.9, PI / 2); chair(S, 3.15, 3.9, -PI / 2);
    S.person('Dev E', 1.85, 3.9, PI / 2, { top: '#3d5bff', sitting: true, pose: POSE.eat, prop: 'cup', lines: ['Lunch break best hai.', 'Poha mast bana hai aaj.'] });
    S.person('Sara E', 3.15, 3.9, -PI / 2, { top: '#ff8fc0', hairStyle: 'long', sitting: true, pose: POSE.sip, prop: 'cup', lines: ['Yeh chai kamal hai.', 'Break aur lambi ho jaye.'] });
    /* meeting room, east: own room with a door in its west wall */
    part(4.5, 1.8, 0.25, 2); part(4.5, 5, 0.25, 2); part(6.75, 0.8, 4.5, 0.25);
    table(S, 6.7, 3.6, 3.4, 1.4, 1, '#8a5a3c');
    for (const [x, z, ry] of [[4.7, 3.6, PI / 2], [8.7, 3.6, -PI / 2], [5.9, 4.65, PI], [7.5, 4.65, PI], [5.9, 2.55, 0], [7.5, 2.55, 0]]) chair(S, x, z, ry, '#24324e');
    screen(k, 8.82, 1.9, 3.6, -PI / 2, 3.2, 1.8);
    k.at(8.82, 1.9, 3.6, -PI / 2, () => k.box('#bfe9ff', 0, -0.85, 0.06, 2.9, 1.55, 0.03, { lit: true, line: false }));
    S.sign('MEETING ROOM', 8.85, 3.15, 3.6, -PI / 2, 2.8, 0.5, '#24324e', '#fff');
    S.person('Boss Arjun', 4.7, 3.6, PI / 2, { top: '#22304a', bottom: '#1a1818', sitting: true, pose: POSE.type, lines: ['Q3 numbers dekho sab.', 'Deadline Friday hai, final.', 'Agla point: budget.'] });
    S.person('Neha PM', 5.9, 4.65, PI, { top: '#e5313f', hairStyle: 'long', sitting: true, pose: POSE.type, lines: ['Sprint kal khatam ho raha hai.', 'Client ko demo bhej diya.'] });
    S.person('Rohit QA', 7.5, 2.55, 0, { top: '#19a974', sitting: true, actPose: 'read', prop: 'book', lines: ['Bug list ready hai sir.', 'Do critical issues bache hain.'] });
    /* work hall, centre-north open floor */
    for (const [wx, wz, nm, tp, hh] of [[-3.6, 1.2, 'Dev, developer', '#3d5bff', 'short'], [-1.8, 1.2, 'Sara, designer', '#ff8fc0', 'long'], [-3.6, 2.2, 'Kunal, developer', '#19a974', 'short'], [-1.8, 2.2, 'Tina, designer', '#f2c230', 'bun']]) {
      table(S, wx, wz, 1.8, 0.9, 1, '#eef2f6');
      screen(k, wx, 1.42, wz - 0.28, 0, 1.0, 0.58);
      k.box('#bfe9ff', wx, 1.3, wz - 0.2, 0.9, 0.48, 0.03, { lit: true, line: false });
      chair(S, wx, wz + 0.85, PI, '#24324e');
      S.person(nm, wx, wz + 0.85, PI, { top: tp, bottom: '#33404f', hairStyle: hh, sitting: true, pose: POSE.type, lines: ['Commit ho gaya!', 'Production pe mat bhejna abhi.', 'Design final hai, dev baki hai.'] });
    }
    /* first floor: manager cabin (own room), workstations, server room (own room), lounge */
    partU(-7.1, -2, 3.8, 0.25); partU(-4.1, -2, 0.2, 0.25); partU(-4, -4, 0.25, 4);
    S.sign('MANAGER', -6.5, U + 1.5, -1.88, 0, 2.2, 0.45, '#24324e', '#ffd84d');
    k.box('#7a4a34', -6.5, U + 0.92, -4.4, 2.6, 0.09, 1.1);
    for (const sx of [-1, 1]) k.box('#5d3a26', -6.5 + sx * 1.15, U, -4.4, 0.09, 0.92, 0.9, { line: false });
    screen(k, -6.5, U + 1.42, -4.65, 0, 1.1, 0.62);
    k.box('#24324e', -6.5, U + 0.6, -3.55, 0.55, 0.1, 0.52); k.box('#24324e', -6.5, U + 0.7, -3.3, 0.55, 0.65, 0.07);
    S.person('Manager Sir', -6.5, -3.55, PI, { top: '#22304a', bottom: '#1a1818', glasses: true, sitting: true, pose: POSE.work, lines: ['Report kal subah chahiye.', 'Bahut accha kaam ho raha hai team.', 'Meeting 3 baje hai.'] });
    partU(5.5, -4.5, 0.25, 3); partU(5.75, -3, 0.5, 0.25); partU(8, -3, 2, 0.25);
    k.box('#1a1818', 8.45, U, -4.6, 0.85, 2.2, 2.6);
    for (let r = 0; r < 5; r++) for (let j = 0; j < 3; j++) k.box(r % 2 ? '#19c98a' : '#ffd84d', 8.0, U + 0.35 + r * 0.38, -5.5 + j * 0.85, 0.05, 0.12, 0.3, { lit: true, line: false });
    S.sign('SERVER ROOM', 8.0, U + 2.45, -4.6, -PI / 2, 2.4, 0.45, '#1a1818', '#9be08a');
    S.person('Engineer Vikram', 7.3, -4.6, PI / 2, { top: '#33404f', glasses: true, pose: POSE.clip, lines: ['Server thanda hai, sab chal raha hai.', 'Backup kal raat complete hua.', 'Yeh light blink kare to mujhe bulao.'] });
    for (const wx of [-0.5, 2.6]) {
      k.box('#eef2f6', wx, U + 0.92, -4.6, 2.2, 0.09, 0.9);
      for (const sx of [-1, 1]) k.box('#9fb3c8', wx + sx * 1.0, U, -4.6, 0.08, 0.92, 0.8, { line: false });
      screen(k, wx, U + 1.42, -4.85, 0, 1.05, 0.6);
      k.box('#bfe9ff', wx, U + 1.3, -4.78, 0.95, 0.5, 0.03, { lit: true, line: false });
      k.box('#24324e', wx, U + 0.6, -5.45, 0.55, 0.1, 0.52); k.box('#24324e', wx, U + 0.7, -5.7, 0.55, 0.65, 0.07);
      S.person(wx < 0 ? 'Ishaa, developer' : 'Rahul D', wx, -5.45, 0, { top: wx < 0 ? '#19a974' : '#f2672a', bottom: '#33404f', hairStyle: wx < 0 ? 'long' : 'short', sitting: true, pose: POSE.type, lines: ['Code review baki hai.', 'Yeh feature kal live hoga.', 'Coffee pehle, code baad mein.'] });
    }
    k.box('#7b52c7', 8.2, U + 0.25, -1.6, 1.0, 0.5, 3.0); k.box('#7b52c7', 8.65, U + 0.55, -1.6, 0.3, 0.9, 3.0);
    k.box('#8a5a3c', 7.3, U + 0.38, -1.6, 0.65, 0.08, 1.6);
    S.person('Meera, reading', 8.2, -1.6, -PI / 2, { top: '#ffd84d', hairStyle: 'long', sitting: true, actPose: 'read', prop: 'book', lines: ['Break mein novel best hai.', 'Upar ki hawa acchi hai.'] });
    k.tube('#c9774d', -8.4, U, -5.4, 0.3, 0.5, { seg: 8 }); k.ball('#4c9a4f', -8.4, U + 0.95, -5.4, 0.5);
  }

  const group = (S) => S.group;

  /* ------------------------------------------------------------------------
     THE AI LAB: a room for every project, and three for testing things
     ------------------------------------------------------------------------ */
  function lab(S, rocket) {
    const { k } = S, ai = PF.rooms.ai.projects, W = 32, D = 22;
    shell(S, { w: W, d: D, wall: '#dfe6ee', trim: '#24324e', floor: '#c9d2dc', name: 'AI Lab', planks: false, windows: false, h: 3.6 });
    k.box('#aab6c4', 0, 0.012, 0, W - 0.4, 0.012, 4.2, { line: false }); for (let i = -7; i <= 7; i++) k.box('#f2672a', i * 2, 0.026, 0, 1, 0.01, 0.09, { line: false });
    /* glass rooms: low walls, slim posts, a beam on top */
    const glass = (x1, z1, x2, z2) => { const dx = x2 - x1, dz = z2 - z1, l = hypot(dx, dz), x = (x1 + x2) / 2, z = (z1 + z2) / 2, a = abs(dx) > abs(dz); k.box('#9fb3c8', x, 0, z, a ? l : 0.14, 0.75, a ? 0.14 : l); k.box('#24324e', x, 0.75, z, a ? l : 0.18, 0.06, a ? 0.18 : l, { line: false }); const n = max(1, Math.round(l / 2.2)); for (let i = 0; i <= n; i++) k.box('#24324e', x1 + dx * i / n, 0, z1 + dz * i / n, 0.1, 2.3, 0.1, { line: false }); k.box('#24324e', x, 2.3, z, a ? l + 0.1 : 0.12, 0.09, a ? 0.12 : l + 0.1, { line: false }); S.block(x, z, a ? l + 0.1 : 0.3, a ? 0.3 : l + 0.1, 0.8); };
    const doorway = (x1, x2, z, text, c, face) => { const m = (x1 + x2) / 2; glass(x1, z, m - 1.1, z); glass(m + 1.1, z, x2, z); k.box(c, m, 2.3, z, 2.3, 0.5, 0.16); S.sign(text, m, 2.55, z + face * 0.1, face > 0 ? 0 : PI, 2.2, 0.42, c, '#fff'); S.sign(text, m, 2.55, z - face * 0.1, face > 0 ? PI : 0, 2.2, 0.42, c, '#fff'); };
    const B = -2.4, F = 2.4;
    doorway(-16, -5.5, B, 'Robot testing', '#f2672a', 1); doorway(-5.5, 5.5, B, 'INDRA', '#3d5bff', 1); doorway(5.5, 16, B, 'Drone testing', '#19a974', 1);
    glass(-5.5, B, -5.5, -11); glass(5.5, B, 5.5, -11);
    doorway(-16, -9.6, F, 'Knowledge RAG', '#7b52c7', -1); doorway(-9.6, -3.2, F, 'Sand lab', '#c98a2b', -1); doorway(3.2, 9.6, F, 'Tender room', '#d8432b', -1); doorway(9.6, 16, F, 'Mission control', '#22304a', -1);
    for (const x of [-9.6, -3.2, 3.2, 9.6]) glass(x, F, x, 11);
    const coat = { bottom: '#33404f', top: '#fffaf0', wear: 'shirt' };

    /* live screens: one canvas, six cells, redrawn in turn */
    const cv = Object.assign(document.createElement('canvas'), { width: 1024, height: 768 }), c = cv.getContext('2d'), tex = new T.CanvasTexture(cv), tv = new Flats(); tex.colorSpace = T.SRGBColorSpace;
    const monitor = (cell, x, y, z, ry, w) => { const h = w / 2; screen(k, x, y, z, ry, w, h); tv.add(k, [(cell % 2) * 512, floor(cell / 2) * 256, 512, 256], 1024, x, y, z, ry, w, h); };
    { const add = tv.add.bind(tv); tv.add = (kit, [x, y, w, h], s, ...r) => { add(kit, [x, y, w, h], s, ...r); const n = tv.uv.length; for (let i = n - 12; i < n; i += 2) tv.uv[i + 1] = 1 - (1 - tv.uv[i + 1]) * 1024 / 768; }; } // the canvas is not square
    const DRAW = [
      (t) => { // RAG: a question, the pages it found, the answer
        const QA = [['Leave policy kya hai?', 'HR-handbook, page 12', 'Answer sirf company docs se'], ['Site safety checklist?', 'Safety-manual, page 4', '8 steps, source ke saath'], ['Bahar ki news batao', 'No source found', 'Documents mein nahi hai']][floor(t / 7) % 3], u = t % 7;
        text('RAG demo', '#b58cff', 22, 34, 26); text('Q  ' + QA[0].slice(0, floor(u * 14)), '#fff', 22, 84, 30); if (u > 2) { box('#2f2650', 22, 108, 468, 48); text(QA[1], '#ffd84d', 38, 141, 26); } if (u > 3.2) text(QA[2].slice(0, floor((u - 3.2) * 16)), '#9be08a', 22, 206, 30);
      },
      (t) => { // INDRA: events and what they touch
        const N = [['Conflict', 80, 90], ['Shipping', 220, 60], ['Crude oil', 250, 170], ['LPG', 380, 110], ['India', 455, 190]]; text('INDRA graph demo', '#7fb0ff', 22, 34, 24);
        c.lineWidth = 4; [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4]].forEach(([a, b], i) => { c.strokeStyle = (t * 1.4 % 6) > i ? '#ff8a4d' : '#33456e'; c.beginPath(); c.moveTo(N[a][1], N[a][2] + 12); c.lineTo(N[b][1], N[b][2] + 12); c.stroke(); });
        N.forEach(([n, x, y], i) => { c.fillStyle = (t * 1.4 % 6) > i ? '#ff8a4d' : '#3d5bff'; c.beginPath(); c.arc(x, y + 12, 15, 0, 7); c.fill(); text(n, '#fff', x, y + 48, 20, 'center'); });
      },
      (t) => { // sand: grains get boxed and measured one by one
        box('#d9b97c', 0, 0, 512, 256); for (let i = 0; i < 70; i++) { const x = (i * 97) % 500 + 6, y = (i * 61) % 236 + 10, r = 7 + (i * 7) % 9; c.fillStyle = ['#b08a4a', '#8f6c3a', '#f0dcae', '#a5835a'][i % 4]; c.beginPath(); c.ellipse(x, y, r, r * 0.7, i, 0, 7); c.fill(); if (i < (t * 9) % 80) { c.strokeStyle = '#17a05c'; c.lineWidth = 3; c.strokeRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4); } }
        box('#1c2733', 292, 170, 210, 78); text(`Grains ${min(70, floor((t * 9) % 80))}`, '#9be08a', 306, 202, 26); text('CNN demo', '#fff', 306, 234, 22);
      },
      (t) => { // tenders rolling in
        text('Tender Fetcher demo', '#ffb199', 22, 34, 24); const o = (t * 26) % 52, f = floor(t * 26 / 52); c.save(); c.beginPath(); c.rect(0, 48, 512, 208); c.clip();
        for (let i = 0; i < 6; i++) { const n = i + f, y = 50 + i * 52 - o, d = 2 + (n * 7) % 28; box(n % 2 ? '#1f2b3a' : '#263447', 14, y, 484, 46); text(['Road work', 'School building', 'IT services', 'Water supply', 'Solar panels'][n % 5], '#fff', 30, y + 31, 24); text(`${d} days left`, d < 7 ? '#ff8a7a' : '#9be08a', 482, y + 31, 22, 'right'); } c.restore();
      },
      () => { // rocket telemetry
        const s = { idle: 'Ready on pad', count: 'Countdown', up: 'Climbing', fall: 'Coming down', landed: 'Landed safely', tip: 'Tipping over!', wreck: 'Lost it', lift: 'New rocket' }[rocket.state], bad = rocket.state === 'wreck' || rocket.state === 'tip';
        text('Rocket pad, live', '#ffd84d', 22, 34, 24); text(s, bad ? '#ff8a7a' : '#9be08a', 22, 90, 36); text(`Height ${Math.round(max(0, rocket.y))} m`, '#fff', 22, 140, 28); text(`Landed ${rocket.log.filter(Boolean).length} of ${rocket.log.length}`, '#fff', 22, 180, 28);
        c.strokeStyle = '#33456e'; c.lineWidth = 3; c.strokeRect(400, 20, 80, 216); box('#5b6472', 406, 224, 68, 8); const y = 214 - max(0, rocket.y) / 48 * 180; if (rocket.state !== 'wreck') { c.fillStyle = '#ff8a4d'; c.beginPath(); c.moveTo(440, y - 26); c.lineTo(453, y); c.lineTo(427, y); c.fill(); }
      },
      (t) => { text('Test bench', '#7fd8e8', 22, 34, 24); ['Battery', 'Balance', 'Motors'].forEach((n, i) => { text(n, '#fff', 22, 92 + i * 54, 26); box('#263447', 170, 70 + i * 54, 310, 26); box(['#9be08a', '#ffd84d', '#ff8a4d'][i], 170, 70 + i * 54, 310 * (0.55 + 0.35 * sin(t * (0.5 + i * 0.6) + i)), 26); }); }
    ];
    const box = (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, text = (s, f, x, y, px, al = 'left') => { c.fillStyle = f; c.font = `600 ${px}px Onest, sans-serif`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillText(s, x, y); };
    const draw = (i, t) => { c.save(); c.translate((i % 2) * 512, floor(i / 2) * 256); c.beginPath(); c.rect(0, 0, 512, 256); c.clip(); box('#131c2b', 0, 0, 512, 256); DRAW[i](t); c.restore(); };
    for (let i = 0; i < 6; i++) draw(i, clock.value);
    let cell = 0, dT = 0;
    S.tick.push((t, dt) => { if ((dT -= dt) > 0) return; dT = small ? 0.16 : 0.09; cell = (cell + 1) % 7; draw(cell % 7 === 6 ? 4 : cell, t); tex.needsUpdate = true; });
    const desk = (x, z, ry, cellNo) => k.at(x, 0, z, ry, () => { k.box('#fffaf0', 0, 0.92, 0, 1.7, 0.08, 0.8); for (const s of [-1, 1]) k.box('#24324e', s * 0.78, 0, 0, 0.08, 0.92, 0.7); k.box('#33404f', 0, 1, 0.16, 0.6, 0.03, 0.2, { line: false }); k.box('#24324e', 0, 1, -0.22, 0.1, 0.2, 0.08, { line: false }); monitor(cellNo, 0, 1.5, -0.2, 0, 1.1); }), deskAt = (x, z, ry, n) => { desk(x, z, ry, n); const f = abs(sin(ry)) > 0.7; S.block(x, z, f ? 0.9 : 1.8, f ? 1.8 : 0.9, 1); };
    const open = (i, x, z, r = 1.7) => ai[i] && S.place(x, z, r, 'Open', ai[i].name, () => projectCard(ai[i], 'ai'));

    /* lobby */
    counter(S, 0, 6, 2.6, '#24324e'); S.sign('AI Lab', 0, 0.55, 6.48, 0, 1.9, 0.55, '#f2672a', '#fff'); for (const s of [-1, 1]) plant(S, s * 2.5, 9.9, 1.1, '#fffaf0');
    S.person('Kiran, front desk', 0, 5.1, 0, { top: '#f2672a', bottom: '#24324e', hairStyle: 'bun', pose: POSE.type, lines: ['Lab mein swagat hai! Har room khula hai.', 'Left mein robot, right mein drone.', 'Rocket bahar pad pe hai, mission control andar.'] });
    S.person('Dr. Mehta', 0, 0, PI / 2, { ...coat, hairStyle: 'bald', hairColor: '#c9c9c9', glasses: true, beard: true, beardColor: '#e8e8e8', loop: [[-12, 0.4, 2, PI], [-1.6, 0.4, 2, PI], [12, 0.4, 2.5, PI], [6.4, -0.6, 1.5, 0], [-6.4, -0.6, 1.5, 0]], lines: ['Data pehle, model baad mein.', 'Aaj accuracy badhi hai!', 'Test fail hona bhi result hai.'] });

    /* robots */
    k.box('#f2672a', -10.7, 0.02, -6.8, 9.4, 0.02, 7.4, { line: false }); k.box('#dbe2ea', -10.7, 0.03, -6.8, 9.1, 0.02, 7.1, { line: false });
    k.box('#33404f', -13.2, 0, -8, 1.7, 0.22, 2.6); k.box('#1a1818', -13.2, 0.22, -8, 1.3, 0.04, 2.4, { line: false }); for (const s of [-1, 1]) k.box('#ffd84d', -13.2 + s * 0.85, 0.22, -8.6, 0.08, 1, 0.08); S.block(-13.2, -8, 1.9, 2.8);
    monitor(5, -10.4, 2.3, -10.8, 0, 3); S.sign('Girna allowed hai', -13.9, 2.4, -10.8, 0, 2.6, 0.5, '#24324e', '#ffd84d');
    const bot = new T.Group(), bp = {}, part = (n, fn, x, y, z, to = bot) => { const m = model(fn); m.position.set(x, y, z); to.add(m); return (bp[n] = m); };
    part('body', (q) => { q.box('#eef2f6', 0, 0, 0, 0.62, 0.75, 0.4); q.box('#3d5bff', 0, 0.4, 0.2, 0.3, 0.14, 0.05, { line: false }); q.box('#24324e', 0, -0.12, 0, 0.44, 0.14, 0.32); }, 0, 0.95, 0);
    part('head', (q) => { q.box('#eef2f6', 0, 0.1, 0, 0.46, 0.38, 0.38); q.box('#15131a', 0, 0.17, 0.18, 0.36, 0.2, 0.05, { line: false }); for (const s of [-1, 1]) q.box('#7ff0ff', s * 0.09, 0.22, 0.21, 0.07, 0.1, 0.03, { line: false }); q.tube('#24324e', 0, 0.48, 0, 0.02, 0.18, { seg: 5 }); q.ball('#f2672a', 0, 0.68, 0, 0.05); }, 0, 0.75, 0, bp.body);
    for (const s of [-1, 1]) { part(s < 0 ? 'aL' : 'aR', (q) => { q.ball('#24324e', 0, 0, 0, 0.12); q.box('#eef2f6', 0, -0.62, 0, 0.16, 0.56, 0.18); q.ball('#f2672a', 0, -0.68, 0, 0.1); }, s * 0.42, 0.65, 0, bp.body); part(s < 0 ? 'lL' : 'lR', (q) => { q.box('#c4ccd6', 0, -0.72, 0, 0.18, 0.7, 0.22); q.box('#24324e', 0, -0.88, 0.05, 0.24, 0.16, 0.42); }, s * 0.17, 0.88, 0); }
    S.add(bot, -13.2, 0.26, -8); let dance = 0;
    S.doing(-13.2, -5.9, 1.6, 'Command', 'the robot to dance', () => { dance = 6; chirp([660, 880, 660, 990], 0.1, 'square', 0.04); ui.toast('Robot', 'Dance mode on. Balance not guaranteed.'); });
    /* an arm moving parts from tray to tray */
    table(S, -7.4, -9.4, 2.6, 0.9, 0.9, '#9fb3c8'); k.tube('#24324e', -7.4, 0, -7.9, 0.42, 0.5, { seg: 10 }); S.post(-7.4, -7.9, 0.5);
    const arm = S.add((q) => { q.tube('#f2672a', 0, 0, 0, 0.26, 0.35, { seg: 9 }); }, -7.4, 0.5, -7.9), a1 = model((q) => { q.box('#f2672a', 0, 0, 0, 0.2, 1.1, 0.24); q.ball('#24324e', 0, 1.1, 0, 0.17); }), a2 = model((q) => { q.box('#f2672a', 0, 0, 0, 0.16, 0.95, 0.18); q.box('#24324e', 0, 0.95, 0, 0.3, 0.1, 0.2); for (const s of [-1, 1]) q.box('#24324e', s * 0.13, 1.03, 0, 0.05, 0.18, 0.12); }); a1.position.y = 0.3; a2.position.y = 1.1; arm.add(a1); a1.add(a2);
    const part1 = S.add((q) => q.box('#ffd84d', 0, -0.13, 0, 0.26, 0.26, 0.26)), grip = new T.Vector3();
    /* a robot dog doing laps */
    const dog = new T.Group(), legs = []; dog.add(model((q) => { q.box('#ffd84d', 0, 0.42, 0, 0.34, 0.24, 0.8); q.box('#1a1818', 0, 0.48, 0.5, 0.24, 0.2, 0.24); q.box('#7ff0ff', 0, 0.55, 0.62, 0.16, 0.05, 0.03, { line: false }); })); for (const [x, z] of [[-0.18, 0.3], [0.18, 0.3], [-0.18, -0.3], [0.18, -0.3]]) { const l = model((q) => q.box('#33404f', 0, -0.42, 0, 0.08, 0.42, 0.1)); l.position.set(x, 0.45, z); dog.add(l); legs.push(l); } S.add(dog);
    for (const [x, z] of [[-9.2, -4.6], [-7.2, -5.4]]) { k.cone('#f2672a', x, 0, z, 0.2, 0.5, { seg: 8 }); }
    S.person('Tanvi, robotics', -14.5, -6.2, 2.4, { ...coat, hairStyle: 'long', glasses: true, pose: POSE.clip, lines: ['Phir gir gaya, notes likh lo.', 'Knee motor ka torque badhao.', 'Kal isne namaste kiya tha!'] });
    S.person('Faiz, robotics', -10.4, -9.2, -PI / 2, { ...coat, top: '#dbe9ff', pose: POSE.type, lines: ['Walking policy version 12.', 'Arm ne aaj 200 parts uthaye.', 'Dog ka naam Tommy rakha hai.'] }); deskAt(-10.4 - 0.95, -9.3, PI / 2, 5);
    S.tick.push((t, dt) => {
      const u = t % 18; dance = max(0, dance - dt); let lean = 0, y = 0.26, walk = 0, up = 0, sq = 0;
      if (dance > 0) { up = 1; bot.rotation.y = sin(t * 4) * 0.6; sq = abs(sin(t * 6)) * 0.12; } else { bot.rotation.y = 0; if (u < 8) walk = 1; else if (u < 10.5) up = 1; else if (u < 13.5) sq = (0.5 - cos((u - 10.5) * PI * 4 / 3) * 0.5) * 0.28; else if (u < 14.1) lean = ((u - 13.5) / 0.6) ** 2; else if (u < 16.4) lean = 1; else lean = 1 - (u - 16.4) / 1.6; }
      bp.lL.rotation.x = sin(t * 5) * 0.5 * walk - sq * 2; bp.lR.rotation.x = -sin(t * 5) * 0.5 * walk - sq * 2; bp.aL.rotation.x = -sin(t * 5) * 0.5 * walk - sq * 4; bp.aR.rotation.x = sin(t * 5) * 0.5 * walk - sq * 4; bp.aR.rotation.z = up * (2.5 + sin(t * 9) * 0.35); bp.aL.rotation.z = dance > 0 ? -2.5 + sin(t * 9) * 0.35 : 0;
      bp.head.rotation.y = sin(t * 0.9) * 0.4; bot.rotation.x = -lean * 1.45; bot.position.y = y - sq * 0.5 + lean * 0.12;
      const w = (t * 0.28) % 1, hold = w < 0.5, sw = (hold ? w * 2 : 2 - w * 2), e = sw * sw * (3 - 2 * sw), dip = max(0, 1 - min(sw, 1 - sw) * 6); arm.rotation.y = PI + (e - 0.5) * 1.5; a1.rotation.x = 0.35 + dip * 0.22; a2.rotation.x = 1.2 + dip * 0.25;
      if (hold) { a2.updateWorldMatrix(true, false); grip.set(0, 1.25, 0).applyMatrix4(a2.matrixWorld); part1.position.set(grip.x - S.v.cx, max(1.03, grip.y), grip.z - S.v.cz); }
      const g1 = t * 0.55; dog.position.set(-9.6 + sin(g1) * 2.6, abs(sin(t * 9)) * 0.03, -4.9 + cos(g1) * 1.1); dog.rotation.y = Math.atan2(cos(g1) * 2.6, -sin(g1) * 1.1); legs.forEach((l, i) => { l.rotation.x = sin(t * 9 + (i === 0 || i === 3 ? 0 : PI)) * 0.55; });
    });

    /* INDRA: the globe */
    k.tube('#24324e', 0, 0, -6.6, 1.7, 0.4, { seg: 18 }); k.put(RING(), '#7fb0ff', 0, 0.42, -6.6, 1.45, 1.45, 0.1, { rx: PI / 2, line: false }); S.post(0, -6.6, 1.8);
    const globe = S.add((q) => { q.ball('#3f7fd8', 0, 0, 0, 1.25, { fine: true }); for (const [la, lo, r] of [[0.35, 0.2, 0.42], [0.75, 0.5, 0.5], [-0.2, 0.4, 0.4], [0.35, 1.35, 0.3], [0.8, 1.6, 0.55], [0.7, 3.9, 0.5], [0.2, 4.4, 0.3], [-0.35, 4.6, 0.38], [-0.45, 2.4, 0.33]]) q.at(0, 0, 0, lo, () => q.put(BALL(1), '#7fc45a', 0, sin(la) * 1.12, cos(la) * 1.12, r, r * 0.8, 0.2, { rx: -la, line: false })); }, 0, 2.05, -6.6);
    const spots = [[0.35, 1.35], [0.45, 0.85], [0.75, 0.5], [0.7, 3.9], [-0.35, 4.6], [-0.45, 2.4]].map(([la, lo], i) => { const m = new T.Mesh(new T.IcosahedronGeometry(0.075, 1), plain(i ? '#ff6a4d' : '#ffd84d')); m.position.set(sin(lo) * cos(la) * 1.3, sin(la) * 1.3, cos(lo) * cos(la) * 1.3); globe.add(m); return m; });
    const arcs = [1, 2, 3, 4, 5].map((i) => { const a = spots[i].position, b = spots[0].position, mid = a.clone().add(b).normalize().multiplyScalar(i > 2 ? 2.1 : 1.65), m = new T.Mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, mid, b), 26, 0.018, 5), plain('#ff8a4d')); globe.add(m); m.n = m.geometry.index.count; return m; });
    const halo = S.mesh(new T.TorusGeometry(1.75, 0.025, 6, 50).rotateX(PI / 2), '#7fb0ff', 0, 2.05, -6.6);
    monitor(1, 0, 2.35, -10.8, 0, 4.2); for (const s of [-1, 1]) deskAt(s * 3.9, -8.4, s > 0 ? -PI / 2 : PI / 2, 1);
    S.person('Ishaan, analyst', -3, -8.4, -PI / 2, { ...coat, top: '#3d5bff', pose: POSE.type, lines: ['Ek event, dus asar.', 'Yeh link LPG tak jaata hai.', 'News aate hi graph update!'] }); S.person('Aditi, analyst', 3, -8.4, PI / 2, { ...coat, top: '#ffd84d', hairStyle: 'long', pose: POSE.type, lines: ['Globe pe country click karo.', 'Agent ne nayi khabar laayi.', 'Pattern mil gaya!'] });
    S.tick.push((t) => { globe.rotation.y = t * 0.32; halo.scale.setScalar(1 + sin(t * 1.5) * 0.04); spots.forEach((m, i) => m.scale.setScalar(1 + abs(sin(t * 2.2 + i)) * 0.8)); arcs.forEach((m, i) => { const u = (t * 0.35 + i * 0.2) % 1.4; m.geometry.setDrawRange(0, floor(min(1, u) * m.n / 3) * 3); }); });
    open(1, 0, -4, 1.9);

    /* drones */
    k.box('#19a974', 10.7, 0.02, -6.8, 9.4, 0.02, 7.4, { line: false }); k.box('#dbe2ea', 10.7, 0.03, -6.8, 9.1, 0.02, 7.1, { line: false });
    for (const [x, z] of [[8, -9.6], [13.6, -9.6]]) { k.tube('#24324e', x, 0.03, z, 0.75, 0.08, { seg: 16 }); k.put(RING(), '#ffd84d', x, 0.12, z, 0.5, 0.5, 0.08, { rx: PI / 2, line: false }); }
    const hoops = [[8.4, 2.1, -6.6, 0], [12.9, 2.5, -6.6, 0], [10.7, 1.9, -8.6, PI / 2]]; hoops.forEach(([x, y, z, ry], i) => { k.put(RING(), ['#f2672a', '#3d5bff', '#ff8fc0'][i], x, y, z, 0.8, 0.8, 0.45, { ry }); k.tube('#33404f', x, 0, z, 0.05, y - 0.85, { seg: 6 }); k.tube('#33404f', x, 0, z, 0.3, 0.06, { seg: 10 }); S.post(x, z, 0.3); });
    monitor(5, 10.7, 2.5, -10.8, 0, 3);
    const drones = ['#e5313f', '#24324e'].map((col) => { const m = new T.Group(), r = []; m.add(model((q) => { q.ball(col, 0, 0, 0, 0.2, { wy: 0.55 }); for (const a of [PI / 4, -PI / 4]) q.box('#33404f', 0, 0, 0, 1, 0.05, 0.07, { ry: a }); q.box('#fffaf0', 0, -0.17, 0.1, 0.12, 0.1, 0.12); for (const s of [-1, 1]) q.box('#33404f', s * 0.17, -0.24, 0, 0.04, 0.2, 0.36, { line: false }); })); for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const b = new T.Mesh(new T.BoxGeometry(0.5, 0.015, 0.05), plain('#5b6472')); b.position.set(x * 0.35, 0.08, z * 0.35); m.add(b); r.push(b); } S.add(m); m.r = r; return m; });
    let flip = 0; S.person('Zaid, drone pilot', 8.6, -4.1, PI, { ...coat, top: '#19a974', hairStyle: 'cap', capColor: '#24324e', pose: POSE.pilot, lines: ['Hoop ke beech se, dekho!', 'Hawa thodi tez hai aaj.', 'Battery 40 percent, wapas bulata hoon.'] }); S.person('Lavanya, drone tester', 14.6, -5, -2.3, { ...coat, hairStyle: 'bun', pose: POSE.clip, lines: ['Hover test pass!', 'Camera feed clear hai.', 'Propeller guard lagao pehle.'] });
    S.doing(10.7, -4, 1.7, 'Tell', 'the drone to flip', () => { flip = 1.2; chirp([700, 900, 1200], 0.08, 'triangle'); ui.toast('Drone', 'Barrel roll. Heads down.'); });
    S.tick.push((t, dt) => {
      flip = max(0, flip - dt); const a = t * 0.8, d = drones[0], x = 10.65 + sin(a) * 3.3, z = -6.6 + sin(a * 2) * 1.9; d.rotation.set(sin(a * 2) * 0.2, 0, -cos(a) * 0.3 + (flip > 0 ? (1.2 - flip) / 1.2 * PI * 2 : 0)); d.position.set(x, 2.3 + cos(a) * -0.05 + sin(a) * 0.2, z);
      const u = t % 14, e = drones[1], lift = u < 2 ? 0 : u < 4 ? (u - 2) / 2 : u < 10 ? 1 : u < 12 ? 1 - (u - 10) / 2 : 0, q = lift * lift * (3 - 2 * lift), go = u > 4 && u < 10 ? (0.5 - cos((u - 4) / 6 * PI) * 0.5) : u >= 10 ? 1 : 0, side = floor(t / 14) % 2 ? 1 - go : go; e.position.set(8 + 5.6 * side, 0.45 + q * (1.1 + sin(t * 2) * 0.06), -9.6); e.rotation.z = u > 4 && u < 10 ? (floor(t / 14) % 2 ? 0.2 : -0.2) : 0;
      drones.forEach((m, j) => m.r.forEach((b, i) => { b.rotation.y = t * (j && q < 0.02 ? 2 : 38) + i; }));
    });

    /* RAG: papers go from the shelf into the machine, and only from there comes an answer */
    k.box('#5d3a26', -15.6, 0, 6.8, 0.5, 2.4, 6.4); for (let r = 0; r < 4; r++) for (let i = 0; i < 15; i++) k.box(['#7b52c7', '#fffaf0', '#c98a55', '#24617a', '#8d2531'][(i * 3 + r) % 5], -15.4, 0.12 + r * 0.58, 3.95 + i * 0.4, 0.3, 0.46, 0.3, { line: false }); S.block(-15.6, 6.8, 0.7, 6.6, 2);
    k.box('#1d1a28', -10.4, 0, 9.7, 1, 2.2, 1.2); S.block(-10.4, 9.7, 1.2, 1.4, 2); const leds = Array.from({ length: 8 }, (_, i) => S.mesh(new T.BoxGeometry(0.03, 0.07, 0.3), '#9be08a', -10.92, 0.4 + (i % 4) * 0.45, 9.45 + floor(i / 4) * 0.5)); S.sign('Company docs only', -14.5, 1.6, 2.62, 0, 2, 0.4, '#7b52c7', '#fff');
    deskAt(-12.8, 6.6, 0, 0); monitor(0, -10.75, 1.62, 2.68, 0, 2); S.person('Rahul, RAG engineer', -12.8, 7.6, PI, { ...coat, top: '#7b52c7', pose: POSE.type, lines: ['Source nahi, to answer nahi.', 'Data company se bahar nahi jaata.', 'Page number bhi dikhata hai!'] });
    S.person('Fatima, librarian', -14.6, 5, -PI / 2, { ...coat, hairStyle: 'bun', loop: [[-14.7, 4.6, 2.6, -PI / 2], [-14.7, 8.6, 2.6, -PI / 2]], lines: ['Yeh file index karni hai.', 'Purane documents bhi kaam ke hain.'] });
    const sheets = [0, 1, 2, 3].map(() => S.mesh(new T.PlaneGeometry(0.32, 0.42), '#fffaf0', 0, 0, 0, { side: T.DoubleSide }));
    S.tick.push((t) => { sheets.forEach((m, i) => { const q = (t * 0.28 + i / 4) % 1; m.position.set(-15.2 + 4.2 * q, 1.4 + sin(q * PI) * 1.2, 5.4 + i * 0.4 + (9.7 - 5.4 - i * 0.4) * q); m.rotation.set(t * 1.2 + i, t + i, 0); m.scale.setScalar(q > 0.9 ? (1 - q) * 10 : 1); }); leds.forEach((l, i) => { l.visible = sin(t * (4 + i) + i * 2) > -0.2; }); }); open(0, -12.8, 5, 1.6);

    /* sand lab */
    table(S, -6.4, 7.4, 3, 1.4, 1, '#eef2f6'); k.box('#c98a2b', -6.4, 1, 7.4, 2, 0.1, 1); k.box('#e8cf94', -6.4, 1.06, 7.4, 1.8, 0.07, 0.85, { line: false }); for (let i = 0; i < 40; i++) k.ball(['#b08a4a', '#fff0c8', '#8f6c3a'][i % 3], -7.2 + (i * 37 % 100) / 62, 1.14, 7.05 + (i * 59 % 100) / 140, 0.03, { line: false });
    k.box('#24324e', -6.4, 1, 8, 0.1, 1.3, 0.1); k.box('#24324e', -6.4, 2.25, 7.7, 2, 0.1, 0.1); const eye = S.add((q) => { q.box('#33404f', 0, 0, 0, 0.3, 0.3, 0.3); q.tube('#1a1818', 0, -0.16, 0, 0.1, 0.18, { seg: 9 }); }, -6.4, 1.95, 7.5), ray = S.mesh(new T.ConeGeometry(0.24, 0.72, 12, 1, true), '#7ff0ff', 0, 0, 0, { transparent: true, opacity: 0.35, depthWrite: false, side: T.DoubleSide });
    for (let i = 0; i < 7; i++) { k.tube('#dff1f7', -8.9 + i * 0.5, 1.06, 10.8, 0.16, 0.45, { seg: 8 }); k.tube(['#d9b97c', '#b08a4a', '#f0dcae', '#a5835a'][i % 4], -8.9 + i * 0.5, 1.06, 10.8, 0.17, 0.24, { seg: 8, line: false }); } k.box('#8a5a3c', -7.4, 0.97, 10.8, 3.8, 0.08, 0.5); monitor(2, -4.35, 1.62, 2.68, 0, 2); S.sign('Har daana ginti mein', -8.4, 1.6, 2.62, 0, 2, 0.4, '#c98a2b', '#fff');
    S.person('Sneha, vision', -7.4, 6.2, 0.3, { ...coat, hairStyle: 'long', pose: POSE.work, lines: ['Ek ek daana gin rahe hain!', 'Yeh wala daana quartz jaisa hai.', 'Photo saaf, result saaf.'] }); S.person('Vikas, sampling', -5.4, 9, PI + 0.3, { ...coat, top: '#ffe9b8', pose: POSE.clip, lines: ['Geeli ret alag dikhti hai.', 'Goa ka sample next hai.'] });
    S.tick.push((t) => { const x = -6.4 + sin(t * 0.7) * 0.75; eye.position.x = x; ray.position.set(x, 1.45, 7.5); ray.material.opacity = 0.25 + sin(t * 6) * 0.1; }); open(2, -6.4, 5.2, 1.7);

    /* tenders */
    monitor(3, 4.35, 1.62, 2.68, 0, 2); k.box('#33404f', 6.4, 0, 8.3, 4.4, 0.75, 0.8); k.box('#1a1818', 6.4, 0.75, 8.3, 4.4, 0.05, 0.66, { line: false }); S.block(6.4, 8.3, 4.5, 0.9); for (const [x, col] of [[4.2, '#19a974'], [8.6, '#e5313f']]) k.box(col, x, 0, 9.5, 0.8, 0.6, 0.8);
    const papers = Array.from({ length: 6 }, (_, i) => S.add((q) => { q.box('#fffaf0', 0, 0, 0, 0.42, 0.03, 0.5, { line: false }); q.box(i % 3 ? '#19a974' : '#e5313f', 0.08, 0.03, 0.12, 0.16, 0.02, 0.16, { line: false }); for (const z of [-0.14, -0.04]) q.box('#5b6472', 0, 0.03, z, 0.3, 0.01, 0.04, { line: false }); }));
    const stamp = S.add((q) => { q.box('#d8432b', 0, 0, 0, 0.44, 0.24, 0.44); q.tube('#24324e', 0, 0.24, 0, 0.09, 0.6, { seg: 7 }); }, 6.4, 1.5, 8.3); deskAt(4.5, 5.2, 0, 3);
    S.person('Omkar, scraper', 4.5, 6.2, PI, { ...coat, top: '#d8432b', glasses: true, pose: POSE.type, lines: ['Nayi tender aayi, date check karo.', 'Script raat bhar chalti hai.', 'Expired wali alag tray mein.'] }); S.person('Jaya, tenders', 7.6, 7.2, 0, { ...coat, hairStyle: 'bun', pose: POSE.work, lines: ['Is wali mein do din bache hain!', 'Government portal, ek hi list mein.'] });
    S.tick.push((t) => { papers.forEach((m, i) => { m.position.set(4.3 + ((t * 0.5 + i * 0.7) % 4.2), 0.81, 8.3); }); stamp.position.y = 0.88 + abs(sin(t * 2.24)) * 0.55; }); open(3, 6.6, 5, 1.7);

    /* mission control */
    for (const x of [10.75, 14.85]) monitor(4, x, 1.62, 2.68, 0, 2); for (const x of [11.4, 14.2]) deskAt(x, 6.9, 0, 4); k.ball('#e5313f', 12.8, 1.08, 4.6, 0.2); k.box('#ffd84d', 12.8, 0, 4.6, 0.7, 0.98, 0.7); S.post(12.8, 4.6, 0.45);
    S.person('Commander Neel', 11.4, 7.9, PI, { ...coat, top: '#22304a', pose: POSE.type, lines: ['Sab systems go!', 'Landing legs check karo.', 'Fuel full hai.'] }); S.person('Avni, flight', 14.2, 7.9, PI, { ...coat, top: '#f2672a', hairStyle: 'long', pose: POSE.type, lines: ['Telemetry aa rahi hai.', 'Crash se bhi seekhte hain.', 'Window khuli hai, launch karein?'] });
    k.at(15.2, 0, 9.4, 0, () => { k.tube('#fffaf0', 0, 0.5, 0, 0.2, 1.1, { seg: 9 }); k.cone('#f2672a', 0, 1.6, 0, 0.2, 0.45, { seg: 9 }); k.tube('#24324e', 0, 0, 0, 0.4, 0.5, { seg: 9 }); });
    S.doing(12.8, 3.7, 1.4, 'Press', 'the launch button', () => { if (rocket.launch()) { chirp([440, 440, 440, 880], 0.16, 'square', 0.04); ui.toast('Launch started', 'Watch the big screen, or run outside to the pad.'); } });

    /* the frequency analyser: a bench system (camera, Pi, Arduino) that listens to space and locks the signal */
    table(S, 12.8, 9.2, 3.6, 1.2, 1, '#9fb3c8');
    k.box('#24324e', 12.8, 0.32, 9.82, 2.4, 0.5, 0.08);
    S.sign('Frequency analyser', 12.8, 0.57, 9.87, 0, 2.3, 0.44, '#24324e', '#7ff0ff');
    k.at(12.8, 1.0, 9.2, 0, () => {
      k.box('#a8d8e8', 0, 0, 0, 1.95, 0.1, 1.3); // the pale blue tray it all sits in
      k.box('#a8d8e8', 0, 0.1, -0.61, 1.95, 0.45, 0.08);
      k.box('#a8d8e8', -0.94, 0.1, 0, 0.08, 0.45, 1.3);
      k.box('#a8d8e8', 0.94, 0.1, 0, 0.08, 0.45, 1.3);
      k.box('#a8d8e8', 0, 0.1, 0.61, 1.95, 0.26, 0.08);
      k.box('#1a1818', -0.38, 0.14, -0.22, 0.95, 0.62, 0.09, { rx: -0.32 }); // little screen, tilted up
      k.box('#2f5d46', 0.18, 0.1, -0.02, 0.62, 0.05, 0.5); // raspberry pi board
      k.box('#15131a', 0.18, 0.15, -0.1, 0.24, 0.07, 0.24);
      k.box('#c4ccd2', 0.38, 0.15, 0.12, 0.16, 0.05, 0.16, { line: false });
      k.tube('#15131a', 0.66, 0.12, -0.34, 0.17, 0.36, { seg: 12, rx: 0.5 }); // camera lens
      k.ball('#3fa9c9', 0.66, 0.47, -0.18, 0.13, { line: false });
      k.box('#2477b8', 0.52, 0.1, 0.34, 0.72, 0.05, 0.5); // arduino board
      k.box('#15131a', 0.52, 0.15, 0.34, 0.34, 0.06, 0.14);
      for (let i = 0; i < 6; i++) k.box('#fffaf0', 0.24 + i * 0.11, 0.15, 0.56, 0.05, 0.03, 0.05, { line: false });
      k.put(RING(), '#e5313f', -0.05, 0.17, 0.34, 0.17, 0.17, 0.14, { rx: PI / 2, line: false }); // coiled wires
      k.put(RING(), '#3d5bff', 0.3, 0.17, 0.05, 0.13, 0.13, 0.12, { rx: PI / 2, line: false });
      k.put(RING(), '#ffd84d', -0.62, 0.17, 0.28, 0.12, 0.12, 0.12, { rx: PI / 2, line: false });
      k.ball('#e5313f', -0.78, 0.2, -0.4, 0.045, { lit: true, line: false });
      k.ball('#19c98a', -0.62, 0.2, -0.4, 0.045, { lit: true, line: false });
      k.ball('#ffd84d', 0.85, 0.2, 0.5, 0.045, { lit: true, line: false });
      k.box('#fffaf0', -0.72, -0.5, 0.72, 0.09, 0.55, 0.09, { rx: 0.35, line: false }); // cable over the bench edge
    });
    const specCv = Object.assign(document.createElement('canvas'), { width: 256, height: 160 }), sc = specCv.getContext('2d'), specTex = new T.CanvasTexture(specCv);
    specTex.colorSpace = T.SRGBColorSpace;
    const specMesh = S.add(new T.Mesh(new T.PlaneGeometry(0.82, 0.5), new T.MeshBasicMaterial({ map: specTex })), 12.42, 1.47, 9.05);
    specMesh.rotation.x = -0.32;
    function drawSpec(t) {
      sc.fillStyle = '#0d1b26'; sc.fillRect(0, 0, 256, 160);
      sc.strokeStyle = 'rgba(127,216,255,0.18)'; sc.lineWidth = 1;
      for (let x = 0; x <= 256; x += 32) { sc.beginPath(); sc.moveTo(x, 18); sc.lineTo(x, 128); sc.stroke(); }
      for (let y = 18; y <= 128; y += 22) { sc.beginPath(); sc.moveTo(0, y); sc.lineTo(256, y); sc.stroke(); }
      const fix = (t % 12) < 6 ? (t % 12) / 6 : 1, noise = (1 - fix) * 13;
      sc.strokeStyle = '#7ff0ff'; sc.lineWidth = 3; sc.beginPath();
      for (let x = 0; x <= 256; x += 4) { const y = 73 + sin(x * 0.045 + t * 6) * 17 + sin(x * 0.23 + t * 17) * noise + sin(x * 0.9 + t * 31) * noise * 0.4; x === 0 ? sc.moveTo(x, y) : sc.lineTo(x, y); }
      sc.stroke();
      sc.strokeStyle = 'rgba(255,138,77,0.8)'; sc.lineWidth = 2; sc.beginPath();
      for (let x = 0; x <= 256; x += 4) { const y = 73 + sin(x * 0.045 + t * 6 + 1.2) * 17 + sin(x * 0.31 + t * 23) * noise * 0.7; x === 0 ? sc.moveTo(x, y) : sc.lineTo(x, y); }
      sc.stroke();
      sc.textAlign = 'left'; sc.textBaseline = 'alphabetic';
      sc.font = '600 13px Onest, sans-serif'; sc.fillStyle = '#9be08a'; sc.fillText('SPACE DISTURBANCE', 10, 15);
      sc.font = '700 21px Onest, sans-serif'; sc.fillStyle = '#fff'; sc.fillText(`${(142.7 - noise * 0.24).toFixed(1)} MHz`, 10, 148);
      sc.font = '700 14px Onest, sans-serif'; sc.textAlign = 'right'; sc.fillStyle = fix < 1 ? '#ff8a4d' : '#19c98a';
      sc.fillText(fix < 1 ? 'FIXING…' : 'SIGNAL LOCKED', 246, 148);
      specTex.needsUpdate = true;
    }
    drawSpec(0);
    let specT = 0;
    S.tick.push((t, dt) => { specT -= dt; if (specT > 0) return; specT = 0.12; drawSpec(t); });
    S.person('Naina, frequency lab', 12.8, 7.75, PI, { ...coat, top: '#19a974', hairStyle: 'bun', pose: POSE.work, lines: ['Disturbance 14% se 2% pe aaya!', 'Frequency lock ho gayi, dekho signal saaf hai.', 'Yeh camera space ki hawa sunta hai.', 'Raspberry Pi brain hai, Arduino haath.'] });
    S.place(12.8, 8.4, 1.8, 'Analyse', 'space frequency system', {
      kicker: 'AI LAB · NEW PROJECT', title: 'Space Frequency Analyser',
      text: 'Ek chhota sa system jo space disturbance ko calculate karta hai — aur uski frequency fix karke signal saaf kar deta hai.',
      bullets: ['Scan: har frequency pe disturbance measure karta hai', 'Analyse: FFT se noise aur asli signal alag karta hai', 'Fix: galat frequency ko sahi pe wapas lock karta hai', 'Setup: camera module + Raspberry Pi + Arduino, bilkul isi bench pe']
    });
    const m = tv.build(tex); group(S).add(m);
  }

  /* ------------------------------------------------------------------------ */
  let count = 0;
  const venue = (name, home, make, extra = {}) => ({ name, home, make, cx: 400, cz: (count++ - 4) * 90, walk: true, built: false, ...extra });
  function build(v) {
    const S = studio(v); v.make(S); S.done(); v.group = S.group; v.people = S.people; v.built = true;
    v.update = (t, dt) => { for (const f of S.tick) f(t, dt); };
    return v;
  }
  return { PAD, makeRocket, venue, build, SHOPS, shopOf, live, cafe, lab, college, classrooms, office, POSE };
};
window.TOWN_ROOMS.PAD = { x: -55, z: -24.5 };
window.TOWN_ROOMS.outside = ({ town, sign, block, post, lamp, RING, CYL }) => { // what stands outside: pad, launch desk, cafe
  const { sin, cos, PI } = Math, PAD = window.TOWN_ROOMS.PAD;
  town.at(PAD.x, 0, PAD.z, 0, () => {
    town.tube('#b9a48e', 0, -0.3, 0, 6.2, 0.6, { seg: 18 }); town.tube('#5b6472', 0, 0.3, 0, 5.0, 0.3, { seg: 18 });
    town.put(RING(), '#ffd84d', 0, 0.62, 0, 3.6, 3.6, 0.14, { rx: PI / 2, line: false });
    town.box('#2b2527', 0, 0.32, 3.6, 3.2, 0.22, 4.4, { line: false }); // flame trench
    town.box('#5b6472', 0, 0.7, 1.9, 3.0, 0.7, 1.6, { rx: 0.5 }); // deflector
    town.box('#d8432b', -4.7, 0.3, -1.2, 1.15, 12.2, 1.15); // service tower, as tall as the rocket
    for (let i = 0; i < 5; i++) town.box('#fff4e2', -4.7, 1.2 + i * 2.4, -1.2, 1.32, 0.34, 1.32, { line: false });
    town.box('#d8432b', -2.4, 11.4, -1.0, 4.8, 0.42, 0.42); // crane arm over the rocket
    town.box('#f2672a', -2.6, 7.6, -0.8, 4.4, 0.34, 0.34, { ry: -0.12 }); // service arms
    town.box('#f2672a', -2.6, 10.2, -0.8, 4.4, 0.34, 0.34, { ry: 0.1 });
    town.put(CYL(1, 12), '#dfe9ee', 4.4, 1.3, -3.4, 1.0, 3.6, 1.0, { rz: PI / 2 }); town.ball('#dfe9ee', 2.65, 1.3, -3.4, 1.0); town.ball('#dfe9ee', 6.15, 1.3, -3.4, 1.0); // horizontal fuel tank
    town.box('#5b6472', 3.4, 0.3, -3.4, 0.5, 0.85, 1.2); town.box('#5b6472', 5.4, 0.3, -3.4, 0.5, 0.85, 1.2);
    for (const [x, z] of [[3.4, -4.8], [4.8, -4.8]]) { town.tube('#dfe9ee', x, 0.3, z, 0.8, 3.0, { seg: 12 }); town.ball('#dfe9ee', x, 3.35, z, 0.8); } // vertical tanks
    for (const [x, z] of [[5.8, -5.8], [5.8, 5.8], [-5.8, 5.8]]) { town.tube('#33404f', x, 0.3, z, 0.09, 4.6, { seg: 6 }); town.box('#33404f', x, 4.9, z, 0.72, 0.3, 0.24, { ry: Math.atan2(-x, -z) }); town.ball('#fff', x, 4.85, z - Math.sign(z) * 0.2, 0.17, { lit: true }); }
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; town.ball('#ffd84d', cos(a) * 5.7, 0.85, sin(a) * 5.7, 0.11, { lit: true, line: false }); }
    for (let i = -4; i <= 4; i++) town.at(0, 0, 0, i * 0.2, () => { town.box(i % 2 ? '#1a1818' : '#ffd84d', 0, 0, 7.3, 0.98, 0.95, 0.12); });
    sign('ROCKET PAD 01', 0, 1.7, 7.45, 0, 4.6, 0.85, '#22304a', '#ffd84d'); town.box('#22304a', 0, 1.15, 7.36, 4.8, 1.0, 0.12); town.box('#33404f', 0, 0, 7.3, 0.16, 1.25, 0.16);
  });
  post(PAD.x, PAD.z, 6.1, 13);
  for (const [x, z] of [[5.8, -5.8], [5.8, 5.8], [-5.8, 5.8]]) post(PAD.x + x, PAD.z + z, 0.22, 4.8);
  town.at(-53.2, 0, -17.6, PI, () => { // launch desk
    town.box('#33404f', 0, 0, 0, 2.2, 0.95, 0.8); town.box('#22304a', 0, 0.95, -0.1, 2.3, 0.12, 0.95, { rx: 0.2 }); town.ball('#e5313f', 0.65, 1.2, 0.05, 0.17);
    town.box('#1d1a20', -0.5, 1.05, -0.2, 0.9, 0.6, 0.08, { rx: -0.2 }); town.box('#fff', -0.5, 1.1, -0.13, 0.78, 0.46, 0.05, { rx: -0.2, lit: true });
  });
  block(-53.2, -17.6, 2.4, 1, 1.2);
  lamp(-49.9, -18.4);

  /* the lake cafe: wood, glass and a tree growing through the roof */
  town.at(10.6, 0, 30.5, -PI / 2, () => {
    town.box('#b9a48e', 0, 0, 0, 7.8, 0.22, 6); town.box('#a4703f', 0, 0, 4.3, 7.8, 0.16, 2.8);
    for (let i = 0; i < 9; i++) town.box(i % 2 ? '#8a5a3c' : '#96643f', -3.2 + i * 0.8, 0.22, 0, 0.8, 3.4, 5.4, { line: false });
    town.box('#5d3a26', 0, 0.22, 0, 7.3, 3.42, 5.3);
    for (const x of [-2.1, 2.1]) { town.box('#fff4e2', x, 0.7, 2.72, 2.7, 2.3, 0.1); town.box('#fff', x, 0.8, 2.76, 2.5, 2.1, 0.1, { lit: true }); for (const q of [-0.62, 0.62]) town.box('#5d3a26', x + q, 0.8, 2.82, 0.08, 2.1, 0.05, { line: false }); town.box('#5d3a26', x, 1.85, 2.82, 2.5, 0.08, 0.05, { line: false }); }
    town.box('#2f7d5b', 0, 0.22, 2.75, 1.2, 2.3, 0.14); town.box('#fff', 0, 1.1, 2.8, 0.7, 1.1, 0.1, { lit: true });
    town.box('#2f7d5b', 0, 2.55, 2.82, 2.7, 0.62, 0.1);
    sign('ANDAR CAFE HAI · E DABAO', 0, 2.86, 2.9, 0, 2.6, 0.54, '#2f7d5b', '#ffe9b8');
    town.box('#4c9a4f', 0, 3.6, 0.2, 8.1, 0.45, 6.3); // a planted roof
    for (let i = 0; i < 22; i++) { const a = i * 2.4; town.ball(['#5da85c', '#4c9a4f', '#7fbf5a', '#6fae4d'][i % 4], sin(a) * 3.6, 4 + (i % 3) * 0.1, cos(a * 1.3) * 2.7 + 0.2, 0.42 + (i % 4) * 0.1, { line: i % 3 === 0 }); }
    for (let i = 0; i < 15; i++) { const h = 0.4 + (i * 7 % 5) * 0.22; town.box(i % 2 ? '#4c9a4f' : '#6fae4d', -3.7 + i * 0.53, 3.65 - h, 3.3, 0.2, h, 0.1, { line: false }); if (i % 3 === 0) town.ball('#ff8fc0', -3.7 + i * 0.53, 3.6 - h, 3.36, 0.12, { line: false }); }
    town.tube('#7a5040', -2.2, 3.6, -1, 0.26, 2, { seg: 7 }); town.ball('#5da85c', -2.2, 6.3, -1, 1.5); town.ball('#6fae4d', -1.2, 5.8, -0.5, 0.95); town.ball('#4c9a4f', -3.2, 5.8, -1.3, 1);
    town.box('#5d3a26', 0, 4.05, 3.2, 4.3, 1.05, 0.16); sign('Jheel Cafe', 0, 4.58, 3.3, 0, 4, 0.9, '#2f5d46', '#ffe9b8', { font: '800 {}px "Baloo 2", sans-serif', fill: 0.8 });
    for (const [x, c] of [[-2.7, '#f2672a'], [2.7, '#19a974']]) {
      town.tube('#7a5040', x, 0.16, 4.3, 0.06, 2.6, { seg: 6 }); town.cone(c, x, 2.4, 4.3, 1.5, 0.7, { seg: 8 });
      town.tube('#8a5a3c', x, 0.85, 4.3, 0.55, 0.1, { seg: 12 });
      for (const s of [-1, 1]) { town.box('#8a5a3c', x + s * 1.05, 0.16, 4.3, 0.55, 0.55, 0.55); town.box('#8a5a3c', x + s * 1.3, 0.7, 4.3, 0.08, 0.6, 0.55); }
      town.tube('#fffaf0', x + 0.2, 0.95, 4.35, 0.09, 0.16, { seg: 7, line: false });
    }
    for (const x of [-3.9, -1.1, 1.1, 3.9]) { town.box('#7a5040', x, 0, 5.65, 0.8, 0.5, 0.4); for (const q of [-0.22, 0, 0.22]) town.ball(q ? '#5da85c' : '#ffd84d', x + q, 0.62, 5.65, 0.22, { line: false }); }
    for (let i = 0; i <= 12; i++) town.ball('#fff', -3.8 + i * 0.63, 3.3 - sin(i / 12 * PI) * 0.5, 5.4, 0.08, { lit: true });
    for (const x of [-3.9, 3.9]) town.tube('#5d3a26', x, 0, 5.4, 0.07, 3.35, { seg: 6 });
  });
  block(10.6, 30.5, 5.6, 7.5, 5);
  for (const z of [27.8, 33.2]) post(6.3, z, 1.15, 1);
};
