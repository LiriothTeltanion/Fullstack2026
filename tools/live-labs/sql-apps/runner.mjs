import { parentPort, workerData } from "node:worker_threads";
import { registerHooks } from "node:module";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import express from "express4";
import { attach } from "./connection.mjs";
import { withHttp } from "./http.mjs";

const { root, key, value } = workerData;
const week = "Week7NodejsAndReact/Day2SQLQueryBuilder/";
const exercise = week + "Exercises/ExercisesXP";
const paths = {
  posts: exercise,
  knex: exercise + "Gold",
  authors: exercise + "Ninja",
  register: week + "DailyChallenge/RegistrationAndLogin",
  sales: "Week14MoreTopicsAndInterviews/Day8InterviewAssignments/Exercises/FSSalesDashboard",
};
const base = pathToFileURL(join(root, paths[key]) + "/");
const source = file => import(new URL(file, base).href);
const manifest = join(root, "assets/course/lab/manifest.json");
let phase = "checking the course manifest";

// Resolve only imports made by the selected lesson. All original files are read
// directly from the repository. Neither server.js nor a .env loader is imported.
function lessonImports() {
  const imports = new Map([
    ["express", import.meta.resolve(key === "sales" ? "express" : "express4")],
    ["express-rate-limit", new URL("./limiter.mjs", import.meta.url).href],
    ["bcryptjs", import.meta.resolve("bcryptjs")],
  ]);
  const injected = new URL("./connection.mjs", import.meta.url).href;
  const dbPath = new URL(key === "register" ? "config/db.js" : "db/db.js", base).href;
  return registerHooks({
    resolve(specifier, context, next) {
      if (!context.parentURL?.startsWith(base.href)) return next(specifier, context);
      if (imports.has(specifier)) return { shortCircuit: true, url: imports.get(specifier) };
      if (specifier.startsWith(".")) {
        const url = new URL(specifier, context.parentURL).href;
        if (url === dbPath) return { shortCircuit: true, url: injected };
        if (!url.startsWith(base.href)) throw Error("Unexpected module path.");
      } else if (!specifier.startsWith("node:")) {
        throw Error("Unexpected lesson dependency.");
      }
      return next(specifier, context);
    },
  });
}

function sql(statements, fragment) {
  const query = statements.find(s => s.toLowerCase().includes(fragment));
  assert.ok(query);
  return query;
}

async function posts({ statements }) {
  const app = express();
  app.use(express.json({ limit: "4kb" }));
  app.use("/posts", (await source("routes/posts.js")).default);
  app.use("/api/books", (await source("routes/books.js")).default);
  return withHttp(app, async request => {
    const body = { title: value, content: "This post lives in the current practice database." };
    const created = await request("POST", "/posts", 201, body);
    const path = "/posts/" + created.id;
    const saved = await request("GET", path, 200);
    assert.equal(saved.title, value);
    const updated = await request("PUT", path, 200, { ...body, content: "Reviewed and updated." });
    const after = await request("GET", path, 200);
    assert.equal(after.content, updated.content);
    await request("DELETE", path, 200);
    const missing = await request("GET", path, 404);
    const books = await request("GET", "/api/books", 200);
    return {
      explanation:
        "The original router validates the post and the model binds its title and content. Reading the same ID after deletion returns 404. The companion books route reads the original seed.",
      query: sql(statements, 'insert into "posts"'),
      result: {
        id: saved.id,
        title: saved.title,
        before: saved.content,
        after: after.content,
        afterDelete: missing.error,
        books: books.map(b => b.title),
      },
    };
  });
}

async function knexStore({ db, statements }) {
  const store = await source("queries.js");
  const quantity = Number(value);
  const inventory = () => db("products").where({ id: 5 }).first("name", "stock");
  const before = await inventory();
  const cheap = await store.cheapProducts();
  const selected = await store.productsIn(["tech", "home"]);
  const search = await store.searchProducts("co");
  const previous = await store.spendingPerCustomer();
  const order = await store.placeOrder(2, 5, quantity);
  const after = await inventory();
  assert.equal(after.stock, before.stock - quantity);
  const details = await store.orderDetails();
  const totals = await store.spendingPerCustomer();
  const total = rows => rows.find(row => row.id === 2).total;
  await assert.rejects(store.placeOrder(2, 5, after.stock + 1), /Not enough stock/);
  const afterRejection = await inventory();
  assert.deepEqual(after, afterRejection);
  assert.deepEqual(await store.orderDetails(), details);
  // Force an actual database constraint failure after the stock reservation.
  // The transaction must roll back the stock change as well as the failed order.
  const cable = () => db("products").where({ id: 2 }).first("stock");
  const cableBefore = await cable();
  await assert.rejects(store.placeOrder(999999, 2, 1), { code: "23503" });
  assert.deepEqual(await cable(), cableBefore);
  return {
    explanation:
      "Six original Knex helpers run against the seeded shop. A conditional update reserves stock. An oversized order fails, and a separate foreign key failure rolls back a reservation.",
    query: sql(statements, 'update "products"'),
    result: {
      product: before.name,
      quantity,
      orderId: order.id,
      stockBefore: before.stock,
      stockAfter: after.stock,
      stockAfterRejectedOrder: afterRejection.stock,
      rollbackVerified: true,
      customerTotalBefore: total(previous),
      customerTotalAfter: total(totals),
      joinedOrder: details.find(row => row.id === order.id),
      under60: cheap.map(p => p.name),
      techAndHome: selected.map(p => p.name),
      matchingCo: search.map(p => p.name),
    },
  };
}

async function authors({ db, statements }) {
  const first = await source("migrations/20261125090000_create_authors.js");
  const second = await source("migrations/20261125090100_create_books.js");
  await first.up(db);
  await second.up(db);
  await (await source("seeds/01_authors_and_books.js")).seed(db);
  const [writer] = await db("authors")
    .insert({ name: "Fictional Workshop Author" })
    .returning("id");
  const { createApp } = await source("app.js");
  return withHttp(createApp(db, { error() {} }), async request => {
    const count = async () =>
      Number((await request("GET", "/authors", 200)).find(a => a.id === writer.id).books);
    const before = await count();
    await request("POST", "/books", 201, { author_id: writer.id, title: value, year: 2026 });
    const after = await count();
    const catalog = await request("GET", "/authors/" + writer.id + "/books", 200);
    const invalid = await request("POST", "/books", 404, {
      author_id: 999999,
      title: "Missing author",
      year: 2026,
    });
    assert.equal(before, 0);
    assert.equal(after, 1);
    assert.equal(catalog.books[0].title, value);
    return {
      explanation:
        "Both original migrations and the seed run first. The left join includes the new fictional author even before the first book. The foreign key blocks a book for an unknown author.",
      query: sql(statements, 'from "authors" as "a" left join'),
      result: { before, after, ...catalog, invalidAuthor: invalid.error },
    };
  });
}

async function register({ db, statements }) {
  const app = express();
  app.use(express.json({ limit: "4kb" }));
  app.use("/", (await source("routes/userRouter.js")).default);
  return withHttp(app, async request => {
    const credentials = { username: value, password: randomBytes(24).toString("hex") };
    const account = { ...credentials, email: value + "@example.test" };
    const created = await request("POST", "/register", 201, account);
    await request("POST", "/register", 409, account);
    await request("POST", "/login", 200, credentials);
    const user = await request("GET", "/users/" + created.user.id, 200);
    assert.equal(user.username, value);
    assert.ok(!("password" in user));
    const counts = await db("users as u")
      .join("hashpwd as h", "u.username", "h.username")
      .where("u.username", value)
      .count({ linked: "u.id" })
      .first();
    assert.equal(Number(counts.linked), 1);
    return {
      explanation:
        "The controller hashes a generated practice secret with bcrypt. The model commits two related rows together. A duplicate is rejected, then sign-in succeeds. Only the public handle is returned here.",
      query: sql(statements, 'from "users" as "u" inner join'),
      result: {
        id: user.id,
        handle: user.username,
        linkedRows: Number(counts.linked),
        duplicateRejected: true,
        loginSucceeded: true,
        secretReturned: false,
      },
    };
  });
}

async function sales() {
  const { createDashboard } = await source("app.js");
  const { app, db } = createDashboard(":memory:");
  try {
    return await withHttp(app, async request => {
      await request("GET", "/api/companies", 401);
      await request("POST", "/api/auth/register", 201, {
        username: "practice_owner",
        password: randomBytes(24).toString("hex"),
      });
      const company = await request("POST", "/api/companies", 201, { name: value });
      for (const date of ["2026-06-02", "2026-06-02", "2026-06-10"]) {
        await request("POST", "/api/meetings", 201, {
          company_id: company.id,
          date,
          location: "Studio",
          summary: "Practice visit",
        });
      }
      const stats = await request("GET", "/api/statistics?month=2026-06", 200);
      const query =
        "SELECT c.name, count(m.id) AS meetings FROM companies c JOIN meetings m ON c.id = m.company_id WHERE c.name = ? GROUP BY c.id, c.name";
      const check = db.prepare(query).get(value);
      assert.equal(check.meetings, stats.total);
      assert.equal(stats.total, 3);
      await request("DELETE", "/api/companies/" + company.id, 409);
      await request("POST", "/api/auth/logout", 204, {});
      await request("GET", "/api/companies", 401);
      return {
        explanation:
          "The original dashboard signs in a temporary owner and records three meetings. A separate parameterized SQL query checks the API total. Linked meetings prevent accidental deletion. Logging out ends access.",
        query,
        result: {
          company: check.name,
          month: stats.month,
          sqlTotal: check.meetings,
          apiTotal: stats.total,
          days: stats.days,
          deletionBlocked: true,
          sessionEnded: true,
        },
      };
    });
  } finally {
    db.close();
  }
}

async function start() {
  const entry = JSON.parse(await readFile(manifest, "utf8"))[paths[key]];
  if (entry?.key !== key) throw Error("Lesson does not match manifest.");
  const hooks = lessonImports();
  try {
    phase = "loading the original lesson";
    const engine = key === "sales" ? "SQLite in memory" : "PostgreSQL (PGlite) and Knex";
    const metadata = { exercise: paths[key], engine };
    if (key === "sales") return { ...metadata, ...(await sales()) };
    const { withPostgres } = await import("./postgres.mjs");
    phase = "initializing PostgreSQL";
    return await withPostgres(async ctx => {
      attach(ctx.db);
      if (key !== "authors")
        await ctx.engine.exec(await readFile(new URL("db/schema.sql", base), "utf8"));
      phase = "running the " + key + " exercise";
      const result = await { posts, knex: knexStore, authors, register }[key](ctx);
      return { ...metadata, ...result };
    });
  } finally {
    hooks.deregister();
  }
}

try {
  const result = await start();
  parentPort.postMessage({
    result: JSON.parse(JSON.stringify(result, (_, v) => (typeof v === "bigint" ? String(v) : v))),
  });
} catch (error) {
  const code = /^[A-Z0-9_]{3,40}$/.test(error?.code) ? " (" + error.code + ")" : "";
  parentPort.postMessage({ error: "The SQL lab failed while " + phase + code + "." });
}
