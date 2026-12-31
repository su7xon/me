/* ==========================================================================
   Ayush का Nagar, the way in: the button on the page, loading, buttons on screen,
   cards, map, keyboard and touch. The town itself is in game.js.
   Nothing heavy is fetched until somebody actually enters.
   ========================================================================== */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const door = $('#townEnter');
  if (!door) return;
  const touch = matchMedia('(pointer: coarse)').matches;
  const el = document.createElement('div');
  el.id = 'town';
  el.className = `town${touch ? ' town--touch' : ''}`;
  el.hidden = true;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', 'Ayush का Nagar, a town you can walk around');
  el.innerHTML = `
    <canvas class="town__view" tabindex="0" aria-label="The town. Walk with W A S D or the arrow keys, jump with space, open things with E."></canvas>
    <div class="town__load"><p>Ayush <span lang="hi">का</span> Nagar</p><span>Laying the roads</span><i><b></b></i></div>
    <div class="town__hud">
      <p class="town__cups" aria-live="polite"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3c0 4 2 5 4 5M17 5h4c0 4-2 5-4 5M12 15v4M8 21h8"/></svg><b id="townCount">0</b> of <span id="townTotal">7</span> cups</p>
      <div class="town__bar">
        <button type="button" data-do="map">Map</button>
        <button type="button" data-do="night" aria-pressed="false">Night</button>
        <button type="button" data-do="sound" aria-pressed="true">Sound</button>
        <button type="button" data-do="phone" aria-pressed="false">Phone</button>
        <button type="button" data-do="exit" id="townExit">Exit</button>
      </div>
    </div>
    <div class="town__hello" id="townHello">
      <p class="town__title">Seven cups are lost in this town. Can you find them all?</p>
      <p>${touch ? 'Drag on the left to walk, drag on the right to look around. The yellow taxi is yours to drive. Walk into the shops, the AI Lab, the lake cafe and three of the houses.' : '<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> to walk, <kbd>Shift</kbd> to run, <kbd>Space</kbd> to jump, drag to look around, <kbd>E</kbd> at a door takes you inside: the shops, the AI Lab, the lake cafe, three houses. The yellow taxi is yours to drive.'}</p>
    </div>
    <button type="button" class="town__use" id="townUse" hidden><kbd>E</kbd><span></span></button>
    <div class="town__stick" aria-hidden="true"><i></i></div>
    <button type="button" class="town__jump" aria-label="Jump">Jump</button>
    <div class="town__toast" role="status"></div>
    <div class="town__card" id="townCard" hidden></div>
    <div class="town__map" id="townMap" hidden>
      <div class="town__sheet">
        <button type="button" class="town__close" id="townMapClose">Close map</button>
        <div class="town__paper"></div>
      </div>
    </div>
    <div class="town__phone" id="townPhone" hidden>
      <div class="tp__frame">
        <div class="tp__notch"></div>
        <div class="tp__status"><span id="tpClock">--:--</span><span>5G ▂▄▆</span></div>
        <div class="tp__host" id="tpHost" hidden></div>
        <div class="tp__screen" id="tpScreen"></div>
        <div class="tp__minibar" id="tpMinibar" hidden>
          <span class="tp__now" id="tpMiniBarTitle"></span>
          <button type="button" class="tp__miniBtn" data-mini-toggle aria-label="Play or pause">⏸</button>
          <button type="button" class="tp__miniBtn" data-mini-stop aria-label="Close phone, keep music playing">✕</button>
        </div>
        <button type="button" class="tp__homebar" id="tpHomeBtn" aria-label="Phone home"><i></i></button>
      </div>
      <div class="tp__flash" id="tpFlash" aria-hidden="true"></div>
    </div>
    <div class="tp__pillrow"><button type="button" class="town__minipill" id="tpMini" hidden>🎵 <span id="tpMiniTitle"></span><span class="tp__ministop" data-ministop aria-label="Hide player, keep music playing">✕</span></button></div>`;
  document.body.append(el);
  const canvas = $('.town__view', el), load = $('.town__load', el), card = $('#townCard'), map = $('#townMap'), useBtn = $('#townUse'), toastBox = $('.town__toast', el), hello = $('#townHello');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let game = null, loading = null, mapPic = '', dot = [0, 0, 0], toastOff = 0, helloOff = 0, cardGo = null, backTo = 0;

  const script = (src) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error(src)); }; document.head.append(s); });
  async function pictures() {
    if (location.protocol !== 'file:') new Image().src = 'town/pics.webp'; // start early, game.js picks it up from the cache
    await script('town/pics.js');
    if (location.protocol === 'file:') await script('town/pics-local.js');
  }
  const breathe = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  const progress = (n, t) => { $('b', load).style.transform = `scaleX(${n})`; if (t) $('p + span', load).textContent = t; };

  async function build() {
    await Promise.all([window.THREE || script('town/three.min.js'), window.TOWN_PICS || pictures(), document.fonts ? Promise.all([document.fonts.load('800 40px "Baloo 2"', 'Ayush का Nagar'), document.fonts.load('700 40px Onest')]).catch(() => {}) : 0]);
    progress(0.55, 'Putting up the shops');
    if (!window.TOWN_ROOMS) await script('town/rooms.js');
    if (!window.TOWN_GAME) await script('town/game.js');
    await breathe();
    const g = window.TOWN_GAME({
      canvas, exit, mode, toast,
      fade(fn) { el.classList.add('is-moving'); setTimeout(() => { fn(); requestAnimationFrame(() => el.classList.remove('is-moving')); }, 230); },
      card: openCard,
      near(p) { useBtn.hidden = !p; if (p) { hello.classList.remove('on'); $('span', useBtn).textContent = `${p[0]} ${p[1]}`; } },
      dot(x, z, a) { dot = [x, z, a]; },
      found(w, n, all) {
        $('#townCount').textContent = n;
        toast(n === all ? 'All seven! The town is yours.' : `${w.name}`, n === all ? 'That is every win in the hall. Fireworks are on the house.' : `${w.result}. ${all - n} more to find.`, w.img);
        if (navigator.vibrate) navigator.vibrate(30);
      }
    });
    await g.ready;
    progress(0.85, 'Switching on the lamps');
    await breathe();
    g.warm();
    $('#townTotal').textContent = g.cups().length;
    progress(1);
    return g;
  }

  async function enter() {
    if (!el.hidden) return;
    backTo = scrollY;
    el.hidden = false;
    document.body.classList.add('in-town');
    document.body.style.overflow = 'hidden';
    canvas.focus({ preventScroll: true });
    if (!game) {
      load.hidden = false; load.classList.remove('is-done', 'is-stuck'); progress(0.12, 'Laying the roads');
      await breathe();
      try { game = await (loading = loading || build()); } catch (e) {
        console.error('Town failed to build:', e);
        loading = null;
        load.classList.add('is-stuck');
        $('p + span', load).textContent = 'The town could not open on this device. Everything in it is also on the page.';
        return;
      }
    }
    if (el.hidden) return; // left while it was loading
    setNight(false); // always morning on arrival, whatever the site's own light mode is
    game.pause(false);
    game.start();
    load.classList.add('is-done');
    clearTimeout(helloOff);
    hello.classList.add('on');
    helloOff = setTimeout(() => hello.classList.remove('on'), 9000);
  }
  function exit(where) {
    if (el.hidden) return;
    if (game) game.stop();
    closeCard(); closeMap(); closePhone(true);
    el.hidden = true;
    hello.classList.remove('on');
    document.body.classList.remove('in-town');
    document.body.style.overflow = '';
    if (typeof where === 'string' && where[0] === '#') $(where).scrollIntoView({ behavior: 'instant' });
    else if (typeof where === 'string') window.PORTFOLIO.openRoom(where);
    else { window.scrollTo({ top: backTo, behavior: 'instant' }); door.focus({ preventScroll: true }); }
  }

  function mode(driving) {
    $('.town__jump', el).textContent = driving ? 'Horn' : 'Jump';
    if (driving) { useBtn.hidden = false; $('span', useBtn).textContent = 'Get out'; toast('You are driving the DoorWay taxi', touch ? 'Push the stick to go. Pull it back to brake.' : 'W to go, S to brake, Space for the horn.'); }
  }
  function toast(title, text, img) {
    toastBox.innerHTML = `${img ? `<img src="${esc(img)}" alt="" />` : ''}<div><b>${esc(title)}</b><span>${esc(text)}</span></div>`;
    toastBox.classList.add('on');
    hello.classList.remove('on');
    clearTimeout(toastOff);
    toastOff = setTimeout(() => toastBox.classList.remove('on'), 4600);
  }

  /* --- card --- */
  function openCard(c) {
    const art = c.img ? `<img src="${esc(c.img)}" alt="" />` : c.art ? window.PORTFOLIO.art[c.art] : '';
    cardGo = c.go ? c.go[1] : null;
    card.innerHTML = `
      ${art ? `<div class="town__pic${c.tall ? ' is-tall' : ''}">${art}</div>` : ''}
      <div class="town__info">
        <p class="town__kick">${esc(c.kicker)}</p>
        <h3>${esc(c.title)}</h3>
        ${c.text ? `<p>${esc(c.text)}</p>` : ''}
        ${c.bullets ? `<ul class="town__points">${c.bullets.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : ''}
        ${c.list ? `<dl>${c.list.map(([a, b]) => `<div><dt>${esc(b)}</dt><dd>${esc(a)}</dd></div>`).join('')}</dl>` : ''}
        ${c.tags ? `<ul class="town__tags">${c.tags.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        <div class="town__links">
          ${(c.links || []).map(([t, u], i) => `<a class="town__btn${i ? ' is-plain' : ''}" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('')}
          ${c.go ? `<button type="button" class="town__btn${(c.links || []).length ? ' is-plain' : ''}" data-go>${esc(c.go[0])}</button>` : ''}
          <button type="button" class="town__btn is-plain" id="townCardClose">Keep walking</button>
        </div>
      </div>`;
    card.hidden = false;
    card.scrollTop = 0;
    game.pause(true);
    hello.classList.remove('on');
    toastBox.classList.remove('on');
    card.querySelector('.town__links > *').focus({ preventScroll: true });
  }
  function closeCard() {
    if (card.hidden) return;
    card.hidden = true;
    if (game) game.pause(false);
    canvas.focus({ preventScroll: true });
  }
  card.addEventListener('click', (e) => {
    if (e.target.closest('#townCardClose')) closeCard();
    else if (e.target.closest('[data-go]') && cardGo) cardGo();
  });

  /* --- map: a photo of the town from above --- */
  const pct = (v) => Math.max(0, Math.min(100, (v + 68) / 136 * 100)).toFixed(2);
  function openMap() {
    if (!game || !card.hidden) return;
    if (!mapPic) mapPic = game.overhead(1024);
    game.pause(true);
    hello.classList.remove('on');
    $('.town__paper', map).innerHTML = `<img src="${mapPic}" alt="" />
      ${game.cups().filter((c) => !c.got).map((c) => `<i class="town__cup" style="left:${pct(c.x)}%;top:${pct(c.z)}%"></i>`).join('')}
      <i class="town__me" style="left:${pct(dot[0])}%;top:${pct(dot[1])}%;rotate:${(Math.PI - dot[2]).toFixed(2)}rad"></i>
      ${game.stops.map(([n, x, z, , at, side], i) => `<button type="button" data-stop="${i}" style="left:${pct(side ?? x)}%;top:${pct(at ?? z)}%">${n}</button>`).join('')}`;
    map.hidden = false;
    $('#townMapClose').focus({ preventScroll: true });
  }
  function closeMap() {
    if (map.hidden) return;
    map.hidden = true;
    if (game) game.pause(false);
    canvas.focus({ preventScroll: true });
  }
  map.addEventListener('click', (e) => {
    const b = e.target.closest('[data-stop]');
    if (b) {
      closeMap();
      el.classList.add('is-moving');
      setTimeout(() => { game.goTo(Number(b.dataset.stop)); el.classList.remove('is-moving'); }, 220);
    } else if (e.target === map || e.target.closest('#townMapClose')) closeMap();
  });

  /* --- phone: camera, calls and youtube, all inside the game --- */
  const phoneEl = $('#townPhone'), tpScreen = $('#tpScreen'), tpClockEl = $('#tpClock');
  let tpScreenName = 'home', tpClockT = 0, tpCallT = 0, tpRingT = 0, tpContact = null, tpAudio = null, tpSearchAbort = 0;
  const tpGallery = [];
  const tpNow = () => { const d = new Date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  function tpBeat(freq, dur = 0.12, vol = 0.05, type = 'sine', when = 0) {
    if (!sound) return;
    try {
      tpAudio = tpAudio || new (window.AudioContext || window.webkitAudioContext)();
      if (tpAudio.state === 'suspended') tpAudio.resume();
      const t0 = tpAudio.currentTime + when, o = tpAudio.createOscillator(), g = tpAudio.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      o.connect(g).connect(tpAudio.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (err) { /* a silent phone */ }
  }
  function tpStopCall() { tpContact = null; clearInterval(tpCallT); tpCallT = 0; clearTimeout(tpCallT); clearInterval(tpRingT); tpRingT = 0; }
  function tpContacts() { return (game && game.folk ? game.folk : []).filter((n) => !n.indoor && !n.room && n.name).slice(0, 40); }
  const tpInitials = (n) => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('');
  function tpCapture() {
    if (!game || !game.snap) return;
    let url = '';
    try { url = game.snap(); } catch (err) { return; }
    if (!url) return;
    tpGallery.unshift(url);
    if (tpGallery.length > 12) tpGallery.length = 12;
    tpBeat(1200, 0.16, 0.06);
    const fl = $('#tpFlash'); fl.classList.remove('go'); void fl.offsetWidth; fl.classList.add('go');
    tpShow('camera');
  }
  function tpDial(i) {
    const list = tpContacts(), n = list[i];
    if (!n) return;
    tpContact = n;
    tpBeat(660, 0.1, 0.05, 'triangle');
    tpScreen.innerHTML = `
      <div class="tp__call">
        <div class="tp__avatar" style="--c:${esc(n.top || '#333')}">${esc(tpInitials(n.name))}</div>
        <div class="tp__head">${esc(n.name)}</div>
        <p class="tp__hint" id="tpCallStat">Calling…</p>
        <div class="tp__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
        <p class="tp__caption" id="tpCaption"></p>
        <button type="button" class="tp__endcall" data-endcall>End call</button>
      </div>`;
    const ring = () => { tpBeat(440, 0.14, 0.045, 'square'); tpBeat(480, 0.14, 0.045, 'square', 0.18); };
    ring();
    tpRingT = setInterval(ring, 1800);
    tpCallT = setTimeout(() => {
      clearInterval(tpRingT); tpRingT = 0;
      const stat = $('#tpCallStat'); if (stat) stat.textContent = 'Connected';
      tpBeat(880, 0.12, 0.05, 'triangle');
      const cap = () => {
        const elx = $('#tpCaption');
        if (!elx || !tpContact) return;
        elx.textContent = tpContact.lines && tpContact.lines.length ? tpContact.lines[Math.floor(Math.random() * tpContact.lines.length)] : 'Aur, sab badhiya?';
      };
      cap();
      tpCallT = setInterval(cap, 3200);
    }, 2300);
  }
  function tpFetch(url, ms) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), ms);
    return fetch(url, { signal: ctl.signal }).finally(() => clearTimeout(t));
  }
  async function tpFetchJson(url, ms) { const r = await tpFetch(url, ms); if (!r.ok) throw new Error('http ' + r.status); return r.json(); }
  async function tpSearch(q) { // real search: ask a Piped instance, tap a result, it plays in the phone
    const box = $('#tpResults');
    if (!box) return;
    const my = ++tpSearchAbort;
    box.innerHTML = '<p class="tp__hint">Search ho raha hai…</p>';
    const fmt = (s) => { s = Math.round(+s || 0); if (!(s > 0)) return ''; const mm = Math.floor(s / 60), h = Math.floor(mm / 60); return h ? `${h}:${String(mm % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${mm}:${String(s % 60).padStart(2, '0')}`; };
    const apis = ['https://api.piped.private.coffee', 'https://pipedapi.reallyaweso.me', 'https://api.piped.ytuta.com'];
    for (const api of apis) {
      if (my !== tpSearchAbort) return;
      try {
        const data = await tpFetchJson(`${api}/search?q=${encodeURIComponent(q)}&filter=videos`, 8000);
        const items = ((data && data.items) || []).map((v) => {
          const m = String(v.url || '').match(/v=([\w-]{11})/);
          return m && v.title ? { id: m[1], title: v.title, meta: [v.uploaderName, fmt(v.duration)].filter(Boolean).join(' · ') } : null;
        }).filter(Boolean).slice(0, 10);
        if (items.length) {
          if (my !== tpSearchAbort) return;
          box.innerHTML = items.map((v) => `<button type="button" class="tp__result" data-vid="${esc(v.id)}" data-title="${esc(v.title)}"><img src="https://i.ytimg.com/vi/${v.id}/hqdefault.jpg" alt="" loading="lazy"><span class="tp__rtext"><b>${esc(v.title)}</b><small>${esc(v.meta || '')}</small></span></button>`).join('');
          return;
        }
      } catch (err) { /* try the next instance */ }
    }
    if (my === tpSearchAbort) box.innerHTML = '<p class="tp__hint">Search is samay nahi ho paya — link paste karke seedha play kar sakte ho.</p>';
  }
  let tpNowPlaying = null, tpPaused = false, tpFrame = null, tpPillOff = false;
  function tpPlay(raw, title) {
    const s = String(raw || '').trim();
    const m = s.match(/(?:v=|youtu\.be\/|\/embed\/)([\w-]{6,})/) || s.match(/^[\w-]{11}$/);
    const id = m ? (m[1] || m[0]) : '';
    const status = $('#tpYtStatus');
    if (!id) { if (status) status.textContent = 'Link theek nahi laga — sahi YouTube link paste karo.'; return; }
    if (status) status.textContent = 'Abhi chal raha hai: ' + (title || id);
    const host = $('#tpHost');
    if (!tpFrame) {
      tpFrame = document.createElement('iframe');
      tpFrame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      tpFrame.allowFullscreen = true;
      host.appendChild(tpFrame);
    }
    tpFrame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&enableapi=1`;
    tpFrame.title = title || id;
    host.hidden = false;
    tpNowPlaying = { id, title: title || id };
    tpPaused = false; tpPillOff = false;
    tpSyncMini();
    tpBeat(880, 0.08, 0.04, 'triangle');
  }
  function tpStop() {
    tpNowPlaying = null; tpPaused = false;
    if (tpFrame) tpFrame.src = 'about:blank';
    const host = $('#tpHost'); if (host) host.hidden = true;
    tpSyncMini();
  }
  function tpPauseToggle() {
    if (!tpFrame || !tpFrame.contentWindow || !tpNowPlaying) return;
    tpPaused = !tpPaused;
    tpFrame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: tpPaused ? 'pauseVideo' : 'playVideo', args: '' }), 'https://www.youtube-nocookie.com');
    tpSyncMini();
  }
  function tpSyncMini() {
    const show = !!tpNowPlaying;
    const bar = $('#tpMinibar'), pill = $('#tpMini');
    if (bar) bar.hidden = !show;
    if (pill) pill.hidden = !show || !phoneEl.hidden || tpPillOff;
    if (show) {
      const t1 = $('#tpMiniBarTitle'), t2 = $('#tpMiniTitle'), tg = $('[data-mini-toggle]');
      if (t1) t1.textContent = tpNowPlaying.title;
      if (t2) t2.textContent = tpNowPlaying.title;
      if (tg) tg.textContent = tpPaused ? '▶' : '⏸';
    }
  }
  $('#tpMinibar').addEventListener('click', (e) => {
    if (e.target.closest('[data-mini-stop]')) closePhone(); // the cross closes the phone, never the song
    else if (e.target.closest('[data-mini-toggle]')) tpPauseToggle();
  });
  $('#tpMini').addEventListener('click', (e) => {
    if (e.target.closest('[data-ministop]')) { tpPillOff = true; tpSyncMini(); return; } // hide the pill only: the song keeps playing
    openPhone();
    tpShow('youtube');
  });
  function tpShow(name) {
    tpScreenName = name;
    tpSearchAbort++;
    tpStopCall();
    if (name === 'camera') {
      tpScreen.innerHTML = `
        <div class="tp__head">Camera</div>
        <div class="tp__camview"><span>Live view — game tumhare peeche chal raha hai, shutter dabao photo kheecho!</span></div>
        <button type="button" class="tp__shutter" data-shutter aria-label="Take photo"><i></i></button>
        <div class="tp__thumbs">${tpGallery.slice(0, 4).map((src) => `<img src="${src}" alt="">`).join('')}</div>
        <button type="button" class="tp__back" data-back>‹ Home</button>`;
    } else if (name === 'call') {
      const list = tpContacts();
      tpScreen.innerHTML = `
        <div class="tp__head">Call karo</div>
        <div class="tp__contacts">${list.length ? list.map((n, i) => `<button type="button" class="tp__contact" data-contact="${i}"><span class="tp__avatar" style="--c:${esc(n.top || '#333')}">${esc(tpInitials(n.name))}</span><span>${esc(n.name)}</span></button>`).join('') : '<p class="tp__hint">Koi contact nahi mila</p>'}</div>
        <button type="button" class="tp__back" data-back>‹ Home</button>`;
    } else if (name === 'youtube') {
      tpScreen.innerHTML = `
        <div class="tp__head">YouTube</div>
        <p class="tp__hint" id="tpYtStatus">Neeche se koi video ya gaana chuno — phone band karne pe bhi bajta rahega.</p>
        <div class="tp__presets">
          <button type="button" data-preset="aqz-KE-bpKQ" data-title="Big Buck Bunny">🍿 Big Buck Bunny (film)</button>
          <button type="button" data-preset="kJQP7kiw5Fk" data-title="Despacito">🎵 Despacito — gaana</button>
          <button type="button" data-preset="dQw4w9WgXcQ" data-title="Never Gonna Give You Up">🎤 Never Gonna Give You Up</button>
        </div>
        <form class="tp__ytform"><input name="yt" type="text" placeholder="Video, gaana ya link search karo…" aria-label="Search YouTube" autocomplete="off"><button type="submit">Search</button></form>
        <div class="tp__results" id="tpResults"></div>
        <button type="button" class="tp__back" data-back>‹ Home</button>`;
    } else if (name === 'gallery') {
      tpScreen.innerHTML = `
        <div class="tp__head">Gallery</div>
        ${tpGallery.length ? `<div class="tp__grid">${tpGallery.map((src, i) => `<figure><img src="${src}" alt="Game photo ${i + 1}"><a href="${src}" download="nagar-photo-${i + 1}.png">Save photo ${i + 1}</a></figure>`).join('')}</div>` : '<p class="tp__hint">Abhi koi photo nahi — Camera se pehli photo kheecho!</p>'}
        <button type="button" class="tp__back" data-back>‹ Home</button>`;
    } else {
      tpScreenName = 'home';
      tpScreen.innerHTML = `
        <div class="tp__home">
          <p class="tp__hello">Namaste, Ayush</p>
          <p class="tp__sub">Ayush ka Nagar phone</p>
          <div class="tp__apps">
            <button type="button" class="tp__app" data-tp="camera"><span class="tp__ico" style="--c:#19a974">📷</span>Camera</button>
            <button type="button" class="tp__app" data-tp="call"><span class="tp__ico" style="--c:#3d5bff">📞</span>Call</button>
            <button type="button" class="tp__app" data-tp="youtube"><span class="tp__ico" style="--c:#e5313f">▶️</span>YouTube</button>
            <button type="button" class="tp__app" data-tp="gallery"><span class="tp__ico" style="--c:#f2672a">🖼️</span>Gallery</button>
          </div>
          <p class="tp__tip">Camera se photo kheecho, doston ko call karo, ya gaane-video chalao — sab game ke andar.</p>
        </div>`;
    }
    const f = tpScreen.querySelector('button, input');
    if (f) f.focus({ preventScroll: true });
  }
  tpScreen.addEventListener('click', (e) => {
    const app = e.target.closest('[data-tp]');
    if (app) { tpBeat(880, 0.07, 0.04, 'triangle'); tpShow(app.dataset.tp); return; }
    if (e.target.closest('[data-shutter]')) { tpCapture(); return; }
    if (e.target.closest('[data-endcall]')) { tpStopCall(); tpShow('call'); return; }
    const ct = e.target.closest('[data-contact]');
    if (ct) { tpDial(Number(ct.dataset.contact)); return; }
    const pv = e.target.closest('[data-preset]');
    if (pv) { tpPlay(pv.dataset.preset, pv.dataset.title); return; }
    const rv = e.target.closest('[data-vid]');
    if (rv) { tpPlay(rv.dataset.vid, rv.dataset.title); return; }
    if (e.target.closest('[data-back]')) tpShow('home');
  });
  tpScreen.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = e.target.querySelector('input[name="yt"]');
    if (!inp) return;
    const v = inp.value.trim();
    if (!v) return;
    if (/^(https?:\/\/)?(www\.)?(youtube\.com\/(watch|shorts|embed)|youtu\.be\/)/.test(v) || /^[\w-]{11}$/.test(v)) tpPlay(v, 'Your video');
    else tpSearch(v); // type a name, get real results back
  });
  function openPhone() {
    if (!game || !phoneEl.hidden) return;
    if (!card.hidden) closeCard();
    if (!map.hidden) closeMap();
    phoneEl.hidden = false;
    tpSyncMini();
    const pb = $('[data-do="phone"]', el); if (pb) pb.setAttribute('aria-pressed', 'true');
    game.pause(true);
    hello.classList.remove('on');
    tpShow(tpScreenName === 'call' ? 'home' : tpScreenName);
    tpClockEl.textContent = tpNow();
    clearInterval(tpClockT);
    tpClockT = setInterval(() => { tpClockEl.textContent = tpNow(); }, 15000);
    $('#tpHomeBtn').focus({ preventScroll: true });
  }
  function closePhone(silent = false) {
    if (phoneEl.hidden) return;
    phoneEl.hidden = true;
    tpStopCall();
    tpSyncMini(); // a song that is playing carries on in the little pill, even with the phone shut
    clearInterval(tpClockT); tpClockT = 0;
    const pb = $('[data-do="phone"]', el); if (pb) pb.setAttribute('aria-pressed', 'false');
    if (!silent && game && card.hidden && map.hidden) { game.pause(false); canvas.focus({ preventScroll: true }); }
  }
  function togglePhone() { if (phoneEl.hidden) openPhone(); else closePhone(); }
  $('#tpHomeBtn').addEventListener('click', () => { if (tpScreenName !== 'home') tpShow('home'); else closePhone(); });

  /* --- buttons --- */
  let isNight = false, sound = true;
  function setNight(v) {
    isNight = v;
    const b = $('[data-do="night"]', el);
    b.setAttribute('aria-pressed', String(v));
    if (game) game.night(v);
  }
  $('.town__bar', el).addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset.do;
    if (d === 'exit') return exit();
    if (!game) return;
    if (d === 'map') { if (map.hidden) openMap(); else closeMap(); return; }
    if (d === 'phone') { togglePhone(); return; }
    if (d === 'night') setNight(!isNight);
    if (d === 'sound') { sound = !sound; b.setAttribute('aria-pressed', String(sound)); game.sound(sound); }
    canvas.focus({ preventScroll: true });
  });
  useBtn.addEventListener('click', () => { game.use(); if (card.hidden) canvas.focus({ preventScroll: true }); });
  door.addEventListener('click', enter);
  document.addEventListener('click', (e) => { if (e.target.closest('[data-town]')) { e.preventDefault(); enter(); } });

  /* --- keyboard: the town gets the keys first, unless the hire form is on top --- */
  const above = () => { const h = $('#hireModal'); return h && !h.hidden; };
  const MOVE = /^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/;
  addEventListener('keydown', (e) => {
    if (el.hidden || above()) return;
    if (e.key === 'Tab') return trap(e);
    e.stopPropagation();
    if (e.code === 'Escape') { e.preventDefault(); if (!phoneEl.hidden) closePhone(); else if (!card.hidden) closeCard(); else if (!map.hidden) closeMap(); else exit(); return; }
    if (!game || e.ctrlKey || e.metaKey || e.altKey) return;
    const onButton = document.activeElement !== canvas && /^(Enter|Space)$/.test(e.code);
    if (onButton) return;
    if (!card.hidden) { if (e.code === 'KeyE' && !e.repeat) closeCard(); return; }
    if (!phoneEl.hidden) { if (e.code === 'KeyP' && !e.repeat) togglePhone(); return; }
    if (e.code === 'KeyP' && !e.repeat) { togglePhone(); return; }
    if (e.code === 'KeyM' && !e.repeat) { if (map.hidden) openMap(); else closeMap(); return; }
    if (!map.hidden) return;
    if (MOVE.test(e.code)) { e.preventDefault(); game.keys.add(e.code); return; }
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) game.jump(); }
    if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat) { e.preventDefault(); game.use(); }
    if (e.code === 'KeyN' && !e.repeat) setNight(!isNight);
  }, true);
  addEventListener('keyup', (e) => { if (game) game.keys.delete(e.code); }, true);
  addEventListener('blur', () => { if (game) { game.keys.clear(); game.stick.x = game.stick.y = 0; } });
  function trap(e) { // Tab stays inside the town
    const box = !card.hidden ? card : !map.hidden ? map : el;
    const all = [...box.querySelectorAll('button, a[href], canvas')].filter((x) => x.getClientRects().length && getComputedStyle(x).visibility !== 'hidden');
    if (!all.length) return;
    const at = all.indexOf(document.activeElement), next = all[(at + (e.shiftKey ? -1 : 1) + all.length) % all.length];
    e.preventDefault(); e.stopPropagation();
    next.focus();
  }

  /* --- mouse and touch: left thumb walks, everything else looks --- */
  const stickEl = $('.town__stick', el), knob = $('i', stickEl);
  let walk = null, look = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (!game) return;
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture(e.pointerId);
    if (e.pointerType === 'touch' && e.clientX < innerWidth * 0.5 && !walk) {
      walk = { id: e.pointerId, x: e.clientX, y: e.clientY };
      stickEl.style.left = `${e.clientX}px`; stickEl.style.top = `${e.clientY}px`; stickEl.style.bottom = 'auto';
      stickEl.classList.add('on');
      clearTimeout(helloOff); helloOff = setTimeout(() => hello.classList.remove('on'), 1800);
    } else if (!look) look = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (walk && e.pointerId === walk.id) {
      const dx = e.clientX - walk.x, dy = e.clientY - walk.y, d = Math.hypot(dx, dy) || 1, r = Math.min(d, 48);
      knob.style.transform = `translate(${dx / d * r}px, ${dy / d * r}px)`;
      game.stick.x = dx / d * r / 48; game.stick.y = -dy / d * r / 48;
    } else if (look && e.pointerId === look.id) {
      game.look(e.clientX - look.x, e.clientY - look.y);
      look.x = e.clientX; look.y = e.clientY;
    }
  });
  const lift = (e) => {
    if (walk && e.pointerId === walk.id) { walk = null; game.stick.x = game.stick.y = 0; knob.style.transform = ''; stickEl.classList.remove('on'); stickEl.removeAttribute('style'); }
    if (look && e.pointerId === look.id) look = null;
  };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  $('.town__jump', el).addEventListener('pointerdown', (e) => { e.preventDefault(); if (game) game.jump(); });
  $('.town__jump', el).addEventListener('click', (e) => { if (e.detail === 0 && game) game.jump(); }); // keyboard
  addEventListener('resize', () => { if (game && !el.hidden) game.resize(); });

  /* The hire form unlocks page scrolling when it closes; lock it again while the town is open */
  new MutationObserver(() => { if (!el.hidden && document.body.style.overflow !== 'hidden') document.body.style.overflow = 'hidden'; }).observe(document.body, { attributes: true, attributeFilter: ['style'] });

  window.PORTFOLIO.town = { enter, exit, get game() { return game; } }; // used by the terminal
})();
