(() => {
  const grid = document.querySelector('.x-bento');
  if (!grid) return;
  const media = matchMedia('(pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)');
  let current;
  let frame = 0;
  let x, y;

  function reset() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!current) return;
    for (const name of ['--rx', '--ry', '--mx', '--my']) current.style.removeProperty(name);
    current = null;
  }

  function paint() {
    frame = 0;
    const rect = current.getBoundingClientRect();
    const px = Math.max(0, Math.min(rect.width, x - rect.left));
    const py = Math.max(0, Math.min(rect.height, y - rect.top));
    current.style.setProperty('--mx', px.toFixed(1) + 'px');
    current.style.setProperty('--my', py.toFixed(1) + 'px');
    current.style.setProperty('--ry', (4 * px / rect.width - 2).toFixed(2) + 'deg');
    current.style.setProperty('--rx', (2 - 4 * py / rect.height).toFixed(2) + 'deg');
  }

  function move(event) {
    const tile = event.target.closest('.x-tile');
    if (tile !== current) reset();
    if (!tile || event.pointerType === 'touch') return;
    current = tile;
    x = event.clientX;
    y = event.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function configure() {
    reset();
    if (media.matches) {
      grid.addEventListener('pointermove', move, { passive: true });
      grid.addEventListener('pointerleave', reset);
    } else {
      grid.removeEventListener('pointermove', move);
      grid.removeEventListener('pointerleave', reset);
    }
  }
  configure();
  media.addEventListener('change', configure);
  window.addEventListener('pagehide', reset);
})();
