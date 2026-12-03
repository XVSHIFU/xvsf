import { isOnekoSkin } from 'oneko/vanilla';

export const MAX_AFFECTION = 999;
export const KITTY_HATS = ['auto', 'off', 'halloween', 'winter', 'newYear'];

export function readKittySettings() {
  let saved = window.xvsfKittySessionSettings;
  if (!saved) {
    try { saved = JSON.parse(localStorage.getItem('xvsf-kitty')); } catch {}
  }
  return {
    skin: isOnekoSkin(saved?.skin) ? saved.skin : 'classic',
    hat: KITTY_HATS.includes(saved?.hat) ? saved.hat : 'auto'
  };
}

export function saveKittySetting(key, value) {
  const settings = { ...readKittySettings(), [key]: value };
  try {
    localStorage.setItem('xvsf-kitty', JSON.stringify(settings));
    delete window.xvsfKittySessionSettings;
  } catch {
    window.xvsfKittySessionSettings = settings;
  }
}

function count(value) {
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}

export function readKittyStats() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem('xvsf-kitty-stats')); } catch {}
  return {
    pets: count(saved?.pets),
    treats: count(saved?.treats),
    affection: Math.min(MAX_AFFECTION, count(saved?.affection))
  };
}

export function recordKittyInteraction(kind, affection) {
  const stats = readKittyStats();
  stats[kind]++;
  stats.affection = Math.min(MAX_AFFECTION, count(affection));
  try { localStorage.setItem('xvsf-kitty-stats', JSON.stringify(stats)); } catch {}
}
