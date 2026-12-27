// Minimal in-process transport for the course routers. No sockets, HTTP listener
// or browser cookies. Each page owns its middleware chain and session.
export function Router() {
  const queue = [],
    bindings = new Map(),
    cookies = new Map();
  const router = {
    queue,
    disable() {
      return router;
    },
    listen() {
      return router;
    },
    param(k, fn) {
      bindings.set(k, fn);
      return router;
    },
    use(...args) {
      const prefix = typeof args[0] === "string" ? args.shift().replace(/\/$/, "") : "";
      for (const h of args.flat()) {
        if (h.queue) queue.push(...h.queue.map(layer => ({ ...layer, path: prefix + layer.path })));
        else queue.push({ path: prefix, fn: h });
      }
      return router;
    },
    async request(method, path, body, headers = {}) {
      const u = new URL(path, "https://practice.invalid/");
      const route = u.pathname.replace(/\/$/, "");
      const req = {
        method,
        body,
        headers,
        ip: "loopback",
        originalUrl: path,
        url: path,
        path: u.pathname,
        cookies: Object.fromEntries(cookies),
        query: Object.fromEntries(u.searchParams),
        get(key) {
          return key.toLowerCase() === "cookie"
            ? [...cookies].map(([n, v]) => n + "=" + v).join("; ")
            : headers[key.toLowerCase()];
        },
      };
      const result = { status: 200, body: null },
        listeners = [];
      let notify = () => {};
      const res = {
        locals: {},
        headersSent: false,
        set() {
          return res;
        },
        header() {
          return res;
        },
        type() {
          return res;
        },
        cookie(key, v) {
          cookies.set(key, v);
          return res;
        },
        clearCookie(key) {
          cookies.delete(key);
          return res;
        },
        status(code) {
          result.status = code;
          return res;
        },
        on(event, listener) {
          if (event === "finish") listeners.push(listener);
          return res;
        },
        get statusCode() {
          return result.status;
        },
        send(data) {
          res.headersSent = true;
          result.body = data ?? null;
          for (const fn of listeners) fn();
          notify();
          return res;
        },
        json(data) {
          return res.send(data);
        },
        end() {
          return res.send(null);
        },
        sendStatus(code) {
          return res.status(code).end();
        },
      };
      let error;
      for (const { path, verb, fn } of queue) {
        if (verb && method !== verb) continue;
        const parts = path.split("/"),
          actual = route.split("/");
        if (
          verb
            ? actual.length !== parts.length
            : path && route !== path && !route.startsWith(path + "/")
        )
          continue;
        if (verb && !parts.every((p, i) => p.startsWith(":") || actual[i] === p)) continue;
        if (Boolean(error) !== (fn.length === 4)) continue;
        if (verb)
          req.params = Object.fromEntries(
            parts.flatMap((p, i) => (p.startsWith(":") ? [[p.slice(1), actual[i]]] : []))
          );
        let nextCalled = false;
        const next = e => {
          error = e;
          nextCalled = true;
          notify();
        };
        const completed = new Promise(resolve => {
          notify = resolve;
        });
        try {
          await (error ? fn(error, req, res, next) : fn(req, res, next));
          // A few Express handlers dispatch a callback without returning it.
          if (!nextCalled && !res.headersSent) {
            let timer;
            await Promise.race([
              completed,
              new Promise(resolve => {
                timer = setTimeout(resolve, 5000);
              }),
            ]);
            clearTimeout(timer);
          }
          if (res.headersSent) return result;
          if (!nextCalled) throw new Error("Handler ended without a response");
        } catch (e) {
          error = e;
        }
      }
      if (error) throw error;
      return { status: 404, body: { error: "Route not found" } };
    },
  };
  for (const verb of ["GET", "POST", "PUT", "PATCH", "DELETE"]) {
    router[verb.toLowerCase()] = (pattern, ...handlers) => {
      const path = pattern.replace(/\/$/, "");
      for (const part of path.split("/")) {
        const id = part.slice(1);
        if (part.startsWith(":") && bindings.has(id))
          queue.push({
            path,
            verb,
            fn: (req, res, next) => bindings.get(id)(req, res, next, req.params[id]),
          });
      }
      for (const fn of handlers.flat()) queue.push({ path, verb, fn });
      return router;
    };
  }
  return router;
}
const passthrough = () => (_req, _res, next) => next();
const express = Object.assign(() => Router(), {
  Router,
  static: passthrough,
  json: passthrough,
  urlencoded: passthrough,
});
export default express;
