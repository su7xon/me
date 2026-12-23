/* ==========================================================================
   Portfolio Interactive Engine
   - Preloader choreography & reveal triggers
   - Pendulum spring pull-cord + View Transitions dark/light toggle
   - 3D flip-calendar role card
   - 3D swinging doors + magnetic pill cursor + room overlays
   - Scroll-linked story dial, progress track & ambient hue shifts
   - 3D holographic ability card + particle canvas
   - 5-step Hire Me questionnaire modal
   ========================================================================== */

(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     EDITABLE PORTFOLIO DATA (Customize with your own projects & details)
     ------------------------------------------------------------------------ */
  const DOOR_CAPABILITIES = [
    {
      room: 'web',
      title: 'Web Development',
      tag: 'FAST, CLEAN, SHIPPED',
      items: [
        'Custom websites from sketch to launch',
        'Responsive, accessible front-end systems',
        'Smooth motion & interactive storytelling',
        'Performance-focused builds & SEO basics',
        'CMS, forms & production deployment'
      ]
    },
    {
      room: 'app',
      title: 'App Development',
      tag: 'SMALL APPS, REAL USE',
      items: [
        'Native iOS & cross-platform mobile apps',
        'Clean state & offline-first storage',
        'REST/GraphQL APIs & backend wiring',
        'Micro-interactions & haptic feedback',
        'TestFlight & App Store shipping'
      ]
    },
    {
      room: 'uiux',
      title: 'UI/UX Design',
      tag: 'RESEARCH FIRST, PIXELS SECOND',
      items: [
        'Brand & business requirements analysis',
        'User flows & information architecture',
        'Wireframes & high-fidelity interface design',
        'Interactive prototypes & usability testing',
        'Developer-ready design systems'
      ]
    },
    {
      room: 'graphic',
      title: 'Graphic Design',
      tag: 'BRANDS PEOPLE REMEMBER',
      items: [
        'Visual identities & brand guidelines',
        'Social media carousels & campaign kits',
        'Pitch decks & editorial layouts',
        'Posters, print collateral & typography',
        'Custom iconography & illustration direction'
      ]
    }
  ];

  const ROOM_CONTENT = {
    web: {
      kicker: 'ROOM 01 · WEB DEVELOPMENT',
      title: 'Web Development',
      subtitle: 'Selected web builds focused on motion, speed, and clear product storytelling.',
      type: 'cards',
      projects: [
        {
          name: 'Studio Showcase Platform',
          desc: 'Editorial landing page with smooth scroll transitions, interactive grids, and responsive layout.',
          tags: ['HTML/CSS', 'Vanilla JS', 'Motion'],
          accent: '#22304a'
        },
        {
          name: 'Interactive Portfolio v2',
          desc: 'Personal site with spring-physics theme switcher, 3D role card, and room overlays.',
          tags: ['View Transitions', 'CSS 3D', 'SVG'],
          accent: '#394b6e'
        },
        {
          name: 'Fintech Calculator Suite',
          desc: 'Fast, client-side tax and P&L breakdown tools with instant chart feedback.',
          tags: ['TypeScript', 'Calculations', 'Accessibility'],
          accent: '#2c3d59'
        },
        {
          name: 'SaaS Product Launch Page',
          desc: 'Conversion-focused marketing site with live interactive UI fragments and pricing toggle.',
          tags: ['React', 'Performance', 'Design System'],
          accent: '#1c2840'
        }
      ]
    },
    app: {
      kicker: 'ROOM 02 · APP DEVELOPMENT',
      title: 'App Development',
      subtitle: 'Focused mobile utilities and playful experiences built for everyday use.',
      type: 'cards',
      projects: [
        {
          name: 'Expense Tracker',
          desc: 'Minimal personal finance log with category budgets, quick entry, and monthly summaries.',
          tags: ['iOS', 'Local Storage', 'Charts'],
          accent: '#4a3540'
        },
        {
          name: 'Secret Vault',
          desc: 'Privacy-first encrypted notes and document locker with biometric lock support.',
          tags: ['Security', 'Mobile UI', 'Encryption'],
          accent: '#5d4250'
        },
        {
          name: 'Brick Breaker Arcade',
          desc: '60fps canvas arcade game with progressive levels, combo multipliers, and crisp sound.',
          tags: ['Game Loop', 'Canvas', 'Physics'],
          accent: '#3f2d37'
        },
        {
          name: 'Minimalist Dice',
          desc: 'Tactile 3D dice roller built for tabletop sessions with custom presets.',
          tags: ['Gestures', 'Haptics', 'Utility'],
          accent: '#6a4b5b'
        }
      ]
    },
    uiux: {
      kicker: 'ROOM 03 · UI/UX DESIGN',
      title: 'UI/UX Design',
      subtitle: 'Case studies covering user research, flows, and high-craft interface systems.',
      type: 'cards',
      projects: [
        {
          name: 'Cliq Workspace Redesign',
          desc: 'Streamlined team messaging navigation and search flows to reduce cognitive load.',
          tags: ['UX Research', 'Information Arch', 'Figma'],
          accent: '#7a8670'
        },
        {
          name: 'Prime Hostel Booking',
          desc: 'End-to-end mobile booking flow with clear bed availability, transparent pricing, and reviews.',
          tags: ['Mobile UX', 'Prototyping', 'User Testing'],
          accent: '#66705d'
        },
        {
          name: 'SaaS Pricing & API Explorer',
          desc: 'Interactive cost estimator and documentation layout designed for developer clarity.',
          tags: ['Product Design', 'Design System', 'Copy'],
          accent: '#8b9880'
        },
        {
          name: 'Sneaker Drop Concept',
          desc: 'High-impact product detail page featuring interactive colorway switcher and sizing guide.',
          tags: ['E-Commerce', 'Visual UI', 'Micro-interactions'],
          accent: '#5a6352'
        }
      ]
    },
    graphic: {
      kicker: 'ROOM 04 · GRAPHIC DESIGN',
      title: 'Graphic Design',
      subtitle: 'Brand campaigns, social kits, and posters pinned along the studio clothesline.',
      type: 'clothesline',
      prints: [
        { title: 'Brand Identity System', meta: '01 · Visual Identity', bg: '#22304a', tilt: '-2.2deg' },
        { title: 'Social Campaign Series', meta: '02 · Art Direction', bg: '#a4552c', tilt: '1.8deg' },
        { title: 'Minimalist Product Pack', meta: '03 · Packaging', bg: '#4a3540', tilt: '-1.2deg' },
        { title: 'Event Poster Collection', meta: '04 · Editorial Print', bg: '#7a8670', tilt: '2.4deg' },
        { title: 'Startup Pitch Deck', meta: '05 · Presentation', bg: '#2f2a28', tilt: '-1.8deg' }
      ]
    },
    photo: {
      kicker: 'ROOM 05 · PHOTOGRAPHY',
      title: 'Photography',
      subtitle: 'An open spatial canvas. Drag anywhere or use arrow keys to explore frames.',
      type: 'spatial',
      frames: [
        { label: '01 · Morning Light', x: 70, y: 55, bg: 'linear-gradient(155deg,#4f453d,#241f1c)' },
        { label: '02 · Street Geometry', x: 320, y: 30, bg: 'linear-gradient(155deg,#33404f,#171d24)' },
        { label: '03 · Concrete & Shadow', x: 575, y: 80, bg: 'linear-gradient(155deg,#4a4440,#1c1a19)' },
        { label: '04 · Dusk Horizon', x: 185, y: 315, bg: 'linear-gradient(155deg,#6b4836,#281a14)' },
        { label: '05 · Quiet Corner', x: 455, y: 335, bg: 'linear-gradient(155deg,#3d4a3f,#19201a)' },
        { label: '06 · Monochrome Study', x: 730, y: 270, bg: 'linear-gradient(155deg,#55514e,#1f1d1c)' }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     1. PRELOADER & REVEAL CHOREOGRAPHY
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const loader = document.getElementById('preloader');
    const count = document.getElementById('ldCount');
    const fill = document.getElementById('ldFill');
    if (!loader) {
      document.body.classList.add('ready');
      return;
    }

    if (reducedMotion) {
      loader.classList.add('done');
      document.body.classList.add('ready');
      return;
    }

    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 14) + 9);
      if (count) count.textContent = String(pct).padStart(2, '0') + '%';
      if (fill) fill.style.width = pct + '%';

      if (pct < 100) {
        setTimeout(step, 42);
      } else {
        setTimeout(() => {
          loader.classList.add('leaving');
          document.body.classList.add('ready');
          setTimeout(() => loader.classList.add('done'), 900);
        }, 160);
      }
    };
    setTimeout(step, 60);
  }

  /* ------------------------------------------------------------------------
     2. LIVE LOCAL CLOCK
     ------------------------------------------------------------------------ */
  function initClock() {
    const c = document.getElementById('clock');
    const d = document.getElementById('date');
    const cf = document.getElementById('clockFooter');

    function update() {
      const now = new Date();
      const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
      const date = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
      if (c) c.textContent = time;
      if (d) d.textContent = date;
      if (cf) cf.textContent = time;
    }
    update();
    setInterval(update, 15000);
  }

  /* ------------------------------------------------------------------------
     3. HEADER STICKY / HIDE ON SCROLL & BACK-TO-TOP
     ------------------------------------------------------------------------ */
  function initHeader() {
    const hdr = document.getElementById('siteHeader');
    const toTop = document.getElementById('toTopBtn');
    const burger = document.getElementById('mobileMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    const navLinks = document.querySelectorAll('.hdr__link[data-section]');
    let lastY = window.scrollY;

    function onScroll() {
      const y = window.scrollY;
      if (hdr) {
        hdr.classList.toggle('stuck', y > 24);
        const roomOpen = !document.getElementById('roomOverlay').hidden;
        const drawerOpen = drawer && drawer.classList.contains('open');
        if (!roomOpen && !drawerOpen && y > 160 && y > lastY + 4) {
          hdr.classList.add('away');
        } else if (y < lastY - 4 || y <= 160) {
          hdr.classList.remove('away');
        }
      }
      if (toTop) {
        toTop.classList.toggle('show', y > window.innerHeight * 0.7);
      }

      // Active nav highlight by scroll section
      const worksEl = document.getElementById('works');
      const aboutEl = document.getElementById('about');
      let current = 'home';
      if (aboutEl && y + window.innerHeight * 0.4 >= aboutEl.offsetTop) {
        current = 'about';
      } else if (worksEl && y + window.innerHeight * 0.4 >= worksEl.offsetTop) {
        current = 'works';
      }
      if (document.getElementById('roomOverlay').hidden) {
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.dataset.section === current);
        });
      }

      lastY = y;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (burger && drawer) {
      burger.addEventListener('click', () => {
        const open = drawer.classList.toggle('open');
        burger.setAttribute('aria-expanded', String(open));
        drawer.setAttribute('aria-hidden', String(!open));
      });
      drawer.querySelectorAll('a').forEach((a) => {
        a.addEventListener('click', () => {
          drawer.classList.remove('open');
          burger.setAttribute('aria-expanded', 'false');
          drawer.setAttribute('aria-hidden', 'true');
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. HANGING PULL CORD PHYSICS + VIEW TRANSITIONS DARK MODE
     ------------------------------------------------------------------------ */
  function toggleThemeMode() {
    const html = document.documentElement;
    const next = html.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';

    const apply = () => {
      html.setAttribute('data-mode', next);
      try {
        localStorage.setItem('portfolio-mode', next);
      } catch (e) {}
    };

    if (!reducedMotion && typeof document.startViewTransition === 'function') {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }

  function initPullCord() {
    const hit = document.getElementById('cordHit');
    const rope = document.getElementById('cordRope');
    const ropeShadow = document.getElementById('cordRopeShadow');
    const ropeBraid = document.getElementById('cordRopeBraid');
    if (!hit || !rope) return;

    const restX = 40;
    const restY = 264;
    let x = restX;
    let y = restY;
    let vx = 0;
    let vy = 0;
    let dragging = false;
    let startClientX = 0;
    let startClientY = 0;
    let movedDist = 0;
    let pulledEnough = false;
    let rafId = null;

    function drawRope(px, py) {
      const cx = (restX + px) * 0.5 + (px - restX) * 0.2;
      const cy = py * 0.52;
      const d = `M${restX} 0 Q${cx.toFixed(1)} ${cy.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
      rope.setAttribute('d', d);
      if (ropeShadow) ropeShadow.setAttribute('d', d);
      if (ropeBraid) ropeBraid.setAttribute('d', d);
      hit.style.transform = `translate(${(px - restX).toFixed(1)}px, ${(py - restY).toFixed(1)}px)`;
    }

    function tick() {
      if (!dragging) {
        const k = 0.14;
        const damp = 0.84;
        vx = (vx + (restX - x) * k) * damp;
        vy = (vy + (restY - y) * k) * damp;
        x += vx;
        y += vy;
        drawRope(x, y);

        if (Math.abs(x - restX) < 0.08 && Math.abs(y - restY) < 0.08 && Math.abs(vx) < 0.08 && Math.abs(vy) < 0.08) {
          x = restX;
          y = restY;
          vx = 0;
          vy = 0;
          drawRope(x, y);
          rafId = null;
          return;
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    function startLoop() {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    hit.addEventListener('pointerdown', (e) => {
      dragging = true;
      movedDist = 0;
      pulledEnough = false;
      startClientX = e.clientX;
      startClientY = e.clientY;
      hit.setPointerCapture(e.pointerId);
      startLoop();
    });

    hit.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - startClientX;
      const dy = e.clientY - startClientY;
      movedDist = Math.hypot(dx, dy);
      x = restX + Math.max(-42, Math.min(42, dx * 0.65));
      y = restY + Math.max(-18, Math.min(72, dy * 0.85));
      if (dy > 32) pulledEnough = true;
      drawRope(x, y);
    });

    function release(e) {
      if (!dragging) return;
      dragging = false;
      try { hit.releasePointerCapture(e.pointerId); } catch (err) {}

      // Toggle if clicked OR pulled down meaningfully
      if (movedDist < 8 || pulledEnough) {
        if (movedDist < 8) {
          vy = 14;
          vx = (Math.random() - 0.5) * 6;
        }
        toggleThemeMode();
      }
      startLoop();
    }

    hit.addEventListener('pointerup', release);
    hit.addEventListener('pointercancel', release);
    hit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        vy = 14;
        startLoop();
        toggleThemeMode();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. 3D FLIP-CALENDAR ROLE CARD
     ------------------------------------------------------------------------ */
  function initRoleCalendar() {
    const cal = document.getElementById('cal');
    const roleBase = document.getElementById('calRoleBase');
    const roleLeaf = document.getElementById('calRoleLeaf');
    const leaf = document.getElementById('calLeaf');
    const count = document.getElementById('calCount');
    if (!cal || !roleBase || !roleLeaf || !leaf) return;

    const roles = ['Web Developer', 'App Developer', 'UI/UX Designer', 'Graphic Designer', 'Photographer'];
    let idx = 0;
    let animating = false;

    function flipNext() {
      if (animating) return;
      animating = true;
      const prev = roles[idx];
      idx = (idx + 1) % roles.length;
      const next = roles[idx];

      roleLeaf.textContent = prev;
      roleBase.textContent = next;
      if (count) count.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(roles.length).padStart(2, '0');

      if (reducedMotion) {
        animating = false;
        return;
      }

      leaf.classList.remove('flipping');
      void leaf.offsetWidth;
      leaf.classList.add('flipping');
      setTimeout(() => {
        leaf.classList.remove('flipping');
        animating = false;
      }, 570);
    }

    let timer = setInterval(flipNext, 2600);
    cal.addEventListener('click', () => {
      clearInterval(timer);
      flipNext();
      timer = setInterval(flipNext, 2600);
    });
    cal.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clearInterval(timer);
        flipNext();
        timer = setInterval(flipNext, 2600);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. DOORS GALLERY + 3D SWING + MAGNETIC PILL CURSOR
     ------------------------------------------------------------------------ */
  function initDoors(openRoomFn) {
    const section = document.getElementById('works');
    const doors = document.querySelectorAll('.door');
    const info = document.getElementById('doorInfo');
    const infoTag = document.getElementById('doorInfoTag');
    const infoTitle = document.getElementById('doorInfoTitle');
    const infoList = document.getElementById('doorInfoList');
    const cursor = document.getElementById('doorCursor');
    if (!section || !doors.length || !info) return;

    function focusDoor(door) {
      const idx = Number(door.dataset.door);
      const data = DOOR_CAPABILITIES[idx];
      if (!data) return;

      section.classList.add('focused');
      doors.forEach((d) => d.classList.toggle('active', d === door));

      infoTag.textContent = data.tag;
      infoTitle.textContent = data.title;
      infoList.innerHTML = data.items.map((item) => `<li>${item}</li>`).join('');
      info.classList.remove('side-left', 'side-right');
      info.classList.add(door.dataset.side === 'left' ? 'side-left' : 'side-right', 'show');
    }

    function clearDoors() {
      section.classList.remove('focused');
      doors.forEach((d) => d.classList.remove('active'));
      info.classList.remove('show');
    }

    doors.forEach((door) => {
      door.addEventListener('mouseenter', () => focusDoor(door));
      door.addEventListener('focus', () => focusDoor(door));
      door.addEventListener('click', () => openRoomFn(door.dataset.room));
    });

    const stage = document.getElementById('doorsStage');
    if (stage) {
      stage.addEventListener('mouseleave', clearDoors);
    }

    // Magnetic "Click to enter" pill cursor (pointer devices only)
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover && cursor && !reducedMotion) {
      let cx = -100, cy = -100, tx = -100, ty = -100, active = false;

      function moveCursor() {
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        cursor.style.transform = `translate3d(${(cx + 14).toFixed(1)}px, ${(cy + 14).toFixed(1)}px, 0)`;
        if (active) requestAnimationFrame(moveCursor);
      }

      doors.forEach((door) => {
        door.addEventListener('mouseenter', (e) => {
          tx = e.clientX;
          ty = e.clientY;
          if (!active) {
            cx = tx;
            cy = ty;
            active = true;
            section.classList.add('cursor-active');
            cursor.classList.add('visible');
            requestAnimationFrame(moveCursor);
          }
        });
        door.addEventListener('mousemove', (e) => {
          tx = e.clientX;
          ty = e.clientY;
        });
        door.addEventListener('mouseleave', () => {
          active = false;
          section.classList.remove('cursor-active');
          cursor.classList.remove('visible');
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. EMBEDDED ROOM OVERLAYS (Web, App, UI/UX, Graphic Clothesline, Photo)
     ------------------------------------------------------------------------ */
  function initRooms() {
    const overlay = document.getElementById('roomOverlay');
    const body = document.getElementById('roomBody');
    const backBtn = document.getElementById('roomBackBtn');
    const navLinks = document.querySelectorAll('.hdr__link');
    if (!overlay || !body) return;

    function buildRoomHtml(key) {
      const room = ROOM_CONTENT[key];
      if (!room) return '';

      const head = `
        <div class="room-head">
          <div>
            <p class="room-head__kicker mono">${room.kicker}</p>
            <h2 class="room-head__title" id="roomTitle">${room.title}</h2>
          </div>
          <p class="room-head__sub">${room.subtitle}</p>
        </div>
      `;

      if (room.type === 'cards') {
        const cards = room.projects.map((p) => `
          <article class="proj-card">
            <div class="proj-card__media" style="background:linear-gradient(145deg, ${p.accent}22, ${p.accent}44)">
              <div class="proj-card__mock">
                <div class="proj-card__dots"><span></span><span></span><span></span></div>
                <div style="flex:1;border-radius:6px;background:linear-gradient(135deg,${p.accent}26,${p.accent}0f);display:flex;align-items:center;justify-content:center;font-size:0.76rem;color:var(--muted);" class="mono">PROJECT PREVIEW</div>
              </div>
            </div>
            <div class="proj-card__body">
              <h3>${p.name}</h3>
              <p>${p.desc}</p>
              <div class="proj-card__tags">
                ${p.tags.map((t) => `<span class="proj-tag mono">${t}</span>`).join('')}
              </div>
            </div>
          </article>
        `).join('');
        return head + `<div class="room-grid">${cards}</div>`;
      }

      if (room.type === 'clothesline') {
        const prints = room.prints.map((p) => `
          <div class="clothes-print" style="--tilt:${p.tilt}">
            <span class="clothes-pin" aria-hidden="true"></span>
            <div class="clothes-print__art" style="background:${p.bg}">${p.title}</div>
            <p class="clothes-print__meta mono">${p.meta}</p>
          </div>
        `).join('');
        return head + `<div class="clothesline-wrap"><div class="clothesline-rope">${prints}</div></div>`;
      }

      if (room.type === 'spatial') {
        const tiles = room.frames.map((f) => `
          <div class="photo-tile" style="left:${f.x}px;top:${f.y}px;background:${f.bg}">
            <span class="mono">${f.label}</span>
          </div>
        `).join('');
        return head + `
          <div class="photo-canvas" id="photoCanvas" tabindex="0" aria-label="Draggable photography gallery. Use mouse drag or arrow keys to pan.">
            <div class="photo-canvas__stage" id="photoStage">${tiles}</div>
            <span class="photo-canvas__hint mono">DRAG IN ANY DIRECTION &middot; OR USE ARROW KEYS</span>
          </div>
        `;
      }
      return head;
    }

    function wireSpatialGallery() {
      const canvas = document.getElementById('photoCanvas');
      const stage = document.getElementById('photoStage');
      if (!canvas || !stage) return;

      let px = 0, py = 0, dragging = false, sx = 0, sy = 0;
      function apply() {
        stage.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }

      canvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        sx = e.clientX - px;
        sy = e.clientY - py;
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        px = Math.max(-460, Math.min(240, e.clientX - sx));
        py = Math.max(-280, Math.min(180, e.clientY - sy));
        apply();
      });
      const stop = (e) => {
        dragging = false;
        try { canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      };
      canvas.addEventListener('pointerup', stop);
      canvas.addEventListener('pointercancel', stop);
      canvas.addEventListener('keydown', (e) => {
        const step = 45;
        if (e.key === 'ArrowLeft') px = Math.min(240, px + step);
        else if (e.key === 'ArrowRight') px = Math.max(-460, px - step);
        else if (e.key === 'ArrowUp') py = Math.min(180, py + step);
        else if (e.key === 'ArrowDown') py = Math.max(-280, py - step);
        else return;
        e.preventDefault();
        apply();
      });
    }

    function openRoom(key) {
      if (!ROOM_CONTENT[key]) return;
      body.innerHTML = buildRoomHtml(key);
      overlay.hidden = false;
      requestAnimationFrame(() => overlay.classList.add('open'));
      document.body.style.overflow = 'hidden';
      document.getElementById('siteHeader').classList.remove('away');

      navLinks.forEach((l) => l.classList.toggle('active', l.dataset.room === key));
      if (key === 'photo') wireSpatialGallery();
      if (backBtn) backBtn.focus();
    }

    function closeRoom() {
      if (overlay.hidden) return;
      overlay.classList.remove('open');
      document.body.style.overflow = '';
      navLinks.forEach((l) => {
        if (l.dataset.room) l.classList.remove('active');
      });
      setTimeout(() => {
        overlay.hidden = true;
      }, 320);
    }

    if (backBtn) backBtn.addEventListener('click', closeRoom);
    document.querySelectorAll('[data-room]').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openRoom(el.dataset.room);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !overlay.hidden) closeRoom();
    });

    return openRoom;
  }

  /* ------------------------------------------------------------------------
     8. STORY SCROLL TIMELINE + ROTATING DIAL + AMBIENT HUES
     ------------------------------------------------------------------------ */
  function initStory() {
    const story = document.getElementById('about');
    const doors = document.getElementById('works');
    const list = document.getElementById('storyList');
    const bigYear = document.getElementById('bigYear');
    const yearRange = document.getElementById('yearRange');
    const stepNow = document.getElementById('stepNow');
    const stepTotal = document.getElementById('stepTotal');
    const fill = document.getElementById('progressFill');
    if (!story || !list) return;

    const items = Array.from(list.querySelectorAll('.tl-item'));
    if (stepTotal) stepTotal.textContent = String(items.length).padStart(2, '0');

    function onScroll() {
      if (doors) {
        const dr = doors.getBoundingClientRect();
        if (dr.top < window.innerHeight * 0.78) {
          doors.classList.add('in-view');
        }
      }

      const rect = story.getBoundingClientRect();
      const totalScrollable = Math.max(1, story.offsetHeight - window.innerHeight * 0.7);
      const progress = Math.max(0, Math.min(1, (-rect.top + window.innerHeight * 0.25) / totalScrollable));
      story.style.setProperty('--p', progress.toFixed(4));

      const mid = window.innerHeight * 0.48;
      let active = 0;
      items.forEach((item, idx) => {
        if (item.getBoundingClientRect().top < mid) active = idx;
      });

      items.forEach((item, idx) => item.classList.toggle('active', idx === active));
      const cur = items[active];
      if (cur) {
        if (bigYear) bigYear.textContent = cur.dataset.year;
        if (yearRange) yearRange.textContent = cur.dataset.range;
        if (stepNow) stepNow.textContent = String(active + 1).padStart(2, '0');
        if (fill) fill.style.width = (((active + 1) / items.length) * 100).toFixed(1) + '%';
        story.setAttribute('data-hue', cur.dataset.hue || 'peach');
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------------------
     9. 3D HOLOGRAPHIC ABILITY CARD MODAL
     ------------------------------------------------------------------------ */
  function initAbilityModal() {
    const openBtn = document.getElementById('openAbilityCard');
    const modal = document.getElementById('abilityModal');
    const closeBtn = document.getElementById('closeAbilityModal');
    const loader = document.getElementById('abilityLoader');
    const loaderFill = document.getElementById('abilityLoaderFill');
    const loaderPct = document.getElementById('abilityLoaderPct');
    const card = document.getElementById('abilityCard');
    const holo = document.getElementById('abilityHolo');
    const canvas = document.getElementById('abilityParticles');
    if (!openBtn || !modal || !card) return;

    // Populate diamond stat pips
    modal.querySelectorAll('.stat-pips').forEach((wrap) => {
      const score = Number(wrap.dataset.score || 0);
      const activeCount = Math.round(score / 10);
      wrap.innerHTML = Array.from({ length: 10 }, (_, i) => `<i class="${i < activeCount ? 'on' : ''}"></i>`).join('');
    });

    let rotX = 0, rotY = 0, flipped = false;
    let dragging = false, startX = 0, startY = 0, baseY = 0, baseX = 0;
    let particleAnim = null;

    function updateTransform() {
      const totalY = rotY + (flipped ? 180 : 0);
      card.style.transform = `rotateX(${rotX.toFixed(1)}deg) rotateY(${totalY.toFixed(1)}deg)`;
    }

    function startParticles() {
      if (!canvas || reducedMotion) return;
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const pts = Array.from({ length: 42 }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * 2.2 + 0.8,
        vy: -(Math.random() * 0.45 + 0.15),
        vx: (Math.random() - 0.5) * 0.25,
        a: Math.random() * 0.55 + 0.2
      }));

      function draw() {
        if (modal.hidden) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pts.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(242, 200, 120, ${p.a})`;
          ctx.fill();
        });
        particleAnim = requestAnimationFrame(draw);
      }
      draw();
    }

    function openModal() {
      modal.hidden = false;
      modal.classList.remove('card-ready');
      document.body.style.overflow = 'hidden';
      rotX = 0; rotY = 0; flipped = false;
      updateTransform();
      startParticles();

      if (loader) {
        loader.classList.remove('hide');
        let p = 0;
        const step = () => {
          p = Math.min(100, p + 14);
          if (loaderFill) loaderFill.style.width = p + '%';
          if (loaderPct) loaderPct.textContent = 'LOADING THE CARD ' + String(p).padStart(2, '0') + '%';
          if (p < 100) setTimeout(step, 32);
          else {
            setTimeout(() => {
              loader.classList.add('hide');
              setTimeout(() => modal.classList.add('card-ready'), 160);
            }, 140);
          }
        };
        step();
      } else {
        modal.classList.add('card-ready');
      }
      card.focus();
    }

    function closeModal() {
      modal.hidden = true;
      modal.classList.remove('card-ready');
      document.body.style.overflow = '';
      if (particleAnim) cancelAnimationFrame(particleAnim);
    }

    function toggleFlip() {
      flipped = !flipped;
      card.classList.add('flipping');
      updateTransform();
      setTimeout(() => card.classList.remove('flipping'), 740);
    }

    openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    card.addEventListener('mousemove', (e) => {
      if (dragging || reducedMotion) return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      rotY = (nx - 0.5) * 22;
      rotX = (0.5 - ny) * 20;
      if (holo) {
        holo.style.setProperty('--mx', (nx * 100).toFixed(1) + '%');
        holo.style.setProperty('--my', (ny * 100).toFixed(1) + '%');
      }
      updateTransform();
    });

    card.addEventListener('mouseleave', () => {
      if (!dragging) {
        rotX = 0;
        rotY = 0;
        updateTransform();
      }
    });

    card.addEventListener('pointerdown', (e) => {
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      baseX = rotX;
      baseY = rotY;
      card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      rotY = baseY + (e.clientX - startX) * 0.45;
      rotX = Math.max(-45, Math.min(45, baseX - (e.clientY - startY) * 0.35));
      updateTransform();
    });
    const endDrag = (e) => {
      dragging = false;
      try { card.releasePointerCapture(e.pointerId); } catch (err) {}
    };
    card.addEventListener('pointerup', endDrag);
    card.addEventListener('pointercancel', endDrag);
    card.addEventListener('dblclick', toggleFlip);

    document.addEventListener('keydown', (e) => {
      if (modal.hidden) return;
      if (e.key === 'Escape') closeModal();
      if (e.key.toLowerCase() === 'f') toggleFlip();
    });
  }

  /* ------------------------------------------------------------------------
     10. 5-STEP HIRE ME MODAL & LEGAL MODAL
     ------------------------------------------------------------------------ */
  function initModals() {
    const hireModal = document.getElementById('hireModal');
    const legalModal = document.getElementById('legalModal');
    const form = document.getElementById('hireForm');
    const steps = hireModal ? Array.from(hireModal.querySelectorAll('.hire-step')) : [];
    const stepText = document.getElementById('hireStepText');
    const progFill = document.getElementById('hireProgressFill');
    const backBtn = document.getElementById('hireBackBtn');
    const nextBtn = document.getElementById('hireNextBtn');
    const errorEl = document.getElementById('hireError');
    const successEl = document.getElementById('hireSuccess');

    let curStep = 1;
    const answers = { projectType: '', timeline: '', budget: '' };

    function renderStep() {
      steps.forEach((s) => s.classList.toggle('active', Number(s.dataset.step) === curStep));
      if (stepText) stepText.textContent = `STEP 0${curStep} / 05`;
      if (progFill) progFill.style.width = `${curStep * 20}%`;
      if (backBtn) backBtn.hidden = curStep === 1;
      if (nextBtn) {
        nextBtn.querySelector('span:first-child').textContent = curStep === 5 ? 'Send inquiry' : 'Next';
      }
      if (errorEl) errorEl.hidden = true;
    }

    function openHire() {
      if (!hireModal) return;
      curStep = 1;
      if (successEl) successEl.hidden = true;
      if (nextBtn) nextBtn.hidden = false;
      renderStep();
      hireModal.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    function closeHire() {
      if (!hireModal) return;
      hireModal.hidden = true;
      document.body.style.overflow = '';
    }

    if (hireModal) {
      hireModal.querySelectorAll('.hire-opt').forEach((opt) => {
        opt.addEventListener('click', () => {
          const group = opt.closest('.hire-options');
          const field = group.dataset.field;
          group.querySelectorAll('.hire-opt').forEach((o) => o.classList.remove('selected'));
          opt.classList.add('selected');
          answers[field] = opt.dataset.value;
          if (errorEl) errorEl.hidden = true;
        });
      });

      if (backBtn) {
        backBtn.addEventListener('click', () => {
          if (curStep > 1) {
            curStep -= 1;
            renderStep();
          }
        });
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          if (curStep === 1 && !answers.projectType) {
            errorEl.textContent = 'Please select a project type.';
            errorEl.hidden = false;
            return;
          }
          if (curStep === 2 && !answers.timeline) {
            errorEl.textContent = 'Please pick a target timeline.';
            errorEl.hidden = false;
            return;
          }
          if (curStep === 3 && !answers.budget) {
            errorEl.textContent = 'Please choose an estimated budget range.';
            errorEl.hidden = false;
            return;
          }
          if (curStep < 5) {
            curStep += 1;
            renderStep();
            return;
          }

          // Step 5 validation & submit
          const name = document.getElementById('hireName').value.trim();
          const email = document.getElementById('hireEmail').value.trim();
          const brief = document.getElementById('hireBrief').value.trim();
          if (!name || !email || !email.includes('@')) {
            errorEl.textContent = 'Please enter your name and a valid email address.';
            errorEl.hidden = false;
            return;
          }

          const subject = encodeURIComponent(`Project Inquiry: ${answers.projectType} (${name})`);
          const bodyText = encodeURIComponent(
            `Name: ${name}\nEmail: ${email}\nProject Type: ${answers.projectType}\nTimeline: ${answers.timeline}\nBudget: ${answers.budget}\n\nBrief:\n${brief || 'N/A'}`
          );
          steps.forEach((s) => s.classList.remove('active'));
          if (backBtn) backBtn.hidden = true;
          nextBtn.hidden = true;
          if (errorEl) errorEl.hidden = true;
          if (successEl) successEl.hidden = false;
          window.location.href = `mailto:you@example.com?subject=${subject}&body=${bodyText}`;
        });
      }

      hireModal.querySelectorAll('[data-close-hire]').forEach((el) => el.addEventListener('click', closeHire));
    }

    document.querySelectorAll('[data-open-hire]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        openHire();
      });
    });

    // Legal Modal
    const openLegal = document.getElementById('openLegalBtn');
    if (openLegal && legalModal) {
      openLegal.addEventListener('click', () => {
        legalModal.hidden = false;
        document.body.style.overflow = 'hidden';
      });
      legalModal.querySelectorAll('[data-close-legal]').forEach((el) => {
        el.addEventListener('click', () => {
          legalModal.hidden = true;
          document.body.style.overflow = '';
        });
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (hireModal && !hireModal.hidden) closeHire();
        if (legalModal && !legalModal.hidden) {
          legalModal.hidden = true;
          document.body.style.overflow = '';
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     INIT ALL
     ------------------------------------------------------------------------ */
  initPreloader();
  initClock();
  initHeader();
  initPullCord();
  initRoleCalendar();
  const openRoomFn = initRooms();
  initDoors(openRoomFn);
  initStory();
  initAbilityModal();
  initModals();
})();
