import { isOnekoSkin } from 'oneko/vanilla';
import { readKittySettings, readKittyStats, saveKittySetting } from '../kitty-state.mjs';

export function createKittyBridge(frame, say, onUnavailable) {
  let runtime;
  let requestedHidden;
  let engine;
  let loading = false;
  let active = false;
  let feedingTimer;
  let seatRequest = 0;

  function send(detail) {
    window.dispatchEvent(new CustomEvent('xvsf:kitty', { detail }));
  }

  function seat(friendIndex) {
    const width = frame.clientWidth, ground = frame.clientHeight - 24;
    if (friendIndex === undefined) return { x: width / 2, y: ground };
    const inset = Math.max(26, width * (friendIndex < 2 ? 0.23 : 0.35));
    return { x: friendIndex % 2 === 0 ? inset : width - inset, y: ground - (friendIndex < 2 ? 6 : 36) };
  }

  const room = {
    say,
    react: (text, kind = 'action') => say(text, kind),
    createCat(options, friendIndex) {
      const friend = friendIndex !== undefined;
      const place = seat(friendIndex);
      const start = friend ? { x: friendIndex % 2 === 0 ? 4 : frame.clientWidth - 4, y: place.y } : place;
      const cat = engine({
        ...options, initialPos: start, scale: friend ? 1 : 2, persistPosition: false,
        grabbable: false, pettable: false, perchOnHover: false, followFocus: false,
        napWhileTyping: false, freerunChance: 0, rotationAmount: 0, followDistance: 5,
        bubbleEnabled: false
      });
      if (friend) cat.goTo(place);
      else cat.sit();
      return cat;
    },
    resize(cat, friends) {
      if (!frame.contentDocument.querySelector('[data-oneko-treat]')) cat.goTo(seat());
      friends.forEach((friend, index) => friend.goTo(seat(index)));
    },
    feed(cat) {
      const sprite = frame.contentDocument.querySelector('[data-oneko-cat]');
      if (!sprite) return;
      const rect = sprite.getBoundingClientRect();
      const x = rect.left + rect.width / 2 < frame.clientWidth / 2 ? frame.clientWidth - 18 : 18;
      const y = frame.clientHeight - 20;
      cat.dropTreat(x, y);
      // At phone widths even the opposite edge is within the engine's idle
      // eating radius. Let the fish land and the cat take a few steps first.
      cat.goTo({ x, y });
      clearTimeout(feedingTimer);
      const started = performance.now();
      function eatOnArrival() {
        if (!sprite.isConnected) return;
        const bounds = sprite.getBoundingClientRect();
        const distance = Math.hypot(bounds.left + bounds.width / 2 - x, bounds.top + bounds.height / 2 - y);
        if (distance <= 18 || performance.now() - started >= 2500) cat.follow();
        else feedingTimer = setTimeout(eatOnArrival, 100);
      }
      feedingTimer = setTimeout(eatOnArrival, 450);
    }
  };

  frame.addEventListener('xvsf:kitty-engine', event => {
    engine = event.detail;
    loading = false;
    if (active) send({ action: 'room', room });
  });

  new ResizeObserver(() => {
    if (active && engine && frame.clientWidth) send({ action: 'room-resize', room });
  }).observe(frame);
  window.addEventListener('pagehide', () => clearTimeout(feedingTimer));

  function bracePaws() {
    // Two south-facing paw poses from the native 32px sprite sheet, in the current coat.
    const sprite = frame.contentDocument.querySelector('[data-oneko-cat]');
    sprite?.animate([
      { backgroundPosition: '-224px -32px' },
      { backgroundPosition: '-192px -64px', offset: 0.65 },
      { backgroundPosition: '-96px -96px' }
    ], { duration: 460, easing: 'steps(1, end)' });
  }

  async function greetWhenSeated() {
    if (!active) return;
    const request = ++seatRequest;
    // A returning visitor is already seated. On first entry, wait for the hatch to settle.
    try { await Promise.all(frame.getAnimations().map(animation => animation.finished)); }
    catch { return; }
    if (request === seatRequest) send({ action: 'seated' });
  }

  function setActive(value) {
    if (active === value) return;
    active = value;
    if (!active) {
      seatRequest++;
      clearTimeout(feedingTimer);
    }
    if (!active || engine) {
      send({ action: 'room', room: active ? room : null });
      return;
    }
    if (loading) return;
    loading = true;
    const doc = frame.contentDocument;
    doc.documentElement.lang = 'zh-CN';
    doc.documentElement.style.overflow = 'hidden';
    doc.body.style.margin = '0';
    const script = doc.createElement('script');
    script.type = 'module';
    const url = new URL(document.getElementById('xvsf-kitty-loader').dataset.module, location.href).href;
    // On the homepage the decorative script ordinarily waits for window.load.
    // Entering the terminal explicitly also wakes its parent-side controller.
    import(url).then(module => { runtime = module; }).catch(() => {});
    script.src = url;
    script.onerror = () => {
      loading = false;
      if (active) onUnavailable();
    };
    doc.head.append(script);
  }

  function state() {
    let hidden;
    if (requestedHidden !== undefined) hidden = requestedHidden;
    else if (runtime) hidden = runtime.areCatsHidden();
    else {
      try { hidden = localStorage.getItem('oneko:hidden') === '1'; }
      catch { hidden = document.querySelector('[data-oneko-toggle]')?.getAttribute('aria-pressed') === 'false'; }
    }
    return { ...readKittySettings(isOnekoSkin), hidden, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, stats: readKittyStats() };
  }

  async function apply(effect) {
    if (effect.action === 'skin' || effect.action === 'hat') {
      saveKittySetting(effect.action, effect[effect.action], isOnekoSkin);
      send({ action: 'settings' });
    } else if (effect.action === 'hide' || effect.action === 'show') {
      // Use the footer's module instance, including its in-memory private browsing state.
      const hidden = effect.action === 'hide';
      requestedHidden = hidden;
      try {
        runtime ??= await import(document.getElementById('xvsf-kitty-loader').dataset.module);
        if (requestedHidden === hidden) runtime.setCatsHidden(hidden);
      } finally {
        if (requestedHidden === hidden) requestedHidden = undefined;
      }
    } else {
      send(effect);
    }
  }

  return { state, apply, setActive, bracePaws, greetWhenSeated };
}
