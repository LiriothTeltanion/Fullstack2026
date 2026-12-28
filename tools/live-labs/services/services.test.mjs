import assert from "node:assert/strict";
import test from "node:test";
import { demos } from "./index.mjs";

test("all demos validate input before launching a worker", async () => {
  const invalid = {
    territory: ["jump", "right,", "left ".repeat(13)],
    chat: ["a\nb", "x".repeat(241)],
    rss: ["a\tb", "x".repeat(81)],
    session: ["a", "has spaces", "x".repeat(33)],
    storage: ["../file.png", "file.jpg", "a/b.png", ".png"],
  };
  assert.deepEqual(Object.keys(demos), Object.keys(invalid));
  for (const [key, demo] of Object.entries(demos)) {
    for (const name of ["title", "summary", "sample", "input"]) assert.ok(demo[name]);
    for (const candidate of [null, 42, {}, "  ", ...invalid[key]]) {
      await assert.rejects(demo.run(candidate), TypeError);
    }
  }
});

test("a rejected move keeps the current turn and the two boards stay synchronized", async () => {
  const result = await demos.territory.run("LEFT right, left, down, up");
  assert.deepEqual(
    result.moves.map(m => m.player),
    ["A", "A", "B", "A", "B"]
  );
  assert.equal(result.moves[0].accepted, false);
  assert.equal(result.turnsLeft, 26);
  assert.deepEqual(result.score, { A: 3, B: 3 });
  assert.deepEqual(result.board, ["AA....", ".A....", "......", "......", "....B.", "....BB"]);
});

test("two simultaneous Socket.IO rooms exchange only their own messages", async () => {
  const messages = ["First room", "Second room"];
  const results = await Promise.all(messages.map(text => demos.chat.run(text)));
  assert.deepEqual(
    results.map(result => result.message),
    messages
  );
  for (const data of results) {
    assert.equal(data.matchingDeliveries, 2);
    assert.equal(data.typingIndicator, true);
    assert.deepEqual(data.membersAfterDisconnect, ["Reader"]);
  }
});

test("title matching is case insensitive and both routes share the local feed cache", async () => {
  const found = await demos.rss.run("OCEAN");
  assert.deepEqual(found.matches, ["Ocean currents", "Life in the deep ocean"]);
  assert.deepEqual(found.categories, ["Nature", "Water"]);
  assert.equal(found.feedDownloads, 1);
  assert.deepEqual((await demos.rss.run("mountain")).matches, []);
});

test("the same user can register in two fresh databases and cannot reuse a signed-out session", async () => {
  for (let i = 0; i < 2; i++) {
    const result = await demos.session.run("Reader_42");
    assert.equal(result.username, "reader_42");
    assert.equal(result.confirmed, true);
    assert.equal(result.refreshed, true);
    assert.deepEqual(result.httpStatus, {
      registration: 201,
      confirmation: 200,
      login: 200,
      profile: 200,
      refresh: 200,
      logout: 200,
      profileAfterLogout: 401,
    });
    assert.doesNotMatch(
      JSON.stringify(result),
      /token|password|cookie|secret|@|localhost|127\.0\.0\.1/i
    );
  }
});

test("the AWS SDK uploads, lists and removes the generated image after an identical download", async () => {
  const result = await demos.storage.run("Photo (2).PNG");
  assert.match(result.key, /^uploads\/\d+-photo-2\.png$/);
  assert.equal(result.bytes, 69);
  assert.equal(result.uploaded, 1);
  assert.equal(result.identicalDownload, true);
  assert.equal(result.signedLinkSeconds, 300);
  assert.equal(result.remaining, 0);
  assert.doesNotMatch(JSON.stringify(result), /X-Amz|localhost|127\.0\.0\.1/);
});
