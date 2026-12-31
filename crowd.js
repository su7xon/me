/* Instagram followers. One dot is one follower: they gather as the Instagram icon,
   then fly out into a rising graph while the number rolls up. Tap to change the shape,
   move the pointer through to push the dots around. Once the graph is still, a small
   pixel climber walks up it, cheers at the top, slides back down and starts again. */
(function () {
  'use strict';
  const root = document.getElementById('followers');
  const canvas = root && root.querySelector('.crowd__canvas');
  const ctx = canvas && canvas.getContext('2d');
  if (!ctx) return;

  const N = 17000, BANDS = 28;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const numberEl = root.querySelector('.crowd__n');
  const button = root.querySelector('.crowd__next');
  const X = new Float32Array(N), Y = new Float32Array(N);   // where a dot is heading right now
  const FX = new Float32Array(N), FY = new Float32Array(N); // where this move began
  const TX = new Float32Array(N), TY = new Float32Array(N); // where it ends
  const OX = new Float32Array(N), OY = new Float32Array(N); // pushed aside by the pointer
  const VX = new Float32Array(N), VY = new Float32Array(N);
  const LAG = new Float32Array(N), BOW = new Float32Array(N);
  let W = 0, H = 0, dpr = 1, dot = 1.6, shape = 'icon', started = false, visible = false;
  let raf = 0, moveStart = 0, moveFor = 0, moving = false, timer = 0;
  const mouse = { x: -999, y: -999, on: false };

  // purple, pink, then the orange used across the site
  const stops = [[150, 78, 222], [221, 48, 125], [242, 103, 42]];
  const colours = Array.from({ length: BANDS }, (_, i) => {
    const t = (i / (BANDS - 1)) * 2, a = stops[Math.min(1, t | 0)], b = stops[Math.min(1, t | 0) + 1], f = t - Math.min(1, t | 0);
    return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',')})`;
  });

  /* ---------- Shapes: each returns N points, sorted left to right ---------- */
  const narrow = () => W < 760;
  // The free area for the icon and the lettering: right of the heading, or under it on phones
  const area = () => (narrow() ? { x: W / 2, y: H * 0.7, s: Math.min(W * 0.72, H * 0.42) } : { x: W * 0.72, y: H * 0.54, s: Math.min(W * 0.36, H * 0.66) });

  function fromDrawing(draw) {
    const off = document.createElement('canvas');
    off.width = Math.round(W); off.height = Math.round(H);
    const c = off.getContext('2d', { willReadFrequently: true });
    draw(c);
    const px = c.getImageData(0, 0, off.width, off.height).data, on = [];
    for (let i = 3, p = 0; i < px.length; i += 4, p++) if (px[i] > 128) on.push(p);
    const pts = [];
    // even steps through the filled pixels plus a little jitter, so no clumps
    for (let i = 0; i < N && on.length; i++) {
      const p = on[Math.floor(((i + Math.random()) / N) * on.length)];
      pts.push([(p % off.width) + Math.random(), Math.floor(p / off.width) + Math.random()]);
    }
    return pts;
  }
  const curve = (u) => 0.05 + 0.1 * u + 0.85 * Math.pow(u, 3.1) + 0.012 * Math.sin(u * 21) * (1 - u);
  const graphTall = () => H * (narrow() ? 0.52 : 0.86);
  const shapes = {
    icon: () => fromDrawing((c) => {
      const { x, y, s } = area(), r = s / 2, w = s * 0.095;
      c.lineWidth = w;
      c.beginPath(); c.roundRect(x - r + w / 2, y - r + w / 2, s - w, s - w, s * 0.26); c.stroke();
      c.beginPath(); c.arc(x, y, s * 0.215, 0, 7); c.stroke();
      c.beginPath(); c.arc(x + s * 0.265, y - s * 0.265, s * 0.062, 0, 7); c.fill();
    }),
    word: () => fromDrawing((c) => {
      const { x, y, s } = area(), wide = narrow() ? W * 0.88 : W * 0.46;
      c.font = '800 100px Onest, sans-serif';
      c.font = `800 ${Math.min((100 * wide) / c.measureText('17K+').width, s)}px Onest, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('17K+', x, y);
    }),
    graph: () => {
      const pts = [], tall = graphTall();
      while (pts.length < N) {
        const u = Math.random(), h = curve(u);
        if (Math.random() > 0.22 + 0.78 * h) continue; // taller parts hold more dots
        const depth = Math.random() < 0.2 ? Math.random() * 0.012 : Math.pow(Math.random(), 1.7) * h; // dense along the line
        pts.push([u * (W + 8) - 4, H - (h - Math.min(depth, h)) * tall]);
      }
      return pts;
    },
  };
  function aim(name) {
    const pts = shapes[name]().sort((a, b) => a[0] - b[0]);
    for (let i = 0; i < N; i++) { const p = pts[i] || [W / 2, H / 2]; TX[i] = p[0]; TY[i] = p[1]; }
  }

  /* ---------- Motion ---------- */
  const ease = (t) => (t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2);
  function go(name, ms) {
    shape = name; climber.leave();
    FX.set(X); FY.set(Y);
    aim(name);
    for (let i = 0; i < N; i++) { LAG[i] = (i / N) * 0.3 + Math.random() * 0.16; BOW[i] = (Math.random() - 0.5) * Math.min(W, H) * 0.34; }
    moveStart = performance.now(); moveFor = ms; moving = true;
    wake();
  }
  function settle(name) {
    shape = name; moving = false;
    aim(name); X.set(TX); Y.set(TY); OX.fill(0); OY.fill(0); VX.fill(0); VY.fill(0);
    paint();
    if (name === 'graph') climber.arrive(); else climber.leave();
  }
  function step(now) {
    let busy = false;
    if (moving) {
      const t = (now - moveStart) / moveFor;
      for (let i = 0; i < N; i++) {
        const k = Math.max(0, Math.min(1, (t - LAG[i]) / 0.54)), e = ease(k), bow = Math.sin(Math.PI * e) * BOW[i];
        const dx = TX[i] - FX[i], dy = TY[i] - FY[i], d = Math.hypot(dx, dy) || 1;
        X[i] = FX[i] + dx * e - (dy / d) * bow;
        Y[i] = FY[i] + dy * e + (dx / d) * bow;
      }
      if (t < 1) busy = true;
      else { moving = false; if (shape === 'graph') climber.arrive(); }
    }
    const R = narrow() ? 60 : 95;
    for (let i = 0; i < N; i++) {
      if (mouse.on) {
        const dx = X[i] + OX[i] - mouse.x, dy = Y[i] + OY[i] - mouse.y, q = dx * dx + dy * dy;
        if (q < R * R) { const d = Math.sqrt(q) || 1, f = (1 - d / R) * 3.2; VX[i] += (dx / d) * f; VY[i] += (dy / d) * f; }
      }
      if (VX[i] || VY[i] || OX[i] || OY[i]) {
        VX[i] = (VX[i] - OX[i] * 0.03) * 0.86; VY[i] = (VY[i] - OY[i] * 0.03) * 0.86;
        OX[i] += VX[i]; OY[i] += VY[i];
        if (Math.abs(VX[i]) + Math.abs(VY[i]) + Math.abs(OX[i]) + Math.abs(OY[i]) < 0.08) VX[i] = VY[i] = OX[i] = OY[i] = 0;
        else busy = true;
      }
    }
    return busy;
  }
  function paint() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (let i = 0, band = -1; i < N; i++) {
      const b = Math.floor((i / N) * BANDS);
      if (b !== band) { band = b; ctx.fillStyle = colours[b]; }
      ctx.fillRect(X[i] + OX[i], Y[i] + OY[i], dot, dot);
    }
  }
  function frame(now) {
    raf = 0;
    const busy = step(now);
    paint();
    if (busy) wake();
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  /* ---------- The pixel climber ---------- */
  const climber = (() => {
    const el = root.querySelector('.crowd__climber'), c = el.getContext('2d');
    const INK = '#231d1f', SKIN = '#c98d63', TEE = '#ffd23f', JEANS = '#2f4a8a', SHOE = '#e5313f', BAG = '#f2672a', EDGE = '#fffaf0';
    // Every pose is a list of [colour, x, y, width, height] on a 16 by 20 grid, facing right
    const head = (y) => [[INK, 4, y, 8, 3], [INK, 3, y + 1, 2, 5], [SKIN, 5, y + 3, 7, 4], [INK, 5, y + 3, 1, 2], [INK, 10, y + 4, 1, 2], [SKIN, 12, y + 5, 1, 1]];
    const body = (y) => [[BAG, 2, y + 7, 3, 5], [TEE, 5, y + 7, 6, 6]];
    const legs = {
      a: [[JEANS, 4, 13, 3, 3], [JEANS, 3, 15, 2, 3], [SHOE, 2, 18, 3, 2], [JEANS, 8, 13, 3, 3], [JEANS, 10, 15, 2, 3], [SHOE, 10, 18, 4, 2]],
      b: [[JEANS, 6, 13, 4, 5], [SHOE, 6, 18, 4, 2]],
      c: [[JEANS, 5, 13, 3, 5], [SHOE, 5, 18, 4, 2], [JEANS, 8, 13, 4, 2], [JEANS, 10, 14, 2, 2], [SHOE, 10, 16, 3, 2]],
      stand: [[JEANS, 5, 13, 2, 5], [JEANS, 9, 13, 2, 5], [JEANS, 5, 13, 6, 2], [SHOE, 5, 18, 3, 2], [SHOE, 9, 18, 3, 2]],
      sit: [[JEANS, 5, 16, 7, 3], [SHOE, 12, 15, 2, 4]],
    };
    const POSES = {
      walk0: [...head(0), ...body(0), ...legs.a, [SKIN, 10, 9, 3, 2]],
      walk1: [...head(1), ...body(0), ...legs.b, [SKIN, 7, 9, 2, 3]],
      walk2: [...head(0), ...body(0), ...legs.c, [SKIN, 5, 10, 2, 3]],
      walk3: [...head(1), ...body(0), ...legs.b, [SKIN, 7, 9, 2, 3]],
      climb0: [...head(1), ...body(0), ...legs.c, [SKIN, 11, 8, 4, 2], [SKIN, 13, 3, 2, 6]],
      climb1: [...head(0), ...body(0), ...legs.stand, [SKIN, 11, 9, 4, 2]],
      cheer0: [...head(0), ...body(0), ...legs.stand, [SKIN, 1, 2, 2, 6], [SKIN, 3, 7, 2, 2], [SKIN, 13, 2, 2, 6], [SKIN, 11, 7, 2, 2]],
      cheer1: [...head(0), ...body(0), ...legs.stand, [SKIN, 1, 7, 4, 2], [SKIN, 11, 7, 4, 2]],
      slide: [...head(3), ...body(3), ...legs.sit, [SKIN, 1, 5, 2, 5], [SKIN, 13, 5, 2, 5], [SKIN, 11, 10, 2, 2]],
    };
    let drawn = '', mode = 'off', u = 0, trip = 0, since = 0, last = 0, id = 0, size = 4, px = 0, py = 0;
    function draw(name) {
      if (name === drawn) return;
      drawn = name;
      c.clearRect(0, 0, 18, 22);
      c.fillStyle = EDGE; // a light edge keeps the figure clear of the dots in both themes
      for (const [, x, y, w, h] of POSES[name]) { c.fillRect(x, y + 1, w + 2, h); c.fillRect(x + 1, y, w, h + 2); }
      for (const [col, x, y, w, h] of POSES[name]) { c.fillStyle = col; c.fillRect(x + 1, y + 1, w, h); }
    }
    const line = (at) => H - curve(Math.max(0, at)) * graphTall();
    const slope = (at) => (line(at - 0.01) - line(at + 0.01)) / (0.02 * W); // 1 means 45 degrees
    function place(lift, flip, turn) {
      // on steep parts the figure hangs to the left of the line, with the wall in front of it
      const steep = Math.min(1, Math.max(0, slope(u) - 0.5));
      px = u * W - size * (9 + steep * 4); py = line(u) - size * 20.6 - lift;
      el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) rotate(${turn.toFixed(1)}deg) scaleX(${flip})`;
    }
    function fit() {
      size = narrow() ? 3 : 4;
      el.style.width = `${18 * size}px`; el.style.height = `${22 * size}px`;
    }
    const top = () => (narrow() ? 0.9 : 0.83); // on wide screens it stops before the light cord
    function tick(now) {
      id = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now; since += dt;
      if (mode === 'up') {
        const s = slope(u), run = (Math.max(W / 14, 48) * dt) / Math.hypot(1, s);
        u += run / W; trip += run * Math.hypot(1, s);
        const beat = Math.floor(trip / (size * 4));
        draw(s > 0.75 ? `climb${beat % 2}` : `walk${beat % 4}`);
        place(0, 1, 0);
        if (u >= top()) { u = top(); mode = 'cheer'; since = 0; }
      } else if (mode === 'cheer') {
        const hop = Math.abs(Math.sin(since * 7));
        draw(hop > 0.35 ? 'cheer0' : 'cheer1');
        place(hop * size * 4, 1, 0);
        if (since > 2.7) { mode = 'down'; since = 0; }
      } else if (mode === 'down') {
        const s = slope(u);
        u -= (Math.min(1, since * 1.4) * (0.13 + 0.16 * Math.min(1.5, Math.max(0, s))) * dt) ;
        draw('slide');
        place(0, -1, -Math.atan(s) * 40);
        if (u < -0.05) { mode = 'up'; since = 0; }
      }
      wake();
    }
    function wake() {
      if (id || still || !visible || mode === 'off') return;
      if (performance.now() - last > 100) last = performance.now();
      id = requestAnimationFrame(tick);
    }
    return {
      wake,
      arrive() {
        fit();
        el.getAnimations().forEach((a) => a.cancel());
        el.style.opacity = 1;
        if (still) { u = top(); draw('cheer0'); place(0, 1, 0); return; }
        if (mode === 'off') { mode = 'up'; u = -0.04; trip = 0; since = 0; place(0, 1, 0); }
        wake();
      },
      leave() { // the ground goes, so down it falls
        if (el.style.opacity !== '1') return;
        mode = 'off'; cancelAnimationFrame(id); id = 0;
        el.style.opacity = 0;
        if (!still) el.animate([{ opacity: 1, transform: el.style.transform }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: `translate3d(${px}px, ${H + 40}px, 0) rotate(200deg)` }], { duration: 750, easing: 'cubic-bezier(0.5, 0, 0.9, 0.5)' });
      },
    };
  })();

  /* ---------- The rolling number ---------- */
  const digits = [], marks = [];
  let rolled = false;
  if (!still && numberEl.animate) {
    const text = numberEl.textContent.trim();
    numberEl.textContent = '';
    let place = 0;
    for (const ch of text) {
      const col = document.createElement('span');
      col.className = 'crowd__col';
      if (/\d/.test(ch)) {
        const strip = document.createElement('span'), last = place * 10 + Number(ch); // later digits spin further, and all start blank
        strip.className = 'crowd__strip';
        for (let i = 0; i <= last; i++) { const s = document.createElement('span'); s.textContent = i ? i % 10 : '\u00a0'; strip.append(s); }
        col.append(strip); digits.push({ strip, last }); place++;
      } else { col.textContent = ch; col.style.opacity = 0; marks.push(col); }
      numberEl.append(col);
    }
  }
  const roll = () => {
    if (rolled) return;
    rolled = true;
    marks.forEach((m) => m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 500, fill: 'forwards' }));
    digits.forEach(({ strip, last }, i) => strip.animate(
    [{ transform: 'translateY(0)' }, { transform: `translateY(${-last}em)` }],
    { duration: 2300 + i * 180, easing: 'cubic-bezier(0.2, 0.3, 0.1, 1)', fill: 'forwards' }));
  };

  /* ---------- Wiring ---------- */
  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || (w === W && Math.abs(h - H) < 2)) return;
    W = w; H = h;
    dpr = Math.min(devicePixelRatio || 1, narrow() ? 2 : 1.5);
    dot = narrow() ? 1.1 : W > 1500 ? 2 : 1.7;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    if (started || still) settle(shape);
    else for (let i = 0; i < N; i++) { X[i] = (i / N) * W; Y[i] = H + 10 + Math.random() * H * 0.3; } // waiting below the edge
  }
  if (still) shape = 'graph';
  resize();
  new ResizeObserver(resize).observe(root);

  function toGraph() { timer = 0; go('graph', 2600); }
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && (moving || mouse.on)) wake();
    climber.wake();
    if (visible && e.intersectionRatio > 0.2) roll(); // as soon as the heading is on screen
    if (visible && !started && !still && e.intersectionRatio > 0.45) {
      started = true;
      go('icon', 2000);
      timer = setTimeout(toGraph, 2700);
    }
  }, { threshold: [0, 0.25, 0.5] }).observe(root);

  const order = ['graph', 'word', 'icon'];
  button.addEventListener('click', () => {
    if (timer) { clearTimeout(timer); toGraph(); return; }
    const next = order[(order.indexOf(shape) + 1) % order.length];
    if (still) settle(next); else { started = true; go(next, 1900); }
  });
  if (!still) {
    root.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = true;
      wake();
    }, { passive: true });
    for (const type of ['pointerleave', 'pointercancel']) root.addEventListener(type, () => { mouse.on = false; });
    root.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') mouse.on = false; });
  }
})();
