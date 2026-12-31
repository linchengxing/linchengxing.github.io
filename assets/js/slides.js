(() => {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const links = Array.from(document.querySelectorAll('.deck-index a'));
  const guide = document.querySelector('.deck-guide');
  const previous = document.querySelector('#slide-previous');
  const next = document.querySelector('#slide-next');
  const count = document.querySelector('#slide-count');
  const hint = document.querySelector('.deck-hint');
  const language = document.querySelector('#slides-language');
  const fullscreen = document.querySelector('#slides-fullscreen');
  const stage = document.querySelector('.deck-shell');
  const appendix = document.querySelector('#navigation-appendix');
  const openAppendix = document.querySelector('#open-navigation-appendix');
  const campus = document.querySelector('.deck-campus');
  const cover = document.querySelector('.cover-model');
  const map = document.querySelector('.map-scene');
  const mapLink = document.querySelector('.deck-map-link');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (!slides.length || !previous || !next || !count) return;

  // Keep one renderer and one robot as the cover illustration opens into the map.
  function placeCampus(id, origin) {
    if (!campus || !map || !cover) return;
    const slot = id === 'intro' ? cover : map;
    if (campus.parentElement !== slot) slot.appendChild(campus);
    if (id === 'overview') mapLink.setAttribute('aria-current', 'page');
    else mapLink.removeAttribute('aria-current');
    if (!origin || !origin.width || reduce.matches || !slot.animate) return;
    const box = slot.getBoundingClientRect();
    if (!box.width) return;
    const x = origin.left + origin.width / 2 - box.left - box.width / 2;
    const y = origin.top + origin.height / 2 - box.top - box.height / 2;
    slot.animate([
      { transform: 'translate(' + x + 'px,' + y + 'px) scale(' + origin.width / box.width + ')' },
      { transform: 'none' }
    ], { duration: 480, easing: 'cubic-bezier(.22,.72,.2,1)' });
  }

  let current = 0;
  function indexFromHash() {
    const id = location.hash.slice(1);
    const target = id && document.getElementById(id);
    if (target) {
      // Old links to individual papers now lead to their shared slide.
      const slide = target.closest('.slide');
      if (!slide) return current;
      if (target !== slide) history.replaceState(null, '', '#' + slide.id);
      return slides.indexOf(slide);
    }
    if (id) history.replaceState(null, '', '#' + slides[0].id);
    return 0;
  }
  function show(index, updateUrl) {
    const previousId = slides[current].id;
    const origin = campus && previousId === 'intro' && slides[index] && slides[index].id === 'overview' ? cover.getBoundingClientRect() : null;
    current = Math.max(0, Math.min(slides.length - 1, index));
    slides.forEach((slide, i) => { slide.hidden = i !== current; });
    placeCampus(slides[current].id, origin);
    links.forEach((link, i) => {
      if (i === current) link.setAttribute('aria-current', 'step');
      else link.removeAttribute('aria-current');
    });
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    if (hint) hint.hidden = next.disabled;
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
  // Keep the model, figure viewer and presentation controls independent of click-to-advance.
  document.body.addEventListener('click', event => {
    if (next.disabled || event.defaultPrevented || event.button !== 0 || event.detail > 1) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.target.closest('a, button, .deck-header, .deck-footer, .deck-campus, .booktabs-wrap, dialog')) return;
    if (!window.getSelection().isCollapsed) return;
    show(current + 1, true);
  });
  links.forEach((link, index) => link.addEventListener('click', event => {
    event.preventDefault();
    show(index, true);
  }));
  window.addEventListener('hashchange', () => show(indexFromHash(), false));
  if (openAppendix && appendix) {
    openAppendix.addEventListener('click', () => appendix.showModal());
    appendix.addEventListener('click', event => {
      if (event.target === appendix) appendix.close();
    });
  }
  document.addEventListener('keydown', event => {
    if (document.querySelector('dialog[open]')) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target && target.closest('input, textarea, select, [contenteditable="true"]')) return;
    if (event.key.toLowerCase() === 'm' && mapLink) {
      event.preventDefault();
      show(slides.findIndex(slide => slide.id === 'overview'), true);
      return;
    }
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
      if (event.target.closest('.deck-campus, .deck-footer')) return;
      const table = event.target.closest('.booktabs-wrap');
      if (table && table.scrollWidth > table.clientWidth) return;
      if (event.touches.length === 1) touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }, { passive: true });
    stage.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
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
