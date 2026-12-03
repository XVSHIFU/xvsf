import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePath, tokenize, createFilesystem, childNodes } from '../assets/js/terminal/core.mjs';
import { completeKitty, createCommands } from '../assets/js/terminal/commands.mjs';
import { createKittyBridge } from '../assets/js/terminal/kitty.mjs';

const kittyCommands = createCommands({ tree: new Map([['/home/cat', { content: 'resident cat' }]]) });
const runKitty = (raw, kitty = {}) => kittyCommands.execute(raw, { kitty });

test('only the current terminal entrance can finish a seating greeting', async t => {
  globalThis.window = new EventTarget();
  globalThis.ResizeObserver = class { observe() {} };
  t.after(() => { delete globalThis.window; delete globalThis.ResizeObserver; });

  const arrival = Promise.withResolvers();
  const frame = Object.assign(new EventTarget(), {
    getAnimations: () => [{ finished: arrival.promise }]
  });
  const bridge = createKittyBridge(frame);
  let greetings = 0;
  window.addEventListener('xvsf:kitty', event => {
    if (event.detail.action === 'seated') greetings++;
  });
  frame.dispatchEvent(new CustomEvent('xvsf:kitty-engine', { detail: () => {} }));
  bridge.setActive(true);
  const previous = bridge.greetWhenSeated();
  bridge.setActive(false);
  bridge.setActive(true);
  const current = bridge.greetWhenSeated();

  assert.equal(greetings, 0);
  arrival.resolve();
  await Promise.all([previous, current]);
  assert.equal(greetings, 1);
});

test('a fish stays visible in the narrow terminal until the cat walks over', async t => {
  globalThis.window = new EventTarget();
  globalThis.ResizeObserver = class { observe() {} };
  t.after(() => { delete globalThis.window; delete globalThis.ResizeObserver; });
  t.mock.timers.enable({ apis: ['setTimeout'] });

  let centerX = 55;
  const sprite = {
    isConnected: true,
    getBoundingClientRect: () => ({ left: centerX - 32, top: 59, width: 64, height: 64 })
  };
  const frame = Object.assign(new EventTarget(), {
    clientWidth: 110, clientHeight: 115, contentDocument: { querySelector: () => sprite }
  });
  const bridge = createKittyBridge(frame);
  const events = [];
  window.addEventListener('xvsf:kitty', event => events.push(event.detail));
  frame.dispatchEvent(new CustomEvent('xvsf:kitty-engine', { detail: () => {} }));
  bridge.setActive(true);
  const room = events.at(-1).room;
  const visits = [];
  room.feed({
    dropTreat: (x, y) => visits.push(['fish', x, y]),
    goTo: point => visits.push(['walk', point.x, point.y]),
    follow: () => visits.push(['eat'])
  });
  t.mock.timers.tick(550);
  assert.deepEqual(visits, [['fish', 18, 95], ['walk', 18, 95]]);
  centerX = 21;
  t.mock.timers.tick(100);
  assert.deepEqual(visits.at(-1), ['eat']);

  await bridge.apply({ action: 'say', text: '你好' });
  t.mock.timers.tick(1000);
  assert.deepEqual(events.map(event => event.action), ['room', 'say']);
  bridge.setActive(false);
  assert.equal(events.at(-1).room, null);
});

test('kitty queries, settings, one-shot effects, help and completion', () => {
  const state = { skin: 'calico', hat: 'auto', stats: { pets: 12, treats: 3, affection: 599 } };
  assert.deepEqual(runKitty('kitty', state), runKitty('kitty status', state));
  assert.equal(runKitty('kitty', state).output[0].text, 'kitty@xvsf\n毛色    calico\n帽子    auto（节日自动戴）\n好感    ♥♥♥♡♡\n摸过    12 次\n喂过    3 条鱼\n状态    在终端左侧');
  assert.deepEqual(runKitty('kitty', state).effects, []);
  const catalog = runKitty('kitty skin', state);
  assert.equal(catalog.output[0].rows.length, 24);
  assert.deepEqual(catalog.output[0].rows.filter(row => row[0].startsWith('*')), [['* calico', 'Calico']]);
  assert.deepEqual(catalog.effects, []);
  assert.equal(runKitty('kitty hat', state).output[0].text, 'cat: 帽子设置是 auto（节日自动戴）。');
  assert.deepEqual(runKitty('kitty hat', state).effects, []);
  for (const [args, action, params, message] of [
    ['skin calico','skin',{ skin: 'calico' },'换好了。现在是 calico。'],
    ['hat winter','hat',{ hat: 'winter' },'戴上了 winter。'], ['hat off','hat',{ hat: 'off' },'帽子摘了。'],
    ['summon','summon',{ count: 2 },'喊了 2 个朋友过来。'], ['summon 4','summon',{ count: 4 },'喊了 4 个朋友过来。'],
    ['dismiss','dismiss',{},'朋友们回家了。'], ['fish','fish',{},'鱼！'], ['say 你好','say',{ text: '你好' },'你好'],
    ['hide','hide',{},'我去箱子里待着。'], ['show','show',{},'我回来了。']
  ]) {
    const got = runKitty('kitty ' + args, state);
    assert.equal(got.output[0].text, 'cat: ' + message);
    assert.deepEqual(got.effects, [{ type: 'kitty', action, ...params }]);
  }
  for (const hat of ['auto','off','winter','halloween','newYear']) assert.equal(runKitty('kitty hat ' + hat).effects[0].hat, hat);
  assert.deepEqual(completeKitty(['su']), ['kitty summon']);
  assert.deepEqual(completeKitty(['skin','cali']), ['kitty skin calico']);
  assert.equal(runKitty('help kitty').output.filter(item => item.tone === 'muted').length, 2);
  assert.match(runKitty('man kitty').output[0].text, /KITTY\(1\).*↑↑↓↓←→←→BA/s);
});

test('kitty errors, Unicode length, hidden cats and reduced motion', () => {
  for (const [raw, message] of [
    ['kitty unknown','kitty: 不认识 unknown。试试 help kitty'], ['kitty skin typo','kitty: 没有 typo 这种毛色。输入 kitty skin 看看有哪些'],
    ['kitty hat typo','kitty: 帽子可选 auto、off、halloween、winter、newYear'],
    ...['0','5','2.1','two','2 3'].map(n => ['kitty summon ' + n, 'kitty: 最多叫 4 个朋友，最少 1 个']),
    ['kitty say','kitty: 要说什么？例如 kitty say 你好'], ['kitty say ' + '🐈'.repeat(41),'kitty: 太长了，猫记不住。40 个字以内']
  ]) assert.throws(() => runKitty(raw), { message });
  assert.equal(runKitty('kitty say ' + '🐈'.repeat(40)).effects[0].text, '🐈'.repeat(40));
  assert.equal(runKitty('kitty say "你\n\t\u0001好\u007f\u2028"').effects[0].text, '你好');
  for (const [state, message, status] of [
    [{ hidden: true }, 'cat: 我在箱子里。先输入 kitty show', '在箱子里（已隐藏，输入 kitty show 叫它出来）'],
    [{ reducedMotion: true }, 'cat: 你的系统开启了减少动态效果，我就不出来跑了。', '休息中（你的系统开启了减少动态效果）']
  ]) {
    assert.ok(runKitty('kitty', state).output[0].text.endsWith(status));
    for (const raw of ['kitty summon','kitty fish','kitty say 你好','meow meow']) {
      const got = runKitty(raw, state);
      assert.deepEqual(got.effects, []);
      assert.equal(got.output[0].text, message);
    }
  }
});

test('meow and sudo keep their old responses outside the kitty Easter eggs', () => {
  const meow = { output: [{ type:'text', text:'resident cat', tone:'accent' }], effects:[{ type:'phrase', pool:'meow' }] };
  assert.deepEqual(runKitty('meow'), meow);
  assert.deepEqual(runKitty('meow meow hello'), meow);
  const pack = runKitty('meow MEOW meow');
  assert.deepEqual(pack.output.map(item => item.text), ['cat > 喵？', 'cat: 听到了 3 声。喊了 2 个朋友过来。']);
  assert.deepEqual(pack.effects, [{ type:'kitty', action:'summon', count:2 }]);
  assert.equal(runKitty('meow meow meow meow meow meow').effects[0].count, 4);
  assert.deepEqual(runKitty('sudo kitty fish'), { output:[{ type:'text', text:'cat: 猫不需要 sudo。猫本来就是 root。', tone:'accent' }], effects:[] });
  assert.deepEqual(runKitty('sudo'), { output:[{ type:'text', text:'xvsf is not in the sudoers file. This incident has been reported to the cat.', tone:'error' }], effects:[{ type:'phrase', pool:'security' }] });
  assert.deepEqual(runKitty('sudo echo test'), runKitty('sudo'));
});

test('quoted Chinese paths, escaped spaces and root traversal', () => {
  assert.deepEqual(tokenize('cat "../安全研究/文章 一.md"'), ['cat', '../安全研究/文章 一.md']);
  assert.deepEqual(tokenize('cat a\\ b.md'), ['cat', 'a b.md']);
  assert.equal(resolvePath('../安全研究/./文章 一.md', '/posts/notes'), '/posts/安全研究/文章 一.md');
  assert.equal(resolvePath('../../../../etc', '/posts'), '/etc');
  assert.equal(resolvePath('~/posts'), '/posts');
  assert.throws(() => tokenize('cat "unfinished'), /unclosed quote/);
  assert.deepEqual(tokenize('cat "unfinished', true), ['cat', 'unfinished']);
});

test('article references share content and directories list only direct children', () => {
  const tree = createFilesystem({ version: 1, posts: [{ id: 'a', title: 'Article', canonical_url: '/posts/a/' }], tree: [
    { path: '/', type: 'dir' }, { path: '/posts', type: 'dir' }, { path: '/posts/深层', type: 'dir' },
    { path: '/posts/深层/a.md', type: 'ref', id: 'a' }, { path: '/also.md', type: 'ref', id: 'a' }
  ] });
  assert.equal(tree.get('/posts/深层/a.md').post, tree.get('/also.md').post);
  assert.deepEqual(childNodes(tree, '/posts').map(([path]) => path), ['/posts/深层']);
  assert.equal(tree.get('/also.md').post.canonical, '/posts/a/');
});

test('invalid manifests cannot introduce ambiguous paths or missing articles', () => {
  for (const nodes of [[{ path: '/bad/../path', type: 'dir' }], [{ path: '/a', type: 'ref', id: 'missing' }], [{ path: '/', type: 'dir' }, { path: '/', type: 'dir' }]]) {
    assert.throws(() => createFilesystem({ version: 1, posts: [], tree: nodes }), /manifest/);
  }
});


test('full-text search filters results to the public manifest and falls back to catalog', async () => {
  const { createSearch } = await import('../assets/js/terminal/content.mjs');
  globalThis.location = new URL('https://example.invalid/xvsf/');
  const post = { id: 'visible', title: '中文文章', description: '代码审计', categories: ['安全'], tags: ['Java'], canonical_url: 'https://example.invalid/xvsf/posts/中文/' };
  const moduleURL = 'data:text/javascript,' + encodeURIComponent('export async function search(){return {results:[{data:async()=>({url:"/xvsf/posts/%E4%B8%AD%E6%96%87/"})},{data:async()=>({url:"/xvsf/posts/hidden/"})}]}}');
  const result = await createSearch({ posts: [post] }, moduleURL)('body-only keyword');
  assert.equal(result.mode, 'full-text');
  assert.deepEqual(result.posts, [post]);
  const failureURL = 'data:text/javascript,' + encodeURIComponent('export async function search(){throw Error("offline")}');
  const fallback = await createSearch({ posts: [post] }, failureURL)('审计');
  assert.equal(fallback.mode, 'catalog');
  assert.deepEqual(fallback.posts, [post]);
  delete globalThis.location;
});


test('search paginates all public results, deduplicates, and validates page bounds', async () => {
  const { createSearch } = await import('../assets/js/terminal/content.mjs');
  globalThis.location = new URL('https://example.invalid/xvsf/');
  try {
    const posts = Array.from({ length: 65 }, (_, i) => ({ id: String(i), name: i + '.md', title: '共同 中文 ' + i, description: '', categories: [], tags: [], canonical_url: 'https://example.invalid/xvsf/posts/' + i + '/' }));
    const urls = ['/xvsf/posts/hidden/', ...posts.map(p => p.canonical_url), posts[0].canonical_url];
    const moduleURL = 'data:text/javascript,' + encodeURIComponent('export async function search(){return {results:' + JSON.stringify(urls) + '.map(url=>({data:async()=>({url})}))}}');
    const search = createSearch({ posts }, moduleURL);
    const pages = await Promise.all([1, 2, 3, 4].map(page => search('中文', page)));
    assert.deepEqual(pages.map(p => p.posts.length), [20, 20, 20, 5]);
    assert.ok(pages.every(p => p.total === 65 && p.pages === 4 && p.mode === 'full-text'));
    assert.deepEqual(pages.flatMap(p => p.posts), posts);
    await assert.rejects(search('中文', 5), /out of range/);
    await assert.rejects(search('中文', 0), /positive integer/);
    const fail = 'data:text/javascript,' + encodeURIComponent('export async function search(){throw Error("catalog")}');
    const fallback = createSearch({ posts }, fail);
    assert.equal((await fallback('共同', 4)).posts.length, 5);
    assert.deepEqual((await fallback('不存在')).posts, []);
  } finally { delete globalThis.location; }
});

test('a failed index can recover on the next query', async () => {
  const { createSearch } = await import('../assets/js/terminal/content.mjs');
  globalThis.location = new URL('https://example.invalid/');
  globalThis.terminalSearchAttempts = 0;
  try {
    const post = { id: 'a', title: 'Title', description: '', categories: [], tags: [], canonical_url: 'https://example.invalid/a/' };
    // State lives outside the imported module, just as a transient network outage does.
    const url = 'data:text/javascript,' + encodeURIComponent('export async function search(){if(!globalThis.terminalSearchAttempts++)throw Error("temporary");return {results:[{data:async()=>({url:"/a/"})}]}}\n//');
    const search = createSearch({ posts: [post] }, url);
    assert.equal((await search('body-only')).mode, 'catalog');
    assert.deepEqual((await search('body-only')).posts, [post]);
  } finally { delete globalThis.location; delete globalThis.terminalSearchAttempts; }
});

test('command results separate text from effects and reject unsupported operations', async () => {
  const { createCommands, parseSearch, descriptions } = await import('../assets/js/terminal/commands.mjs');
  const post = { id: 'a', name: '文章 一.md', title: 'Same title', canonical: 'https://example.invalid/a/' };
  const second = { ...post, id: 'b', name: '另一篇.md', canonical: 'https://example.invalid/b/' };
  const unsafe = '<img src=x onerror=alert(1)>';
  const tree = new Map([['/', { type: 'dir' }], ['/posts', { type: 'dir' }], ['/posts/文章 一.md', { type: 'post', post }], ['/literal.txt', { type: 'file', content: unsafe }], ['/home/cat', { type: 'file', content: 'cat' }], ['/bad', { type: 'link', href: 'javascript:alert(1)' }]]);
  let calls = 0;
  const commands = createCommands({ tree, posts: [post, second], manifest: { version: 1 }, manifestURL: 'https://example.invalid/manifest.json', reply: text => text, random: () => 0, search: async (query, page) => { calls++; return { mode: 'full-text', posts: [post], total: 21, page, pages: 2 }; } });
  const state = { cwd: '/posts', history: ['pwd'], info: 'Author', pet: { pose: 'idle', quiet: false, snacks: 0 }, trailCount: 0, trail: '(no pages opened)', lastPost: post };
  const run = raw => commands.execute(raw, state);
  assert.deepEqual(run('cat "文章 一.md"').effects, [{ type: 'read', post }]);
  assert.equal(run('cat /literal.txt').output[0].text, unsafe);
  assert.deepEqual(run('cd ..').effects, [{ type: 'cwd', path: '/' }]);
  assert.equal(state.cwd, '/posts');
  assert.equal(run('random').effects[0].post.id, 'b');
  assert.deepEqual(run('pet feed').effects, [{ type: 'pet', action: 'feed' }]);
  assert.equal(state.pet.snacks, 0);
  assert.equal(run('pet 你好').output[0].text, 'cat > 你好');
  assert.equal(calls, 0, 'pet never calls search or a network service');
  assert.throws(() => run('pet feed extra'), /no arguments/);
  assert.throws(() => run('open /bad'), /unsupported URL/);
  assert.throws(() => run('eval alert(1)'), /command not found/);
  assert.throws(() => run('constructor'), /command not found/);
  assert.throws(() => run('help constructor'), /unknown command/);
  assert.throws(() => run('cat "unfinished'), /syntax error/);
  assert.throws(() => run('cd /literal.txt'), /Not a directory/);
  assert.throws(() => run('cat /missing'), /No such file/);
  assert.deepEqual(parseSearch(['--page', '2', '代码审计']), { query: '代码审计', page: 2 });
  assert.throws(() => parseSearch(['--page', '-2', 'x']), /positive integer/);
  const search = await run('search "中文 topic"');
  assert.equal(search.output.at(-1).text, 'next: search --page 2 "中文 topic"');
  for (const name of Object.keys(descriptions)) {
    const raw = ({ cat: 'cat /literal.txt', open: 'open "文章 一.md"', search: 'search term' })[name] || name;
    const response = await run(raw);
    assert.ok(Array.isArray(response.output) && Array.isArray(response.effects), name);
  }
});
