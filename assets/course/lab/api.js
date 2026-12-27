// Each example dispatches the request to the compiled coursework. Only the
// transport and external services are local substitutes. Only use invented data.
const book = { title: "A Room with a View", author: "E. M. Forster", publishedYear: 1908 };
const post = { title: "Studio diary", content: "The first take is ready." };
const task = { title: "Check the rehearsal mix", completed: false };
const profile = { username: "student", password: "Example!42" };
const register = { ...profile, email: "student@example.test" };
const company = {
  name: "Sunset Studio",
  email: "studio@example.test",
  phone: "555-0100",
  address: "Example street",
};
const meeting = {
  company_id: 1,
  date: "2026-05-04",
  location: "Studio A",
  summary: "Listen to the first take.",
};
const note = { title: "Mix notes", body: "Bring the vocals forward." };
const requests = {
  blog: [
    ["GET /posts"],
    ["POST /posts", post],
    ["GET /posts/1"],
    ["PUT /posts/1", post],
    ["DELETE /posts/1"],
    ["GET /api/books"],
    ["POST /api/books", book],
    ["GET /external-posts"],
  ],
  express: [
    ["POST /todos", task],
    ["GET /todos"],
    ["PATCH /todos/1", { completed: true }],
    ["DELETE /todos/1"],
    ["GET /posts"],
    ["POST /posts", { userId: 1, title: "Rehearsal", body: "New post." }],
    ["POST /auth/register", profile],
    ["POST /auth/login", profile],
    ["GET /auth/profile"],
  ],
  routes: [
    ["GET /books"],
    ["POST /books", { title: book.title, author: book.author, year: 1908 }],
    ["GET /books/1"],
    ["PUT /books/1", { year: 1937 }],
    ["DELETE /books/1"],
    ["GET /todos"],
    ["POST /todos", task],
    ["PUT /todos/1", { completed: true }],
    ["DELETE /todos/1"],
    ["GET /about"],
  ],
  middleware: [
    ["POST /posts", post],
    ["GET /posts"],
    ["PUT /posts/1", post],
    ["DELETE /posts/1"],
    ["GET /time"],
    ["GET /broken"],
  ],
  greeting: [
    ["POST /greeting", { name: "Kevin", emoji: "🚀" }],
    ["GET /users?city=Haifa&page=1&limit=2"],
    ["GET /users/1"],
  ],
  taskdesk: [
    ["POST /api/tasks", { ...task, priority: "high" }],
    ["GET /api/tasks"],
    ["GET /api/tasks/stats"],
    ["PATCH /api/tasks/1/toggle"],
    ["POST /register", { ...register, name: "Dana", lastName: "Cohen" }],
    ["POST /login", profile],
    ["GET /users"],
    ["GET /users/1"],
  ],
  notes: [
    ["POST /api/notes", note],
    ["GET /api/notes"],
    ["GET /api/notes?q=mix"],
    ["PUT /api/notes/1", { ...note, title: "New mix" }],
    ["DELETE /api/notes/1"],
  ],
  tasks: [
    ["POST /tasks", { ...task, description: "Compare the two takes" }],
    ["GET /tasks"],
    ["GET /tasks/1"],
    ["PUT /tasks/1", { completed: true }],
    ["DELETE /tasks/1"],
  ],
  session: [
    ["POST /api/auth/register", register],
    ["POST /api/auth/confirm-email", { token: "@confirm" }],
    ["POST /api/auth/login", profile],
    ["GET /api/auth/me"],
    ["POST /api/auth/refresh"],
    ["GET /api/users"],
    ["POST /api/auth/logout"],
  ],
  sales: [
    ["POST /api/auth/register", profile],
    ["POST /api/companies", company],
    ["GET /api/companies"],
    ["POST /api/meetings", meeting],
    ["GET /api/meetings"],
    ["GET /api/statistics?month=2026-05"],
    ["PUT /api/companies/1", { ...company, name: "Sunrise Studio" }],
    ["POST /api/auth/logout"],
    ["POST /api/auth/login", profile],
  ],
};
export async function start(ctx, key) {
  const { app } = await import("./runtime/" + key + ".js");
  const { field, row, tools, button, el, display, lead, status, table } = ctx;
  const presets = requests[key];
  lead(
    "Send a request to the original course handlers with a browser transport. Data lives in this tab. Use fictional values only." +
      (["blog", "express"].includes(key) ? " External posts use a local sample." : "") +
      (["session", "sales"].includes(key)
        ? " SQLite runs in memory. Account creation is local."
        : "")
  );
  const preset = field(
    "Request",
    presets[0][0],
    presets.map(([name]) => name)
  );
  const endpoint = field("Path", "");
  const body = field("JSON body", "", "textarea");
  const auth =
    key === "middleware"
      ? field("Local middleware key", "class-demo", ["class-demo", "Omit key"])
      : null;
  let confirmation, bearer, noteId;
  const select = () => {
    const [route, sample] = presets[preset.selectedIndex];
    endpoint.value = route.split(" ")[1].replace(/\/notes\/1$/, "/notes/" + (noteId || 1));
    body.value = sample ? JSON.stringify(sample, null, 2) : "{}";
    body.parentElement.hidden = !sample;
  };
  select();
  preset.onchange = select;
  const journal = [];
  const actions = row();
  const submit = button(
    "Send request",
    async () => {
      const method = preset.value.split(" ")[0],
        path = endpoint.value.trim();
      if (!/^\/(?!\/)/.test(path)) throw new Error("Enter a local resource path beginning with /.");
      const payload = JSON.parse(body.value);
    if (payload.token === "@confirm") payload.token = confirmation;
      const headers = {};
      if (auth?.value === "class-demo") headers["x-api-key"] = auth.value;
      if (bearer) headers.authorization = "Bearer " + bearer;
      status("Running…");
      const r = await app.request(method, path, payload, headers);
      if (r.body?.developmentConfirmation) confirmation = r.body.developmentConfirmation.token;
      if (key === "express" && r.body?.token) bearer = r.body.token;
      if (key === "notes" && r.body?.id) noteId = r.body.id;
      journal.unshift([r.status, method, path]);
      const filtered = JSON.stringify(
        r.body,
        (k, v) => (k === "token" ? "[held in this tab]" : v),
        2
      );
      display(
        r.body?.greeting || filtered || "No response body",
        table(["Status", "Method", "Path"], journal.slice(0, 10))
      );
      status("HTTP " + r.status, r.status >= 400);
    },
    actions
  );
  button(
    "Next example",
    () => {
      preset.selectedIndex = (preset.selectedIndex + 1) % presets.length;
      select();
      submit.focus();
    },
    actions,
    false
  );
  tools.append(
    el("small", "Send, then choose Next example to follow the sequence. Reset clears this session.")
  );
  display(
    "Choose a request and press Send. Try an invalid value to inspect the validation response."
  );
  status("Ready");
}
