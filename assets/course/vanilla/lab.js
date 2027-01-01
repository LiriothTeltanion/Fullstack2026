// The catalog pins a closed list of reviewed files to their SHA-256 digest.
// Resolve input only against that list. Nothing from a query string becomes code.
(() => {
  "use strict";
  const root = "assets/course/vanilla/";
  const el = name => document.getElementById(name);
  const lab = el("lab"),
    page = el("page"),
    lang = el("lang");
  const params = new URLSearchParams(location.search);
  const strings = {
    en: {
      labLabel: "Exercise",
      fileLabel: "Entry point",
      toggle: "Sample answers",
      help: "One answer per line. Run again to apply changes.",
      run: "Run",
      stop: "Stop",
      original: "Open original ↗",
      code: "Files",
      consoleLabel: "Console",
      privacy:
        "Use fictional details only. Each run starts fresh. The original page opens separately and may use online services.",
      sample:
        "Local sample data. API responses, coordinates and form submissions are simulated. Values are illustrative.",
      live: "Try the preview below or run again to reset.",
      cli: "The program runs locally with sample inputs in a browser console.",
      week: "Week",
      day: "Day",
      wait: "Preparing the exercise…",
      ready: "Running locally",
      stopped: "Stopped",
      failed: "Unable to verify the exercise. Reload the current version of the course.",
      invalid: "Check your sample answers and run again.",
      external: "Use the original page to open external links.",
    },
    es: {
      labLabel: "Ejercicio",
      fileLabel: "Archivo de inicio",
      toggle: "Respuestas de ejemplo",
      help: "Una respuesta por línea. Vuelve a ejecutar para aplicar los cambios.",
      run: "Ejecutar",
      stop: "Detener",
      original: "Abrir original ↗",
      code: "Archivos",
      consoleLabel: "Consola",
      privacy:
        "Usa solo datos ficticios. Cada ejecución empieza de cero. La página original se abre por separado y puede usar servicios en línea.",
      sample:
        "Datos de ejemplo locales. Las respuestas de APIs, las coordenadas y los envíos de formularios son simulados. Los valores son ilustrativos.",
      live: "Prueba la demo o vuelve a ejecutar para reiniciar.",
      cli: "El programa se ejecuta en la consola del navegador con datos de ejemplo.",
      week: "Semana",
      day: "Día",
      wait: "Preparando el ejercicio…",
      ready: "En ejecución local",
      stopped: "Ejecución detenida",
      failed: "No se pudo verificar el ejercicio. Recarga la versión actual del curso.",
      invalid: "Revisa las respuestas de ejemplo y vuelve a ejecutar.",
      external: "Abre la página original para seguir enlaces externos.",
    },
    he: {
      labLabel: "תרגיל",
      fileLabel: "קובץ הפעלה",
      toggle: "תשובות לדוגמה",
      help: "תשובה אחת בכל שורה. יש להפעיל שוב כדי להחיל שינויים.",
      run: "הפעלה",
      stop: "עצירה",
      original: "פתיחת המקור ↗",
      code: "קבצים",
      consoleLabel: "פלט",
      privacy:
        "נא להשתמש בפרטים בדויים בלבד. כל הפעלה מתחילה מחדש. העמוד המקורי נפתח בנפרד ועשוי להשתמש בשירותים מקוונים.",
      sample:
        "נתונים מקומיים לדוגמה. תשובות API, מיקומים ושליחת טפסים הם הדמיות. הערכים להמחשה בלבד.",
      live: "אפשר לנסות את התרגיל או להפעיל שוב כדי לאפס.",
      cli: "התוכנית פועלת במסוף של הדפדפן עם נתונים לדוגמה.",
      week: "שבוע",
      day: "יום",
      wait: "מכין את התרגיל…",
      ready: "פועל מקומית",
      stopped: "ההפעלה נעצרה",
      failed: "לא ניתן לאמת את התרגיל. נא לרענן את גרסת הקורס הנוכחית.",
      invalid: "נא לבדוק את התשובות לדוגמה ולהפעיל שוב.",
      external: "יש לפתוח את העמוד המקורי כדי לעבור לקישורים חיצוניים.",
    },
  };
  const locale = params.get("lang") || document.documentElement.lang;
  lang.value = Object.hasOwn(strings, locale) ? locale : "en";
  let t = strings[lang.value],
    data,
    source,
    frame,
    revision = 0;
  const read = async path => {
    const response = await fetch(path);
    if (!response.ok) throw new Error("Missing local file");
    return response.json();
  };
  const item = () => data[lab.value];
  const day = folder => /\/Day(\d+)/.exec(folder)?.[1];
  const track = folder =>
    t.week + " " + data[folder].week + (day(folder) ? " · " + t.day + " " + day(folder) : "");
  function status(key) {
    el("status").textContent = t[key];
    el("status").dataset.state = key;
  }
  function localize() {
    t = strings[lang.value];
    document.documentElement.lang = lang.value;
    document.documentElement.dir = lang.value === "he" ? "rtl" : "ltr";
    for (const [name, text] of Object.entries(t)) if (el(name)) el(name).textContent = text;
    for (const option of lab.options)
      option.text = track(option.value) + " · " + data[option.value].title;
    if (el("status").dataset.state) status(el("status").dataset.state);
  }
  function describe() {
    const { title, mode, sample } = item();
    el("title").textContent = title;
    el("title").dir = "auto";
    document.title = title + " · Fullstack2026";
    el("label").textContent = track(lab.value);
    el("explanation").textContent = sample ? t.sample : mode === "console" ? t.cli : t.live;
    const file = lab.value + "/" + page.value;
    const route = file.split("/").map(encodeURIComponent).join("/");
    el("original").hidden = mode === "console";
    // The original page ships with this site, so the link stays on the same host and version.
    el("original").href = route;
    el("git").href = "https://github.com/LiriothTeltanion/Fullstack2026/blob/main/" + route;
    el("code").href = "code.html?" + new URLSearchParams({ folder: lab.value, file });
    history.replaceState(
      null,
      "",
      "?" + new URLSearchParams({ folder: lab.value, page: page.value, lang: lang.value })
    );
  }
  function stop() {
    revision++;
    frame?.remove();
    frame = null;
    el("log").textContent = "";
    el("trace").hidden = el("stop").hidden = true;
    status("stopped");
  }
  function choose(requested) {
    page.replaceChildren();
    page.closest("label").hidden = item().pages.length === 1;
    const current = item();
    for (const filename of current.pages) page.add(new Option(filename, filename));
    if (current.pages.includes(requested)) page.value = requested;
    el("options").hidden = !current.answers.length;
    el("options").open = current.mode === "console" && !!current.answers.length;
    el("lines").value = current.answers.join("\n");
    return run();
  }

  async function verified(current, folder) {
    const files = new Map();
    for (const path of current.files) {
      const key = path.startsWith("/") ? path.slice(1) : folder + "/" + path;
      files.set(path, source.get(key).replace(/\r\n/g, "\n"));
    }
    const content = new TextEncoder().encode([...files.values()].join("\0"));
    const digest = await crypto.subtle.digest("SHA-256", content);
    const hex = [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, "0")).join("");
    if (hex !== current.sha256) throw new Error("Source mismatch");
    return files;
  }

  // Build only from verified source text. Remove remote resources before the
  // isolated document is attached. Static imports are the course's own modules.
  function assemble(current, files, media, query) {
    const { id, mode, pages } = current;
    const name = page.value;
    const isPage = mode === "page";
    const content = isPage ? files.get(name) : "<!doctype html><html><body></body></html>";
    const doc = new DOMParser().parseFromString(content, "text/html");
    const element = (type, text) => {
      const node = doc.createElement(type);
      node.textContent = text;
      return node;
    };
    const relative = text => text.replace(/^\.\//, "");
    const style = css => {
      if (id === 19)
        css = css.replace(/url\(['"]?https:[^)]*\)/g, "linear-gradient(115deg,#133454,#388491)");
      for (const [key, url] of Object.entries(media)) {
        if (!key.endsWith(".wav")) css = css.replaceAll('"' + key + '"', '"' + url + '"');
      }
      return css;
    };
    const adapt = code => {
      if ([9, 10, 27, 71].includes(id)) {
        code = code.replace(
          /import\s*\{[^}]+\}\s*from\s*["']\.\/([\w-]+\.js)["'];?/g,
          (match, file) => {
            const dependency = files.get((id === 27 ? "js/" : "") + file);
            return dependency.replace(/\bexport (?=function|const|let|class)/g, "");
          }
        );
      }
      if ([35, 41, 42].includes(id)) {
        code = code
          .replace(/(?:window\.)?location\.search/g, "window.demoQuery")
          .replace(/(?:window\.)?location\.href/g, "window.demoURL");
      }
      if (id === 52) code = code.replace('image.loading = "lazy"', 'image.loading = "eager"');
      if (id === 62) {
        for (const [key, url] of Object.entries(media))
          code = code.replaceAll('"' + key + '"', '"' + url + '"');
      }
      if (id === 6) {
        const cover =
          "data:image/svg+xml," +
          encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="100"><rect width="80" height="100" fill="#264969"/><path d="M15 0v100M28 25h40m-40 9h36" stroke="#92ecec" stroke-width="3"/></svg>'
          );
        code = code.replace(/https:\/\/covers\.openlibrary\.org\/b\/id\/[\w.-]+/g, cover);
      }
      return isPage ? code : code.replaceAll("import.meta.main", "true");
    };

    doc
      .querySelectorAll("base,meta[http-equiv],iframe,object,embed,source")
      .forEach(node => node.remove());
    doc.querySelectorAll("link").forEach(link => {
      const href = relative(link.getAttribute("href") || "");
      let path = href;
      if (id === 61 && href.startsWith("../"))
        path = current.files.find(file => file.startsWith("/"));
      if ([68, 69, 70].includes(id) && href.endsWith("/bootstrap.min.css")) {
        path = current.files.find(file => file.endsWith("/bootstrap.min.css"));
      }
      if (link.rel === "stylesheet" && files.has(path))
        link.replaceWith(element("style", style(files.get(path))));
      else link.remove();
    });
    doc.querySelectorAll("img").forEach(img => {
      const key = relative(img.getAttribute("src") || "");
      img.removeAttribute("srcset");
      img.loading = "eager";
      if (Object.hasOwn(media, key)) img.src = media[key];
      else if (!key.startsWith("data:image/")) img.replaceWith(element("span", img.alt));
    });
    doc
      .querySelectorAll("form,input")
      .forEach(control => control.setAttribute("autocomplete", "off"));
    for (const node of doc.querySelectorAll("script")) {
      const path = relative(node.getAttribute("src") || "");
      if (path && !files.has(path)) {
        node.remove();
        continue;
      }
      const script = element("script", adapt(path ? files.get(path) : node.textContent));
      if (node.type === "module") script.type = "module";
      if (node.defer) {
        doc.body.append(script);
        node.remove();
      } else node.replaceWith(script);
    }
    if (!isPage) {
      const script = element("script", adapt(files.get(name)));
      script.type = "module";
      doc.body.append(script);
    }
    if (id === 55) {
      for (const [key, name] of [
        ["prevBtn", "Previous"],
        ["nextBtn", "Next"],
        ["randomBtn", "Random"],
      ]) {
        const control = doc.getElementById(key);
        control.setAttribute("aria-label", name);
        control.title = name;
      }
    }
    const policy = doc.createElement("meta");
    policy.httpEquiv = "Content-Security-Policy";
    policy.content =
      "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; media-src data:; base-uri 'none'; form-action 'none'; connect-src 'none'; frame-src 'none'";
    const config = {
      id,
      page: name,
      pages,
      query,
      invalid: t.invalid,
      external: t.external,
      answers: el("lines").value.slice(0, 2000).split("\n").slice(0, 40),
      media: id === 25 ? media : {},
    };
    const init =
      "(" +
      window.vanillaRuntime.toString() +
      ")(" +
      JSON.stringify(config).replaceAll("<", "\\u003c") +
      ");";
    doc.head.prepend(policy, element("script", init));
    doc.head.append(
      element(
        "style",
        [
          "[hidden]{display:none!important}img,svg,video,canvas{max-width:100%}pre{white-space:pre-wrap;overflow-wrap:anywhere}",
          "input,textarea,select{max-width:100%;box-sizing:border-box}button:focus-visible,a:focus-visible{outline:3px solid #078dd0}",
          '.fa-trash:before,.fa-trash-can:before{content:"×"}.fa-spinner:before{content:"…"}',
          [6, 13, 48].includes(id)
            ? '@media(max-width:355px){main{grid-template-columns:minmax(0,1fr)}.card{min-width:0}input[type="text"]{min-width:0}ul{flex-wrap:wrap}}'
            : "",
          id === 11 ? ".listPlanets{padding-inline-end:32px}" : "",
          [14, 33].includes(id) ? "#container{max-width:100%;box-sizing:border-box}" : "",
          id === 42
            ? "@media(max-width:520px){.row{display:grid;gap:8px;white-space:normal}input{min-height:42px}}"
            : "",
          "@media(max-width:520px){html{overflow-wrap:anywhere}body{margin-inline:auto;max-width:100%;box-sizing:border-box}}",
          "@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}",
        ].join("\n")
      )
    );
    return "<!doctype html>" + doc.documentElement.outerHTML;
  }

  async function run(query = "") {
    stop();
    describe();
    const current = item(),
      own = revision;
    status("wait");
    try {
      const [files, media] = await Promise.all([
        verified(current, lab.value),
        current.media ? read(root + current.media) : {},
      ]);
      if (own !== revision) return;
      const html = assemble(current, files, media, query);
      frame = document.createElement("iframe");
      frame.setAttribute("sandbox", "allow-scripts");
      frame.referrerPolicy = "no-referrer";
      frame.title = current.title + " · " + page.value;
      frame.addEventListener(
        "load",
        () => {
          if (own === revision) status("ready");
        },
        { once: true }
      );
      frame.srcdoc = html;
      el("view").hidden = current.mode === "console";
      el("trace").hidden = current.mode !== "console";
      el("view").append(frame);
      el("stop").hidden = false;
    } catch (error) {
      if (own === revision) status("failed");
      console.error(error);
    }
  }
  window.addEventListener("message", event => {
    if (!frame || event.source !== frame.contentWindow || event.origin !== "null") return;
    const message = event.data;
    if (!message || message.channel !== "vanilla-v1" || typeof message.value !== "string") return;
    const { kind, value, search } = message;
    if (kind === "page" && item().pages.includes(value) && typeof search === "string") {
      page.value = value;
      run(search.slice(0, 2000));
    } else if (kind === "clear") el("log").textContent = "";
    else if (kind === "log" || kind === "error") {
      el("trace").hidden = false;
      el("log").append((kind === "error" ? "⚠ " : "") + value.slice(0, 5000) + "\n");
    }
  });
  async function start() {
    localize();
    status("wait");
    const [manifest, records] = await Promise.all([
      read(root + "manifest.json"),
      read("lessons.json"),
    ]);
    data = manifest.items;
    source = new Map(records);
    for (const path of Object.keys(data)) lab.add(new Option(data[path].title, path));
    const requested = params.get("folder")?.replace(/\/+$/, "");
    if (requested && !Object.hasOwn(data, requested)) {
      status("failed");
      return;
    }
    if (requested) lab.value = requested;
    localize();
    lang.onchange = () => {
      localize();
      describe();
    };
    lab.onchange = () => choose();
    page.onchange = el("run").onclick = () => run();
    el("stop").onclick = stop;
    el("run").disabled = false;
    await choose(params.get("page"));
  }
  start().catch(error => {
    status("failed");
    console.error(error);
  });
})();
