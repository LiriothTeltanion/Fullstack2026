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
| [`../../assets/course/previews/`](../../assets/course/previews) | One still per exercise (`.webp`, 720 × 450) and the clips (`.clip.webp`, 480 × 300) |

To add an exercise, write its entry in `steps/`, its line in `art.json` and its SVG in `icons/`, then run the commands above.
`tests/js/course_art.test.mjs` checks that no exercise is left without its own drawing, picture and description.
