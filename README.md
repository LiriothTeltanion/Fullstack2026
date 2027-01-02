<div align="center">

<img src="./assets/readme/hero/root-banner.svg" width="100%" alt="Fullstack2026 course map: fourteen of fourteen weeks lit and marked, from Python, OOP and JavaScript to React, Redux, authentication, the capstone and deployment. Each week has its exercises or project in this repository.">

<br>

[![CI](https://img.shields.io/github/actions/workflow/status/LiriothTeltanion/Fullstack2026/quality.yml?branch=main&label=CI&logo=githubactions&logoColor=white)](https://github.com/LiriothTeltanion/Fullstack2026/actions/workflows/quality.yml)
[![Live](https://img.shields.io/badge/live-exercise%20showcase-0e7490?logo=googlechrome&logoColor=white)](https://kevincusnir.com/fullstack2026)

### Fullstack2026 · Kevin Cusnir

I wrote these exercises, mini-projects and tests during fourteen weeks of full-stack coursework at Developers Institute.

**[Run Python](https://kevin-fullstack2026.vercel.app/python-demo/index.html?exercise=Week1Python%2FRemoteLearningPython%2FExercises%2FFibonacci)** · **[Query PostgreSQL](https://kevin-fullstack2026.vercel.app/lab.html?folder=Week6DatabasesAndNodejs%2FDay3DatabaseConcepts2%2FDailyChallenge%2FItemsAndOrders)** · **[Try React](https://kevin-fullstack2026.vercel.app/react/lab-45/index.html)**

[All 277 demos](https://kevincusnir.com/fullstack2026) · [My portfolio](https://kevincusnir.com/en/) · [Español](#es) · [עברית](#he)

**Open all demos:** [Vercel](https://kevin-fullstack2026.vercel.app/) · [GitHub Pages](https://liriothteltanion.github.io/Fullstack2026/) · [Netlify (alternate; may lag)](https://kevincusnir.netlify.app/)

</div>

<p align="center">
  <picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/fibonacci-material-ii-still.svg">
  <img src="assets/readme/lessons/fibonacci-material-ii.svg" width="100%" alt="Fibonacci. Engraved illuminated squares and a spiral illustrating 1, 1, 2, 3, 5 and 8.">
</picture>
<br><sub>Material Studio II · 2027-01-02 · original artwork retained below</sub><br>
<picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/fibonacci-still.svg">
    <img src="assets/readme/lessons/fibonacci.svg" width="100%" alt="A spiral connects squares with sides 1, 1, 2, 3, 5 and 8. The first seven Fibonacci numbers end in 8.">
  </picture>
<br><sub>Edition I · 2027-01-02 · visible historical artwork</sub>
</p>

## Three exercises you can run in a browser

1. **[Python · Fibonacci](https://kevin-fullstack2026.vercel.app/python-demo/index.html?exercise=Week1Python%2FRemoteLearningPython%2FExercises%2FFibonacci)** — Enter `7` and choose **Run Python**. The list ends in `8`. Try `8` for a final value of `13`. Compare the [loop and memoized recursion](Week1Python/RemoteLearningPython/Exercises/Fibonacci/fibonacci.py) with the [first-click test](tests/js/python_lab.test.mjs). The first run downloads about 14 MB.
2. **[PostgreSQL · Order totals](https://kevin-fullstack2026.vercel.app/lab.html?folder=Week6DatabasesAndNodejs%2FDay3DatabaseConcepts2%2FDailyChallenge%2FItemsAndOrders)** — Choose **Run SQL**. Two sets of strings at 35.00 plus a capo at 49.90 total `119.90`. Order 3 totals `62.00`. A missing order returns `0`, while another customer's order returns `NULL`. See how the [two functions](Week6DatabasesAndNodejs/Day3DatabaseConcepts2/DailyChallenge/ItemsAndOrders/items_and_orders.sql) handle those cases.
3. **[React · Calculator](https://kevin-fullstack2026.vercel.app/react/lab-45/index.html)** — Add `0.1` and `0.2` to get `0.3`. Try dividing by zero. The error leaves the previous result in the history. Follow the [form](Week8React/Day4MiniProject/DailyChallenge/Calculator/src/App.jsx) to the [calculation](Week8React/Day4MiniProject/DailyChallenge/Calculator/src/utils/calculate.js) and its [precision and error tests](Week8React/Day4MiniProject/DailyChallenge/Calculator/tests/calculate.test.js).

## At a glance

| Area | What to explore |
|---|---|
| **Course** | [Fourteen weeks of code](#-the-course-journey), from Python to React and Redux. |
| **Try it** | [277 interactive demos](https://kevincusnir.com/fullstack2026) · [Exercise showcase](https://kevincusnir.com/fullstack2026) · [Weather app](https://fullstack2026-herolo.onrender.com/) · [Storytelling app](https://fullstack2026-storytelling.onrender.com/) |
| **Practice** | [49 hands-on labs](https://kevin-fullstack2026.vercel.app/live-labs.html) · [Run 34 Node projects locally](tools/live-labs/) · [See sample results](tools/live-labs/#how-to-inspect-a-result) |
| **Built with** | Python, JavaScript, TypeScript, React, Redux Toolkit, Node.js, Express and PostgreSQL. |
| **Checks** | More than 100 test files, linting, type checks and a repository audit in GitHub Actions. |
| **Limits** | The weather and storytelling apps can take a minute to wake up on their free host. |

## See it in action

**2 January 2027 · [Watch twelve demos](https://kevincusnir.com/fullstack2026)** — Choose **12 demos · 1:11** in the header. Jump to a chapter, then open its working exercise. On a card, hover or use the keyboard to see the extended cut followed by the original take or the code behind the result. The gallery now has 273 recordings; four other exercises use their result and two source views.

**New on 1 January 2027 — the demo player grew up.** The deployed showcase now premieres five real exercises in a 30-second KC ✦ LT homepage reel, extends 144 exercise recordings, and traces 133 exercise results back to their source in 18-second tours. This reel is the same one the live homepage plays; select it to open the current player.

<a href="https://kevincusnir.com/fullstack2026">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/course/previews/w01-d1-exercises-xp.webp">
    <img src="assets/course/demo-reel.gif" width="100%" alt="Thirty-second KC star LT homepage reel premiering five real Fullstack2026 exercises in the current demo player">
  </picture>
</a>

*Reel shipped 1 January 2027 with the current player. With reduced motion, a still from the new exercise previews is shown instead. The December tour below stays as the earlier version, for comparison.*

<a href="https://kevincusnir.com/fullstack2026">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/screens/showcase-demo-still.jpg">
    <img src="assets/readme/screens/showcase-demo.gif" width="100%" alt="Ten-second tour of the exercise showcase: searching for Hangman, filtering by React and by live demos, then scrolling through the results">
  </picture>
</a>

Recorded on the live site on 27 December 2026.

### On your phone

[Open the demo library](https://kevincusnir.com/fullstack2026), choose **Explore all 277 demos**, search for `Fibonacci` and tap **Open demo**. The first screenshot opens the catalogue; the other two open the exercises.

<p align="center">
  <a href="https://kevincusnir.com/fullstack2026"><img src="assets/readme/screens/mobile-source-library.jpg" width="31%" alt="Source library on a phone with All demos selected and 277 results"></a>
  <a href="https://kevin-fullstack2026.vercel.app/python-demo/index.html?exercise=Week1Python%2FRemoteLearningPython%2FExercises%2FFibonacci"><img src="assets/readme/screens/mobile-fibonacci.jpg" width="31%" alt="Python output for input 7 showing the sequence 0, 1, 1, 2, 3, 5, 8"></a>
  <a href="https://kevin-fullstack2026.vercel.app/lab.html?folder=Week6DatabasesAndNodejs%2FDay3DatabaseConcepts2%2FDailyChallenge%2FItemsAndOrders"><img src="assets/readme/screens/mobile-order-totals.jpg" width="31%" alt="PostgreSQL results showing order 1 at 119.90 and order 3 at 62.00"></a>
</p>

---

## 🧭 Explore the repository

[Overview](#-overview) ·
[Weeks](#-the-course-journey) ·
[Projects](#-project-highlights) ·
[Stack](#-technology-constellation) ·
[Run](#-quick-start) ·
[Quality](#-quality-and-testing) ·
[Organization](#-repository-organization) ·
[Changelog](CHANGELOG.md)

---

<p align="center">
  <picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/grid-material-ii-still.svg">
  <img src="assets/readme/lessons/grid-material-ii.svg" width="100%" alt="Pixel grid. A hardware matrix with 256 cells forms a pixel rocket.">
</picture>
<br><sub>Material Studio II · 2027-01-02 · original artwork retained below</sub><br>
<picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/grid-still.svg">
    <img src="assets/readme/lessons/grid.svg" width="100%" alt="A pixel rocket on a vintage monitor. A 16 by 16 drawing grid contains 256 cells.">
  </picture>
<br><sub>Edition I · 2027-01-02 · visible historical artwork</sub>
</p>

## ✨ Overview

This is the code I write during the Developers Institute full-stack bootcamp. It goes from Python fundamentals to TypeScript, SQL and Node.js, one week and one day at a time.

Weeks 1–6 hold my exercises, XP extensions, daily challenges, timed challenges and mini-projects. Weeks 7–14 cover Node.js, React, Redux, TypeScript, authentication, the final project, web basics and deployment. The optional Gold, Ninja and remote exercises are here too.

Working through the course, I practice how to:

- break problems into small functions and modules;
- improve early solutions without hiding how they started;
- organize code by week, day, exercise type and project;
- keep secrets and generated files out of Git;
- add tests around the projects that matter most;
- run the same checks locally and in GitHub Actions.

The [course map](.learning/course-map.yml) lists every week and day, and the [display map](.learning/display-map.json) holds the readable titles and icons, so the folder names can stay plain ASCII.

---

## 🪐 The course journey

<div align="center">

<img src="./assets/readme/hero/course-journey.svg" width="100%" alt="Map of the fourteen course weeks with the topic and number of exercises for each week.">

</div>

| Week | Topic | Status |
|---|---|---|
| [🐍 Week 1](Week1Python/) | Python Fundamentals | Exercises, challenges and two CLI games, with tests |
| [🏗️ Week 2](Week2OOP/) | Object-Oriented Programming | Classes, modules, files, JSON and APIs, with tests |
| [🌐 Week 3](Week3JavaScriptandDOM/) | JavaScript & DOM | Browser exercises and mini-projects |
| [⚡ Week 4](Week4AdvAsynchronousJavaScript/) | Advanced & Asynchronous JavaScript | Array methods, forms, promises, fetch |
| [🔷 Week 5](Week5MiniProjectAndTypeScript/) | Mini-project & TypeScript | API projects and TypeScript exercises |
| [🗄️ Week 6](Week6DatabasesAndNodejs/) | Databases & Node.js | PostgreSQL queries and Node.js modules |
| [🔗 Week 7](Week7NodejsAndReact/) | Node.js & React | Express APIs, Knex, first React apps |
| [⚛️ Week 8](Week8React/) | React | React components, hooks and mini projects |
| [🔁 Week 9](Week9Redux/) | Redux | Redux Toolkit apps |
| [🛡️ Week 10](Week10AdvancedTypeScriptAndAuthentication/) | Advanced TypeScript and Authentication | TypeScript + React, JWT auth, projects |
| [🛠️ Week 11](Week11FinalProject/) | Final Project | [Ivrit Sheli vocabulary review module proposal](Week11FinalProject/Day1FinalProjectScope/ProjectScope/SCOPE.md) |
| [🚀 Week 12](Week12FinalProject/) | Final Project | Capstone starter and Demo Day |
| [🎨 Week 13](Week13WebDevelopmentBasics/) | Web Development Basics (self-learning) | HTML, CSS, Bootstrap pages |
| [🎓 Week 14](Week14MoreTopicsAndInterviews/) | More Topics and Interview Prep | S3, JWT, deployment, React mini-projects and interview assignments |

<details>
<summary><strong>🐍 Week 1 — Python foundations</strong></summary>

| Day | Focus | Folder |
|---|---|---|
| Day 1 | Variables, data types, operators, input/output, conditionals | [Starting with Python](Week1Python/Day1StartingwithPython/) |
| Day 2 | Lists, tuples, sets, loops, formatting | [Lists and iteration](Week1Python/Day2ListsIteratingAndFormattingData/) |
| Day 3 | Dictionaries, nested structures, timed challenges | [Dictionaries](Week1Python/Day3Dictionaries/) |
| Day 4 | Functions, parameters, return values, scope | [Functions](Week1Python/Day4Functions/) |
| Day 5 | Algorithms and command-line mini-projects | [Mini projects](Week1Python/Day5MiniProject/) |

**Highlights:** [Build Up a String](Week1Python/Day1StartingwithPython/DailyChallenge/BuildUpAString/) · [Happy Birthday](Week1Python/Day2ListsIteratingAndFormattingData/DailyChallenge/GoldHappyBirthday/) · [Caesar Cipher](Week1Python/Day3Dictionaries/DailyChallenge/CaesarCypher/) · [Solve the Matrix](Week1Python/Day4Functions/DailyChallenge/SolveTheMatrix/) · [Hangman](Week1Python/Day5MiniProject/Exercises/Hangman/) · [Tic-Tac-Toe](Week1Python/Day5MiniProject/Exercises/TicTacToe/)

</details>

<details>
<summary><strong>🏗️ Week 2 — Object-oriented Python</strong></summary>

| Day | Focus | Folder |
|---|---|---|
| Day 1 | Classes, objects, constructors | [Introduction to OOP](Week2OOP/Day1IntroductiontoOOP/) |
| Day 2 | Inheritance, encapsulation, polymorphism | [Inheritance and polymorphism](Week2OOP/Day2OOPInheritanceEncapsulationPolymorphism/) |
| Day 3 | Modules, packages, properties, dunder methods | [OOP and modules](Week2OOP/Day3OOPandModules/) |
| Day 4 | File I/O, JSON, exceptions, external APIs | [Files, JSON and APIs](Week2OOP/Day4PythonFileIOJSONandAPI/) |
| Day 5 | CLI mini-projects with separated logic | [OOP mini projects](Week2OOP/Day5MiniProject/) |
| Remote | Larger simulations and data models | [Remote OOP work](Week2OOP/RemoteLearningOOP/) |

**Highlights:** [Pagination](Week2OOP/Day2OOPInheritanceEncapsulationPolymorphism/DailyChallenge/Pagination/) · [Circle](Week2OOP/Day3OOPandModules/DailyChallenge/Circle/) · [Text Analysis](Week2OOP/Day4PythonFileIOJSONandAPI/DailyChallenge/TextAnalysis/) · [Anagram Checker](Week2OOP/Day5MiniProject/Exercises/AnagramChecker/) · [Rock Paper Scissors](Week2OOP/Day5MiniProject/Exercises/RockPaperScissors/) · [Weather App](Week2OOP/Day5MiniProject/Exercises/WeatherApp/) · [OOP Quiz](Week2OOP/Day5MiniProject/DailyChallenge/OOPQuiz/) · [Air Management](Week2OOP/RemoteLearningOOP/DailyChallenge/AirManagement/)

</details>

<details>
<summary><strong>🌐 Week 3 — JavaScript and the DOM</strong></summary>

| Day | Focus | Folder |
|---|---|---|
| Day 1 | Syntax, arrays, objects, conditions, loops | [Introduction to JavaScript](Week3JavaScriptandDOM/Day1IntroductiontoJavaScript/) |
| Day 2 | Functions, DOM selection, dynamic rendering | [Functions and DOM](Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/) |
| Day 3 | Events, forms, timers, movement | [DOM events](Week3JavaScriptandDOM/Day3LearningDOMEvents/) |
| Day 4 | Advanced functions and higher-order patterns | [Advanced JavaScript](Week3JavaScriptandDOM/Day4AdvancedJavaScriptFunctions/) |
| Day 5 | Interactive browser mini-projects | [Mini projects](Week3JavaScriptandDOM/Day5MiniProject/) |
| Remote | Small browser exercises and games | [Remote JavaScript and DOM](Week3JavaScriptandDOM/RemoteLearningJSAndDOM/) |

**Highlights:** [Solar System](Week3JavaScriptandDOM/Day2FunctionsandDOMIntroduction/DailyChallenge/DailyChallengePlanets/) · [Mad Libs](Week3JavaScriptandDOM/Day3LearningDOMEvents/DailyChallenge/TellTheStory/) · [Todo List](Week3JavaScriptandDOM/Day5MiniProject/DailyChallenge/TodoList/) · [Coloring Game](Week3JavaScriptandDOM/Day5MiniProject/Exercises/MiniProjectColoringGame/) · [Drum Set](Week3JavaScriptandDOM/Day5MiniProject/Exercises/drumset-mini/) · [Whack-a-Mole](Week3JavaScriptandDOM/RemoteLearningJSAndDOM/Exercises/ExercisesXP1/exercise4_whack_a_mole/)

</details>

<details>
<summary><strong>⚡ Week 4 — Advanced and asynchronous JavaScript</strong></summary>

| Day | Focus | Folder |
|---|---|---|
| Day 1 | Advanced array methods | [Advanced array methods](Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/) |
| Day 2 | Object methods, destructuring, classes | [Advanced object methods](Week4AdvAsynchronousJavaScript/Day2AdvancedObjectMethods/) |
| Day 3 | GET/POST forms and JSON | [HTTP and forms](Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/) |
| Day 4 | Promises and error handling | [Asynchronous JavaScript](Week4AdvAsynchronousJavaScript/Day4AsynchronousJavaScript/) |
| Day 5 | Fetch and async/await | [Fetch and async/await](Week4AdvAsynchronousJavaScript/Day5FetchAndAsyncAwait/) |

**Highlights:** [Car Inventory](Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/DailyChallenge/CarInventory/) · [Go Wildcats](Week4AdvAsynchronousJavaScript/Day1AdvancedArrayMethods/DailyChallenge/GoWildcats/) · [HTML Form](Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/DailyChallenge/HTMLForm/) · [True or False](Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/DailyChallenge/TrueOrFalse/) · [Random Quote Generator](Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/Exercises/RandomQuoteGenerator/) · [Play with Words](Week4AdvAsynchronousJavaScript/Day4AsynchronousJavaScript/DailyChallenge/PlayWithWords/)

</details>

<details>
<summary><strong>🔷 Week 5 — Mini projects and TypeScript</strong></summary>

| Day | Focus | Folder |
|---|---|---|
| Day 1 | API-powered browser projects | [Mini projects](Week5MiniProjectAndTypeScript/Day1MiniProject/) |
| Day 2 | Primitives, unions, typed functions | [TypeScript key concepts](Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/) |
| Day 3 | Interfaces, classes, access modifiers | [Advanced TypeScript applications](Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/) |
| Day 4 | Type guards, generics | [Advanced TypeScript guards](Week5MiniProjectAndTypeScript/Day4AdvancedTypeScriptConceptsAndApplications/) |

**Highlights:** [Currency Converter](Week5MiniProjectAndTypeScript/Day1MiniProject/DailyChallenge/CurrencyConverter/) · [Pokédex](Week5MiniProjectAndTypeScript/Day1MiniProject/Exercises/Pokedex/) · [Star Wars Character Finder](Week5MiniProjectAndTypeScript/Day1MiniProject/StarWarsWebApp/) · [Union Type Validator](Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/DailyChallenge/UnionTypeValidator/) · [Library System](Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/DailyChallenge/)

</details>

<details>
<summary><strong>🗄️ Week 6 — Databases and Node.js</strong></summary>

| Day | Focus | Folder |
|---|---|---|
| Day 1 | Relational concepts, schemas, SQL basics | [Introduction to databases](Week6DatabasesAndNodejs/Day1IntroductionToDatabases/) |
| Day 2 | Queries, filtering, aggregation | [Database concepts 1](Week6DatabasesAndNodejs/Day2DatabaseConcepts1/) |
| Day 3 | Relationships, joins, constraints (DVD Rental) | [Database concepts 2](Week6DatabasesAndNodejs/Day3DatabaseConcepts2/) |
| Day 4 | CommonJS, ES modules, npm, filesystem | [Node.js introduction](Week6DatabasesAndNodejs/Day4NodejsIntroduction/) |

**Highlights:** [SQL XP](Week6DatabasesAndNodejs/Day1IntroductionToDatabases/Exercises/ExercisesXP/) · [DVD Rental relationships](Week6DatabasesAndNodejs/Day3DatabaseConcepts2/Exercises/ExercisesXP/) · [Node.js and npm challenge](Week6DatabasesAndNodejs/Day4NodejsIntroduction/DailyChallenge/NodejsAppAndNPM/) · [Math app](Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-5-math-app/) · [File explorer](Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-7-file-explorer/)

</details>

---

<p align="center">
  <picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/events-material-ii-still.svg">
  <img src="assets/readme/lessons/events-material-ii.svg" width="100%" alt="Key events. Tapping J is illustrated by a keycap and stick hitting a snare.">
</picture>
<br><sub>Material Studio II · 2027-01-02 · original artwork retained below</sub><br>
<picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/events-still.svg">
    <img src="assets/readme/lessons/events.svg" width="100%" alt="The drum pad maps the J key to a snare hit. A signal runs from the key to a red snare drum.">
  </picture>
<br><sub>Edition I · 2027-01-02 · visible historical artwork</sub>
</p>

## Two JavaScript exercises to try

| [Pixel art](Week3JavaScriptandDOM/Day5MiniProject/Exercises/MiniProjectColoringGame/index.html) | [Drum pads](Week3JavaScriptandDOM/Day5MiniProject/Exercises/drumset-mini/index.html) |
| --- | --- |
| ![A small white and orange rocket drawn on the 16 by 16 grid with the color picker visible](assets/readme/screens/rocket-grid.jpg) | ![The nine pads in the drum kit, each labelled with its sound and keyboard shortcut](assets/readme/screens/drum-pads.jpg) |
| Try changing the grid size, choosing a color and dragging across the cells. The rocket was drawn through the controls. | Compare the keyboard and pointer handlers. The sound samples are separate from the interface. |

Open either exercise's local `index.html` in a browser. Both screenshots were captured from this repository on 21 December 2026.

## From a browser exercise to a React app

| [Herolo Weather](https://fullstack2026-herolo.onrender.com/) | [Collaborative Storytelling](https://fullstack2026-storytelling.onrender.com/) |
| --- | --- |
| ![City search, a Tel Aviv forecast and five daily cards with Open-Meteo selected](assets/readme/screens/herolo-weather.jpg) | ![Public sign-in screen with empty fields, a registration tab and a theme switch](assets/readme/screens/story-sign-in.jpg) |
| [Read the weather exercise](Week8React/Day3ReactAdvancedHooks/Exercises/HeroloAssignment/README.md) | [Read the client and server setup](Week10AdvancedTypeScriptAndAuthentication/Day4TypeScriptAuthenticationProject/Exercises/CollaborativeStorytellingApp/README.md) |

Captured on 21 December 2026 from the public Render frontends. The forecast reflects that session. The storytelling preview stops at the sign-in screen.

<p align="center">
  <picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/orders-material-ii-still.svg">
  <img src="assets/readme/lessons/orders-material-ii.svg" width="100%" alt="Order totals. Two receipts, a data cylinder, six-string guitar neck and a capo illustrate 2 × 35 + 49.90 = 119.90.">
</picture>
<br><sub>Material Studio II · 2027-01-02 · original artwork retained below</sub><br>
<picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/orders-still.svg">
    <img src="assets/readme/lessons/orders.svg" width="100%" alt="A six-string guitar with a capo illustrates the SQL order: two string sets at 35 plus a capo at 49.90 total 119.90.">
  </picture>
<br><sub>Edition I · 2027-01-02 · visible historical artwork</sub>
</p>

## 🌟 Project highlights

### Search the source library

[Find code and exercise instructions](https://kevin-fullstack2026.vercel.app/code.html) across all fourteen weeks. Filter by week or language, open a sibling file, and jump to the matching line on GitHub. The search runs in your browser after one index download.

[Try a browser exercise](https://kevin-fullstack2026.vercel.app/code.html?examples=1) to run a reviewed example in an isolated frame. Choose **Run** to start. Each preview uses the original HTML, local styles and local scripts. The frame has a separate origin, cannot submit forms and has no network access. Projects that require Node.js, Python, a database or API credentials retain their own setup instructions.

Run `npm run dev` to build the index from the current Git commit and serve the site locally. Run `npm run lessons:check` to validate the source list and the reviewed examples. After changing a preview, review the updated HTML and dependencies before refreshing its SHA-256 in `assets/course/examples.json`.

In the [exercise showcase](https://kevincusnir.com/fullstack2026), choose **React** or **Redux** and type a project name to narrow the list. Every card has **Open demo**, **Browse files**, source and instructions. Original HTML pages remain available separately.

### Choose an exercise and change the result

The [demo index](https://kevincusnir.com/fullstack2026) covers all 277 exercise folders. A demo is one interactive entry point per folder. Some folders have several programs. Each lab identifies what runs locally.

| Exercises | What to try |
|---|---|
| 65 Python | Run 69 programs in a Python WebAssembly worker. Change the length in Fibonacci or play a turn in a terminal game. Django uses an in-memory database. |
| 75 JavaScript and HTML | Choose among 93 pages and scripts. Submit a form, change an input or step through API results. Remote responses use labelled samples. |
| 70 React and 18 TypeScript | Explore the built clients and edit TypeScript in a worker. Some clients use local API adapters. The advanced authentication lab runs validation and the user store. Its complete HTTP service requires the original server. |
| 49 database, Node and capstone labs | Edit PostgreSQL statements, send requests to course handlers, play Territory or rehearse the eight-slide talk. The SQL labs include a compact DVD store dataset. |

The browser labs use temporary accounts, in-memory stores, local request dispatch and example data. Use invented inputs. An S3 exercise uses temporary object links, chat uses tabs in the same browser, and the project scope includes a working review prototype. The individual READMEs explain the original servers, sockets, databases and cloud credentials. A working demo does not establish course submission or assessment.

| [Run Fibonacci in Python](https://kevin-fullstack2026.vercel.app/python-demo/index.html?exercise=Week1Python%2FRemoteLearningPython%2FExercises%2FFibonacci) | [Calculate order totals in PostgreSQL](https://kevin-fullstack2026.vercel.app/lab.html?folder=Week6DatabasesAndNodejs%2FDay3DatabaseConcepts2%2FDailyChallenge%2FItemsAndOrders) |
|---|---|
| ![Fibonacci with seven inputs and a computed list ending in eight](assets/readme/screens/python-lab.jpg) | ![The editable SQL script and its six order result sets](assets/readme/screens/orders-lab.jpg) |

| Project | Technologies | What I practiced |
|---|---|---|
| [Hangman](Week1Python/Day5MiniProject/Exercises/Hangman/) | Python | Game state, input validation, replayable CLI |
| [Tic-Tac-Toe](Week1Python/Day5MiniProject/Exercises/TicTacToe/) | Python | Board logic, win/tie detection, testable helpers |
| [Circle](Week2OOP/Day3OOPandModules/DailyChallenge/Circle/) | Python OOP | Properties, comparison and arithmetic dunder methods |
| [Page Load Timer](Week2OOP/Day5MiniProject/DailyChallenge/Modules/) | Python, requests | HTTP timing with mocked tests |
| [Coloring Game](Week3JavaScriptandDOM/Day5MiniProject/Exercises/MiniProjectColoringGame/) | HTML, CSS, JavaScript | Event delegation and a drawing grid |
| [Drum Set](Week3JavaScriptandDOM/Day5MiniProject/Exercises/drumset-mini/) | HTML, CSS, JavaScript | Keyboard and mouse input with audio |
| [Random Quote Generator](Week4AdvAsynchronousJavaScript/Day3HTTPAndFormMethodGETAndPOST/Exercises/RandomQuoteGenerator/) | HTML, CSS, JavaScript | Forms, filtering and dynamic rendering |
| [Currency Converter](Week5MiniProjectAndTypeScript/Day1MiniProject/DailyChallenge/CurrencyConverter/) | JavaScript, API | Async data with loading and error states |
| [Pokédex](Week5MiniProjectAndTypeScript/Day1MiniProject/Exercises/Pokedex/) | JavaScript, API | API navigation and data cards |
| [Star Wars Character Finder](Week5MiniProjectAndTypeScript/Day1MiniProject/StarWarsWebApp/) | JavaScript, API | Fetch, response checks, loading animation |
| [Union Type Validator](Week5MiniProjectAndTypeScript/Day2IntroductionToTypeScriptAndKeyConcepts/DailyChallenge/UnionTypeValidator/) | TypeScript | Union types and narrowing |
| [Library System](Week5MiniProjectAndTypeScript/Day3AdvancedTypeScriptConceptsAndApplications/DailyChallenge/) | TypeScript | Interfaces, classes, inheritance |
| [DVD Rental SQL](Week6DatabasesAndNodejs/Day3DatabaseConcepts2/Exercises/ExercisesXP/) | PostgreSQL | Joins, foreign keys, constraints |
| [Node Math App](Week6DatabasesAndNodejs/Day4NodejsIntroduction/Exercises/ExercisesXP/exercise-5-math-app/) | Node.js | Reusable helpers, npm packages, tests |

---

## 🧬 Technology constellation

![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=61DAFB)
![Redux](https://img.shields.io/badge/Redux-764ABC?logo=redux&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-5FA04E?logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)

<p align="center">
  <img src="./assets/readme/hero/stack-galaxy.svg" width="100%" alt="Technology constellation connecting Python, OOP, HTML and CSS, JavaScript, TypeScript, SQL, Node.js and testing, the technologies used in this repository.">
</p>

| Layer | Technologies and concepts |
|---|---|
| Programming foundations | Python, collections, conditionals, loops, functions, algorithms |
| Object-oriented design | Classes, inheritance, encapsulation, polymorphism, dunder methods |
| Browser | HTML5, CSS3, JavaScript, DOM, events, forms, accessibility |
| Asynchronous code | HTTP, JSON, promises, fetch, async/await |
| Type safety | TypeScript, interfaces, unions, classes, type guards |
| Data | SQL, PostgreSQL, joins, constraints, aggregation |
| Server-side JavaScript | Node.js, CommonJS, ES modules, npm |
| Front end and beyond | React, Redux Toolkit, TypeScript with React, JWT authentication, HTML/CSS, Bootstrap, Render deployment |
| Quality and tooling | unittest, Node test runner, ESLint, Prettier, GitHub Actions, Dependabot |

---

<p align="center">
  <picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/local-material-ii-still.svg">
  <img src="assets/readme/lessons/local-material-ii.svg" width="100%" alt="Local server. A desktop monitor shows npm run dev and localhost:8000.">
</picture>
<br><sub>Material Studio II · 2027-01-02 · original artwork retained below</sub><br>
<picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/local-still.svg">
    <img src="assets/readme/lessons/local.svg" width="100%" alt="A laptop terminal runs npm run dev to serve the demo site locally on port 8000. A signal travels to a stack of servers.">
  </picture>
<br><sub>Edition I · 2027-01-02 · visible historical artwork</sub>
</p>

## ⚡ Quick start

```powershell
git clone https://github.com/LiriothTeltanion/Fullstack2026.git
cd Fullstack2026
npm ci
```

`npm ci` installs exactly what `package-lock.json` lists, the same way CI does.

```powershell
# Run a Python project
python .\Week1Python\Day5MiniProject\Exercises\TicTacToe\tictactoe.py

# Build the labs and serve every exercise at http://localhost:8000
npm run dev

# PostgreSQL example
psql -d dvdrental -f .\Week6DatabasesAndNodejs\Day3DatabaseConcepts2\Exercises\ExercisesXP\xp_dvdrental_relationships.sql
```

The first build needs internet access for the locked client packages and pinned Python archives. Run `npm run demos:build` to generate the same static site without starting a server. Run `python tools/verify_demos.py --built` to check folder coverage, the reader, all generated entry points and runtime files. To add a card, register its exact folder in the matching lab manifest and regenerate the showcase with `npm run showcase:build`.

To log the next exercise in my own words, I use the small intake tool (`npm run intake -- add`, or `npm run intake -- next` to see what is queued). It never copies course material. See the [intake guide](.learning/intake/README.md).

---

<p align="center">
  <picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/precision-material-ii-still.svg">
  <img src="assets/readme/lessons/precision-material-ii.svg" width="100%" alt="Precision. The display of a physical calculator shows 0.3 for 0.1 + 0.2.">
</picture>
<br><sub>Material Studio II · 2027-01-02 · original artwork retained below</sub><br>
<picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/precision-still.svg">
    <img src="assets/readme/lessons/precision.svg" width="100%" alt="The React calculator displays 0.3 for 0.1 plus 0.2. This is a tested display result, not raw JavaScript addition.">
  </picture>
<br><sub>Edition I · 2027-01-02 · visible historical artwork</sub>
</p>

## 🧪 Quality and testing

<sub>Repository presentation version <strong>1.2.0</strong></sub>

[![Latest release](https://img.shields.io/github/v/release/LiriothTeltanion/Fullstack2026?label=release&logo=github&color=2563eb)](https://github.com/LiriothTeltanion/Fullstack2026/releases/latest)
[![License: MIT](https://img.shields.io/badge/license-MIT-475569?logo=opensourceinitiative&logoColor=white)](LICENSE)
[![Repository size](https://img.shields.io/github/repo-size/LiriothTeltanion/Fullstack2026?label=repo%20size&logo=github&color=7c3aed)](https://github.com/LiriothTeltanion/Fullstack2026)
[![Last commit](https://img.shields.io/github/last-commit/LiriothTeltanion/Fullstack2026?logo=git&logoColor=white&color=ea580c)](https://github.com/LiriothTeltanion/Fullstack2026/commits/main)

| Command | What it does |
|---|---|
| `npm test` | Runs the Python and JavaScript test suites |
| `npm run quality` | Whole-repository check: syntax, JSON, HTML, CSS, links, likely secrets |
| `npm run verify:structure` | Folder structure, catalogs, README visuals and display titles |
| `npm run lint` / `npm run lint:baseline` | ESLint, and a check that the known 55 findings do not grow |
| `npm run typecheck:anchor` | Strict type check of the Union Type Validator project |
| `npm run format` / `npm run format:check` | Prettier for JavaScript and TypeScript |
| `npm run intake:check` | Validates the exercise intake queue |

The [GitHub Actions workflow](.github/workflows/quality.yml) checks pull requests, pushes to `main` and version tags. It uses the lint baseline and checks formatting without rewriting files. Dependabot proposes dependency updates. The scripts behind the commands are described in [tools/](tools/).

Before committing I run:

```powershell
npm run format:check
npm run lint:baseline
npm run typecheck:anchor
npm run quality
npm test
```

---

## What I learned

- Game rules are easier to test when they live outside the input loop. Hangman and Tic-Tac-Toe both separate them.
- A test for network code should not need the network. The page timer test replaces the HTTP session with a fake one.
- A lint baseline lets early exercises stay as I wrote them, while any new finding fails the check.

---

## 📁 Repository organization

| Area | Path |
|---|---|
| [⚙️ GitHub Automation and Templates](.github/) | `.github/` |
| [🎓 Course Map and Intake](.learning/) | `.learning/` |
| [🎨 Visual Assets](assets/) | `assets/` |
| [📊 Generated Reports](reports/) | `reports/` |
| [🧪 Automated Tests](tests/) | `tests/` |
| [🛠️ Repository Tools](tools/) | `tools/` |

```text
Fullstack2026/
├─ .github/            workflows and Dependabot
├─ Week1Python/ … Week14MoreTopicsAndInterviews/
├─ .learning/          course map, display titles, intake queue
├─ assets/readme/      README images
├─ reports/catalog/       generated exercise catalog and file inventory
├─ tests/python/       Python tests
├─ tests/js/           Node tests
└─ tools/              quality and structure scripts
```

Conventions: folder names stay ASCII PascalCase (icons live only in display titles), exercise tiers keep their names (XP, XP Plus, XP Gold, XP Ninja), Python files use `snake_case`, and each change goes on its own branch.

---

## 🔐 Security

- `.env`, `config.js`, API keys and tokens never go into Git; `.env.example` and `config.example.js` are the templates.
- A credential that was ever committed gets rotated right away.
- See the [security policy](SECURITY.md) for reporting a problem.

---

<p align="center">
  <picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/direction-material-ii-still.svg">
  <img src="assets/readme/lessons/direction-material-ii.svg" width="100%" alt="Reading order. A leather-bound book illustrates Spanish libro on the left and Hebrew sefer on the right.">
</picture>
<br><sub>Material Studio II · 2027-01-02 · original artwork retained below</sub><br>
<picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="assets/readme/lessons/direction-still.svg">
    <img src="assets/readme/lessons/direction.svg" width="100%" alt="An open book pairs Spanish libro with Hebrew sefer. Spanish runs left to right, Hebrew right to left.">
  </picture>
<br><sub>Edition I · 2027-01-02 · visible historical artwork</sub>
</p>

## 🌍 Multilingual summary

<a id="es"></a>

### 🇻🇪 Resumen en español

[Mi portafolio](https://kevincusnir.com/) · [Python](https://kevin-fullstack2026.vercel.app/python-demo/index.html?exercise=Week1Python%2FRemoteLearningPython%2FExercises%2FFibonacci) · [PostgreSQL](https://kevin-fullstack2026.vercel.app/lab.html?folder=Week6DatabasesAndNodejs%2FDay3DatabaseConcepts2%2FDailyChallenge%2FItemsAndOrders) · [React](https://kevin-fullstack2026.vercel.app/react/lab-45/index.html)

En la calculadora, suma `0.1` y `0.2`. Luego divide entre cero y comprueba que el error no se guarda en el historial. [Ver las pruebas](Week8React/Day4MiniProject/DailyChallenge/Calculator/tests/calculate.test.js).

`Fullstack2026` es mi repositorio del bootcamp full-stack de Developers Institute y la base de mi portafolio. Las semanas 1–6 tienen mis ejercicios y proyectos de Python, programación orientada a objetos, JavaScript, DOM, asincronía, TypeScript, SQL y Node.js. Las semanas 7–14 cubren Node.js, React, Redux, TypeScript, autenticación, el proyecto final, HTML/CSS y despliegue, con los ejercicios opcionales incluidos.

<a id="he"></a>

<div dir="rtl">

### 🇮🇱 סיכום בעברית

[תיק העבודות שלי](https://kevincusnir.com/he/) · [פייתון](https://kevin-fullstack2026.vercel.app/python-demo/index.html?exercise=Week1Python%2FRemoteLearningPython%2FExercises%2FFibonacci) · [שאילתת SQL](https://kevin-fullstack2026.vercel.app/lab.html?folder=Week6DatabasesAndNodejs%2FDay3DatabaseConcepts2%2FDailyChallenge%2FItemsAndOrders) · [מחשבון React](https://kevin-fullstack2026.vercel.app/react/lab-45/index.html)

במחשבון חברו את `0.1` ואת `0.2`. אחר כך נסו לחלק באפס ובדקו שהשגיאה לא נשמרת בהיסטוריה. [לבדיקות של המחשבון](Week8React/Day4MiniProject/DailyChallenge/Calculator/tests/calculate.test.js).

המאגר `Fullstack2026` מרכז את התרגילים והפרויקטים שלי מקורס הפיתוח של Developers Institute. שבועות 1–6 כוללים את התרגילים והפרויקטים שלי ב-Python, תכנות מונחה עצמים, JavaScript, DOM, TypeScript, SQL ו-Node.js. שבועות 7–14 כוללים Node.js, ‏React, ‏Redux, ‏TypeScript, אימות משתמשים, פרויקט הגמר, HTML/CSS ופריסה, כולל תרגילי הרשות.

</div>

---

## 👨‍💻 Maintainer

<div align="center">

### Kevin Cusnir · `LiriothTeltanion`

Full-stack development · automation · creative software

**[All projects](https://kevincusnir.com/links/) · [Proyectos](https://kevincusnir.com/es/links/) · [כל הפרויקטים](https://kevincusnir.com/he/links/)** · [Linktree](https://linktr.ee/kevincusnir)

Built with AI-assisted tooling; I reviewed, tested and can explain every change.

[![GitHub profile](https://img.shields.io/badge/GitHub-LiriothTeltanion-181717?style=for-the-badge&logo=github)](https://github.com/LiriothTeltanion)
[![Repository](https://img.shields.io/badge/Repository-Fullstack2026-7c3aed?style=for-the-badge&logo=github)](https://github.com/LiriothTeltanion/Fullstack2026)

</div>

---

## 📜 License

Distributed under the [MIT License](LICENSE).

---

<div align="center">

### Build steadily · document honestly · keep learning

**Fullstack2026 · repository presentation v1.2.0**

</div>

---

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/kc-lt-signature-v3b-on-dark.svg">
    <img src="./assets/readme/kc-lt-signature-v3b-on-light.svg" width="160" alt="Kevin Cusnir / Lirioth Teltanion signature">
  </picture>
</div>
