(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const links = Array.from(document.querySelectorAll('.deck-index a'));
  const guide = document.querySelector('.deck-guide');
  const previous = document.querySelector('#slide-previous');
  const next = document.querySelector('#slide-next');
  const count = document.querySelector('#slide-count');
  const language = document.querySelector('#slides-language');
  const fullscreen = document.querySelector('#slides-fullscreen');
  const stage = document.querySelector('.deck-stage');
  const appendix = document.querySelector('#navigation-appendix');
  const openAppendix = document.querySelector('#open-navigation-appendix');
  if (!slides.length || !previous || !next || !count) return;

  let current = 0;
  function indexFromHash() {
    const id = location.hash.slice(1);
    const index = slides.findIndex(slide => slide.id === id);
    if (index >= 0) return index;
    if (id && document.getElementById(id)) return current;
    if (id) history.replaceState(null, '', '#' + slides[0].id);
    return 0;
  }
  function show(index, updateUrl) {
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    if (guide) guide.style.left = (100 * (current + 0.5) / slides.length) + '%';
    count.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    if (language) language.hash = slides[current].id;
    if (updateUrl) {
      history.replaceState(null, '', '#' + slides[current].id);
    }
    // A link, a language switch or a swipe may have started low on a long mobile page.
    if (location.hash !== '#deck') window.scrollTo({ top: 0, behavior: 'instant' });
  }

  previous.addEventListener('click', () => show(current - 1, true));
  next.addEventListener('click', () => show(current + 1, true));
  links.forEach((link, index) => link.addEventListener('click', event => {
    event.preventDefault();
    show(index, true);
  }));
  window.addEventListener('hashchange', () => show(indexFromHash(), false));
  if (openAppendix && appendix) {
    openAppendix.addEventListener('click', () => appendix.showModal());
  }
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]')) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    const table = target && target.closest('.booktabs-wrap');
    if (table && table.scrollWidth > table.clientWidth && event.key.startsWith('Arrow')) return;
    if (event.key === ' ' && target && target.closest('a, button')) return;
    if (['ArrowRight', 'PageDown', ' ', 'ArrowLeft', 'PageUp', 'Home', 'End'].includes(event.key)) {
      event.preventDefault();
      if (event.key === 'Home') show(0, true);
      else if (event.key === 'End') show(slides.length - 1, true);
      else show(current + (['ArrowRight', 'PageDown', ' '].includes(event.key) ? 1 : -1), true);
    }
  });

  let touchStart = null;
  if (stage) {
    stage.addEventListener('touchstart', event => {
      touchStart = null;
      const table = event.target.closest('.booktabs-wrap');
      if (table && table.scrollWidth > table.clientWidth) return;
      if (event.touches.length === 1) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }, { passive: true });
    stage.addEventListener('touchend', event => {
      if (!touchStart || event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - touchStart.x;
      const dy = event.changedTouches[0].clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.3) show(current + (dx < 0 ? 1 : -1), true);
    }, { passive: true });
  }
  if (fullscreen && document.fullscreenEnabled && document.documentElement.requestFullscreen) {
    fullscreen.hidden = false;
    fullscreen.addEventListener('click', () => {
      const action = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      if (action && action.catch) action.catch(() => {});
    });
    document.addEventListener('fullscreenchange', () => {
      fullscreen.textContent = document.fullscreenElement ? fullscreen.dataset.exit : fullscreen.dataset.enter;
    });
  }
  show(indexFromHash(), false);
})();
