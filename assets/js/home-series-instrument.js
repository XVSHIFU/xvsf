(() => {
  const terminal = document.querySelector('[data-open-terminal]');
  terminal?.addEventListener('click', () => document.getElementById('terminal-entry')?.click());

  const preview = document.querySelector('[data-series-inspector]');
  if (!preview) return;
  const title = preview.querySelector('[data-series-title]');
  const date = preview.querySelector('[data-series-date]');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  let selected = document.querySelector('[data-series-chapter]');
  let animation;

  function select(link) {
    if (selected === link) return;
    selected = link;
    animation?.cancel();
    title.textContent = link.dataset.title;
    date.textContent = link.dataset.date;
    date.dateTime = link.dataset.date.replaceAll('.', '-');
    if (motion.matches) {
      const style = getComputedStyle(preview);
      animation = preview.animate([{ opacity: .25 }, { opacity: 1 }], {
        duration: parseFloat(style.getPropertyValue('--x-dur-1')),
        easing: style.getPropertyValue('--x-ease').trim()
      });
    }
  }

  document.querySelectorAll('[data-series-chapter]').forEach(link => {
    link.addEventListener('pointerenter', () => select(link));
    link.addEventListener('focus', () => select(link));
  });
})();
