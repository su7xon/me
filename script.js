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

  /* Scroll events can fire several times per frame; the work only needs doing once */
  function oncePerFrame(fn) {
    let queued = 0;
    return () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; fn(); }); };
  }

  /* ------------------------------------------------------------------------
     EDITABLE PORTFOLIO DATA (Customize with your own projects & details)
     ------------------------------------------------------------------------ */
  const DOOR_CAPABILITIES = [
    {
      room: 'ai',
      title: 'AI & Machine Learning',
      tag: 'DATA IN, ANSWERS OUT',
      items: [
        'RAG that answers only from your documents',
        'Knowledge graphs built from live news',
        'CNN models that read photos',
        'Python scrapers and data pipelines',
        'Agents that collect, check and pass on data'
      ]
    },
    {
      room: 'web',
      title: 'Web & Full Stack',
      tag: 'FAST, CLEAN, SHIPPED',
      items: [
        'Full-stack web apps (React, Next.js, Node)',
        'GenAI & Agentic AI workflow dashboards',
        'Scalable REST/GraphQL APIs & databases',
        'Blockchain dApps & smart contract UIs',
        'Open-source tools & CI/CD automation'
      ]
    },
    {
      room: 'app',
      title: 'App & Agent Builds',
      tag: 'SMALL APPS, REAL USE',
      items: [
        'Mobile & cross-platform product builds',
        'AI copilot & autonomous agent interfaces',
        'Real-time telemetry & notification flows',
        'Offline-first sync & local encryption',
        'Rapid 24-48 hr hackathon MVP shipping'
      ]
    },
    {
      room: 'uiux',
      title: 'UI/UX & Systems',
      tag: 'RESEARCH FIRST, PIXELS SECOND',
      items: [
        'Product architecture & user journey mapping',
        'Developer & AI tool interface systems',
        'Interactive prototypes & usability testing',
        'High-craft motion & micro-interactions',
        'Clean handoff & reusable component kits'
      ]
    },
    {
      room: 'graphic',
      title: 'Decks & Visuals',
      tag: 'STORYTELLING THAT WINS',
      items: [
        '5x Hackathon & SIH winning pitch decks',
        'IDE Bootcamp product showcase visuals',
        'Open-source docs, banners & launch kits',
        'Social carousels & technical infographics',
        'Brand identity & poster typography'
      ]
    }
  ];

  const ROOM_CONTENT = {
    ai: {
      kicker: 'ROOM 01 · AI & MACHINE LEARNING',
      title: 'AI & Machine Learning',
      subtitle: 'Four systems I built: one answers from documents, one follows world news, one reads sand and one finds tenders.',
      type: 'stack-mon',
      cue: 'SCROLL TO EXPLORE',
      projects: [
        {
          icon: 'RA',
          iconBg: '#1d5c63',
          cat: 'RAG · L&T INTERNSHIP',
          name: 'Company Knowledge RAG',
          short: 'Answers only from company documents',
          desc: 'Ask a question and the answer comes only from the company\'s own documents. For privacy, nothing from outside is mixed in.',
          how: ['Documents are cut into small chunks', 'Each chunk is embedded and stored', 'A question pulls the closest chunks', 'The model answers from those chunks alone'],
          tags: ['RAG', 'Embeddings', 'Vector search', 'LLM'],
          art: 'screen-rag',
          wall: '#1d5c63',
          ask: 'Try a small version'
        },
        {
          icon: 'IN',
          iconBg: '#22304a',
          cat: 'KNOWLEDGE GRAPH · WORLD NEWS',
          name: 'INDRA',
          short: 'World news ontology on a clickable globe',
          desc: 'An ontology of world events. Click a country on the globe for its news, then ask what one event could do to others. It linked fighting abroad to an LPG shortage in India.',
          how: ['Scripts and agents collect news and video', 'Items are checked and sorted', 'Countries, resources and conflicts are linked', 'Risk spreads along those links'],
          tags: ['Ontology', 'Agents', 'RAG', 'Markov model', 'D3'],
          art: 'screen-indra',
          wall: '#22304a',
          url: 'https://github.com/su7xon/engine'
        },
        {
          icon: 'SG',
          iconBg: '#a4702c',
          cat: 'COMPUTER VISION · CNN',
          name: 'Beach Sand Analyser',
          short: 'CNN that measures sand grains from a photo',
          desc: 'Take a photo of beach sand and a CNN looks at it grain by grain, then reports size, mass, moisture, density and overall quality.',
          how: ['A photo of the sand goes in', 'CNN layers pick out edges, then shapes', 'Each grain is separated and measured', 'The readings become a quality result'],
          tags: ['CNN', 'Computer vision', 'Image analysis'],
          art: 'screen-sand',
          wall: '#a4702c'
        },
        {
          icon: 'TF',
          iconBg: '#5a4a8a',
          cat: 'PYTHON · WEB SCRAPING',
          name: 'Tender Fetcher',
          short: 'Collects government tenders in one list',
          desc: 'A Python scraper that brings government tenders into one searchable list, with the department, category, value, closing date and days left.',
          how: ['Python reads GeM, CPPP and state portals', 'Dates, titles and values are cleaned', 'Each tender is sorted by category', 'New ones land in a dashboard, with CSV export'],
          tags: ['Python', 'BeautifulSoup', 'Express', 'SQLite', 'React'],
          art: 'screen-tender',
          wall: '#5a4a8a',
          url: 'https://github.com/su7xon/tender-fetcher'
        }
      ]
    },
    web: {
      kicker: 'ROOM 02 · WEB & FULL STACK',
      title: 'Web Development',
      subtitle: 'Eight live sites and two AI tools. Open any of them.',
      type: 'stack-mon',
      cue: 'SCROLL TO EXPLORE',
      projects: [
        {
          icon: 'MM',
          iconBg: '#5c1119',
          cat: 'LIVE SITE · maulimobile.in',
          name: 'Mauli Mobile',
          short: 'Phone and electronics store',
          desc: 'A phone and electronics store with search, product launches, a cart and a wishlist.',
          tags: ['E-commerce', 'TypeScript'],
          img: 'images/sites/mauli.webp',
          live: true,
          url: 'https://www.maulimobile.in/'
        },
        {
          icon: '7C',
          iconBg: '#a3161a',
          cat: 'LIVE SITE · order.7cheesepizza.com',
          name: '7 Cheese Pizza',
          short: 'Online ordering for a pizza shop',
          desc: 'Online ordering for a pizza shop, with a veg and non-veg menu, delivery location and an installable app.',
          tags: ['E-commerce', 'TypeScript', 'Installable'],
          img: 'images/sites/pizza.webp',
          live: true,
          url: 'https://order.7cheesepizza.com/'
        },
        {
          icon: 'SH',
          iconBg: '#7a4a12',
          cat: 'LIVE SITE · divineguidancestudio.in',
          name: 'Shunyethra',
          short: 'Crystal shop with tarot bookings',
          desc: 'A crystal shop and tarot practice in one site: a store, a blog, services and bookings.',
          tags: ['E-commerce', 'TypeScript', 'Bookings'],
          img: 'images/sites/shunyethra.webp',
          live: true,
          url: 'https://divineguidancestudio.in/'
        },
        {
          icon: 'RS',
          iconBg: '#7a1f1f',
          cat: 'LIVE SITE · rovenstraps.in',
          name: 'Roven Straps',
          short: 'Leather belt store from Navi Mumbai',
          desc: 'A leather belt brand selling straight from the factory, with men\'s and women\'s collections, gifting and bulk orders.',
          tags: ['E-commerce', 'Bulk orders'],
          img: 'images/sites/roven.webp',
          live: true,
          url: 'https://rovenstraps.in/'
        },
        {
          icon: '3M',
          iconBg: '#1a1818',
          cat: 'LIVE SITE · the3monks.in',
          name: 'The III Monks',
          short: 'Streetwear label',
          desc: 'A streetwear label with hoodies, lowers and jackets, a season edit up front and cash on delivery.',
          tags: ['E-commerce', 'Fashion'],
          img: 'images/sites/monks.webp',
          live: true,
          url: 'https://the3monkssssss.netlify.app/'
        },
        {
          icon: 'DS',
          iconBg: '#6b2a24',
          cat: 'LIVE SITE · shona-emporium',
          name: 'Designer Studio',
          short: 'Sarees and bridal wear',
          desc: 'A saree and bridal wear boutique where you shop by fabric: silk, organza, jamdani, tussar and more.',
          tags: ['E-commerce', 'Next.js', 'Fashion'],
          img: 'images/sites/designer.webp',
          live: true,
          url: 'https://shona-emporium.netlify.app/'
        },
        {
          icon: 'HG',
          iconBg: '#a3161a',
          cat: 'LIVE SITE · HALDWANI',
          name: 'Hidden Gems',
          short: 'Men\'s clothing store in Haldwani',
          desc: 'A men\'s clothing store in Haldwani, with WhatsApp ordering and an AI style advisor that picks outfits.',
          tags: ['E-commerce', 'AI stylist', 'WhatsApp'],
          img: 'images/sites/hidden.webp',
          live: true,
          url: 'https://hidden-gems-mens-store-2026.netlify.app/'
        },
        {
          icon: 'SE',
          iconBg: '#2f6f7d',
          cat: 'LIVE SITE · SCIENCE',
          name: 'Scale Explorer',
          short: 'Zoom from a blue whale down to bacteria',
          desc: 'Zoom from a blue whale down to bacteria and see how big living things really are, metre to picometre.',
          tags: ['Interactive', 'Education'],
          art: 'scale',
          live: true,
          url: 'https://scaleoflife.netlify.app/'
        },
        {
          icon: 'VA',
          iconBg: '#66705d',
          cat: 'AI · EDUCATION',
          name: 'VedaAI',
          short: 'Generates question papers for teachers',
          desc: 'Teachers describe an assignment and get a structured question paper with sections, difficulty levels, marks and an answer key, ready as a PDF.',
          tags: ['React', 'Node.js', 'MongoDB', 'Redis', 'WebSockets'],
          art: 'veda',
          url: 'https://github.com/su7xon/VEDA-AI-'
        },
        {
          icon: 'CB',
          iconBg: '#a4552c',
          cat: 'AI · PROTOTYPE',
          name: 'Cattle Breed Predictor',
          short: 'Prototype for telling Indian cattle breeds apart',
          desc: 'A prototype for Indian cattle and buffalo: upload a photo, chat with a Gemini assistant about the breed, and browse breed profiles.',
          tags: ['React', 'TypeScript', 'Gemini'],
          art: 'cattle',
          url: 'https://github.com/su7xon/cattle-detecter-sih'
        }
      ]
    },
    app: {
      kicker: 'ROOM 03 · APP DEVELOPMENT',
      title: 'App Development',
      subtitle: 'Hackathon-winning mobile experiences, AI copilots, and crisp everyday utilities.',
      type: 'stack-phone',
      cue: 'SCROLL TO EXPLORE',
      projects: [
        {
          icon: 'DW',
          iconBg: '#b98a1f',
          cat: 'TRAVEL · LOCAL TAXI',
          name: 'DoorWay',
          desc: 'A local taxi app for door to door trips. It picks you up at your door and drops you at the door you are going to.',
          tags: ['Travel', 'Taxi booking', 'Door to door'],
          art: 'doorway',
          wall: '#22304a'
        },
        {
          icon: 'SI',
          iconBg: '#1f8f5a',
          cat: 'SIH 2025 FINALIST · MOBILE',
          name: 'Smart Civic & Field Companion',
          desc: 'Real-time mobile app built for Smart India Hackathon 2025 with offline sync, geo-tagging, and AI triage.',
          tags: ['SIH 2025', 'React Native', 'Offline Sync', 'GenAI'],
          art: 'screen-civic',
          wall: '#14553a'
        },
        {
          icon: 'ID',
          iconBg: '#f2672a',
          cat: 'IDE BOOTCAMP 2026 WINNER',
          name: 'Voice-First Agentic Assistant',
          desc: 'Winning prototype from IDE Bootcamp 2026 turning natural voice commands into automated multi-step actions.',
          tags: ['IDE 2026', 'Voice AI', 'Agents', 'Automation'],
          art: 'screen-echo',
          wall: '#4d1a40'
        },
        {
          icon: 'W3',
          iconBg: '#3d5bff',
          cat: 'MOBILE · BLOCKCHAIN',
          name: 'Gasless Pay & Split Wallet',
          desc: 'Clean peer-to-peer Web3 wallet with QR splits, biometric sign-off, and human-readable transaction previews.',
          tags: ['Blockchain', 'Biometrics', 'Mobile UI', 'Account Abstraction'],
          art: 'screen-vault',
          wall: '#ffc2de'
        },
        {
          icon: 'AU',
          iconBg: '#e5195f',
          cat: 'UTILITY · AUTOMATION',
          name: 'Habit & Focus Automator',
          desc: 'Minimalist mobile tracker that triggers webhooks, focus timers, and daily summaries automatically.',
          tags: ['Automation', 'iOS / Android', 'Widgets', 'Webhooks'],
          art: 'screen-pulse',
          wall: '#a3124a'
        }
      ]
    },
    uiux: {
      kicker: 'ROOM 04 · UI/UX DESIGN',
      title: 'UI/UX Design',
      subtitle: 'Interfaces and product systems designed to make complex AI, Web3, and dev tools feel effortless.',
      type: 'stack-mon',
      cue: 'SCROLL TO EXPLORE',
      projects: [
        {
          icon: 'UX',
          iconBg: '#5b3df5',
          cat: 'PRODUCT DESIGN · GENAI',
          name: 'Agentic Workflow Canvas UX',
          desc: 'Replaced dense JSON configs with a clean visual node editor and live step-by-step execution inspector.',
          tags: ['UX Research', 'Node UI', 'Figma', 'Prototyping'],
          art: 'screen-flow',
          wall: '#4527c9'
        },
        {
          icon: 'DS',
          iconBg: '#0f8f7e',
          cat: 'DESIGN SYSTEM · FULL STACK',
          name: 'Unified Engineering Design System',
          desc: 'Accessible token library with light/dark parity, keyboard navigation, and 45+ production components.',
          tags: ['Design System', 'Accessibility', 'CSS Tokens', 'Storybook'],
          art: 'screen-kit',
          wall: '#ff8f6b'
        },
        {
          icon: 'HK',
          iconBg: '#d63f1a',
          cat: 'HACKATHON SPRINT · 5X WINNER',
          name: '48-Hour Product Design Playbook',
          desc: 'Rapid wireframe-to-interactive-prototype workflow used across 5 winning national hackathon submissions.',
          tags: ['Rapid UX', 'Pitch Flows', 'Micro-UI', 'User Testing'],
          art: 'screen-sprint',
          wall: '#d63f1a'
        }
      ]
    },
    graphic: {
      kicker: 'ROOM 05 · GRAPHIC DESIGN & DECKS',
      title: 'Graphic Design',
      subtitle: 'Posters, winning moments and launch kits, pinned across 5 clotheslines. Scroll to walk the line.',
      type: 'worlds',
      cue: 'SCROLL TO WALK THE LINE',
      worlds: [
        {
          num: '01',
          name: 'Posters',
          cat: 'POSTERS · COLLAGES',
          wbg: '#f2672a',
          wfg: '#1a1818',
          wacc: '#1a1818',
          prints: [
            { title: 'Open to Connect', cap: 'LinkedIn poster', img: 'images/posters/open-to-connect.webp', w: 1080, h: 1325, tilt: '-1.8deg' },
            { title: 'Code bhi creamy, pasta bhi creamy', cap: 'LinkedIn poster', img: 'images/posters/code-bhi-creamy.webp', w: 1080, h: 1347, tilt: '1.5deg' },
            { title: 'The blue locker', cap: 'Photo collage', img: 'images/posters/blue-locker.webp', w: 1080, h: 1347, tilt: '-1.2deg' },
            { title: 'AI Engineer, crispy on both sides', cap: 'LinkedIn poster', img: 'images/posters/ai-engineer.webp', w: 1080, h: 1347, tilt: '1.8deg' },
            { title: 'Where’d all the time go?', cap: 'Photo collage', img: 'images/posters/pink-locker.webp', w: 903, h: 1600, tilt: '-1.4deg' },
            { title: 'Eligibility', cap: 'LinkedIn poster', img: 'images/posters/eligibility.webp', w: 1080, h: 1347, tilt: '1.3deg' }
          ]
        },
        {
          num: '02',
          name: 'Winning moments',
          cat: 'PHOTOS · HACKATHONS',
          wbg: '#22304a',
          wfg: '#f4f0eb',
          wacc: '#f4c95d',
          prints: [
            { title: 'Smart India Hackathon 2025', cap: 'Finalist', img: 'images/wins/sih-2025.webp', w: 1200, h: 700, tilt: '-1.4deg' },
            { title: 'IDE Bootcamp, on stage', cap: 'Winner', img: 'images/wins/ide-stage.webp', w: 1200, h: 802, tilt: '1.2deg' },
            { title: 'IDE Bootcamp 2026', cap: 'Winner', img: 'images/wins/ide-bootcamp.webp', w: 960, h: 1280, tilt: '-1deg' },
            { title: 'SGU Hack X 1.0, on stage', cap: 'Won', img: 'images/wins/sgu-stage.webp', w: 1200, h: 900, tilt: '1.6deg' },
            { title: 'Team Buzz Bizz', cap: 'Won', img: 'images/wins/sgu-team.webp', w: 1139, h: 868, tilt: '-1.4deg' },
            { title: 'The GitHub cup', cap: 'Winner', img: 'images/wins/github-trophy.webp', w: 1200, h: 1542, tilt: '1.2deg' },
            { title: 'Startup Genesis 2025', cap: 'Runner-up', img: 'images/wins/startup-genesis.webp', w: 608, h: 840, tilt: '-1deg' },
            { title: 'Sandhaan', cap: 'Tech Fest', img: 'images/wins/sandhaan.webp', w: 1200, h: 900, tilt: '1.6deg' },
            { title: 'Revibe', cap: 'Winner', img: 'images/wins/revibe.webp', w: 1200, h: 1570, tilt: '-1.4deg' }
          ]
        },
        {
          num: '03',
          name: 'GenAI & Web3 Kits',
          cat: 'SOCIAL & LAUNCH CAROUSELS',
          wbg: '#C4B0B0',
          wfg: '#1A1818',
          wacc: '#4A3C3C',
          prints: [
            { title: 'Agentic AI Playbook', cap: 'Carousel · 6 slides', bg: '#22304a', deck: 'Carousel · 6 slides', tilt: '-1.8deg' },
            { title: 'Zero-Knowledge Intro', cap: 'Carousel · 5 slides', bg: '#4a3540', deck: 'Carousel · 5 slides', tilt: '1.4deg' },
            { title: 'Automation Cheatsheet', cap: 'Carousel · 7 slides', bg: '#5a6b5c', deck: 'Carousel · 7 slides', tilt: '-1.2deg' },
            { title: 'OSS Release Notes', cap: 'Carousel · 4 slides', bg: '#a4552c', deck: 'Carousel · 4 slides', tilt: '1.8deg' },
            { title: 'Hackathon Checklist', cap: 'Carousel · 5 slides', bg: '#2d2928', deck: 'Carousel · 5 slides', tilt: '-1.5deg' }
          ]
        },
        {
          num: '04',
          name: 'Open Source Posters',
          cat: 'COMMUNITY · BRANDING',
          wbg: '#6B5C5C',
          wfg: '#F3EEEC',
          wacc: '#E8D6D6',
          prints: [
            { title: 'Hacktoberfest Haldwani', cap: 'Event Poster', bg: '#1f2937', tilt: '-1.4deg' },
            { title: 'DevSummit Sticker Pack', cap: 'Identity Set', bg: '#7c2d12', tilt: '1.7deg' },
            { title: 'CLI Launch Banner', cap: 'Open Graph Art', bg: '#312e81', tilt: '-1.1deg' },
            { title: 'Builder Manifesto', cap: 'Typography Print', bg: '#18181b', tilt: '1.5deg' }
          ]
        },
        {
          num: '05',
          name: 'Identity & Marks',
          cat: 'LOGOS · TYPOGRAPHY',
          wbg: '#1A1818',
          wfg: '#E8E4E0',
          wacc: '#C4B0B0',
          prints: [
            { title: 'AgentFlow Monogram', cap: 'Logomark', bg: '#22304a', dark: true, tilt: '-1.7deg' },
            { title: 'ChainVerify Seal', cap: 'Badge System', bg: '#4a3540', dark: true, tilt: '1.5deg' },
            { title: 'OpsPulse Wordmark', cap: 'Typography', bg: '#5a6b5c', dark: true, tilt: '-1.2deg' },
            { title: 'Uttarakhand Dev Club', cap: 'Community Crest', bg: '#a4552c', dark: true, tilt: '1.9deg' },
            { title: 'Ayush Personal Stamp', cap: 'Signature Mark', bg: '#2b2626', dark: true, tilt: '-1.4deg' }
          ]
        }
      ]
    },
    photo: {
      kicker: 'ROOM 06 · PHOTOGRAPHY',
      title: 'Photography',
      subtitle: 'Frames from Haldwani, Uttarakhand & late-night builds. Drag anywhere to look around.',
      type: 'spatial',
      frames: [
        { label: '01 · Haldwani Dawn', x: 60, y: 40, z: 1.04, fx: '10px', fy: '-12px', fr: '1.8deg', fdl: '0s', b: '0.05s', bg: 'linear-gradient(155deg,#5a4b3f,#1f1a16)' },
        { label: '02 · Foothill Mist', x: 330, y: 20, z: 0.94, fx: '-9px', fy: '11px', fr: '-1.4deg', fdl: '-2.5s', b: '0.12s', bg: 'linear-gradient(155deg,#334352,#141a21)' },
        { label: '03 · Hackathon 3AM', x: 610, y: 65, z: 1.08, fx: '12px', fy: '8px', fr: '1.2deg', fdl: '-5s', b: '0.18s', bg: 'linear-gradient(155deg,#4f4048,#1b1619)' },
        { label: '04 · Mountain Highway', x: 170, y: 315, z: 0.98, fx: '-11px', fy: '-9px', fr: '-1.6deg', fdl: '-1.5s', b: '0.24s', bg: 'linear-gradient(155deg,#6b4836,#241712)' },
        { label: '05 · Quiet Pine Trail', x: 465, y: 335, z: 1.05, fx: '8px', fy: '12px', fr: '1.5deg', fdl: '-4s', b: '0.30s', bg: 'linear-gradient(155deg,#3d4d40,#171e18)' },
        { label: '06 · Concrete & Neon', x: 750, y: 275, z: 0.95, fx: '-8px', fy: '-10px', fr: '-1.2deg', fdl: '-6.5s', b: '0.36s', bg: 'linear-gradient(155deg,#524e4b,#1d1b1a)' },
        { label: '07 · Nainital Dusk', x: 960, y: 90, z: 1.02, fx: '10px', fy: '9px', fr: '1.4deg', fdl: '-3.2s', b: '0.42s', bg: 'linear-gradient(155deg,#3c3852,#15131f)' },
        { label: '08 · Studio Desk', x: 980, y: 360, z: 0.96, fx: '-10px', fy: '10px', fr: '-1.5deg', fdl: '-7.5s', b: '0.48s', bg: 'linear-gradient(155deg,#5c493e,#1c1714)' }
      ]
    }
  };

  /* ------------------------------------------------------------------------
     1. PRELOADER & REVEAL CHOREOGRAPHY (6 staggered pills + curtain wipe)
     ------------------------------------------------------------------------ */
  function initPreloader() {
    const loader = document.getElementById('preloader');
    const count = document.getElementById('ldCount');
    const fill = document.getElementById('ldFill');
    const pills = loader ? Array.from(loader.querySelectorAll('.ld__pill')) : [];
    if (!loader) {
      document.body.classList.add('ready');
      return;
    }

    if (reducedMotion) {
      loader.classList.add('done');
      document.body.classList.add('ready');
      return;
    }

    // Stagger pills in
    pills.forEach((pill, i) => {
      setTimeout(() => pill.classList.add('on'), 60 + i * 65);
    });

    let pct = 0;
    const step = () => {
      pct = Math.min(100, pct + Math.floor(Math.random() * 11) + 7);
      if (count) count.textContent = String(pct).padStart(3, '0');
      if (fill) fill.style.transform = `scaleX(${(pct / 100).toFixed(3)})`;

      if (pct < 100) {
        setTimeout(step, 38);
      } else {
        setTimeout(() => {
          loader.classList.add('out');
          setTimeout(() => document.body.classList.add('ready'), 260);
          setTimeout(() => loader.classList.add('done'), 980);
        }, 320);
      }
    };
    setTimeout(step, 90);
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
    let lastSection = '';
    let toTopShown = false;
    const away = (on) => {
      if (hdr.classList.contains('away') === on) return;
      hdr.classList.toggle('away', on);
      document.body.classList.toggle('reading', on); // mobile.css: dock, sticky rows
    };

    function onScroll() {
      const y = window.scrollY;
      if (hdr) {
        hdr.classList.toggle('stuck', y > 24);
        const roomOpen = !document.getElementById('roomOverlay').hidden;
        const drawerOpen = drawer && drawer.classList.contains('open');
        if (!roomOpen && !drawerOpen && y > 160 && y > lastY + 4) {
          away(true);
        } else if (y < lastY - 4 || y <= 160) {
          away(false);
        }
      }
      const footerEl = document.getElementById('contact-footer');
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollPct = Math.max(0, Math.min(1, y / maxScroll));

      if (toTop) {
        const nearFooter = footerEl && footerEl.getBoundingClientRect().top < window.innerHeight - 60;
        const show = y > window.innerHeight * 0.65 && !nearFooter;
        if (show !== toTopShown) toTop.classList.toggle('show', show);
        toTopShown = show;
        if (show) toTop.style.setProperty('--scroll-p', scrollPct.toFixed(3));
      }

      // Active nav highlight by scroll section
      const worksEl = document.getElementById('works');
      const aboutEl = document.getElementById('about');
      const boardEl = document.getElementById('board');
      let current = 'home';
      if (aboutEl && y + window.innerHeight * 0.4 >= aboutEl.offsetTop) {
        current = 'about';
      } else if (boardEl && y + window.innerHeight * 0.4 >= boardEl.offsetTop) {
        current = 'board';
      } else if (worksEl && y + window.innerHeight * 0.4 >= worksEl.offsetTop) {
        current = 'works';
      }
      if (current !== lastSection && document.getElementById('roomOverlay').hidden) {
        lastSection = current;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.dataset.section === current);
        });
      }

      lastY = y;
    }

    window.addEventListener('scroll', oncePerFrame(onScroll), { passive: true });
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
     4. HANGING PULL CORD S-CURVE WHIP PHYSICS + VIEW TRANSITIONS DARK MODE
     ------------------------------------------------------------------------ */
  function toggleThemeMode() {
    const html = document.documentElement;
    const next = html.getAttribute('data-mode') === 'dark' ? 'light' : 'dark';

    const apply = () => {
      html.setAttribute('data-mode', next);
      window.dispatchEvent(new CustomEvent('lights', { detail: next })); // lab.js: torch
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
    // 3 dynamic nodes below anchor (40,0) for realistic S-curve whip physics
    const nodes = [
      { x: restX, y: restY * 0.34, vx: 0, vy: 0, rx: restX, ry: restY * 0.34 },
      { x: restX, y: restY * 0.68, vx: 0, vy: 0, rx: restX, ry: restY * 0.68 },
      { x: restX, y: restY, vx: 0, vy: 0, rx: restX, ry: restY }
    ];

    let dragging = false;
    let startClientX = 0;
    let startClientY = 0;
    let movedDist = 0;
    let pulledEnough = false;
    let rafId = null;

    function drawRope() {
      const n0 = nodes[0], n1 = nodes[1], n2 = nodes[2];
      const d = `M${restX} 0 C${n0.x.toFixed(1)} ${n0.y.toFixed(1)}, ${n1.x.toFixed(1)} ${n1.y.toFixed(1)}, ${n2.x.toFixed(1)} ${n2.y.toFixed(1)}`;
      rope.setAttribute('d', d);
      if (ropeShadow) ropeShadow.setAttribute('d', d);
      if (ropeBraid) ropeBraid.setAttribute('d', d);
      hit.style.transform = `translate(${(n2.x - restX).toFixed(1)}px, ${(n2.y - restY).toFixed(1)}px)`;
    }

    function tick() {
      let moving = dragging;
      if (!dragging) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          const prev = i === 0 ? { x: restX, y: 0 } : nodes[i - 1];
          const next = i < nodes.length - 1 ? nodes[i + 1] : null;
          const targetX = next ? (prev.x * 0.45 + next.x * 0.35 + n.rx * 0.2) : n.rx;
          const targetY = next ? (prev.y * 0.45 + next.y * 0.35 + n.ry * 0.2) : n.ry;
          const k = i === 2 ? 0.16 : 0.22;
          const damp = i === 2 ? 0.86 : 0.82;
          n.vx = (n.vx + (targetX - n.x) * k) * damp;
          n.vy = (n.vy + (targetY - n.y) * k) * damp;
          n.x += n.vx;
          n.y += n.vy;
          if (Math.abs(n.x - n.rx) > 0.08 || Math.abs(n.y - n.ry) > 0.08 || Math.abs(n.vx) > 0.08 || Math.abs(n.vy) > 0.08) {
            moving = true;
          }
        }
        drawRope();
      } else {
        // Gentle lag on upper rope nodes while dragging
        nodes[0].x += (restX + (nodes[2].x - restX) * 0.28 - nodes[0].x) * 0.28;
        nodes[0].y += (nodes[2].y * 0.34 - nodes[0].y) * 0.28;
        nodes[1].x += (restX + (nodes[2].x - restX) * 0.68 - nodes[1].x) * 0.34;
        nodes[1].y += (nodes[2].y * 0.68 - nodes[1].y) * 0.34;
        drawRope();
      }

      if (moving) {
        rafId = requestAnimationFrame(tick);
      } else {
        nodes.forEach((n) => { n.x = n.rx; n.y = n.ry; n.vx = 0; n.vy = 0; });
        drawRope();
        rafId = null;
      }
    }

    function startLoop() {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    // Gentle residual sway when cord drops in after hero
    if (!reducedMotion) {
      setTimeout(() => {
        nodes[1].vx = -4.5;
        nodes[2].vx = 6.5;
        startLoop();
      }, 1750);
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
      nodes[2].x = restX + Math.max(-52, Math.min(52, dx * 0.78));
      nodes[2].y = restY + Math.max(-22, Math.min(82, dy * 0.9));
      if (dy > 28) pulledEnough = true;
    });

    function release(e) {
      if (!dragging) return;
      dragging = false;
      try { hit.releasePointerCapture(e.pointerId); } catch (err) {}

      if (movedDist < 8 || pulledEnough) {
        if (movedDist < 8) {
          nodes[1].vx = -9;
          nodes[2].vx = 11;
          nodes[2].vy = 16;
        } else {
          // Whip snap-back impulse opposite release offset
          nodes[0].vx = (restX - nodes[2].x) * 0.18;
          nodes[1].vx = -(restX - nodes[2].x) * 0.24;
          nodes[2].vy = -6;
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
        nodes[1].vx = -8;
        nodes[2].vx = 10;
        nodes[2].vy = 14;
        startLoop();
        toggleThemeMode();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. 3D FLIP-CALENDAR ROLE CARD (with cast shadow & back face toss)
     ------------------------------------------------------------------------ */
  function initRoleCalendar() {
    const cal = document.getElementById('cal');
    const roleBase = document.getElementById('calRoleBase');
    const roleLeaf = document.getElementById('calRoleLeaf');
    const leaf = document.getElementById('calLeaf');
    const cast = document.getElementById('calCast');
    const count = document.getElementById('calCount');
    if (!cal || !roleBase || !roleLeaf || !leaf) return;

    const roles = [
      'AI & ML Developer',
      'GenAI & Agent Builder',
      'Full Stack Developer',
      'Automation Engineer',
      'Blockchain Developer'
    ];
    let idx = 0;
    let animating = false;

    /* Every role is laid out once, stacked in one spot. The card is as wide as the longest,
       so a flip only shows and hides words and never resizes anything. */
    const stack = (box) => {
      box.innerHTML = roles.map((r) => `<span>${r.replace('&', '&amp;')}</span>`).join('');
      return Array.from(box.children);
    };
    const under = stack(roleBase);
    const over = stack(roleLeaf);
    const show = (set, on) => set.forEach((el, i) => el.classList.toggle('on', i === on));
    show(under, 0);
    show(over, 0);

    function flipNext() {
      if (animating) return;
      idx = (idx + 1) % roles.length;
      show(under, idx);                          // the top sheet still shows the old role
      if (count) count.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(roles.length).padStart(2, '0');
      if (reducedMotion) return;
      animating = true;
      const time = { duration: 780, easing: 'cubic-bezier(0.45, 0.05, 0.25, 1)' };
      if (cast) cast.animate([{ opacity: 0 }, { opacity: 0.8, offset: 0.4 }, { opacity: 0 }], time);
      leaf.animate([
        { transform: 'rotateX(0deg)', opacity: 1 },
        { opacity: 1, offset: 0.72 },
        { transform: 'rotateX(176deg)', opacity: 0 }
      ], time).finished.catch(() => {}).then(() => {
        show(over, idx);                         // ready for the next flip while it is out of sight
        animating = false;
      });
    }

    const autoFlip = () => {
      if (window.scrollY < window.innerHeight && document.body.style.overflow !== 'hidden') flipNext();
    };
    let timer = setInterval(autoFlip, 3000);
    cal.addEventListener('click', () => {
      clearInterval(timer);
      flipNext();
      timer = setInterval(autoFlip, 3000);
    });
    cal.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clearInterval(timer);
        flipNext();
        timer = setInterval(autoFlip, 3000);
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. DOORS GALLERY + TYPEWRITER + STAGGERED BREAKDOWN + 3-STAGE ZOOM
     ------------------------------------------------------------------------ */
  /* The room is shown through the doorway, then the doorway grows past the screen.
     Everything here is transform and opacity only, so the GPU runs it even while the page is busy:
     #roomHole is a door-shaped window that grows, #roomView undoes that growth for the room inside. */
  function walkThrough(door, goingIn) {
    const hole = document.getElementById('roomHole');
    const view = document.getElementById('roomView');
    const camera = document.getElementById('doorsCamera');
    const panel = door.querySelector('.door__panel');
    const r = door.getBoundingClientRect();
    const cr = camera.getBoundingClientRect();
    const W = document.documentElement.clientWidth, H = window.innerHeight;
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const arch = r.height / 2 - r.width / 2;
    const S = 1.1 * Math.max(cx / (r.width / 2), (W - cx) / (r.width / 2), cy / arch, (H - cy) / (r.height / 2), 3);
    const far = r.height / H;
    const style = getComputedStyle(door);
    const ajar = getComputedStyle(panel).transform; // carry on from however far it is open

    const layer = document.createElement('div');
    layer.className = 'portal';
    layer.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--door:${style.getPropertyValue('--door')};--door-dk:${style.getPropertyValue('--door-dk')};--glow:${style.getPropertyValue('--glow')}`;
    const light = document.createElement('i');
    light.className = 'portal__light';
    const leaf = panel.cloneNode(true);
    layer.append(light, leaf);
    document.body.appendChild(layer);
    panel.style.visibility = 'hidden';
    document.body.classList.add('walking');

    /* The window is laid out at its final size and starts scaled down to the door */
    const left = cx - r.width * S / 2, top = cy - r.height * S / 2;
    hole.style.cssText = `inset:auto;left:${left}px;top:${top}px;width:${r.width * S}px;height:${r.height * S}px;border-radius:${r.width * S / 2}px ${r.width * S / 2}px 0 0;overflow:hidden;--room-wall:${style.getPropertyValue('--door-dk')}`;
    view.style.cssText = `inset:auto;left:${-left}px;top:${-top}px;width:${W}px;height:${H}px`;
    camera.style.transformOrigin = `${cx - cr.left}px ${cy - cr.top}px`;

    const STEPS = 48;
    const glide = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(2 - 2 * u, 3) / 2);
    const path = (fn) => Array.from({ length: STEPS + 1 }, (_, i) => {
      const e = glide(i / STEPS);
      return { transform: fn(goingIn ? e : 1 - e) };
    });
    const grow = (e) => Math.pow(S, e);            // even walking pace all the way in
    const zoom = goingIn ? [950, 300] : [850, 0];
    const anims = [];
    const run = (el, frames, duration, delay, easing = 'linear') => {
      const a = el.animate(frames, { duration, delay, easing, fill: 'both' });
      a.pause();
      anims.push(a);
    };
    run(camera, path((e) => `scale(${grow(e)})`), ...zoom);
    run(layer, path((e) => `scale(${grow(e)})`), ...zoom);
    run(hole, path((e) => `scale(${grow(e) / S})`), ...zoom);
    run(view, path((e) => {
      const k = grow(e) / S, a = Math.pow(far, 1 - e);
      const mx = cx + (W / 2 - cx) * e, my = cy + (H / 2 - cy) * e;
      return `translate(${cx + (mx - cx) / k - W / 2}px, ${cy + (my - cy) / k - H / 2}px) scale(${a / k})`;
    }), ...zoom);
    const shut = { transform: goingIn ? ajar : 'rotateY(0deg)' }, open = { transform: 'rotateY(-104deg)' };
    if (goingIn) run(leaf, [shut, open], 760, 60, 'cubic-bezier(0.45, 0, 0.2, 1)');
    else run(leaf, [open, shut], 560, 560, 'cubic-bezier(0.4, 0, 0.2, 1)');
    const glow = [{ opacity: 1 }, { opacity: 0 }];
    if (goingIn) run(light, glow, 750, 250, 'ease-in-out');
    else run(light, glow.reverse(), 450, 420, 'ease-in-out');

    const handle = leaf.querySelector('.door__handle');
    if (goingIn && handle) handle.animate([{ transform: 'none' }, { transform: 'rotate(-28deg)' }], { duration: 140, easing: 'ease-out', fill: 'forwards' });

    /* Let the room lay out, paint and decode its pictures behind the closed door first */
    const pics = Array.from(view.querySelectorAll('img')).slice(0, 2).map((i) => i.decode().catch(() => {}));
    const ready = Promise.race([Promise.all(pics), new Promise((ok) => setTimeout(ok, 250))]);
    const painted = new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(ok))));
    return Promise.all([ready, painted]).then(() => {
      const now = document.timeline.currentTime ?? performance.now();
      anims.forEach((a) => { a.startTime = now; });   // one shared clock keeps the edges together
      const bail = new Promise((ok) => setTimeout(ok, 2000)); // some phones never fire finished: clean up anyway, never stay stuck
      return Promise.race([Promise.all(anims.map((a) => a.finished)), bail]);
    }).catch(() => {}).then(() => {
      hole.style.cssText = goingIn ? `--room-wall:${style.getPropertyValue('--door-dk')}` : '';
      view.style.cssText = '';
      anims.forEach((a) => a.cancel());
      layer.remove();
      document.body.classList.remove('walking');
      panel.style.visibility = '';
      camera.style.transformOrigin = '';
    });
  }

  function initDoors(openRoomFn) {
    const section = document.getElementById('works');
    const camera = document.getElementById('doorsCamera');
    const doors = document.querySelectorAll('.door');
    const info = document.getElementById('doorInfo');
    const infoTag = document.getElementById('doorInfoTag');
    const infoTitle = document.getElementById('doorInfoTitle');
    const infoList = document.getElementById('doorInfoList');
    const cursor = document.getElementById('doorCursor');
    const titleEl = document.getElementById('doorsTitle');
    const typeEl = document.getElementById('doorsType');
    if (!section || !doors.length || !info) return;

    let entering = false;
    let sectionSeen = false;                     // rooms are only built early once the doors are on screen
    new IntersectionObserver(([e], io) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      sectionSeen = true;
      const near = section.querySelector('.door.near');
      if (near) document.dispatchEvent(new CustomEvent('stage-room', { detail: near.dataset.room }));
    }, { threshold: 0.4 }).observe(section);

    // Typewriter entrance when #works enters viewport
    if (titleEl && typeEl) {
      const fullText = 'Magic happens behind the doors';
      if (reducedMotion) {
        typeEl.textContent = fullText;
        titleEl.classList.add('typed');
      } else {
        let typed = false;
        const obs = new IntersectionObserver((entries) => {
          if (!typed && entries.some((e) => e.isIntersecting)) {
            typed = true;
            obs.disconnect();
            let i = 0;
            const typeNext = () => {
              i += 1;
              typeEl.textContent = fullText.slice(0, i);
              if (i < fullText.length) {
                setTimeout(typeNext, 28);
              } else {
                setTimeout(() => titleEl.classList.add('typed'), 650);
              }
            };
            typeNext();
          }
        }, { threshold: 0.25 });
        obs.observe(section);
      }
    }

    function focusDoor(door) {
      if (entering) return;
      const idx = Number(door.dataset.door);
      const data = DOOR_CAPABILITIES[idx];
      if (!data) return;

      section.classList.add('focused');
      doors.forEach((d) => d.classList.toggle('active', d === door));
      if (sectionSeen) document.dispatchEvent(new CustomEvent('stage-room', { detail: door.dataset.room }));

      infoTag.textContent = data.tag;
      infoTitle.textContent = data.title;
      infoList.innerHTML = data.items
        .map((item, i) => `<li style="--li-i:${i}">${item}</li>`)
        .join('');
      info.classList.remove('side-left', 'side-right');
      info.classList.add(door.dataset.side === 'left' ? 'side-left' : 'side-right', 'show');
    }

    function clearDoors() {
      if (entering) return;
      section.classList.remove('focused');
      doors.forEach((d) => d.classList.remove('active'));
      info.classList.remove('show');
    }

    function enterDoor(door) {
      const roomKey = door.dataset.room;
      if (reducedMotion || !camera) {
        openRoomFn(roomKey);
        return;
      }
      if (entering) return;
      entering = true;

      // Step 1: restore visibility of all doors, hide cursor & info card
      section.classList.remove('focused', 'cursor-active');
      if (cursor) cursor.classList.remove('visible');
      info.classList.remove('show');
      doors.forEach((d) => d.classList.remove('active'));

      const overlay = document.getElementById('roomOverlay');
      door.classList.add('unlatch');
      /* Phones and tablets get a light entrance: the panel swings and the room fades in over it.
         The full walk-through scales the room hole to thousands of pixels, which freezes or stalls on phone GPUs. */
      const light = window.matchMedia('(max-width: 720px)').matches || (window.matchMedia('(pointer: coarse)').matches && window.innerWidth <= 1024);
      if (light) {
        const panel = door.querySelector('.door__panel');
        const swing = panel.animate(
          [{ transform: 'rotateY(0deg)' }, { transform: 'rotateY(-102deg)' }],
          { duration: 540, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'both' }
        );
        setTimeout(() => {
          openRoomFn(roomKey);
          overlay.dataset.mobileDoor = roomKey; // closeRoom swings this panel shut again on the way out
        }, 200);
        setTimeout(() => {
          swing.cancel();
          door.classList.remove('unlatch');
          entering = false;
        }, 980);
        return;
      }
      overlay.classList.add('via-door');
      overlay.dataset.door = roomKey;
      openRoomFn(roomKey);
      walkThrough(door, true).then(() => {
        door.classList.remove('unlatch');
        entering = false;
      });
    }
    section.addEventListener('left', clearDoors);

    // Phones: the doors are a swipe row. The one in the middle stands ajar.
    const phone = window.matchMedia('(max-width: 720px)');
    const row = document.getElementById('doorRow');
    const middleDoor = () => {
      const mid = window.innerWidth / 2;
      const off = (d) => { const r = d.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - mid); };
      return Array.from(doors).reduce((a, b) => (off(b) < off(a) ? b : a));
    };
    function settleRow() {
      if (entering) return;
      if (!phone.matches) {
        doors.forEach((d) => d.classList.remove('near'));
        return;
      }
      const door = middleDoor();
      if (door.classList.contains('near') && info.classList.contains('show')) return;
      doors.forEach((d) => d.classList.toggle('near', d === door));
      focusDoor(door);
    }
    let rowTick = 0;
    row.addEventListener('scroll', () => {
      if (!rowTick) rowTick = requestAnimationFrame(() => { rowTick = 0; settleRow(); });
    }, { passive: true });
    section.addEventListener('left', settleRow);
    document.addEventListener('left-room', () => { clearDoors(); settleRow(); });
    phone.addEventListener('change', () => { clearDoors(); settleRow(); });
    settleRow();

    doors.forEach((door) => {
      door.addEventListener('mouseenter', () => { if (!phone.matches) focusDoor(door); });
      door.addEventListener('focus', () => { if (!phone.matches) focusDoor(door); });
      door.addEventListener('click', () => {
        if (phone.matches) {
          const r = door.getBoundingClientRect();
          if (Math.abs(r.left + r.width / 2 - window.innerWidth / 2) > r.width * 0.4) {
            // too far from the middle to mean "go in": bring it to the middle first (instantly, so the next tap lands cleanly)
            door.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' });
            return;
          }
        }
        enterDoor(door);
      });
    });

    const stage = document.getElementById('doorsStage');
    if (stage) {
      stage.addEventListener('mouseleave', () => { if (!phone.matches) clearDoors(); });
    }

    // Magnetic "Click to enter" pill cursor (pointer devices only)
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover && cursor && !reducedMotion) {
      let cx = -100, cy = -100, tx = -100, ty = -100, active = false;

      function moveCursor() {
        cx += (tx - cx) * 0.22;
        cy += (ty - cy) * 0.22;
        cursor.style.transform = `translate3d(${(cx + 14).toFixed(1)}px, ${(cy + 14).toFixed(1)}px, 0)`;
        if (active && !entering) requestAnimationFrame(moveCursor);
      }

      doors.forEach((door) => {
        door.addEventListener('mouseenter', (e) => {
          if (entering) return;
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
     7. EMBEDDED ROOM OVERLAYS (Stacking 3D Devices, Clothesline Worlds, Spatial Wall + Lightbox)
     ------------------------------------------------------------------------ */
  function initRooms() {
    const overlay = document.getElementById('roomOverlay');
    const frame = document.getElementById('roomFrame');
    const body = document.getElementById('roomBody');
    const backBtn = document.getElementById('roomBackBtn');
    const navLinks = document.querySelectorAll('.hdr__link');
    if (!overlay || !body || !frame) return;

    let cleanups = [];
    function runCleanups() {
      cleanups.forEach((fn) => fn());
      cleanups = [];
    }

    // Shared Full-Screen Lightbox (.lb) for Graphic Prints & Photography
    function ensureLightbox() {
      let lb = document.getElementById('roomLightbox');
      if (lb) return lb;
      lb = document.createElement('div');
      lb.id = 'roomLightbox';
      lb.className = 'lb';
      lb.hidden = true;
      lb.setAttribute('role', 'dialog');
      lb.setAttribute('aria-modal', 'true');
      lb.innerHTML = `
        <div class="lb__top">
          <span class="lb__meta mono" id="lbMeta"></span>
          <button class="lb__close" id="lbClose" type="button" aria-label="Close lightbox">&times;</button>
        </div>
        <div class="lb__stage">
          <button class="lb__nav" id="lbPrev" type="button" aria-label="Previous">&larr;</button>
          <div class="lb__card" id="lbCard"></div>
          <button class="lb__nav" id="lbNext" type="button" aria-label="Next">&rarr;</button>
        </div>
        <div class="lb__dots" id="lbDots"></div>
      `;
      document.body.appendChild(lb);
      return lb;
    }

    function openLightbox(items, startIdx, heading) {
      const lb = ensureLightbox();
      const meta = document.getElementById('lbMeta');
      const card = document.getElementById('lbCard');
      const dots = document.getElementById('lbDots');
      const prevBtn = document.getElementById('lbPrev');
      const nextBtn = document.getElementById('lbNext');
      const closeBtn = document.getElementById('lbClose');
      let idx = startIdx;

      function render() {
        const cur = items[idx];
        meta.textContent = `${heading} · ${idx + 1} / ${items.length}`;
        card.classList.toggle('lb__card--img', !!cur.img);
        if (cur.img) {
          card.style.background = '';
          card.innerHTML = `<img src="${cur.img}" width="${cur.w}" height="${cur.h}" alt="${cur.title}" />`;
          meta.textContent += ` · ${cur.title}`;
          paintDots();
          return;
        }
        card.style.background = cur.bg || '#22304a';
        card.style.color = '#f6f3ef';
        card.innerHTML = `
          <span class="paper__badge mono">${cur.cat || cur.deck || 'ARCHIVE FRAME'}</span>
          <div>
            <h3 style="font-size:1.85rem;line-height:1.1;margin-bottom:0.45rem;">${cur.title || cur.label}</h3>
            <p class="mono" style="font-size:0.75rem;opacity:0.75;">${cur.cap || 'Ayush · Portfolio Selection'}</p>
          </div>
        `;
        paintDots();
      }
      function paintDots() {
        dots.innerHTML = items.map((_, i) => `<button type="button" class="${i === idx ? 'on' : ''}" data-lb-dot="${i}" aria-label="Slide ${i + 1}"></button>`).join('');
        dots.querySelectorAll('button').forEach((b) => {
          b.onclick = () => { idx = Number(b.dataset.lbDot); render(); };
        });
      }

      prevBtn.onclick = () => { idx = (idx - 1 + items.length) % items.length; render(); };
      nextBtn.onclick = () => { idx = (idx + 1) % items.length; render(); };
      closeBtn.onclick = () => { lb.hidden = true; };

      const keyHandler = (e) => {
        if (lb.hidden) return;
        if (e.key === 'Escape') { e.stopPropagation(); lb.hidden = true; }
        if (e.key === 'ArrowLeft') prevBtn.click();
        if (e.key === 'ArrowRight') nextBtn.click();
      };
      document.addEventListener('keydown', keyHandler);
      cleanups.push(() => document.removeEventListener('keydown', keyHandler));

      lb.hidden = false;
      render();
      closeBtn.focus();
    }

    function renderMonScreen(p) {
      return `
        <div class="mon">
          <div class="mon__body">
            <div class="mon__side" aria-hidden="true"></div>
            <div class="mon__screen">
              ${p.img ? `<img class="mon__shot" src="${p.img}" alt="Screenshot of ${p.name}" />` : `<div class="mon__shot">${window.PORTFOLIO.art[p.art]}</div>`}
            </div>
          </div>
          <div class="mon__neck" aria-hidden="true"></div>
          <div class="mon__foot" aria-hidden="true"></div>
        </div>
      `;
    }

    function renderPhoneScreen(p) {
      return `
        <div class="phone">
          <div class="phone__body">
            <div class="phone__side" aria-hidden="true"></div>
            <span class="phone__btn phone__btn--l1" aria-hidden="true"></span>
            <span class="phone__btn phone__btn--l2" aria-hidden="true"></span>
            <span class="phone__btn phone__btn--r" aria-hidden="true"></span>
            <div class="phone__bezel">
              <div class="phone__island" aria-hidden="true"></div>
              <div class="phone__status mono"><span>9:41</span><span>5G</span></div>
              <div class="phone__screen phone__screen--art">${p.img ? `<img class="mon__shot" src="${p.img}" alt="Screenshot of ${p.name}" />` : window.PORTFOLIO.art[p.art]}</div>
            </div>
          </div>
        </div>
      `;
    }

    function buildRoomHtml(key) {
      const room = ROOM_CONTENT[key];
      if (!room) return '';

      if (room.type === 'spatial') {
        const tiles = room.frames.map((f) => `
          <div class="photo-cell" style="left:${f.x}px;top:${f.y}px;">
            <div class="photo-fl" style="--fx:${f.fx};--fy:${f.fy};--fr:${f.fr};--fdl:${f.fdl}">
              <div class="photo-ph" data-photo-idx style="--z:${f.z};--b:${f.b};background:${f.bg}">
                <span class="mono" style="font-size:0.65rem;opacity:0.7;">ARCHIVE</span>
                <strong style="font-size:0.98rem;">${f.label}</strong>
              </div>
            </div>
          </div>
        `).join('');
        return `
          <div class="room-glow" aria-hidden="true"></div>
          <div class="photo-wall" id="photoWall" tabindex="0" aria-label="Spatial photography gallery. Drag in any direction or use arrow keys.">
            <canvas class="photo-sky" id="photoSky" aria-hidden="true"></canvas>
            <span class="photo-wall__badge mono">Photography &middot; Haldwani</span>
            <div class="photo-space" id="photoSpace">${tiles}</div>
            <span class="photo-wall__hint mono" id="photoHint"><span class="for-mouse">DRAG IN ANY DIRECTION &middot; ARROW KEYS + ENTER</span><span class="for-touch">Drag in any direction</span></span>
          </div>
        `;
      }

      const hero = `
        <div class="room-glow" aria-hidden="true"></div>
        <header class="room-hero">
          <p class="room-hero__kicker mono">${room.kicker}</p>
          <h2 class="room-hero__title" id="roomTitle">${room.title}</h2>
          <p class="room-hero__sub">${room.subtitle}</p>
          <p class="room-hero__cue mono">&mdash; ${room.cue}</p>
        </header>
      `;

      if (room.type === 'stack-mon' || room.type === 'stack-phone') {
        const isPhone = room.type === 'stack-phone';
        const cards = room.projects.map((p, i) => `
          <article class="stack-card ${i % 2 === 1 ? 'flip' : ''}" style="--i:${i}">
            <div class="stack-card__dim" aria-hidden="true"></div>
            <div class="stack-card__info">
              <div class="stack-card__head">
                <span class="app-ico" style="background:${p.iconBg}">${p.icon}</span>
                <div>
                  <span class="stack-card__cat mono">${p.cat}</span>
                  <h3 class="stack-card__title">${p.name}</h3>
                </div>
              </div>
              <p class="stack-card__desc">${p.desc}</p>
              ${p.how ? `<ol class="proj-how" aria-label="How it works">${p.how.map((h) => `<li>${h}</li>`).join('')}</ol>` : ''}
              <div class="stack-card__tags">
                ${p.tags.map((t) => `<span class="proj-tag mono">${t}</span>`).join('')}
              </div>
              <div class="stack-card__foot">
                ${p.url ? `<a class="proj-link" href="${p.url}" target="_blank" rel="noopener">${p.live ? 'Visit the live site' : 'See the code'}</a>` : ''}
                ${p.ask ? `<button class="proj-link" type="button" data-ask-demo>${p.ask}</button>` : ''}
              </div>
            </div>
            <div class="stage ${isPhone ? 'stage--phone' : 'stage--mon'}${p.wall ? ' stage--wall' : ''}"${p.wall ? ` style="--wall:${p.wall}"` : ''}>
              ${isPhone ? renderPhoneScreen(p) : renderMonScreen(p)}
            </div>
          </article>
        `).join('');
        return hero + `<div class="stack" id="roomStack">${cards}</div>`;
      }

      if (room.type === 'worlds') {
        const worldsHtml = room.worlds.map((w, wi) => `
          <section class="world" data-world="${wi}" style="--wbg:${w.wbg};--wfg:${w.wfg};--wacc:${w.wacc}">
            <div class="world__pin">
              <div class="world__head">
                <div>
                  <p class="world__cat mono">${w.num} &middot; ${w.cat}</p>
                  <h3 class="world__title">${w.name}</h3>
                </div>
                <span class="mono" style="font-size:0.72rem;opacity:0.75;"><span class="for-mouse">CLICK ANY PRINT TO INSPECT</span><span class="for-touch">Tap a print to open it</span></span>
              </div>
              <div class="world__viewport">
                <div class="world__track">
                  ${w.prints.map((p, pi) => `
                    <figure class="print ${p.img ? 'print--img' : ''} ${p.dark ? 'dark' : ''} ${p.deck ? 'deck' : ''}" data-world-idx="${wi}" data-print-idx="${pi}" style="--tilt:${p.tilt}" tabindex="0" role="button" aria-label="Open ${p.title}">
                      <span class="peg" aria-hidden="true"></span>
                      <div class="paper">
                        ${p.img ? `<img class="paper__img" src="${p.img}" width="${p.w}" height="${p.h}" alt="${p.title}" draggable="false" />` : `<div class="paper__art" style="background:${p.bg}">
                          ${p.deck ? `<span class="paper__badge mono">${p.deck}</span>` : `<span class="paper__badge mono">${w.num}</span>`}
                          <h4>${p.title}</h4>
                        </div>`}
                        <figcaption class="paper__cap mono">${p.img ? `${p.title} · ${p.cap}` : p.cap}</figcaption>
                      </div>
                    </figure>
                  `).join('')}
                </div>
              </div>
              <div class="world__foot">
                <span class="world__cue mono">${wi === 0 ? 'SCROLL &rarr;' : w.name.toUpperCase()}</span>
                <div class="w-bar"><i></i></div>
              </div>
            </div>
          </section>
        `).join('');
        return hero + `<div class="worlds" id="roomWorlds">${worldsHtml}</div>`;
      }

      return hero;
    }

    // Wire Sticky Card Scroll Dimming & .seen Intersection Reveals
    function wireStackCards() {
      const cards = Array.from(body.querySelectorAll('.stack-card'));
      if (!cards.length) return;

      const obs = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add('seen');
        });
      }, { root: frame, threshold: 0.16 });
      cards.forEach((c, idx) => {
        if (idx === 0) c.classList.add('seen');
        obs.observe(c);
      });

      function onFrameScroll() {
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          const fRect = frame.getBoundingClientRect();
          const inView = card.getBoundingClientRect().top < fRect.bottom;
          if (!next) { card.classList.toggle('live', inView); card.style.setProperty('--dim', '0'); return; }
          const r = next.getBoundingClientRect();
          card.classList.toggle('live', inView && r.top > fRect.top + 120); // only the card you can see plays
          const overlap = Math.max(0, Math.min(1, (fRect.bottom - r.top) / (fRect.height * 0.75)));
          card.style.setProperty('--dim', (overlap * 0.42).toFixed(3));
        });
      }
      frame.addEventListener('scroll', onFrameScroll, { passive: true });
      requestAnimationFrame(onFrameScroll);
      cleanups.push(() => {
        obs.disconnect();
        frame.removeEventListener('scroll', onFrameScroll);
      });
    }

    // Wire 5-Band Scroll-to-Horizontal Clothesline Worlds + Lightbox
    function wireClotheslineWorlds(roomData) {
      const worlds = Array.from(body.querySelectorAll('.world'));
      if (!worlds.length) return;

      function measure() {
        const viewH = frame.clientHeight || window.innerHeight;
        const viewW = frame.clientWidth || window.innerWidth;
        worlds.forEach((w) => {
          const track = w.querySelector('.world__track');
          if (!track) return;
          const last = track.lastElementChild;
          const pad = parseFloat(getComputedStyle(track.closest('.world__pin')).paddingLeft);
          // measured to the last print: the wire itself runs on past it
          const overflow = Math.max(0, last.offsetLeft + last.offsetWidth + pad * 2 + 24 - viewW);
          w.dataset.overflow = String(overflow);
          w.style.setProperty('--h', `${Math.round(viewH + overflow)}px`);
        });
      }

      function onFrameScroll() {
        const fRect = frame.getBoundingClientRect();
        worlds.forEach((w) => {
          const overflow = Number(w.dataset.overflow || 0);
          const track = w.querySelector('.world__track');
          const bar = w.querySelector('.w-bar i');
          const r = w.getBoundingClientRect();
          const total = Math.max(1, w.offsetHeight - frame.clientHeight);
          const p = Math.max(0, Math.min(1, (fRect.top - r.top) / total));
          if (track) track.style.transform = `translate3d(${(-p * overflow).toFixed(1)}px, 0, 0)`;
          if (bar) bar.style.setProperty('--p', p.toFixed(4));
        });
      }

      body.querySelectorAll('.print').forEach((fig) => {
        fig.addEventListener('click', () => {
          const wi = Number(fig.dataset.worldIdx);
          const pi = Number(fig.dataset.printIdx);
          const world = roomData.worlds[wi];
          if (world) openLightbox(world.prints, pi, world.name);
        });
        fig.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fig.click(); }
        });
      });

      requestAnimationFrame(() => { measure(); onFrameScroll(); });
      window.addEventListener('resize', measure);
      frame.addEventListener('scroll', onFrameScroll, { passive: true });
      cleanups.push(() => {
        window.removeEventListener('resize', measure);
        frame.removeEventListener('scroll', onFrameScroll);
      });
    }

    // Wire Dark Spatial Photography Wall (Starfield + Inertia Drag + Drift + Bloom + Lightbox)
    function wireSpatialPhotoWall(roomData) {
      const wall = document.getElementById('photoWall');
      const space = document.getElementById('photoSpace');
      const sky = document.getElementById('photoSky');
      const hint = document.getElementById('photoHint');
      if (!wall || !space) return;

      requestAnimationFrame(() => wall.classList.add('bloomed'));

      // Starfield sky canvas
      let skyRaf = null;
      if (sky && !reducedMotion) {
        const ctx = sky.getContext('2d');
        sky.width = wall.clientWidth;
        sky.height = wall.clientHeight;
        const stars = Array.from({ length: 75 }, () => ({
          x: Math.random() * sky.width,
          y: Math.random() * sky.height,
          r: Math.random() * 1.4 + 0.4,
          a: Math.random() * 0.45 + 0.15,
          da: (Math.random() - 0.5) * 0.01
        }));
        function drawSky() {
          if (overlay.hidden) return;
          ctx.clearRect(0, 0, sky.width, sky.height);
          stars.forEach((s) => {
            s.a = Math.max(0.1, Math.min(0.65, s.a + s.da));
            if (s.a <= 0.1 || s.a >= 0.65) s.da *= -1;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(232,228,224,${s.a.toFixed(2)})`;
            ctx.fill();
          });
          skyRaf = requestAnimationFrame(drawSky);
        }
        drawSky();
      }

      let px = 0, py = 0, vx = 0, vy = 0;
      let dragging = false, moved = false, captured = false, sx = 0, sy = 0, lx = 0, ly = 0, activePtr = null, inertiaRaf = null;

      function clamp() {
        px = Math.max(-680, Math.min(220, px));
        py = Math.max(-280, Math.min(180, py));
      }
      function apply() {
        space.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      }
      function runInertia() {
        if (dragging) return;
        vx *= 0.92;
        vy *= 0.92;
        px += vx;
        py += vy;
        clamp();
        apply();
        if (Math.abs(vx) > 0.15 || Math.abs(vy) > 0.15) {
          inertiaRaf = requestAnimationFrame(runInertia);
        } else {
          inertiaRaf = null;
        }
      }

      wall.addEventListener('pointerdown', (e) => {
        dragging = true;
        moved = false;
        captured = false;
        activePtr = e.pointerId;
        sx = e.clientX - px;
        sy = e.clientY - py;
        lx = e.clientX;
        ly = e.clientY;
        vx = 0; vy = 0;
        if (inertiaRaf) cancelAnimationFrame(inertiaRaf);
      });

      wall.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        if (!moved && Math.hypot(e.clientX - lx, e.clientY - ly) > 4) {
          moved = true;
          wall.classList.add('drag');
          if (hint) hint.classList.add('gone');
          if (!captured) {
            captured = true;
            try { wall.setPointerCapture(activePtr); } catch (err) {}
          }
        }
        if (!moved) return;
        vx = (e.clientX - lx) * 0.7;
        vy = (e.clientY - ly) * 0.7;
        lx = e.clientX;
        ly = e.clientY;
        px = e.clientX - sx;
        py = e.clientY - sy;
        clamp();
        apply();
      });

      const stopDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        wall.classList.remove('drag');
        if (captured) {
          try { wall.releasePointerCapture(e.pointerId); } catch (err) {}
        }
        if (moved) inertiaRaf = requestAnimationFrame(runInertia);
      };
      wall.addEventListener('pointerup', stopDrag);
      wall.addEventListener('pointercancel', stopDrag);

      const phs = Array.from(wall.querySelectorAll('.photo-ph'));
      phs.forEach((ph, idx) => {
        ph.setAttribute('tabindex', '0');
        ph.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!moved) openLightbox(roomData.frames, idx, 'Photography');
        });
      });

      function centerFrameIndex() {
        const wr = wall.getBoundingClientRect();
        const cx = wr.left + wr.width * 0.5;
        const cy = wr.top + wr.height * 0.5;
        let bestIdx = 0;
        let bestDist = Infinity;
        phs.forEach((ph, idx) => {
          const r = ph.getBoundingClientRect();
          const d = Math.hypot((r.left + r.width * 0.5) - cx, (r.top + r.height * 0.5) - cy);
          if (d < bestDist) { bestDist = d; bestIdx = idx; }
        });
        return bestIdx;
      }

      const keyHandler = (e) => {
        const lb = document.getElementById('roomLightbox');
        if (overlay.hidden || (lb && !lb.hidden)) return;
        const step = 65;
        if (e.key === 'ArrowLeft') px += step;
        else if (e.key === 'ArrowRight') px -= step;
        else if (e.key === 'ArrowUp') py += step;
        else if (e.key === 'ArrowDown') py -= step;
        else if (e.key === 'Enter' && document.activeElement !== backBtn) {
          e.preventDefault();
          const activeIdx = phs.indexOf(document.activeElement);
          openLightbox(roomData.frames, activeIdx >= 0 ? activeIdx : centerFrameIndex(), 'Photography');
          return;
        } else return;
        e.preventDefault();
        if (hint) hint.classList.add('gone');
        clamp();
        apply();
      };
      document.addEventListener('keydown', keyHandler);

      cleanups.push(() => {
        if (skyRaf) cancelAnimationFrame(skyRaf);
        if (inertiaRaf) cancelAnimationFrame(inertiaRaf);
        document.removeEventListener('keydown', keyHandler);
      });
    }

    /* Build a room ahead of time, laid out but invisible, so opening its door has nothing left to wait for */
    let staged = '';
    function fillRoom(key) {
      if (staged === key) return;
      runCleanups();
      frame.classList.toggle('is-photo', ROOM_CONTENT[key].type === 'spatial');
      body.innerHTML = buildRoomHtml(key);
      staged = key;
    }
    let stageTimer = 0;
    document.addEventListener('stage-room', (e) => {
      clearTimeout(stageTimer);
      stageTimer = setTimeout(() => {
        if (!overlay.hidden || !ROOM_CONTENT[e.detail]) return;
        fillRoom(e.detail);
        overlay.classList.add('staged');
      }, 180);
    });

    function openRoom(key) {
      const room = ROOM_CONTENT[key];
      if (!room) return;
      clearTimeout(stageTimer);
      fillRoom(key);
      staged = '';                               // wired and used from here on: build fresh next time
      overlay.classList.remove('staged');
      if (!overlay.hidden) overlay.dataset.door = key; // switched rooms from the menu: leave by that room's own door
      delete overlay.dataset.mobileDoor; // a menu-switched room has no door-swing to undo (the light entrance re-sets this after calling)
      frame.scrollTop = 0;
      overlay.hidden = false;
      requestAnimationFrame(() => overlay.classList.add('open'));
      document.body.style.overflow = 'hidden';
      document.getElementById('siteHeader').classList.remove('away');
      document.body.classList.remove('reading');
      document.body.classList.add('in-room');

      navLinks.forEach((l) => l.classList.toggle('active', l.dataset.room === key));

      if (room.type === 'stack-mon' || room.type === 'stack-phone') wireStackCards();
      if (room.type === 'worlds') wireClotheslineWorlds(room);
      if (room.type === 'spatial') {
        wireSpatialPhotoWall(room);
        const wall = document.getElementById('photoWall');
        if (wall) wall.focus();
      } else if (backBtn) {
        backBtn.focus();
      }
    }

    let leaving = false;

    /* Menu links that point at the page itself: drop the room and go there */
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (!link || link.dataset.room || 'openHire' in link.dataset || overlay.hidden || leaving) return;
      const goal = document.querySelector(link.hash);
      if (!goal) return;
      e.preventDefault();
      leaving = true;
      document.body.style.overflow = '';
      goal.scrollIntoView({ behavior: 'instant' });
      const done = () => {
        leaving = false;
        runCleanups();
        overlay.hidden = true;
        overlay.classList.remove('open', 'via-door');
        document.body.classList.remove('in-room');
        navLinks.forEach((l) => l.classList.toggle('active', l === link));
        document.dispatchEvent(new CustomEvent('left-room'));
      };
      if (reducedMotion) done();
      else overlay.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' }).finished.then(done, done);
    });

    function closeRoom() {
      if (overlay.hidden || leaving) return;
      const door = overlay.classList.contains('via-door') && document.querySelector(`.door[data-room="${overlay.dataset.door}"]`);
      if (door) {
        leaving = true;
        walkThrough(door, false).then(() => {
          leaving = false;
          runCleanups();
          overlay.classList.remove('open', 'via-door');
          overlay.hidden = true;
          document.body.classList.remove('in-room');
          document.body.style.overflow = '';
          navLinks.forEach((l) => { if (l.dataset.room) l.classList.remove('active'); });
          door.focus({ preventScroll: true });
          door.dispatchEvent(new CustomEvent('left', { bubbles: true }));
        });
        return;
      }
      /* Light (phone/tablet) entrance: swing that door's panel shut once the room has faded away */
      const lightMQ = window.matchMedia('(max-width: 720px)').matches || (window.matchMedia('(pointer: coarse)').matches && window.innerWidth <= 1024);
      const mDoor = lightMQ && overlay.dataset.mobileDoor ? document.querySelector(`.door[data-room="${overlay.dataset.mobileDoor}"]`) : null;
      delete overlay.dataset.mobileDoor;
      runCleanups();
      overlay.classList.remove('open');
      document.body.style.overflow = '';
      navLinks.forEach((l) => {
        if (l.dataset.room) l.classList.remove('active');
      });
      setTimeout(() => {
        overlay.hidden = true;
        overlay.classList.remove('via-door');
        document.body.classList.remove('in-room');
        document.dispatchEvent(new CustomEvent('left-room'));
        if (mDoor) {
          const mp = mDoor.querySelector('.door__panel');
          if (mp) {
            const fa = mp.animate(
              [{ transform: 'rotateY(-102deg)' }, { transform: 'rotateY(0deg)' }],
              { duration: 420, easing: 'cubic-bezier(0.45, 0, 0.2, 1)', fill: 'both' }
            );
            const doneSwing = () => fa.cancel();
            if (fa.finished) fa.finished.then(doneSwing, doneSwing); else setTimeout(doneSwing, 460);
          }
        }
      }, 320);
    }

    if (backBtn) backBtn.addEventListener('click', closeRoom);
    // Doors have their own entrance (initDoors); opening here too would cover it
    document.querySelectorAll('[data-room]:not(.door)').forEach((el) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openRoom(el.dataset.room);
      });
    });

    document.addEventListener('keydown', (e) => {
      const lb = document.getElementById('roomLightbox');
      if (e.key === 'Escape' && !overlay.hidden && (!lb || lb.hidden) && document.getElementById('term').hidden) closeRoom();
    });

    return openRoom;
  }

  /* ------------------------------------------------------------------------
     8. STORY SCROLL TIMELINE + ODOMETER YEAR + ROTATING DIAL + AMBIENT HUES
     ------------------------------------------------------------------------ */
  function initStory() {
    const story = document.getElementById('about');
    const doors = document.getElementById('works');
    const list = document.getElementById('storyList');
    const bigYear = document.getElementById('bigYear');
    const yrDigit4 = document.getElementById('yrDigit4');
    const yearRange = document.getElementById('yearRange');
    const stepNow = document.getElementById('stepNow');
    const stepTotal = document.getElementById('stepTotal');
    const fill = document.getElementById('progressFill');
    if (!story || !list) return;

    const items = Array.from(list.querySelectorAll('.tl-item'));
    const trackFill = document.getElementById('storyTrackFill');
    const dial = document.getElementById('storyDial');
    let shownItem = -1;
    if (stepTotal) stepTotal.textContent = String(items.length).padStart(2, '0');

    function setOdometerYear(yearStr) {
      if (bigYear) bigYear.setAttribute('aria-label', yearStr);
      if (yrDigit4) {
        const lastDigit = Number(yearStr.slice(-1));
        const idx = Math.max(0, Math.min(4, lastDigit - 2)); // strip has 2,3,4,5,6
        yrDigit4.style.transform = `translateY(${(-idx * 0.96).toFixed(2)}em)`;
      }
    }

    function onScroll() {
      if (doors) {
        const dr = doors.getBoundingClientRect();
        if (dr.top < window.innerHeight * 0.78) {
          doors.classList.add('in-view');
        }
      }

      const rect = story.getBoundingClientRect();
      if (shownItem >= 0 && (rect.top > window.innerHeight || rect.bottom < 0)) return;
      const totalScrollable = Math.max(1, rect.height - window.innerHeight * 0.7);
      const progress = Math.max(0, Math.min(1, (-rect.top + window.innerHeight * 0.25) / totalScrollable));

      const mid = window.innerHeight * 0.48;
      let active = 0;
      items.forEach((item, idx) => {
        if (item.getBoundingClientRect().top < mid) active = idx;
      });

      // set on the two moving parts, not the section, so the text is not restyled every frame
      if (trackFill) trackFill.style.setProperty('--p', progress.toFixed(4));
      if (dial) dial.style.setProperty('--p', progress.toFixed(4));
      if (active === shownItem) return;
      shownItem = active;
      items.forEach((item, idx) => item.classList.toggle('active', idx === active));
      const cur = items[active];
      if (cur) {
        setOdometerYear(cur.dataset.year);
        if (yearRange) yearRange.textContent = cur.dataset.range;
        if (stepNow) stepNow.textContent = String(active + 1).padStart(2, '0');
        if (fill) fill.style.width = (((active + 1) / items.length) * 100).toFixed(1) + '%';
        story.setAttribute('data-hue', cur.dataset.hue || 'peach');
      }
    }

    window.addEventListener('scroll', oncePerFrame(onScroll), { passive: true });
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
      rotX = 0;
      rotY = reducedMotion ? 0 : 180;
      flipped = false;
      updateTransform();
      startParticles();

      if (loader) {
        loader.classList.remove('hide');
        let p = 0;
        const step = () => {
          p = Math.min(100, p + 14);
          if (loaderFill) loaderFill.style.width = p + '%';
          if (loaderPct) loaderPct.textContent = 'LOADING THE CARD ' + String(p).padStart(2, '0') + '%';
          if (p < 100) setTimeout(step, 30);
          else {
            setTimeout(() => {
              loader.classList.add('hide');
              setTimeout(() => {
                modal.classList.add('card-ready');
                if (!reducedMotion) {
                  card.classList.add('flipping');
                  rotY = 0;
                  updateTransform();
                  setTimeout(() => card.classList.remove('flipping'), 740);
                }
              }, 140);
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
          const wa = document.getElementById('hireWhatsApp');
          if (wa) wa.href = `https://wa.me/917302203921?text=${subject}%0A%0A${bodyText}`;
          window.location.href = `mailto:ayushsinghop08@gmail.com?subject=${subject}&body=${bodyText}`;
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
     11. DESKTOP INERTIAL SMOOTH WHEEL GLIDE (Lenis-style feel)
     ------------------------------------------------------------------------ */
  function initSmoothWheel() {
    if (reducedMotion || window.matchMedia('(pointer: coarse)').matches) return;
    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let rafId = null;

    let lastStep = 0;

    function isModalLocked() {
      return document.body.style.overflow === 'hidden';
    }

    // A click, key press or outside jump takes over from a glide still settling
    function stopGlide() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }
    window.addEventListener('pointerdown', stopGlide, { capture: true, passive: true });
    window.addEventListener('click', stopGlide, true);
    window.addEventListener('keydown', stopGlide, true);

    function step() {
      if (Math.abs(window.scrollY - currentY) > 2) {
        stopGlide();
        return;
      }
      const now = performance.now();
      currentY += (targetY - currentY) * (1 - Math.exp(-Math.min(50, now - lastStep) / 95)); // same feel at 60 and 144 Hz
      lastStep = now;
      if (Math.abs(targetY - currentY) < 0.6) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        rafId = null;
        return;
      }
      window.scrollTo({ top: currentY, behavior: 'instant' });
      rafId = requestAnimationFrame(step);
    }

    window.addEventListener('wheel', (e) => {
      if (isModalLocked() || e.ctrlKey) return;
      if (e.target.closest('.room-overlay__frame, .clothesline-wrap')) return;
      if (!rafId && e.deltaMode === 0 && Math.abs(e.deltaY) < 50) return; // trackpads are already smooth
      e.preventDefault();
      if (!rafId) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      targetY = Math.max(0, Math.min(maxScroll, targetY + e.deltaY));
      if (!rafId) {
        lastStep = performance.now() - 16;
        rafId = requestAnimationFrame(step);
      }
    }, { passive: false });

    window.addEventListener('scroll', () => {
      if (!rafId) {
        targetY = window.scrollY;
        currentY = window.scrollY;
      }
    }, { passive: true });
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
  window.PORTFOLIO = { rooms: ROOM_CONTENT, openRoom: openRoomFn, toggleTheme: toggleThemeMode }; // used by board.js and lab.js
  initStory();
  initAbilityModal();
  initModals();
  initSmoothWheel();
})();
