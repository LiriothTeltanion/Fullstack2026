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
import { createRecorder } from "./record.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const SIZE = { width: 720, height: 450 };
const PREVIEWS = path.join(ROOT, "assets/course/previews");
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

const TRAVEL = 800;
const sleep = ms => new Promise(done => setTimeout(done, Math.max(0, ms)));
const text = (page, id) => page.locator("#" + id).textContent();

/**
 * One entry per kind of exercise page. `start` runs the exercise and resolves only once the
 * page itself says it finished; `target` is the element that the picture is framed on.
 */
const KINDS = {
  python: {
    width: 430,
    target: ".screen",
    text: ".screen",
    started: page => page.waitForFunction(() => document.getElementById("run").disabled),
    finished: page =>
      page.waitForFunction(
        () =>
          ["done", "error"].includes(document.body.dataset.state) &&
          !document.getElementById("run").disabled,
        null,
        { timeout: 60000 }
      ),
    async start(page, step) {
      await page.waitForFunction(() => !document.getElementById("run").disabled);
      if (step.input !== undefined) await page.fill("#answers", step.input);
      await page.click("#run");
      await KINDS.python.finished(page);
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
    text: "#log",
    finished: page =>
      page.waitForFunction(() =>
        ["ready", "failed"].includes(document.getElementById("status").dataset.state)
      ),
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
    text: "#output",
    finished: page =>
      page.waitForFunction(() => {
        const state = document.getElementById("state").textContent;
        return state && !/running/i.test(state);
      }),
    async start(page) {
      await page.click("#run");
      await KINDS.typescript.finished(page);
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
      if (await KINDS.lab.query(page).count()) await KINDS.lab.rerun(page);
      return page;
    },
    query: page => page.getByRole("button", { name: "Run SQL" }),
    async rerun(page) {
      await KINDS.lab.query(page).click();
      await page.waitForFunction(
        () =>
          !/statements|Check input/.test(document.getElementById("status").textContent) ||
          document.querySelector("#result").childElementCount > 0
      );
      await page.waitForFunction(
        () => /statements|Check input/.test(document.getElementById("status").textContent),
        null,
        { timeout: 60000 }
      );
    },
  },
};

/** An area of the page as the recorder needs it, with its position in the window. */
async function place(page, box) {
  const [x, y, width, height] = await page.evaluate(() => [
    scrollX,
    scrollY,
    innerWidth,
    innerHeight,
  ]);
  const viewX = box.x - x;
  const viewY = box.y - y;
  const inside =
    viewX >= 0 && viewY >= 0 && viewX + box.width <= width && viewY + box.height <= height;
  return { ...box, viewX, viewY, beyond: !inside };
}

/** A place in the window as a place in the page. */
async function inPage(page, { x, y }) {
  const scroll = await page.evaluate(() => [scrollX, scrollY]);
  return { x: x + scroll[0], y: y + scroll[1] };
}

/**
 * A camera that starts on a button with the first field of `tops` above it. `go` moves it to
 * the output, which is `width` wide and can change its place while the exercise runs.
 */
async function cameraMove(page, button, tops, output, width) {
  const height = width / 1.6;
  const end = await button.boundingBox();
  let field;
  for (const top of tops)
    if (!field && (await top.count())) field = await top.first().boundingBox();
  const bottom = end.y + end.height + 20;
  const reach = field && field.y < end.y ? bottom - field.y + 14 : 0;
  const tall = Math.min(height * 2, Math.max(height, reach));
  const wide = tall * 1.6;
  const start = await inPage(page, {
    x: end.x - Math.max(18, Math.min(60, (wide - end.width) / 2)),
    y: bottom - tall,
  });
  const edge = await page.evaluate(() => document.documentElement.scrollWidth);
  start.x = Math.max(0, Math.min(edge - wide, start.x));
  start.y = Math.max(0, start.y);
  let moving = Infinity;
  return {
    async region() {
      const part = Math.min(1, Math.max(0, (performance.now() - moving) / TRAVEL));
      const ease = part * part * (3 - 2 * part);
      const goal = await output();
      const between = (from, to) => from + (to - from) * ease;
      return place(page, {
        x: between(start.x, goal.x),
        y: between(start.y, goal.y),
        width: between(wide, width),
        height: between(tall, height),
      });
    },
    async go() {
      moving = performance.now();
      await sleep(TRAVEL);
    },
  };
}

/**
 * Text exercises: film the visitor typing the input and pressing Run, move the camera to the
 * output, then scroll through what the program printed, a few lines at a time.
 */
async function filmOutput(page, kind, width, recorder, input) {
  const box = page.locator(kind.text).first();
  const run = page.locator("#run");
  const height = width / 1.6;
  const { line, extra } = await box.evaluate((node, tall) => {
    const text = node.querySelector("pre") ?? node;
    const size = getComputedStyle(text);
    return {
      line: parseFloat(size.lineHeight) || parseFloat(size.fontSize) * 1.5,
      extra: node.scrollHeight - tall,
    };
  }, height);
  const long = extra > line * 1.5;
  let output = recorder.region;
  if (long) {
    await box.evaluate((node, tall) => {
      Object.assign(node.style, {
        flex: "none",
        height: tall + "px",
        minHeight: "0",
        maxHeight: "none",
      });
      node.scrollTop = 0;
    }, height);
    let at;
    output = async () => {
      // A page can hide its output for a moment while it runs again. Then film the same place.
      at = (await box.boundingBox()) ?? at;
      return inPage(page, at);
    };
  }
  const { region, go } = await cameraMove(
    page,
    run,
    ["#answers", "#lines", "#inputs"].map(name => page.locator(name + ":visible")),
    output,
    width
  );
  const typed = input && input.length <= 40 ? input : "";
  if (typed) await page.fill("#answers", "");
  recorder.start(region);
  await recorder.hold(500);
  if (typed) await page.fill("#answers", typed);
  await recorder.hold(200);
  await run.click();
  await kind.started?.(page);
  await recorder.hold(300);
  await Promise.all([go(), kind.finished(page)]);
  if (long) await box.evaluate(node => (node.scrollTop = 0));
  await recorder.hold(1100);
  if (long) {
    const lines = Math.min(6, Math.max(3, Math.ceil(extra / line / 12)));
    const steps = Math.min(12, Math.ceil(extra / (line * lines)));
    for (let step = 0; step < steps; step++) {
      await box.evaluate((node, by) => (node.scrollTop += by), line * lines);
      await recorder.hold(420);
    }
  }
  await recorder.hold(300);
  await recorder.stop();
}

/** How far down a document its last visible element reaches. Runs inside the page. */
const contentEnd = () =>
  Math.max(
    ...[...document.body.querySelectorAll("*")]
      .filter(node => node.childElementCount === 0 && node.getClientRects().length)
      .map(node => node.getBoundingClientRect().bottom)
  ) + 24;

/**
 * Pages that only need to be seen: move slowly down what the exercise shows. `frame` is the
 * exercise's own document, `bottom` is how far down the page the framed element reaches.
 * Returns without filming when everything already fits in the picture.
 */
async function filmTour(page, frame, area, bottom, recorder, query) {
  const start = await area();
  const inner =
    frame === page
      ? 0
      : await frame.evaluate(() => {
          const root = document.scrollingElement;
          return root.scrollHeight - root.clientHeight - root.scrollTop;
        });
  const travel = Math.min(start.height * 3, inner > 40 ? inner : bottom - start.y - start.height);
  if (travel < start.height * 0.15 && !query) return;
  let shift = 0;
  const still = () => place(page, { ...start, y: start.y + shift });
  if (query) {
    const { button, editor, run } = query;
    const { region, go } = await cameraMove(page, button, [editor], still, start.width);
    recorder.start(() => (shift ? still() : region()));
    await recorder.hold(700);
    await run();
    await go();
    await recorder.hold(1100);
  } else {
    recorder.start(still);
    await recorder.hold(1000);
  }
  const stops = Math.max(0, Math.ceil(travel / (start.height * 0.75)));
  const from = inner > 40 ? await frame.evaluate(() => scrollY) : 0;
  for (let stop = 1; stop <= stops; stop++) {
    const parts = Math.round(600 / recorder.tick);
    for (let part = 1; part <= parts; part++) {
      const ease = (part / parts) ** 2 * (3 - (2 * part) / parts);
      const at = (travel * (stop - 1 + ease)) / stops;
      if (inner > 40)
        await frame.evaluate(y => scrollTo({ top: y, behavior: "instant" }), from + at);
      else shift = at;
      await recorder.hold(recorder.tick);
    }
    await recorder.hold(750);
  }
  await recorder.stop();
}

/** The kind comes from the demo registry entry, for example `{ href, label: "TypeScript" }`. */
export function kindOf({ href, label }) {
  if (href.startsWith("python-demo/")) return "python";
  if (href.startsWith("vanilla.html")) return "web";
  if (href.startsWith("lab.html")) return "lab";
  return label.startsWith("TypeScript") ? "typescript" : "react";
}

/**
 * Run one exercise and return its still and its clip. `options.still: false` films only, and
 * `options.scenes: true` returns the filmed scenes before they are encoded, one picture every
 * `options.tick` milliseconds (see `reel.mjs`).
 */
export async function capture(browser, base, demo, step, options = {}) {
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
  const recorder = await createRecorder(context, page, options.tick ?? step.tick);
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
    let box;
    const area = async () => {
      box = (await page.locator(target).first().boundingBox()) ?? box;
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
    recorder.region = async () => place(page, await area());
    if (step.find) await kind.scroll(page, step);
    // Steps without their own `frame` calls can ask to be filmed from beginning to end.
    recorder.follow = step.follow !== false;
    if (step.film) await recorder.hold(900);
    if (step.run) await step.run({ page, app, frame: recorder.hold });
    if (step.film) await recorder.hold(2400);
    await recorder.stop();
    recorder.follow = false;
    if (errors.length && !step.expectsError) throw new Error(errors.join("; "));
    if (kind === KINDS.lab && !step.expectsError) {
      const failed = await page.locator("#status").getAttribute("data-error");
      if (failed === "true")
        throw new Error("Lab reported an error: " + (await text(page, "answer")));
    }
    const still =
      options.still === false
        ? undefined
        : await sharp(await shot())
            .resize(SIZE)
            .webp({ quality: step.quality ?? 78, effort: 6 })
            .toBuffer();
    if (!recorder.used) {
      if (kind.text && (isConsole || !kind.consoleTarget))
        await filmOutput(page, kind, width, recorder, demo.href.startsWith("python") && step.input);
      else if (step.tour !== false) {
        const box = await page
          .locator(kind.below ? "body" : target)
          .first()
          .boundingBox();
        const end = app === page ? Infinity : box.y + (await app.evaluate(contentEnd));
        const bottom = Math.min(end, box.y + box.height) + (await page.evaluate(() => scrollY));
        const button = kind.query?.(page);
        const query = (await button?.count()) && {
          button,
          editor: page.getByLabel("SQL editor"),
          run: () => kind.rerun(page),
        };
        await filmTour(page, app, area, bottom, recorder, query);
      }
    }
    if (options.scenes) return { scenes: recorder.scenes(), still };
    const clip = recorder.used ? await recorder.encode() : undefined;
    return { still, clip };
  } finally {
    await context.close();
  }
}

/** Chrome refuses to start its sandbox for the root user, as in a container. */
const FLAGS = ["--hide-scrollbars", ...(process.getuid?.() === 0 ? ["--no-sandbox"] : [])];
export const launch = () =>
  chromium.launch({
    args: FLAGS,
    ...(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" }),
  });

if (process.argv[1] === import.meta.filename) {
  const args = process.argv.slice(2);
  const clipsOnly = args.includes("--clips-only");
  const only = args.find(arg => !arg.startsWith("--")) ?? "";
  const out = process.env.PREVIEW_OUT ?? PREVIEWS;
  const read = name => JSON.parse(fs.readFileSync(path.join(ROOT, "assets/course", name), "utf8"));
  const demos = read("demos.json");
  const art = read("art.json");
  const steps = await loadSteps();
  const queue = Object.keys(demos).filter(
    folder => folder.includes(only) && steps[folder] && (!clipsOnly || art[folder]?.clip)
  );
  const total = queue.length;
  const server = await serve();
  const base = `http://127.0.0.1:${server.address().port}/`;
  const browser = await launch();
  const failed = [];
  fs.mkdirSync(out, { recursive: true });
  const worker = async () => {
    while (queue.length) {
      const folder = queue.shift();
      const { id, clip: films } = art[folder];
      try {
        const { still, clip } = await capture(browser, base, demos[folder], steps[folder], {
          still: !clipsOnly,
        });
        if (clipsOnly && films && !clip) throw new Error("Nothing moved, so there is no clip");
        if (still) fs.writeFileSync(path.join(out, id + ".webp"), still);
        if (clip) fs.writeFileSync(path.join(out, id + ".clip.webp"), clip);
        const sizes = [still, clip].filter(Boolean).map(data => (data.length >> 10) + " KB");
        console.log(`ok   ${folder}  ${sizes.join(" + ")}`);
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
