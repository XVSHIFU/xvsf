import { areCatsHidden, createOneko, onCatsHiddenChange, setCatsHidden } from 'oneko/vanilla';

function mount() {
  const button = document.querySelector('[data-oneko-toggle]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let cat;

  function updateButton() {
    if (!button) return;
    const visible = !areCatsHidden();
    button.hidden = motion.matches;
    button.textContent = visible ? '隐藏小猫' : '显示小猫';
    button.setAttribute('aria-pressed', String(visible));
  }

  function stop() {
    cat?.destroy();
    cat = undefined;
  }

  function sync() {
    if (document.body.classList.contains('terminal-open')) {
      stop();
    } else if (!cat) {
      cat = createOneko({
        skin: 'classic',
        meow: false,
        laserPointer: false,
        seasonal: true,
        persistPosition: true,
        bubbleEnabled: true,
        followCursor: true,
        sleepEnabled: true,
        reducedMotion: 'hide',
        perchOnHover: true,
        napWhileTyping: true,
        followFocus: true
      });
    }
    updateButton();
  }

  button?.addEventListener('click', () => setCatsHidden(!areCatsHidden()));
  onCatsHiddenChange(updateButton);
  motion.addEventListener('change', updateButton);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', sync);
  sync();
}

if (document.prerendering) document.addEventListener('prerenderingchange', mount, { once: true });
else mount();
