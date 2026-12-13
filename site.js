// Freely website: the hero moon moving through its phases, and sections fading in on scroll.
// Both stay still for people who turn on Reduce Motion.
(function () {
  // Phone menu.
  const menu = document.querySelector('.menu-btn');
  const nav = document.getElementById('site-nav');
  if (menu && nav) {
    const setOpen = (open) => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', String(open)); };
    menu.addEventListener('click', () => setOpen(!nav.classList.contains('open')));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); menu.focus(); } });
  }

  // Android / iPhone switch: shows every screenshot from the chosen platform and remembers it.
  const root = document.documentElement;
  const switches = document.querySelectorAll('.platform-switch button');
  const sync = () => switches.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === root.dataset.platform)));
  switches.forEach((b) => b.addEventListener('click', () => {
    root.dataset.platform = b.dataset.set;
    try { localStorage.setItem('freely-platform', b.dataset.set); } catch (e) {}
    sync();
  }));
  sync();

  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Fade sections in as they scroll into view.
  const items = document.querySelectorAll('.reveal');
  if (still || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }

  // The hero moon: lit part drawn the same way as the app's moon (new → full → new).
  const lit = document.getElementById('moonLit');
  if (!lit) return;
  const R = 56, C = 100;
  function draw(t) {
    const k = (1 - Math.cos(2 * Math.PI * t)) / 2;       // how much is lit, 0..1
    const waxing = t < 0.5;
    if (k < 0.005) { lit.setAttribute('d', ''); return; }
    const rx = Math.abs(1 - 2 * k) * R;
    const outerSweep = waxing ? 1 : 0;                   // lit side: right while waxing, left while waning
    const innerSweep = (k < 0.5) === waxing ? 0 : 1;
    lit.setAttribute('d',
      `M${C} ${C - R} A${R} ${R} 0 0 ${outerSweep} ${C} ${C + R} A${rx.toFixed(2)} ${R} 0 0 ${innerSweep} ${C} ${C - R} Z`);
  }
  if (still) { draw(0.38); return; }
  const period = 24000;                                  // one full cycle every 24 seconds
  const start = performance.now() - period * 0.3;
  (function frame(now) {
    draw(((now - start) % period) / period);
    requestAnimationFrame(frame);
  })(start);
})();
