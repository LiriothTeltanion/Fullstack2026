import { parentPort, workerData } from "node:worker_threads";
import { registerHooks } from "node:module";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { stripVTControlCharacters } from "node:util";
import { localResponses } from "./fixtures.mjs";

const { key, value, root } = workerData;
const loadJSON = async file => JSON.parse(await readFile(file, "utf8"));
const normalize = text => text.replace(/\r\n/g, "\n");

async function runCalendar(lesson) {
  const [date, instant] = value.split(" @ ");
  const now = instant ? new Date(instant) : new Date();
  if (
    instant &&
    (!Number.isFinite(now.getTime()) || now.toISOString().replace(".000Z", "Z") !== instant)
  ) {
    throw new RangeError("Use an existing UTC instant.");
  }
  const minutes = lesson.minutesLived(date, now);
  const next = lesson.nextHoliday(now);
  const local = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeStyle: "medium",
    timeZone: "Asia/Jerusalem",
  });
  return {
    referenceUTC: now.toISOString(),
    referenceJerusalem: local.format(now),
    minutesSinceExampleDate: minutes,
    hoursUntilNewYearUTC: Math.ceil(lesson.timeUntilNewYear(now) / 3600000),
    nextPublicHolidayInIsrael: {
      name: next.name,
      underway: next.underway,
      startUTC: next.start.toISOString(),
      startJerusalem: local.format(next.start),
      remainingMs: next.remainingMs,
    },
    explanation:
      "The start date is midnight UTC. The holiday library uses the local calendar in Asia/Jerusalem, including evening starts. The New Year countdown uses UTC.",
  };
}

async function runCommand(load, base, sources) {
  const split = value.indexOf(" ");
  const cmd = value.slice(0, split).toLowerCase();
  const arg = value.slice(split + 1).trim();
  const path = fileURLToPath(new URL("sample.txt", base));
  const args = cmd === "read" ? [path] : cmd === "greet" ? ["--", arg] : [arg];
  // The worker owns argv and stdout. No shell is involved. The only readable
  // file is the checked-in lesson fixture, never a path taken from the user.
  process.argv = [process.execPath, "commands.js", cmd, ...args];
  let stdout = "";
  const write = process.stdout.write;
  process.stdout.write = chunk => {
    stdout += String(chunk);
    return true;
  };
  try {
    await load("commands.js");
    if (process.exitCode || !stdout.trim()) throw Error("No command output.");
    if (cmd === "read" && normalize(stdout) !== sources.get(new URL("sample.txt", base).href)) {
      throw Error("Unexpected file contents.");
    }
    let output = stripVTControlCharacters(stdout.trimEnd());
    if (cmd === "weather") {
      output = output.replace(
        /^Weather data:.*$/m,
        "Offline practice values in the Open-Meteo response format."
      );
    }
    return {
      command: cmd,
      output,
      explanation:
        "Commander parsed the approved arguments and dispatched the original command handler.",
    };
  } finally {
    process.stdout.write = write;
  }
}

async function main() {
  const { folder, files } = (await loadJSON(new URL("./sources.json", import.meta.url)))[key];
  const manifest = await loadJSON(join(root, "assets/course/lab/manifest.json"));
  if (manifest[folder]?.key !== key) throw Error("Manifest mismatch.");
  const base = pathToFileURL(join(root, folder) + "/");
  const sources = new Map();
  for (const [name, digest] of Object.entries(files)) {
    const url = new URL(name, base);
    const source = normalize(await readFile(url, "utf8"));
    if (createHash("sha256").update(source).digest("hex") !== digest)
      throw Error("Source mismatch.");
    sources.set(url.href, source);
  }
  const deps = new Map(
    ["axios", "@faker-js/faker", "chalk", "commander", "date-fns", "date-holidays"].map(id => [
      id,
      import.meta.resolve(id),
    ])
  );
  // Execute exactly the bytes verified above, while resolving third-party
  // libraries from this package's lockfile instead of the student's project.
  const hook = registerHooks({
    resolve(id, ctx, next) {
      if (!sources.has(ctx.parentURL) || id.startsWith("node:")) return next(id, ctx);
      const url = deps.get(id) ?? new URL(id, ctx.parentURL).href;
      if (!deps.has(id) && !sources.has(url)) throw Error("Unexpected import.");
      return { shortCircuit: true, url };
    },
    load(url, ctx, next) {
      if (!sources.has(url)) return next(url, ctx);
      return { shortCircuit: true, format: "module", source: sources.get(url) };
    },
  });
  try {
    const load = name => import(new URL(name, base).href);
    let data;
    if (key === "calendar") data = await runCalendar(await load("calendar.js"));
    else if (key === "text") {
      const lesson = await load("practice.js");
      data = await localResponses(async () => ({
        digits: lesson.digitsIn(value),
        twoNames: lesson.isPracticeFullName(value),
        dates: lesson.datePair(),
        postTitles: await lesson.postTitles(),
        explanation:
          "The exercise keeps ASCII digits and tests a two-word Unicode pattern. It also adds five calendar days to the host date and extracts titles from a local response.",
      }));
    } else {
      const send = () => runCommand(load, base, sources);
      data = /^(weather|fetch) /i.test(value) ? await localResponses(send) : await send();
    }
    return { exercise: folder, modules: Object.keys(files), ...data };
  } finally {
    hook.deregister();
  }
}

try {
  parentPort.postMessage({ result: await main() });
} catch (error) {
  const invalid = key === "calendar" && error instanceof RangeError;
  parentPort.postMessage({
    invalid,
    error: invalid
      ? error.message
      : "Cannot run this exercise. Check the course revision and installed lab dependencies.",
  });
}
