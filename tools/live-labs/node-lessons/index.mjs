/** Run the Week 6 Node exercises in isolated, short-lived working directories. */
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify, stripVTControlCharacters } from "node:util";

const execute = promisify(execFile);
const root = process.env.COURSE_ROOT
  ? resolve(process.env.COURSE_ROOT)
  : fileURLToPath(new URL("../../../", import.meta.url));
const moduleDir = fileURLToPath(new URL("./", import.meta.url));
const sources = JSON.parse(readFileSync(new URL("./sources.json", import.meta.url), "utf8"));
const digest = data => createHash("sha256").update(data).digest("hex");
const limit = 4096;

// Only the fixed list from the reviewed tree is executable. New source revisions
// need review. CRLF and LF checkouts represent the same lesson.
async function prepare(id, folder) {
  const { folder: sourceDir, files } = sources[id];
  for (const [filename, hash] of Object.entries(files)) {
    const contents = (await readFile(join(root, sourceDir, filename), "utf8")).replace(
      /\r\n/g,
      "\n"
    );
    if (digest(contents) !== hash) throw new Error("Source integrity mismatch.");
    const target = join(folder, filename);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, contents, { flag: "wx" });
  }
  if (!Object.hasOwn(files, "package.json")) {
    await writeFile(join(folder, "package.json"), '{"type":"commonjs"}\n', { flag: "wx" });
  }
}

async function node(folder, args, input = "") {
  // No shell, inherited NODE_OPTIONS, credentials, caller paths or ambient flags.
  const child = execute(process.execPath, args, {
    cwd: folder,
    env: { FORCE_COLOR: "1", NODE_PATH: join(moduleDir, "node_modules") },
    shell: false,
    windowsHide: true,
    encoding: "utf8",
    timeout: 8000,
    maxBuffer: 128 * 1024,
  });
  child.child.stdin.on("error", () => {
    // An early exit is reported by execFile. Never pass a child stack to the browser.
  });
  child.child.stdin.end(input);
  return (await child).stdout;
}

async function runExercise(id, value, folder) {
  await prepare(id, folder);
  if (id === "read" || id === "combine") {
    // These entry points always read the same relative file, resolved by read-file.js.
    await mkdir(join(folder, "files"));
    await writeFile(join(folder, "files", "file-data.txt"), value, { flag: "wx" });
    const main = id === "read" ? "task-3/app.js" : "challenge.js";
    const output = await node(folder, [main]);
    const terminal = stripVTControlCharacters(output).trimEnd();
    return {
      entry: main,
      terminal,
      utf8Bytes: Buffer.byteLength(value),
      contentVerified: terminal.includes("File content:\n" + value + "\n"),
      styled: output !== stripVTControlCharacters(output),
    };
  }
  if (id === "copy") {
    const src = join(folder, "source.txt");
    const dst = join(folder, "destination.txt");
    await writeFile(src, value, { flag: "wx" });
    await node(folder, ["copy-file.js"]);
    const listing = await node(folder, ["read-directory.js"]);
    const [original, copy] = await Promise.all([readFile(src), readFile(dst)]);
    return {
      copied: copy.toString("utf8"),
      bytes: copy.length,
      identical: original.equals(copy),
      sourceSHA256: digest(original),
      destinationSHA256: digest(copy),
      directory: listing
        .split(/\r?\n/)
        .filter(line => line.startsWith("- "))
        .map(line => line.slice(2)),
    };
  }
  // The adapter receives only a fixed exercise identifier as an argument.
  // The learner's data travels on stdin, including text beginning with a dash.
  const result = await node(folder, [join(moduleDir, "worker.mjs"), id], JSON.stringify(value));
  return JSON.parse(result);
}

function lesson(id, title, summary, input, sample) {
  return {
    title,
    summary,
    input,
    sample,
    async run(value) {
      if (typeof value !== "string" || !value.isWellFormed() || Buffer.byteLength(value) > limit) {
        return { error: "Enter valid UTF-8 text of at most 4096 bytes." };
      }
      if (/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]/.test(value)) {
        return { error: "Use plain text without terminal control characters." };
      }
      const base = resolve(tmpdir());
      let folder;
      try {
        folder = await mkdtemp(join(base, "course-lesson-"));
        return await runExercise(id, value, folder);
      } catch {
        throw new Error(
          "Lesson unavailable. Check the reviewed course files and installed packages."
        );
      } finally {
        if (folder && dirname(folder) === base && basename(folder).startsWith("course-lesson-")) {
          await rm(folder, { recursive: true, force: true, maxRetries: 3 }).catch(() => {
            throw new Error("Temporary lesson cleanup failed.");
          });
        }
      }
    },
  };
}

export const demos = {
  greet: lesson(
    "greet",
    "Hello, modules",
    "Call the original CommonJS greet function. Try a blank name to test its fallback.",
    "Name",
    "River"
  ),
  shop: lesson(
    "shop",
    "Product finder",
    "Search products.js by exact name. The shop module trims spaces and ignores case.",
    "Product name",
    "USB-C Hub"
  ),
  colors: lesson(
    "colors",
    "Terminal colours",
    "Run Task 2 with Chalk enabled, then add a caption in its blue title style. Escape codes are shown as text.",
    "Custom title",
    "Daily exercise"
  ),
  ages: lesson(
    "ages",
    "Average age",
    "Compare the module's sample average with your own list. Its reducer rounds to two decimal places.",
    "Ages, separated by commas (0–130)",
    "19, 27, 31"
  ),
  read: lesson(
    "read",
    "Read a file",
    "Put a message in a temporary files/file-data.txt and run the original reader. Compare characters with UTF-8 bytes.",
    "File contents",
    "Hello from a real file!"
  ),
  files: lesson(
    "files",
    "File manager",
    "Use fileManager.js to read the course fixture, create an output directory and read your message back.",
    "Text for output/Bye World.txt",
    "See you tomorrow!"
  ),
  todos: lesson(
    "todos",
    "Daily tasks",
    "Create an ES module TodoList. Separate tasks with semicolons and prefix completed tasks with +.",
    "Tasks",
    "+Review changes; Write tests; +Water the plants"
  ),
  math: lesson(
    "math",
    "Unique numbers",
    "Use Lodash to remove duplicates and sort. The original math module adds and multiplies each unique integer once.",
    "Integers, separated by commas",
    "6, 2, 3, 2, 3, 3"
  ),
  chalk: lesson(
    "chalk",
    "Chalk studio",
    "Run the npm beginner example and apply three of its styles to your text. Compare the ANSI codes.",
    "Text to style",
    "Make it readable"
  ),
  copy: lesson(
    "copy",
    "Copy and list",
    "Run both file explorer scripts. Check the directory listing and compare the source and destination hashes.",
    "Text for source.txt",
    "Copy this line exactly."
  ),
  combine: lesson(
    "combine",
    "Three modules together",
    "Run challenge.js with its built-in greeting, coloured message and your temporary text file.",
    "Message to read",
    "All three modules finished."
  ),
};
