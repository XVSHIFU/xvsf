// Hugo appends this adapter to oneko 0.6.1 because its per-action phrase pools
// are private. Keep its English entries, event timing and random selection.
import { phrases } from '@params';
import { startPageKitty } from './oneko-init.js';

for (const pool of [GREETINGS[1], GREETINGS[2], GREETINGS[3]]) pool.push(...phrases.returning);
for (const pool of [IDLE_MESSAGES, TIRED_MESSAGES, SLEEPING_MESSAGES]) pool.push(...phrases.idle);
for (const pool of [PET_MESSAGES, FOND_PET_MESSAGES]) pool.push(...phrases.pet);
TREAT_MESSAGES.push(...phrases.treat);
HELD_MESSAGES.push(...phrases.held);
for (const pool of [TOSS_SOFT_MESSAGES, TOSS_HARD_MESSAGES]) pool.push(...phrases.landed);
BOX_MESSAGES.push(...phrases.box);
KNOCK_MESSAGES.push(...phrases.knock);

const pickLine = pool => pool[Math.floor(Math.random() * pool.length)];
const speech = {
  pet: affection => pickLine(affectionTier(affection) >= 2 ? FOND_PET_MESSAGES : PET_MESSAGES),
  treat: () => pickLine(TREAT_MESSAGES),
  sleep: () => pickLine(SLEEPING_MESSAGES),
  seated: () => pickLine(phrases.seated),
  summon: () => pickLine(phrases.summon)
};

export { areCatsHidden, setCatsHidden };
startPageKitty({ areCatsHidden, createOneko, isOnekoSkin, ONEKO_SKINS, onCatsHiddenChange, setCatsHidden }, speech);
