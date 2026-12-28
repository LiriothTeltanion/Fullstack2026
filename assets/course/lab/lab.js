import { prepare } from "./sql.js";
import { start as interactive } from "./interactive.js";
import { start as api } from "./api.js";
import { start as workshop } from "./workshop.js";
import { connect } from "./live.js";

const $ = id => document.getElementById(id);
const tools = $("tools"),
  answer = $("answer");
const folder = new URLSearchParams(location.search).get("folder");
const el = (tag, text, cls) => {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const status = (text, bad = false) => {
  $("status").textContent = text;
  $("status").dataset.error = String(bad);
};
function display(...values) {
  answer.replaceChildren(
    ...values.map(v =>
      v instanceof Node ? v : el("pre", typeof v === "string" ? v : JSON.stringify(v, null, 2))
    )
  );
  status("Done");
}
function fail(e) {
  console.warn(e);
  display(e instanceof Error ? e.message : String(e));
  status("Check input", true);
}
function field(label, value, kind = "text", parent = tools) {
  const item = el("label", label);
  const input = el(Array.isArray(kind) ? "select" : kind === "textarea" ? "textarea" : "input");
  if (Array.isArray(kind)) for (const v of kind) input.append(new Option(v, v));
  else if (kind === "textarea") {
    input.rows = 5;
    input.spellcheck = false;
  } else {
    input.type = kind;
    input.autocomplete = "off";
    input.maxLength = 300;
  }
  input.value = value;
  item.append(input);
  parent.append(item);
  return input;
}
const row = (parent = tools) => {
  const e = el("div", undefined, "row");
  parent.append(e);
  return e;
};
function button(label, fn, parent = tools, primary = true) {
  const b = el("button", label, primary ? "primary" : "");
  b.type = "button";
  b.onclick = async () => {
    b.disabled = true;
    try {
      await fn();
    } catch (err) {
      fail(err);
    } finally {
      b.disabled = false;
    }
  };
  parent.append(b);
  return b;
}
function table(headers, rows) {
  const wrap = el("div", undefined, "scroll"),
    table = el("table");
  const head = table.createTHead().insertRow();
  for (const text of headers) head.append(el("th", text));
  const body = table.createTBody();
  for (const values of rows) {
    const tr = body.insertRow();
    for (const v of values)
      tr.insertCell().textContent =
        v === null
          ? "NULL"
          : v instanceof Date
            ? v.toISOString().slice(0, 10)
            : typeof v === "object"
              ? JSON.stringify(v)
              : String(v);
  }
  wrap.tabIndex = 0;
  wrap.append(table);
  return wrap;
}
const lead = text => ($("lead").textContent = text);
async function read(url, json = true) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Unable to load " + url + " (" + response.status + ").");
  return json ? response.json() : response.text();
}
const ctx = {
  tools,
  answer,
  field,
  row,
  el,
  button,
  table,
  lead,
  status,
  display,
  fail,
  folder,
  read,
};
async function postgres({ key, dvd, files }, m) {
  const data = Object.fromEntries(await read("lessons.json"));
  const sample = dvd ? await read("assets/course/lab/dvd.sql", false) : "";
  const originals = k => {
    const [path, info] = Object.entries(m).find(([, v]) => v.key === k);
    return info.files.map(file => ({ file, sql: data[path + "/" + file] }));
  };
  let scripts;
  if (files) {
    scripts = originals(key).map(({ file, sql }) => ({
      file,
      ...prepare(key, sql, file, originals, sample),
    }));
    lead(
      "Edit and run the coursework in its own PostgreSQL database. Each run starts fresh." +
        (dvd ? " The DVD store uses a compact sample of rental records." : "") +
        (key === "actors"
          ? " Two failing inserts are caught so you can read both constraint errors."
          : "")
    );
  } else {
    const { queries } = await import("./store.js");
    scripts = queries(key, data[folder + "/db/schema.sql"]);
    lead(
      "Run the SQL equivalent of the Node query builder with PostgreSQL. Change the values or add a query. Each run starts fresh."
    );
  }
  const choice =
    scripts.length > 1
      ? field(
          "Query set",
          scripts[0].file,
          scripts.map(s => s.file)
        )
      : null;
  const editor = field("SQL editor", "", "textarea");
  editor.className = "sql";
  const actions = row(),
    detail = el("details"),
    summary = el("summary", "Inspect starting tables");
  const origin = el("pre");
  detail.append(summary, origin);
  tools.append(detail);
  let worker,
    job = 0,
    timer;
  const current = () => scripts[choice?.selectedIndex || 0];
  const cancel = () => {
    job++;
    worker?.terminate();
    clearTimeout(timer);
    run.disabled = false;
    stop.disabled = true;
  };
  const execute = () => {
    cancel();
    if (!editor.value.trim()) throw new Error("Enter a SQL statement.");
    const token = job;
    status("Running…");
    answer.replaceChildren(el("p", "Starting a fresh PostgreSQL database…"));
    worker = new Worker(new URL("./query.js", import.meta.url), { type: "module" });
    const onError = message => {
      if (token === job) {
        cancel();
        fail(message);
      }
    };
    worker.onerror = e =>
      onError(e.message || "Worker unavailable. Check that this site serves WebAssembly.");
    worker.onmessage = ({ data }) => {
      if (token !== job) return;
      if (data.error) {
        onError(
          [data.error, data.detail, data.position ? "Character " + data.position : ""]
            .filter(Boolean)
            .join("\n")
        );
        return;
      }
      cancel();
      const views = data.tables.flatMap(({ fields, length, rows }, i) => [
        el(
          "small",
          "Result " +
            (i + 1) +
            " · " +
            length +
            " row" +
            (length === 1 ? "" : "s") +
            (length > rows.length ? " · first " + rows.length + " shown" : "")
        ),
        table(fields, rows),
      ]);
      display(
        ...(views.length ? views : ["Statement completed. Add SELECT to inspect your changes."])
      );
      status(data.statements + " statements");
    };
    run.disabled = true;
    stop.disabled = false;
    timer = setTimeout(() => onError("Time limit reached. Try a smaller query."), 60000);
    worker.postMessage({ seed: current().seed, sql: editor.value });
  };
  const run = button(
    "Run SQL",
    () =>
      new Promise(resolve => {
        execute();
        const interval = setInterval(() => {
          if (stop.disabled) {
            clearInterval(interval);
            resolve();
          }
        }, 100);
      }),
    actions
  );
  const stop = button(
    "Stop",
    () => {
      cancel();
      display("Query cancelled.");
      status("Stopped");
    },
    actions,
    false
  );
  const restore = () => {
    cancel();
    editor.value = current().sql;
    origin.textContent = current().seed;
    detail.hidden = !origin.textContent;
    display("Press Run SQL or Ctrl + Enter to see each result set.");
    status("Ready");
  };
  button("Restore query", restore, actions, false);
  editor.onkeydown = e => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      run.click();
    }
  };
  if (choice) choice.onchange = restore;
  restore();
}
async function init() {
  const m = await read("assets/course/lab/manifest.json");
  if (!Object.hasOwn(m, folder)) throw new Error("Choose an exercise from the course index.");
  const item = m[folder],
    key = item.key;
  $("bench").hidden = false;
  document.title = item.title + " · Fullstack 2026";
  $("title").textContent = item.title;
  $("label").textContent =
    "WEEK " + String(item.week).padStart(2, "0") + "  /  " + item.mode.toUpperCase();
  $("source").href = "code.html?folder=" + encodeURIComponent(folder);
  $("repo").href += "/tree/main/" + folder;
  document.querySelector(".back").href += "#week-" + item.week;
  if (item.mode === "PostgreSQL") await postgres(item, m);
  else if (
    [
      "blog",
      "express",
      "routes",
      "middleware",
      "greeting",
      "taskdesk",
      "notes",
      "tasks",
      "session",
      "sales",
    ].includes(key)
  )
    await api(ctx, key);
  else if (["chat", "rss", "register", "storage", "scope", "talk"].includes(key))
    await workshop(ctx, key);
  else await interactive(ctx, key);
  await connect(ctx,key);
  document.body.dataset.ready = key;
}
init().catch(e => {
  $("bench").hidden = false;
  lead("The lab could not start.");
  fail(e);
});
