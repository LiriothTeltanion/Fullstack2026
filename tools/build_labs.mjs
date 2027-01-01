// Compile a closed list of original modules for static hosting. No source code
// is accepted from the URL. The URL only selects a registered folder.
import { build } from "esbuild";
import {
  mkdirSync,
  readFileSync,
  copyFileSync,
  readdirSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { resolve, join, basename, dirname } from "node:path";
const root = process.cwd(),
  data = resolve("assets/course/lab");
const manifest = JSON.parse(readFileSync(join(data, "manifest.json"), "utf8"));
const out = join(data, "runtime"),
  pg = join(out, "pg");
mkdirSync(pg, { recursive: true });
const pgPackage = resolve("node_modules/@electric-sql/pglite");
for (const f of readdirSync(join(pgPackage, "dist")))
  if (/\.(?:js|wasm|data)$/.test(f)) copyFileSync(join(pgPackage, "dist", f), join(pg, f));
copyFileSync(join(pgPackage, "LICENSE"), join(pg, "LICENSE.txt"));
copyFileSync("node_modules/sql.js/dist/sql-wasm-browser.wasm", join(out, "sql-wasm-browser.wasm"));
const folders = Object.fromEntries(
  Object.entries(manifest).map(([dir, meta]) => [meta.key, "./" + dir + "/"])
);
const pages = {
  text: 'export {digitsIn,isPracticeFullName,datePair,postTitles} from "@text/practice.js";',
  console:
    'export {greeting} from "@console/greet.js";export {cityWeather} from "@console/weather.js";',
  calendar: 'export * from "@calendar/calendar.js";',
  greet: 'import x from "@combine/greeting.js";export const greet=x.greet;',
  shop: 'import x from "@shop/shop.js";import products from "@shop/products.js";export const find=x.findProductByName;export {products};',
  ages: 'export {people} from "@ages/data.js";export {averageAge} from "@ages/app.js";',
  files: 'import api from "@files/fileManager.js";export {api};',
  todos: 'export {TodoList} from "@todos/todo.js";',
  math: 'import x from "@math/math.js";import sortBy from "lodash/sortBy";import uniq from "lodash/uniq";export const compute=nums=>{const sorted=sortBy(uniq(nums));return {sorted,sum:sorted.reduce(x.add,0),product:sorted.reduce(x.multiply,1)};};',
  copy: 'export * from "./tools/lab/storage.js";',
  combine:
    'import x from "@combine/greeting.js";import y from "@combine/read-file.js";import z from "@combine/colorful-message.js";export {writeFile} from "./tools/lab/storage.js";export const greet=x.greet,read=y.readAndPrint,color=z.showColorfulMessage;',
  colors: 'import x from "@combine/colorful-message.js";export const color=x.showColorfulMessage;',
  chalk:
    'import chalk from "chalk";export {chalk};export const sample=()=>import("@chalk/app.js");',
  blog: 'import {createApp} from "@blog/app.js";export const app=createApp();',
  express:
    'import {createPracticeApi} from "@express/express-practice.js";export const app=createPracticeApi();',
  emoji: 'export * from "@emoji/game.js";',
  routes: 'export {app} from "@routes/server.js";',
  middleware: 'export {app} from "@middleware/server.js";',
  greeting: 'import {createApp} from "@greeting/app.js";export const app=createApp();',
  quiz: 'export * from "@quiz/data/questions.js";',
  taskdesk: 'export {default as app} from "@taskdesk/app.js";',
  territory: 'export * from "@territory/game/Game.js";',
  notes: 'export {app} from "@notes/server.js";',
  tasks: 'export {default as app} from "@tasks/app.js";',
  session: 'export {default as app} from "@session/app.js";',
  sales:
    'import {createDashboard} from "@sales/app.js";export const {app}=createDashboard(":memory:");',
  register: 'export {default as hash} from "bcryptjs";',
};
const aliases = {
  express: "transport",
  axios: "fixtures",
  jsonwebtoken: "temporary",
  "node:crypto": "temporary",
  "node:sqlite": "sqlite",
  ...Object.fromEntries(
    [
      "fs",
      "fs/promises",
      "path",
      "url",
      "node:fs",
      "node:fs/promises",
      "node:path",
      "node:url",
    ].map(k => [k, "storage"])
  ),
};
const adapters = {
  name: "course-browser",
  setup(b) {
    b.onResolve({ filter: /.*/ }, ({ path }) => {
      if (Object.hasOwn(aliases, path))
        return { path: resolve("tools/lab/" + aliases[path] + ".js") };
      if (
        [
          "supports-color",
          "express-rate-limit",
          "cookie-parser",
          "@faker-js/faker",
          "dotenv/config",
        ].includes(path)
      )
        return { path, namespace: "local" };
    });
    b.onLoad({ filter: /.*/, namespace: "local" }, ({ path }) => {
      // Only the four exported text operations are built. The random-person
      // generator does not participate in this exercise's browser entry point.
      const contents =
        path === "supports-color"
          ? "module.exports={stdout:{level:2},stderr:{level:2}}"
          : path === "@faker-js/faker"
            ? "export const faker={};"
            : path === "express-rate-limit"
              ? "export const rateLimit=()=> (req,res,next)=>next();export default rateLimit;"
              : "export default ()=> (req,res,next)=>next();";
      return { contents };
    });
    b.onLoad({ filter: /Week.*\.js$/ }, ({ path }) => {
      let contents = readFileSync(path, "utf8");
      // The original CommonJS exercise expects Chalk 4's callable export.
      // The browser bundle uses Chalk 6, which exposes that API as its default.
      if (path === resolve(folders.combine, "colorful-message.js") || path === resolve(folders.chalk, "app.js"))
        contents = contents.replace('require("chalk")', 'require("chalk").default');
      if (
        ["routes", "middleware", "notes"].some(key => resolve(folders[key], "server.js") === path)
      )
        contents += "\nexport {app};";
      if (path === resolve(folders.ages, "app.js")) contents += "\nexport {averageAge};";
      // Web Crypto is async. Keep the original controller logic and await it.
      if (["authController.js", "verifyToken.js", "account-routes.js"].includes(basename(path)))
        contents = contents
          .replace(/function (tokens|refresh|logout|verifyToken)\(/g, "async function $1(")
          .replace(/= tokens\(/g, "= await tokens(")
          .replace(/jwt\.(verify|sign)\(/g, "await jwt.$1(")
          .replace('"/profile", accountLimit, (req', '"/profile", accountLimit, async (req');
      return { contents, loader: "js", resolveDir: dirname(path) };
    });
  },
};
const inputs = new Set();
for (const [key, source] of Object.entries(pages)) {
  const contents = source.replace(/@([a-z]+)\//g, (_, name) => folders[name]);
  const result = await build({
    stdin: { contents, resolveDir: root, sourcefile: key + ".js" },
    outfile: join(out, key + ".js"),
    platform: "browser",
    bundle: true,
    format: "esm",
    minify: true,
    metafile: true,
    legalComments: "inline",
    target: "es2022",
    plugins: [adapters],
    alias: { bcrypt: "bcryptjs" },
    define: { __dirname: '"/lab"', "process.env.NODE_ENV": '"development"' },
    banner: {
      js: 'const process={env:{AUTH_DB_FILE:":memory:",JWT_SECRET:crypto.randomUUID()+crypto.randomUUID(),API_KEY:"class-demo"}};',
    },
    inject: [resolve("tools/lab/buffer.js")],
  });
  for (const p of Object.keys(result.metafile.inputs))
    if (p.startsWith("node_modules/")) inputs.add(p);
}
const packages = new Set(["node_modules/@electric-sql/pglite", "node_modules/sql.js"]);
for (const path of inputs) {
  let folder = dirname(path);
  while (folder !== "." && !existsSync(join(folder, "package.json"))) folder = dirname(folder);
  if (folder !== ".") packages.add(folder);
}
const notices = [];
for (const folder of [...packages].sort()) {
  const meta = JSON.parse(readFileSync(join(folder, "package.json"), "utf8"));
  if (!meta.name) continue;
  const license = readdirSync(folder).find(f => /^licen[cs]e(\.txt|\.md)?$/i.test(f));
  notices.push(
    [
      meta.name + " " + meta.version,
      meta.license || "",
      license
        ? readFileSync(join(folder, license), "utf8")
        : "https://www.npmjs.com/package/" + meta.name,
    ].join("\n")
  );
}
writeFileSync(join(out, "NOTICE.txt"), notices.join("\n\n---\n\n"));
console.log(Object.keys(pages).length, "entry points built. PostgreSQL and SQLite runtimes ready.");
