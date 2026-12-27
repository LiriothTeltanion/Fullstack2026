import { transform } from "sucrase";
const $ = id => document.getElementById(id);
const { src, selected, title } = window.lesson,
  files = { ...src };
$("lesson").textContent = title;
let id = selected,
  worker,
  watch,
  objectURL;
for (const f of Object.keys(files)) $("entry").add(new Option(f, f));
$("entry").value = id;
function show() {
  id = $("entry").value;
  $("code").value = files[id];
  $("code").scrollTop = 0;
}
show();
$("code").oninput = () => {
  files[id] = $("code").value;
  $("state").textContent = "Edited";
};
$("entry").onchange = () => {
  show();
  execute();
};
$("reset").onclick = () => {
  files[id] = src[id];
  show();
  execute();
};
function stop() {
  clearTimeout(watch);
  if (worker) worker.terminate();
  if (objectURL) URL.revokeObjectURL(objectURL);
}
function execute() {
  stop();
  $("output").textContent = "";
  $("state").textContent = "Running";
  let source = "";
  try {
    const modules = Object.entries(files)
      .map(([name, text]) => {
        const code = transform(text, {
          transforms: ["typescript", "imports"],
          filePath: name,
        }).code;
        return JSON.stringify(name) + ":function(require,module,exports){\n" + code + "\n}";
      })
      .join(",\n");
    source =
      "const sources={" +
      modules +
      "};const entry=" +
      JSON.stringify(id) +
      ";(" +
      runWorker.toString() +
      ")(sources,entry);";
  } catch (e) {
    $("output").textContent = e.message;
    $("state").textContent = "Check syntax";
    return;
  }
  objectURL = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  worker = new Worker(objectURL);
  worker.onmessage = ({ data }) => {
    if (data.text) $("output").textContent += data.text + "\n";
    if (data.end) {
      $("state").textContent = data.end;
      stop();
    }
  };
  worker.onerror = e => {
    e.preventDefault();
    $("output").textContent = e.message;
    $("state").textContent = "Execution error";
    stop();
  };
  watch = setTimeout(() => {
    stop();
    $("state").textContent = "Stopped after 4 s";
  }, 4000);
}
function runWorker(sources, entry) {
  let lines = 0;
  const registry = {};
  const format = x => {
    try {
      return typeof x === "string"
        ? x
        : typeof x === "function"
          ? "[function " + x.name + "]"
          : (JSON.stringify(x, null, 2) ?? String(x));
    } catch {
      return String(x);
    }
  };
  const emit = (...args) => {
    if (++lines < 301) postMessage({ text: args.map(format).join(" ").slice(0, 4000) });
  };
  for (const k of ["log", "info", "warn", "error", "table"]) console[k] = emit;
  function init(name) {
    if (registry[name]) return registry[name].exports;
    if (!sources[name]) throw Error("Local module unavailable: " + name);
    const m = (registry[name] = { exports: {} });
    const req = key => {
      const parts = name.split("/");
      parts.pop();
      for (const p of key.split("/"))
        if (p === "..") parts.pop();
        else if (p !== ".") parts.push(p);
      return init(parts.join("/").replace(/(?:\.js|\.ts)?$/, ".ts"));
    };
    req.main = registry[entry];
    sources[name](req, m, m.exports);
    return m.exports;
  }
  try {
    const results = init(entry);
    if (!lines) {
      if (Object.keys(results).length)
        emit(
          "Module exports",
          Object.fromEntries(Object.entries(results).map(([k, v]) => [k, format(v)]))
        );
      else emit("No console calls in this file. Open an examples file or add console.log().");
    }
    postMessage({ end: "Completed" });
  } catch (e) {
    emit(e.name + ": " + e.message);
    postMessage({ end: "Execution error" });
  }
}
$("run").onclick = execute;
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    execute();
  }
});
execute();
