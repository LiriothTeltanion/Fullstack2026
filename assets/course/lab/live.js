// The static site remains independent of a server. Only the companion can
// provide its 34 original Node programs, local routers and isolated services.
export async function connect({ el, row, button, field, tools }, key) {
  const host = tools.closest("main"),
    bench = document.getElementById("bench");
  const index = el("a", "Explore the 49 labs");
  index.href = "live-labs.html";
  host.querySelector("nav").append(index);
  if (key === "scope" || key === "talk") return;
  const original = host.querySelector("#label").textContent;
  if (original.includes("POSTGRESQL") && !["posts", "knex", "authors"].includes(key)) return;
  const info = el("details", undefined, "local-setup");
  info.append(el("summary", "Run the original Node project locally"));
  const setup = el(
    "p",
    "From the repository root, use Node.js 24 or newer and Python 3. Start the server, then open its printed address and pick this exercise."
  );
  const commands = el("pre", "npm ci --ignore-scripts\nnpm run labs:setup\nnpm run labs:live");
  const src = el("a", "Installation and example data ↗");
  src.href = "https://github.com/LiriothTeltanion/Fullstack2026/tree/main/tools/live-labs";
  info.append(setup, commands, src);
  bench.after(info);
  if (
    location.hostname !== "127.0.0.1" ||
    !document.querySelector('meta[name="live-companion"][content="connected"]')
  )
    return;
  let meta;
  try {
    const response = await fetch("/_lab/catalog", { signal: AbortSignal.timeout(3500) });
    if (!response.ok) return;
    meta = (await response.json())[key];
  } catch {
    return;
  }
  if (!meta) return;
  const panel = el("section", undefined, "extension");
  panel.id = "live-project";
  const form = el("div", undefined, "runner-form");
  const mark = el("h2", "LOCAL EXECUTION   /   NODE.JS");
  const heading = el("h3", meta.title);
  const text = el("p", meta.summary);
  form.append(mark, heading, text);
  const input = field(
    meta.input,
    meta.sample,
    meta.sample.startsWith("{") ? "textarea" : "text",
    form
  );
  input.maxLength = 2048;
  input.id = "live-value";
  input.autocomplete = "off";
  if (meta.sample === "") input.readOnly = true;
  const controls = row(form);
  const result = el("div", undefined, "live-output");
  const state = el("h2", "Ready");
  state.role = "status";
  state.id = "live-status";
  const output = el(
    "pre",
    "Run the sample or change the input. The browser exercise below stays available."
  );
  output.id = "live-reply";
  output.tabIndex = 0;
  result.append(state, output);
  const run = button(
    "Run original",
    async () => {
      panel.setAttribute("aria-busy", "true");
      state.textContent = "Running locally…";
      output.textContent = "Cold starts can take a few seconds.";
      try {
        const response = await fetch("/_lab/run/" + encodeURIComponent(key), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ value: input.value }),
          signal: AbortSignal.timeout(95000),
        });
        const value = await response.json();
        if (!response.ok) throw Error(value.error || "Unexpected result. Try the example input.");
        const code = value.result.first?.status;
        state.textContent = code ? "Exercise · HTTP " + code : "Original program finished";
        output.textContent = JSON.stringify(value.result, null, 2);
        if (matchMedia("(max-width: 720px)").matches) result.scrollIntoView({ block: "nearest" });
      } catch (e) {
        state.textContent = "Could not finish";
        output.textContent = e.message;
      } finally {
        panel.removeAttribute("aria-busy");
      }
    },
    controls
  );
  run.id = "run-live";
  button(
    "Restore example",
    () => {
      input.value = meta.sample;
      input.focus();
    },
    controls,
    false
  );
  form.append(
    el("small", "Use fictional practice data. Temporary records are discarded after the run.")
  );
  panel.append(form, result);
  bench.before(panel);
  info.remove();
}
