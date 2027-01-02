/** Picture as wide as the page, from just above the `target` panel. Below 741 px the panels stack. */
const lab = (width, target = "#result", top = 10) => ({
  width,
  target,
  viewport: [width, 900],
  offset: [-width, -top],
});

/** Both panels side by side under the exercise title. */
const bench = { width: 700, target: "#label", viewport: [744, 900], offset: [-8, -12] };

const press = (page, name) => page.getByRole("button", { name }).click();

/** Run a browser lab and wait for the text it must print. */
const expect = (page, text) => page.locator("#answer", { hasText: text }).waitFor();

/** Send one request of an API lab, optionally with another path or JSON body. */
const send = async (page, request, { path, body } = {}) => {
  await page.getByLabel("Request").selectOption(request);
  if (path) await page.getByLabel("Path").fill(path);
  if (body) await page.getByLabel("JSON body").fill(JSON.stringify(body, null, 2));
  const sent = await page.locator("#answer tbody tr").count();
  await press(page, "Send request");
  await page.waitForFunction(
    before => document.querySelectorAll("#answer tbody tr").length > before,
    sent
  );
};

const runSql = async page => {
  await press(page, "Run SQL");
  await page.waitForFunction(() =>
    /statement|Check/.test(document.getElementById("status").textContent)
  );
};

const week = {
  w6d3: "Week6DatabasesAndNodejs/Day3DatabaseConcepts2/",
  w6d4: "Week6DatabasesAndNodejs/Day4NodejsIntroduction/",
  w6d5: "Week6DatabasesAndNodejs/Day5NodejsWebServer/",
  w7d1: "Week7NodejsAndReact/Day1RoutesControllersAndMiddleware/",
  w7d2: "Week7NodejsAndReact/Day2SQLQueryBuilder/",
  w7d3: "Week7NodejsAndReact/Day3MiniProject/",
};

export default {
  [week.w6d3 + "DailyChallenge/TablesRelationships"]: {
    ...lab(600, "#answer small:nth-of-type(5)", 14),
    subject: "Joins through a junction table",
    alt: "Three-table join listing which student borrowed which book and when, then an average age of 11.5.",
  },
  [week.w6d4 + "Exercises/ExercisesXPGold"]: {
    ...bench,
    subject: "Text and package helpers",
    alt: "The text take0-mix42 analysed: digits 042 extracted, the two-part name check false and two dates.",
    async run({ page, frame }) {
      const text = page.getByLabel("Text or full name");
      for (const [value, printed] of [
        ["María Pérez", '"twoNames": true'],
        ["take0-mix42", '"digits": "042"'],
      ]) {
        await text.fill(value);
        await frame(600);
        await press(page, "Analyse text");
        await expect(page, printed);
        await frame(1500);
      }
    },
  },
  [week.w6d4 + "Exercises/ExercisesXPNinja"]: {
    ...lab(470),
    subject: "City weather in the console",
    alt: "The weather command answering for Haifa with its local time, 21 degrees and a wind of 8 km/h.",
    async run({ page, frame }) {
      const argument = page.getByLabel("Argument");
      await argument.fill("Kevin");
      await press(page, "Run command");
      await expect(page, "Kevin");
      await frame(1100);
      await page.getByLabel("Command").selectOption("weather");
      for (const [city, printed] of [
        ["Tel Aviv", '"location": "Tel Aviv"'],
        ["Atlantis", "No city found"],
        ["Haifa", '"location": "Haifa"'],
      ]) {
        await argument.fill(city);
        await press(page, "Run command");
        await expect(page, printed);
        await frame(1400);
      }
    },
  },
  [week.w6d4 + "Exercises/MoreNodejsChallenges"]: {
    ...lab(550),
    subject: "Dates and the next holiday",
    alt: "Minutes lived since a birth date, hours left until New Year and the next public holiday in Israel.",
    async run({ page, frame }) {
      await frame(700);
      for (const [date, minutes] of [
        ["1990-07-01", '"minutesLived": 19'],
        ["2010-10-10", '"minutesLived": 8'],
        ["2000-04-12", '"minutesLived": 14'],
      ]) {
        await page.getByLabel("Example birth date").fill(date);
        await press(page, "Calculate");
        await expect(page, minutes);
        await frame(1400);
      }
    },
  },
  [week.w6d4 + "DailyChallenge/NodejsAppAndNPM/task-1"]: {
    ...lab(500, "#tools", 8),
    subject: "Greeting module",
    alt: "The name Kevin typed in the form and the greet module answering with Hello, Kevin and a waving hand.",
    async run({ page, frame }) {
      for (const [name, greeting] of [
        ["Sam", "Hello, Sam!"],
        ["", "Hello, friend!"],
        ["Kevin", "Hello, Kevin!"],
      ]) {
        await page.getByLabel("Name").fill(name);
        await frame(500);
        await press(page, "Greet");
        await expect(page, greeting);
        await frame(1100);
      }
    },
  },
  [week.w6d4 + "Exercises/ExercisesXP/exercise-1-commonjs-products"]: {
    ...bench,
    target: "#tools",
    alt: "Searching a five-product list by name: 27-inch Monitor is found with its price and category.",
    async run({ page, frame }) {
      for (const [name, printed] of [
        ["gaming mouse", '"price": 49'],
        ["Piano", "No matching product."],
        ["27-inch monitor", '"price": 229'],
      ]) {
        await page.getByLabel("Product name").fill(name);
        await frame(500);
        await press(page, "Find product");
        await expect(page, printed);
        await frame(1200);
      }
    },
  },
  [week.w6d4 + "DailyChallenge/NodejsAppAndNPM/task-2"]: {
    ...lab(450, "#tools button.primary", 12),
    alt: "Terminal output in colour: a title on blue, a green line, a yellow tip and an extra line in cyan.",
    async run({ page, frame }) {
      await page.getByLabel("Add a line").fill("My first npm package works");
      for (const colour of ["Red", "Yellow", "Green", "Blue", "Cyan"]) {
        await page.getByLabel("Text colour").selectOption(colour);
        await press(page, "Run module");
        await expect(page, "Running Task 2");
        await frame(700);
      }
    },
  },
  [week.w6d4 + "Exercises/ExercisesXP/exercise-2-esm-average-age"]: {
    ...lab(620, "#tools", 8),
    alt: "Four ages, 28, 34, 23 and 31, entered as a list with the result: 4 people, average age 29.",
    async run({ page, frame }) {
      const ages = page.getByLabel("Ages separated by commas");
      for (const [list, average] of [
        ["28, 34", 31],
        ["28, 34, 23", 28.33],
        ["28, 34, 23, 31", 29],
      ]) {
        await ages.fill(list);
        await frame(500);
        await press(page, "Calculate average");
        await expect(page, `"averageAge": ${average}`);
        await frame(1100);
      }
    },
  },
  [week.w6d4 + "DailyChallenge/NodejsAppAndNPM/task-3"]: {
    ...lab(430),
    alt: "The file content printed with its heading: two lines about reading with the fs module, then Done.",
    film: true,
    async run({ page }) {
      await press(page, "Read file");
      await expect(page, "File content");
    },
  },
  [week.w6d4 + "Exercises/ExercisesXP/exercise-3-file-manager-commonjs"]: {
    ...lab(480, "#tools button.primary", 12),
    alt: "Hello World.txt read and a second file, Bye World.txt, written into the output folder.",
    async run({ page, frame }) {
      await frame(700);
      for (const text of ["Hello Haifa !!", "Hello Negev !!", "Hello World !!"]) {
        await page.getByLabel("Hello World.txt").fill(text);
        await press(page, "Read and write");
        await expect(page, text.replace("Hello", "Bye"));
        await frame(1300);
      }
    },
  },
  [week.w6d4 + "Exercises/ExercisesXP/exercise-4-esm-todo/todoApp"]: {
    ...lab(455),
    alt: "Task list with Review changes and Water the cactus ticked and Write a unit test still pending.",
    async run({ page, frame }) {
      await frame(800);
      await press(page, "Add task");
      await expect(page, "Write a unit test");
      await frame(900);
      await press(page, "Review changes");
      await frame(900);
      await press(page, "Water the cactus");
      await frame(1600);
    },
  },
  [week.w6d4 + "Exercises/ExercisesXP/exercise-5-math-app/math-app"]: {
    ...bench,
    subject: "Unique numbers with Lodash",
    alt: "The list 2, 2, 3, 3, 3, 6 reduced to its unique numbers 2, 3 and 6, with sum 11 and product 36.",
    async run({ page, frame }) {
      for (const [list, sum] of [
        ["5, 1, 5, 4, 1", 10],
        ["2, 2, 3, 3, 3, 6", 11],
      ]) {
        await page.getByLabel("Numbers separated by commas").fill(list);
        await frame(500);
        await press(page, "Sort and calculate");
        await expect(page, `"sum": ${sum}`);
        await frame(1400);
      }
    },
  },
  [week.w6d4 + "Exercises/ExercisesXP/exercise-6-npm-beginner-chalk/npm-beginner"]: {
    ...lab(420),
    subject: "Styled text with chalk",
    alt: "Three styled terminal lines from chalk, with NPM Beginner on blue, and one more line in yellow.",
    async run({ page, frame }) {
      await page.getByLabel("Add a line").fill("npm install chalk, and done");
      for (const colour of ["Cyan", "Green", "Red", "Yellow"]) {
        await page.getByLabel("Text colour").selectOption(colour);
        await press(page, "Run module");
        await expect(page, "NPM Beginner");
        await frame(800);
      }
    },
  },
  [week.w6d4 + "Exercises/ExercisesXP/exercise-7-file-explorer/file-explorer"]: {
    ...lab(490),
    alt: "Directory listing with source.txt and its new copy, destination.txt, plus the copied text.",
    film: true,
    async run({ page }) {
      await press(page, "Copy and list files");
      await expect(page, "destination.txt");
    },
  },
  [week.w6d4 + "DailyChallenge/NodejsAppAndNPM"]: {
    ...lab(620, "#tools button.primary", 12),
    subject: "Three modules in one app",
    alt: "One run of three modules: a greeting, a coloured message and the content of a text file.",
    async run({ page, frame }) {
      await frame(700);
      for (const name of ["Dana", "Omer", "Developer"]) {
        await page.getByLabel("Name").fill(name);
        await press(page, "Run module");
        await expect(page, `Hello, ${name}!`);
        await frame(1300);
      }
    },
  },
  [week.w6d5 + "Exercises/ExercisesXP"]: {
    ...lab(600),
    alt: "A new book returned as JSON with HTTP 201, above the log of requests to the blog and book APIs.",
    async run({ page, frame }) {
      await send(page, "GET /posts");
      await frame(800);
      await send(page, "POST /posts", {
        body: { title: "Sound check", content: "The drums are ready at six." },
      });
      await frame(1200);
      await send(page, "GET /api/books");
      await frame(800);
      await send(page, "POST /api/books", {
        body: { title: "Dracula", author: "Bram Stoker", publishedYear: 1897 },
      });
      await frame(1800);
    },
  },
  [week.w6d5 + "Exercises/ExercisesXPGold"]: {
    ...lab(615),
    subject: "Accounts, posts and todos",
    alt: "Login answering with a bearer token that expires in 900 seconds, after registering an account.",
    async run({ page, frame }) {
      const user = { username: "dana", password: "Example!42" };
      await send(page, "POST /todos", { body: { title: "Tune the guitar", completed: false } });
      await frame(1000);
      await send(page, "PATCH /todos/1");
      await frame(1000);
      await send(page, "POST /auth/register", { body: user });
      await frame(1000);
      await send(page, "POST /auth/login", { body: user });
      await frame(1800);
    },
  },
  [week.w6d5 + "DailyChallenge/EmojiGuessingGame"]: {
    ...bench,
    width: 760,
    target: "#tools",
    viewport: [806, 900],
    alt: "Emoji to name with four options, and a scoreboard with a winning streak for player Dana.",
    async run({ page, frame }) {
      const names = {
        "😀": "Smile",
        "🐶": "Dog",
        "🌮": "Taco",
        "🎸": "Guitar",
        "🚀": "Rocket",
        "🌋": "Volcano",
        "🐙": "Octopus",
        "☕": "Coffee",
        "🎧": "Headphones",
        "🦉": "Owl",
      };
      await page.getByLabel("Player").fill("Dana");
      await frame(800);
      // Keep playing past the fifth round while the next emoji is too dark for the dark page.
      const dark = async () => /🎧|🦉/u.test(await page.locator(".glyph").textContent());
      for (let round = 0; round < 5 || (round < 8 && (await dark())); round++) {
        await press(page, names[await page.locator(".glyph").textContent()]);
        await expect(page, "Correct!");
        await frame(900);
      }
    },
  },
  [week.w7d1 + "Exercises/ExercisesXP"]: {
    ...lab(595),
    subject: "Three routers, one server",
    alt: "The About page sent as HTML, over a log of requests to the books, todos and page routers.",
    async run({ page, frame }) {
      await send(page, "GET /books/1");
      await frame(1100);
      await send(page, "POST /todos", { body: { title: "Restring the bass" } });
      await frame(1100);
      await send(page, "GET /books/1", { path: "/books/99" });
      await frame(1100);
      await send(page, "GET /about");
      await frame(1800);
    },
  },
  [week.w7d1 + "Exercises/ExercisesXPGold"]: {
    ...lab(540),
    subject: "Validation and API key guards",
    alt: "A delete without the x-api-key header stopped with HTTP 401, over the log of earlier requests.",
    expectsError: true,
    async run({ page, frame }) {
      await send(page, "POST /posts");
      await frame(1000);
      await send(page, "POST /posts", { body: { title: "Hi" } });
      await frame(1400);
      await send(page, "DELETE /posts/1");
      await frame(1000);
      await page.getByLabel("Local middleware key").selectOption("Omit key");
      await send(page, "DELETE /posts/1", { path: "/posts/2" });
      await frame(1800);
    },
  },
  [week.w7d1 + "Exercises/ExercisesXPNinja"]: {
    ...bench,
    target: "#tools",
    alt: "A name and an emoji posted as JSON, and the plain-text greeting that the server sends back.",
    async run({ page, frame }) {
      for (const [name, emoji] of [
        ["Noa", "🎉"],
        ["Ariel", "💙"],
        ["Dana", "😊"],
        ["Kevin", "🚀"],
      ]) {
        await send(page, "POST /greeting", { body: { name, emoji } });
        await frame(1200);
      }
    },
  },
  [week.w7d1 + "DailyChallenge/TriviaQuizGame"]: {
    ...lab(665, "#tools", 8),
    alt: "Question five of a trivia quiz about browser languages, with a score of 4 out of 4 so far.",
    async run({ page, frame }) {
      const answer = page.getByLabel("Your answer");
      await frame(800);
      for (const text of ["Paris", "Mars", "Blue whale", "7"]) {
        await answer.fill(text);
        await press(page, "Check answer");
        await frame(900);
      }
      await answer.fill("JavaScript");
      await frame(1600);
    },
  },
  [week.w7d2 + "Exercises/ExercisesXP"]: {
    ...lab(590),
    alt: "PostgreSQL result with the book catalogue and the row returned after inserting The Time Machine.",
    async run({ page }) {
      await page.getByLabel("Query set").selectOption("Book catalogue");
      await runSql(page);
    },
  },
  [week.w7d2 + "Exercises/ExercisesXPGold"]: {
    ...lab(565),
    alt: "Orders of a small store joined with the customer and product names, from a keyboard to green tea.",
    async run({ page }) {
      await page.getByLabel("Query set").selectOption("Order details");
      await runSql(page);
    },
  },
  [week.w7d2 + "Exercises/ExercisesXPNinja"]: {
    ...lab(590, "#answer", 8),
    subject: "Authors joined to books",
    alt: "Three seeded authors with their countries, and a join listing the books of Ursula K. Le Guin.",
  },
  [week.w7d2 + "DailyChallenge/RegistrationAndLogin"]: {
    ...bench,
    target: "#tools",
    alt: "Registration form beside the saved users, each listed with only the length of the password hash.",
    async run({ page, frame }) {
      const fill = async (name, passphrase) => {
        await page.getByLabel("Practice username").fill(name);
        await page.getByLabel("Fictional email").fill(`${name}@mail.test`);
        await page.getByLabel("Practice passphrase").fill(passphrase);
      };
      await fill("dana", "soundcheck");
      await press(page, "Register");
      await expect(page, '"username": "dana"');
      await frame(1300);
      for (const [passphrase, answer] of [
        ["wrong guess", "did not match"],
        ["soundcheck", "Signed in as dana"],
      ]) {
        await page.getByLabel("Practice passphrase").fill(passphrase);
        await press(page, "Log in");
        await expect(page, answer);
        await frame(1200);
      }
      await fill("omer", "encore-encore");
      await press(page, "Register");
      await expect(page, '"username": "omer"');
      await frame(2000);
    },
  },
  [week.w7d3 + "DailyChallenge/TaskAPI2"]: {
    ...lab(622),
    alt: "Public profile of the registered user Dana Cohen, returned as JSON without the password.",
    async run({ page, frame }) {
      const user = { username: "dana", password: "Example!42" };
      await send(page, "POST /register", {
        body: { name: "Dana", lastName: "Cohen", email: "dana@example.test", ...user },
      });
      await frame(1300);
      await send(page, "POST /login", { body: { ...user, password: "wrong guess" } });
      await frame(1100);
      await send(page, "POST /login", { body: user });
      await frame(1300);
      await send(page, "GET /users/1");
      await frame(1800);
    },
  },
  [week.w7d3 + "Exercises/MultiplayerStrategy"]: {
    ...bench,
    target: "#tools",
    alt: "A finished game of Territory on a six by six board: mint wins with 16 cells against 15 for peach.",
    async run({ page, frame }) {
      const mint = "Right Right Down Left Left Down Right Right Right Up Up Right Down Right Up";
      const peach = "Left Left Up Right Right Up Left Left Left Down Down Left Up Up Down";
      const rival = peach.split(" ");
      await frame(700);
      for (const [turn, move] of mint.split(" ").entries()) {
        await press(page, move);
        await press(page, rival[turn]);
        if (turn % 2 === 0) await frame(turn === 14 ? 2200 : 450);
      }
    },
  },
  [week.w7d3 + "Exercises/NotesApp"]: {
    ...lab(605),
    alt: "Searching the notes for piano returns the saved note with its title, body and last update.",
    async run({ page, frame }) {
      await send(page, "POST /api/notes", {
        body: { title: "Course", body: "Finish the Week 6 SQL challenges." },
      });
      await frame(1000);
      await send(page, "POST /api/notes", {
        body: { title: "Piano practice", body: "Scales first, then a new melody." },
      });
      await frame(1000);
      await send(page, "GET /api/notes");
      await frame(1100);
      await send(page, "GET /api/notes?q=mix", { path: "/api/notes?q=piano" });
      await frame(1800);
    },
  },
  [week.w7d3 + "Exercises/RealTimeChatApp"]: {
    ...lab(520),
    alt: "A chat room where Noa and Ariel plan a rehearsal, each message with its time and sender.",
    async run({ page, frame }) {
      const other = await page.context().newPage();
      await other.goto(page.url());
      await other.getByLabel("Nickname").fill("Ariel");
      await page.getByLabel("Nickname").fill("Noa");
      await frame(600);
      for (const [tab, text] of [
        [page, "Is the piano ready?"],
        [other, "Yes, tuned this morning"],
        [page, "Great, rehearsal at six"],
        [other, "I will bring the cables"],
        [page, "See you there!"],
      ]) {
        await tab.getByLabel("Message").fill(text);
        await press(tab, "Send message");
        await expect(page, text);
        await frame(1000);
      }
      await other.close();
    },
  },
  [week.w7d3 + "Exercises/TaskManagementAPI"]: {
    ...lab(620),
    alt: "A task updated to completed through the API, after an invalid value was rejected with HTTP 400.",
    async run({ page, frame }) {
      await send(page, "POST /tasks", {
        body: { title: "Write the README", description: "How to run and endpoints" },
      });
      await frame(1000);
      await send(page, "GET /tasks");
      await frame(1000);
      await send(page, "PUT /tasks/1", { body: { completed: "yes" } });
      await frame(1400);
      await send(page, "PUT /tasks/1", { body: { completed: true } });
      await frame(1800);
    },
  },
  "Week7NodejsAndReact/RemoteLearningNodejs/Exercises/RSSFactsFeed": {
    ...lab(590, "#tools label:nth-of-type(2)"),
    alt: "An RSS feed filtered by the word nature, listing each matching title with its category.",
    async run({ page, frame }) {
      const facts = [
        ["How a piano makes sound", "Music"],
        ["The Negev at night", "Nature"],
        ["Guitar harmonics", "Music"],
        ["An octopus has three hearts", "Nature"],
      ].map(
        ([title, category]) =>
          `<item><title>${title}</title><category>${category}</category></item>`
      );
      await page
        .getByLabel("Feed XML")
        .fill(`<rss version="2.0"><channel>\n${facts.join("\n")}\n</channel></rss>`);
      for (const [term, title] of [
        ["", "The Negev at night"],
        ["music", "Guitar harmonics"],
        ["piano", "How a piano makes sound"],
        ["nature", "An octopus has three hearts"],
      ]) {
        await page.getByLabel("Search by title").fill(term);
        await press(page, "Search feed");
        await expect(page, title);
        await frame(1200);
      }
    },
  },
  "Week10AdvancedTypeScriptAndAuthentication/Day3Authentication/Exercises/ExercisesXP": {
    ...lab(635),
    alt: "A session refreshed with a new access token, over the log of register, confirm and login calls.",
    async run({ page, frame }) {
      const user = { username: "dana", password: "Example!42" };
      await send(page, "POST /api/auth/register", {
        body: { ...user, email: "dana@example.test" },
      });
      await frame(1200);
      await send(page, "POST /api/auth/confirm-email");
      await frame(1000);
      await send(page, "POST /api/auth/login", { body: user });
      await frame(1200);
      await send(page, "POST /api/auth/refresh");
      await frame(1800);
    },
  },
  "Week11FinalProject/Day1FinalProjectScope/ProjectScope": {
    ...lab(560, "#review-demo .cap-output"),
    subject: "Hebrew vocabulary review",
    alt: "Hebrew flashcard for water with its Spanish translation, the review dates and three recall buttons.",
    async run({ page, frame }) {
      for (const [word, translation] of [
        ["תודה", "Gracias"],
        ["מים", "Agua"],
        ["לחם", "Pan"],
      ]) {
        await page.getByLabel("Hebrew").fill(word);
        await page.getByLabel("Translation").fill(translation);
        await press(page, "Save to PostgreSQL");
        await page.locator(".cap-output td", { hasText: word }).waitFor();
      }
      const reveal = async translation => {
        await frame(900);
        await press(page, "Reveal saved card");
        await page.locator(".cap-output strong", { hasText: translation }).waitFor();
        await frame(1500);
      };
      await reveal("Gracias");
      await press(page, "Good · tomorrow");
      await page.locator(".word-live", { hasText: "מים" }).waitFor();
      await reveal("Agua");
    },
  },
  "Week12FinalProject/Day5DemoDay/DemoDayPresentation": {
    width: 640,
    viewport: [660, 2000],
    target: ".showcase-stage",
    offset: [-10, -10],
    subject: "Five-minute talk rehearsal",
    alt: "Rehearsal mode on slide four of eight, Live demo, with the minutes left in a five-minute talk.",
    async run({ page, frame }) {
      await press(page, "Present slides");
      const next = page.locator(".showcase-stage").getByRole("button", { name: "Next" });
      for (let slide = 1; slide <= 4; slide++) {
        await page.waitForTimeout(1200);
        await frame(slide === 4 ? 2000 : 1100);
        if (slide < 4) await next.click();
      }
    },
  },
  "Week14MoreTopicsAndInterviews/Day1AWSAndJWT/Exercises/S3UploadsWithExpress": {
    ...lab(510),
    alt: "Two stored files with their sizes, one with a download link that stays valid for five minutes.",
    async run({ page, frame }) {
      await frame(700);
      await press(page, "Store locally");
      await expect(page, "rehearsal.txt");
      await frame(1000);
      await page.getByLabel("Or select a local file").setInputFiles({
        name: "stage-plan.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.alloc(24576),
      });
      await press(page, "Store locally");
      await expect(page, "stage-plan.pdf");
      await frame(1000);
      await page.getByRole("button", { name: "Create link" }).last().click();
      await expect(page, "Download");
      await frame(1800);
    },
  },
  "Week14MoreTopicsAndInterviews/Day8InterviewAssignments/Exercises/FSSalesDashboard": {
    ...lab(620),
    alt: "Monthly meeting statistics as JSON: two meetings in May 2026, each day with half of the total.",
    async run({ page, frame }) {
      const meeting = { company_id: 1, location: "Studio A", summary: "Listen to the first take." };
      await send(page, "POST /api/auth/register");
      await send(page, "POST /api/companies");
      await send(page, "GET /api/companies");
      await frame(1200);
      await send(page, "POST /api/meetings", { body: { ...meeting, date: "2026-05-04" } });
      await send(page, "POST /api/meetings", { body: { ...meeting, date: "2026-05-18" } });
      await frame(1000);
      await send(page, "GET /api/meetings");
      await frame(1200);
      await send(page, "GET /api/statistics?month=2026-05");
      await frame(1800);
    },
  },
};
