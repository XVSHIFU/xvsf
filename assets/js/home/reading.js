(() => {
  'use strict';
  const one = (selector, where = document) => where.querySelector(selector);
  const all = (selector, where = document) => Array.from(where.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const topLink = one('#top-link');
  if (topLink && one('.footer')) one('.footer').append(topLink);

  // Keep the same file details on every screen, compact until requested on phones.
  const compact = matchMedia('(max-width: 720px)');
  const setFileDefaults = () => {
    for (const file of all('.file-info')) file.open = !compact.matches;
  };
  setFileDefaults();
  compact.addEventListener('change', setFileDefaults);

  // A chapter has one fixed destination. The strip below the grid is plain text.
  const links = all('#chapters li a');
  const machineLinks = all('.home-machine-chapters a');
  const directory = one('#chapters ol');
  const live = one('.chapter-line');
  const note = one('.resume-note');
  const bookmarkKey = 'xvsf.rooftop.lastChapter';
  let previousChapter = null;
  const preview = link => {
    if (!link || !live) return;
    for (const a of links) a.classList.toggle('current', a === link);
    one('span', live).textContent = link.dataset.stage;
    one('strong', live).textContent = link.dataset.title;
    const date = one('time', live);
    date.textContent = link.dataset.date;
    date.dateTime = date.textContent.replaceAll('.', '-');
  };
  function markChapter(path) {
    previousChapter = links.find(link => link.pathname === path);
    for (const link of [...links, ...machineLinks]) {
      const marked = link.pathname === path;
      link.classList.toggle('last-opened', marked);
      if (marked) link.setAttribute('aria-description', '上次打开');
      else link.removeAttribute('aria-description');
    }
    if (note) {
      note.hidden = !previousChapter;
      note.textContent = previousChapter ? '上次打开 ' + previousChapter.dataset.number : '';
    }
    preview(previousChapter || links[0]);
  }
  function restoreBookmark() {
    let path;
    try { path = localStorage.getItem(bookmarkKey); }
    catch { try { path = sessionStorage.getItem(bookmarkKey); } catch {} }
    markChapter(path);
  }
  window.addEventListener('storage', event => {
    if (event.key === bookmarkKey || event.key === null) restoreBookmark();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) restoreBookmark();
  });
  if (directory) {
    restoreBookmark();
    const resetPreview = () => {
      const focused = one('a:focus-visible', directory);
      preview(focused || previousChapter || links[0]);
    };
    for (const link of links) {
      link.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') preview(link);
      });
      link.addEventListener('focus', () => preview(link));
    }
    directory.addEventListener('pointerleave', resetPreview);
    directory.addEventListener('focusout', event => {
      if (!directory.contains(event.relatedTarget)) preview(previousChapter || links[0]);
    });
  }

  // Real fragment links also work with no script, via Copy link or in a
  // background tab. Selecting a topic updates this entry, not the reading trail.
  const library = one('.library');
  const switcher = one('.switcher');
  const tabs = all('a', switcher);
  const panelFor = tab => document.getElementById(tab.hash.slice(1));
  const tabForURL = () => tabs.find(tab => tab.hash === location.hash) || tabs[0];
  switcher.setAttribute('role', 'tablist');
  for (const tab of tabs) {
    const panel = panelFor(tab);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
  }

  function showTopic(active) {
    for (const tab of tabs) {
      const on = tab === active;
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      panelFor(tab).hidden = !on;
    }
  }

  const plainClick = e => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey;
  function selectTopic(tab) {
    showTopic(tab);
    const url = new URL(location.href);
    url.hash = tab === tabs[0] ? '' : tab.hash;
    try { history.replaceState({...history.state, roof: null}, '', url); } catch {}
    if (library.getBoundingClientRect().top < 0) library.scrollIntoView({block: 'start', behavior: 'instant'});
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', event => {
      // The blog's general anchor handler also scrolls and pushes a new entry.
      event.stopPropagation();
      if (!plainClick(event) || event.defaultPrevented) return;
      event.preventDefault();
      selectTopic(tab);
    });
    tab.addEventListener('keydown', event => {
      const keys = {
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        ArrowRight: (i + 1) % tabs.length,
        Home: 0, End: tabs.length - 1, ' ': i
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const target = tabs[keys[event.key]];
      selectTopic(target);
      target.focus({preventScroll: true});
    });
  });
  showTopic(tabForURL());
  // A direct link should land on the whole reading pane, with the site
  // navigation visible. Resume normal header hiding below the heading.
  const header = one('.header');
  function releaseHeader() {
    if (scrollY > 0 && library.getBoundingClientRect().top >= header.offsetHeight) return;
    header.classList.remove('topic-arrival');
    window.removeEventListener('scroll', releaseHeader);
  }
  function showHeader() {
    header.classList.add('topic-arrival');
    window.addEventListener('scroll', releaseHeader, {passive: true});
  }
  if (location.hash && tabs.some(tab => tab.hash === location.hash) && !history.state?.roof?.row) showHeader();
  window.addEventListener('hashchange', () => {
    if (location.hash && !tabs.some(tab => tab.hash === location.hash)) return;
    showTopic(tabForURL());
    if (location.hash) {
      showHeader();
      library.scrollIntoView({block: 'start', behavior: 'instant'});
    }
  });
  topLink?.addEventListener('click', event => {
    if (!plainClick(event) || tabForURL() === tabs[0]) return;
    event.preventDefault();
    event.stopPropagation();
    window.scrollTo({top: 0, behavior: reduced.matches ? 'instant' : 'smooth'});
  });

  // A return marker belongs to one history entry. It must never override the
  // last chapter saved by an actual article, including one read in another tab.
  const readingLinks = [...links, ...machineLinks, ...all('.articles a, .recent-category')];
  function setReturnPoint(roof) {
    try {
      history.replaceState({...history.state, roof}, '');
      if (roof) history.scrollRestoration = 'manual';
    } catch {}
  }
  document.addEventListener('click', event => {
    const a = event.target.closest('a[href]');
    if (!a || event.defaultPrevented || !plainClick(event) || !readingLinks.includes(a)) return;
    setReturnPoint({row: a.pathname, top: a.getBoundingClientRect().top, keyboard: event.detail === 0});
  });

  // Cross-document fades briefly swallow the first tap after going back.
  const skipReturnFade = transition => {
    const activation = window.navigation?.activation;
    if (!transition || activation?.navigationType !== 'traverse') return;
    if (!readingLinks.some(link => link.href === activation.from?.url?.split('#')[0])) return;
    transition.ready.catch(() => {});
    transition.skipTransition();
  };
  window.addEventListener('pagereveal', event => skipReturnFade(event.viewTransition));
  skipReturnFade(document.activeViewTransition);

  function resumeRow() {
    const saved = history.state?.roof;
    if (!saved?.row) return;
    setReturnPoint(null);
    // Work at first layout, never wait for an avatar or webfont. Any input
    // before that frame cancels both scrolling and focus, even on a slow load.
    const guard = new AbortController();
    const cancel = () => guard.abort();
    for (const type of ['pointerdown','wheel','touchstart','keydown','pagehide']) {
      window.addEventListener(type, cancel, {capture: true, passive: true, signal: guard.signal});
    }
    requestAnimationFrame(() => {
      if (guard.signal.aborted) return;
      cancel();
      const row = readingLinks.find(a => a.pathname === saved.row && a.getClientRects().length);
      if (!row || row.closest('[inert]')) return;
      const rect = row.getBoundingClientRect();
      const safeTop = header.offsetHeight + 6;
      const y = Math.max(safeTop, Math.min(saved.top, innerHeight - rect.height - 6));
      if (Math.abs(rect.top - y) > 1) window.scrollBy({top: rect.top - y, behavior: 'instant'});
      if (!saved.keyboard) {
        row.classList.add('pointer-return');
        const clear = () => {
          row.classList.remove('pointer-return');
          window.removeEventListener('keydown', clear);
          row.removeEventListener('blur', clear);
        };
        window.addEventListener('keydown', clear);
        row.addEventListener('blur', clear);
      }
      row.focus({preventScroll: true});
    });
  }
  resumeRow();
  window.addEventListener('pageshow', event => {
    restoreBookmark();
    if (event.persisted) {
      showTopic(tabForURL());
      resumeRow();
    }
    // Browsers can still replay their saved offset just after pageshow.
    // Leave this traversal in manual mode until that step has passed.
    if (history.scrollRestoration === 'manual') requestAnimationFrame(() => {
      if (!history.state?.roof?.row) history.scrollRestoration = 'auto';
    });
  });
})();
