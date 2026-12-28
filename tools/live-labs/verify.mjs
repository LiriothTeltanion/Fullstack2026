import assert from "node:assert/strict";
import { start } from "./server.mjs";

const { origin, server } = await start();
try {
  const call = (path, body, headers = {}) =>
    fetch(origin + path, {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json", ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(90000),
    });
  const list = await (await fetch(origin + "/_lab/catalog")).json();
  assert.equal(Object.keys(list).length, 34);
  assert.equal((await call("/_lab/run/unknown", { value: "" })).status, 404);
  assert.equal(
    (await call("/_lab/run/greet", { value: "hi" }, { Origin: "https://example.org" })).status,
    403
  );
  assert.equal((await call("/_lab/run/greet", { value: [] })).status, 400);
  assert.equal((await fetch(origin + "/package.json")).status, 404);
  for (const [key, meta] of Object.entries(list)) {
    const resp = await call("/_lab/run/" + key, { value: meta.sample });
    const result = await resp.json();
    assert.equal(resp.status, 200, key + " · HTTP " + resp.status + " · " + (result.error || ""));
    assert.equal(result.key, key);
    assert.ok(result.result && Object.keys(result.result).length > 0, key);
    if (result.result.first?.status) {
      assert.ok(
        [200, 201, 202].includes(result.result.first.status),
        key + " · route rejected its sample"
      );
      if (result.result.readback) assert.equal(result.result.readback.status, 200);
    }
    console.log("OK", key);
  }
  const invalid = await call("/_lab/run/middleware", { value: '{"title":"x"}' });
  assert.equal((await invalid.json()).result.first.status, 400);
  console.log("34 live exercises and validation checks passed.");
} finally {
  server.closeAllConnections();
  await new Promise(r => server.close(r));
}
