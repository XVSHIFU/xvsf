import { readKittySettings, readKittyStats, saveKittySetting } from '../kitty-state.mjs';

export function createKittyBridge(closeTerminal) {
  let runtime;
  let closeTimer;

  function cancelClose() {
    clearTimeout(closeTimer);
    closeTimer = undefined;
  }

  function state() {
    let hidden;
    if (runtime) hidden = runtime.areCatsHidden();
    else {
      try { hidden = localStorage.getItem('oneko:hidden') === '1'; }
      catch { hidden = document.querySelector('[data-oneko-toggle]')?.getAttribute('aria-pressed') === 'false'; }
    }
    return { ...readKittySettings(), hidden, reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches, stats: readKittyStats() };
  }

  async function apply(effect) {
    if (effect.action === 'skin' || effect.action === 'hat') {
      saveKittySetting(effect.action, effect[effect.action]);
      window.dispatchEvent(new CustomEvent('xvsf:kitty', { detail: { action: 'settings' } }));
    } else if (effect.action === 'hide' || effect.action === 'show') {
      // Use the footer's module instance, including its in-memory private browsing state.
      runtime ??= await import(document.getElementById('xvsf-kitty-loader').dataset.module);
      runtime.setCatsHidden(effect.action === 'hide');
    } else {
      window.dispatchEvent(new CustomEvent('xvsf:kitty', { detail: effect }));
      closeTimer ??= setTimeout(closeTerminal, 700);
    }
  }

  window.addEventListener('pagehide', cancelClose);
  return { state, apply, cancelClose };
}
