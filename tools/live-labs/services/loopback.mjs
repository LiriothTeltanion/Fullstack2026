import { once } from "node:events";
import { createServer as httpServer } from "node:http";

const servers = new Set();
export const host = "127.0.0.1";

function track(server) {
  servers.add(server);
  return server;
}

export async function listen(handler) {
  const server = track(httpServer(handler));
  server.listen(0, host);
  await once(server, "listening");
  return address(server);
}

export function address(server) {
  const current = server.address();
  if (current?.address !== host) throw new Error("Expected a loopback server.");
  return "http://" + host + ":" + current.port;
}

// This adapter is visible only to the two socket exercise entry points.
// Keep their startup log and public/ middleware out of the caller's workspace.
export let socketOrigin;
export function createServer(app) {
  app.use((_req, res) => res.sendStatus(404));
  const server = track(httpServer(app));
  const bind = server.listen.bind(server);
  server.listen = () => {
    socketOrigin = once(server, "listening").then(() => address(server));
    return bind(0, host);
  };
  return server;
}

export async function closeServers() {
  await Promise.all(
    [...servers].map(
      server =>
        new Promise(done => {
          server.close(done);
          server.closeAllConnections();
        })
    )
  );
}

export async function request(url, status, options = {}) {
  const response = await fetch(url, {
    redirect: "error",
    signal: AbortSignal.timeout(5000),
    ...options,
  });
  if (response.status !== status) throw new Error("Unexpected HTTP response.");
  return response;
}
