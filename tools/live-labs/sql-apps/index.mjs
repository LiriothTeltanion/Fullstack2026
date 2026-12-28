import { Worker } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

// Each call gets a fresh module cache, rate limiter, database and (for HTTP labs) port.
// Serializing runs keeps the memory footprint of the WASM PostgreSQL runtime bounded.
let queue = Promise.resolve();
const root = process.env.COURSE_ROOT
  ? resolve(process.env.COURSE_ROOT)
  : fileURLToPath(new URL("../../../", import.meta.url));

function validate(key, raw) {
  if (typeof raw !== "string" || !raw.trim() || raw.length > 80 || /\p{C}/u.test(raw)) {
    throw new TypeError("Enter a single line of text, 1 to 80 characters long.");
  }
  const value = raw.trim();
  if (key === "knex" && !/^[1-7]$/.test(value)) {
    throw new RangeError("Choose a whole number between 1 and 7.");
  }
  if (key === "register" && !/^[A-Za-z][A-Za-z0-9_-]{2,29}$/.test(value)) {
    throw new TypeError(
      "Start with a letter and use 3–30 letters, digits, underscores or hyphens."
    );
  }
  return value;
}

async function isolated(key, value) {
  const worker = new Worker(new URL("./runner.mjs", import.meta.url), {
    workerData: { root, key, value },
    env: { NODE_ENV: "test" },
    execArgv: [],
  });
  let timer;
  try {
    return await new Promise((resolveResult, reject) => {
      timer = setTimeout(() => reject(new Error("The local lab timed out.")), 40000);
      worker.once("error", () => reject(new Error("The SQL lab worker did not start.")));
      worker.once("exit", () =>
        reject(new Error("The SQL lab stopped before returning a result."))
      );
      worker.once("message", msg => {
        if (msg.error) reject(new Error(msg.error));
        else resolveResult(msg.result);
      });
    });
  } finally {
    clearTimeout(timer);
    await worker.terminate();
  }
}

function exercise(key, title, summary, input, sample) {
  return {
    title,
    summary,
    input,
    sample,
    async run(raw) {
      const value = validate(key, raw);
      const next = queue.then(() => isolated(key, value));
      queue = next.catch(() => {});
      return next;
    },
  };
}

export const demos = {
  posts: exercise(
    "posts",
    "Publish and edit a post",
    "Trace a title from the Express router into PostgreSQL. Edit the post, read it back and delete it.",
    "Post title",
    "Postcards from the coast"
  ),
  knex: exercise(
    "knex",
    "Reserve inventory with Knex",
    "Buy a desk lamp from the seeded store. Compare stock and totals, then verify what happens when a second order cannot be filled.",
    "Quantity (1–7)",
    "2"
  ),
  authors: exercise(
    "authors",
    "A library with a foreign key",
    "Run both migrations and the seed, give a new fictional author a book, then compare the author counts.",
    "Book title",
    "The Glass Archive"
  ),
  register: exercise(
    "register",
    "Register a practice account",
    "Run the original registration and login handlers with a generated secret. Check the duplicate response and the two related tables.",
    "Fictional handle (3–30 characters)",
    "study_demo"
  ),
  sales: exercise(
    "sales",
    "Track meetings for a company",
    "Use the sales dashboard API to create a company and three appointments. Check monthly statistics and the deletion safeguard.",
    "Fictional company name",
    "Orchid Workshop"
  ),
};
