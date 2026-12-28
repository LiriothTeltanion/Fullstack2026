import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { devNull } from "node:os";
import { join, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { parentPort, workerData } from "node:worker_threads";
import { closeServers } from "./loopback.mjs";

const { root, key, value, directory } = workerData;

// Use the very same manifest as the browser labs. Only course modules may
// resolve bare packages through this small, separately locked dependency set.
async function locateExercise() {
  const sources = JSON.parse(await readFile(new URL("./sources.json", import.meta.url), "utf8"));
  const manifest = JSON.parse(
    await readFile(join(root, "assets/course/lab/manifest.json"), "utf8")
  );
  const entries = Object.entries(manifest).filter(([, spec]) => spec.key === key);
  if (entries.length !== 1) throw new Error("Missing or ambiguous lesson.");
  if (entries[0][0] !== sources[key].folder) throw new Error("Unreviewed exercise path.");
  const folder = resolve(root, entries[0][0]);
  if (!folder.startsWith(root + sep)) throw new Error("Unexpected exercise path.");
  const base = pathToFileURL(folder + sep);
  const weekSeven = ["territory", "chat", "rss"].includes(key);
  registerHooks({
    // Only execute reviewed source bytes. Compare the exact module buffer
    // Node will use, with line endings normalized for Windows checkouts.
    load(url, context, next) {
      const module = next(url, context);
      if (!url.startsWith(base.href)) return module;
      const name = url.slice(base.href.length);
      const source = Buffer.from(module.source).toString("utf8").replace(/\r\n/g, "\n");
      const actual = createHash("sha256").update(source).digest("hex");
      if (actual !== sources[key].files[name]) {
        const error = new Error("The reviewed file has changed.");
        error.code = "COURSE_CHANGED";
        throw error;
      }
      return module;
    },
    resolve(specifier, context, next) {
      if (!context.parentURL?.startsWith(base.href)) return next(specifier, context);
      // The socket exercises call listen() immediately on import. Substitute
      // only the HTTP host so their original Socket.IO handlers run unchanged.
      if (specifier === "node:http" && (key === "territory" || key === "chat")) {
        return { shortCircuit: true, url: new URL("./loopback.mjs", import.meta.url).href };
      }
      if (specifier.startsWith(".") || specifier.startsWith("node:"))
        return next(specifier, context);
      const name = weekSeven && specifier === "express" ? "express4" : specifier;
      return next(name, { ...context, parentURL: import.meta.url });
    },
  });
  return file => import(new URL(file, base));
}

let stage = "finding the exercise in the course manifest";
try {
  process.env.DOTENV_CONFIG_PATH = devNull;
  const lesson = await locateExercise();
  stage = "loading the service dependencies";
  const moduleName = key === "territory" || key === "chat" ? "sockets" : key;
  const handlers = await import("./" + moduleName + ".mjs");
  const step = label => {
    stage = label;
  };
  stage = "starting the " + key + " exercise";
  const result = await handlers[key]({ lesson, value, directory, step });
  await closeServers();
  parentPort.postMessage({ result });
} catch (error) {
  // Never forward stack traces, URLs signed by the SDK, cookies or local paths.
  const hint =
    error.code === "ERR_MODULE_NOT_FOUND"
      ? " Install service dependencies with npm ci."
      : error.code === "COURSE_CHANGED"
        ? " Review the exercise and update sources.json."
        : "";
  parentPort.postMessage({ error: "Local lab failed while " + stage + "." + hint });
}
