import { areCatsHidden, createOneko, onCatsHiddenChange, setCatsHidden } from 'oneko/vanilla';
import { recordKittyInteraction } from './kitty-state.mjs';

function mount() {
  const button = document.querySelector('[data-oneko-toggle]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let cat;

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
        followFocus: true,
        grabbable: true,
        treats: true,
        pettable: true,
        affection: true,
        timeOfDay: true,
        onPet: ({ affection }) => recordKittyInteraction('pets', affection),
        onTreat: ({ affection }) => recordKittyInteraction('treats', affection)
      });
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
  onCatsHiddenChange(updateButton);
  motion.addEventListener('change', updateButton);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', sync);
  sync();
}

if (document.prerendering) document.addEventListener('prerenderingchange', mount, { once: true });
else mount();
