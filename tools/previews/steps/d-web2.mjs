const W4 = "Week4AdvAsynchronousJavaScript/";
const ARRAYS = W4 + "Day1AdvancedArrayMethods/";
const OBJECTS = W4 + "Day2AdvancedObjectMethods/Exercises/";
const HTTP = W4 + "Day3HTTPAndFormMethodGETAndPOST/";
const ASYNC = W4 + "Day4AsynchronousJavaScript/";
const FETCH = W4 + "Day5FetchAndAsyncAwait/";
const W5 = "Week5MiniProjectAndTypeScript/Day1MiniProject/";
const W13 = "Week13WebDevelopmentBasics/";

// A GET form or a link opens the next page in a new frame, so look it up again.
const reopened = async page => {
  await page.waitForTimeout(300);
  await page.waitForFunction(() => document.getElementById("status").dataset.state === "ready");
  await page.waitForTimeout(300);
  return (await page.$("#view iframe")).contentFrame();
};
// Frame the picture on an element of the page that runs inside the exercise frame.
const inside = selector => "#view iframe >> internal:control=enter-frame >> " + selector;
const logged = (page, text) =>
  page.waitForFunction(line => document.getElementById("log").textContent.includes(line), text);

export default {
  [ARRAYS + "Exercises/ExercisesXP"]: {
    alt: "A GET form page showing the submitted name and message parsed back from the query string.",
    subject: "GET form query string",
    viewport: [760, 1250],
    target: inside("#formGet"),
    width: 676,
    offset: [-19, -8],
    async run({ page, app, frame }) {
      await frame(900);
      await app.fill("#formGet input[name=name]", "Maya");
      await frame(600);
      await app.fill("#formGet textarea", "See you at band practice!");
      await frame(900);
      await app.click("#formGet input[type=submit]");
      await reopened(page);
      await frame(2200);
    },
  },
  [ARRAYS + "Exercises/ExercisesXPNinja"]: {
    alt: "Console output grouping six fruit names by first letter with reduce.",
    subject: "Grouping with reduce",
    width: 470,
    offset: [14, 42],
  },
  [ARRAYS + "Exercises/ExercisesXPNinja2"]: {
    alt: "Console listing five games sorted by genre and rating, then answers from some, every and find.",
    width: 460,
    offset: [14, 42],
  },
  [ARRAYS + "DailyChallenge/CarInventory"]: {
    alt: "Car inventory page with five cars drawn as cards, sorted from the oldest to the newest.",
    viewport: [738, 1250],
    target: inside("section:nth-of-type(2)"),
    width: 690,
    offset: [-12, 8],
    async run({ app, frame }) {
      await frame(1000);
      await app.click("#btnSort");
      await app.hover("#btnSort");
      await frame(2400);
    },
  },
  [OBJECTS + "ExercisesXPGold"]: {
    alt: "Console comparing a shallow and a deep copy, then a frozen object that throws a TypeError.",
    subject: "Copying and freezing objects",
    width: 450,
    find: "3. Original after",
    offset: [14, 54],
  },
  [OBJECTS + "ExercisesXPNinja"]: {
    alt: "Console output of a Temperature class, a deepEqual comparison and the pick and omit helpers.",
    page: "objectMethodsNinja.js",
    width: 440,
    offset: [14, 42],
  },
  [HTTP + "Exercises/ExercisesXP"]: {
    alt: "The Mario game object printed as indented JSON after pressing the Make JSON button.",
    viewport: [660, 1250],
    target: inside(".card:nth-of-type(3)"),
    width: 540,
    async run({ app, frame }) {
      await app.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await frame(1000);
      await app.click("#marioRun");
      await frame(2400);
    },
  },
  [HTTP + "Exercises/ExercisesXPGold"]: {
    alt: "Result page reading a name and a last name back from its own web address.",
    viewport: [420, 1250],
    width: 372,
    offset: [5, 5],
    async run({ page, app, frame }) {
      await app.fill("#name", "Maya");
      await app.fill("#lastname", "Levi");
      await frame(1400);
      await app.click("input[type=submit]");
      await reopened(page);
      await frame(2000);
    },
  },
  [HTTP + "DailyChallenge/HTMLForm"]: {
    alt: "Form page whose output list shows each submission as a JSON string and as indented JSON.",
    viewport: [756, 1250],
    target: inside(".card"),
    width: 720,
    offset: [-8, 16],
    async run({ app, frame }) {
      await frame(800);
      await app.fill("#name", "Ada");
      await app.fill("#lastname", "Lovelace");
      await frame(900);
      await app.click("button[type=submit]");
      await frame(2200);
    },
  },
  [HTTP + "DailyChallenge/TrueOrFalse"]: {
    alt: "Truthy checker returning false for a custom list of values that contains a zero.",
    viewport: [580, 1250],
    target: inside("section:nth-of-type(3)"),
    width: 500,
    offset: [-8, -6],
    async run({ app, frame }) {
      await frame(800);
      await app.fill("#rawInput", 'true, "hello", 42');
      await app.click("#runCustom");
      await frame(1600);
      await app.fill("#rawInput", 'true, "hello", 0, 42');
      await app.click("#runCustom");
      await frame(2200);
    },
  },
  [HTTP + "Exercises/RandomQuoteGenerator"]: {
    alt: "Quote generator showing a random quote with three likes and its word count.",
    viewport: [660, 1250],
    width: 610,
    offset: [4, 4],
    async run({ app, frame }) {
      await frame(900);
      await app.click("#btnRandom");
      await frame(1100);
      await app.click("#btnRandom");
      await frame(900);
      for (let i = 0; i < 3; i++) await app.click("#btnLike");
      await frame(700);
      await app.click("#btnWords");
      await frame(1800);
    },
  },
  [ASYNC + "Exercises/ExercisesXP"]: {
    alt: "Promise test page whose panel shows the result of a resolved and a rejected promise.",
    viewport: [560, 1250],
    width: 500,
    offset: [6, 4],
    async run({ page, app, frame }) {
      await frame(800);
      await app.click("#btn1");
      await page.waitForTimeout(300);
      await frame(1400);
      await app.click("#btn3");
      await page.waitForTimeout(300);
      await frame(1400);
      await app.click("#btn2");
      await page.waitForTimeout(4500);
      await frame(2000);
    },
  },
  [ASYNC + "Exercises/ExercisesXPGold"]: {
    alt: "Console timing two downloads: about one second in sequence, half a second in parallel.",
    width: 440,
    offset: [14, 42],
    async run({ page }) {
      await logged(page, "ok on attempt 3");
    },
  },
  [ASYNC + "DailyChallenge/PlayWithWords"]: {
    alt: "Morse translator turning the words Hi there into dots and dashes, one letter per line.",
    subject: "Morse code promise chain",
    viewport: [600, 1250],
    target: inside("section:nth-of-type(2)"),
    width: 560,
    offset: [-12, -12],
    async run({ page, app, frame }) {
      await frame(900);
      await app.click("#textInput");
      await app.type("#textInput", "Hi ");
      await frame(400);
      await app.type("#textInput", "there");
      await frame(900);
      await app.click("#btnTranslate");
      await page.waitForTimeout(300);
      await frame(2400);
    },
  },
  [FETCH + "Exercises/ExercisesXP"]: {
    alt: "Fetch practice page whose output panel names the starship returned by the API.",
    viewport: [700, 1250],
    target: inside("section:nth-of-type(4)"),
    width: 640,
    offset: [-4, -4],
    async run({ page, app, frame }) {
      await app.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await frame(900);
      await app.click("#ex4");
      await page.waitForTimeout(200);
      await frame(1400);
      await page.waitForTimeout(2100);
      await frame(1200);
      await app.click("#ex3");
      await page.waitForTimeout(300);
      await frame(2200);
    },
  },
  [FETCH + "Exercises/ExercisesXPGold"]: {
    alt: "Console with a caught 404 error, three todos and the 201 answer to a POST request.",
    width: 440,
    find: "3. Caught",
    offset: [14, 54],
  },
  [FETCH + "Exercises/ExercisesXPNinja"]: {
    alt: "Console report of a request timeout, paged comments, a shared cache and a limit of three.",
    viewport: [640, 900],
    width: 628,
    offset: [-14, -112],
  },
  [FETCH + "DailyChallenge/GifsReference"]: {
    alt: "GIF search page with three sample images, each one with its own delete button.",
    viewport: [860, 1250],
    width: 800,
    offset: [5, 5],
    async run({ page, app, frame }) {
      const search = async word => {
        await app.fill("#category", word);
        await app.click("#gif-form button[type=submit]");
        await page.waitForTimeout(350);
        await frame(900);
      };
      await frame(700);
      await search("sun");
      await search("cats");
      await search("cake");
      await app.click("#gifs button >> nth=1");
      await frame(900);
      await search("robots");
      await frame(1200);
    },
  },
  [FETCH + "DailyChallenge/PromiseAll"]: {
    alt: "Sunrise page showing both answers together after the coordinates of two cities.",
    viewport: [740, 1250],
    width: 690,
    offset: [5, 28],
    async run({ page, app, frame }) {
      await frame(1000);
      await app.click("button[type=submit]");
      await frame(700);
      await page.waitForTimeout(400);
      await frame(2400);
    },
  },
  [W5 + "DailyChallenge/CurrencyConverter"]: {
    alt: "Currency converter with an amount in dollars, its value in shekels and the rate used.",
    viewport: [800, 1250],
    target: inside(".converter-card"),
    width: 640,
    offset: [-70, 262],
    async run({ page, app, frame }) {
      await frame(900);
      await app.fill("#amount", "250");
      await frame(700);
      await app.click("#convertBtn");
      await page.waitForTimeout(400);
      await frame(2200);
    },
  },
  [W5 + "Exercises/Pokedex"]: {
    alt: "Red pocket device with a sample picture on its screen and number, height and type below.",
    viewport: [1100, 1250],
    target: inside(".pokedex"),
    width: 1060,
    offset: [-80, 24],
    async run({ page, app, frame }) {
      await app.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await frame(900);
      await app.click("#randomBtn");
      await page.waitForTimeout(500);
      await frame(1300);
      await app.click("#nextBtn");
      await page.waitForTimeout(500);
      await frame(1100);
      await app.click("#nextBtn");
      await page.waitForTimeout(500);
      await frame(1800);
    },
  },
  [W5 + "StarWarsWebApp"]: {
    alt: "Gold-framed card on a starry page with a random character's height, birth year and home.",
    viewport: [860, 1250],
    target: inside("#characterCard"),
    width: 720,
    offset: [-30, -11],
    async run({ page, app, frame }) {
      await frame(900);
      await app.click("#findButton");
      await page.waitForTimeout(700);
      await frame(1600);
      await app.click("#findButton");
      await page.waitForTimeout(700);
      await frame(2000);
    },
  },
  [W13 + "Day1HTMLAndCSS/Exercises/LandingPage"]: {
    alt: "Practice Pulse landing page with a twelve-minute timer card and its weekly bar chart.",
    subject: "Music practice landing page",
    viewport: [1080, 1250],
    width: 1036,
    offset: [2, 2],
  },
  [W13 + "Day1HTMLAndCSS/DailyChallenge/Avengers"]: {
    alt: "Thor banner with a hammer and lightning drawn in CSS above the first hero cards.",
    viewport: [1000, 1250],
    width: 950,
    offset: [5, 62],
    async run({ page, app, frame }) {
      const scroll = async top => {
        await app.evaluate(y => window.scrollTo(0, y), top);
        await page.waitForTimeout(350);
      };
      await frame(1400);
      await scroll(200);
      await frame(350);
      await scroll(365);
      await app.hover(".team li:nth-child(1)");
      await page.waitForTimeout(300);
      await frame(700);
      await app.hover(".team li:nth-child(5)");
      await page.waitForTimeout(300);
      await frame(1100);
      await scroll(200);
      await frame(350);
      await scroll(0);
      await app.hover("h1, h2 >> nth=0");
      await page.waitForTimeout(300);
      await frame(1200);
    },
  },
  [W13 + "Day2GitAndGitHub/Exercises/LoginPage"]: {
    alt: "Study Hub login card after a valid sign-in, with its message that the demo stops here.",
    subject: "Login form with validation",
    viewport: [760, 1250],
    target: inside("main.card"),
    width: 690,
    offset: [-145, 92],
    async run({ app, frame }) {
      await frame(800);
      await app.fill("#email", "maya@example.com");
      await frame(700);
      await app.fill("#password", "practice-room");
      await frame(700);
      await app.click("#toggle-password");
      await frame(1100);
      await app.click("button.submit");
      await frame(2200);
    },
  },
  [W13 + "Day2GitAndGitHub/DailyChallenge/CommandLine"]: {
    alt: "Command line cheat sheet in terminal colours with cards for moving around and files.",
    subject: "Command line cheat sheet",
    viewport: [760, 1250],
    width: 700,
    offset: [6, 22],
  },
  [W13 + "Day2GitAndGitHub/DailyChallenge/MediaQueries"]: {
    alt: "Avengers page narrowed to tablet width, with a yellow navigation bar and a larger Thor title.",
    viewport: [1060, 1250],
    width: 630,
    offset: [5, 5],
    async run({ page, frame }) {
      for (const width of [1060, 860, 680]) {
        await page.setViewportSize({ width, height: 1250 });
        await page.waitForTimeout(350);
        await frame(1300);
      }
    },
  },
  [W13 + "Day2GitAndGitHub/Exercises/ShoppingWebsite"]: {
    alt: "Music shop page with illustrated products and an open cart that adds up three items.",
    viewport: [1100, 1250],
    width: 1040,
    offset: [10, 0],
    async run({ app, frame }) {
      await frame(900);
      await app.click(".add[data-id='1']");
      await app.click(".add[data-id='2']");
      await frame(700);
      await app.click(".add[data-id='4']");
      await frame(700);
      await app.evaluate(() => window.scrollTo(0, 0));
      await app.click("#cart-button");
      await frame(2200);
    },
  },
  [W13 + "Day3CSSGridAndLayout/DailyChallenge/CSSPatternNinja"]: {
    alt: "Gallery of framed CSS art: a Mondrian grid, a tilted checkerboard and scallop waves.",
    viewport: [920, 1250],
    width: 870,
    offset: [5, 2],
  },
  [W13 + "Day3CSSGridAndLayout/Exercises/MyCV"]: {
    alt: "Kevin Cusnir's CV page with a dark sidebar for contact and skills beside the profile.",
    viewport: [900, 1250],
    width: 850,
    offset: [5, 5],
  },
  [W13 + "Day3CSSGridAndLayout/Exercises/ThreeLandingPages"]: {
    alt: "Hub page with three coloured cards that open a bakery, a gym and a desert tour site.",
    viewport: [840, 690],
    width: 790,
    offset: [5, 5],
    async run({ page, app, frame }) {
      await frame(1100);
      let current = app;
      for (const name of ["bakery", "fitness", "travel"]) {
        await current.click(`.${name}-card`);
        current = await reopened(page);
        await frame(1200);
        await current.click(".back");
        current = await reopened(page);
      }
      await frame(1100);
    },
  },
  [W13 + "Day3CSSGridAndLayout/DailyChallenge/CSSPattern"]: {
    alt: "Twelve yellow squares with black borders: four down each side and four across the middle.",
    viewport: [1100, 1250],
    width: 1060,
    offset: [0, 120],
  },
  [W13 + "Day3CSSGridAndLayout/Exercises/CSSLayout"]: {
    alt: "Fieldnotes index page with a large serif headline above a row of project cards.",
    viewport: [1100, 1250],
    width: 1050,
    offset: [5, 128],
  },
  [W13 + "Day4Bootstrap/Exercises/RecreateLandingPage"]: {
    alt: "Tempo landing page with a phone mockup that tracks four daily habits in rows of dots.",
    viewport: [1060, 1250],
    width: 1010,
    offset: [5, 2],
  },
  [W13 + "Day4Bootstrap/Exercises/RecreateLandingPage2"]: {
    alt: "Neon Nights festival page with a striped sunset sun above a moving neon grid floor.",
    viewport: [1180, 1250],
    width: 1120,
    offset: [10, 180],
    async run({ page, frame }) {
      for (let i = 0; i < 6; i++) {
        await frame(260);
        await page.waitForTimeout(120);
      }
    },
  },
  [W13 + "Day4Bootstrap/DailyChallenge/WildAndWackyVegetables"]: {
    alt: "Vegetable page whose sidebar search has filtered the table down to two matches to roast.",
    viewport: [816, 1250],
    width: 764,
    offset: [5, 5],
    async run({ app, frame }) {
      await frame(1000);
      await app.fill("#search", "roast");
      await frame(700);
      await app.click("#search-form button");
      await frame(2000);
    },
  },
  [W13 + "Day4Bootstrap/Exercises/StartupLandingPage"]: {
    alt: "Signal Studio landing page: a serif headline over a photograph of a lake cabin.",
    viewport: [1100, 1250],
    width: 1030,
    offset: [5, 3],
  },
  [W13 + "Day5CodingDay/Exercises/PortfolioProject"]: {
    alt: "Portfolio project cards with the filter buttons for all, JavaScript and Python work.",
    subject: "Filterable portfolio page",
    viewport: [1060, 1250],
    target: inside("#projects"),
    width: 1010,
    offset: [-8, 10],
    async run({ page, app, frame }) {
      const filter = async name => {
        await app.click(`#projects button >> text=${name}`);
        await page.waitForTimeout(300);
        await frame(1200);
      };
      await app.evaluate(() => document.getElementById("projects").scrollIntoView());
      await frame(1000);
      await filter("Python");
      await filter("JavaScript");
      await filter("All");
    },
  },
  [W13 + "Day5CodingDay/DailyChallenge/CSSAnimation"]: {
    alt: "Eight CSS transition tiles, with one square turned into a circle and another rotated.",
    viewport: [900, 1250],
    width: 848,
    offset: [6, 4],
    async run({ page, app, frame }) {
      for (const name of [
        "fade",
        "change-color",
        "resize",
        "shadow-3d",
        "swing",
        "inset",
        "circle",
      ]) {
        await app.hover(`.demo.${name}`);
        await page.waitForTimeout(name === "swing" ? 130 : 700);
        await frame(600);
      }
      await app.focus(".demo.rotate-tile");
      await page.waitForTimeout(700);
      await frame(1400);
    },
  },
  [W13 + "Day5CodingDay/Exercises/RobotAnimation"]: {
    alt: "Green robot made of CSS shapes, tilting its head, waving one arm and moving its legs.",
    viewport: [820, 1250],
    target: inside(".robot"),
    width: 740,
    offset: [-230, -28],
    async run({ page, app, frame }) {
      await frame(500);
      await app.hover(".robot");
      for (let i = 0; i < 9; i++) {
        await page.waitForTimeout(60);
        await frame(200);
      }
    },
  },
};
