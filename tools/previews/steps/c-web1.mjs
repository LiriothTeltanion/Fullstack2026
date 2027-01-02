const day1 = "Week3JavaScriptandDOM/Day1IntroductiontoJavaScript/";
const day2 = "Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/";
const day3 = "Week3JavaScriptandDOM/Day3LearningDOMEvents/";
const day4 = "Week3JavaScriptandDOM/Day4AdvancedJavaScriptFunctions/";
const day5 = "Week3JavaScriptandDOM/Day5MiniProject/";
const remote = "Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/";

/** Give the exercise frame a size (the lab page sets it from the window), then crop from x, y. */
const view = ({ frame, height = 600, width = frame, x = 0, y = 17 }) => ({
  width,
  viewport: [frame + 40, Math.ceil(height / 0.74)],
  offset: [x, y],
});
/** The whole console card with an even margin around it. */
const consoleCard = (width, above = 10) => ({
  width,
  viewport: [width, 900],
  offset: [-12, -above],
});
/** Only the lines of a long console, starting at the line that `find` names. */
const consoleLines = width => ({ width, viewport: [width + 46, 900], offset: [11, 43] });

const toBottom = app => app.evaluate(() => scrollTo(0, document.body.scrollHeight));
const button = (app, name) => app.getByRole("button", { name, exact: true });

/** A night scene for the pixel board. Each letter is one of its color swatches. */
const scene = [
  "........................",
  "..W.................WWW.",
  "...........W.......WW...",
  "......W............WW...",
  ".........P..........WWW.",
  "........PPP.............",
  "...P...PPPPP......RR....",
  "..PPP.PPPPPPP....RRRR...",
  ".PPPPPPPPPPPPP..RRRRRR..",
  "PPPPPPPPPPPPPPP..WOOW...",
  "PPPPPPPPPPPPPPPP.WOOW...",
  "GGGGGGGGGGGGGGGGGGGGGGGG",
  "GGGBBBBBBBGGGGGGGGGGGGGG",
];
const swatches = [
  ["P", "Purple"],
  ["G", "Green"],
  ["B", "Blue"],
  ["R", "Red"],
  ["W", "White"],
  ["O", "Orange"],
];

export default {
  [day1 + "Exercises/ExercisesXP"]: {
    alt: "JavaScript page where two Run buttons printed a sentence about Rudolf and the code ABJKPS.",
    ...view({ frame: 560, height: 450, width: 540, x: 8, y: 93 }),
    async run({ app, frame }) {
      await toBottom(app);
      await frame();
      await app.click("#ex6");
      await frame(900);
      await app.click("#ex7");
      await frame(1600);
    },
  },
  [day1 + "Exercises/ExercisesXPGold"]: {
    alt: "Console where Wendy from Japan is found in the guest list, then the sum and highest age.",
    ...consoleLines(352),
    console: true,
    find: "Exercise 2",
  },
  [day1 + "Exercises/ExercisesXPNinja"]: {
    alt: "Console comparing the BMI of two people and passing or failing two lists of grades.",
    ...consoleCard(478, 14),
  },
  [day1 + "DailyChallenge/DailyChallengeNotBad"]: {
    alt: "Page that replaced the words not that bad with good inside the typed sentence.",
    ...view({ frame: 560, width: 376, y: 14 }),
    input: "This dinner is not that bad! You cook well",
    async run({ app, frame }) {
      await frame(900);
      await button(app, "Run").click();
      await frame(2000);
    },
  },
  [day1 + "DailyChallenge/DailyChallengeStars"]: {
    alt: "Page drawing a triangle of six rows of stars with two nested loops.",
    ...view({ frame: 560, width: 300, y: 70 }),
    async run({ app, frame }) {
      await frame();
      await button(app, "One loop").click();
      await frame(1300);
      await button(app, "Two nested loops").click();
      await frame(1600);
    },
  },
  [day1 + "DailyChallenge/BubbleSort"]: {
    alt: "Console logging every comparison and swap of a bubble sort on ten numbers.",
    ...consoleLines(430),
    find: "Pass 1",
  },
  [day2 + "Exercises/ExercisesXP"]: {
    alt: "Book list built by JavaScript with two covers, the book already read is written in red.",
    subject: "Shopping bills and book list",
    ...view({ frame: 640, height: 640, y: 232 }),
    film: true,
    async run({ app }) {
      await button(app, "Run 7").click();
      await toBottom(app);
    },
  },
  [day2 + "Exercises/ExercisesXPGold"]: {
    alt: "Five by five table of column and row numbers with its diagonal painted red.",
    ...view({ frame: 560, width: 370, y: 76 }),
  },
  [day2 + "Exercises/ExercisesXPNinja"]: {
    alt: "Calendar of September 2012 drawn by JavaScript as a table that starts on Monday.",
    ...view({ frame: 560, width: 357, y: 128 }),
  },
  [day2 + "Exercises/BuildFacebook1"]: {
    alt: "Mock sign-in page after the only user, Mira, signs in: a newsfeed with three posts.",
    ...view({ frame: 620, height: 700, width: 578, x: 12, y: 188 }),
    input: "mira\nmira-demo",
    async run({ app, frame }) {
      await frame(1000);
      await app.click("#sign-in");
      await frame(2200);
    },
  },
  [day2 + "Exercises/BuildFacebook2"]: {
    alt: "Mock sign-in with three demo accounts: Luca is signed in and sees the newsfeed.",
    ...view({ frame: 620, height: 700, width: 578, x: 12, y: 188 }),
    input: "noam\nluca-demo\nluca\nluca-demo",
    async run({ app, frame }) {
      await frame(900);
      await app.click("#sign-in");
      await frame(1500);
      await app.click("#sign-in");
      await frame(2200);
    },
  },
  [day2 + "DailyChallenge/DailyChallengePlanets"]: {
    alt: "Eight colored planets on a black page, with small moons spread around six of them.",
    ...view({ frame: 730, width: 692, x: 10, y: 2 }),
  },
  [day2 + "DailyChallenge/WordsInTheStars"]: {
    alt: "Console printing five comma-separated phrases, one per line, inside a rectangle of stars.",
    ...consoleCard(392),
    input: "Learning, JavaScript, one, star, at a time",
  },
  [day3 + "Exercises/ExercisesXP"]: {
    alt: "Page with its bold words highlighted in blue and the volume of a sphere of radius 3.",
    ...view({ frame: 680, height: 500, y: 61 }),
    async run({ app, frame }) {
      await toBottom(app);
      await frame();
      await app.fill("#radius", "3");
      await frame();
      await app.click("#submitVol");
      await frame(1100);
      await app.hover("#boldPara");
      await frame(1600);
    },
  },
  [day3 + "Exercises/ExercisesXPAnimations"]: {
    alt: "Red box that slid across a yellow square until it reached the right edge.",
    ...view({ frame: 560, width: 448, height: 700 }),
    async run({ page, app, frame }) {
      await frame(600);
      await button(app, "Click Me").click();
      for (let step = 0; step < 6; step++) await frame(160);
      await page.waitForTimeout(2500);
      await frame(1400);
    },
  },
  [day3 + "Exercises/ExercisesXPGold"]: {
    alt: "Forms built by JavaScript with the color red removed and a shopping list of three items.",
    ...view({ frame: 660, height: 700, y: 180 }),
    async run({ app, frame }) {
      await frame();
      await button(app, "Select and Remove").click();
      await frame();
      for (const item of ["Bread", "Tomatoes", "Coffee"]) {
        await app.getByPlaceholder("What do you need to buy?").fill(item);
        await button(app, "AddItem").click();
        await frame(item === "Coffee" ? 1600 : 700);
      }
    },
  },
  [day3 + "Exercises/ExercisesXPNinja"]: {
    alt: "Tip calculator splitting a bill between four people above an email marked as valid.",
    ...view({ frame: 720, width: 690, height: 700, x: 12, y: 76 }),
    async run({ app, frame }) {
      await app.fill("#billAmt", "240");
      await app.selectOption("#serviceQual", "0.2");
      await app.fill("#numOfPeople", "4");
      await frame();
      await app.click("#calculate");
      await frame(1000);
      await app.fill("#emailInput", "maya@example");
      await button(app, "Check").click();
      await frame(1100);
      await app.fill("#emailInput", "maya@example.com");
      await button(app, "Check").click();
      await frame(1600);
    },
  },
  [day3 + "DailyChallenge/Letters"]: {
    alt: "Text field that kept only the letters of the typed text and submitted HelloWorld.",
    ...view({ frame: 550 }),
    async run({ app, frame }) {
      await frame();
      for (const part of ["Hel", "lo", "2026", "World", "!"]) {
        await app.locator("#lettersInput").pressSequentially(part);
        await frame(part === "!" ? 1100 : 700);
      }
      await button(app, "Submit").click();
      await frame(1600);
    },
  },
  [day3 + "DailyChallenge/TellTheStory"]: {
    alt: "Mad Libs form with five filled words and the short story that it generated.",
    ...view({ frame: 660, y: 62 }),
    async run({ app, frame }) {
      const words = {
        noun: "dragon",
        adjective: "sleepy",
        person: "Maya",
        verb: "paints",
        place: "Haifa",
      };
      for (const [id, word] of Object.entries(words)) {
        await app.fill("#" + id, word);
        await frame(350);
      }
      await app.click("#lib-button");
      await frame(1400);
      const story = app.locator("#story");
      const first = await story.textContent();
      await app.click("#shuffle");
      await app.waitForFunction(
        before => {
          const next = document.getElementById("story").textContent;
          return next !== before && next.includes("Maya") && next.includes("Haifa");
        },
        first,
        { timeout: 5000 }
      );
      await frame(1800);
    },
  },
  [day3 + "Exercises/MiniProjectCreateaSignInForm"]: {
    alt: "Sign In form filled in next to the red panel that slides over to hide the other form.",
    ...view({ frame: 880, height: 700, y: 77 }),
    async run({ app, frame }) {
      await frame(700);
      await app.fill("#signup-name", "Maya Levi");
      await app.fill("#signup-email", "maya@example.com");
      await app.click("#toSignIn");
      await frame(1500);
      await app.fill("#signin-email", "maya@example.com");
      await app.fill("#signin-password", "demo-pass-1");
      await frame(1600);
    },
  },
  [day4 + "Exercises/ExercisesXP"]: {
    alt: "Juice bar exercise where nested functions wrote the sentence for a large juice.",
    ...view({ frame: 640, height: 450, y: 2 }),
    film: true,
    async run({ app }) {
      await button(app, "Make juice").click();
      await toBottom(app);
    },
  },
  [day4 + "Exercises/ExercisesXPGold"]: {
    alt: "Console with a mountain made of slashes and the results of closures, currying and compose.",
    ...consoleCard(322),
  },
  [day4 + "Exercises/ExercisesXPNinja"]: {
    alt: "Console where chained mergeWords calls print the sentence There is no spoon.",
    subject: "Chained mergeWords calls",
    ...consoleCard(300),
  },
  [day4 + "DailyChallenge/Groceries"]: {
    alt: "Console showing that a copied string stays John while the shared groceries object changes.",
    ...consoleLines(456),
    console: true,
    async run({ app, page, frame }) {
      await app.click("#btn2");
      for (let line = 0; line <= 8; line++) {
        await page.locator("#log").evaluate((log, top) => {
          log.style.maxHeight = "none";
          log.parentElement.dataset.offset = String(top);
        }, line * 19);
        await frame(line ? 260 : 1300);
      }
      await frame(1000);
    },
  },
  [day5 + "DailyChallenge/TodoList"]: {
    alt: "To-do list with four tasks, one of them ticked and crossed out in red.",
    ...view({ frame: 560, y: 15 }),
    async run({ app, frame }) {
      const tasks = ["Water the plants", "Practice guitar", "Push the homework", "Buy coffee"];
      await frame();
      for (const task of tasks) {
        await app.fill("#taskInput", task);
        await button(app, "Submit").click();
        await frame(600);
      }
      await app.locator(".task", { hasText: tasks[1] }).getByRole("checkbox").check();
      await frame(1600);
    },
  },
  [day5 + "Exercises/drumset-mini"]: {
    alt: "Browser drum kit of nine lettered pads, with the snare pad lit while its sound plays.",
    ...view({ frame: 830, height: 880, y: 66 }),
    async run({ page, app, frame }) {
      // A pad stays lit for 120 ms, so keep hitting its key while the picture is taken.
      const roll = key => {
        let playing = true;
        const hits = (async () => {
          while (playing && !page.isClosed()) await app.press("body", key, { delay: 20 });
        })().catch(() => {});
        return () => {
          playing = false;
          return hits;
        };
      };
      await app.getByRole("heading").first().click();
      await frame(400);
      for (const key of ["d", "s", "j", "s", "d", "k"]) {
        const stop = roll(key);
        await page.waitForTimeout(80);
        await frame(260);
        await stop();
        await page.waitForTimeout(150);
      }
      roll("j");
      await page.waitForTimeout(80);
      await frame(500);
    },
  },
  [day5 + "Exercises/MiniProjectColoringGame"]: {
    alt: "Pixel board with a night scene painted on it: purple hills, a red house and a moon.",
    ...view({ frame: 640, height: 880, y: 120 }),
    async run({ page, app, frame }) {
      await app.selectOption("#sizeSelect", "24");
      const cells = app.locator(".cell");
      const first = await cells.first().boundingBox();
      const second = await cells.nth(25).boundingBox();
      const step = second.x - first.x;
      const at = (row, column) => [first.x + 12 + column * step, first.y + 12 + row * step];
      await frame(500);
      for (const [letter, name] of swatches) {
        await app.getByTitle(name).click();
        for (const [row, line] of scene.entries()) {
          for (const run of line.matchAll(new RegExp(letter + "+", "g"))) {
            await page.mouse.move(...at(row, run.index));
            await page.mouse.down();
            await page.mouse.move(...at(row, run.index + run[0].length - 1), {
              steps: run[0].length * 2,
            });
            await page.mouse.up();
          }
        }
        await frame(letter === "O" ? 1800 : 450);
      }
    },
  },
  [remote + "OptionalJSExercises"]: {
    alt: "String exercises page that checks the phrase Never odd or even and calls it a palindrome.",
    subject: "String functions page",
    ...view({ frame: 530, height: 600, width: 500, x: 15, y: 150 }),
    async run({ app, frame }) {
      await app.fill("#text-input", "Never odd or even");
      for (const name of ["reverse", "vowels", "capitalize", "palindrome"]) {
        await app.selectOption("#exercise-select", name);
        await button(app, "Run").click();
        await frame(1200);
      }
    },
  },
  [remote + "ExercisesXP1/exercise1_todo"]: {
    alt: "To-do app with All, Active and Completed filters and two of its three tasks ticked.",
    ...view({ frame: 620, height: 700, y: 22 }),
    async run({ app, frame }) {
      for (const task of ["Read the brief", "Write the tests", "Fix the navbar"]) {
        await app.fill("#newTodo", task);
        await button(app, "Add").click();
      }
      await frame();
      await app.getByRole("checkbox").nth(0).check();
      await app.getByRole("checkbox").nth(2).check();
      await frame();
      await button(app, "Active").click();
      await frame(1100);
      await button(app, "Completed").click();
      await frame(1100);
      await button(app, "All").click();
      await frame(1400);
    },
  },
  [remote + "ExercisesXP1/exercise2_color_guess"]: {
    alt: "Color game in hard mode: the typed red, green and blue values match the painted color.",
    subject: "RGB color guessing game",
    ...view({ frame: 660, height: 880, y: 46 }),
    async run({ app, frame }) {
      await app.selectOption("#difficulty", "hard");
      const readColor = () =>
        app.locator("#target").evaluate(el => el.style.backgroundColor.match(/\d+/g).map(Number));
      const guess = async ([red, green, blue]) => {
        await app.fill("#r", String(red));
        await app.fill("#g", String(green));
        await app.fill("#b", String(blue));
        await frame();
        await button(app, "Guess").click();
      };
      // Skip the grey and dark rounds, the way a player presses Next Color.
      let color = await readColor();
      while (Math.max(...color) < 190 || Math.min(...color) > 90) {
        await button(app, "Next Color").click();
        color = await readColor();
      }
      await frame(900);
      await guess(color.map(channel => Math.floor(channel / 10) * 10 + (channel % 10 ? 0 : 5)));
      await frame(1300);
      await guess(color);
      await frame(1700);
    },
  },
  [remote + "ExercisesXP1/exercise3_calculator"]: {
    alt: "Pocket calculator with memory keys showing 17520, the result of 48 times 365.",
    ...view({ frame: 480, height: 880, width: 436, x: 22, y: 88 }),
    async run({ app, frame }) {
      await frame(500);
      for (const key of "48×365=") {
        await button(app, key).click();
        if (key !== "×") await frame(key === "=" ? 1800 : 450);
      }
    },
  },
  [remote + "ExercisesXP1/exercise4_whack_a_mole"]: {
    alt: "Whack-a-Mole board of nine holes with a hamster in one of them and the score going up.",
    ...view({ frame: 752, height: 880, y: 44 }),
    async run({ app, frame }) {
      await frame(500);
      await app.click("#startBtn");
      for (let hit = 0; hit < 7; hit++) {
        await frame(450);
        await app.click(".cell.active");
      }
      await frame(900);
    },
  },
  [remote + "ExercisesXP2/exercise1_timer"]: {
    alt: "Page where a timer added five Hello World paragraphs, one every two seconds.",
    subject: "Timed Hello World paragraphs",
    ...view({ frame: 560, width: 544, x: 8, y: 30 }),
    async run({ app, frame }) {
      await frame(800);
      for (const count of [2, 3, 4, 5]) {
        await app.locator(`#container p:nth-child(${count})`).waitFor();
        await frame(count === 5 ? 1600 : 800);
      }
    },
  },
  [remote + "ExercisesXP2/exercise2_move_box"]: {
    alt: "Red box at the right edge of a yellow square after sliding there one pixel at a time.",
    ...view({ frame: 560, width: 480, height: 700, x: 8, y: 34 }),
    async run({ page, app, frame }) {
      await frame(600);
      await button(app, "Click Me").click();
      for (let step = 0; step < 6; step++) await frame(160);
      await page.waitForTimeout(2500);
      await frame(1400);
    },
  },
  [remote + "ExercisesXP2/exercise3_drag_drop"]: {
    alt: "Red box that centered itself in a yellow target after being dropped inside it.",
    ...view({ frame: 560, width: 480, x: 8, y: 34 }),
    async run({ page, app, frame }) {
      const center = async selector => {
        const box = await app.locator(selector).boundingBox();
        return [box.x + box.width / 2, box.y + box.height / 2];
      };
      const [x, y] = await center("#target");
      const drag = async (...path) => {
        await page.mouse.move(...(await center("#box")));
        await page.mouse.down();
        for (const [dx, dy] of path) {
          await page.mouse.move(x + dx, y + dy, { steps: 6 });
          await frame(260);
        }
        await page.mouse.up();
      };
      await frame(600);
      await drag([20, 40], [95, 10]);
      await frame(900);
      await drag([-40, 50], [20, 30], [35, -25]);
      await frame(1600);
    },
  },
};
