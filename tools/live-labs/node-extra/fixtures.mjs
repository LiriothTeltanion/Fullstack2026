import { createServer } from "node:http";
import { once } from "node:events";
import { randomBytes } from "node:crypto";
import axios from "axios";

const posts = [
  { id: 1, title: "Soundcheck", body: "Test the microphone before the first song." },
  { id: 2, title: "Studio notes", body: "Label each take before the next rehearsal." },
];
const cities = [
  { name: "Haifa", country: "Israel", latitude: 32.8, longitude: 35, temperature: 21 },
  { name: "Tel Aviv", country: "Israel", latitude: 32.1, longitude: 34.8, temperature: 24 },
];

// Keep the course's real Axios and CLI code. Match its fixed service URLs exactly
// and deliver test data over loopback. No remote requests, redirects or proxying.
const routes = new Map([
  ["https://jsonplaceholder.typicode.com/posts", "/posts"],
  ["https://jsonplaceholder.typicode.com/posts/1", "/posts/1"],
  ["https://jsonplaceholder.typicode.com/posts/2", "/posts/2"],
  ["https://geocoding-api.open-meteo.com/v1/search", "/search"],
  ["https://api.open-meteo.com/v1/forecast", "/forecast"],
]);
function fixture(path, params) {
  if (path === "/posts") return posts;
  if (path === "/posts/1" || path === "/posts/2") return posts[Number(path.at(-1)) - 1];
  if (path === "/search") {
    const city = cities.find(c => c.name.toLowerCase() === params.get("name")?.toLowerCase());
    return { results: city ? [city] : [] };
  }
  if (path === "/forecast") {
    const city = cities.find(
      c =>
        c.latitude === Number(params.get("latitude")) &&
        c.longitude === Number(params.get("longitude"))
    );
    if (city)
      return {
        timezone: "Asia/Jerusalem",
        current: { time: "2026-04-01T12:00", temperature_2m: city.temperature, wind_speed_10m: 8 },
      };
  }
}

export async function localResponses(run) {
  const requests = [],
    secret = randomBytes(16).toString("hex");
  const server = createServer((req, res) => {
    if (req.method !== "GET" || req.headers["x-course-run"] !== secret) {
      res.writeHead(404).end();
      return;
    }
    const { pathname, searchParams } = new URL(req.url, "http://127.0.0.1");
    const payload = fixture(pathname, searchParams);
    if (!payload) {
      res.writeHead(404).end();
      return;
    }
    requests.push({ path: pathname, status: 200 });
    res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(payload));
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const port = server.address().port;
  const interceptor = axios.interceptors.request.use(config => {
    const path = routes.get(config.url);
    if (!path || config.method !== "get") throw new Error("Unsupported fixture URL.");
    config.url = "http://127.0.0.1:" + port + path;
    config.maxRedirects = 0;
    config.proxy = false;
    config.headers.set("X-Course-Run", secret);
    return config;
  });
  try {
    return {
      ...(await run()),
      dataSource: "Offline samples served over loopback. No live data.",
      requests,
    };
  } finally {
    axios.interceptors.request.eject(interceptor);
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
}
