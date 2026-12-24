// Shared across the landing page, archive and project albums.
const portfolioMotion = (() => {
  const key = 'portfolio-motion';
  const button = document.querySelector('#motion');
  const read = () => {
    try { return sessionStorage.getItem(key) === 'paused'; }
    catch { return false; }
  };
  let paused = read();
  const active = new Map();
  const pending = new Set();
  const cards = new Set();

  function enter(target, order = 0, distance = 32) {
    if (paused || target.matches(':focus-within')) return;
    active.get(target)?.cancel();
    const animation = target.animate([
      {opacity:.12, translate:'0 ' + distance + 'px'},
      {opacity:1, translate:'0 0'}
    ], {
      duration:distance === 32 ? 760 : 560,
      delay:Math.min(order, 4) * 80,
      easing:'cubic-bezier(.2,.72,.22,1)', fill:'backwards'
    });
    active.set(target, animation);
    animation.onfinish = () => {
      if (active.get(target) === animation) active.delete(target);
    };
  }

  // Re-arm below the fold so a small scroll reversal won't restart a reveal.
  const reset = new IntersectionObserver(entries => {
    if (paused) return;
    for (const entry of entries) {
      if (!entry.isIntersecting && entry.boundingClientRect.top >= innerHeight)
        pending.add(entry.target);
    }
  }, {rootMargin:'0px 0px 12px'});
  const observer = new IntersectionObserver(entries => {
    if (paused) return;
    let order = 0;
    for (const {target, isIntersecting} of entries) {
      if (cards.has(target)) target.classList.toggle('in-view', isIntersecting);
      if (isIntersecting && pending.delete(target)) enter(target, order++);
    }
  });
  function watch(targets, animateVisible = true) {
    for (const target of targets) {
      active.get(target)?.cancel();
      active.delete(target);
      pending.delete(target);
      observer.unobserve(target);
      reset.unobserve(target);
      if (target.hidden || paused) continue;
      if (animateVisible || target.getBoundingClientRect().top >= innerHeight) pending.add(target);
      observer.observe(target);
      reset.observe(target);
    }
  }
  function sync(initial = false) {
    document.documentElement.classList.toggle('motion-off', paused);
    if (button) {
      button.textContent = paused ? 'Resume motion' : 'Pause motion';
      button.setAttribute('aria-pressed', String(paused));
    }
    for (const animation of active.values()) animation.cancel();
    active.clear();
    pending.clear();
    observer.disconnect();
    reset.disconnect();
    const targets = document.querySelectorAll([
      '.section-heading', '.mission', '#project-panel', '.archive-invite',
      '.chaos-heading', '.chaos-playground', '.chaos-caption',
      '.about > .eyebrow', '.about-layout > *', '.skill-columns > details',
      '.contact > *', '.archive-controls', '.gallery-grid figure',
      '.archive-hero > :not(#motion)', '.detail-intro:not(.has-preview) > *, .detail-copy > *'
    ].join(','));
    watch(targets, initial && !document.body.matches('.landing'));
    if (!initial) {
      watch(cards, false);
      document.dispatchEvent(new Event('motionchange'));
    }
  }
  button?.addEventListener('click', () => {
    paused = !paused;
    try { sessionStorage.setItem(key, paused ? 'paused' : 'enabled'); } catch {}
    sync();
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted && read() !== paused) {
      paused = read();
      sync();
    }
  });
  sync(true);
  return {
    get paused() { return paused; },
    watch,
    filter(entries, count, changed) {
      entries.forEach(entry => cards.add(entry));
      watch(entries);
      if (changed) enter(count, 0, 10);
    }
  };
})();
