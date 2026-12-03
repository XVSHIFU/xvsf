import { skinSheets } from '@params';
import { readKittySettings, recordKittyInteraction } from './kitty-state.mjs';

const catOptions = {
  meow: false, laserPointer: false, persistPosition: true, bubbleEnabled: true,
  followCursor: true, sleepEnabled: true, reducedMotion: 'hide', perchOnHover: true,
  napWhileTyping: true, followFocus: true, grabbable: true, treats: true,
  pettable: true, affection: true, timeOfDay: true
};

function mount({ areCatsHidden, createOneko, isOnekoSkin, ONEKO_SKINS, onCatsHiddenChange, setCatsHidden }, speech) {
  const button = document.querySelector('[data-oneko-toggle]');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const pending = [];
  let friendCoats = [];
  let friends = [];
  let announcePack = false;
  let cat;
  let appearance;
  let actionTimer;
  let room = null;
  let scene;

  // Visibility and motion changes can replace the sprite without replacing the instance.
  new MutationObserver(records => {
    for (const record of records) {
      for (const sprite of record.addedNodes) {
        if (!sprite.matches?.('[data-oneko-cat]')) continue;
        if (sprite.getAttribute('role') === 'button') sprite.setAttribute('aria-label', '摸摸小猫');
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

  function stopFriends() {
    for (const friend of friends) friend.destroy();
    friends = [];
  }

  function createCat(options, friendIndex) {
    return scene === document ? createOneko(options) : scene.createCat(options, friendIndex);
  }

  function startFriends() {
    if (friends.length || !friendCoats.length || motion.matches || areCatsHidden()) return;
    const coats = friendCoats;
    const pack = coats.map((_, i) => createCat({
      ...catOptions, chase: 'cat', skin: 'classic', seasonal: catSeason(),
      persistPosition: false, storageKey: 'oneko-pack-' + (i + 1),
      affection: false, treats: false, pettable: false, followFocus: false,
      perchOnHover: false, bubbleChance: 0.15
    }, i));
    friends = pack;
    if (announcePack) {
      announcePack = false;
      if (room) room.react(speech.summon());
      else cat.say(speech.summon());
    }
    // The classic sprites stay visible while the optional sheets load, including offline.
    if (skinSheets) import(skinSheets).then(({ default: sheets }) => {
      if (friends !== pack) return;
      pack.forEach((friend, i) => friend.update({ skin: coats[i], spriteSrc: sheets[coats[i]] }));
    }).catch(() => {});
  }

  function catSeason(hat = appearance.hat) {
    if (hat === 'auto') return true;
    return hat === 'off' ? false : hat;
  }

  function summon(count) {
    if (!Number.isInteger(count) || count < 1 || count > 4) return;
    stopFriends();
    const skin = readKittySettings(isOnekoSkin).skin;
    const pool = ONEKO_SKINS.map(s => s.id).filter(id => id !== 'classic' && id !== skin);
    friendCoats = Array.from({ length: count }, () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    announcePack = true;
    if (cat) startFriends();
  }

  function stop() {
    clearTimeout(actionTimer);
    actionTimer = undefined;
    stopFriends();
    cat?.destroy();
    cat = undefined;
  }

  function scheduleAction(delay = 0) {
    if (!cat || actionTimer !== undefined || !pending.length) return;
    actionTimer = setTimeout(() => {
      actionTimer = undefined;
      if (!cat || !pending.length) return;
      if (motion.matches || areCatsHidden()) { pending.length = 0; return; }
      const next = pending.shift();
      if (next.action === 'fish') {
        if (room) room.feed(cat);
        else cat.dropTreat(innerWidth / 2, innerHeight / 2);
      } else if (next.action === 'say') {
        if (room) room.say(next.text);
        else cat.say(next.text);
      } else if (next.action === 'seated') {
        room?.react(speech.seated(), 'idle');
      } else if (next.action === 'pet') cat.pet();
      scheduleAction(next.action === 'say' ? 1200 : 100);
    }, delay);
  }

  function receive(detail) {
    if (detail?.action === 'room-resize') {
      if (cat && scene === detail.room) scene.resize(cat, friends);
      return;
    }
    if (detail?.action === 'room') {
      room = detail.room;
      if (!room) pending.length = 0;
      sync();
      return;
    }
    if (detail?.action === 'settings') { sync(); return; }
    if (!detail) return;
    // Pack membership belongs to the page even if the visitor switches cats or
    // exits during the frame download. Only transient actions wait for a sprite.
    if (detail.action === 'dismiss') { friendCoats = []; announcePack = false; stopFriends(); return; }
    if (motion.matches || areCatsHidden()) {
      return;
    }
    if (detail.action === 'summon') { summon(detail.count); return; }
    pending.push(detail);
    scheduleAction();
  }

  function sync() {
    const next = document.body.classList.contains('terminal-open') ? room : document;
    if (next !== scene) {
      stop();
      scene = next;
    }
    updateButton();
    if (!scene) return;
    const settings = readKittySettings(isOnekoSkin);
    const seasonal = catSeason(settings.hat);
    const coat = { skin: settings.skin, seasonal };
    if (!cat) {
      cat = createCat({
        ...catOptions, seasonal, skin: 'classic',
        onPet: ({ affection }) => {
          recordKittyInteraction('pets', affection);
          room?.react(speech.pet(affection));
        },
        onTreat: ({ affection }) => {
          recordKittyInteraction('treats', affection);
          room?.react(speech.treat());
        },
        onSleep: () => room?.react(speech.sleep(), 'idle')
      });
      if (coat.skin !== 'classic') cat.update(coat);
    } else if (appearance.skin !== settings.skin || appearance.hat !== settings.hat) {
      cat.update(coat);
      for (const friend of friends) friend.update({ seasonal });
    }
    appearance = settings;
    startFriends();
    // Allow the first engine tick to restore affection before replaying early commands.
    scheduleAction(120);
  }

  button?.addEventListener('click', () => setCatsHidden(!areCatsHidden()));
  document.addEventListener('dblclick', event => {
    if (!cat || room || motion.matches || areCatsHidden()) return;
    const selection = window.getSelection();
    if (!selection?.rangeCount || !selection.toString().trim()) return;
    // A double-click in an empty gutter can select a word on the other side of it.
    const onSelection = [...selection.getRangeAt(0).getClientRects()].some(rect =>
      event.clientX >= rect.left && event.clientX <= rect.right &&
      event.clientY >= rect.top && event.clientY <= rect.bottom);
    if (!onSelection) selection.removeAllRanges();
  }, true);
  function keepControlsClickable(event) {
    if (!cat || room || event.pointerType === 'touch' || event.buttons) return;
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
    if (motion.matches || areCatsHidden()) { pending.length = 0; announcePack = false; stopFriends(); }
    else queueMicrotask(sync);
    updateButton();
  }
  onCatsHiddenChange(visibilityChanged);
  motion.addEventListener('change', visibilityChanged);
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  window.addEventListener('xvsf:kitty', event => receive(event.detail));
  window.dispatchEvent(new CustomEvent('xvsf:kitty-ready', { detail: receive }));
  window.addEventListener('storage', event => { if (event.key === 'xvsf-kitty' || event.key === null) sync(); });
  window.addEventListener('pagehide', () => { pending.length = 0; friendCoats = []; announcePack = false; stop(); });
  window.addEventListener('pageshow', sync);
  sync();
}

// The native engine uses its own document and viewport. In the terminal its entire
// world is the little frame, while the parent still owns settings, affection and the pack.
export function startPageKitty(engine, speech) {
  if (window.frameElement?.id === 'kitty-room') {
    window.frameElement.dispatchEvent(new CustomEvent('xvsf:kitty-engine', { detail: engine.createOneko }));
  } else if (document.prerendering) {
    document.addEventListener('prerenderingchange', () => mount(engine, speech), { once: true });
  } else mount(engine, speech);
}
