const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../content.js'), 'utf8');

async function setup(pathname, stored = true) {
  const redirects = [];
  const attributes = new Map();
  const listeners = {};
  let changed;
  let tick;
  const location = {
    pathname, origin: 'https://www.youtube.com',
    href: `https://www.youtube.com${pathname}`,
    replace: url => redirects.push(url), assign: url => redirects.push(url)
  };
  const context = {
    location, URL, Element: class Element {},
    document: {
      documentElement: { toggleAttribute: (key, value) => attributes.set(key, value) },
      addEventListener: (name, callback) => { listeners[name] = callback; }
    },
    window: { addEventListener: (name, callback) => { listeners[name] = callback; } },
    chrome: { storage: {
      local: { get: async () => ({ enabled: stored }) },
      onChanged: { addListener: callback => { changed = callback; } }
    } },
    setInterval: callback => { tick = callback; }
  };
  vm.runInNewContext(source, context);
  await Promise.resolve();
  return { redirects, attributes, listeners, location, tick,
    change: value => changed({ enabled: { newValue: value } }, 'local') };
}

test('direct Shorts routes redirect to homepage', async () => {
  for (const route of ['/shorts', '/shorts/', '/shorts/abc']) {
    const page = await setup(route);
    assert.deepEqual(page.redirects, ['https://www.youtube.com/']);
  }
});
test('ordinary videos, playlists and similarly named routes are preserved', async () => {
  for (const route of ['/', '/watch', '/playlist', '/shortstuff', '/@creator/shorts']) {
    const page = await setup(route);
    assert.equal(page.redirects.length, 0);
  }
});
test('disabled preference leaves Shorts visible; changing preference applies immediately', async () => {
  const page = await setup('/shorts/abc', false);
  assert.equal(page.redirects.length, 0);
  assert.equal(page.attributes.get('data-better-youtube-no-shorts'), false);
  page.change(true);
  assert.equal(page.redirects.length, 1);
  assert.equal(page.attributes.get('data-better-youtube-no-shorts'), true);
  page.change(false);
  page.tick();
  assert.equal(page.redirects.length, 1);
  assert.equal(page.attributes.get('data-better-youtube-no-shorts'), false);
});
test('in-site navigation and fallback detect Shorts', async () => {
  for (const trigger of ['yt-navigate-finish', 'popstate', 'timer']) {
    const page = await setup('/watch');
    page.location.pathname = '/shorts/xyz';
    if (trigger === 'timer') page.tick();
    else page.listeners[trigger]();
    assert.equal(page.redirects.length, 1);
  }
});
test('manifest references existing files and requests only storage', () => {
  const root = path.join(__dirname, '..');
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json')));
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions, ['storage']);
  for (const file of [manifest.action.default_popup, ...manifest.content_scripts.flatMap(s => [...s.js, ...s.css])]) {
    assert.ok(fs.existsSync(path.join(root, file)), file);
  }
});
