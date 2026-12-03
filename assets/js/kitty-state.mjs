export const MAX_AFFECTION = 999;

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
