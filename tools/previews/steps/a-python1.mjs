const DAY1 = "Week1Python/Day1StartingwithPython/";
const DAY2 = "Week1Python/Day2ListsIteratingAndFormattingData/";
const DAY3 = "Week1Python/Day3Dictionaries/";
const DAY4 = "Week1Python/Day4Functions/";
const DAY5 = "Week1Python/Day5MiniProject/";

const LINE = 23.25;

/**
 * The terminal framed on exactly `rows` lines, starting with the line that contains `first`
 * (its last appearance when `last` is set). The window is sized so that long lines wrap at the
 * edge of the picture: narrow pictures use the page's one-column layout, wide ones its two columns.
 */
const terminal = (rows, first, { last = false, ...entry }) => {
  const width = Math.round((rows * LINE + 7) * 1.6);
  const oneColumn = (width + 50) / 0.92;
  const twoColumns = ((width + 62) / 0.56 + 20) / 0.92;
  const step = {
    width,
    target: "#output",
    viewport: [Math.ceil(twoColumns > 770 ? twoColumns : oneColumn), 900],
    async run({ page }) {
      const top = await page.evaluate(
        ([line, fromEnd, height]) => {
          const output = document.getElementById("output");
          const text = output.textContent;
          const at = fromEnd ? text.lastIndexOf(line) : text.indexOf(line);
          if (at < 0) throw new Error("No output line with: " + line);
          const start = text.lastIndexOf("\n", at) + 1;
          const range = document.createRange();
          range.setStart(output.firstChild, start);
          range.setEnd(output.firstChild, start + 1);
          const glyph = range.getBoundingClientRect();
          const y = glyph.top - (height - glyph.height) / 2 - output.getBoundingClientRect().top;
          output.parentElement.scrollTop = y;
          return y;
        },
        [first, last, LINE]
      );
      step.offset = [-14, top - 3];
    },
    ...entry,
  };
  return step;
};

/** The whole output panel, for programs that answer with a line or two. */
const panel = entry => ({
  width: 371,
  target: ".terminal",
  offset: [7, 7],
  viewport: [770, 900],
  ...entry,
});

export default {
  [DAY1 + "DailyChallenge/BuildUpAString"]: terminal(11, "\nL\n", {
    input: "Lighthouse",
    alt: "Terminal building the word Lighthouse one letter per line, then printing a shuffled copy.",
  }),
  [DAY1 + "Exercises/ExercisesXP"]: terminal(10, "I have a ASUS", {
    input: "42\nKevin\n172",
    alt: "Terminal checking that 42 is even, greeting Kevin by name and allowing a 172 cm rider on the ride.",
    subject: "First Python programs",
  }),
  [DAY1 + "Exercises/ExercisesXPGold"]: terminal(10, "Hello world\nHello world\nI love", {
    input: "13\n7",
    alt: "Terminal repeating two lines of text, rejecting month 13 and answering Summer for month 7.",
  }),
  [DAY1 + "Exercises/ExercisesXPNinja"]: terminal(10, "Enter sentences without", {
    input: "A cat\nHello world\n",
    alt: "Terminal game that refuses a sentence with the letter A and records the longest valid one.",
  }),
  [DAY1 + "Exercises/RemoteExercisePasswordChecker"]: terminal(11, "Choose a password", {
    input: "hello\nHello123\nHello123!kites",
    alt: "Terminal listing the rules two passwords still break before accepting a strong third one.",
  }),
  [DAY2 + "DailyChallenge/GoldHappyBirthday"]: terminal(9, "Enter your birthdate", {
    input: "12/05/1999",
    alt: "Terminal drawing an ASCII birthday cake with its candles after a birthdate is typed.",
  }),
  [DAY2 + "DailyChallenge/ListAndStrings"]: panel({
    input: "7\n8\nppoollee",
    alt: "Output panel listing eight multiples of 7 and collapsing ppoollee into the word pole.",
  }),
  [DAY2 + "Exercises/ExercisesXP"]: terminal(11, "Enter a topping", {
    input: "Kevin\norange pear mango\npear\nonion\nbasil\ncorn\nquit\n34\n6\ndone\n17\ndone",
    alt: "Terminal adding three toppings to a pizza and printing the total price of 17.50 dollars.",
    subject: "Pizza orders, sets and loops",
  }),
  [DAY2 + "Exercises/ExercisesXPGold"]: terminal(10, "Guess 1-9", {
    input:
      "Link\n21\n42\n4\nplanet\nstar\nsun\nmoon\ncomet\nnebula\nearth\ne\n12, 7, 33\n12\n4\n2\n1\nq",
    alt: "Terminal guessing game with an out of range guess, one miss, two wins and the final score.",
    subject: "Number guessing and loops",
  }),
  [DAY2 + "Exercises/ExercisesXPNinja"]: terminal(9, "Enter D values", {
    input: "100,150,180\nPython python is fun, fun python",
    alt: "Terminal solving the Q formula for three values and reporting statistics for a list of numbers.",
    subject: "Number and text statistics",
  }),
  [DAY2 + "Exercises/RemoteExerciseTrickyCounter"]: terminal(11, "Start, end and step", {
    input: "10 -11 3",
    alt: "Terminal counting down from 10 to -11 in steps of 3, then counting even, odd and negative numbers.",
  }),
  [DAY3 + "DailyChallenge/CaesarCypher"]: panel({
    input: "Meet me at the lighthouse at nine, bring the old map and do not tell anyone!",
    alt: "Output panel showing a secret message with every letter moved three places by the Caesar cipher.",
  }),
  [DAY3 + "DailyChallenge/Dictionaries"]: terminal(8, "Enter a word", {
    input: "abracadabra",
    alt: "Terminal mapping each letter of abracadabra to its positions, then listing affordable items.",
    subject: "Letter positions and shopping",
  }),
  [DAY3 + "Exercises/ExercisesXP"]: terminal(10, "{'Ten'", {
    input: "y\nNora\n2\nn",
    alt: "Terminal printing what each family member pays at the cinema, the total of 50 and a free ticket at age 2.",
  }),
  [DAY3 + "Exercises/ExercisesXPGold"]: terminal(11, "Names:", {
    input: "Robin\n2002/06/02\nRobin",
    alt: "Terminal adding Robin to a birthday list, looking the date up and pricing a fruit shop's stock.",
    subject: "Birthdays and fruit stock",
  }),
  [DAY3 + "Exercises/ExercisesXPNinja"]: terminal(11, "Total manufacturers", {
    alt: "Terminal sorting five car manufacturers from Z to A, counting letters and removing duplicates.",
  }),
  [DAY3 + "Exercises/ExercisesXPPlus"]: terminal(10, "class average", {
    alt: "Terminal printing the class average, each student's letter grade and sales totals per product.",
    subject: "Letter grades and sales",
  }),
  [DAY3 + "Exercises/RemoteExerciseListComprehension"]: terminal(11, "1. Squares", {
    alt: "Terminal with the results of six comprehensions: squares, long words, a flat matrix and more.",
  }),
  [DAY3 + "Exercises/TimedChallenge1"]: panel({
    input: "Small steps build great things",
    alt: "Output panel showing a typed sentence and the same words printed in the opposite order.",
  }),
  [DAY3 + "Exercises/TimedChallenge2"]: panel({
    input: "8128",
    alt: "Output panel answering True for 8128, a number equal to the sum of its smaller divisors.",
  }),
  [DAY4 + "DailyChallenge/CoffeeShopMenuManager"]: terminal(8, "> 1", {
    input: "2\nmatcha\n16\n3\nlatte\n13\n1\n5",
    alt: "Terminal coffee shop menu listing four drinks with their prices after matcha was added.",
  }),
  [DAY4 + "DailyChallenge/SolveTheMatrix"]: panel({
    alt: "Output panel showing the sentence This is Matrix, decoded from a grid of letters and symbols.",
  }),
  [DAY4 + "Exercises/ExercisesXP"]: terminal(9, "text is Hello!", {
    alt: "Terminal describing a shirt, calling three magicians the Great and giving weather advice.",
    subject: "Functions, shirts and weather",
  }),
  [DAY4 + "Exercises/ExercisesXPGold"]: terminal(11, "Gender (m/f)", {
    input: "f\n1960/03/21\n7",
    alt: "Terminal answering a retirement question, adding 7 + 77 + 777 + 7777 and averaging dice throws.",
    subject: "Retirement, sums and dice",
  }),
  [DAY4 + "Exercises/ExercisesXPNinja"]: terminal(
    12,
    "'... --- ... / .... . .-.. .--. / .---- ..--- ...--' ->",
    {
      alt: "Terminal translating Morse code back to SOS HELP 123 and drawing a star frame around six words.",
      subject: "Morse code, star box and sorting",
    }
  ),
  [DAY4 + "Exercises/TimedChallenge1"]: panel({
    input: "Programming is cool!\no",
    alt: "Output panel counting three letters o in the sentence Programming is cool!",
  }),
  [DAY5 + "DailyChallenge/AdvancedAlgorithm"]: terminal(8, "Sample pairs", {
    input: "3728",
    alt: "Terminal listing seven pairs of numbers from a random list that all add up to 3728.",
  }),
  [DAY5 + "DailyChallenge/Challenges"]: panel({
    input: "pear,cherry,apple,banana,fig",
    alt: "Output panel sorting five comma-separated fruit names into alphabetical order.",
  }),
  [DAY5 + "Exercises/Challenges1"]: terminal(11, "=== Quick Demo", {
    alt: "Terminal running a demo of small list, string and number functions, one result per line.",
    subject: "Twenty helper functions",
  }),
  [DAY5 + "Exercises/Challenges2"]: terminal(6, "-> Pattern B", {
    alt: "Terminal drawing a five-row triangle of stars that leans to the right, line by line.",
  }),
  [DAY5 + "Exercises/Hangman"]: terminal(12, "+---+", {
    last: true,
    input: "a\ns\ne\nr\nt\ni\nv\nn",
    alt: "Terminal word game won with all six lives left after guessing the word assertive.",
  }),
  [DAY5 + "Exercises/RemoteExerciseFindDuplicates"]: terminal(8, "Type some words", {
    input: "red green red blue green red pink",
    alt: "Terminal finding that red appears three times and green twice, then dropping the repeats.",
  }),
  [DAY5 + "Exercises/RemoteExerciseOurFirstGUI"]: terminal(10, "Hello, Sam", {
    input: "Sam\nNoa\n\nMia\nLeo\nBen\nZoe\n\nEva\nTom",
    alt: "Greetings from the first Tkinter window, numbered 1 to 8, with a reminder when the name is empty.",
  }),
  [DAY5 + "Exercises/TicTacToe"]: terminal(9, "  1 2 3", {
    last: true,
    input: "1 1\n1 3\n2 2\n3 1\n3 3\nn",
    alt: "Terminal tic-tac-toe board where player X wins with three in a row on the diagonal.",
  }),
  "Week1Python/RemoteLearningPython/Exercises/Fibonacci": terminal(8, "How many", {
    input: "9",
    alt: "Terminal listing nine Fibonacci numbers, the 90th one and which numbers belong to the sequence.",
  }),
};
