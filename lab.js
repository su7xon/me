/* ==========================================================================
   Lights-out torch, hidden notes, terminal and hall of wins
   ========================================================================== */
(function () {
  'use strict';

  const { openRoom } = window.PORTFOLIO;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const root = document.documentElement;
  const goTo = (sel) => $(sel).scrollIntoView({ behavior: still ? 'auto' : 'smooth' });

  /* ------------------------------------------------------------------------
     TORCH: pulling the cord to dark puts the lights out
     ------------------------------------------------------------------------ */
  const NOTES = [
    { at: '#home', key: 'home', label: 'cup', text: 'SGU Hack X, October 2026: 36 hours non-stop, and Team Buzz Bizz went home with ₹11,000.', art: '<path d="M20 12h24v14a12 12 0 0 1-24 0zM20 16h-8c0 10 4 13 9 13M44 16h8c0 10-4 13-9 13M32 38v10M22 52h20"/>' },
    { at: '#works', key: 'doors', label: 'quote', text: 'From my GitHub bio: "AI can\'t replace thinking, it can only replace typing."', art: '<path d="M10 14h44v28H30L18 54V42h-8zM20 24h24M20 32h15"/>' },
    { at: '#board', key: 'board', label: 'bulb', text: 'Smart India Hackathon 2025: the finals were in Chennai, at Sri Sai Ram Engineering College.', art: '<path d="M24 42c0-6-8-9-8-19a16 16 0 0 1 32 0c0 10-8 13-8 19zM25 49h14M28 55h8M32 42V28M26 24l6 5 6-5"/>' },
    { at: '.about-bento', key: 'bento', label: 'date', text: 'I opened my GitHub account on 16 April 2025.', art: '<path d="M10 14h44v40H10zM10 25h44M21 8v11M43 8v11M24 40l6 6 11-13"/>' },
    { at: '#about', key: 'story', label: 'rupee', text: 'Startup Genesis, May 2025: runner-up, with a very large cheque for ₹3,000.', art: '<circle cx="32" cy="32" r="23"/><path d="M23 21h18M23 29h18M28 21c12 0 12 15 0 15h-4l14 12"/>' }
  ];
  const found = new Set();
  const dark = $('#torchDark');
  const pill = $('#torchPill');
  const note = $('#torchNote');
  let torch = false;
  let noteTimer = 0;
  let mx = innerWidth / 2, my = innerHeight * 0.4, x = mx, y = my, raf = 0;

  function moveTorch() {
    const k = still ? 1 : 0.2;
    x += (mx - x) * k;
    y += (my - y) * k;
    dark.style.transform = `translate3d(${(x - innerWidth).toFixed(1)}px,${(y - innerHeight).toFixed(1)}px,0)`;
    raf = Math.abs(mx - x) + Math.abs(my - y) > 0.3 ? requestAnimationFrame(moveTorch) : 0;
  }
  function aim(e) {
    if (!torch) return;
    mx = e.clientX;
    my = e.clientY;
    if (!raf) raf = requestAnimationFrame(moveTorch);
  }
  window.addEventListener('pointermove', aim, { passive: true });
  window.addEventListener('pointerdown', aim, { passive: true });
  window.addEventListener('touchmove', (e) => aim(e.touches[0]), { passive: true }); // keeps following while the page scrolls

  function paintPill() {
    const isDark = root.dataset.mode === 'dark';
    pill.hidden = !isDark;
    $('#torchBtn').textContent = torch ? 'Put the torch away' : 'Use the torch';
    $('#torchCount').textContent = torch ? `${found.size} of ${NOTES.length} hidden notes found` : '';
  }
  function setTorch(on) {
    torch = on;
    root.classList.toggle('torch', on);
    if (!on) note.hidden = true;
    else moveTorch();
    paintPill();
  }
  function setLights(mode, withTorch) {
    if (root.dataset.mode !== mode) window.PORTFOLIO.toggleTheme();
    setTorch(mode === 'dark' && withTorch);
  }
  window.addEventListener('lights', (e) => setTorch(e.detail === 'dark'));
  $('#torchBtn').addEventListener('click', () => setTorch(!torch));

  function say(text) {
    note.textContent = text;
    note.hidden = false;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { note.hidden = true; }, 7000);
    if (!still) note.animate([{ opacity: 0, translate: '0 16px' }, { opacity: 1, translate: '0 0' }], { duration: 350, easing: 'ease-out' });
  }
  function confetti() {
    if (still) return;
    for (let i = 0; i < 70; i++) {
      const c = document.createElement('i');
      c.className = 'bit';
      c.style.background = ['#f2672a', '#d9a94e', '#f4f0eb', '#7a8670'][i % 4];
      document.body.appendChild(c);
      const a = Math.random() * Math.PI * 2;
      const d = 180 + Math.random() * 420;
      c.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 160}px) rotate(${d}deg)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${Math.cos(a) * d * 1.2}px,${innerHeight * 0.7}px) rotate(${d * 3}deg)`, opacity: 0 }
      ], { duration: 1800 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => c.remove();
    }
  }
  NOTES.forEach((n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `glow glow--${n.key}`;
    b.setAttribute('aria-label', `Hidden note: ${n.label}`);
    b.innerHTML = `<svg viewBox="0 0 64 64" aria-hidden="true">${n.art}</svg>`;
    b.addEventListener('click', () => {
      const fresh = !found.has(n.key);
      found.add(n.key);
      b.classList.add('found');
      paintPill();
      if (fresh && found.size === NOTES.length) {
        say(`${n.text} That was the last one. Mention it when you write to me.`);
        confetti();
      } else say(n.text);
    });
    $(n.at).appendChild(b);
  });
  paintPill();

  /* ------------------------------------------------------------------------
     HALL OF WINS: scrolling walks through a row of arched rooms, one win each
     ------------------------------------------------------------------------ */
  (function hall() {
    const section = $('#wins');
    const stage = $('.hall__stage', section);
    const items = $$('.hall__list li', section).map((el) => ({ photos: $('.hall__photos', el), text: $('.hall__text', el) }));
    if (still) return; // stays a plain, readable list
    section.classList.add('is-live');

    const canvas = $('.hall__rooms', section);
    const ctx = canvas.getContext('2d');
    const intro = $('.hall__intro', section);
    const dots = $$('.hall__nav button', section);
    const WALLS = ['#1a1818', '#22304a', '#4a2f3d', '#434f3c', '#8a3f1d', '#1d4346', '#5a2a22', '#2b2350', '#1a1818'];
    const D = 1700;      // distance between rooms
    const P = 1000;      // perspective
    const STOPS = items.length;
    let span = 1, stale = true, last = 0;
    let W = 0, H = 0, small = false, cam = 0, px = 0, py = 0, tx = 0, ty = 0;

    function size() {
      W = stage.clientWidth;
      H = stage.clientHeight;
      span = section.offsetHeight - H;
      stale = true;
      small = W < 760;
      const dpr = Math.min(1.5, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const ease = (t) => t * t * (3 - 2 * t);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    /* Linger in each room, stride between them */
    function target() {
      const p = clamp(-section.getBoundingClientRect().top / span, 0, 1) * STOPS;
      const i = Math.min(STOPS - 1, Math.floor(p));
      const f = p - i;
      return i + 0.12 * f + 0.88 * ease(clamp((f - 0.2) / 0.6, 0, 1));
    }

    function draw() {
      const vx = W / 2 - px * 70, vy = H * (small ? 0.46 : 0.5) - py * 36;
      ctx.fillStyle = '#0c0a0a';
      ctx.fillRect(0, 0, W, H);
      const half = small ? Math.max(210, W * 0.62) : 245, floor = H * (small ? 0.66 : 0.62), top = 190;
      const last = Math.min(WALLS.length - 1, Math.ceil(cam) + 4);
      for (let i = last; i >= 0; i--) {
        const z = (cam - i - 0.55) * D;        // wall i closes off room i
        if (z > P * 0.96) continue;
        const s = P / (P - z);
        const hw = half * s, fy = vy + floor * s, ay = vy - top * s + hw * 0.35;
        const arch = (grow) => {
          const w = hw + grow;
          ctx.moveTo(vx - w, fy);
          ctx.lineTo(vx - w, ay);
          ctx.arc(vx, ay, w, Math.PI, 0);
          ctx.lineTo(vx + w, fy);
          ctx.closePath();
        };
        ctx.fillStyle = 'rgba(8,6,6,0.3)';     // each room further back is darker
        ctx.fillRect(0, 0, W, H);
        ctx.beginPath();
        ctx.rect(0, 0, W, Math.max(0, fy));
        arch(0);
        ctx.fillStyle = WALLS[i];
        ctx.fill('evenodd');
        ctx.beginPath();
        arch(16 * s);
        arch(0);
        ctx.fillStyle = '#e8dfd2';
        ctx.fill('evenodd');
        if (fy < H) {
          ctx.fillStyle = WALLS[i];
          ctx.fillRect(0, fy, W, H - fy);
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.fillRect(0, fy, W, H - fy);
          /* light falling through the doorway onto the floor */
          const g = ctx.createLinearGradient(0, fy, 0, H);
          g.addColorStop(0, 'rgba(255,214,160,0.34)');
          g.addColorStop(1, 'rgba(255,214,160,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(vx - hw, fy);
          ctx.lineTo(vx + hw, fy);
          ctx.lineTo(vx + hw + (H - fy) * 1.1, H);
          ctx.lineTo(vx - hw - (H - fy) * 1.1, H);
          ctx.fill();
        }
      }
      if (small) {                              // keep captions readable over the doorway
        const g = ctx.createLinearGradient(0, H * 0.45, 0, H * 0.7);
        g.addColorStop(0, 'rgba(12,10,10,0)');
        g.addColorStop(1, 'rgba(12,10,10,0.8)');
        ctx.fillStyle = g;
        ctx.fillRect(0, H * 0.45, W, H * 0.55);
      }
    }

    function place() {
      const it = 1 - clamp(cam / 0.3, 0, 1);
      intro.style.opacity = it;
      intro.style.visibility = it ? '' : 'hidden';
      intro.style.transform = `scale(${1 + cam * 1.6})`;
      items.forEach((item, i) => {
        const d = cam - (i + 1);              // 0 = standing in front of it
        const on = d > -0.62 && d < 0.4;
        item.photos.style.visibility = item.text.style.visibility = on ? '' : 'hidden';
        if (!on) return;
        const side = small ? 0 : i % 2 ? 1 : -1;
        const s = P / (P - d * D);
        const seen = clamp((d + 0.5) / 0.16, 0, 1) * (i === STOPS - 1 ? 1 : 1 - clamp((d - 0.1) / 0.24, 0, 1));
        const x = side * W * 0.225 * s - px * 50 * s;
        const y = (small ? -H * 0.13 : 0) * s - py * 30 * s;
        item.photos.style.opacity = seen;
        item.photos.style.transform = `translate(-50%,-50%) translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) perspective(1100px) rotateY(${(side * d * 60 + px * 9).toFixed(2)}deg) rotateX(${(-py * 6).toFixed(2)}deg) scale(${s.toFixed(4)})`;
        const t = clamp(1 - Math.abs(d) / 0.24, 0, 1);
        item.text.style.opacity = ease(t);
        item.text.style.transform = `translate(-50%,-50%) translate3d(${(-side * W * (0.28 + (1 - t) * 0.08)).toFixed(1)}px,${(small ? H * 0.25 : 0).toFixed(1)}px,0)`;
      });
      const at = Math.round(cam) - 1;
      dots.forEach((b, i) => { b.toggleAttribute('data-on', i === at); });
    }

    let raf = 0, seenOnce = false;
    function frame(now) {
      const t = target();
      const dt = Math.min(50, now - last);
      last = now;
      if (!seenOnce) { cam = t; seenOnce = stale = true; }
      const lean = Math.abs(tx - px) + Math.abs(ty - py) > 0.0005;
      if (stale || lean || t !== cam) {            // nothing moved: keep the last picture
        stale = false;
        cam += (t - cam) * (1 - Math.exp(-dt / 90));
        if (Math.abs(t - cam) < 0.0004) cam = t;
        px += (tx - px) * (1 - Math.exp(-dt / 260));
        py += (ty - py) * (1 - Math.exp(-dt / 260));
        draw();
        place();
      }
      raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { seenOnce = false; raf = requestAnimationFrame(frame); }
    }).observe(section);
    new ResizeObserver(size).observe(stage);
    /* Decode the photos shortly before the hall arrives, so none of them lands mid-walk */
    const early = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      early.disconnect();
      $$('img', section).forEach((img) => { img.decoding = 'async'; img.decode().catch(() => {}); });
    }, { rootMargin: '100% 0px' });
    early.observe(section);
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      stage.addEventListener('pointermove', (e) => { tx = e.clientX / W - 0.5; ty = e.clientY / H - 0.5; });
      stage.addEventListener('pointerleave', () => { tx = ty = 0; });
    }
    window.addEventListener('tilt', (e) => { tx = e.detail.x; ty = e.detail.y; });
    const topOf = (i) => section.getBoundingClientRect().top + scrollY + ((section.offsetHeight - H) * (i + 1)) / STOPS;
    dots.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: topOf(i), behavior: 'smooth' })));
    size();
  })();

  /* ------------------------------------------------------------------------
     TERMINAL: commands, plus a small search over the site's own text for questions.
     Projects come from the AI and Web rooms in script.js.
     ------------------------------------------------------------------------ */
  const GH = 'https://github.com/su7xon';
  const PROJECTS = [...window.PORTFOLIO.rooms.ai.projects, ...window.PORTFOLIO.rooms.web.projects].filter((p) => p.url).map((p) => [p.name, p.short, p.url]);
  const WINS = [
    'Smart India Hackathon 2025: national finalist',
    'IDE Bootcamp, SGT University, April 2026: winner',
    'SGU Hack X, 36-hour national hackathon: won ₹11,000 with Team Buzz Bizz',
    'The GitHub cup: winner',
    'Startup Genesis 2025: runner-up',
    'Sandhaan Tech Fest: won the Web3 development event',
    'Revibe, Thapar Institute: winner'
  ];

  const term = $('#term');
  const log = $('#termLog');
  const input = $('#termInput');
  const history = [];
  let hIdx = 0;
  let opener = null;
  let hadScroll = '';                            // body overflow before opening, so a room underneath stays locked

  function print(text, cls, href) {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = text;
      p.appendChild(a);
    } else p.textContent = text;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }
  /* Leaving the terminal for somewhere else on the page also leaves a room it was opened from */
  const leave = (fn, keepRoom) => {
    const inRoom = !keepRoom && fn && !$('#roomOverlay').hidden;
    if (!inRoom) return closeTerm(fn);
    closeTerm(() => {
      let done = false;
      const go = () => { if (!done) { done = true; setTimeout(fn, 60); } };
      ['left', 'left-room'].forEach((n) => document.addEventListener(n, go, { once: true }));
      $('#roomBackBtn').click();
    });
  };

  /* A small retriever: the site's own text is cut into notes, a question is scored against
     each one (BM25), and only a real match is shown, with where it came from. No model, no server. */
  const STOP = new Set('a an and are as at be been by can could did do does for from had has have he her him his how i in is it its made make me my of on or so tell than that the their them they this to use used using was were what when where which who why will with would you your about ayush built build work works working worked project projects any please show give explain get aapne apne tumne tune me mein main kya kaise kaha kahan hai ho ka ki ke ko ne se kiya banaya bataya batao'.split(' '));
  const SAME = { __proto__: null, ltts: 'l&t', larsen: 'l&t', toubro: 'l&t', company: 'l&t', internship: 'intern', job: 'intern', image: 'photo', picture: 'photo', beach: 'sand', grain: 'sand', scraper: 'scrap', scraping: 'scrap', scrape: 'scrap', ontology: 'indra', globe: 'indra', degree: 'btech', college: 'btech', study: 'btech', studying: 'btech', education: 'btech', retrieval: 'rag', taxi: 'cab' };
  const words = (t) => (t.toLowerCase().replace(/b\.tech/g, 'btech').match(/l&t|[a-z0-9]+/g) || []).filter((w) => !STOP.has(w))
    .map((w) => SAME[w] || w).map((w) => SAME[w.replace(/s$/, '')] || (w.length > 3 ? w.replace(/(ies|s)$/, (m) => (m === 'ies' ? 'y' : '')) : w));
  const BROAD = new Set('hackathon win won award prize trophy tech stack skill language know repo github game town play'.split(' '));
  let notes = null;
  function readSite() {
    const out = [];
    const add = (from, text, extra = '') => out.push({ from, text, w: words(`${from} ${text} ${extra}`) });
    const rooms = window.PORTFOLIO.rooms;
    ['ai', 'web', 'app', 'uiux'].forEach((k) => rooms[k].projects.forEach((p) => {
      add(p.name, p.desc, `${p.name} ${p.cat} ${p.tags.join(' ')}`);
      if (p.how) add(`${p.name}, how it works`, `${p.how.join('. ')}.`, p.tags.join(' '));
    }));
    $$('.hall__list li').forEach((li) => add('Hall of wins', `${$('h3', li).textContent}: ${$('.hall__result', li).textContent}. ${$('.hall__text p:last-child', li).textContent}.`, 'hackathon win prize'));
    $$('.tl-item').forEach((el) => add('My story', `${$('h3', el).textContent}, ${$('.tl-item__sub', el).textContent}. ${$$('li', el).map((l) => l.textContent).join(' ')}`));
    add('Home', 'I am studying B.Tech CSE (AI & ML).', 'student btech year');
    const df = { __proto__: null };
    out.forEach((n) => new Set(n.w).forEach((w) => { df[w] = (df[w] || 0) + 1; }));
    const avg = out.reduce((a, n) => a + n.w.length, 0) / out.length;
    return { out, avg, idf: (w) => (df[w] ? Math.log(1 + (out.length - df[w] + 0.5) / (df[w] + 0.5)) : 0) };
  }
  function lookUp(q) {
    notes = notes || readSite();
    const ask = [...new Set(words(q))];
    if (!ask.length) return null;
    const best = notes.out.map((n) => {
      const hit = [];
      let score = 0;
      ask.forEach((w) => {
        const f = n.w.filter((x) => x === w).length;
        if (!f) return;
        hit.push(w);
        score += notes.idf(w) * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * n.w.length / notes.avg));
      });
      return { ...n, hit, score };
    }).sort((a, b) => b.score - a.score)[0];
    return best.hit.length / ask.length >= 0.5 ? best : null;   // half the question has to be in the note
  }
  function answer(q) {
    const hit = lookUp(q);
    if (!hit) return false;
    print(hit.text);
    print(`From: ${hit.from}. Best of ${notes.out.length} notes, matched on ${hit.hit.join(', ')}.`, 'dim');
    return true;
  }

  const COMMANDS = {
    help: { about: 'list the commands', run: () => Object.entries(COMMANDS).forEach(([k, c]) => { if (c.about) print(`${k.padEnd(10)}${c.about}`); }) },
    about: { about: 'who I am', run: () => print('Ayush, from Haldwani. B.Tech CSE (AI & ML) student and intern at L&T, previously SDE at Infotech. I build AI systems and full-stack products.') },
    projects: { about: 'things you can open', run: () => { PROJECTS.forEach((p, i) => print(`${i + 1}  ${p[0]}: ${p[1]}`, '', p[2])); print('Type "open 1" or click a name.', 'dim'); } },
    open: { run: (arg) => {
      const p = PROJECTS[Number(arg) - 1] || (arg && PROJECTS.find((q) => q[0].toLowerCase().includes(arg)));
      if (!p) return print(`Open which one? Try "open 1", up to ${PROJECTS.length}.`);
      print(`Opening ${p[0]}`, '', p[2]);
      window.open(p[2], '_blank', 'noopener');
    } },
    wins: { about: 'hackathons and prizes', run: () => { WINS.forEach((w) => print(w)); print('Type "hall" for the photos.', 'dim'); } },
    hall: { run: () => leave(() => goTo('#wins')) },
    skills: { about: 'what I work with', run: () => print('Python, RAG and embeddings, CNNs, agents, web scraping, React, Next.js, Node, TypeScript, React Native, Solidity, GraphQL, Figma, CI/CD.') },
    github: { about: 'my latest repos, live', run: async () => {
      const wait = print('Asking GitHub...', 'dim');
      try {
        const r = await fetch('https://api.github.com/users/su7xon/repos?sort=pushed&per_page=12');
        if (!r.ok) throw new Error(r.status);
        const repos = (await r.json()).filter((x) => !x.fork).slice(0, 6);
        wait.remove();
        repos.forEach((x) => print(`${x.name}${x.language ? ` (${x.language})` : ''}, pushed ${x.pushed_at.slice(0, 10)}`, '', `${GH}/${encodeURIComponent(x.name)}`));
      } catch (e) { wait.textContent = 'GitHub did not answer. The profile link still works:'; }
      print('github.com/su7xon', '', GH);
    } },
    room: { about: 'ai, web, app, uiux, graphic or photo', run: (arg) => {
      const key = { ai: 'ai', ml: 'ai', 'ai/ml': 'ai', web: 'web', app: 'app', ui: 'uiux', uiux: 'uiux', 'ui/ux': 'uiux', graphic: 'graphic', photo: 'photo' }[arg];
      if (!key) return print('Which room? Try "room ai", or web, app, uiux, graphic, photo.');
      leave(() => openRoom(key), true);
    } },
    town: { about: 'walk around Ayush का Nagar', run: () => leave(() => window.PORTFOLIO.town.enter()) },
    play: { run: () => COMMANDS.town.run() },
    torch: { about: 'turn the lights out', run: () => leave(() => setLights('dark', true)) },
    lights: { about: 'turn them back on', run: () => { setLights('light', false); print('Lights are on.'); } },
    contact: { about: 'email and WhatsApp', run: () => {
      print('ayushsinghop08@gmail.com', '', 'mailto:ayushsinghop08@gmail.com');
      print('WhatsApp +91 73022 03921', '', 'https://wa.me/917302203921');
    } },
    hire: { about: 'start a project with me', run: () => leave(() => $('.hero [data-open-hire]').click()) },
    clear: { about: 'empty the screen', run: () => log.replaceChildren() },
    exit: { about: 'close the terminal', run: () => leave() },
    sudo: { run: (arg) => (/hire/.test(arg) ? (print('Permission granted.'), setTimeout(COMMANDS.hire.run, 600)) : print('Nice try. Only "sudo hire ayush" works here.')) }
  };
  /* Plain questions are matched by keyword */
  const ASK = [
    [/contact|e-?mail|phone|whats ?app|number|call|reach/, 'contact'],
    [/hire|freelance|available|budget|price|cost/, 'hire'],
    [/hackathon|\bwin|won|sih|award|prize|troph/, 'wins'],
    [/repo|github|open.?source/, 'github'],
    [/project|built|portfolio|work|site/, 'projects'],
    [/skill|stack|tech|language|know/, 'skills'],
    [/game|town|nagar|play/, 'town'],
    [/dark|torch|night/, 'torch'],
    [/light/, 'lights'],
    [/where.*from|who (are|is) (you|he|she|this|ayush)|about (you|ayush)|^ayush|hello|^hi\b|^hey/, 'about'],
  ];

  function run(raw) {
    const line = raw.trim();
    if (!line) return;
    history.push(line);
    hIdx = history.length;
    print(line, 'cmd');
    const [name, ...rest] = line.toLowerCase().split(/\s+/);
    const arg = rest.join(' ');
    if (Object.hasOwn(COMMANDS, name)) return COMMANDS[name].run(arg);
    const low = line.toLowerCase();
    const direct = ASK.slice(0, 2).find(([re]) => re.test(low));   // contact and hiring go straight there
    if (direct) return COMMANDS[direct[1]].run('');
    const broad = words(low).every((w) => BROAD.has(w)) && ASK.find(([re]) => re.test(low));
    if (broad) return COMMANDS[broad[1]].run('');               // "what have you won?" wants the whole list
    if (answer(low)) return;
    const hit = ASK.find(([re]) => re.test(low));
    if (hit) return COMMANDS[hit[1]].run('');
    print(`That isn't in my notes, so I won't guess. Type "help" to see what I know.`);
  }

  function openTerm() {
    if (!term.hidden) return;
    opener = document.activeElement;
    term.hidden = false;
    hadScroll = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!log.childElementCount) {
      print("Hi, I'm a small search over everything on this site. Ask a question and I answer only from what is written here, or pick one below.");
    }
    input.focus();
    if (!still) $('.term__box').animate([{ opacity: 0, transform: 'translateY(40px) scale(0.97)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(0.22,1,0.36,1)' });
  }
  function closeTerm(after) {
    if (term.hidden) return;
    term.hidden = true;
    document.body.style.overflow = hadScroll;
    if (after) after();
    else if (opener) opener.focus({ preventScroll: true });
  }

  $('#termForm').addEventListener('submit', (e) => { e.preventDefault(); const v = input.value; input.value = ''; run(v); });
  $('#termChips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) run(b.textContent); });
  document.addEventListener('click', (e) => { if (e.target.closest('[data-ask-demo]')) openTerm(); });
  $$('[data-open-term]').forEach((b) => b.addEventListener('click', openTerm));
  $$('[data-close-term]').forEach((b) => b.addEventListener('click', () => closeTerm()));
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      hIdx = Math.max(0, Math.min(history.length, hIdx + (e.key === 'ArrowUp' ? -1 : 1)));
      input.value = history[hIdx] || '';
    } else if (e.key === 'Tab' && !e.shiftKey && input.value) {
      const m = Object.keys(COMMANDS).find((k) => k.startsWith(input.value.toLowerCase()));
      if (m && m !== input.value) { e.preventDefault(); e.stopPropagation(); input.value = m; }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (term.hidden) {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
      if ((e.key === '/' || e.key === '`') && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && document.body.style.overflow !== 'hidden') {
        e.preventDefault();
        openTerm();
      }
      return;
    }
    if (e.key === 'Escape') return closeTerm();
    if (e.key !== 'Tab') return;
    const f = $$('.term__box :is(button, input, a)');
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });
})();
