// Films the best exercises one after the other, for the main picture of the showcase and README.
//
//   npm ci --prefix tools/previews && npm run demos:build
//   node tools/previews/reel.mjs            needs ffmpeg with libvpx-vp9 and libx264
//
// Every scene is the exercise running, with the steps of `steps/` and a drawn mouse pointer.
// `reel.html` puts the scenes together: one page is drawn per picture, so nothing is skipped.
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { capture, launch, loadSteps, serve } from "./capture.mjs";
import { paint } from "./record.mjs";

const ROOT = path.resolve(import.meta.dirname, "../..");
const PICTURE = { width: 1120, height: 700 };
const LONGEST = 5600;
const SHORTEST = 4000;
const LONGEST_WAIT = 640;
const QUICKEST = 1.7;
const STILL_AT = 4600;

// Folder, title and technology, in the order of the reel. The film loops from the last to the first.
const SCENES = [
  [
    "Week3JavaScriptandDOM/Day5MiniProject/Exercises/MiniProjectColoringGame",
    "Pixel art",
    "JavaScript",
  ],
  [
    "Week13WebDevelopmentBasics/Day4Bootstrap/Exercises/RecreateLandingPage2",
    "Neon Nights",
    "Bootstrap",
  ],
  ["Week9Redux/Day5ReduxMiniProject/Exercises/ExercisesXPNinja", "Kanban board", "Redux"],
  ["Week7NodejsAndReact/Day4IntroductionToReact/DailyChallenge/ReactCarousel", "Carousel", "React"],
  ["Week1Python/Day5MiniProject/Exercises/Hangman", "Hangman", "Python"],
  [
    "Week13WebDevelopmentBasics/Day2GitAndGitHub/Exercises/ShoppingWebsite",
    "Music shop",
    "HTML and CSS",
  ],
  [
    "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP1/exercise4_whack_a_mole",
    "Whack-a-mole",
    "JavaScript",
  ],
  [
    "Week8React/Day1MultipleComponentsAndEvents/Exercises/ExercisesXPNinja",
    "Compass clock",
    "React",
  ],
  [
    "Week6DatabasesAndNodejs/Day3DatabaseConcepts2/DailyChallenge/ItemsAndOrders",
    "Order totals",
    "PostgreSQL",
  ],
  ["Week8React/Day3ReactAdvancedHooks/Exercises/HeroloAssignment", "Weather app", "React"],
  ["Week7NodejsAndReact/Day3MiniProject/Exercises/MultiplayerStrategy", "Territory", "Node.js"],
  [
    "Week14MoreTopicsAndInterviews/Day7MiniProjects/Exercises/MemeGenerator",
    "Meme generator",
    "React",
  ],
];

const read = name => JSON.parse(fs.readFileSync(path.join(ROOT, "assets/course", name), "utf8"));
const sum = list => list.reduce((total, value) => total + value, 0);

/** Shorten the waits, then speed a long scene up a little, and drop its start if it is still long. */
function rhythm(film) {
  let scenes = film.map(scene => ({ ...scene, delay: Math.min(scene.delay, LONGEST_WAIT) }));
  const speed = Math.min(QUICKEST, Math.max(1, sum(scenes.map(({ delay }) => delay)) / LONGEST));
  scenes = scenes.map(scene => ({ ...scene, delay: scene.delay / speed }));
  while (sum(scenes.map(({ delay }) => delay)) > LONGEST) scenes.shift();
  const missing = SHORTEST - sum(scenes.map(({ delay }) => delay));
  scenes.at(-1).delay += Math.max(700, missing);
  return scenes;
}

async function film(browser, base, [folder, title, technology]) {
  const { id } = read("art.json")[folder];
  const { scenes } = await capture(
    browser,
    base,
    read("demos.json")[folder],
    (await loadSteps())[folder],
    {
      still: false,
      scenes: true,
      tick: 50,
    }
  );
  const cut = rhythm(scenes);
  const frames = [];
  for (const scene of cut) frames.push(await paint(scene, PICTURE));
  const delays = cut.map(({ delay }) => delay);
  console.log(`ok   ${title}  ${frames.length} pictures  ${(sum(delays) / 1000).toFixed(1)} s`);
  return {
    id,
    title,
    technology,
    meta: `Week ${folder.match(/\d+/)[0]}, ${technology}`,
    icon: `/icon/${id}.svg`,
    frames,
    delays,
    length: Math.ceil(sum(delays) / 80) * 80 + 240,
  };
}

/**
 * Draw the whole reel at `rate` pictures a second and hand every picture to ffmpeg. `still` is
 * the file for one good moment of it, for people who do not want moving pictures.
 */
async function make(browser, scenes, { size, rate, layout = "", still, outputs }) {
  const page = await browser.newPage({ viewport: size });
  await page.route("http://reel/**", route => {
    const [, kind, name, number] = new URL(route.request().url()).pathname.split("/");
    if (kind === "icon")
      return route.fulfill({
        path: path.join(ROOT, "assets/course/icons", name),
        contentType: "image/svg+xml",
      });
    if (kind === "frame")
      return route.fulfill({
        body: scenes[Number(name)].frames[parseInt(number)],
        contentType: "image/png",
      });
    return route.fulfill({
      path: path.join(import.meta.dirname, "reel.html"),
      contentType: "text/html",
    });
  });
  await page.goto("http://reel/");
  await page.evaluate(name => name && document.body.classList.add(name), layout);
  const list = scenes.map(({ frames, ...scene }, index) => ({
    ...scene,
    frames: `/frame/${index}`,
  }));
  const length = await page.evaluate(all => window.setup(all), list);
  const ffmpeg = spawn(
    "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-framerate",
      String(rate),
      "-i",
      "-",
      ...outputs,
    ],
    { stdio: ["pipe", "inherit", "inherit"] }
  );
  const closed = once(ffmpeg, "close");
  const session = await page.context().newCDPSession(page);
  await page.evaluate(time => window.render(time), STILL_AT);
  await sharp(await page.screenshot())
    .webp({ quality: 82, effort: 6 })
    .toFile(still);
  for (let at = 0; at < length; at += 1000 / rate) {
    await page.evaluate(time => window.render(time), at);
    const { data } = await session.send("Page.captureScreenshot", {
      format: "png",
      optimizeForSpeed: true,
    });
    if (!ffmpeg.stdin.write(Buffer.from(data, "base64"))) await once(ffmpeg.stdin, "drain");
  }
  ffmpeg.stdin.end();
  const [code] = await closed;
  if (code) throw new Error("ffmpeg stopped with code " + code);
  await page.close();
  return length;
}

const out = process.env.REEL_OUT ?? path.join(ROOT, "assets");
const home = path.join(out, "course/reel");
const readme = path.join(out, "readme/hero");
fs.mkdirSync(home, { recursive: true });
fs.mkdirSync(readme, { recursive: true });
const only = process.argv[2] ?? "";
const server = await serve();
const browser = await launch();
try {
  const scenes = [];
  for (const scene of SCENES.filter(([, title]) => title.includes(only)))
    scenes.push(await film(browser, `http://127.0.0.1:${server.address().port}/`, scene));
  await make(browser, scenes, {
    size: PICTURE,
    rate: 25,
    layout: "only-screen",
    still: path.join(home, "poster.webp"),
    outputs: [
      ...["-c:v", "libvpx-vp9", "-crf", "36", "-b:v", "0", "-row-mt", "1", "-cpu-used", "3"],
      ...["-pix_fmt", "yuv420p", path.join(home, "exercises.webm")],
      ...["-c:v", "libx264", "-crf", "26", "-preset", "slow", "-pix_fmt", "yuv420p"],
      ...["-movflags", "+faststart", path.join(home, "exercises.mp4")],
    ],
  });
  await make(browser, scenes, {
    size: { width: 1200, height: 640 },
    rate: 12.5,
    still: path.join(readme, "exercise-reel-still.webp"),
    outputs: [
      "-filter_complex",
      "split[a][b];[a]palettegen=max_colors=160:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle",
      ...["-loop", "0", path.join(readme, "exercise-reel.gif")],
    ],
  });
  let start = 0;
  const chapters = scenes.map(({ id, title, technology, meta, length }) => {
    const chapter = { id, title, technology, meta, start: start / 1000 };
    start += length;
    return chapter;
  });
  fs.writeFileSync(path.join(home, "chapters.json"), JSON.stringify(chapters, null, 2) + "\n");
  console.log(`reel ${start / 1000} s`);
} finally {
  await browser.close();
  server.close();
}
