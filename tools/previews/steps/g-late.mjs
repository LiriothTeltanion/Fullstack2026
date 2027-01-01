const W10D1 = "Week10AdvancedTypeScriptAndAuthentication/Day1UsingTypeScriptWithReact";
const W10D2 = "Week10AdvancedTypeScriptAndAuthentication/Day2MiniProject";
const W10D4 =
  "Week10AdvancedTypeScriptAndAuthentication/Day4TypeScriptAuthenticationProject/Exercises";
const W10R = "Week10AdvancedTypeScriptAndAuthentication/RemoteLearningAuthAndTypeScript/Exercises";
const W14 = "Week14MoreTopicsAndInterviews";
const W6 = "Week6DatabasesAndNodejs";

/** Close-up of the nth query result of a SQL lab. */
const result = (n, size, alt, subject) => ({
  ...(alt && { alt }),
  ...(subject && { subject }),
  viewport: [size, 900],
  width: size - 44,
  target: `#answer > small:nth-of-type(${n})`,
  offset: [-12, -11],
});

/**
 * SQL editor and result side by side. The visitor keeps the setup of the script (everything
 * before `setup`) and the questions between `from` and `until`, runs them and scrolls down to them.
 */
const query = (alt, { setup, from, until }, view) => ({
  alt,
  viewport: [742, 560],
  width: 702,
  target: "#bench",
  offset: [-10, -9],
  async run({ page }) {
    const editor = page.getByLabel("SQL editor");
    const script = await editor.inputValue();
    const cut = text => {
      const at = script.indexOf(text);
      if (at < 0) throw new Error("No line in the script with: " + text);
      return at;
    };
    const questions = script.slice(cut(from), until ? cut(until) : undefined).trimEnd();
    await editor.fill((setup ? script.slice(0, cut(setup)) : "") + questions + "\n");
    await page.getByRole("button", { name: "Run SQL" }).click();
    await page.waitForFunction(() =>
      /statements/.test(document.getElementById("status").textContent)
    );
    // Whole lines only: the last one is blank, so the editor can stop on a line edge.
    await editor.evaluate(box => {
      const line = parseFloat(getComputedStyle(box).lineHeight);
      const end = box.scrollHeight - box.clientHeight - line;
      box.scrollTop = end > 0 ? Math.ceil((end - 8) / line) * line + 8 : 0;
    });
    await page.mouse.move(0, 0);
  },
  ...view,
});
/** The editor sits lower when the lab has a list of query files. */
const withFiles = { offset: [-10, -2] };
/** A taller editor moves the "Inspect starting tables" line out of the frame. */
const withTables = { viewport: [742, 608] };
/** Only the result panel, for results that are too wide for half of the page. */
const panel = size => ({
  viewport: [size, 900],
  width: Math.round(size * 0.92) + 16,
  target: "#result",
  offset: [-8, -8],
});

export default {
  [`${W10D1}/Exercises/ExercisesXP`]: {
    alt: "Typed greetings for Kevin and Maya above a counter that reads 13 after its plus and minus buttons.",
    viewport: [664, 900],
    width: 664,
    target: "main .card",
    offset: [-16, -16],
    async run({ app, frame }) {
      const up = app.getByRole("button", { name: "+1" });
      await frame(900);
      for (let i = 0; i < 4; i++) {
        await up.click();
        await frame(450);
      }
      await app.getByRole("button", { name: "-1" }).click();
      await frame(1600);
    },
  },
  [`${W10D1}/Exercises/ExercisesXPGold`]: {
    alt: "Shopping list with quantities, the eggs ticked as bought, just switched to the light theme.",
    viewport: [560, 900],
    width: 560,
    target: "main .card:nth-of-type(2)",
    offset: [-16, -14],
    async run({ app, frame }) {
      const add = async (name, count) => {
        await app.getByLabel("Item").fill(name);
        await app.getByLabel("Quantity").fill(String(count));
        await app.getByRole("button", { name: "Add" }).click();
      };
      await frame(700);
      await app.locator("main input").first().fill("Maya");
      await frame(700);
      await add("tomatoes", 6);
      await frame(500);
      await add("eggs", 12);
      await frame(500);
      await add("olive oil", 1);
      await frame(700);
      await app.getByLabel("12 × eggs").check();
      await frame(900);
      await app.getByRole("button", { name: "Switch to light theme" }).click();
      await app.waitForTimeout(400);
      await frame(2000);
    },
  },
  [`${W10D1}/Exercises/ExercisesXPNinja`]: {
    alt: "Typed country table sorted by population, from Japan with 124 million people downwards.",
    viewport: [684, 900],
    width: 684,
    target: "main .card",
    offset: [-16, -14],
    async run({ app, frame }) {
      const header = name => app.getByRole("columnheader", { name }).getByRole("button");
      await frame(900);
      await header("Country").click();
      await frame(1100);
      await header("Population").click();
      await frame(1100);
      await header("Population").click();
      await frame(2000);
    },
  },
  [`${W10D1}/DailyChallenge/TypeScriptReactTodo`]: {
    alt: "Todo list sorted by priority: high tasks first, a low one completed and three left to do.",
    viewport: [632, 900],
    width: 632,
    target: "main .card",
    offset: [-16, -14],
    async run({ app, frame }) {
      const add = async (text, priority) => {
        await app.getByLabel("New todo").fill(text);
        await app.getByLabel("Priority").selectOption(priority);
        await app.getByRole("button", { name: "Add" }).click();
      };
      await frame(600);
      await add("Water the plants", "low");
      await frame(600);
      await add("Read the React docs", "medium");
      await frame(600);
      await add("Send the homework", "high");
      await frame(700);
      await add("Practise SQL joins", "medium");
      await frame(700);
      await app.getByLabel(/Water the plants/).check();
      await frame(900);
      await app.getByRole("button", { name: "completed" }).click();
      await frame(1000);
      await app.getByRole("button", { name: "all" }).click();
      await frame(1800);
    },
  },
  [`${W10D1}/DailyChallenge/BookList`]: {
    alt: "Reading list with four fictional books on the shelf, the last one just added with the form.",
    viewport: [692, 900],
    width: 692,
    target: "section",
    offset: [-16, -24],
    async run({ app, frame }) {
      await frame(1100);
      await app.getByLabel("Book title").fill("The Lighthouse Library");
      await app.getByLabel("Author").fill("Nora Vidal");
      await app.getByRole("button", { name: "Add book" }).click();
      await frame(2000);
    },
  },
  [`${W10D2}/DailyChallenge/GenericData`]: {
    alt: "One generic data component with tabs for recipes, users, posts and todos, showing the users it loaded.",
    viewport: [600, 900],
    width: 600,
    async run({ app, frame }) {
      for (const tab of ["posts", "todos", "users"]) {
        await app.getByRole("tab", { name: tab }).click();
        await app.waitForTimeout(400);
        await frame(1300);
      }
    },
  },
  [`${W10D2}/Exercises/PersonalBook`]: {
    alt: "Reading list of four books with status buttons for finished, reading and to read.",
    viewport: [700, 900],
    width: 700,
    target: "main .card",
    offset: [-16, -14],
    async run({ app, frame }) {
      await frame(800);
      await app.getByLabel(/Title/).fill("The Little Prince");
      await app.getByLabel(/Author/).fill("Antoine de Saint-Exupéry");
      await app.getByLabel(/Genre/).fill("Fable");
      await frame(800);
      await app.getByRole("button", { name: "Add book" }).click();
      await frame(900);
      await app.getByRole("button", { name: "to read" }).first().click();
      await frame(900);
      await app.getByRole("button", { name: "reading" }).first().click();
      await frame(1700);
    },
  },
  [`${W10D2}/Exercises/RecipeBookApp`]: {
    alt: "Recipe book filtered by ingredient, with a favourite recipe open on its ingredients and steps.",
    viewport: [724, 900],
    width: 724,
    target: "section.card",
    offset: [-16, -14],
    async run({ app, frame }) {
      const form = app.locator("#recipeEntryForm");
      await form.locator("#recipeTitle").fill("Arepas with cheese");
      await form.locator("#ingredients").fill("corn flour\nwarm water\nwhite cheese");
      await form
        .locator("#instructions")
        .fill("Knead, shape into discs, grill ten minutes per side and fill.");
      await form.locator("[name=minutes]").fill("30");
      await frame(900);
      await form.getByRole("button", { name: "Save recipe" }).click();
      await frame(1000);
      await app.locator("#search").fill("cheese");
      await frame(1000);
      await app
        .getByRole("button", { name: /Favorite/ })
        .first()
        .click();
      await frame(900);
      await app.getByText("Ingredients and instructions").first().click();
      await frame(1900);
    },
  },
  [`${W10D4}/AdvancedFunctionalities`]: {
    alt: "Console of the sign-up rules: reader_02 gets the role user, a weak password three complaints.",
    viewport: [510, 900],
    width: 470,
    offset: [-8, -7],
    async run({ page }) {
      // The console is a scroll box: start at the second user.
      await page.locator("#output").evaluate(box => box.scrollTo(0, 121));
    },
  },
  [`${W10D4}/CollaborativeStorytellingApp`]: {
    alt: "Shared story by maya with daniel as contributor, and the buttons to continue it or invite more.",
    viewport: [640, 900],
    width: 600,
    target: "article.card",
    offset: [-4, -12],
    async run({ page, app, frame }) {
      await app.getByRole("link", { name: "Sign up" }).click();
      await app.getByLabel("Username").fill("maya");
      await app.getByLabel(/Email/).fill("maya@example.test");
      await app.getByLabel("Password").fill("lantern-2026");
      await app.getByRole("button", { name: "Sign up" }).click();
      await app.getByRole("link", { name: "Start a story" }).first().click();
      await app.getByLabel("Title").fill("The last train to the desert");
      await app
        .getByLabel("First lines")
        .fill("Nobody got off at the final stop, except a girl with a lantern and a map.");
      await app.getByRole("button", { name: "Publish" }).click();
      await app.getByRole("button", { name: "Continue the story" }).waitFor();
      await page.waitForTimeout(300);
      await frame(1200);
      await app.getByLabel("Contributor username").fill("daniel");
      await frame(900);
      await app.getByRole("button", { name: "Add contributor" }).click();
      await page.waitForTimeout(400);
      await frame(2000);
    },
  },
  [`${W10R}/AuthenticationProject`]: {
    alt: "Protected profile page greeting Maya Levi, with an edited bio and the message Profile saved.",
    viewport: [672, 900],
    width: 672,
    target: ".card",
    offset: [-16, -14],
    async run({ page, app, frame }) {
      await app.getByRole("button", { name: /Sign up/ }).click();
      await app.getByLabel("Name").fill("Maya Levi");
      await app.getByLabel("Email").fill("maya@example.test");
      await app.getByLabel("Password").fill("lantern-2026");
      await frame(900);
      await app.getByRole("button", { name: "Sign up" }).click();
      await page.waitForTimeout(500);
      await frame(900);
      await app.getByLabel(/Bio/).fill("I build small apps and write down what I learn.");
      await frame(700);
      await app.getByRole("button", { name: "Save profile" }).click();
      await page.waitForTimeout(400);
      await frame(1900);
    },
  },
  "Week12FinalProject/Day1CapstoneSubmission/CapstoneProject": {
    alt: "Capstone starter list with four items added one by one, two of them already ticked as done.",
    viewport: [600, 900],
    width: 560,
    target: "form.card",
    offset: [-16, -14],
    async run({ page, app, frame }) {
      const add = async title => {
        await app.getByLabel("New item").fill(title);
        await app.getByRole("button", { name: "Add" }).click();
        await page.waitForTimeout(250);
        await frame(600);
      };
      await frame(600);
      for (const title of [
        "Deploy the client",
        "Write the README",
        "Connect PostgreSQL",
        "Plan the tables",
      ])
        await add(title);
      for (const title of ["Plan the tables", "Connect PostgreSQL"]) {
        await app.getByLabel(title).click();
        await page.waitForTimeout(200);
        await frame(800);
      }
      await frame(1200);
    },
  },
  [`${W14}/Day1AWSAndJWT/Exercises/JWTWithPERN`]: {
    alt: "Protected profile greeting maya after signing up, with the note that the server checks the token.",
    viewport: [600, 900],
    width: 600,
    target: "main",
    offset: [-90, -12],
    async run({ page, app, frame }) {
      await frame(700);
      await app.getByRole("button", { name: /Sign up/ }).click();
      await app.getByLabel("Username").fill("maya");
      await app.getByLabel("Email").fill("maya@example.test");
      await app.getByLabel("Password").fill("lantern-2026");
      await frame(1000);
      await app.getByRole("button", { name: "Sign up" }).click();
      await page.waitForTimeout(500);
      await frame(2200);
    },
  },
  [`${W14}/Day2DeployWithRender/Exercises/DeployReactAndNode`]: {
    alt: "Deploy Tips card with advice for static sites and a green dot saying that the API is online.",
    viewport: [640, 900],
    width: 640,
    target: "main",
    offset: [-40, -22],
    async run({ page, app, frame }) {
      await frame(1100);
      for (let i = 0; i < 3; i++) {
        await app.getByRole("button", { name: "Another tip" }).click();
        await page.waitForTimeout(300);
        await frame(1400);
      }
    },
  },
  [`${W14}/Day3FullStackDeployment/Exercises/DeployFullStackApp`]: {
    alt: "Guestbook with three signed notes, newest first, each with its visitor, date and delete link.",
    viewport: [664, 1100],
    width: 664,
    target: "ul.messages",
    offset: [-16, -14],
    async run({ page, app, frame }) {
      for (const [name, text] of [
        ["Noa", "Lovely project, the whole app on one URL!"],
        ["Daniel", "Greetings from Haifa. Everything loads fast."],
        ["Maya", "I signed it from my phone on the train."],
      ]) {
        await app.getByLabel("Name").fill(name);
        await app.getByLabel(/Message/).fill(text);
        await app.getByRole("button", { name: "Sign the guestbook" }).click();
        await app.getByText(text).waitFor();
        await page.waitForTimeout(500);
        await frame(name === "Maya" ? 2200 : 1100);
      }
    },
  },
  [`${W14}/Day7MiniProjects/Exercises/MemeGenerator`]: {
    alt: "Meme generator with the caption typed in the form drawn in big capitals over a landscape.",
    viewport: [900, 900],
    width: 900,
    async run({ page, app, frame }) {
      await frame(900);
      await app.getByLabel("Top text").fill("One does not simply");
      await frame(700);
      await app.getByLabel("Bottom text").fill("center a div");
      await frame(900);
      await app.getByRole("button", { name: "Gen" }).click();
      await page.waitForTimeout(400);
      await frame(1800);
    },
  },
  [`${W14}/Day7MiniProjects/Exercises/SearchBookApp`]: {
    alt: "Book search results with cover, title, author and year, sorted from newest to oldest.",
    viewport: [730, 900],
    width: 730,
    target: "p.status",
    offset: [-16, -8],
    async run({ page, app, frame }) {
      await app.getByLabel("Search Google Books").fill("JavaScript");
      await app.getByRole("button", { name: "Search" }).click();
      await app.getByText("6 of 6 books").waitFor();
      await page.waitForTimeout(500);
      await frame(1500);
      for (const author of ["Noa", "Emil", ""]) {
        await app.getByLabel(/Filter these results/).fill(author);
        await page.waitForTimeout(200);
        await frame(author ? 1100 : 1800);
      }
    },
  },
  [`${W14}/Day7MiniProjects/Exercises/TicTacToe`]: {
    alt: "Tic tac toe against the computer: O wins and its winning line is highlighted.",
    viewport: [640, 900],
    width: 632,
    target: "#game-board",
    offset: [-156, -58],
    async run({ page, app, frame }) {
      await app.getByRole("button", { name: "Against the computer" }).click();
      await frame(600);
      const cells = app.locator("#game-board button");
      for (const index of [0, 1, 3, 2, 5, 6, 7, 8]) {
        const cell = cells.nth(index);
        if (/wins|Draw/.test(await app.getByRole("status").textContent())) break;
        if (await cell.isDisabled()) continue;
        await cell.click();
        await frame(500);
        await page.waitForTimeout(350);
        await frame(700);
      }
      await frame(1600);
    },
  },
  [`${W14}/Day7MiniProjects/DailyChallenge/LoginAndRegister`]: {
    alt: "Dashboard that opens after registration, welcoming Maya Levi with her email and joined date.",
    viewport: [560, 900],
    width: 500,
    target: ".account-card",
    offset: [-10, -20],
    async run({ page, app, frame }) {
      await frame(800);
      await app.getByRole("link", { name: "Create an account" }).click();
      await app.getByLabel("Name").fill("Maya Levi");
      await app.getByLabel("Email").fill("maya@example.test");
      await app.getByLabel("Password").fill("lantern-2026");
      await frame(1200);
      await app.getByRole("button", { name: "Register" }).click();
      await page.waitForTimeout(500);
      await frame(2000);
    },
  },
  [`${W14}/Day7MiniProjects/Exercises/GoogleMap`]: {
    alt: "Latitude and longitude form with a map grid and its marker moved to the chosen coordinates.",
    viewport: [820, 900],
    width: 740,
    target: "form",
    offset: [-2, 0],
    async run({ page, app, frame }) {
      await frame(900);
      for (const [lat, lng] of [
        ["35.6762", "139.6503"],
        ["10.4806", "-66.9036"],
        ["48.8566", "2.3522"],
      ]) {
        await app.getByLabel("Latitude", { exact: true }).fill(lat);
        await app.getByLabel("Longitude", { exact: true }).fill(lng);
        await app.getByRole("button", { name: "Show location" }).click();
        await page.waitForTimeout(300);
        await frame(1200);
      }
    },
  },
  [`${W14}/Day8InterviewAssignments/Exercises/BalinkBookstore`]: {
    alt: "Paper Lantern, one of the shops of the Readroom bookstore, with three book covers and their prices.",
    viewport: [960, 900],
    width: 940,
    target: "main h1",
    offset: [-14, -16],
    async run({ page, app, frame }) {
      await frame(1000);
      await app.getByRole("link", { name: "Books →" }).first().click();
      await page.waitForTimeout(400);
      await frame(900);
      const add = app.getByRole("button", { name: "Add to cart" });
      await add.nth(0).click();
      await add.nth(1).click();
      await app.getByRole("link", { name: /Cart/ }).click();
      await page.waitForTimeout(300);
      await frame(1300);
      await app.goBack();
      await page.waitForTimeout(300);
      await frame(1600);
    },
  },
  [`${W14}/Day8InterviewAssignments/Exercises/TikalAssignment`]: {
    alt: "Bar chart comparing the population of five Star Wars planets, from Tatooine to Endor.",
    viewport: [640, 900],
    width: 640,
    target: ".chart",
    offset: [-16, -18],
  },

  [`${W6}/Day1IntroductionToDatabases/Exercises/ExercisesXP`]: query(
    "SQL editor and results: the three items of the shop, then only the ones that cost more than 80.",
    {
      setup: "-- ---------- Required queries",
      from: "-- 1) All the items",
      until: "-- 3) All the items",
    }
  ),
  [`${W6}/Day1IntroductionToDatabases/Exercises/ExercisesXPPlus`]: query(
    "SQL query with ILIKE and its result: the five students whose first name contains the letter a.",
    {
      setup: "-- ========================\n-- Required SELECT",
      from: "-- d) first_names contain",
      until: "-- e) first_names start",
    },
    { subject: "Student name filters" }
  ),
  [`${W6}/Day1IntroductionToDatabases/Exercises/ExercisesXPGold`]: query(
    "SQL query that skips two students and returns the next three, with its result beside it.",
    { from: "-- 2) Youngest student" },
    { ...withTables, subject: "Paging students" }
  ),
  [`${W6}/Day1IntroductionToDatabases/DailyChallenge/Actors`]: query(
    "SQL query and its result: five film actors ranked by number of Oscars, Matt Damon first.",
    { setup: "-- 1. How many actors", from: "-- 5. The final list" },
    { viewport: [786, 560], width: 743 }
  ),
  [`${W6}/Day2DatabaseConcepts1/Exercises/ExercisesXP`]: result(
    14,
    516,
    "SQL result with the cheapest films of a rental store, starting with five at 0.99.",
    "Shop and film queries"
  ),
  [`${W6}/Day2DatabaseConcepts1/Exercises/ExercisesXPGold`]: result(
    5,
    516,
    "SQL join that puts every album of the music store next to its artist and year."
  ),
  [`${W6}/Day2DatabaseConcepts1/Exercises/ExercisesXPNinja`]: query(
    "SQL query for the five longest films, with the duration written as hours and minutes.",
    { from: "-- 1. The 5 longest films", until: "-- 2. Every rating" },
    { ...withFiles, subject: "Longest films and payments" }
  ),
  [`${W6}/Day2DatabaseConcepts1/DailyChallenge/SQLPuzzle`]: query(
    "SQL puzzle about NOT IN: the count is 0 with a NULL in the list and 2 once it is filtered out.",
    { setup: "-- Q1: the subquery", from: "-- Q3: the subquery", until: "-- Bonus: NOT EXISTS" }
  ),
  [`${W6}/Day3DatabaseConcepts2/Exercises/ExercisesXP`]: query(
    "SQL results before and after deleting a film: the cascade removes its customer review too.",
    {
      from: "-- 4) Create table new_film",
      until: "/* -------------------------------------------------------------\n   🌟 Exercise 2",
    },
    { ...result(1, 560), subject: "Film reviews and cascades" }
  ),
  [`${W6}/Day3DatabaseConcepts2/Exercises/ExercisesXPGold`]: query(
    "SQL totals of viewing time: 20.78 hours of safe films against 49.10 hours for all of them.",
    { from: '-- E) "Safe list"', until: "-- Optional: If you want" },
    { ...panel(570), subject: "Halloween viewing times" }
  ),
  [`${W6}/Day3DatabaseConcepts2/Exercises/ExercisesXPNinja`]: query(
    "SQL query that joins four tables to rank the five film categories with the most rentals.",
    { from: "-- 1. The top 5 film categories", until: "-- 2. Revenue per store" },
    withFiles
  ),
  [`${W6}/Day3DatabaseConcepts2/DailyChallenge/ItemsAndOrders`]: query(
    "SQL function that adds up an order: 119.90 for the first, 62.00 for the third and 0 for a missing one.",
    {
      setup: "SELECT order_total(1)",
      from: "SELECT order_total(1)",
      until: "-- 2. Bonus: the total",
    }
  ),
};
