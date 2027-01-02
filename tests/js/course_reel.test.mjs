import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';

const root = new URL('../../', import.meta.url);
const text = name => readFileSync(new URL(name, root), 'utf8');
const size = name => statSync(new URL(name, root)).size;
const chapters = JSON.parse(text('assets/course/reel/chapters.json'));
const art = Object.values(JSON.parse(text('assets/course/art.json')));

test('the film shows different exercises in order, each long enough to follow', () => {
  assert.ok(chapters.length >= 10);
  assert.equal(new Set(chapters.map(({ id }) => id)).size, chapters.length);
  assert.ok(new Set(chapters.map(({ technology }) => technology)).size >= 6);
  assert.equal(chapters[0].start, 0);
  chapters.forEach(({ id, title, start }, index) => {
    assert.ok(art.some(entry => entry.id === id), id);
    if (index) assert.ok(start - chapters[index - 1].start >= 4, title);
  });
});

test('the page names the film files and one button for every exercise in it', () => {
  const page = text('index.html');
  for (const file of ['exercises.webm', 'exercises.mp4', 'poster.webp']) {
    assert.ok(page.includes(`"assets/course/reel/${file}"`), file);
  }
  const starts = [...page.matchAll(/<button type="button" data-start="([\d.]+)"/g)];
  assert.deepEqual(starts.map(match => Number(match[1])), chapters.map(({ start }) => start));
});

test('the film stays light: a few megabytes at most, and its stills under 80 kB', () => {
  assert.ok(size('assets/course/reel/exercises.webm') < 2_500_000);
  assert.ok(size('assets/course/reel/exercises.mp4') < 2_500_000);

  assert.ok(size('assets/course/reel/poster.webp') < 80_000);
});

test('the film supplements, never replaces, the course map, both GIFs and direct exercise links', () => {
  const readme = text('README.md').replace(/<details[\s\S]*?<\/details>/gi, '');
  for (const file of ['readme/hero/root-banner.svg', 'course/demo-reel.gif',
      'readme/screens/showcase-demo.gif']) {
    assert.ok(readme.includes('assets/' + file), file);
    assert.ok(size('assets/' + file) > 0, file);
  }
  const routes = Object.values(JSON.parse(text('assets/course/demos.json')));
  const count = routes.reduce((sum, route) =>
    sum + readme.split('https://kevin-fullstack2026.vercel.app/' + route.href).length - 1, 0);
  assert.ok(count >= 16, 'Keep the individual exercise shortcuts');
  const page = text('index.html');
  assert.ok(page.includes('assets/course/demo-reel.gif'));
  assert.ok(page.includes('id="course-orbit"'));
  assert.ok(page.includes('id="watch-film"'));
  assert.ok(page.includes('preload="none"'));
});
