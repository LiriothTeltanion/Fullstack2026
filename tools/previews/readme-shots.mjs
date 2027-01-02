// Retakes the seven pictures of the course site that README.md shows.
//
//   npm ci --prefix tools/previews && npm run demos:build
//   node tools/previews/readme-shots.mjs                       all seven
//   node tools/previews/readme-shots.mjs mobile-order-totals   only names that contain the text
//
// Every picture is the built site, running: the exercises are started with their own buttons
// and the run stops when a page reports an error or the README's numbers are not in view.
// Headless Chrome paints no mouse pointer, so the tour draws one where the real mouse is.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { launch, serve } from "./capture.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = process.env.SHOTS_OUT ?? path.join(ROOT, "assets/readme/screens");
const DEMOS = JSON.parse(fs.readFileSync(path.join(ROOT, "assets/course/demos.json"), "utf8"));
const FIBONACCI = DEMOS["Week1Python/RemoteLearningPython/Exercises/Fibonacci"].href;
const ORDERS =
  DEMOS["Week6DatabasesAndNodejs/Day3DatabaseConcepts2/DailyChallenge/ItemsAndOrders"].href;

const PHONE = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
};
const LAB = { viewport: { width: 1100, height: 966 }, deviceScaleFactor: 1.5 };
// Three cards per row. The tour is filmed at 960 × 540 and its still at twice that size.
const SHOWCASE = { width: 1120, height: 630 };
const TOUR = { viewport: SHOWCASE, deviceScaleFactor: 960 / SHOWCASE.width };
const STILL = { viewport: SHOWCASE, deviceScaleFactor: 1920 / SHOWCASE.width };

/** Put an element `gap` pixels below the top of the window. */
const scrollUnder = (page, selector, gap) =>
  page.evaluate(
    ([target, space]) => {
      const { top } = document.querySelector(target).getBoundingClientRect();
      scrollTo({ top: top + scrollY - space, behavior: "instant" });
    },
    [selector, gap]
  );

async function library(page) {
  await page.getByText("277 of 277 demos").waitFor();
  await page.waitForLoadState("networkidle");
}

async function fibonacci(page) {
  await page.waitForFunction(() => !document.getElementById("run").disabled);
  await page.fill("#answers", "7");
  await page.click("#run");
  await page.waitForFunction(() => document.body.dataset.state === "done", null, {
    timeout: 60000,
  });
}

async function orders(page) {
  await page.getByRole("button", { name: "Run SQL" }).click();
  await page.waitForFunction(
    () => /statements/.test(document.getElementById("status").textContent),
    null,
    { timeout: 60000 }
  );
}

const PICTURES = {
  "showcase-demo.gif": { view: TOUR, address: "index.html", film: tour },
  "showcase-demo-still.jpg": { view: STILL, address: "index.html", prepare: showcase, quality: 82 },
  "mobile-source-library.jpg": {
    view: PHONE,
    address: "code.html?demos=1",
    prepare: library,
    promised: ["All demos", "277 of 277 demos"],
  },
  "mobile-fibonacci.jpg": {
    view: PHONE,
    address: FIBONACCI,
    async prepare(page) {
      await fibonacci(page);
      await scrollUnder(page, "#inputs", 34);
    },
    promised: ["[0, 1, 1, 2, 3, 5, 8]"],
  },
  "mobile-order-totals.jpg": {
    view: PHONE,
    address: ORDERS,
    async prepare(page) {
      await orders(page);
      await scrollUnder(page, "#result", 128);
    },
    promised: ["119.90", "62.00"],
  },
  "python-lab.jpg": {
    view: LAB,
    address: FIBONACCI,
    prepare: fibonacci,
    promised: ["[0, 1, 1, 2, 3, 5, 8]"],
  },
  "orders-lab.jpg": {
    view: LAB,
    address: ORDERS,
    prepare: orders,
    promised: ["119.90", "62.00"],
  },
};

const FRAME = 80;
const HOLD = 100;
const GIF = { colours: 128, dither: 0, effort: 7, interFrameMaxError: 3, interPaletteMaxError: 6 };
const arrow = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="26" viewBox="0 0 18 24">
  <path d="M2 2v17l4.4-4 3 6.8 3-1.3-3-6.6h6z" fill="#fff" stroke="#0a1a2c" stroke-width="1.5" stroke-linejoin="round"/></svg>`
);
const press = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 28 28">
  <circle cx="14" cy="14" r="11.5" fill="#5cc4f7" fill-opacity=".28" stroke="#5cc4f7" stroke-width="2"/></svg>`
);
const ease = part => part * part * (3 - 2 * part);

/**
 * Films the window. A movement is filmed step by step: move a little, take the picture, show
 * it for FRAME milliseconds. It stays smooth on a busy computer. `watch` films in real time,
 * because then it is the page that moves. Equal neighbours become one longer frame.
 */
async function camera(page, start) {
  const scale = TOUR.deviceScaleFactor;
  const session = await page.context().newCDPSession(page);
  const frames = [];
  let pointer = start;
  await page.mouse.move(start.x, start.y);

  async function shoot(delay, pressed = false) {
    const { data } = await session.send("Page.captureScreenshot", { optimizeForSpeed: true });
    const at = (input, tip) => ({
      input,
      left: Math.round(pointer.x * scale) - tip,
      top: Math.round(pointer.y * scale) - tip,
    });
    const image = await sharp(Buffer.from(data, "base64"))
      .composite([...(pressed ? [at(press, 16)] : []), at(arrow, 2)])
      .removeAlpha()
      .png({ compressionLevel: 1 })
      .toBuffer();
    if (frames.at(-1)?.image.equals(image)) frames.at(-1).delay += delay;
    else frames.push({ image, delay });
  }

  return {
    frames,
    async watch(ms) {
      const end = performance.now() + ms;
      for (let now = performance.now(); now < end;) {
        await shoot(0);
        await page.waitForTimeout(Math.max(0, now + HOLD - performance.now()));
        frames.at(-1).delay += performance.now() - now;
        now = performance.now();
      }
    },
    /** Glide the pointer to a place, the window to a scroll position, or both together. */
    async glide(ms, { to = pointer, scroll }) {
      const from = pointer;
      const top = await page.evaluate(() => scrollY);
      const steps = Math.round(ms / FRAME);
      for (let step = 1; step <= steps; step++) {
        const part = ease(step / steps);
        pointer = { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part };
        if (scroll !== undefined)
          await page.evaluate(
            y => scrollTo({ top: y, behavior: "instant" }),
            top + (scroll - top) * part
          );
        await page.mouse.move(pointer.x, pointer.y);
        await shoot(FRAME);
      }
    },
    async click() {
      await page.mouse.down();
      await shoot(FRAME * 2, true);
      await page.mouse.up();
    },
    async type(text) {
      for (const key of text) {
        await page.keyboard.type(key);
        await shoot(FRAME * 1.5);
      }
    },
  };
}

const card = (page, folder) => page.locator(`.card[data-folder$="${folder}"]`);

/** The scroll position that puts an element right under the sticky toolbar. */
const below = locator =>
  locator.evaluate(
    node =>
      node.getBoundingClientRect().top +
      scrollY -
      document.querySelector(".toolbar").offsetHeight -
      14
  );

/** A point inside an element, as shares of its width and height. */
async function spot(locator, across = 0.5, down = 0.5) {
  const { x, y, width, height } = await locator.boundingBox();
  return { x: x + width * across, y: y + height * down };
}

const playing = page => page.locator('.preview[data-state="playing"]').waitFor();

/** The still: the same row of cards where the tour ends, with one recording playing. */
async function showcase(page) {
  await page.click('[data-filter="react"]');
  const carousel = card(page, "/ReactCarousel");
  const top = await below(page.locator(".day", { has: carousel }));
  await page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), top);
  await page.waitForLoadState("networkidle");
  const { x, y } = await spot(carousel.locator(".preview"));
  await page.mouse.move(x, y);
  await playing(page);
  await page.waitForTimeout(600);
}

async function tour(page) {
  // Lazy pictures would pop in during the tour, so load them first, like on a second visit.
  await page.evaluate(() => {
    for (const image of document.querySelectorAll(".card img")) image.loading = "eager";
  });
  await page.waitForLoadState("networkidle");
  const home = { x: 600, y: 96 };
  const search = page.locator("#q");
  const film = await camera(page, home);
  await film.watch(1100);
  await film.glide(1400, { scroll: await below(page.locator(".week").first()) });
  await film.watch(900);

  await film.glide(400, { to: await spot(search, 0.2) });
  await film.click();
  await film.type("robot");
  await film.watch(300);
  await film.glide(500, { to: await spot(card(page, "/RobotAnimation").locator(".preview"), 0.8) });
  await playing(page);
  await film.watch(2100);

  // The cross inside the search field.
  await film.glide(500, { to: await spot(search, 0.977) });
  await film.click();
  if (await search.inputValue()) throw new Error("The search was not cleared");
  await film.watch(200);
  await film.glide(400, { to: await spot(page.locator('[data-filter="react"]')) });
  await film.click();
  await film.watch(500);
  const carousel = card(page, "/ReactCarousel");
  await film.glide(960, {
    scroll: await below(page.locator(".day", { has: carousel })),
  });
  await film.glide(500, { to: await spot(carousel.locator(".preview"), 0.6, 0.8) });
  await playing(page);
  await film.watch(2900);
  // Back to the first frame, so the loop has no jump.
  await film.glide(800, { to: home, scroll: 0 });
  return film.frames;
}

/** Every promised text has to be inside the picture, not only on the page. */
async function check(page, promised = []) {
  const { width, height } = page.viewportSize();
  for (const text of promised) {
    const box = await page.getByText(text).first().boundingBox();
    const inside = box && box.x >= 0 && box.y >= 0;
    if (!inside || box.x + box.width > width || box.y + box.height > height)
      throw new Error(`"${text}" is not in the picture`);
  }
}

async function take(browser, base, { view, address, prepare, film, promised, quality = 72 }) {
  const context = await browser.newContext({
    ...view,
    colorScheme: "dark",
    locale: "en-GB",
    timezoneId: "Asia/Jerusalem",
  });
  try {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(base + address, { waitUntil: "load" });
    const frames = await film?.(page);
    await prepare?.(page);
    await check(page, promised);
    if (errors.length) throw new Error(errors.join("; "));
    if (!frames) {
      const shot = await page.screenshot({ animations: "allow" });
      return await sharp(shot)
        .jpeg({ quality, mozjpeg: true, chromaSubsampling: "4:4:4" })
        .toBuffer();
    }
    return await sharp(
      frames.map(({ image }) => image),
      { join: { animated: true } }
    )
      .gif({ ...GIF, loop: 0, delay: frames.map(({ delay }) => Math.round(delay / 10) * 10) })
      .toBuffer();
  } finally {
    await context.close();
  }
}

const only = process.argv[2] ?? "";
const queue = Object.entries(PICTURES).filter(([name]) => name.includes(only));
if (!queue.length) throw new Error(`No picture is called ${only}`);
const server = await serve();
const browser = await launch();
fs.mkdirSync(OUT, { recursive: true });
try {
  for (const [name, picture] of queue) {
    const image = await take(browser, `http://127.0.0.1:${server.address().port}/`, picture);
    fs.writeFileSync(path.join(OUT, name), image);
    console.log(`ok   ${name}  ${image.length >> 10} KB`);
  }
} finally {
  await browser.close();
  server.close();
}
