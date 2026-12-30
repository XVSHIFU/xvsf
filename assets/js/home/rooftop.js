(() => {
  'use strict';
  const one = (selector, where = document) => where.querySelector(selector);
  const all = (selector, where = document) => Array.from(where.querySelectorAll(selector));
  const onLedge = matchMedia('(max-width: 899px), (hover: none) and (pointer: coarse)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  one('.roof-home').classList.add('enhanced');

  // Retry through the existing lazy loader, including its cache-busting URL.
  const entry = one('#terminal-entry');
  const consoleButton = one('[data-open-terminal]');
  const notice = one('.terminal-notice');
  if (entry && consoleButton && notice) {
    const status = one('#terminal-status');
    const feedback = one('[data-terminal-feedback]');
    let launcher = entry;
    let fromCard = false;
    let opened = false;

    const clearError = () => {
      notice.hidden = true;
      status.textContent = feedback.textContent = '';
      for (const control of [entry, consoleButton]) {
        control.title = '进入终端';
        control.setAttribute('aria-label', control.title);
      }
    };
    const dismiss = () => {
      const returnFocus = notice.contains(document.activeElement);
      clearError();
      if (returnFocus) entry.focus({preventScroll: true});
    };
    clearError();
    one('[data-terminal-dismiss]').addEventListener('click', dismiss);
    one('[data-terminal-retry]').addEventListener('click', () => {
      entry.focus({preventScroll: true});
      entry.click();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !notice.hidden) dismiss();
    });
    entry.addEventListener('click', () => {
      if (entry.hasAttribute('aria-busy')) return;
      launcher = fromCard ? consoleButton : entry;
      clearError();
    }, true);
    consoleButton.addEventListener('click', () => {
      fromCard = true;
      entry.click();
      fromCard = false;
    });
    new MutationObserver(() => {
      const busy = entry.getAttribute('aria-busy') === 'true';
      const failed = !busy && !!status.textContent;
      const message = busy ? '正在打开终端…' : failed ? '终端加载失败，请重试' : '';
      for (const control of [entry, consoleButton]) {
        control.title = message || '进入终端';
        control.setAttribute('aria-label', control.title);
      }
      consoleButton.setAttribute('aria-busy', String(busy));
      // The loader writes the failure into the live region. Keep the progress
      // indication separate so the observer cannot mistake it for an error.
      if (failed) status.textContent = message;
      feedback.textContent = launcher === consoleButton
        ? (failed ? '加载失败，点击重试' : message) : '';
      notice.hidden = !failed || launcher !== entry;
    }).observe(entry, {attributes: true, attributeFilter: ['aria-busy']});
    new MutationObserver(() => {
      const active = document.body.classList.contains('terminal-open');
      if (opened && !active) launcher.focus({preventScroll: true});
      opened = active;
    }).observe(document.body, {attributes: true, attributeFilter: ['class']});
  }

  // The description may change, but the six external links never move or change URLs.
  const faces = all('.faces a');
  const caption = one('.friend-note');
  if (faces.length && caption) {
    const identify = link => {
      for (const face of faces) face.classList.toggle('showing', face === link);
      caption.textContent = one('.friend-description', link).textContent;
    };
    identify(faces[0]);
    for (const link of faces) {
      link.addEventListener('focus', () => identify(link));
      link.addEventListener('pointerenter', () => identify(link));
    }
  }

  // Let the engine use its own timing. Its words go into a dedicated spot on the ledge.
  const author = one('.author');
  const landing = one('.landing');
  const line = one('.cat-line');
  const globalToggle = one('[data-oneko-toggle]');
  const localToggle = one('.cat-toggle');
  // Give controls and text a buffer; the original cat still crosses rooftops and gutters.
  for (const element of all('.portrait,.author-title,.author p,.cat-line,.author-tools,.serial-sky h2 a,.serial-sky p,#chapters,.library,.console button,.subjects li a,.faces,.project,.friends-heading,.friend-note,.footer button')) {
    element.dataset.onekoZone = 'avoid';
  }
  landing.dataset.onekoZone = 'attract';

  // On a phone the ledge is part of the page, not a floating overlay. Preserve touch
  // gestures while the visitor plays with the cat, and dock it again on scroll.
  const placeOnLedge = () => {
    const rect = landing.getBoundingClientRect();
    document.body.style.setProperty('--cat-x', Math.round(rect.left + rect.width / 2 - 16) + 'px');
    document.body.style.setProperty('--cat-y', Math.round(scrollY + rect.top + rect.height / 2 - 16) + 'px');
  };
  const dock = () => {
    document.body.toggleAttribute('data-cat-on-ledge', onLedge.matches);
    if (onLedge.matches) placeOnLedge();
    queueTail();
  };
  const release = () => document.body.removeAttribute('data-cat-on-ledge');
  // Opening the terminal notice moves the entire ledge without resizing the
  // author tile. Track both boxes so a docked cat stays beside its speech.
  const ledgeResize = new ResizeObserver(dock);
  ledgeResize.observe(author);
  ledgeResize.observe(one('.header'));
  ledgeResize.observe(line);
  onLedge.addEventListener('change', dock);
  window.addEventListener('resize', dock, {passive:true});
  window.addEventListener('pageshow', dock);
  window.addEventListener('scroll', () => {
    if (onLedge.matches && !document.body.hasAttribute('data-cat-on-ledge')) dock();
  }, {passive: true});
  document.addEventListener('dblclick', event => {
    if (!event.target.closest('button,a,[role="button"],[data-oneko-zone="avoid"]')) release();
  }, true);
  document.addEventListener('pointermove', event => {
    if (event.buttons && event.target.closest?.('[data-oneko-cat]')) release();
  }, {passive:true});
  // Point at the real sprite only while it occupies the ledge. The desktop
  // cat is fixed to the viewport, so both scrolling and walking can separate it.
  let sprite = null;
  let ledgeVisible = false;
  let frame = 0;
  function updateTail() {
    frame = 0;
    if (!sprite?.isConnected || !ledgeVisible || author.classList.contains('quiet')) {
      line.classList.remove('pointing');
      return;
    }
    const box = sprite.getBoundingClientRect();
    const perch = landing.getBoundingClientRect();
    const dx = box.left + box.width / 2 - (perch.left + perch.width / 2);
    const dy = box.top + box.height / 2 - (perch.top + perch.height / 2);
    line.classList.toggle('pointing', !!box.width && Math.abs(dx) < 25 && Math.abs(dy) < 19);
  }
  function queueTail() {
    if (!frame) frame = requestAnimationFrame(updateTail);
  }
  const walk = new MutationObserver(() => {
    if (ledgeVisible && !document.body.hasAttribute('data-cat-on-ledge')) queueTail();
  });
  new IntersectionObserver(([entry]) => {
    ledgeVisible = entry.isIntersecting;
    queueTail();
  }).observe(landing);
  window.addEventListener('scroll', queueTail, {passive: true});
  window.addEventListener('xvsf:inspectchange', queueTail);
  const connectCat = () => {
    const cat = one('body > #oneko-react[data-oneko-cat]');
    if (sprite !== cat) {
      walk.disconnect();
      sprite = cat;
      if (cat) walk.observe(cat, {attributes: true, attributeFilter: ['style']});
      queueTail();
    }
    if (!cat || !cat.nextElementSibling?.matches('div[aria-hidden=true]')) return;
    const bubble = cat.nextElementSibling;
    const text = bubble.firstElementChild;
    if (!text || bubble.dataset.anchored) return;
    bubble.dataset.anchored = 'true';
    const update = () => {
      const words = text.textContent.trim();
      if (words) {
        line.textContent = words;
        if (!reduced.matches && line.getClientRects().length && line.animate) {
          line.animate([{opacity:.4,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'});
        }
      }
    };
    update();
    new MutationObserver(update).observe(text, {childList: true, characterData: true, subtree: true});
  };
  dock();
  if (globalToggle && landing && line) {
    const reflect = () => {
      queueTail();
      const visible = globalToggle.getAttribute('aria-pressed') === 'true' && !reduced.matches;
      localToggle.hidden = globalToggle.hidden || reduced.matches;
      localToggle.title = visible ? '隐藏小猫' : '显示小猫';
      localToggle.setAttribute('aria-label', localToggle.title);
      localToggle.setAttribute('aria-pressed', String(visible));
      author.classList.toggle('quiet', !visible);
      if (!visible) line.textContent = '';
      else if (!line.textContent) line.textContent = '屋顶上给你留了个位置。';
    };
    localToggle.addEventListener('click', () => globalToggle.click());
    new MutationObserver(reflect).observe(globalToggle, {attributes: true, attributeFilter: ['hidden','aria-pressed']});
    reduced.addEventListener('change', reflect);
    reflect();
    new MutationObserver(connectCat).observe(document.body, {childList: true});
    connectCat();
    try {
      // Only seed the very first visit. After a drag or a page change the cat remembers its place.
      if (!reduced.matches && !localStorage.getItem('oneko')) {
        const rect = landing.getBoundingClientRect();
        const dx = rect.left + rect.width / 2;
        const dy = rect.top + rect.height / 2;
        if (dy > 16 && dy < innerHeight - 16) {
          localStorage.setItem('oneko', JSON.stringify({version: 1, x: Math.round(dx), y: Math.round(dy)}));
        }
      }
    } catch {}
  }
})();
