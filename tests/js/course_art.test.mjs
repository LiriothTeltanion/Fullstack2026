import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';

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
    const { id, subject, alt, clip, source } = art[folder];
    const still = webp(id + '.webp');
    assert.ok(still.length < 60_000, `${folder}: the still weighs ${still.length} bytes`);
    stills.add(still.toString('base64'));
    assert.ok(subject.length > 3 && !/^Exercises? XP/.test(subject), folder);
    assert.ok(alt.length >= 50 && alt.length <= 140 && /[.!]$/.test(alt), `${folder}: ${alt}`);
    assert.ok(clip || source, folder + ': nothing moves in this preview');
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

// Compare encoded image content, not container metadata. A renamed copy or a
// duplicate screenshot with different EXIF/XMP data is still the same picture.
function stillContent(bytes, name) {
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, name + ': RIFF container size');
  let image;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const kind = bytes.toString('ascii', offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const start = offset + 8;
    const end = start + size;
    assert.ok(end <= bytes.length, name + ': truncated WebP chunk');
    assert.ok(kind !== 'ANIM' && kind !== 'ANMF', name + ': expected a still screenshot');
    if (kind === 'VP8 ' || kind === 'VP8L') {
      assert.equal(image, undefined, name + ': multiple still image chunks');
      const payload = bytes.subarray(start, end);
      let width, height;
      if (kind === 'VP8 ') {
        assert.ok(payload.length >= 10, name);
        assert.equal(payload.subarray(3, 6).toString('hex'), '9d012a', name + ': VP8 keyframe');
        width = payload.readUInt16LE(6) & 0x3fff;
        height = payload.readUInt16LE(8) & 0x3fff;
      } else {
        assert.ok(payload.length >= 5, name);
        assert.equal(payload[0], 0x2f, name + ': VP8L signature');
        const dimensions = payload.readUInt32LE(1);
        width = (dimensions & 0x3fff) + 1;
        height = ((dimensions >>> 14) & 0x3fff) + 1;
      }
      image = { width, height, hash: createHash('sha256').update(payload).digest('hex') };
    }
    offset = end + (size % 2);
  }
  assert.equal(offset, bytes.length, name + ': incorrect padding');
  assert.ok(image, name + ': no still image found');
  return image;
}

test('every exercise marked with source code has two unique, lightweight windows of it', () => {
  const fingerprints = new Set();
  for (const folder of demos) {
    const id = art[folder].id;
    fingerprints.add(stillContent(webp(id + '.webp'), folder).hash);
  }
  assert.equal(fingerprints.size, demos.length);
  let sourceShots = 0;
  for (const folder of demos) {
    const { id, source } = art[folder];
    if (!source) continue;
    for (const suffix of ['code1', 'code2']) {
      const name = id + '.' + suffix + '.webp';
      const bytes = webp(name);
      assert.ok(bytes.length < 60_000, name + ': source screenshot exceeds 60 kB');
      const { width, height, hash } = stillContent(bytes, name);
      assert.equal(width, 720, name);
      assert.equal(height, 450, name);
      assert.ok(!fingerprints.has(hash), name + ': duplicate exercise or source picture');
      fingerprints.add(hash);
      sourceShots++;
    }
  }
  assert.equal(sourceShots, 2 * demos.filter(folder => art[folder].source).length);
  assert.ok(sourceShots >= 2 * 133);
});

test('there are no leftover pictures from renamed or removed exercises', () => {
  const ids = Object.values(art);
  const icons = ids.map(({ id }) => id + '.svg');
  const previews = ids.flatMap(({ id, clip, source }) => [id + '.webp',
    ...(clip ? [id + '.clip.webp'] : []),
    ...(source ? [id + '.code1.webp', id + '.code2.webp'] : [])]);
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
  return { milliseconds, frames };
}

test('recordings and first cuts remain accessible without shrinking a timeline', () => {
  const first = Object.values(art).filter(entry => entry.firstCut);
  const oldFiles = first.map(entry => entry.id + '.clip.webp');
  assert.ok(first.length >= 144);
  assert.ok(Object.values(art).filter(entry => entry.clip).length >= 273);
  assert.ok(Object.values(art).filter(entry => entry.clip && entry.source).length >= 129);
  assert.deepEqual(readdirSync(new URL('first-cuts/', root)).sort(), oldFiles.sort());
  const page = readFileSync(new URL('../../index.html', root), 'utf8');
  for (const file of oldFiles) {
    const old = readFileSync(new URL('first-cuts/' + file, root));
    const previous = checkTimeline(old, file);
    const current = checkTimeline(webp(file), file);
    assert.ok(current.milliseconds >= previous.milliseconds + 1500, file + ': more time to read');
    assert.ok(old.length < 200_000);
    assert.ok(page.includes('data-first-cut="assets/course/first-cuts/' + file + '"'));
  }
});
