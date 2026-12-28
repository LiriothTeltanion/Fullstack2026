import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { demos } from "./index.mjs";

const root = process.env.COURSE_ROOT
  ? resolve(process.env.COURSE_ROOT)
  : fileURLToPath(new URL("../../../", import.meta.url));
const sources = JSON.parse(await readFile(new URL("./sources.json", import.meta.url), "utf8"));
const hash = content => createHash("sha256").update(content).digest("hex");

async function fingerprint() {
  const results = {};
  for (const { folder, files } of Object.values(sources)) {
    for (const [name, expected] of Object.entries(files)) {
      const path = join(folder, name);
      const bytes = await readFile(join(root, path));
      assert.equal(hash(bytes.toString("utf8").replace(/\r\n/g, "\n")), expected, path);
      results[path] = hash(bytes);
    }
  }
  return results;
}

test("the 11 lesson keys agree with the repository manifest", async () => {
  const manifest = JSON.parse(
    await readFile(join(root, "assets/course/lab/manifest.json"), "utf8")
  );
  assert.equal(Object.keys(demos).length, 11);
  assert.deepEqual(Object.keys(demos).sort(), Object.keys(sources).sort());
  for (const [key, lesson] of Object.entries(demos)) {
    const entries = Object.entries(manifest).filter(([, entry]) => entry.key === key);
    assert.equal(entries.length, 1, key);
    const [[path, entry]] = entries;
    assert.equal(entry.week, 6);
    assert.equal(path.replace(/\/task-[123]$/, ""), sources[key].folder);
    for (const field of ["title", "summary", "sample", "input"])
      assert.ok(lesson[field].trim(), field);
  }
});

test("samples are serializable, portable and leave the original modules untouched", async () => {
  const before = await fingerprint();
  for (const [key, lesson] of Object.entries(demos)) {
    const result = await lesson.run(lesson.sample);
    assert.ok(!result.error, key);
    const json = JSON.stringify(result);
    assert.deepEqual(JSON.parse(json), result, key);
    assert.doesNotMatch(json, /course-lesson-|[A-Z]:\\\\|\/home\/|\/Users\/|\/tmp\//);
  }
  assert.deepEqual(await fingerprint(), before);
});

test("the CommonJS greeting trims text and uses the original blank-name fallback", async () => {
  assert.deepEqual(await demos.greet.run("  River  "), {
    greeting: "Hello, River! 👋",
    usedDefault: false,
  });
  assert.deepEqual(await demos.greet.run("  "), {
    greeting: "Hello, friend! 👋",
    usedDefault: true,
  });
});

test("the shop performs a whole-name lookup and preserves the catalog", async () => {
  const result = await demos.shop.run("  gaMING moUse ");
  assert.deepEqual(result.product, { name: "Gaming Mouse", price: 49, category: "Peripherals" });
  assert.equal(result.available.length, 5);
  assert.equal((await demos.shop.run("Mouse")).product, null);
});

test("the Task 2 entry point and the additional caption both use real Chalk output", async () => {
  const result = await demos.colors.run("Practice");
  assert.match(result.original, /Running Task 2/);
  assert.ok(result.originalANSI.includes("\\x1b[44m"));
  assert.ok(result.styles.title.includes("\\x1b[1m"));
  assert.ok(result.styles.title.includes("Practice"));
});

test("the original ESM application handles a second input, including zero and rounding", async () => {
  const result = await demos.ages.run("0, 18, 25");
  assert.match(result.baseline, /4 people: 29$/);
  assert.equal(result.average, 14.33);
  assert.equal((await demos.ages.run("7")).average, 7);
  for (const input of ["0,,25", "3.2", "-1", "131", ""])
    assert.ok((await demos.ages.run(input)).error);
});

test("task 3 reads UTF-8 literally, even when it looks like an option or a file path", async () => {
  const text = "--name=report\n../sample.txt\nשלום";
  const result = await demos.read.run(text);
  assert.equal(result.utf8Bytes, Buffer.byteLength(text));
  assert.ok(result.terminal.includes(text));
  assert.ok(result.contentVerified);
  assert.equal(result.styled, false);
});

test("fileManager creates a nested output file and preserves newlines and spaces", async () => {
  const text = "  line one\r\nline two  \n";
  const result = await demos.files.run(text);
  assert.equal(result.original.trim(), "Hello World !!");
  assert.equal(result.saved, text);
  assert.ok(result.verified);
});

test("the ESM TodoList class tracks completed tasks and restarts IDs per run", async () => {
  const result = await demos.todos.run("Check in; + Submit");
  assert.deepEqual(result.tasks, [
    { id: 1, text: "Check in", done: false },
    { id: 2, text: "Submit", done: true },
  ]);
  assert.equal(result.completed, 1);
  assert.equal((await demos.todos.run("Again")).tasks[0].id, 1);
  assert.ok((await demos.todos.run("First; +")).error);
});

test("Lodash deduplicates numeric input and math.js handles sign and zero", async () => {
  assert.deepEqual(await demos.math.run("6,2,3,2,3,3"), {
    unique: [2, 3, 6],
    sum: 11,
    product: 36,
  });
  assert.deepEqual(await demos.math.run("10,0,2,-3"), {
    unique: [-3, 0, 2, 10],
    sum: 9,
    product: 0,
  });
  assert.ok((await demos.math.run("2, a")).error);
  assert.ok((await demos.math.run("9007199254740991,2")).error);
});

test("the npm beginner entry point and three Chalk variants run under Node", async () => {
  const result = await demos.chalk.run("Notes");
  assert.match(result.original, /NPM Beginner/);
  assert.ok(result.styles.underline.includes("\\x1b[4mNotes"));
  assert.ok(result.styles.italic.includes("\\x1b[3mNotes"));
  assert.ok(result.styles.inverse.includes("\\x1b[7mNotes"));
});

test("the copy and directory entry points report identical content and hashes", async () => {
  const text = "Una copia • עותק\n";
  const result = await demos.copy.run(text);
  assert.equal(result.copied, text);
  assert.equal(result.bytes, Buffer.byteLength(text));
  assert.ok(result.identical);
  assert.equal(result.sourceSHA256, hash(text));
  assert.equal(result.destinationSHA256, hash(text));
  assert.deepEqual(result.directory.sort(), [
    "copy-file.js",
    "destination.txt",
    "package.json",
    "read-directory.js",
    "source.txt",
  ]);
});

test("challenge.js runs the three real modules in sequence", async () => {
  const result = await demos.combine.run("Final line");
  assert.match(
    result.terminal,
    /Hello, Developer!.*Running Task 2.*Final line.*Challenge complete/s
  );
  assert.ok(result.contentVerified && result.styled);
});

test("simultaneous runs never share the same files", async () => {
  const a = "my first file",
    b = "a separate file";
  const [x, y] = await Promise.all([demos.copy.run(a), demos.copy.run(b)]);
  assert.equal(x.copied, a);
  assert.equal(y.copied, b);
  assert.notEqual(x.sourceSHA256, y.sourceSHA256);
});

test("the shared boundary rejects oversized or invalid inputs before execution", async () => {
  for (const value of [
    42,
    null,
    [],
    {},
    "\x1b[1m",
    "\x00",
    "\ud800",
    "a".repeat(4097),
    "💡".repeat(1025),
  ]) {
    for (const lesson of Object.values(demos)) assert.ok((await lesson.run(value)).error);
  }
});
