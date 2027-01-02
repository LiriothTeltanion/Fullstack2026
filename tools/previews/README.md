# Exercise previews

Every exercise card shows a picture of that exercise running and plays a short film of it.
`capture.mjs` takes both from the real demo page. The film is recorded in real time, so it shows what a visitor would see: typing, clicks, transitions and results. Headless Chrome paints no mouse pointer, so the recorder draws one at the position of the real mouse events. Nothing else is added, and a page that reports an error stops the capture.

```bash
npm run demos:build                                 # build the demo pages first
npm ci --prefix tools/previews
node tools/previews/capture.mjs                     # every exercise
node tools/previews/capture.mjs TicTacToe           # only the folders that contain this text
python tools/build_showcase.py --repo . --write     # put the result on the cards
```

It uses the Chrome installed on the computer. Set `CHROME_PATH` to use another Chromium.

| File | What it holds |
|---|---|
| [`capture.mjs`](capture.mjs) | Opens a demo, starts it, plays its steps and saves the still and the clip |
| [`record.mjs`](record.mjs) | Films a page and turns the film into a small animated WebP |
| [`reel.mjs`](reel.mjs), [`reel.html`](reel.html) | Joins twelve exercises into the film of the page header and the README |
| [`readme-shots.mjs`](readme-shots.mjs) | Retakes the seven site pictures of the main README |
| [`source-frames.mjs`](source-frames.mjs) | Photographs two windows of the source code of text exercises |
| [`steps/`](steps) | For each exercise: what to type and click, how to frame it and the text alternative of the picture |
| [`../../assets/course/art.json`](../../assets/course/art.json) | Name of the picture files, subject and text alternative of each exercise |
| [`../../assets/course/icons/`](../../assets/course/icons) | One SVG drawing per exercise. The tile color is the level: blue XP, gold Gold, violet Ninja, plum daily challenge, green project |
| [`../../assets/course/previews/`](../../assets/course/previews) | One still per exercise (`.webp`, 720 × 450) and the clips (`.clip.webp`, up to 640 × 400) |

To add an exercise, write its entry in `steps/`, its line in `art.json` and its SVG in `icons/`, then run the commands above.
`tests/js/course_art.test.mjs` checks that no exercise is left without its own drawing, picture and description.

## Films

Each film lasts at least 8 seconds and weighs less than 200,000 bytes. `record.mjs` starts at 640 × 400 and lowers the quality, then the size, until it fits.

| Exercise | What the film shows |
|---|---|
| Has `frame()` calls in `steps/` | Those steps, from the first call to the last |
| Prints text | The input being typed, a click on Run, the camera moving to the output, then the output scrolling |
| SQL lab without steps | The query running again and its results |
| A page to look at | A slow tour down the page |
| A picture where nothing moves | No film. `art.json` says `"clip": false` and the card shows the still and the source code |

To record the films again without touching the stills, use an empty folder and review the result before copying it:

```bash
PREVIEW_OUT=./preview-review JOBS=2 node tools/previews/capture.mjs --clips-only
# Append part of a folder name, such as TicTacToe, to record only that exercise.
```

## Main film

```bash
node tools/previews/reel.mjs            # needs ffmpeg with libvpx-vp9 and libx264
node tools/previews/reel.mjs Kanban     # only the scenes whose title contains this text
python tools/build_showcase.py --repo . --write
```

`SCENES` in `reel.mjs` lists the exercises. The run writes a WebM and an MP4 for the page header, their `chapters.json`, a GIF for the README and one still of each for people who prefer reduced motion. Set `REEL_OUT` to review a run in another folder first.

## Source code windows

Exercises marked `"source": true` in `art.json` show two windows of their source code for six seconds each after the film, then start again. Only the card that is playing downloads them, and a missing picture is skipped. These are screenshots, not recorded input.

Run `node tools/previews/source-frames.mjs` after installing the preview tools
above. Set `SOURCE_PREVIEW_OUT` to an empty review folder to inspect output
before adding changes. Check filenames and line numbers against the exercise,
then run `node --test tests/js/course_art.test.mjs tests/js/course_previews.test.mjs`.
The two siblings use the original basename with `.code1.webp` and `.code2.webp`.
Track both in Git so that the static export includes them on every host.
