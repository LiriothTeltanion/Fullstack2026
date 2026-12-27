/** Offline build of the client exercises. Only the generated react/ directory is served. */
const fs = require("node:fs"),
  path = require("node:path"),
  esbuild = require("esbuild"),
  crypto = require("node:crypto");
const file = (...p) => path.join(...p),
  read = p => fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""),
  write = (f, s) => {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, s);
  };
const arg = (key, def) =>
  process.argv.includes(key) ? path.resolve(process.argv[process.argv.indexOf(key) + 1]) : def;
const repo = arg("--repo", path.resolve(__dirname, "../.."));
const out = path.join(arg("--out", path.resolve(__dirname, "dist")), "react");
const run = file(__dirname, "runtime"),
  plan = JSON.parse(read(file(__dirname, "plan.json"))),
  manifest = {};
const groups = { 18: {}, 19: {} },
  pkgLicense = new Set(),
  extraFiles = [];
const escape = s =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const fixtures = new Set([
  32, 33, 35, 36, 38, 41, 43, 46, 55, 56, 57, 66, 71, 75, 76, 77, 78, 79, 80, 81, 82, 84, 85, 86,
  87,
]);
const paint = (dir, name) => file(out, dir, name);
const policy =
  "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; form-action 'none'; base-uri 'none'";
function page(item, bundle, ts = false, aside = "") {
  const id = item.id,
    dir = item.slug,
    html = ts ? read(file(run, "editor.html")) : '<div id="root"></div>';
  const css = ts ? "../common/editor.css" : bundle + ".css";
  const title = escape(item.title);
  const head =
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '"><title>' +
    title +
    ' · Fullstack</title><link rel="icon" href="data:,"><link rel="stylesheet" href="../common/lab.css">' +
    (fs.existsSync(paint(dir, css)) ? '<link rel="stylesheet" href="' + css + '">' : "") +
    "</head>";
  const badge = ts
    ? "TypeScript · editable examples"
    : [75, 76, 78, 84, 86].includes(id)
      ? "Practice mode · use invented details only. No account or purchase is created."
      : id === 85
        ? "Coordinate preview · local grid, no live tiles"
        : fixtures.has(id)
          ? "Local examples · simulated data and requests"
          : "Running locally";
  const body =
    '<body><aside class="fs-strip" aria-label="Exercise information"><a href="../../index.html">← All exercises</a><span>' +
    badge +
    "</span>" +
    aside +
    '<a href="../../code.html?folder=' +
    encodeURIComponent(item.path) +
    '">Browse files</a><a href="../common/LICENSES.txt">Licenses</a></aside>' +
    html;
  const scripts = ts
    ? '<script src="source.js"></script><script src="../common/editor.js"></script>'
    : '<script data-id="' +
      id +
      '" src="../common/bridge.js"></script><script type="module" src="' +
      bundle +
      '.js"></script>';
  return head + body + scripts + "</body></html>";
}
function encodeData(x) {
  return JSON.stringify(x).replaceAll("<", "\\u003c");
}
function tsPage(item) {
  const src = {};
  for (const rel of item.sources) src[rel] = read(file(repo, item.path, rel));
  if (item.id === 74) src["run.ts"] = read(file(run, "accounts.ts"));
  const selected =
    item.id === 74
      ? "run.ts"
      : item.id === 10
        ? "ClassExamples.ts"
        : item.id === 11
          ? "class-exercises.demo.ts"
          : item.sources[0];
  write(
    paint(item.slug, "source.js"),
    "window.lesson=" + encodeData({ title: item.title, src, selected }) + ";"
  );
  const back = item.id === 17 ? '<a href="index.html">Redux counter</a>' : "";
  write(
    paint(item.slug, item.id === 17 ? "typescript.html" : "index.html"),
    page(item, "", true, back)
  );
}
function licenseFiles() {
  const base = file(__dirname, "node_modules"),
    list = [];
  function visit(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (!e.isDirectory() || e.name.startsWith(".")) continue;
      const sub = file(dir, e.name);
      if (e.name.startsWith("@")) {
        visit(sub);
        continue;
      }
      if (fs.existsSync(file(sub, "package.json"))) {
        const meta = JSON.parse(read(file(sub, "package.json")));
        const docs = fs
          .readdirSync(sub)
          .filter(
            x =>
              /^(?:licen[sc]e|notice|copying)(?:\.[\w.]+)?$/i.test(x) &&
              fs.statSync(file(sub, x)).isFile()
          );
        list.push(
          "\n\n" +
            meta.name +
            " " +
            meta.version +
            "\n" +
            String(meta.license || "See package") +
            "\n" +
            docs.map(d => read(file(sub, d))).join("\n")
        );
      }
      if (fs.existsSync(file(sub, "node_modules"))) visit(file(sub, "node_modules"));
    }
  }
  visit(base);
  write(file(out, "common/LICENSES.txt"), read(file(repo, "LICENSE")) + list.sort().join(""));
}
function plugin(major) {
  const own = path.resolve(__dirname, "node_modules");
  return {
    name: "scoped-classroom",
    setup(b) {
      b.onLoad({ filter: /\.json$/ }, args => {
        if (args.suffix === "?raw") return { loader: "text", contents: read(args.path) };
        if (args.path.endsWith("complexData.json"))
          return {
            loader: "json",
            contents: read(args.path).replace(
              /https:\/\/placehold\.co[^"]+/g,
              "../common/scene-0.svg"
            ),
          };
      });
      b.onResolve({ filter: /^@react-google-maps\/api$/ }, () => ({ path: file(run, "map.jsx") }));
      b.onResolve({ filter: /^(react(?:-dom)?(?:\/.*)?|scheduler(?:\/.*)?)$/ }, ({ path: p }) => {
        let spec = p;
        if (major === 18)
          spec = p
            .replace(/^react-dom(?=\/|$)/, "react-dom18")
            .replace(/^react(?=\/|$)/, "react18")
            .replace(/^scheduler(?=\/|$)/, "scheduler18");
        return { path: require.resolve(spec, { paths: [__dirname] }) };
      });
      b.onResolve({ filter: /^[^./]/ }, args => {
        if (!args.importer.startsWith(repo)) return;
        const p = args.path;
        if (p === "styled-components")
          return { path: file(own, "styled-components/dist/styled-components.browser.esm.js") };
        if (p === "react-router-dom") {
          const it = plan.find(x => args.importer.startsWith(x.folder + path.sep));
          if (it?.router6) return { path: require.resolve("router6", { paths: [__dirname] }) };
        }
        try {
          return { path: require.resolve(p, { paths: [__dirname] }) };
        } catch {
          return;
        }
      });
      b.onLoad({ filter: /\.[jt]sx?$/ }, args => {
        if (!args.path.startsWith(repo + path.sep)) return;
        const it = plan.find(x => args.path.startsWith(x.folder + path.sep)),
          id = it?.id;
        let s = read(args.path).replace(/\bBrowserRouter\b/g, "HashRouter");
        if (id === 20 && args.path.endsWith("App.jsx") && s.includes("celebrities.map(person")) {
          s =
            'import { useState as useGalleryFilter } from "react";\n' +
            s
              .replace(
                "export default function App() {",
                'export default function App() { const [filter,change]=useGalleryFilter("");'
              )
              .replace(
                '<div className="row g-3">',
                '<label className="mb-3">Filter these cards <input className="form-control" type="search" value={filter} onChange={e=>change(e.currentTarget.value)} /></label><div className="row g-3">'
              )
              .replace(
                "celebrities.map(person",
                "celebrities.filter(person=>person.name.toLowerCase().includes(filter.toLowerCase())).map(person"
              );
        }
        if (id === 19 && args.path.endsWith("Exercise.jsx"))
          s = s
            .replace(
              "event => event.preventDefault()",
              'event => {event.preventDefault();this.setState({preview:event.currentTarget.querySelector("input").value})}'
            )
            .replace("</form>", '<output aria-live="polite">{this.state?.preview}</output></form>');
        if (id === 19) s = s.replace('src="/atom.svg"', 'src="./atom.svg"');
        if (id === 33)
          s = s
            .replace("Sent. Status", "Local simulation. Status")
            .replace("Check webhook.site.", "No external request was made.");
        if (id === 80)
          s = s.replace(
            "It's saved in PostgreSQL.",
            "This preview keeps examples in memory until reload."
          );
        if (id === 77)
          s = s.replace(
            "React talks to Express, Express talks to PostgreSQL.",
            "This preview uses in-memory items in place of Express and PostgreSQL."
          );
        if (id === 79)
          s = s.replace(
            "React on a Render static site · Express on a Render web service",
            "React client · simulated service in this browser"
          );
        if (id === 75 && args.path.endsWith("navigation.tsx")) {
          s = s
            .replace(
              "window.location.pathname + window.location.search",
              'window.location.hash.slice(1) || "/stories"'
            )
            .replace('({}, "", path)', '({}, "", "#"+path)')
            .replace("href={href}", 'href={"#"+href}');
        }
        if (id === 81)
          s = s
            .replace(
              /https:\/\/(?:i\.imgflip\.com|www\.pngall\.com)[^"']+/g,
              "../common/scene-0.svg"
            )
            .replace(
              'template.url.startsWith("https://")',
              'template.url.startsWith("../common/")'
            );
        if (id === 33) s = s.replace(/https:\/\/placehold\.co[^"' ]+/g, "../common/scene-1.svg");
        if (id === 73) s = s.replaceAll("â˜…", "★").replaceAll("â˜†", "☆");
        if (id === 81) s = s.replace('"/assets/', '"./assets/');
        if (id === 46)
          s = s.replace(
            'url.protocol === "https:" || url.protocol === "http:"',
            'url.protocol === "https:" || url.protocol === "http:"'
          );
        const ext = path.extname(args.path).slice(1);
        return {
          contents: s,
          loader: ext === "js" ? "jsx" : ext,
          resolveDir: path.dirname(args.path),
        };
      });
    },
  };
}
async function main() {
  fs.mkdirSync(file(out, "common"), { recursive: true });
  for (const f of ["editor.css", "lab.css", "bridge.js"])
    write(file(out, "common", f), read(file(run, f)));
  for (let k = 0; k < 6; k++) {
    const palettes = [
      ["#f5ac6e", "#53395b", "#302d5c"],
      ["#50b8b5", "#103f55", "#11263e"],
      ["#e5a3be", "#725781", "#342844"],
      ["#92c985", "#31544a", "#183f47"],
      ["#8aaced", "#3d5165", "#202a44"],
      ["#e2ba82", "#7d6668", "#503957"],
    ];
    const [a, b, c] = palettes[k],
      x = 110 + k * 87;
    write(
      file(out, "common", "scene-" + k + ".svg"),
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 480"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="' +
        b +
        '"/><stop offset="1" stop-color="' +
        a +
        '"/></linearGradient></defs><path fill="url(#a)" d="M0 0h720v480H0z"/><circle fill="#ffddac" cx="' +
        x +
        '" cy="166" r="72"/><path fill="' +
        b +
        '" d="M0 296L160 175 322 294 496 130 720 328V480H0Z"/><path fill="' +
        c +
        '" d="M0 314Q174 239 355 326T720 290V480H0Z"/><path fill="' +
        a +
        '" opacity=".6" d="M0 371H720L410 394 555 422 232 435 305 408Z"/></svg>'
    );
  }
  for (const it of plan) {
    it.folder = path.resolve(repo, it.path);
    if (!it.folder.startsWith(repo + path.sep)) throw Error("Invalid path");
    it.slug = "lab-" + String(it.id + 1).padStart(2, "0");
    const mode = it.id === 74 ? "partial" : fixtures.has(it.id) ? "fixture" : "local";
    const note =
      it.id === 74
        ? "Run the actual validation rules and in-memory user store. HTTP, cookies and JWTs require the server."
        : it.id === 85
          ? "Use the original form and validation with a local coordinate grid."
          : mode === "fixture"
            ? "Original client with local examples and simulated API responses. Use sample values only."
            : it.kind === "typescript"
              ? "Edit and run the original TypeScript examples in a browser worker."
              : "Original client compiled for the browser.";
    manifest[it.path] = { demo: "react/" + it.slug + "/index.html", kind: it.kind, mode, note };
    if (it.kind === "typescript" || it.id === 17) tsPage(it);
    if (it.kind === "typescript") continue;
    const entry = file(it.folder, it.entry),
      base = path.resolve(path.dirname(entry), "..");
    const pkg = JSON.parse(read(file(base, "package.json")));
    const major = /18\./.test(pkg.dependencies.react) ? 18 : 19;
    it.router6 = /6\./.test(pkg.dependencies["react-router-dom"] || "");
    groups[major][it.slug + "/app"] = entry;
    if (it.id === 73) groups[major][it.slug + "/alt"] = file(base, "src/main.tsx");
    const pub = file(base, "public");
    if (fs.existsSync(pub))
      fs.cpSync(pub, file(out, it.slug), {
        recursive: true,
        filter: p => fs.statSync(p).isDirectory() || /\.(?:json|svg|jpg|png|webp|woff2)$/i.test(p),
      });
  }
  const products = file(repo, plan.find(x => x.id === 86).path, "server/catalog.js");
  const catalog = read(products).replace(/https?:\/\/[^"'\s]+/g, "../common/scene-1.svg");
  write(file(out, "common/catalog.js"), catalog);
  write(
    file(out, "common/tips.js"),
    read(file(repo, plan.find(x => x.id === 79).path, "server/data/tips.js"))
  );
  const orders = read(file(repo, plan.find(x => x.id === 86).path, "server/orders.js"));
  const rule = orders.slice(
    orders.indexOf("export function validateOrder("),
    orders.indexOf("export function createOrderStore(")
  );
  if (!rule.includes("amountCents"))
    throw Error("Bookstore order validator changed. Check the browser adapter.");
  write(file(out, "common/order-check.js"), "import {books} from './catalog.js';\n" + rule);
  const basic = {
    bundle: true,
    logLevel: "silent",
    target: "es2021",
    minify: true,
    legalComments: "inline",
    charset: "utf8",
    nodePaths: [file(__dirname, "node_modules")],
  };
  for (const major of [18, 19])
    await esbuild.build({
      ...basic,
      entryPoints: groups[major],
      outdir: out,
      chunkNames: "shared/" + major + "-[hash]",
      assetNames: "common/[hash]",
      format: "esm",
      splitting: true,
      jsx: "automatic",
      define: {
        "process.env.NODE_ENV": '"production"',
        "import.meta.env": JSON.stringify({
          BASE_URL: "./",
          VITE_PEXELS_API_KEY: "example",
          VITE_GOOGLE_MAPS_API_KEY: "local-grid",
          VITE_WEBHOOK_URL: "/demo/webhook",
        }),
      },
      plugins: [plugin(major)],
      loader: { ".svg": "file", ".jpg": "file", ".png": "file", ".woff2": "file" },
    });
  await esbuild.build({
    ...basic,
    entryPoints: [file(run, "editor.js")],
    alias: { path: "path-browserify" },
    define: { "process.env.NODE_ENV": '"production"' },
    outfile: file(out, "common/editor.js"),
  });
  for (const it of plan.filter(x => x.kind === "react")) {
    const aside =
      it.id === 87
        ? '<label>Sample vehicles <select id="fleet">' +
          [2, 4, 6, 8].map(n => '<option value="' + n + '">' + n + "</option>").join("") +
          "</select></label>"
        : it.id === 17
          ? '<a href="typescript.html">TypeScript practice</a>'
          : it.id === 73
            ? '<a href="alt.html">React version</a>'
            : "";
    write(paint(it.slug, "index.html"), page(it, "app", false, aside));
    if (it.id === 73)
      write(
        paint(it.slug, "alt.html"),
        page(it, "alt", false, '<a href="index.html">TypeScript version</a>')
      );
  }
  licenseFiles();
  write(file(__dirname, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log("Client demos built:", Object.keys(manifest).length);
}
main().catch(e => {
  console.error(
    (e.errors || [])
      .slice(0, 30)
      .map(x => [x.location?.file, x.text])
      .join("\n") || String(e)
  );
  process.exitCode = 1;
});
