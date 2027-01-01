// Captures the picture on each exercise card from the exercise itself, running.
//
//   npm ci --prefix tools/previews && npm run demos:build
//   node tools/previews/capture.mjs                 every exercise
//   node tools/previews/capture.mjs Week1Python     only folders that contain the text
//
// Each exercise is started the way a visitor starts it, then its entry in steps/ plays the
// inputs and frames the result. Nothing is drawn or retouched: a page that reports an error
// stops the run, so a failed exercise can never end up behind a good-looking picture.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SIZE = { width: 720, height: 450 };
const CLIP = { width: 480, height: 300 };
const TYPES = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
};

/** Serve the built site on a free local port. */
export function serve(root = ROOT) {
  const server = http.createServer((request, response) => {
    const name = decodeURIComponent(new URL(request.url, "http://x").pathname);
    const file = path.join(root, name.endsWith("/") ? name + "index.html" : name);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      "content-type": TYPES[path.extname(file)] ?? "application/octet-stream",
    });
    fs.createReadStream(file).pipe(response);
  });
  return new Promise(done => server.listen(0, "127.0.0.1", () => done(server)));
}

/** All step files merged into one registry, keyed by exercise folder. */
export async function loadSteps(dir = path.join(import.meta.dirname, "steps")) {
  const steps = {};
  const wanted = file => file.endsWith(".mjs") && file.startsWith(process.env.STEPS ?? "");
  for (const name of fs.readdirSync(dir).filter(wanted).sort()) {
    const module = await import(pathToFileURL(path.join(dir, name)));
    for (const [folder, step] of Object.entries(module.default)) {
      if (steps[folder]) throw new Error(`Two step entries for ${folder}`);
      steps[folder] = step;
    }
  }
  return steps;
}

const text = (page, id) => page.locator("#" + id).textContent();

/**
 * One entry per kind of exercise page. `start` runs the exercise and resolves only once the
 * page itself says it finished; `target` is the element that the picture is framed on.
 */
const KINDS = {
  python: {
    width: 430,
    target: ".screen",
    async start(page, step) {
      await page.waitForFunction(() => !document.getElementById("run").disabled);
      if (step.input !== undefined) await page.fill("#answers", step.input);
      await page.click("#run");
      await page.waitForFunction(
        () => ["done", "error"].includes(document.body.dataset.state),
        null,
        { timeout: 60000 }
      );
      if ((await page.evaluate(() => document.body.dataset.state)) !== "done")
        throw new Error(await text(page, "output"));
      return page;
    },
    async scroll(page, step) {
      await page.evaluate(line => {
        const output = document.getElementById("output");
        const at = output.textContent.indexOf(line);
        if (at < 0) throw new Error("No output line with: " + line);
        const range = document.createRange();
        const start = output.textContent.lastIndexOf("\n", at) + 1;
        range.setStart(output.firstChild, start);
        range.setEnd(output.firstChild, start + 1);
        const screen = output.parentElement;
        screen.scrollTop +=
          range.getBoundingClientRect().top - screen.getBoundingClientRect().top - 14;
      }, step.find);
    },
  },
  web: {
    width: 960,
    target: "#view iframe",
    consoleTarget: "#trace",
    async start(page, step) {
      const settled = () =>
        page.waitForFunction(() =>
          ["ready", "failed"].includes(document.getElementById("status").dataset.state)
        );
      await settled();
      if (step.page) {
        await page.selectOption("#page", step.page);
        await settled();
      }
      if (step.input !== undefined) {
        await page.evaluate(value => {
          document.getElementById("lines").value = value;
        }, step.input);
        await page.click("#run");
        await settled();
      }
      if ((await page.locator("#status").getAttribute("data-state")) !== "ready")
        throw new Error(await text(page, "status"));
      await page.waitForTimeout(400);
      const handle = await page.$("#view iframe");
      return handle.contentFrame();
    },
    async scroll(page, step) {
      await page.evaluate(line => {
        const log = document.getElementById("log");
        const lines = log.textContent.split("\n");
        const at = lines.findIndex(entry => entry.includes(line));
        if (at < 0) throw new Error("No console line with: " + line);
        const height = parseFloat(getComputedStyle(log).lineHeight);
        log.style.maxHeight = "none";
        log.parentElement.dataset.offset = String(at * height);
      }, step.find);
    },
  },
  typescript: {
    width: 460,
    target: "#output",
    async start(page) {
      await page.click("#run");
      await page.waitForFunction(() => {
        const state = document.getElementById("state").textContent;
        return state && !/running/i.test(state);
      });
      return page;
    },
    async scroll(page, step) {
      await KINDS.python.scroll(page, step);
    },
  },
  react: {
    width: 960,
    target: ".fs-strip",
    below: true,
    async start(page) {
      await page.waitForFunction(() => document.getElementById("root").childElementCount > 0);
      await page.waitForTimeout(500);
      return page;
    },
  },
  lab: {
    width: 560,
    target: "#result",
    async start(page) {
      await page.waitForFunction(
        () =>
          document.body.dataset.ready || document.getElementById("status").dataset.error === "true"
      );
      const sql = page.getByRole("button", { name: "Run SQL" });
      if (await sql.count()) {
        await sql.click();
        await page.waitForFunction(
          () => /statements|Check input/.test(document.getElementById("status").textContent),
          null,
          { timeout: 60000 }
        );
      }
      return page;
    },
  },
};

/** The kind comes from the demo registry entry, for example `{ href, label: "TypeScript" }`. */
export function kindOf({ href, label }) {
  if (href.startsWith("python-demo/")) return "python";
  if (href.startsWith("vanilla.html")) return "web";
  if (href.startsWith("lab.html")) return "lab";
  return label.startsWith("TypeScript") ? "typescript" : "react";
}

/** Run one exercise and return its still (and its clip, when the steps film one). */
export async function capture(browser, base, demo, step) {
  const kind = KINDS[kindOf(demo)];
  const [viewWidth, viewHeight] = step.viewport ?? [1100, 900];
  const context = await browser.newContext({
    viewport: { width: viewWidth, height: viewHeight },
    deviceScaleFactor: 2,
    colorScheme: "dark",
    locale: "en-GB",
    timezoneId: "Asia/Jerusalem",
  });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("dialog", dialog => dialog.accept(step.prompt ?? ""));
  try {
    await page.goto(base + demo.href, { waitUntil: "load" });
    const app = await kind.start(page, step);
    const width = step.width ?? kind.width;
    const height = width / 1.6;
    const isConsole =
      kind.consoleTarget &&
      (step.console ||
        !(await page
          .locator("#view")
          .isVisible()
          .catch(() => false)));
    const target = step.target ?? (isConsole ? kind.consoleTarget : kind.target);
    const area = async () => {
      const box = await page.locator(target).first().boundingBox();
      const shift = Number((await page.locator(target).first().getAttribute("data-offset")) ?? 0);
      const [dx, dy] = step.offset ?? [0, 0];
      const scroll = await page.evaluate(() => [scrollX, scrollY]);
      return {
        x: Math.max(0, box.x + scroll[0] + dx),
        y: Math.max(
          0,
          box.y + scroll[1] + dy + shift + (kind.below && !step.target ? box.height : 0)
        ),
        width,
        height,
      };
    };
    const shot = async () =>
      page.screenshot({ clip: await area(), fullPage: true, animations: "allow" });
    const frames = [];
    const frame = async (delay = 700) => {
      frames.push({ image: await shot(), delay });
    };
    if (step.find) await kind.scroll(page, step);
    if (step.run) await step.run({ page, app, frame });
    if (errors.length && !step.expectsError) throw new Error(errors.join("; "));
    const still = await sharp(await shot())
      .resize(SIZE)
      .webp({ quality: step.quality ?? 78, effort: 6 })
      .toBuffer();
    let clip;
    if (frames.length) {
      const small = await Promise.all(
        frames.map(({ image }) => sharp(image).resize(CLIP).png().toBuffer())
      );
      clip = await sharp(small, { join: { animated: true } })
        .webp({ quality: 58, effort: 6, loop: 0, delay: frames.map(entry => entry.delay) })
        .toBuffer();
    }
    return { still, clip };
  } finally {
    await context.close();
  }
}

export const launch = () =>
  chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH, args: ["--no-sandbox", "--hide-scrollbars"] }
      : { channel: "chrome", args: ["--hide-scrollbars"] }
  );

if (process.argv[1] === import.meta.filename) {
  const only = process.argv[2] ?? "";
  const out = process.env.PREVIEW_OUT ?? path.join(ROOT, "assets/course/previews");
  const demos = JSON.parse(fs.readFileSync(path.join(ROOT, "assets/course/demos.json"), "utf8"));
  const steps = await loadSteps();
  const queue = Object.keys(demos).filter(folder => folder.includes(only) && steps[folder]);
  const total = queue.length;
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await launch();
  const failed = [];
  fs.mkdirSync(out, { recursive: true });
  const art = JSON.parse(fs.readFileSync(path.join(ROOT, "assets/course/art.json"), "utf8"));
  const worker = async () => {
    while (queue.length) {
      const folder = queue.shift();
      try {
        const { still, clip } = await capture(browser, base, demos[folder], steps[folder]);
        fs.writeFileSync(path.join(out, art[folder].id + ".webp"), still);
        if (clip) fs.writeFileSync(path.join(out, art[folder].id + ".clip.webp"), clip);
        console.log(
          `ok   ${folder}  ${still.length >> 10} KB${clip ? ` + clip ${clip.length >> 10} KB` : ""}`
        );
      } catch (error) {
        failed.push(folder);
        console.log(`FAIL ${folder}: ${error.message.split("\n").slice(0, 3).join(" ")}`);
      }
    }
  };
  await Promise.all(Array.from({ length: Number(process.env.JOBS ?? 3) }, worker));
  await browser.close();
  server.close();
  console.log(`${total - failed.length} of ${total} captured`);
  process.exitCode = failed.length ? 1 : 0;
}
