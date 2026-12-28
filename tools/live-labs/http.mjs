/** Mount ten original exercise routers on a private, short-lived HTTP listener.
 * Copy only their declared source closure. Some modules write to JSON alongside
 * their source, so importing directly from the checkout would mutate a lesson.
 */
import express from "express";
import { copyFile, mkdir, mkdtemp, writeFile, rm } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, join, resolve } from "node:path";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
const files = {
  blog: ["app.js", "data/dataService.js"],
  express: ["todo-routes.js"],
  emoji: ["app.js", "game.js"],
  routes: [
    "routes/books.js",
    "controllers/booksController.js",
    "routes/todos.js",
    "controllers/todosController.js",
  ],
  middleware: [
    "routes/posts.js",
    "controllers/postsController.js",
    "middleware/validatePost.js",
    "middleware/checkApiKey.js",
    "middleware/requestTime.js",
  ],
  greeting: [
    "app.js",
    "middleware/rateLimit.js",
    "routes/users.js",
    "controllers/usersController.js",
    "data/users.js",
    "public/greeting-validation.js",
  ],
  quiz: ["routes/quiz.js", "controllers/quizController.js", "data/questions.js"],
  taskdesk: [
    "routes/tasks.js",
    "controllers/tasksController.js",
    "models/taskStore.js",
    "middleware/validateTask.js",
  ],
  notes: ["routes/notes.js", "controllers/notesController.js", "models/notesModel.js"],
  tasks: ["app.js", "routes/tasks.js", "controllers/tasksController.js", "models/taskModel.js"],
};
const examples = {
  taskdesk: [
    "/api/tasks",
    { title: "Prepare the demo", priority: "high", completed: false },
    "/api/tasks/stats",
  ],
  tasks: ["/tasks", { title: "Check the guitar mix", completed: false }, "/tasks"],
  blog: ["/posts", { title: "Studio diary", content: "Rehearsal number one" }, "/posts"],
  express: ["/todos", { title: "Set up the amp", completed: false }, "/todos"],
  routes: ["/books", { title: "The Time Machine", author: "H. G. Wells", year: 1895 }, "/books"],
  middleware: ["/posts", { title: "My first API", content: "Today we built a router." }, "/posts"],
  greeting: ["/greeting", { name: "Studio", emoji: "\ud83d\ude80" }],
  notes: ["/api/notes", { title: "Guitar take", body: "Listen to the second part." }, "/api/notes"],
  quiz: ["/quiz", { answer: "Paris" }, "/quiz"],
  emoji: ["/api/round", null],
};
const here = dirname(fileURLToPath(import.meta.url));

async function prepare(root, dirs, temp, key) {
  const app = express();
  for (const path of files[key]) {
    const output = join(temp, key, path);
    await mkdir(dirname(output), { recursive: true });
    await copyFile(resolve(root, dirs[key], path), output);
  }
  if (["tasks", "notes", "taskdesk"].includes(key)) {
    await mkdir(join(temp, key, "data"), { recursive: true });
    await writeFile(join(temp, key, "data", key === "notes" ? "notes.json" : "tasks.json"), "[]");
  }
  const load = file => import(pathToFileURL(join(temp, file)).href);
  app.disable("x-powered-by");
  app.use(express.json({ limit: "4kb" }));
  if (key === "emoji") app.use("/real/emoji", (await load("emoji/app.js")).default);
  if (key === "blog")
    app.use(
      "/real/blog",
      (await load("blog/app.js")).createApp({
        fetchPostsImpl: async () => {
          throw Error("Offline");
        },
      })
    );
  if (key === "express")
    app.use("/real/express/todos", (await load("express/todo-routes.js")).todoRoutes());
  if (key === "routes")
    app.use("/real/routes/books", (await load("routes/routes/books.js")).default);
  if (key === "routes")
    app.use("/real/routes/todos", (await load("routes/routes/todos.js")).default);
  if (key === "middleware")
    app.use(
      "/real/middleware/posts",
      (await load("middleware/middleware/requestTime.js")).default,
      (await load("middleware/routes/posts.js")).default
    );
  if (key === "greeting") app.use("/real/greeting", (await load("greeting/app.js")).createApp());
  if (key === "quiz") app.use("/real/quiz/quiz", (await load("quiz/routes/quiz.js")).default);
  if (key === "taskdesk")
    app.use("/real/taskdesk/api/tasks", (await load("taskdesk/routes/tasks.js")).default);
  if (key === "notes")
    app.use("/real/notes/api/notes", (await load("notes/routes/notes.js")).default);
  if (key === "tasks") app.use("/real/tasks", (await load("tasks/app.js")).default);
  return app;
}
export function httpDemos(root, folders) {
  return Object.fromEntries(
    Object.entries(examples).map(([key, [endpoint, body, follow]]) => [
      key,
      {
        title: "Express over HTTP",
        summary:
          "Send a request to the original router and inspect the HTTP response. A fresh data store is used for each run.",
        input: body ? "Request body (JSON)" : "GET request · no body",
        sample: body ? JSON.stringify(body) : "",
        async run(value) {
          const data = body ? JSON.parse(value) : null;
          if (body && (!data || typeof data !== "object" || Array.isArray(data)))
            throw new TypeError("Enter a JSON object.");
          const temp = await mkdtemp(join(here, ".practice-"));
          let srv;
          try {
            const app = await prepare(root, folders, temp, key);
            const active = "/real/" + key + endpoint;
            app.use((err, _req, res, _next) =>
              res
                .status(err.statusCode || 400)
                .json({ error: "The handler rejected this request." })
            );
            // The listener is reachable only for the duration of this one exercise.
            const gate = express(),
              ticket = randomUUID();
            gate.use((req, res, next) =>
              req.get("X-Practice") === ticket ? next() : res.sendStatus(404)
            );
            gate.use(app);
            srv = gate.listen(0, "127.0.0.1");
            await once(srv, "listening");
            const request = async (path, payload) => {
              const method = payload ? "POST" : "GET",
                url = "http://127.0.0.1:" + srv.address().port + path;
              const resp = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json", "X-Practice": ticket },
                body: payload ? JSON.stringify(payload) : undefined,
                redirect: "error",
                signal: AbortSignal.timeout(4500),
              });
              const t = await resp.text();
              let result = t;
              try {
                result = JSON.parse(t);
              } catch {}
              return { method, path, status: resp.status, body: result };
            };
            const first = await request(active, data);
            if (follow && first.status < 300)
              return { first, readback: await request("/real/" + key + follow) };
            return { first };
          } finally {
            if (srv?.listening) {
              srv.closeAllConnections();
              await new Promise(r => srv.close(r));
            }
            await rm(temp, { recursive: true, force: true, maxRetries: 4 });
          }
        },
      },
    ])
  );
}
