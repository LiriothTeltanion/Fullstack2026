import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { setImmediate } from 'node:timers/promises';
import vm from 'node:vm';

const script = readFileSync(new URL('../../assets/course/previews.js', import.meta.url), 'utf8');

// The smallest container with one animation frame: previews.js reads the length from it.
function recording(ms) {
  const bytes = Buffer.alloc(12 + 8 + 16);
  bytes.write('RIFF', 0);
  bytes.writeUInt32LE(bytes.length - 8, 4);
  bytes.write('WEBPANMF', 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt32LE(ms, 32);
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length);
}

// Exercise the actual browser controller with deterministic time and image
// loading. No real network, viewport or wall-clock animation is required here.
function harness({ reduced = false, saved = null, missing = [], touch = false, hold = false, data = {} } = {}) {
  let now = 0, sequence = 0, intersect;
  const timers = new Map(), events = new Map(), mediaEvents = new Map();
  const requests = [], revoked = [], allocated = [], elements = [];
  const store = new Map(saved ? [['fullstack2026-moving-previews', saved]] : []);
  const pending = [];
  const attributes = new Map(), buttonEvents = new Map();
  const base = { src: 'https://example.test/assets/course/previews/one.webp' };
  const properties = new Map();
  const preview = {
    dataset: { ...data }, isConnected: true,
    style: { setProperty: (k, v) => properties.set(k, v), removeProperty: k => properties.delete(k) },
    getClientRects: () => [1], getBoundingClientRect: () => ({ top: 400, height: 200 }),
    closest: selector => selector === '.card' ? card : selector === '.preview' ? preview : null,
    querySelector: selector => selector === 'img' ? base : null,
    setAttribute() {},
    append: (...children) => elements.push(...children),
    matches: selector => selector === ':focus-visible',
  };
  const card = { matches: () => false, querySelector: () => preview, contains: el => el === preview };
  const button = {
    setAttribute: (k, v) => attributes.set(k, v),
    addEventListener: (k, fn) => buttonEvents.set(k, fn),
  };
  const calm = { matches: reduced, addEventListener: (k, fn) => mediaEvents.set(k, fn) };
  const doc = {
    hidden: false, querySelectorAll: () => [preview], querySelector: () => null,
    getElementById: () => button, addEventListener: (k, fn) => events.set(k, fn),
  };
  class Image {
    constructor() {
      this.dataset = {}; this.attrs = new Map(); this.visible = false;
      this.classList = { toggle: (_key, value) => { this.visible = Boolean(value); } };
    }
    setAttribute(k, v) { this.attrs.set(k, v); }
    async decode() {}
    before(image) { elements.splice(elements.indexOf(this), 0, image); }
    remove() {
      const index = elements.indexOf(this);
      if (index >= 0) elements.splice(index, 1);
    }
  }
  class IntersectionObserver {
    constructor(callback) { intersect = callback; }
    observe() {}
    unobserve() {}
  }
  const context = {
    document: doc, window: {}, IntersectionObserver, Image, AbortController,
    innerHeight: 1000, navigator: { connection: { saveData: false } },
    matchMedia: q => q.includes('reduced-motion') ? calm : { matches: touch },
    localStorage: { getItem: key => store.get(key) ?? null, setItem: (key, value) => store.set(key, value) },
    fetch: async (url, { signal }) => {
      requests.push({ url, signal });
      if (hold) await new Promise(resolve => pending.push(resolve));
      const absent = missing.some(part => url.endsWith(part));
      return { ok: !absent, blob: async () => ({ arrayBuffer: async () => recording(8200) }) };
    },
    URL: {
      createObjectURL: () => { const url = 'blob:fake/' + allocated.length; allocated.push(url); return url; },
      revokeObjectURL: url => revoked.push(url),
    },
    setTimeout: (fn, delay, ...args) => {
      const id = ++sequence;
      timers.set(id, { at: now + delay, fn, args });
      return id;
    },
    clearTimeout: id => timers.delete(id),
  };
  vm.runInNewContext(script, context);
  const event = type => events.get(type)({ type, target: preview, pointerType: 'mouse', relatedTarget: null });
  const advance = async ms => {
    const target = now + ms;
    for (;;) {
      const next = [...timers].sort((a, b) => a[1].at - b[1].at)[0];
      if (!next || next[1].at > target) break;
      const [id, timer] = next;
      now = timer.at;
      timers.delete(id);
      void timer.fn(...timer.args);
      await setImmediate();
    }
    now = target;
  };
  return {
    preview, elements, timers, requests, allocated, revoked, properties, attributes, button, store,
    hover: () => event('pointerover'), leave: () => event('pointerout'),
    focus: () => event('focusin'), blur: () => event('focusout'),
    center: isIntersecting => intersect([{ target: preview, isIntersecting }]),
    toggle: () => buttonEvents.get('click')(),
    reduce: () => { calm.matches = true; mediaEvents.get('change')(); },
    releaseFetches: async () => { pending.forEach(resolve => resolve()); await setImmediate(); },
    advance,
    assertClean() {
      assert.equal(preview.dataset.state, undefined);
      assert.equal(preview.dataset.slide, undefined);
      assert.equal(preview.dataset.caption, undefined);
      assert.equal(preview.dataset.tour, undefined);
      assert.equal(properties.has('--preview-time'), false);
      assert.equal(properties.has('--story-step'), false);
      assert.equal(elements.length, 0);
      assert.equal(timers.size, 0);
      assert.deepEqual([...revoked].sort(), [...allocated].sort());
    },
  };
}

test('a still tour starts only on demand and rotates three real pictures over 18 seconds', async () => {
  const player = harness();
  assert.equal(player.requests.length, 0);
  player.hover();
  await player.advance(120);
  assert.deepEqual(player.requests.map(request => request.url), [
    'https://example.test/assets/course/previews/one.code1.webp',
    'https://example.test/assets/course/previews/one.code2.webp',
  ]);
  assert.equal(player.preview.dataset.state, 'exploring');
  assert.equal(player.preview.dataset.tour, 'true');
  assert.equal(player.preview.dataset.slide, 'exercise');
  assert.equal(player.preview.dataset.caption, 'Still tour / Exercise / 18 s');
  assert.equal(player.properties.get('--preview-time'), '18000ms');
  assert.equal(player.elements.length, 2);
  assert.ok(player.elements.every(el => el.alt === '' && el.attrs.get('aria-hidden') === 'true'));
  for (const [key, caption] of [['code1', 'Source 1'], ['code2', 'Source 2'], ['exercise', 'Exercise']]) {
    await player.advance(5999);
    assert.notEqual(player.preview.dataset.slide, key);
    await player.advance(1);
    assert.equal(player.preview.dataset.slide, key);
    assert.equal(player.preview.dataset.caption, 'Still tour / ' + caption + ' / 18 s');
    assert.deepEqual(player.elements.filter(el => el.visible).map(el => el.dataset.slideName),
      key === 'exercise' ? [] : [key]);
  }
  player.leave();
  player.assertClean();
});

test('keyboard focus and touch centering both start the tour; stopping removes every slide', async () => {
  const keyboard = harness();
  keyboard.focus();
  await keyboard.advance(120);
  assert.equal(keyboard.preview.dataset.tour, 'true');
  keyboard.blur();
  keyboard.assertClean();

  const mobile = harness({ touch: true });
  mobile.center(true);
  await mobile.advance(350);
  assert.equal(mobile.preview.dataset.tour, 'true');
  mobile.center(false);
  mobile.assertClean();
});

test('OS reduced motion wins over a previously saved on preference and cancels a live tour', async () => {
  const reduced = harness({ reduced: true, saved: 'on' });
  assert.equal(reduced.button.disabled, true);
  assert.equal(reduced.attributes.get('aria-pressed'), 'false');
  reduced.focus();
  await reduced.advance(1000);
  assert.equal(reduced.requests.length, 0);
  reduced.assertClean();

  const player = harness();
  player.hover();
  await player.advance(120);
  player.reduce();
  assert.equal(player.button.disabled, true);
  player.assertClean();
});

test('pause is persistent and aborts late source downloads before allocating any images', async () => {
  const player = harness({ hold: true });
  player.hover();
  await player.advance(120);
  assert.equal(player.requests.length, 2);
  player.toggle();
  assert.ok(player.requests.every(request => request.signal.aborted));
  assert.equal(player.store.get('fullstack2026-moving-previews'), 'off');
  await player.releaseFetches();
  player.assertClean();
});

test('missing source windows fall back to available real pictures or a labelled still zoom', async () => {
  const one = harness({ missing: ['.code1.webp'] });
  one.hover();
  await one.advance(120);
  assert.equal(one.preview.dataset.caption, 'Still tour / Exercise / 18 s');
  await one.advance(9000);
  assert.equal(one.preview.dataset.caption, 'Still tour / Source 2 / 18 s');
  one.leave();
  one.assertClean();

  const none = harness({ missing: ['.code1.webp', '.code2.webp'] });
  none.hover();
  await none.advance(120);
  assert.equal(none.preview.dataset.caption, 'Still zoom / 12 s');
  assert.equal(none.elements.length, 0);
  none.leave();
  none.assertClean();
});

const CLIP = 'https://example.test/assets/course/previews/one.clip.webp';

test('a recording loops alone when the exercise has no source pictures', async () => {
  const player = harness({ data: { clip: CLIP } });
  player.hover();
  await player.advance(120);
  assert.deepEqual(player.requests.map(request => request.url), [CLIP]);
  assert.equal(player.preview.dataset.state, 'playing');
  assert.equal(player.preview.dataset.caption, 'Clip / 8.2 s');
  await player.advance(60_000);
  assert.equal(player.requests.length, 1);
  assert.deepEqual(player.elements.map(el => el.className), ['clip']);
  player.leave();
  player.assertClean();
});

test('a recording preserves the full result and both source steps before replaying', async () => {
  const player = harness({ data: { clip: CLIP, source: '' } });
  const visible = () => player.elements.filter(el => el.visible).map(el => el.dataset.slideName);
  player.hover();
  await player.advance(120);
  assert.equal(player.preview.dataset.caption, 'Clip / 8.2 s');
  assert.deepEqual(player.elements.map(el => el.className), ['clip', 'story-slide', 'story-slide']);
  const first = player.elements[0].src;
  await player.advance(8199);
  assert.equal(player.preview.dataset.state, 'playing');
  await player.advance(1);
  assert.equal(player.preview.dataset.caption, 'Still tour / Exercise / 18 s');
  assert.deepEqual(visible(), []);
  assert.ok(!player.elements.some(el => el.className === 'clip'));
  for (const [name, caption] of [['code1', 'Source 1'], ['code2', 'Source 2']]) {
    await player.advance(6000);
    assert.equal(player.preview.dataset.state, 'exploring');
    assert.equal(player.preview.dataset.caption, 'Still tour / ' + caption + ' / 18 s');
    assert.deepEqual(visible(), [name]);
  }
  await player.advance(6000);
  assert.equal(player.preview.dataset.caption, 'Clip / 8.2 s');
  assert.deepEqual(visible(), []);
  assert.deepEqual(player.elements.map(el => el.className), ['clip', 'story-slide', 'story-slide']);
  assert.notEqual(player.elements[0].src, first, 'the recording starts again from its first picture');
  assert.equal(player.requests.length, 3);
  player.leave();
  player.assertClean();
});

test('a recording without its source pictures keeps playing', async () => {
  const player = harness({ data: { clip: CLIP, source: '' }, missing: ['.code1.webp', '.code2.webp'] });
  player.hover();
  await player.advance(30_000);
  assert.equal(player.preview.dataset.caption, 'Clip / 8.2 s');
  player.leave();
  player.assertClean();
});

test('the earlier take waits for the new recording to end, then plays in the same card', async () => {
  const firstCut = '/assets/course/first-cuts/one.clip.webp';
  const player = harness({ data: { clip: CLIP, firstCut } });
  player.hover();
  await player.advance(120 + 8199);
  assert.equal(player.requests.length, 1);
  await player.advance(1);
  assert.equal(player.preview.dataset.caption, 'First take / 8.2 s');
  assert.deepEqual(player.requests.map(r => r.url), [CLIP, firstCut]);
  await player.advance(8200);
  assert.equal(player.preview.dataset.caption, 'Clip / 8.2 s');
  assert.equal(player.requests.length, 2);
  assert.equal(player.elements.length, 1);
  player.leave();
  player.assertClean();
});

test('missing recordings fall back to original takes or the complete source tour', async () => {
  const firstCut = '/first-cut.webp';
  const one = harness({ data: { clip: CLIP, firstCut }, missing: [CLIP] });
  one.hover();
  await one.advance(120);
  assert.equal(one.preview.dataset.caption, 'First take / 8.2 s');
  one.leave();
  one.assertClean();
  const text = harness({ data: { clip: CLIP, source: '' }, missing: [CLIP] });
  text.hover();
  await text.advance(120 + 6000);
  assert.equal(text.preview.dataset.slide, 'code1');
  text.reduce();
  text.assertClean();
});
