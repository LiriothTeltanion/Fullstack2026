import test from "node:test";
import assert from "node:assert/strict";
import { demos } from "./index.mjs";

const statuses = output => output.requests.map(item => item.status);

async function execute(key, input = demos[key].sample) {
  const output = await demos[key].run(input);
  const serialized = JSON.stringify(output);
  assert.deepEqual(JSON.parse(serialized), output);
  assert.ok(serialized.length < 3600);
  assert.match(output.exercise, /^Week(7|14)/);
  assert.match(output.engine, key === "sales" ? /SQLite/ : /PostgreSQL/);
  assert.ok(output.explanation.length > 30);
  // No cookies, fixtures from a local profile or credential material belong in the response.
  assert.doesNotMatch(
    serialized,
    /sales_session|set-cookie|@example\.test|\$2[aby]\$|[a-f0-9]{48}|[a-z]:\\|file:\/\//i
  );
  return output;
}

test("all five controls reject invalid input before starting a worker", async () => {
  assert.deepEqual(Object.keys(demos), ["posts", "knex", "authors", "register", "sales"]);
  for (const demo of Object.values(demos)) {
    for (const bad of [null, 4, {}, [], true, "", "   ", "a\nb", "x".repeat(81)]) {
      await assert.rejects(demo.run(bad), TypeError);
    }
  }
  for (const bad of ["0", "8", "1.5", "02", "two"])
    await assert.rejects(demos.knex.run(bad), RangeError);
  for (const bad of ["x", "has space", "2starts", "@not-an-id"])
    await assert.rejects(demos.register.run(bad), TypeError);
});

test("both original routers return a real CRUD transcript", async () => {
  const title = "Editor's notes · עברית";
  const output = await execute("posts", title);
  assert.equal(output.result.title, title);
  assert.equal(output.result.id, 3);
  assert.notEqual(output.result.before, output.result.after);
  assert.equal(output.result.books.length, 2);
  assert.match(output.query, /\$1/);
  assert.ok(!output.query.includes(title));
  assert.deepEqual(statuses(output), [201, 200, 200, 200, 200, 404, 200]);
});

test("stock and customer totals change only for committed orders", async () => {
  const output = await execute("knex");
  assert.match(output.query, /\$1/);
  assert.deepEqual(
    [output.result.stockBefore, output.result.stockAfter, output.result.stockAfterRejectedOrder],
    [7, 5, 5]
  );
  assert.equal(Number(output.result.customerTotalBefore), 77.7);
  assert.equal(Number(output.result.customerTotalAfter), 257.5);
  assert.equal(output.result.rollbackVerified, true);
  assert.equal(output.result.joinedOrder.quantity, 2);
  assert.deepEqual(output.result.matchingCo, ["Coffee beans"]);
});

test("the author join includes zero books and the foreign key is enforced", async () => {
  const output = await execute("authors");
  assert.match(output.query, /left join/i);
  assert.equal(output.result.before, 0);
  assert.equal(output.result.after, 1);
  assert.equal(output.result.books[0].title, demos.authors.sample);
  assert.deepEqual(statuses(output), [200, 201, 200, 200, 404]);
});

test("registration commits once, rejects duplicates and exposes only public data", async () => {
  const output = await execute("register");
  assert.equal(output.result.linkedRows, 1);
  assert.equal(output.result.handle, demos.register.sample);
  assert.match(output.query, /\$1/);
  assert.deepEqual(statuses(output), [201, 409, 200, 200]);
});

test("the in-memory dashboard checks authentication, aggregation and related rows", async () => {
  const name = "Painter's Studio";
  const output = await execute("sales", name);
  assert.ok(!output.query.includes(name));
  assert.match(output.query, /\?/);
  assert.equal(output.result.company, name);
  assert.equal(output.result.apiTotal, 3);
  assert.equal(output.result.sqlTotal, output.result.apiTotal);
  assert.deepEqual(
    output.result.days.map(day => day.count),
    [2, 1]
  );
  assert.deepEqual(statuses(output), [401, 201, 201, 201, 201, 201, 200, 409, 204, 401]);
});

test("concurrent calls to the same exercise use isolated databases", async () => {
  const [a, b] = await Promise.all([execute("knex", "7"), execute("knex", "1")]);
  assert.equal(a.result.stockAfter, 0);
  assert.equal(b.result.stockAfter, 6);
  assert.equal(a.result.stockBefore, b.result.stockBefore);
});
