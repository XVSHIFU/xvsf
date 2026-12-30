// Hugo appends this adapter to oneko 0.6.1 because its per-action phrase pools
// are private. The rooftop uses Chinese dialogue, other pages keep the mixed pools.
import { phrases } from '@params';
import { startPageKitty } from './oneko-init.js';

const rooftop = !!document.querySelector('.roof-home');
if (rooftop) {
  const useLines = (pool, lines) => pool.splice(0, pool.length, ...lines);
  useLines(GREETINGS[0], ['你好呀，屋顶上还有个位置。', '初次见面，摸摸我的耳朵吧。']);
  for (const tier of [1, 2, 3]) useLines(GREETINGS[tier], phrases.returning);
  for (const pool of [IDLE_MESSAGES, TIRED_MESSAGES, SLEEPING_MESSAGES]) useLines(pool, phrases.idle);
  for (const pool of [PET_MESSAGES, FOND_PET_MESSAGES]) useLines(pool, phrases.pet);
  useLines(MOVING_MESSAGES, ['等等我，小箭头。', '这边的风有点大。']);
  useLines(CIRCLE_LOOP_MESSAGES, ['转晕啦，歇一会儿。']);
  useLines(SCRATCHING_MESSAGES, ['洗洗脸，接着看。']);
  useLines(WALL_SCRATCH_MESSAGES, ['借这里磨一下爪子。']);
  useLines(ALERT_MESSAGES, ['听，屋檐上有脚步声。']);
  useLines(FREERUN_MESSAGES, ['我去隔壁屋顶转一圈。']);
  for (const pool of Object.values(SEASON_MESSAGES)) useLines(pool, ['月亮出来啦。', '给你留一盏灯。']);
  useLines(TREAT_MESSAGES, phrases.treat);
  useLines(HELD_MESSAGES, phrases.held);
  for (const pool of [TOSS_SOFT_MESSAGES, TOSS_HARD_MESSAGES]) useLines(pool, phrases.landed);
  useLines(BOX_MESSAGES, phrases.box);
  for (const pool of [KNOCK_STARE_MESSAGES, KNOCK_MESSAGES]) useLines(pool, phrases.knock);
} else {
  for (const pool of [GREETINGS[1], GREETINGS[2], GREETINGS[3]]) pool.push(...phrases.returning);
  for (const pool of [IDLE_MESSAGES, TIRED_MESSAGES, SLEEPING_MESSAGES]) pool.push(...phrases.idle);
  for (const pool of [PET_MESSAGES, FOND_PET_MESSAGES]) pool.push(...phrases.pet);
  TREAT_MESSAGES.push(...phrases.treat);
  HELD_MESSAGES.push(...phrases.held);
  for (const pool of [TOSS_SOFT_MESSAGES, TOSS_HARD_MESSAGES]) pool.push(...phrases.landed);
  BOX_MESSAGES.push(...phrases.box);
  KNOCK_MESSAGES.push(...phrases.knock);
}

// The engine normally holds its greeting for several seconds. Answer a pet
// immediately even during that greeting, preserving the blog's affection counter.
function createRooftopCat(options) {
  if (!options.onPet) return createOneko(options);
  let reply = 0;
  const kitty = createOneko({
    ...options,
    onPet(event) {
      options.onPet(event);
      kitty.say(phrases.pet[reply++ % phrases.pet.length], { duration: 2300 });
    }
  });
  return kitty;
}

const pickLine = pool => pool[Math.floor(Math.random() * pool.length)];
const speech = {
  pet: affection => pickLine(affectionTier(affection) >= 2 ? FOND_PET_MESSAGES : PET_MESSAGES),
  treat: () => pickLine(TREAT_MESSAGES),
  sleep: () => pickLine(SLEEPING_MESSAGES),
  seated: () => pickLine(phrases.seated),
  summon: () => pickLine(phrases.summon)
};

export { areCatsHidden, setCatsHidden };
startPageKitty({
  areCatsHidden, createOneko: rooftop ? createRooftopCat : createOneko,
  isOnekoSkin, ONEKO_SKINS, onCatsHiddenChange, setCatsHidden
}, speech);
