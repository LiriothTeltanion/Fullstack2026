# Exercise previews

Every exercise card shows a picture of that exercise running. The exercises that move or answer a click also have a short recorded clip.
`capture.mjs` takes both from the real demo page. Nothing is drawn or retouched, and a page that reports an error stops the capture.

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
| [`steps/`](steps) | For each exercise: what to type and click, how to frame it and the text alternative of the picture |
| [`../../assets/course/art.json`](../../assets/course/art.json) | Name of the picture files, subject and text alternative of each exercise |
| [`../../assets/course/icons/`](../../assets/course/icons) | One SVG drawing per exercise. The tile color is the level: blue XP, gold Gold, violet Ninja, plum daily challenge, green project |
| [`../../assets/course/previews/`](../../assets/course/previews) | One still per exercise (`.webp`, 720 × 450) and the clips (`.clip.webp`, up to 480 × 300) |

To add an exercise, write its entry in `steps/`, its line in `art.json` and its SVG in `icons/`, then run the commands above.
`tests/js/course_art.test.mjs` checks that no exercise is left without its own drawing, picture and description.

## Re-record motion only

After the build above, use an empty output directory for review:

```bash
PREVIEW_OUT=./preview-review JOBS=2 node tools/previews/capture.mjs --clips-only
# Append a folder substring such as TicTacToe to limit the run.
```

This mode selects only entries marked `clip: true` in `art.json` with an existing
source clip. It does not write stills, icons or registry files. Omit `PREVIEW_OUT`
to refresh the originals in place after review. A missing recording or a failed
motion check fails that exercise before writing its file.

Each clip uses screenshots from the working demo: opening view when available,
the scripted interactions, then the result and a settled frame. Playback targets
8–14 seconds, never shorter than the original. The encoder tries higher quality
first at 480 × 300, then reduces quality and, only when necessary, resolution.
It checks decoded pixels for motion, duration and a strict limit of 200,000 bytes.

## Three-frame source tours

The 133 cards without a recording keep their original result. Hover or focus a
card to see the result and two separate source views, six seconds each. On
touchscreens the centred card plays. These are screenshots, not recorded input.
Only the active card requests the two additional WebPs. Missing frames fall back
to the available views. Reduced motion keeps the original result still.

Run `node tools/previews/source-frames.mjs` after installing the preview tools
above. Set `SOURCE_PREVIEW_OUT` to an empty review folder to inspect output
before adding changes. Check filenames and line numbers against the exercise,
then run `node --test tests/js/course_art.test.mjs tests/js/course_previews.test.mjs`.
The two siblings use the original basename with `.code1.webp` and `.code2.webp`.
Track both in Git so that the static export includes them on every host.
