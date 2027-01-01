import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const root = new URL('../../assets/course/', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name, root), 'utf8'));
const demos = Object.keys(read('demos.json'));
const art = read('art.json');
const webp = name => {
  const bytes = readFileSync(new URL('previews/' + name, root));
  assert.equal(bytes.toString('latin1', 0, 4) + bytes.toString('latin1', 8, 12), 'RIFFWEBP', name);
  return bytes;
};

test('every exercise has its own drawing, never a shared or unsafe one', () => {
  assert.deepEqual(Object.keys(art).sort(), [...demos].sort());
  const drawings = demos.map(folder => {
    const svg = readFileSync(new URL(`icons/${art[folder].id}.svg`, root), 'utf8');
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 64 64"/, folder);
    assert.match(svg, /<title>[^<]{3,}<\/title>/, folder);
    assert.doesNotMatch(svg, /undefined|NaN|\[object|<script|\son\w+=|href="[^#]|<image|<text/, folder);
    return svg.replace(/<title>.*?<\/title>/, '');
  });
  assert.equal(new Set(drawings).size, demos.length);
});

test('every exercise has its own picture with a specific description', () => {
  const stills = new Set();
  for (const folder of demos) {
    const { id, subject, alt, clip } = art[folder];
    const still = webp(id + '.webp');
    assert.ok(still.length < 60_000, `${folder}: the still weighs ${still.length} bytes`);
    stills.add(still.toString('base64'));
    assert.ok(subject.length > 3 && !/^Exercises? XP/.test(subject), folder);
    assert.ok(alt.length >= 50 && alt.length <= 140 && /[.!]$/.test(alt), `${folder}: ${alt}`);
    if (clip) {
      const moving = webp(id + '.clip.webp');
      checkTimeline(moving, folder);
      assert.ok(moving.includes('ANIM'), `${folder}: the clip does not move`);
      assert.ok(moving.length < 200_000, `${folder}: the clip weighs ${moving.length} bytes`);
    }
  }
  assert.equal(stills.size, demos.length);
  assert.equal(new Set(demos.map(folder => art[folder].alt)).size, demos.length);
});

test('there are no leftover pictures from renamed or removed exercises', () => {
  const ids = Object.values(art);
  const icons = ids.map(({ id }) => id + '.svg');
  const previews = ids.flatMap(({ id, clip }) => [id + '.webp', ...(clip ? [id + '.clip.webp'] : [])]);
  const files = folder => readdirSync(new URL(folder, root)).filter(name => name !== 'README.md');
  assert.deepEqual(files('icons/').sort(), icons.sort());
  assert.deepEqual(files('previews/').sort(), previews.sort());
});


// Validate the actual RIFF timeline: an animation flag alone says nothing
// about how long the reader can see the action and its result.
function checkTimeline(bytes, name) {
  let frames = 0;
  let milliseconds = 0;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const size = bytes.readUInt32LE(offset + 4);
    const end = offset + 8 + size;
    assert.ok(end <= bytes.length, name);
    if (bytes.toString('ascii', offset, offset + 4) === 'ANMF') {
      assert.ok(size >= 16, name);
      const delay = bytes.readUIntLE(offset + 20, 3);
      assert.ok(delay > 0, name);
      frames += 1;
      milliseconds += delay;
    }
    offset = end + (size % 2);
  }
  assert.equal(offset, bytes.length, name);
  assert.ok(frames >= 2, name);
  assert.ok(milliseconds >= 8000, name + ': expected at least 8 seconds');
}
