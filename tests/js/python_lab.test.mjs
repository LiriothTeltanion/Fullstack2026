import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { setImmediate } from "node:timers/promises";

// The browser reveals the controls as soon as the manifest arrives. Reading
// the optional code preview must not hold up a first run or its Stop button.
test("the Python lab accepts its first click while the source is still loading", async t => {
  const manifest = JSON.parse(
    await readFile(new URL("../../python-demo/manifest.json", import.meta.url))
  );
  const nodes = new Map();
  const element = id => {
    if (!nodes.has(id))
      nodes.set(id, {
        value: "",
        addEventListener() {},
        append() {},
        replaceChildren() {},
        parentElement: {},
      });
    return nodes.get(id);
  };
  const body = { dataset: {} };
  const first = "Week1Python/RemoteLearningPython/Exercises/Fibonacci";
  const location = new URL("https://example.test/python-demo/");
  location.searchParams.set("exercise", first);
  let finish, started;
  const source = new Promise(resolve => {
    finish = resolve;
  });
  const mocks = {
    document: { getElementById: element, body },
    location,
    window: { addEventListener() {} },
    matchMedia: () => ({ matches: false }),
    history: { replaceState() {} },
    Option: class {},
    fetch: async file =>
      file === "manifest.json" ? { ok: true, json: async () => manifest } : source,
    Worker: class {
      postMessage(input) {
        started = input;
      }
      terminate() {}
    },
  };
  for (const [key, value] of Object.entries(mocks)) {
    const prior = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { value, configurable: true });
    t.after(() => {
      if (prior) Object.defineProperty(globalThis, key, prior);
      else delete globalThis[key];
    });
  }
  try {
    await import("../../python-demo/lab.mjs");
    await setImmediate();
    assert.equal(body.dataset.state, "ready");
    assert.equal(element("run").disabled, false);
    assert.equal(typeof element("run").onclick, "function");
    element("answers").value = "7";
    element("run").onclick();
    assert.equal(started.path, first);
    assert.equal(started.input, "7");
    assert.equal(body.dataset.state, "busy");
    finish({ ok: true, json: async () => ({ "fibonacci.py": "print(8)" }) });
    await setImmediate();
    assert.equal(body.dataset.state, "busy");
    assert.equal(element("source").textContent, "print(8)");
    element("stop").onclick();
    assert.equal(body.dataset.state, "ready");
  } finally {
    finish({ ok: false });
    if (body.dataset.state === "busy") element("stop").onclick();
  }
});
