import express from "express";
import { randomBytes } from "node:crypto";
import { once } from "node:events";

// All paths are fixed by the demo. The random per-run header keeps even local
// browsers out of this ephemeral API and never appears in the returned transcript.
export async function withHttp(app, run) {
  const gate = express();
  gate.disable("x-powered-by");
  const key = randomBytes(24).toString("hex");
  gate.use((req, res, next) => (req.get("x-lab-run") === key ? next() : res.sendStatus(404)));
  gate.use(app);
  gate.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    res.status(500).json({ error: "Exercise request failed" });
  });
  const server = gate.listen(0, "127.0.0.1");
  let cookie = "";
  const requests = [];
  try {
    await once(server, "listening");
    const origin = "http://127.0.0.1:" + server.address().port;
    async function request(method, path, status, payload) {
      const headers = { "x-lab-run": key, origin };
      if (cookie) headers.cookie = cookie;
      if (payload) headers["content-type"] = "application/json";
      const res = await fetch(origin + path, {
        method,
        headers,
        redirect: "error",
        signal: AbortSignal.timeout(5000),
        body: payload ? JSON.stringify(payload) : undefined,
      });
      requests.push({ method, path, status: res.status });
      const setCookie = res.headers.get("set-cookie");
      if (setCookie) cookie = setCookie.split(";", 1)[0];
      const text = await res.text();
      if (res.status !== status) throw new Error("Unexpected response from the local exercise.");
      return text ? JSON.parse(text) : null;
    }
    const result = await run(request);
    return { ...result, requests };
  } finally {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}
