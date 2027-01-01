const W8 = "Week8React/";
const W9 = "Week9Redux/";

/** Click the button whose accessible name is exactly `name`. */
const press = (app, name, index = 0) =>
  app.getByRole("button", { name, exact: true }).nth(index).click();

export default {
  [W8 + "Day2AdvancedReact/Exercises/ExercisesXP"]: {
    alt: "React Router tabs where the broken Shop page shows its error message above posts read from JSON.",
    width: 610,
    viewport: [610, 900],
    target: ".card",
    offset: [-16, -16],
    async run({ app, frame }) {
      await frame(1100);
      await app.getByRole("link", { name: "Profile" }).click();
      await frame(1100);
      await app.getByRole("link", { name: "Home" }).click();
      await frame(700);
      await app.getByRole("link", { name: "Shop" }).click();
      await frame(1900);
    },
  },
  [W8 + "Day2AdvancedReact/Exercises/ExercisesXPGold"]: {
    alt: "Favorite color text in blue after its button was pressed, next to the switch that blocks updates.",
    width: 545,
    viewport: [552, 900],
    target: ".card",
    offset: [-13, -17],
    async run({ app, frame }) {
      await frame(1000);
      await app.waitForTimeout(1100);
      await frame(1200);
      await press(app, "Change color");
      await frame(1000);
      await press(app, "Delete");
      await frame(1800);
    },
  },
  [W8 + "Day2AdvancedReact/Exercises/ExercisesXPNinja"]: {
    alt: "Custom fetch hook showing one todo and a user list narrowed down by the typed name.",
    width: 680,
    viewport: [680, 900],
    target: ".card",
    offset: [-16, -16],
    async run({ app, frame }) {
      await frame(900);
      await press(app, "Next");
      await app.waitForTimeout(500);
      await frame(800);
      await press(app, "Next");
      await app.waitForTimeout(500);
      await frame(900);
      const search = app.getByPlaceholder("Search by name");
      await search.fill("a");
      await frame(700);
      await search.fill("ar");
      await frame(700);
      await search.fill("ra");
      await frame(1800);
    },
  },
  [W8 + "Day2AdvancedReact/DailyChallenge/DataAndServer"]: {
    alt: "Greeting fetched from an Express API above a form whose message the server echoed back.",
    width: 560,
    viewport: [560, 900],
    async run({ app, frame }) {
      await frame(900);
      const message = app.getByLabel("Message to the server");
      await message.fill("Shalom");
      await frame(500);
      await message.fill("Shalom from React");
      await frame(800);
      await press(app, "Submit");
      await app.waitForTimeout(600);
      await frame(2000);
    },
  },
  [W8 + "Day2AdvancedReact/DailyChallenge/Form"]: {
    alt: "Country search box listing the countries that start with the typed letters, one of them highlighted.",
    width: 518,
    viewport: [560, 900],
    target: ".country-picker",
    offset: [-38, -8],
    async run({ app, frame }) {
      const input = app.getByRole("combobox");
      await frame(700);
      await input.pressSequentially("u");
      await frame(700);
      await input.pressSequentially("n");
      await frame(900);
      await input.press("ArrowDown");
      await frame(600);
      await input.press("ArrowDown");
      await frame(1800);
    },
  },
  [W8 + "Day2AdvancedReact/Exercises/UsersAndPosts"]: {
    alt: "Profile page of one user with contact details and the list of posts they wrote.",
    width: 640,
    viewport: [640, 900],
    offset: [0, 100],
    async run({ app, frame }) {
      await frame(1400);
      await app.getByRole("link", { name: /Mira Cole/ }).click();
      await app.getByRole("heading", { name: /posts/ }).waitFor();
      await frame(2200);
    },
  },
  [W8 + "Day3ReactAdvancedHooks/Exercises/ExercisesXP"]: {
    alt: "Dark theme switched on above a text box that counts its characters while typing.",
    width: 642,
    viewport: [642, 900],
    target: ".card",
    offset: [-16, -16],
    async run({ app, frame }) {
      await frame(900);
      await press(app, "Switch to dark");
      await frame(900);
      const text = app.getByLabel("Text to count");
      await text.pressSequentially("Hooks ");
      await frame(500);
      await text.pressSequentially("keep my ");
      await frame(500);
      await text.pressSequentially("state tidy");
      await frame(1800);
    },
  },
  [W8 + "Day3ReactAdvancedHooks/Exercises/ExercisesXPGold"]: {
    alt: "Three products beside a cart that holds a keyboard, two mice and headphones with the total in shekels.",
    width: 630,
    viewport: [630, 900],
    target: ".card",
    offset: [-16, -28],
    async run({ app, frame }) {
      await frame(700);
      await press(app, "Add", 0);
      await frame(600);
      await press(app, "Add", 1);
      await frame(500);
      await press(app, "Add", 1);
      await frame(500);
      await press(app, "Add", 2);
      await frame(1800);
    },
  },
  [W8 + "Day3ReactAdvancedHooks/Exercises/ExercisesXPNinja"]: {
    alt: "Two memo buttons after typing: the one with useCallback rendered once, the other nine times.",
    width: 640,
    viewport: [640, 900],
    target: ".card >> nth=1",
    offset: [-16, -16],
    async run({ app, frame }) {
      await frame(900);
      const input = app.getByLabel("Parent render input");
      for (const letters of ["re", "ren", "der"]) {
        await input.pressSequentially(letters);
        await frame(600);
      }
      await frame(1600);
    },
  },
  [W8 + "Day3ReactAdvancedHooks/DailyChallenge/EnhancedTaskManager"]: {
    alt: "Task manager with filter buttons, one finished task crossed out and another being renamed in place.",
    width: 600,
    viewport: [600, 900],
    async run({ app, frame }) {
      const input = app.getByLabel("New task");
      for (const task of ["Read the reducer docs", "Write TaskProvider", "Style the filter bar"]) {
        await input.fill(task);
        await press(app, "Add");
        await frame(500);
      }
      await app.getByRole("checkbox").nth(0).check();
      await frame(600);
      await press(app, "Edit", 1);
      await frame(1800);
    },
  },
  [W8 + "Day3ReactAdvancedHooks/Exercises/HeroloAssignment"]: {
    alt: "Weather app in dark mode with the current temperature in Tel Aviv and five daily forecast cards.",
    width: 820,
    viewport: [820, 900],
    async run({ app, frame }) {
      await frame(1200);
      await app.getByRole("button", { name: /Add to favorites/ }).click();
      await frame(900);
      await press(app, "°F");
      await app.waitForTimeout(600);
      await frame(1100);
      await press(app, "°C");
      await app.waitForTimeout(600);
      await press(app, "Dark");
      await frame(1900);
    },
  },
  [W8 + "Day4MiniProject/DailyChallenge/Calculator"]: {
    alt: "Calculator form with its latest result and a short history of the last calculations.",
    width: 660,
    viewport: [660, 900],
    target: ".calculator",
    offset: [-77, -10],
    async run({ app, frame }) {
      const solve = async (a, operation, b) => {
        await app.getByLabel("First number").fill(a);
        await app.getByLabel("Operation").selectOption(operation);
        await app.getByLabel("Second number").fill(b);
        await app.locator("button[type=submit]").click();
        await frame(900);
      };
      await solve("12", "add", "8");
      await solve("144", "divide", "12");
      await solve("6", "multiply", "7");
      await frame(1200);
    },
  },
  [W8 + "Day4MiniProject/Exercises/RandomQuoteGenerator"]: {
    alt: "Quote card with its author and a New quote button, all painted in one random color.",
    width: 600,
    viewport: [600, 375],
    async run({ app, frame }) {
      await frame(1100);
      for (let i = 0; i < 3; i++) {
        await press(app, "New quote");
        await app.waitForTimeout(900);
        await frame(1200);
      }
    },
  },
  [W8 + "Day4MiniProject/Exercises/SnapShot"]: {
    alt: "Photo gallery with a search box, four category buttons and a row of mountain pictures.",
    width: 744,
    viewport: [744, 900],
    async run({ app, frame }) {
      await frame(1100);
      await app.getByRole("link", { name: "Beach" }).first().click();
      await app.waitForTimeout(700);
      await frame(1000);
      await app.getByLabel("Search photos").fill("quiet lake");
      await frame(900);
      await press(app, "Search");
      await app.waitForTimeout(700);
      await frame(1300);
      await app.getByRole("link", { name: "Mountain" }).first().click();
      await app.waitForTimeout(700);
      await frame(1100);
    },
  },
  [W9 + "Day2ReduxOverviewAndConcepts/Exercises/ExercisesXP"]: {
    alt: "Todo list with one finished task above the log of the last five Redux actions.",
    width: 620,
    viewport: [620, 900],
    target: ".card >> nth=1",
    offset: [-16, -16],
    async run({ app, frame }) {
      for (let i = 0; i < 3; i++) {
        await press(app, "+1");
        await frame(600);
      }
      await app.getByLabel("New todo").fill("Read about reducers");
      await frame(700);
      await press(app, "Add");
      await frame(900);
      await app.getByRole("checkbox").first().click();
      await frame(1900);
    },
  },
  [W9 + "Day2ReduxOverviewAndConcepts/Exercises/ExercisesXPGold"]: {
    alt: "Stationery cart with quantities, a ten percent coupon applied and the new total in shekels.",
    width: 612,
    viewport: [612, 1200],
    target: ".card >> nth=1",
    offset: [-16, -16],
    async run({ app, frame }) {
      await press(app, "Add to cart", 0);
      await frame(700);
      await press(app, "Add to cart", 0);
      await press(app, "Add to cart", 2);
      await frame(900);
      await app.getByLabel("Coupon code").fill("save10");
      await frame(700);
      await press(app, "Apply");
      await frame(2000);
    },
  },
  [W9 + "Day2ReduxOverviewAndConcepts/Exercises/ExercisesXPNinja"]: {
    alt: "Sticky notes app with three notes on screen and Undo and Redo buttons counting their steps.",
    width: 600,
    viewport: [600, 900],
    target: ".card",
    offset: [-16, -16],
    async run({ app, frame }) {
      const input = app.getByLabel("Note text");
      for (const note of [
        "Middleware runs first",
        "Reducers stay pure",
        "Save on every change",
        "Undo me",
      ]) {
        await input.fill(note);
        await press(app, "Add note");
        await frame(700);
      }
      await press(app, "Undo");
      await frame(900);
      await press(app, "Redo");
      await frame(900);
      await press(app, "Undo");
      await frame(1700);
    },
  },
  [W9 + "Day2ReduxOverviewAndConcepts/DailyChallenge/PlannerApplication"]: {
    alt: "Day planner with a date picker and three tasks for that day, one of them ticked off.",
    width: 560,
    viewport: [560, 900],
    target: ".card",
    offset: [-16, -16],
    async run({ app, frame }) {
      const date = app.locator("input[type=date]");
      const input = app.getByLabel("New task");
      await date.fill("2027-01-14");
      await frame(700);
      for (const task of ["Gym before class", "Finish the Redux challenge", "Call the bank"]) {
        await input.fill(task);
        await press(app, "Add task");
        await frame(600);
      }
      await date.fill("2027-01-15");
      await frame(1100);
      await date.fill("2027-01-14");
      await frame(800);
      await app.getByRole("checkbox").first().click();
      await frame(1800);
    },
  },
  [W9 + "Day3ReduxToolkitAppStructure/Exercises/ExercisesXP"]: {
    alt: "Counter slice showing 12 above a todo slice with one item done and one left.",
    width: 740,
    viewport: [740, 900],
    target: ".card",
    offset: [-16, -12],
    async run({ app, frame }) {
      const input = app.getByLabel("New todo");
      await press(app, "+1");
      await press(app, "+1");
      await frame(700);
      await press(app, "Add amount");
      await frame(600);
      await press(app, "Add amount");
      await frame(800);
      await input.fill("Create the slice");
      await press(app, "Add");
      await frame(700);
      await input.fill("Export its selectors");
      await press(app, "Add");
      await frame(700);
      await app.getByRole("checkbox").first().click();
      await frame(1700);
    },
  },
  [W9 + "Day3ReduxToolkitAppStructure/Exercises/ExercisesXPGold"]: {
    alt: "Book inventory filtered by the Fantasy genre, with the number of books on every genre button.",
    width: 680,
    viewport: [680, 900],
    target: ".card",
    offset: [-16, -16],
    async run({ app, frame }) {
      await frame(1000);
      await app.getByLabel("Title").fill("Persuasion");
      await app.getByLabel("Author").fill("Jane Austen");
      await app.getByLabel("Genre").fill("Romance");
      await frame(900);
      await press(app, "Add");
      await frame(1100);
      await app.getByRole("button", { name: /^Horror/ }).click();
      await frame(900);
      await app.getByRole("button", { name: /^Fantasy/ }).click();
      await frame(1600);
    },
  },
  [W9 + "Day3ReduxToolkitAppStructure/Exercises/ExercisesXPNinja"]: {
    alt: "Posts written by one chosen user, with a box to post as them and Edit and Delete buttons.",
    width: 640,
    viewport: [640, 900],
    async run({ app, frame }) {
      await frame(1000);
      await app.getByLabel("Show posts by").selectOption({ label: "Noa" });
      await frame(900);
      await app.getByLabel("New post").fill("The author is looked up by id.");
      await frame(800);
      await press(app, "Post");
      await frame(1900);
    },
  },
  [W9 + "Day3ReduxToolkitAppStructure/DailyChallenge/PlannerApplication"]: {
    alt: "Weekly planner with a task count on every day and one day's tasks sorted by time.",
    width: 720,
    viewport: [720, 900],
    target: ".card",
    offset: [-16, -16],
    async run({ app, frame }) {
      const add = async (time, task) => {
        await app.getByLabel("Time").fill(time);
        await app.getByLabel("Task", { exact: true }).fill(task);
        await press(app, "Add");
        await frame(600);
      };
      const day = name => app.locator(".week button").filter({ hasText: name }).click();
      await app.getByLabel("Pick a day").fill("2027-01-12");
      await frame(600);
      await add("10:00", "Redux class");
      await day("Wed");
      await add("18:30", "Gym");
      await add("09:00", "Redux class");
      await add("", "Buy coffee");
      await app.getByRole("checkbox").first().click();
      await frame(1900);
    },
  },
  [W9 + "Day4ReduxToolkitAsync/Exercises/ExercisesXP"]: {
    alt: "Latest posts loaded by an async thunk, each one signed with the name of its author.",
    width: 600,
    viewport: [600, 900],
    target: ".card >> nth=1",
    offset: [-16, -16],
  },
  [W9 + "Day4ReduxToolkitAsync/Exercises/ExercisesXPGold"]: {
    alt: "User directory with one user selected and their posts loaded in the panel beside it.",
    width: 656,
    viewport: [656, 900],
    target: ".layout",
    offset: [-16, -16],
    async run({ app, frame }) {
      await frame(900);
      for (const name of ["Emil Park", "Mira Cole", "Ada Brooks"]) {
        await press(app, name);
        await app.waitForTimeout(700);
        await frame(1200);
      }
    },
  },
  [W9 + "Day4ReduxToolkitAsync/Exercises/ExercisesXPNinja"]: {
    subject: "RTK Query todo list",
    alt: "Todo list kept by RTK Query with a new todo on top and finished ones crossed out.",
    width: 585,
    viewport: [585, 900],
    async run({ app, frame }) {
      await frame(900);
      await app.getByLabel("New todo").fill("Cache the todo list");
      await frame(700);
      await press(app, "Add");
      await app.waitForTimeout(500);
      await frame(900);
      await app.getByRole("checkbox").nth(0).click();
      await app.waitForTimeout(400);
      await frame(900);
      await app.getByRole("checkbox").nth(1).click();
      await app.waitForTimeout(400);
      await frame(1700);
    },
  },
  [W9 + "Day4ReduxToolkitAsync/DailyChallenge/AgeTracker"]: {
    alt: "Age counter waiting one second, with a spinner beside the number and both buttons disabled.",
    width: 560,
    viewport: [560, 900],
    async run({ app, frame }) {
      const up = app.getByRole("button", { name: "Age up" });
      await frame(800);
      for (let i = 0; i < 2; i++) {
        await up.click();
        await app.waitForTimeout(200);
        await frame(350);
        await app.waitForTimeout(300);
        await frame(350);
        await app.waitForTimeout(900);
        await frame(900);
      }
      await up.click();
      await app.waitForTimeout(200);
      await frame(900);
    },
  },
  [W9 + "Day5ReduxMiniProject/Exercises/ExercisesXP"]: {
    alt: "Expense list in shekels with categories, a total and the sum spent in every category.",
    width: 720,
    viewport: [720, 1400],
    target: ".card >> nth=2",
    offset: [-16, -16],
    async run({ app, frame }) {
      const add = async (text, amount, category) => {
        await app.getByLabel("Description").first().fill(text);
        await app.getByLabel("Amount in shekels").first().fill(amount);
        await app.getByLabel("Category").first().selectOption(category);
        await press(app, "Add");
        await frame(900);
      };
      await frame(900);
      await add("Coffee beans", "42.90", { label: "Food" });
      await frame(1600);
    },
  },
  [W9 + "Day5ReduxMiniProject/Exercises/ExercisesXPGold"]: {
    alt: "Quiz question about Redux with the wrong pick in red, the right answer in green and the score.",
    width: 672,
    viewport: [672, 900],
    async run({ app, frame }) {
      await frame(900);
      await press(app, "createSlice");
      await frame(1100);
      await press(app, "Next question");
      await frame(900);
      await press(app, "useStore");
      await frame(1900);
    },
  },
  [W9 + "Day5ReduxMiniProject/Exercises/ExercisesXPNinja"]: {
    alt: "Kanban board with To do, Doing and Done columns and cards moved along with arrow buttons.",
    width: 830,
    viewport: [830, 900],
    async run({ app, frame }) {
      const input = app.getByLabel("New card");
      await frame(800);
      for (const card of ["Test the middleware", "Write the README"]) {
        await input.fill(card);
        await app.getByRole("button", { name: /Add to/ }).click();
        await frame(700);
      }
      await app
        .getByRole("button", { name: /Move "Write boardSlice" .*(right|next|Done)/i })
        .click();
      await frame(900);
      await app
        .getByRole("button", { name: /Move "Sketch the board layout" .*(right|next|Doing)/i })
        .click();
      await frame(1800);
    },
  },
  [W9 + "Day5ReduxMiniProject/DailyChallenge/ProductivityTracker"]: {
    alt: "Tasks grouped by category with a progress bar for work, study and health.",
    width: 720,
    viewport: [720, 1400],
    target: ".card >> nth=1",
    offset: [-16, -16],
    async run({ app, frame }) {
      await frame(900);
      for (const task of ["Practice selectors", "Review memo"]) {
        await app.getByLabel("New task").fill(task);
        await app.getByLabel("Category", { exact: true }).selectOption({ label: "Study" });
        await press(app, "Add task");
      }
      await frame(900);
      await app.getByRole("checkbox", { name: /Redux docs/ }).click();
      await app.getByRole("checkbox", { name: /Practice selectors/ }).click();
      await frame(1000);
      await press(app, "Health");
      await frame(1900);
    },
  },
  [W9 + "RemoteLearningRedux/Exercises/EcommerceProductFilter"]: {
    alt: "Shop page filtered by category, maximum price and stock, showing only the matching products.",
    width: 940,
    viewport: [940, 900],
    async run({ app, frame }) {
      await frame(1000);
      await app.getByLabel("Electronics").check();
      await frame(900);
      await app.getByLabel("Home").check();
      await app.getByLabel("Books").check();
      await frame(900);
      await app.locator("input[type=range]").fill("400");
      await frame(900);
      await app.getByLabel("In stock only").check();
      await frame(800);
      await app.getByLabel("Sort by").selectOption("priceLow");
      await frame(1800);
    },
  },
  [W9 + "RemoteLearningRedux/Exercises/MovieCollectionOrganizer"]: {
    alt: "Movie collection sorted by rating, with star menus and watched marks on every film.",
    width: 720,
    viewport: [720, 900],
    target: ".card >> nth=1",
    offset: [-16, -16],
    async run({ app, frame }) {
      await frame(900);
      await app.getByLabel("Title").fill("The Iron Giant");
      await app.getByLabel("Year").fill("1999");
      await app.getByLabel("Genre").first().selectOption("Animation");
      await frame(900);
      await press(app, "Add");
      await frame(1000);
      await app.getByLabel("Sort by").selectOption("rating");
      await frame(1800);
    },
  },
  [W9 + "RemoteLearningRedux/Exercises/TodoListManager"]: {
    alt: "Todo manager footer with item count, filter buttons and a button that clears completed todos.",
    width: 600,
    viewport: [600, 900],
    target: ".card",
    offset: [-16, -16],
    async run({ app, frame }) {
      const input = app.getByLabel("New todo");
      for (const todo of [
        "Water the plants",
        "Practice Hebrew",
        "Push the commit",
        "Book the dentist",
      ]) {
        await input.fill(todo);
        await input.press("Enter");
        await frame(500);
      }
      await app.getByRole("button", { name: "Toggle all todos" }).click();
      await frame(1000);
      await app.getByRole("checkbox").nth(1).click();
      await frame(1700);
    },
  },
};
