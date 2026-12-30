// Only published series chapters load this file. Hovering or
// pre-rendering a link must not advance the bookmark.
(() => {
  const key = 'xvsf.rooftop.lastChapter';
  function opened() {
    if (document.prerendering) return;
    try { localStorage.setItem(key, location.pathname); }
    catch { try { sessionStorage.setItem(key, location.pathname); } catch {} }
  }
  if (document.prerendering) document.addEventListener('prerenderingchange', opened, {once: true});
  else opened();
  window.addEventListener('pageshow', event => {
    if (event.persisted) opened();
  });
})();
