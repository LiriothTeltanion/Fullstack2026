import test from "node:test";
import assert from "node:assert/strict";
import { demos } from "./index.mjs";

test("run only the three approved lessons and the supported CLI commands", async () => {
  assert.deepEqual(Object.keys(demos), ["text", "console", "calendar"]);
  for (const entry of Object.values(demos)) {
    for (const bad of [false, 3, null, [], "", "   ", "x\nq", "y".repeat(121)]) {
      await assert.rejects(entry.run(bad), TypeError);
    }
  }
  for (const bad of ["read other.txt", "fetch 3", "weather Rome", "help", "run anything"]) {
    await assert.rejects(demos.console.run(bad), TypeError);
  }
});

test("the original Unicode pattern, digit and title helpers all run", async () => {
  const a = await demos.text.run(demos.text.sample);
  assert.equal(a.digits, "42");
  assert.equal(a.twoNames, false);
  assert.equal(Date.parse(a.dates.inFiveDays) - Date.parse(a.dates.today), 5 * 86400000);
  assert.deepEqual(a.postTitles, ["Soundcheck", "Studio notes"]);
  assert.deepEqual(a.requests, [{ path: "/posts", status: 200 }]);
  const b = await demos.text.run("כוכב כחול");
  assert.equal(b.twoNames, true);
  assert.equal(b.digits, "");
});

test("Commander greets the listener and reads only the original sample", async () => {
  const greeting = await demos.console.run(demos.console.sample);
  assert.equal(greeting.output, "Welcome to soundcheck, Blue Trio!");
  const text = await demos.console.run("read sample");
  assert.match(text.output, /^Node reads files/);
  assert.doesNotMatch(text.output, /file:\/\/|[a-z]:\\/i);
});

test("Axios exercises get the two fixed local responses without a web service", async () => {
  const post = await demos.console.run("fetch 2");
  assert.match(post.output, /Studio notes/);
  assert.deepEqual(post.requests, [{ path: "/posts/2", status: 200 }]);
  for (const [city, temperature] of [
    ["Haifa", 21],
    ["Tel Aviv", 24],
  ]) {
    const weather = await demos.console.run("weather " + city);
    assert.ok(weather.output.includes(city + ", Israel"));
    assert.ok(weather.output.includes(temperature + " °C"));
    assert.deepEqual(
      weather.requests.map(x => x.path),
      ["/search", "/forecast"]
    );
    assert.match(weather.dataSource, /Offline samples/);
  }
});

test("a holiday that starts in the evening changes status at the exact instant", async () => {
  const before = await demos.calendar.run(demos.calendar.sample);
  assert.equal(before.nextPublicHolidayInIsrael.remainingMs, 1000);
  assert.match(before.nextPublicHolidayInIsrael.name, /Passover/);
  const during = await demos.calendar.run("2000-04-12 @ 2026-04-01T15:00:00Z");
  assert.equal(during.nextPublicHolidayInIsrael.underway, true);
  assert.equal(during.nextPublicHolidayInIsrael.remainingMs, 0);
  const leap = await demos.calendar.run("2024-02-29 @ 2024-03-01T00:01:59Z");
  assert.equal(leap.minutesSinceExampleDate, 1441);
});

test("impossible dates and future starting dates fail cleanly", async () => {
  await assert.rejects(demos.calendar.run("2023-02-29"), RangeError);
  await assert.rejects(demos.calendar.run("2024-04-01 @ 2024-03-01T00:00:00Z"), RangeError);
  await assert.rejects(demos.calendar.run("2020-01-01 @ 2023-02-29T00:00:00Z"), RangeError);
});
