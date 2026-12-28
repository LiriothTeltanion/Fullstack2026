const $ = id => document.getElementById(id);
const metadata = {
  db: "PostgreSQL",
  node: "Node module",
  http: "Express API",
  app: "Database app",
  service: "Local service",
  work: "Workshop",
};
function group({ key, mode }) {
  if (["posts", "knex", "authors", "register", "sales"].includes(key)) return "app";
  if (mode === "PostgreSQL") return "db";
  if (mode === "Workshop") return "work";
  if (["chat", "territory", "rss", "session", "storage"].includes(key)) return "service";
  if (
    [
      "blog",
      "express",
      "emoji",
      "routes",
      "middleware",
      "greeting",
      "quiz",
      "tasks",
      "taskdesk",
      "notes",
    ].includes(key)
  )
    return "http";
  return "node";
}
async function start() {
  const response = await fetch("assets/course/lab/manifest.json");
  if (!response.ok) throw Error();
  const rows = Object.entries(await response.json());
  let local = {};
  if (
    location.hostname === "127.0.0.1" &&
    document.querySelector('meta[name="live-companion"][content="connected"]')
  ) {
    try {
      const api = await fetch("/_lab/catalog");
      if (api.ok) {
        local = await api.json();
        $("setup").hidden = true;
        $("all").href = "https://kevincusnir.netlify.app/code.html?demos=1";
        $("intro").textContent =
          "The local companion is connected. Start a Node exercise, query a fresh database or rehearse a talk. Use fictional inputs. Closing the lab ends the practice session.";
      }
    } catch {
      /* A static preview can run without the companion. */
    }
  }
  function show() {
    const query = $("search").value.toLowerCase().trim().split(/\s+/),
      area = $("area").value;
    $("catalog").replaceChildren();
    for (const [folder, meta] of rows) {
      const category = group(meta),
        key = meta.key,
        week = "Week " + meta.week;
      if (area && category !== area) continue;
      const words = [week, key, meta.title, folder, metadata[category], local[key]?.title]
        .join(" ")
        .toLowerCase();
      if (!query.every(word => words.includes(word))) continue;
      const link = document.createElement("a");
      link.className = "lab-card";
      link.dataset.group = category;
      link.dataset.key = key;
      link.href = "lab.html?folder=" + encodeURIComponent(folder);
      const label = document.createElement("small"),
        title = document.createElement("strong"),
        tag = document.createElement("span");
      label.textContent = week.toUpperCase() + " / " + metadata[category].toUpperCase();
      title.textContent = meta.title;
      tag.textContent = local[key]
        ? "Run original locally →"
        : meta.mode === "PostgreSQL"
          ? "Run PostgreSQL →"
          : key === "talk"
            ? "Present and export →"
            : key === "scope"
              ? "Review a word →"
              : "Try browser example →";
      link.append(label, title, tag);
      $("catalog").append(link);
    }
    const n = $("catalog").children.length;
    $("total").textContent = n
      ? n + " of " + rows.length + " labs"
      : "No matches. Change the search or the practice area.";
  }
  $("search").oninput = $("area").onchange = show;
  show();
}
start().catch(() => {
  $("total").textContent = "Could not load the index. Check the connection and reload.";
});
