import { areCatsHidden, createOneko, onCatsHiddenChange, setCatsHidden } from 'oneko/vanilla';
import { readKittySettings, recordKittyInteraction } from './kitty-state.mjs';

export { areCatsHidden, setCatsHidden };

function mount() {
  const button = document.querySelector('[data-oneko-toggle]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pending = [];
  let cat;
  let appearance;
  let actionTimer;

  // Visibility and motion changes can replace the sprite without replacing the instance.
  new MutationObserver(records => {
    for (const record of records) {
      for (const sprite of record.addedNodes) {
        if (!sprite.matches?.('[data-oneko-cat][role="button"]')) continue;
        sprite.setAttribute('aria-label', '摸摸小猫');
        sprite.title = '拖动可以把它扔出去，点一下摸摸它';
      }
    }
  }).observe(document.body, { childList: true });

  function updateButton() {
    if (!button) return;
    const visible = !areCatsHidden();
    button.hidden = motion.matches;
    button.textContent = visible ? '隐藏小猫' : '显示小猫';
    button.setAttribute('aria-pressed', String(visible));
  }

  function stop() {
    clearTimeout(actionTimer);
    actionTimer = undefined;
    cat?.destroy();
    cat = undefined;
  }

  function scheduleAction(delay = 0) {
    if (!cat || actionTimer !== undefined || !pending.length) return;
    actionTimer = setTimeout(() => {
      actionTimer = undefined;
      if (!cat || document.body.classList.contains('terminal-open')) return;
      if (motion.matches || areCatsHidden()) { pending.length = 0; return; }
      const next = pending.shift();
      if (next.action === 'fish') cat.dropTreat(innerWidth / 2, innerHeight / 2);
      else if (next.action === 'say') cat.say(next.text);
      scheduleAction(next.action === 'say' ? 1200 : 100);
    }, delay);
  }

  function receive(detail) {
    if (detail?.action === 'settings') { sync(); return; }
    if (!detail || motion.matches || areCatsHidden()) return;
    pending.push(detail);
    scheduleAction();
  }

  function sync() {
    if (document.body.classList.contains('terminal-open')) {
      stop();
    } else {
      const settings = readKittySettings();
      const seasonal = settings.hat === 'auto' ? true : settings.hat === 'off' ? false : settings.hat;
      const coat = { skin: settings.skin, seasonal };
      if (!cat) {
        cat = createOneko({
          ...coat,
          meow: false,
          laserPointer: false,
          persistPosition: true,
          bubbleEnabled: true,
          followCursor: true,
          sleepEnabled: true,
          reducedMotion: 'hide',
          perchOnHover: true,
          napWhileTyping: true,
          followFocus: true,
          grabbable: true,
          treats: true,
          pettable: true,
          affection: true,
          timeOfDay: true,
          onPet: ({ affection }) => recordKittyInteraction('pets', affection),
          onTreat: ({ affection }) => recordKittyInteraction('treats', affection)
        });
      } else if (appearance.skin !== settings.skin || appearance.hat !== settings.hat) {
        cat.update(coat);
      }
      appearance = settings;
      // The first engine tick restores affection and may show a return greeting.
      scheduleAction(120);
    }
    updateButton();
  }

  button?.addEventListener('click', () => setCatsHidden(!areCatsHidden()));
  document.addEventListener('dblclick', event => {
    if (!cat || motion.matches || areCatsHidden()) return;
    const selection = window.getSelection();
    if (!selection?.rangeCount || !selection.toString().trim()) return;
    // A double-click in an empty gutter can select a word on the other side of it.
    const onSelection = [...selection.getRangeAt(0).getClientRects()].some(rect =>
      event.clientX >= rect.left && event.clientX <= rect.right &&
      event.clientY >= rect.top && event.clientY <= rect.bottom);
    if (!onSelection) selection.removeAllRanges();
  }, true);
  function keepControlsClickable(event) {
    if (!cat || event.pointerType === 'touch' || event.buttons) return;
    const control = 'a[href],button,input,select,textarea,summary,label,[role="button"]';
    const sprite = event.target.closest?.('[data-oneko-cat]');
    const overControl = sprite
      ? document.elementsFromPoint(event.clientX, event.clientY).some(el => !el.closest('[data-oneko-cat]') && el.closest(control))
      : Boolean(event.target.closest?.(control));
    document.body.toggleAttribute('data-oneko-over-control', overControl);
  }
  document.addEventListener('pointermove', keepControlsClickable, { passive: true });
  document.addEventListener('pointerover', keepControlsClickable, { passive: true });
  function visibilityChanged() {
    if (motion.matches || areCatsHidden()) pending.length = 0;
    updateButton();
  }
  onCatsHiddenChange(visibilityChanged);
  motion.addEventListener('change', visibilityChanged);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('xvsf:kitty', event => receive(event.detail));
  window.dispatchEvent(new CustomEvent('xvsf:kitty-ready', { detail: receive }));
  window.addEventListener('storage', event => { if (event.key === 'xvsf-kitty' || event.key === null) sync(); });
  window.addEventListener('pagehide', () => { pending.length = 0; stop(); });
  window.addEventListener('pageshow', sync);
  sync();
}

if (document.prerendering) document.addEventListener('prerenderingchange', mount, { once: true });
else mount();
