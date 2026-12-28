/** One process per exercise, so module caches, console output and tasks cannot cross runs. */
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { stripVTControlCharacters } from "node:util";

const require = createRequire(join(process.cwd(), "course.cjs"));
const load = name => import(pathToFileURL(join(process.cwd(), name)).href);
const display = text => text.replaceAll("\x1b", "\\x1b");
const transcript = [];
// This worker is dedicated to one request. The parent process and other
// exercises keep their own console. Never return the file manager's absolute paths.
console.log = (...parts) => transcript.push(parts.join(" "));

function numbers(text, ages) {
  const fields = text.split(",").map(s => s.trim());
  if (fields.length > 100 || fields.some(s => !/^[+-]?\d+$/.test(s))) return null;
  const values = fields.map(Number);
  if (!values.every(Number.isSafeInteger)) return null;
  if (ages && values.some(n => n < 0 || n > 130)) return null;
  return values;
}

async function run(key, text) {
  switch (key) {
    case "greet": {
      const { greet } = require("./greeting");
      return { greeting: greet(text), usedDefault: !text.trim() };
    }
    case "shop": {
      const { findProductByName } = require("./shop");
      const products = require("./products");
      const result = findProductByName(text);
      return { found: result !== null, product: result, available: products.map(p => p.name) };
    }
    case "colors":
    case "chalk": {
      const chalk = require("chalk");
      require(key === "colors" ? "./task-2/app.js" : "./app.js");
      const original = transcript.join("\n");
      const styles =
        key === "colors"
          ? { title: display(chalk.bgBlue.white.bold(" " + text + " ")) }
          : {
              underline: display(chalk.underline(text)),
              italic: display(chalk.italic(text)),
              inverse: display(chalk.inverse(text)),
            };
      return {
        original: stripVTControlCharacters(original),
        originalANSI: display(original),
        styles,
      };
    }
    case "ages": {
      const ages = numbers(text, true);
      if (!ages) return { error: "Enter 1–100 whole ages between 0 and 130, separated by commas." };
      // app.js intentionally does not export its reducer. A query creates a fresh
      // instance of its entry point, while ./data.js keeps its shared module identity.
      const { people } = await load("data.js");
      await load("app.js");
      const baseline = transcript.at(-1);
      people.splice(0, people.length, ...ages.map(age => ({ age })));
      const secondRun = pathToFileURL(join(process.cwd(), "app.js"));
      secondRun.search = "?learner";
      await import(secondRun.href);
      const line = transcript.at(-1);
      const observed = line.match(/across (\d+) people: ([\d.]+)$/);
      if (!observed || Number(observed[1]) !== ages.length)
        throw new Error("Unexpected average output.");
      return { baseline, ages, average: Number(observed[2]), terminal: line };
    }
    case "files": {
      const { readFile, writeFile } = require("./fileManager");
      const original = await readFile("./Hello World.txt");
      await writeFile("./output/Bye World.txt", text);
      const saved = await readFile("./output/Bye World.txt");
      return { original, saved, utf8Bytes: Buffer.byteLength(saved), verified: saved === text };
    }
    case "todos": {
      const entries = text.split(";").map(x => x.trim());
      if (entries.length > 30 || entries.some(x => !x.replace(/^\+/, "").trim())) {
        return { error: "Add 1–30 non-empty tasks separated by semicolons." };
      }
      const { TodoList } = await load("todo.js");
      const list = new TodoList();
      for (const entry of entries) {
        const task = list.add(entry.replace(/^\+/, ""));
        if (entry.startsWith("+")) list.complete(task.id);
      }
      const tasks = list.list();
      return { tasks, completed: tasks.filter(task => task.done).length, total: tasks.length };
    }
    case "math": {
      const values = numbers(text, false);
      if (!values) return { error: "Enter 1–100 safe whole numbers separated by commas." };
      const { uniq, sortBy } = require("lodash");
      const { add, multiply } = require("./math");
      const unique = sortBy(uniq(values));
      let sum = 0,
        product = 1;
      for (const value of unique) {
        sum = add(sum, value);
        product = multiply(product, value);
        if (![sum, product].every(Number.isSafeInteger)) {
          return { error: "Use smaller numbers to keep the sum and product exact." };
        }
      }
      return { unique, sum, product };
    }
    default:
      throw new Error("Unknown exercise.");
  }
}

let input = "";
process.stdin.setEncoding("utf8");
for await (const chunk of process.stdin) input += chunk;
const reply = await run(process.argv[2], JSON.parse(input));
process.stdout.write(JSON.stringify(reply));
