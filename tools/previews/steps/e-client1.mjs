const consolePane = ".panes section:last-child";

/** Scroll the console of a TypeScript lab so that the given line comes first. */
const scrollToLine = (page, line) =>
  page.evaluate(wanted => {
    const output = document.getElementById("output");
    const text = output.firstChild;
    const at = text.data.indexOf(wanted);
    if (at < 0) throw new Error("No output line with: " + wanted);
    const range = document.createRange();
    range.setStart(text, at);
    range.setEnd(text, at + 1);
    output.scrollTop += range.getBoundingClientRect().top - output.getBoundingClientRect().top - 7;
  }, line);

const showLine =
  line =>
  ({ page }) =>
    scrollToLine(page, line);

/** Run another source file of the lab than the one it opens with. */
const showFile =
  (file, line) =>
  async ({ page }) => {
    await page.selectOption("#entry", file);
    await page.click("#run");
    await page.waitForFunction(() => {
      const state = document.getElementById("state").textContent;
      return state && !/running/i.test(state);
    });
    if (line) await scrollToLine(page, line);
  };

export default {
  "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/Exercises/ExercisesXPGold": {
    alt: "Console joining a nested greeting into one sentence and freeing the 3 from its nested arrays.",
    viewport: [1161, 516],
    offset: [0, 67],
    width: 405,
    run: showLine("Ex4 greetingJoined"),
  },
  "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/Exercises/ExercisesXPGold2": {
    alt: "Console with a cleaned array, Ha! repeated three times and a turtle racing a rabbit.",
    viewport: [1161, 516],
    offset: [0, 67],
    width: 405,
    run: showLine("E3 cleanArray"),
  },
  "Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/DailyChallenge/GoWildcats": {
    alt: "Console listing four usernames, the winners becky and susy, and a total score of 71.",
    viewport: [470, 900],
    width: 420,
  },
  "Week4AdvAsynchronousJavaScript/Day2AdvancedObjectMethods/Exercises/ExercisesXP": {
    alt: "Console comparing array and object references before a cow named Lily introduces herself.",
    viewport: [1161, 516],
    offset: [0, 67],
    width: 405,
    run: showLine("typeof member"),
  },
  "Week4AdvAsynchronousJavaScript/Day2AdvancedObjectMethods/DailyChallenge": {
    alt: "Console where seven Video objects report who watched how many seconds of which video.",
    viewport: [470, 900],
    width: 420,
  },
  "Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/Exercises/ExercisesXP":
    {
      alt: "Console showing what an admin, editor, viewer and guest may do, and two overloaded greetings.",
      viewport: [966, 516],
      offset: [0, 114],
      width: 330,
      run: showLine("getAction tests"),
    },
  "Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/Exercises/ExercisesXPGold":
    {
      alt: "Console with typed greetings, a min and max tuple, a playlist length and a traffic light cycle.",
      viewport: [1044, 900],
      target: consolePane,
      width: 394,
    },
  "Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/Exercises/ExercisesXPNinja":
    {
      alt: "Console parsing JSON safely: a keyboard with its price, an incomplete product and invalid text.",
      viewport: [1161, 516],
      offset: [0, 67],
      width: 405,
      run: showLine("4. 42 haha"),
    },
  "Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/DailyChallenge/UnionTypeValidator":
    {
      alt: "Console validating form fields: userId is a valid string or number, a null field is invalid.",
      viewport: [1106, 516],
      width: 384,
      run: showLine("Field: userId"),
    },
  "Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXP":
    {
      alt: "Console with an employee, Fido the dog barking, static sums and a gold member's details.",
      viewport: [1044, 900],
      target: consolePane,
      width: 394,
    },
  "Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXPGold":
    {
      alt: "Console with the pay of two engineers and a manager, sorted versions and a page history stack.",
      viewport: [1112, 900],
      target: consolePane,
      width: 420,
      run: showFile("ExercisesXPGold.ts"),
    },
  "Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXPNinja":
    {
      alt: "Console with a blank book record, typed login events and the permissions of three user roles.",
      viewport: [1258, 516],
      offset: [0, 44],
      width: 442,
      run: showFile("ExercisesXPNinja.ts", "3. Hyperion"),
    },
  "Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/DailyChallenge": {
    alt: "Console of a digital library: a book not found, three stored titles and the library website.",
    viewport: [966, 516],
    offset: [0, 114],
    width: 330,
    run: showLine("Book not found"),
  },
  "Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXP":
    {
      subject: "Intersection types and type guards",
      alt: "Console with a cast number, first elements, lengths and two employees described by position.",
      viewport: [1106, 516],
      width: 378,
      run: showLine("E3 casted"),
    },
  "Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXPGold":
    {
      alt: "Console of a typed queue that removes alpha first and then shows beta as the next item.",
      viewport: [966, 516],
      offset: [0, 114],
      width: 330,
      run: showLine("E5 qNum length"),
    },
  "Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/Exercises/ExercisesXPNinja":
    {
      alt: "Console where Nemo and Dory swim, Tweety flies and typed events report what was created.",
      viewport: [1096, 900],
      target: consolePane,
      width: 414,
    },
  "Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/DailyChallenge": {
    alt: "Console greeting a user, pricing a product, totalling an order and flagging an unknown item.",
    viewport: [992, 900],
    target: consolePane,
    width: 374,
  },
  "Week5MiniProjectAndTypeScript/RemoteLearningTypeScript/Exercises/ExercisesXP": {
    subject: "Typed Redux counter",
    alt: "Typed Redux Toolkit counter showing 5 after several presses of its Increment button.",
    viewport: [640, 760],
    width: 600,
    target: ".counter",
    offset: [-20, 26],
    run: async ({ app, frame }) => {
      await frame(800);
      for (let count = 1; count <= 6; count++) {
        await app.getByRole("button", { name: "Increment" }).click();
        await frame(count === 6 ? 800 : 400);
      }
      await app.getByRole("button", { name: "Decrement" }).click();
      await frame(1600);
    },
  },
  "Week5MiniProjectAndTypeScript/RemoteLearningTypeScript/Exercises/RecipeFinder": {
    alt: "Recipe finder filtered by lemon, with the chickpea bowl open beside its quantities and time.",
    viewport: [1000, 900],
    width: 976,
    target: ".search-section",
    offset: [-20, 10],
    run: async ({ app, frame }) => {
      await app.getByText("6 of 6 recipes").waitFor();
      await frame(900);
      await app.getByLabel("Ingredients", { exact: true }).fill("lemon");
      await frame(700);
      await app.getByRole("button", { name: "Find recipes" }).click();
      await app.getByText("2 of 6 recipes").waitFor();
      await frame(1000);
      await app.getByRole("button", { name: /Lemon chickpea bowl/ }).click();
      await frame(2200);
    },
  },
  "Week7NodejsAndReact/Day4IntroductionToReact/Exercises/ExercisesXP": {
    alt: "React page with HTML tags written in JSX: a blue header, a styled paragraph and a link.",
    viewport: [560, 900],
    width: 560,
    target: "section:has-text('HTML tags in React')",
    offset: [-17, -15],
  },
  "Week7NodejsAndReact/Day4IntroductionToReact/Exercises/ExercisesXPGold": {
    alt: "Three profile cards built from props and a numbered list of planets from Mercury to Saturn.",
    viewport: [1000, 900],
    width: 1000,
    offset: [0, 188],
  },
  "Week7NodejsAndReact/Day4IntroductionToReact/DailyChallenge/ReactCarousel": {
    alt: "Travel carousel on its Hong Kong slide, with arrows at the sides and four dots below.",
    viewport: [356, 800],
    width: 356,
    target: ".assignment-carousel .slider-wrapper",
    offset: [-11, 152],
    run: async ({ app, frame }) => {
      await frame(1100);
      for (const place of ["Macao", "Japan", "Las Vegas", "Hong Kong"]) {
        await app.getByRole("button", { name: "next slide / item" }).first().click();
        await app.locator(".assignment-carousel .slider-wrapper").hover();
        await app.waitForTimeout(600);
        await frame(place === "Hong Kong" ? 300 : 1100);
      }
    },
  },
  "Week7NodejsAndReact/Day4IntroductionToReact/Exercises/LandingPageUsingReact": {
    alt: "Dark landing page of Neon Notes with a glowing headline, a start button and three features.",
    viewport: [1060, 900],
    width: 1060,
    offset: [0, 98],
  },
  "Week7NodejsAndReact/Day5ReactComponentsAndState/Exercises/ExercisesXP": {
    alt: "React page with a red Mustang, and the text typed in the field repeated after pressing Enter.",
    viewport: [640, 900],
    width: 640,
    offset: [0, 18],
    run: async ({ app, frame }) => {
      await frame(900);
      await app.getByRole("button", { name: "Click Me" }).click();
      await frame(1100);
      await app.getByPlaceholder("Press the ENTER key!").fill("Hello React");
      await frame(700);
      await app.getByPlaceholder("Press the ENTER key!").press("Enter");
      await frame(1200);
      await app.getByRole("button", { name: "ON", exact: true }).click();
      await frame(1600);
    },
  },
  "Week7NodejsAndReact/Day5ReactComponentsAndState/Exercises/ExercisesXPGold": {
    alt: "React counter stopped at its maximum of 10 above a signup form with a live preview of the entries.",
    viewport: [650, 900],
    width: 650,
    offset: [0, 112],
    run: async ({ app, frame }) => {
      await frame(700);
      const plus = app.getByRole("button", { name: "+" });
      for (let count = 1; count <= 10; count++) {
        await plus.click();
        if (count % 3 === 1) await frame(350);
      }
      await app.getByLabel("Name").fill("Noa Levi");
      await frame(700);
      await app.getByLabel("Email").fill("noa@example.com");
      await frame(700);
      await app.getByLabel("Favorite language").selectOption("Python");
      await app.getByLabel("Include the newsletter").check();
      await frame(1900);
    },
  },
  "Week7NodejsAndReact/Day5ReactComponentsAndState/Exercises/ExercisesXPGold2": {
    alt: "React profile form that keeps the entered name and asks for a valid email address in red.",
    viewport: [700, 900],
    width: 700,
    target: ".practice-card",
    offset: [-20, -18],
    run: async ({ app, frame }) => {
      await frame(700);
      await app.getByLabel("Full name").fill("Noa Levi");
      await frame(600);
      await app.getByLabel("Email address").fill("noa@example.com");
      await frame(600);
      await app.getByRole("button", { name: "Preview profile" }).click();
      await frame(1400);
      await app.getByLabel("Email address").fill("noa@example");
      await frame(600);
      await app.getByRole("button", { name: "Preview profile" }).click();
      await frame(2000);
    },
  },
  "Week7NodejsAndReact/Day5ReactComponentsAndState/Exercises/ExercisesXPNinja": {
    alt: "Live local clock beside a profile form whose custom rules explain what to correct.",
    viewport: [1000, 900],
    width: 1000,
    target: ".clock-card",
    offset: [-20, -16],
    run: async ({ app, frame }) => {
      await frame(800);
      await app.getByLabel("Full name").fill("Noa Levi");
      await frame(700);
      await app.getByLabel("Email", { exact: true }).fill("noa@example.com");
      await frame(700);
      await app.getByLabel("Practice password", { exact: true }).fill("sunrise");
      await frame(800);
      await app.getByRole("button", { name: "Validate profile" }).click();
      await frame(1800);
    },
  },
  "Week7NodejsAndReact/Day5ReactComponentsAndState/DailyChallenge/VotingApp": {
    alt: "Language vote with Python leading on 50 percent, ahead of JavaScript, Java and Php.",
    viewport: [700, 800],
    width: 672,
    offset: [14, 38],
    run: async ({ app, frame }) => {
      const votes = [
        "Python",
        "JavaScript",
        "Python",
        "Java",
        "Python",
        "JavaScript",
        "Php",
        "Python",
      ];
      await frame(700);
      for (const [index, language] of votes.entries()) {
        await app.getByRole("button", { name: new RegExp("\\b" + language + "\\b") }).click();
        await app.waitForTimeout(350);
        if (index) await frame(index === votes.length - 1 ? 1700 : 500);
      }
    },
  },
  "Week8React/Day1MultipleComponentsAndEvents/Exercises/ExercisesXP": {
    alt: "Error boundaries in React: one crash replaces two shared counters, but only one of the separate pair.",
    viewport: [660, 900],
    width: 656,
    target: ".card",
    offset: [-30, -12],
    run: async ({ app, frame }) => {
      const press = async (label, times) => {
        for (let count = 0; count < times; count++)
          await app.getByRole("button", { name: new RegExp("^" + label) }).click();
      };
      await frame(700);
      await press("Shared A", 2);
      await press("Shared B", 4);
      await frame(900);
      await press("Shared B", 1);
      await frame(1200);
      await press("Independent B", 3);
      await press("Independent A", 4);
      await frame(900);
      await press("Independent A", 1);
      await frame(2000);
    },
  },
  "Week8React/Day1MultipleComponentsAndEvents/Exercises/ExercisesXPGold": {
    alt: "React page where the parent adds up fruit likes, with an open accordion panel below.",
    viewport: [720, 900],
    width: 720,
    target: ".card >> nth=1",
    offset: [-30, -14],
    run: async ({ app, frame }) => {
      await frame(700);
      for (const fruit of ["Apple", "Cherry", "Banana", "Cherry", "Cherry"]) {
        await app.getByRole("button", { name: new RegExp(fruit) }).click();
        await frame(450);
      }
      await app.getByRole("button", { name: /What are props/ }).click();
      await frame(1900);
    },
  },
  "Week8React/Day1MultipleComponentsAndEvents/Exercises/ExercisesXPNinja": {
    alt: "Compass clock with four cardinal points and three hands beside the date and time fields.",
    viewport: [1100, 900],
    width: 1020,
    offset: [40, 108],
    run: async ({ app, frame }) => {
      const time = app.locator("time").first();
      for (let second = 0; second < 5; second++) {
        await frame(1000);
        const shown = await time.textContent();
        await app.waitForFunction(
          before => document.querySelector("time").textContent !== before,
          shown
        );
      }
    },
  },
  "Week8React/Day1MultipleComponentsAndEvents/DailyChallenge/FormContainer": {
    alt: "Travel sign-up form filled in for a trip to Iceland, mirrored in the entered information card.",
    viewport: [900, 900],
    width: 900,
    offset: [0, 42],
    run: async ({ app, frame }) => {
      await frame(700);
      await app.getByPlaceholder("First Name").fill("Noa");
      await app.getByPlaceholder("Last Name").fill("Levi");
      await frame(700);
      await app.getByPlaceholder("Age").fill("29");
      await app.getByLabel("Female").check();
      await frame(700);
      await app.getByLabel("Select your destination").selectOption("Iceland");
      await frame(700);
      await app.getByLabel("Nuts free").check();
      await app.getByLabel("Vegan").check();
      await frame(700);
      await app.getByRole("button", { name: "Submit" }).click();
      await frame(1900);
    },
  },
  "Week8React/Day1MultipleComponentsAndEvents/Exercises/ErrorBoundary": {
    alt: "Error boundary replacing one broken paragraph while the harbor picture beside it stays on the page.",
    viewport: [1000, 1050],
    width: 1000,
    target: ".practice-columns",
    offset: [-20, -16],
    run: async ({ app, frame }) => {
      await frame(800);
      await app.getByRole("button", { name: "Get images" }).click();
      await app.locator(".illustrations img").nth(1).waitFor();
      await app.waitForTimeout(600);
      await frame(1100);
      await app.getByRole("button", { name: "Invoke event handler" }).click();
      await frame(1300);
      await app.getByRole("button", { name: "Replace string with object" }).click();
      await frame(2200);
    },
  },
};
