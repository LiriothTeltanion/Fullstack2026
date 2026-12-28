import { Worker } from "node:worker_threads";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = process.env.COURSE_ROOT
  ? resolve(process.env.COURSE_ROOT)
  : fileURLToPath(new URL("../../../", import.meta.url));
const commands = /^(?:greet .+|weather (?:Haifa|Tel Aviv)|read sample|fetch [12])$/iu;

function validate(key, input) {
  if (typeof input !== "string" || !input.trim() || input.length > 120 || /\p{C}/u.test(input)) {
    throw new TypeError("Use a single line of 1–120 characters.");
  }
  const value = input.trim();
  if (key === "console" && !commands.test(value)) {
    throw new TypeError(
      "Try greet Blue Trio, read sample, fetch 1, fetch 2, weather Haifa or weather Tel Aviv."
    );
  }
  if (
    key === "calendar" &&
    !/^\d{4}-\d{2}-\d{2}(?: @ \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z)?$/.test(value)
  ) {
    throw new TypeError(
      "Enter YYYY-MM-DD or add a reference instant, e.g. 2000-04-12 @ 2026-04-01T14:59:59Z."
    );
  }
  return value;
}

async function execute(key, raw) {
  const value = validate(key, raw);
  const worker = new Worker(new URL("./worker.mjs", import.meta.url), {
    workerData: { root, key, value },
    execArgv: [],
    env: { NODE_ENV: "test", FORCE_COLOR: "0" },
    stdout: true,
    stderr: true,
  });
  let timer;
  try {
    return await new Promise((accept, reject) => {
      timer = setTimeout(() => reject(new Error("The local exercise timed out.")), 20000);
      worker.on("message", message => {
        if (message.error)
          reject(message.invalid ? new RangeError(message.error) : new Error(message.error));
        else accept(message.result);
      });
      worker.once("exit", () => reject(new Error("No course result was returned.")));
      worker.once("error", () => reject(new Error("The isolated exercise could not start.")));
    });
  } finally {
    clearTimeout(timer);
    await worker.terminate();
  }
}

function entry(key, title, summary, input, sample) {
  return { title, summary, input, sample, run: async value => execute(key, value) };
}

export const demos = {
  text: entry(
    "text",
    "Text and numbers",
    "Run the original Unicode name pattern, digit extractor and date functions. Inspect the title list returned by an offline HTTP fixture.",
    "A phrase, number or invented name",
    "Blue Quartet 42"
  ),
  console: entry(
    "console",
    "Command console",
    "Run the real Commander CLI. Try greet Blue Trio, read sample, fetch 1, fetch 2, weather Haifa or weather Tel Aviv. Posts and weather use local fixtures.",
    "Approved practice command",
    "greet Blue Trio"
  ),
  calendar: entry(
    "calendar",
    "Israeli calendar",
    "Calculate elapsed minutes and the next public holiday. Use an example date, optionally followed by @ and a UTC instant to replay a boundary.",
    "Example date or date @ reference in UTC",
    "2000-04-12 @ 2026-04-01T14:59:59Z"
  ),
};
