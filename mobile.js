/* ==========================================================================
   Phone behaviour: dock, back button, tilt, keyboard-safe terminal, small buzz.
   Loads last. Styles are in mobile.css.
   ========================================================================== */
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const touch = matchMedia('(pointer: coarse)').matches;

  /* Dock: marks where you are, and scrolls without filling the back history */
  const links = [...document.querySelectorAll('#dock a')];
  const stops = links.map((a) => document.querySelector(a.hash));
  const afterWins = document.getElementById('about');
  const year = document.getElementById('bigYear');
  let queued = false;
  function mark() {
    queued = false;
    const line = innerHeight * 0.45;
    let at = -1;
    stops.forEach((s, i) => { if (s.getBoundingClientRect().top <= line) at = i; });
    if (afterWins.getBoundingClientRect().top <= line) at = -1;
    year.classList.toggle('stuck', year.getBoundingClientRect().top <= 66 && afterWins.getBoundingClientRect().top < 0);
    links.forEach((a, i) => (i === at ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(mark); } }, { passive: true });
  addEventListener('resize', mark);
  mark();
  links.forEach((a, i) => a.addEventListener('click', (e) => {
    e.preventDefault();
    stops[i].scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  }));

  /* Browser bar matches the lights */
  const bar = document.querySelector('meta[name="theme-color"]');
  const paintBar = () => { bar.content = root.dataset.mode === 'dark' ? '#141212' : '#e8e4e0'; };
  addEventListener('lights', paintBar);
  paintBar();

  if (!touch) return;

  /* The phone's back button closes whatever is open instead of leaving the site */
  const layers = [                               // topmost first
    ['#roomLightbox', '#lbClose'],
    ['#term', '.term__top [data-close-term]'],
    ['#legalModal', '.hire-modal__close'],
    ['#hireModal', '.hire-modal__close'],
    ['#abilityModal', '#closeAbilityModal'],
    ['#townCard', '#townCardClose'],
    ['#townMap', '#townMapClose'],
    ['#town', '#townExit'],
    ['#pinModal', '#pinmClose'],
    ['#roomOverlay', '#roomBackBtn']
  ];
  const drawer = document.getElementById('mobileDrawer');
  const open = () => {
    for (const [box, close] of layers) {
      const el = document.querySelector(box);
      if (el && !el.hidden) return el.querySelector(close);
    }
    return drawer.classList.contains('open') ? document.getElementById('mobileMenuBtn') : null;
  };
  const guard = () => { if (open() && !(history.state && history.state.layer)) history.pushState({ layer: true }, ''); };
  const watch = new MutationObserver(guard);
  watch.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  watch.observe(drawer, { attributes: true, attributeFilter: ['class'] });
  addEventListener('popstate', () => {
    const btn = open();
    if (!btn) return;
    btn.click();
    if (open()) guard();                         // another layer is still underneath
  });

  /* Tilting the phone moves the hero and the hall. iPhones only send this after a permission prompt, so nothing happens there. */
  if (!still && window.DeviceOrientationEvent) {
    let zeroB = null, x = 0, y = 0, tx = 0, ty = 0, raf = 0;
    const clamp = (v) => Math.max(-0.5, Math.min(0.5, v));
    const ease = () => {
      x += (tx - x) * 0.12;
      y += (ty - y) * 0.12;
      dispatchEvent(new CustomEvent('tilt', { detail: { x, y } }));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(ease) : 0;
    };
    addEventListener('deviceorientation', (e) => {
      if (e.gamma === null || e.beta === null) return;
      if (zeroB === null) zeroB = e.beta;
      zeroB += (e.beta - zeroB) * 0.01;          // however it is being held becomes "level"
      tx = clamp(e.gamma / 50);
      ty = clamp((e.beta - zeroB) / 50);
      if (!raf && Math.abs(tx - x) + Math.abs(ty - y) > 0.01) raf = requestAnimationFrame(ease);
    });
  }

  /* Keep the terminal above the on-screen keyboard */
  if (window.visualViewport) {
    const term = document.getElementById('term');
    const fit = () => {
      term.style.setProperty('--vvh', `${visualViewport.height}px`);
      term.style.setProperty('--vvt', `${visualViewport.offsetTop}px`);
    };
    visualViewport.addEventListener('resize', fit);
    visualViewport.addEventListener('scroll', fit);
  }

  /* A short buzz on the things that feel physical (Android) */
  if (navigator.vibrate && !still) {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.door')) navigator.vibrate(18);
      else if (e.target.closest('.pin__save, #pinmSave, #cordHit, .dock')) navigator.vibrate(8);
    });
  }
})();
