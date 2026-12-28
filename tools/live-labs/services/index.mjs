import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";

// Each example gets fresh module state and its own environment. No parent
// credentials, proxies or database settings are passed to exercise code.
async function runService(key, value) {
  const root = resolve(
    process.env.COURSE_ROOT || fileURLToPath(new URL("../../../", import.meta.url))
  );
  const directory = key === "storage" ? await mkdtemp(join(tmpdir(), "course-s3-")) : null;
  let worker;
  let timer;
  try {
    worker = new Worker(new URL("./service-worker.mjs", import.meta.url), {
      workerData: { root, key, value, directory },
      env: { NODE_ENV: "test" },
      execArgv: [],
    });
    return await new Promise((done, fail) => {
      timer = setTimeout(() => fail(new Error("The local service timed out.")), 15000);
      worker.once("message", message => {
        if (message.error) fail(new Error(message.error));
        else done(message.result);
      });
      worker.once("error", () => fail(new Error("Could not start the local service.")));
      worker.once("exit", () => fail(new Error("The service stopped before returning a result.")));
    });
  } finally {
    clearTimeout(timer);
    await worker?.terminate();
    // Only the newly allocated workspace can ever reach this cleanup.
    if (directory) await rm(directory, { recursive: true, force: true, maxRetries: 3 });
  }
}

function demo(key, title, summary, input, sample, max, pattern) {
  return {
    title,
    summary,
    input,
    sample,
    async run(value) {
      if (
        typeof value !== "string" ||
        value.length > max ||
        !value.trim() ||
        /[\u0000-\u001f\u007f]/u.test(value) ||
        !pattern.test(value.trim())
      ) {
        throw new TypeError(input + ". Try “" + sample + "” (up to " + max + " characters).");
      }
      return runService(key, value.trim());
    },
  };
}

export const demos = {
  territory: demo(
    "territory",
    "Territory · Two players",
    "Two Socket.IO clients take turns on a six-by-six board. A blocked move keeps the turn.",
    "Up to 12 moves (right, down, left, up)",
    "right, left, down, up",
    100,
    /^(?:right|down|left|up)(?:(?: *, *| +)(?:right|down|left|up)){0,11}$/i
  ),
  chat: demo(
    "chat",
    "Chat · Live delivery",
    "Join a temporary room with two clients and compare the two copies of a message.",
    "Message for the room",
    "Can you see this?",
    240,
    /./u
  ),
  rss: demo(
    "rss",
    "RSS · Search a feed",
    "Filter three local stories by title. Watch how many times the feed is fetched.",
    "Word or phrase in a title",
    "ocean",
    80,
    /./u
  ),
  session: demo(
    "session",
    "Session · Sign in and out",
    "Create a temporary account, confirm it locally and check access before and after logout.",
    "Username (3–32 letters, digits, dots, dashes or underscores)",
    "reader_42",
    32,
    /^[a-zA-Z0-9_.-]{3,32}$/
  ),
  storage: demo(
    "storage",
    "Storage · Upload and retrieve",
    "Send a sample PNG to a local S3 endpoint, open the signed link and remove the file.",
    "PNG filename (letters, numbers, spaces, dashes or parentheses)",
    "My Photo (1).png",
    84,
    /^[a-zA-Z0-9][a-zA-Z0-9 ()_-]{0,79}\.png$/i
  ),
};
