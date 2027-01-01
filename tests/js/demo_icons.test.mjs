import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const manifest = JSON.parse(readFileSync(new URL('../../assets/course/demos.json', import.meta.url), 'utf8'));
const window = {};
vm.runInNewContext(readFileSync(new URL('../../assets/course/demo-icons.js', import.meta.url), 'utf8'), { window });

test('every current and future course entry has its own safe, descriptive SVG', () => {
  const icons = Object.keys(manifest).map(folder => {
    const svg = window.demoIcon(folder);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, folder);
    assert.match(svg, /width="44" height="44"/, folder);
    assert.match(svg, /<title>[^<]+<\/title>/, folder);
    assert.doesNotMatch(svg, /undefined|\[object Object\]|<script|\bonload=/, folder);
    return svg;
  });
  assert.equal(new Set(icons).size, icons.length);
});

test('subjects are specific, not just XP labels, and malformed paths return nothing', () => {
  const samples = {
    'Week1Python/Day3Dictionaries/Exercises/ExercisesXP': /Dictionary and cinema bill/,
    'Week9Redux/Day5ReduxMiniProject/Exercises/ExercisesXP': /Shekel expense tracker/,
    'Week14MoreTopicsAndInterviews/Day8InterviewAssignments/Exercises/FSSalesDashboard': /Sales dashboard/,
  };
  for (const [folder, topic] of Object.entries(samples)) assert.match(window.demoIcon(folder), topic);
  for (const invalid of ['__proto__', 'constructor', '<script>', '', null, {}]) assert.equal(window.demoIcon(invalid), '');
});
