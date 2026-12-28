/** Real Node exercises for the same lab.html URLs as the hosted course.
 * Nothing binds to the LAN. A read-only static allowlist keeps source,
 * credentials, transient uploads and package internals out of the web root.
 */
import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import express from "express";
import { httpDemos } from "./http.mjs";

const here = dirname(fileURLToPath(import.meta.url));
export const root = resolve(here, "../..");
const manifest = JSON.parse(readFileSync(join(root, "assets/course/lab/manifest.json"), "utf8"));
const folder = Object.fromEntries(Object.entries(manifest).map(([dir, info]) => [info.key, dir]));
const courses = Object.values(manifest);
const assignments = courses.filter(
  x =>
    (x.mode !== "PostgreSQL" || ["posts", "knex", "authors"].includes(x.key)) &&
    !["scope", "talk"].includes(x.key)
);
const owns = (v, key) => Object.hasOwn(v, key);

/** Direct import is also useful in a teaching server with its own landing page. */
export async function attach(app) {
  process.env.COURSE_ROOT = root;
  // A disposable value for the middleware exercise. Never pass project API
  // credentials into a lesson or trust values submitted in the browser.
  process.env.API_KEY = randomUUID();
  // Serving a signed-in-free local catalog should never probe an unrelated
  // static preview server. Only this process supplies the opt-in marker.
  const pages = ["lab.html", "live-labs.html"];
  const page = name =>
    readFileSync(join(root, name), "utf8").replace(
      "<head>",
      '<head><meta name="live-companion" content="connected">'
    );
  for (const name of pages) app.get("/" + name, (_req, res) => res.type("html").send(page(name)));
  const demos = httpDemos(root, folder);
  for (const sub of ["node-lessons", "sql-apps", "services", "node-extra"]) {
    const module = await import(new URL("./" + sub + "/index.mjs", import.meta.url));
    for (const [k, def] of Object.entries(module.demos)) {
      if (
        owns(demos, k) ||
        !assignments.some(item => item.key === k) ||
        typeof def.run !== "function"
      )
        throw Error("Unknown or duplicate runner " + k);
      demos[k] = def;
    }
  }
  if (assignments.length !== 34 || Object.keys(demos).length !== 34)
    throw Error("Manifest and live exercises differ.");
  // The manifest contains presentation data only. Users cannot choose a source
  // path, HTTP target, program or SQL statement for the host to execute.
  app.get("/_lab/catalog", (_req, res) =>
    res.json(
      Object.fromEntries(
        Object.entries(demos).map(([key, { title, summary, input, sample }]) => [
          key,
          { title, summary, input, sample: String(sample ?? "") },
        ])
      )
    )
  );
  let running = false;
  app.post("/_lab/run/:key", express.json({ limit: "8kb" }), async (req, res) => {
    const key = req.params.key;
    if (!owns(demos, key)) return res.sendStatus(404);
    const value = req.body?.value;
    if (typeof value !== "string" || value.length > 2048 || value.includes("\0"))
      return res.status(400).json({ error: "Enter up to 2,048 characters." });
    if (running)
      return res
        .status(409)
        .json({ error: "A lab is running. Wait for its result and try again." });
    running = true;
    try {
      const result = await demos[key].run(value);
      if (owns(result, "error"))
        return res.status(422).json({ error: String(result.error).slice(0, 250) });
      res.json({ key, result });
    } catch (error) {
      const invalid =
        error instanceof SyntaxError || error instanceof TypeError || error instanceof RangeError;
      res
        .status(invalid ? 400 : 422)
        .json({
          error: invalid
            ? "Check your value or JSON format."
            : "Could not run this example. Check the sample input and local setup.",
        });
    } finally {
      running = false;
    }
  });
  return demos;
}
export async function start() {
  if (
    !existsSync(join(root, "lessons.json")) ||
    !existsSync(join(root, "assets/course/lab/runtime/pg/index.js"))
  )
    throw Error("Run npm run labs:setup from the repository root first.");
  const app = express();
  app.disable("x-powered-by");
  let origin;
  app.use((req, res, next) => {
    if (
      !origin ||
      req.headers.host !== new URL(origin).host ||
      (req.headers.origin && req.headers.origin !== origin) ||
      (!["GET", "HEAD"].includes(req.method) &&
        (req.headers.origin !== origin || !req.is("application/json")))
    )
      return res.sendStatus(403);
    res.set({
      "Cross-Origin-Resource-Policy": "same-origin",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
      "Content-Security-Policy":
        "default-src 'self'; connect-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self' blob:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
    });
    next();
  });
  const demos = await attach(app);
  app.get(["/", "/index.html"], (_req, res) => res.redirect("/live-labs.html"));
  for (const f of ["lessons.json"]) app.get("/" + f, (_req, res) => res.sendFile(join(root, f)));
  app.get("/code.html", (req, res) => {
    const dir = req.query.folder;
    if (!owns(manifest, dir)) return res.sendStatus(404);
    const rows = JSON.parse(readFileSync(join(root, "lessons.json"), "utf8")).filter(([name]) =>
      name.startsWith(dir + "/")
    );
    if (!rows.length)
      return res.redirect("https://github.com/LiriothTeltanion/Fullstack2026/tree/main/" + dir);
    res
      .type("text/plain")
      .send(rows.map(([name, text]) => "━━ " + name + " ━━\n\n" + text).join("\n\n"));
  });
  app.use(
    "/assets/course/lab",
    express.static(join(root, "assets/course/lab"), {
      index: false,
      redirect: false,
      dotfiles: "deny",
    })
  );
  app.use((err, _req, res, _next) =>
    res.status(err.status || 500).json({ error: "Please check the request." })
  );
  const server = await new Promise((accept, reject) => {
    const srv = app.listen(0, "127.0.0.1", () => accept(srv));
    srv.once("error", reject);
  });
  origin = "http://127.0.0.1:" + server.address().port;
  return { origin, server, demos };
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const { origin } = await start();
  console.log(origin);
}
