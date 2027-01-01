/** A terminal of this width. Long lines wrap inside it, so the window is sized to match. */
const terminal = width => ({
  width,
  viewport: [Math.round(((width + 46) / 0.56 + 20) / 0.92), 900],
});

/**
 * A terminal framed from one output line on, with only whole lines in the picture. Near the end
 * of the output scrolling cannot lift that line to the top, so the frame moves down instead.
 */
function terminalFrom(line, width, play) {
  const offset = [0, 0];
  const run = async ({ page }) => {
    if (play) await play(page);
    offset[1] = await page.evaluate(frameLine, { line, height: width / 1.6 });
  };
  return { ...terminal(width), offset, run };
}

function frameLine({ line, height }) {
  const output = document.getElementById("output");
  const text = output.textContent;
  const at = text.lastIndexOf(line);
  if (at < 0) throw new Error("No output line with: " + line);
  const start = text.lastIndexOf("\n", at) + 1;
  const range = document.createRange();
  range.setStart(output.firstChild, start);
  range.setEnd(output.firstChild, at + line.length);
  const box = range.getClientRects()[0];
  const pitch = parseFloat(getComputedStyle(output).lineHeight);
  const afterBlank = start < 2 || text[start - 2] === "\n";
  const spare = height - Math.floor((height - 8) / pitch) * pitch;
  const margin = afterBlank ? Math.max(spare - 5, spare / 2) : 2;
  const screen = output.parentElement;
  const wanted = box.top - (pitch - box.height) / 2 - margin - screen.getBoundingClientRect().top;
  const before = screen.scrollTop;
  screen.scrollTop += wanted;
  return wanted - (screen.scrollTop - before);
}

/** Run another program of the same exercise, the way a visitor picks it from the Program menu. */
async function program(page, label, input) {
  await page.selectOption("#program", { label });
  if (input !== undefined) await page.fill("#answers", input);
  await rerun(page);
}

async function rerun(page) {
  await page.click("#run");
  await page.waitForFunction(() => ["done", "error"].includes(document.body.dataset.state), null, {
    timeout: 60000,
  });
  if ((await page.evaluate(() => document.body.dataset.state)) !== "done")
    throw new Error(await page.locator("#output").textContent());
}

/** The computer picks at random: play the same rounds again until the last one is a win. */
async function playUntilWin(page) {
  const lastRound = async () =>
    (await page.locator("#output").textContent()).split("Result:").at(-1);
  for (let game = 0; game < 20 && !(await lastRound()).includes("WIN"); game++) await rerun(page);
}

const DAY1 = "Week2OOP/Day1IntroductiontoOOP";
const DAY2 = "Week2OOP/Day2OOPInheritanceEncapsulationPolymorphism";
const DAY3 = "Week2OOP/Day3OOPandModules";
const DAY4 = "Week2OOP/Day4PythonFileIOJSONandAPI";
const DAY5 = "Week2OOP/Day5MiniProject";
const REMOTE = "Week2OOP/RemoteLearningOOP";

export default {
  [`${DAY1}/DailyChallenge`]: {
    alt: "Terminal listing McDonald's farm in aligned columns: 5 cows, 2 sheep and 12 goats, then E-I-E-I-0!",
    ...terminal(420),
    width: 436,
    offset: [-8, -12],
  },
  [`${DAY1}/Exercises/ExercisesXP`]: {
    alt: "Terminal naming Nala as the oldest cat at 7 years, then Rex the dog barking and jumping 100 cm high.",
    ...terminal(440),
  },
  [`${DAY1}/Exercises/ExercisesXPGold`]: {
    alt: "Terminal adding Falafel, updating Soup and removing Hamburger, then the restaurant menu with prices.",
    ...terminalFrom(">>> MenuManager demo", 480),
  },
  [`${DAY1}/Exercises/ExercisesXPNinja`]: {
    alt: "Terminal with the outgoing and incoming text messages of two phones planning a trip to Be'er Sheva.",
    ...terminalFrom("Outgoing messages from +972-50", 480),
  },
  [`${DAY2}/DailyChallenge/DNA`]: {
    alt: "Terminal where the best organism climbs to 100 of 100 ones and a perfect DNA appears after 700 generations.",
    ...terminalFrom("Generation  400", 475),
    quality: 66,
  },
  [`${DAY2}/DailyChallenge/Pagination`]: {
    alt: "Terminal paging through the alphabet four letters at a time, with two page numbers refused.",
    width: 280,
    viewport: [341, 900],
  },
  [`${DAY2}/Exercises/ExercisesXP`]: {
    alt: "Terminal where three cat breeds take a walk and the dogs Rex and LunaDog bark and win their fights.",
    ...terminal(410),
  },
  [`${DAY2}/Exercises/ExercisesXPGold`]: {
    alt: "Terminal of a bank account: a deposit, a withdrawal, one denied by the minimum balance and a final 300.",
    ...terminal(335),
  },
  [`${DAY2}/Exercises/ExercisesXPNinja`]: {
    alt: "Terminal running Conway's Game of Life: a blinker of three cells turning from a row into a column.",
    ...terminalFrom("Generation 1\n.....\n..█", 262),
    viewport: [322, 900],
  },
  [`${DAY3}/DailyChallenge/Circle`]: {
    alt: "Terminal adding a circle of radius 3 to one of radius 4, comparing them and sorting five circles.",
    ...terminal(400),
  },
  [`${DAY3}/DailyChallenge/Translator`]: {
    alt: "Terminal printing a dictionary of French greetings in English, from Bonjour: Hello to See you soon.",
    ...terminal(380),
    width: 396,
    offset: [-8, -11],
  },
  [`${DAY3}/DailyChallenge/UserInfo`]: {
    alt: "Terminal taking five name, age and score records and printing them sorted by name, then by age.",
    ...terminal(440),
  },
  [`${DAY3}/Exercises/ExercisesXP`]: {
    alt: "Terminal adding Currency objects up to 20 dollars, then a TypeError for mixing dollars and shekels.",
    ...terminal(480),
  },
  [`${DAY3}/Exercises/ExercisesXPGold`]: {
    alt: "Terminal converting one billion seconds into years on each planet, from Mercury to Neptune.",
    ...terminal(380),
    find: "Space age for",
  },
  [`${DAY3}/Exercises/ExercisesXPNinja`]: {
    alt: "Terminal showing 25 °C as 77 °F and 298.15 K, then two quantum particles becoming entangled.",
    ...terminalFrom(">>> Temperature demo", 460),
  },
  [`${DAY3}/Exercises/RemoteExerciseExtendingList`]: {
    alt: "Terminal testing typed lists: names sorted, 42 rejected as not a string, a total and an average.",
    ...terminal(460),
  },
  [`${DAY4}/DailyChallenge/TextAnalysis`]: {
    alt: "Terminal counting the word hello three times, listing unique words and cleaning the punctuation.",
    ...terminal(480),
  },
  [`${DAY4}/Exercises/ExercisesXP`]: {
    alt: "Terminal with a sentence of six random words, then an employee's JSON with a salary of 7000.",
    ...terminal(480),
  },
  [`${DAY4}/Exercises/ExercisesXPGold`]: {
    alt: "Terminal printing the restaurant menu from a JSON file with prices, falafel plate just added.",
    input: "2\nFalafel plate\n36\n1\n4",
    ...terminal(360),
    find: "--- Restaurant Menu ---",
  },
  [`${DAY4}/Exercises/ExercisesXPNinja`]: {
    alt: "Terminal refusing a Valentine's dish that breaks the naming rules and the XX,14 price pattern.",
    ...terminalFrom("Valentine item name", 380, page =>
      program(page, "Ninja menu", "2\nChocolate Cake 2\n19,90\n5")
    ),
  },
  [`${DAY4}/Exercises/SysGuessGame`]: {
    alt: "Terminal guessing a number from 1 to 10: a word and a 12 are refused, then 5 wins on the third try.",
    input: "seven\n12\n8\n3\n5",
    ...terminal(410),
  },
  [`${DAY4}/Exercises/TranslatorUsingFiles`]: {
    alt: "Terminal showing the Japanese text file made from five English lines about learning Python.",
    input:
      "Good morning\nHello\nToday I am learning Python.\nI like making small useful tools.\nThank you",
    ...terminal(340),
  },
  // The benchmark of local byte streams prints 0.000 s everywhere, so the tests tell more here.
  [`${DAY5}/DailyChallenge/Modules`]: {
    alt: "Terminal running the page load timer's own tests: both the measurement and the benchmark pass.",
    ...terminal(480),
    run: async ({ page }) => {
      await program(page, "Run unit tests");
    },
  },
  [`${DAY5}/DailyChallenge/OOPQuiz`]: {
    alt: "Terminal shuffling a deck of 52 cards, dealing a hand of five and counting the 47 cards left.",
    ...terminal(335),
  },
  [`${DAY5}/Exercises/AnagramChecker`]: {
    alt: "Terminal confirming TEAM as a valid word and listing its anagrams: mate, meat, meta and tame.",
    ...terminalFrom("   ★ ANAGRAM CHECKER", 466),
  },
  [`${DAY5}/Exercises/RockPaperScissors`]: {
    alt: "Terminal game of rock, paper, scissors: the last round won and the final score of wins and losses.",
    input: "1\np\n1\nr\n1\ns\n1\np\n3",
    ...terminalFrom("You chose", 480, playUntilWin),
  },
  [`${DAY5}/Exercises/WeatherApp`]: {
    alt: "Humidity chart for three days of sample Paris weather, its bars rising from 50 to 77 percent.",
    ...terminal(406),
    run: async ({ page }) => {
      await program(page, "Humidity chart");
    },
  },
  [`${REMOTE}/DailyChallenge/AirManagement`]: {
    alt: "Terminal departure board of Tel Aviv with flights to London and Paris and the plane landing at LHR.",
    ...terminal(470),
    offset: [0, -12],
  },
  [`${REMOTE}/Exercises/MiniProjectVaccines`]: {
    alt: "Terminal vaccination queue of five people, reordered by priority and age, with Ben called first.",
    ...terminal(400),
  },
  "Week14MoreTopicsAndInterviews/Day8InterviewAssignments/Exercises/JuniorDeveloperAssignment": {
    alt: "Terminal where the meme API answers 201 to a new captioned meme and returns it as JSON.",
    ...terminal(509),
  },
};
