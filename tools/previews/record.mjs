// Records an exercise in real time while its steps play, and turns the recording into a small
// animated WebP. Headless Chrome paints no mouse pointer, so the recorder adds one at the
// position of the real mouse events. Nothing else is added to what the page shows.
import { createHash } from "node:crypto";
import sharp from "sharp";

export const CLIP = { width: 640, height: 400 };
const TICK = 100;
const TRAVEL = 380;
const ATTENTION = 1100;
const LONGEST_PAUSE = 1300;
const LAST_PAUSE = 1900;
const SHORTEST = 8000;
const LIMIT = 195_000;
const TYPED = new Set(["text", "search", "email", "password", "url", "tel", "number", "textarea"]);

const arrow = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="24" viewBox="0 0 18 24">
  <path d="M2 2v17l4.4-4 3 6.8 3-1.3-3-6.6h6z" fill="#fff" stroke="#0a1a2c" stroke-width="1.5" stroke-linejoin="round"/></svg>`
);
const press = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">
  <circle cx="14" cy="14" r="11.5" fill="#5cc4f7" fill-opacity=".28" stroke="#5cc4f7" stroke-width="2"/></svg>`
);
const sleep = ms => new Promise(done => setTimeout(done, Math.max(0, ms)));

/** Report real mouse events of every frame, in page coordinates. */
async function watchPointer(context, events) {
  await context.exposeBinding("__previewPointer", (_, x, y, type) =>
    events.push({ at: performance.now(), x, y, type })
  );
  await context.addInitScript(() => {
    for (const type of ["mousemove", "mousedown"])
      addEventListener(type, event => window.__previewPointer(event.screenX, event.screenY, type), {
        capture: true,
        passive: true,
      });
  });
}

/** While a recording runs, type like a visitor: click the field, then one key at a time. */
function typeLikeAVisitor(page) {
  const prototype = Object.getPrototypeOf(page.mainFrame());
  if (prototype.previewTyping) return;
  const fill = prototype.fill;
  prototype.previewTyping = true;
  prototype.fill = async function (selector, value, options) {
    const active = recorders.get(this.page());
    const field = this.locator(selector).first();
    const kind =
      active?.running && value.length <= 60
        ? await field.evaluate(node => (node.localName === "textarea" ? "textarea" : node.type))
        : "";
    if (!TYPED.has(kind)) return fill.call(this, selector, value, options);
    await field.click();
    await fill.call(this, selector, "", options);
    await field.pressSequentially(value, { delay: value.length > 24 ? 22 : 42 });
  };
}
const recorders = new WeakMap();

/**
 * Create it before the page opens, then give it a `region()` that says what to film. `tick` is
 * the time between two pictures of the film, in milliseconds.
 */
export async function createRecorder(context, page, tick = TICK) {
  const shots = [];
  const events = [];
  let loop;
  const recorder = {
    running: false,
    follow: false,
    tick,
    /** Start filming on the first call. Every call keeps the scene for `ms`. */
    async hold(ms = 700) {
      if (!loop) recorder.start();
      await sleep(ms);
    },
    region: undefined,
    start(region = recorder.region) {
      recorder.running = true;
      loop = film(region);
      // `stop` reports a failure. Until then it must not end the whole run.
      loop.catch(() => {});
    },
    async stop() {
      recorder.running = false;
      await loop;
    },
    get used() {
      return shots.length > 1;
    },
    /** The filmed scenes: `{ shot, pointer, pressed, delay }`, ready for `paint`. */
    scenes: () => edit(shots, events, tick),
    encode: () => encode(shots, events, tick),
  };
  recorders.set(page, recorder);
  await watchPointer(context, events);
  typeLikeAVisitor(page);
  const session = await context.newCDPSession(page);

  // When a step uses a control outside the picture, the camera goes there and then comes back.
  let shift = { x: 0, y: 0 };
  function follow(box) {
    const last = events.at(-1);
    const goal = { x: 0, y: 0 };
    if (recorder.follow && last && performance.now() - last.at < ATTENTION) {
      const room = { x: box.width * 0.22, y: box.height * 0.22 };
      const near = (value, from, size, space) =>
        value < from + 8
          ? value - from - space
          : value > from + size - 8
            ? value - from - size + space
            : 0;
      goal.x = Math.max(-box.x, near(last.x, box.viewX, box.width, room.x));
      goal.y = Math.max(-box.y, near(last.y, box.viewY, box.height, room.y));
    }
    const closer = axis => {
      const next = shift[axis] + (goal[axis] - shift[axis]) * 0.42;
      return Math.abs(next - goal[axis]) < 3 ? goal[axis] : next;
    };
    shift = { x: closer("x"), y: closer("y") };
    if (!shift.x && !shift.y) return box;
    const [viewX, viewY] = [box.viewX + shift.x, box.viewY + shift.y];
    const { width, height } = page.viewportSize();
    const inside =
      viewX >= 0 && viewY >= 0 && viewX + box.width <= width && viewY + box.height <= height;
    return { ...box, x: box.x + shift.x, y: box.y + shift.y, viewX, viewY, beyond: !inside };
  }

  async function film(region) {
    while (recorder.running) {
      const at = performance.now();
      const box = follow(await region());
      const { data } = await session.send("Page.captureScreenshot", {
        format: "png",
        optimizeForSpeed: true,
        captureBeyondViewport: box.beyond,
        clip: { x: box.x, y: box.y, width: box.width, height: box.height, scale: 1 },
      });
      shots.push({ at, box, image: Buffer.from(data, "base64") });
      await sleep(tick - (performance.now() - at));
    }
  }
  return recorder;
}

/** Where the pointer is at a moment: it travels just before the next real mouse event. */
function pointerAt(events, at) {
  const next = events.findIndex(event => event.at > at);
  const last = events[(next < 0 ? events.length : next) - 1];
  const target = next < 0 ? undefined : events[next];
  if (!last) return undefined;
  if (!target) return last;
  const begin = Math.max(last.at, target.at - TRAVEL);
  if (at <= begin) return last;
  const part = (at - begin) / (target.at - begin);
  const ease = part * part * (3 - 2 * part);
  return { x: last.x + (target.x - last.x) * ease, y: last.y + (target.y - last.y) * ease };
}

/** Draw the pointer on a filmed scene and bring it to its final size. */
export async function paint({ shot, pointer, pressed }, size = CLIP) {
  const { box } = shot;
  const scale = size.width / box.width;
  const grow = size.width / 480;
  const layers = [];
  const add = async (input, x, y, width, height) => {
    const left = Math.round(x);
    const top = Math.round(y);
    const wide = Math.round(width * grow);
    const tall = Math.round(height * grow);
    if (left < 0 || top < 0 || left + wide > size.width || top + tall > size.height) return;
    const drawing = await sharp(input, { density: 72 * grow })
      .resize(wide, tall)
      .toBuffer();
    layers.push({ input: drawing, left, top });
  };
  if (pointer) {
    const x = (pointer.x - box.viewX) * scale;
    const y = (pointer.y - box.viewY) * scale;
    if (pressed) await add(press, x - 14 * grow, y - 14 * grow, 28, 28);
    await add(arrow, x - 2 * grow, y - 2 * grow, 18, 24);
  }
  const small = await sharp(shot.image)
    .resize(size.width, size.height, { fit: "fill" })
    .removeAlpha()
    .png({ compressionLevel: 1 })
    .toBuffer();
  return layers.length
    ? sharp(small).composite(layers).png({ compressionLevel: 1 }).toBuffer()
    : small;
}

/** Turn the raw film into scenes: equal neighbours become one, long waits are cut short. */
function edit(shots, events, tick) {
  const start = shots[0].at;
  const end = shots.at(-1).at + tick;
  // Before its first move the pointer waits at the edge of the picture, so it never jumps in.
  const first = events[0];
  const trail = first
    ? [{ at: start - 1, x: shots[0].box.viewX + shots[0].box.width * 0.94, y: first.y }, ...events]
    : [];
  const scenes = [];
  for (let at = start; at < end; at += tick) {
    const shot = shots.findLast(entry => entry.at <= at) ?? shots[0];
    const pointer = pointerAt(trail, at);
    const pressed = events.some(
      ({ type, at: when }) => type === "mousedown" && at >= when && at - when < 220
    );
    const key = createHash("sha1").update(shot.image);
    if (pointer) key.update(`${Math.round(pointer.x)},${Math.round(pointer.y)},${pressed}`);
    const id = key.digest("hex");
    if (scenes.at(-1)?.id === id) scenes.at(-1).delay += tick;
    else scenes.push({ id, shot, pointer, pressed, delay: tick });
  }
  scenes.forEach((scene, index) => {
    const pause = index === scenes.length - 1 ? LAST_PAUSE : LONGEST_PAUSE;
    scene.delay = Math.min(scene.delay, pause);
  });
  return scenes;
}

async function encode(shots, events, tick) {
  const scenes = edit(shots, events, tick);
  if (scenes.length < 2) return undefined;
  // A short run stays on its result, so there is time to read it before the clip starts again.
  const length = scenes.reduce((sum, { delay }) => sum + delay, 0);
  scenes.at(-1).delay += Math.max(0, SHORTEST - length);
  const delay = scenes.map(scene => scene.delay);
  for (const [width, qualities] of [
    [CLIP.width, [72, 58, 44]],
    [480, [56, 42, 28]],
    [400, [40, 26]],
  ]) {
    const frames = [];
    for (const scene of scenes) frames.push(await paint(scene, { width, height: width * 0.625 }));
    for (const quality of qualities) {
      const clip = await sharp(frames, { join: { animated: true } })
        .webp({ quality, effort: 4, loop: 0, delay })
        .toBuffer();
      if (clip.length <= LIMIT) return clip;
    }
  }
  throw new Error("The clip is heavier than " + LIMIT + " bytes");
}
