// Controls call reviewed exports from the original modules. Module paths come
// exclusively from the build manifest. No code is evaluated from an input.
export async function start(ctx, key) {
  const { tools, field, row, el, button, table, lead, status, display, read } = ctx;
  const name = key === "read" ? "combine" : key;
  const m = await import("./runtime/" + name + ".js");
  const run = (caption, fn) => button(caption, async () => display(await fn()));
  lead("Try the original module with your own input. Results stay in this tab.");
  display("Change the sample, then run the exercise.");
  status("Ready");
  if (key === "text") {
    const value = field("Text or full name", "Dana Cohen");
    run("Analyse text", () => ({
      digits: m.digitsIn(value.value),
      twoNames: m.isPracticeFullName(value.value),
      dates: m.datePair(),
    }));
    button("Extract post titles", async () => display(await m.postTitles()), tools, false);
    tools.append(el("small", "Post titles use local example data."));
  } else if (key === "console") {
    const cmd = field("Command", "greet", ["greet", "weather"]),
      value = field("Argument", "Dana");
    cmd.onchange = () => (value.value = cmd.value === "greet" ? "Dana" : "Haifa");
    lead(
      "Run a greeting or parse a weather response. The local weather sample covers Haifa and Tel Aviv."
    );
    run("Run command", async () => {
      if (cmd.value === "greet") return m.greeting(value.value);
      const name = value.value.trim().toLowerCase();
      const city = { haifa: ["Haifa", 32.8, 35, 21], "tel aviv": ["Tel Aviv", 32.1, 34.8, 24] }[
        name
      ];
      const sample = {
        get: async url =>
          url.includes("geocoding")
            ? {
                data: {
                  results: city ? [{ name: city[0], latitude: city[1], longitude: city[2] }] : [],
                },
              }
            : {
                data: {
                  current: { temperature_2m: city[3], time: "2026-04-01T12:00", wind_speed_10m: 8 },
                },
              },
      };
      return m.cityWeather(value.value, sample);
    });
  } else if (key === "calendar") {
    const date = field("Example birth date", "2000-04-12", "date");
    run("Calculate", () => ({
      minutesLived: m.minutesLived(date.value),
      hoursUntilNewYearUTC: Math.ceil(m.timeUntilNewYear() / 3600000),
      nextPublicHolidayInIsrael: m.nextHoliday(),
    }));
  } else if (key === "greet") {
    const value = field("Name", "Kevin");
    run("Greet", () => m.greet(value.value));
  } else if (key === "shop") {
    const value = field("Product name", "USB-C Hub");
    run("Find product", () => m.find(value.value) || "No matching product.");
    tools.append(
      table(
        ["Product", "USD"],
        m.products.map(p => [p.name, p.price])
      )
    );
  } else if (key === "ages" || key === "math") {
    const ages = key === "ages";
    const nums = field(
      ages ? "Ages separated by commas" : "Numbers separated by commas",
      ages ? m.people.map(p => p.age).join(", ") : "2, 2, 3, 3, 3, 6"
    );
    run(ages ? "Calculate average" : "Sort and calculate", () => {
      const parts = nums.value.split(",").map(p => p.trim());
      if (parts.some(p => p === "" || !Number.isFinite(Number(p)) || (ages && Number(p) < 0)))
        throw new Error("Check the numbers in your list.");
      const values = parts.map(Number);
      return ages
        ? { people: values.length, averageAge: m.averageAge(values.map(age => ({ age }))) }
        : m.compute(values);
    });
  } else if (key === "todos") {
    const list = new m.TodoList();
    const text = field("New task", "Write a unit test");
    const draw = () => {
      const stack = el("div", undefined, "stack");
      for (const { id, text, done } of list.list()) {
        const b = button(
          (done ? "✓ " : "○ ") + text,
          () => {
            list.complete(id);
            draw();
          },
          stack,
          false
        );
        b.disabled = done;
      }
      display(stack, el("small", "Select a task to mark it complete."));
    };
    button("Add task", () => {
      list.add(text.value);
      text.value = "";
      draw();
    });
    list.add("Review changes");
    list.add("Water the cactus");
    draw();
  } else if (["colors", "chalk", "combine", "read", "files", "copy"].includes(key)) {
    const withFile = !["colors", "chalk"].includes(key);
    const label = key === "combine" ? field("Name", "Developer") : null;
    let input;
    if (withFile) {
      lead(
        "Read, write or copy UTF-8 text in an isolated file system in this tab. Your device files are never changed."
      );
      const files = Object.fromEntries(await read("lessons.json"));
      const path =
        key === "files" ? "Hello World.txt" : key === "copy" ? "source.txt" : "files/file-data.txt";
      const original = files[ctx.folder.replace(/\/task-3$/, "") + "/" + path];
      input = field(path, original || "Hello, world!", "textarea");
    } else input = field("Add a line", "Try another colour");
    const colour = withFile
      ? null
      : field("Text colour", "Green", ["Green", "Yellow", "Blue", "Cyan", "Red"]);
    const palette = {
      31: "#ff938f",
      32: "#99ffbd",
      33: "#ffe383",
      34: "#8cbfff",
      35: "#f1a1ff",
      36: "#94f5fc",
      37: "white",
    };
    function terminal(lines) {
      const out = el("pre");
      let text = "",
        bg = "",
        bold = false;
      const sequence = new RegExp("(" + String.fromCharCode(27) + "\\[[0-9;]+m)");
      for (const s of lines.join("\n").split(sequence)) {
        if (s.startsWith("\x1b[")) {
          const code = Number(s.slice(2, -1));
          if (code === 1) bold = true;
          else if (code === 22) bold = false;
          else if (code === 44) bg = "#3456ae";
          else if (code === 49) bg = "";
          else if (code === 0) {
            text = bg = "";
            bold = false;
          } else text = palette[code] || "";
        } else {
          const piece = el("span", s);
          piece.style.color = text;
          piece.style.background = bg;
          piece.style.fontWeight = bold ? "700" : "400";
          out.append(piece);
        }
      }
      return out;
    }
    button(
      key === "files"
        ? "Read and write"
        : key === "copy"
          ? "Copy and list files"
          : key === "read"
            ? "Read file"
            : "Run module",
      async () => {
        const v = input.value;
        if (key === "files") {
          await m.api.writeFile("Hello World.txt", v);
          const hello = await m.api.readFile("Hello World.txt");
          await m.api.writeFile("output/Bye World.txt", hello.replace(/Hello/i, "Bye"));
          display({
            "Hello World.txt": hello,
            "output/Bye World.txt": await m.api.readFile("output/Bye World.txt"),
          });
          return;
        }
        if (key === "copy") {
          await m.writeFile("source.txt", v);
          await m.writeFile("destination.txt", await m.readFile("source.txt"));
          display({ directory: await m.readdir(), copied: await m.readFile("destination.txt") });
          return;
        }
        const lines = [];
        const log = console.log;
        try {
          console.log = (...parts) => lines.push(parts.join(" "));
          if (label) lines.push(m.greet(label.value));
          if (key === "chalk") {
            if (!tools.dataset.sample) {
              await m.sample();
              tools.dataset.sample = JSON.stringify(lines);
            } else lines.push(...JSON.parse(tools.dataset.sample));
          }
          if (key === "combine" || key === "colors") m.color();
          if (withFile) {
            await m.writeFile("/lab/files/file-data.txt", v);
            await m.read();
          }
          if (colour)
            lines.push(
              "\x1b[" +
                { Green: 32, Yellow: 33, Blue: 34, Cyan: 36, Red: 31 }[colour.value] +
                "m" +
                v +
                "\x1b[0m"
            );
        } finally {
          console.log = log;
        }
        display(terminal(lines));
      }
    );
  } else if (key === "emoji") {
    lead("Pick the correct name. Three right answers in a row unlock a bonus point.");
    const board = m.createScoreboard(),
      user = field("Player", "Player 1"),
      stage = el("div", undefined, "stack");
    tools.append(stage);
    const next = () => {
      const round = m.createRound();
      stage.replaceChildren(el("div", round.emoji, "glyph"));
      for (const option of round.options)
        button(
          option,
          () => {
            const won = option === round.answer;
            board.record(user.value.trim() || "Player", won);
            display(
              won ? "Correct!" : "Answer · " + round.answer,
              table(
                ["Player", "Score", "Rounds", "Streak"],
                board.top().map(p => [p.name, p.score, p.rounds, p.streak])
              )
            );
            next();
          },
          stage,
          false
        );
    };
    next();
    display("The scoreboard will appear here.");
    status("Ready");
  } else if (key === "quiz") {
    lead("Five questions from the original quiz, with instant feedback.");
    let i = 0,
      score = 0;
    const quiz = m.triviaQuestions,
      prompt = el("h3", quiz[i].question);
    tools.append(prompt);
    const value = field("Your answer", "Paris");
    const submit = button("Check answer", () => {
      const q = quiz[i++];
      const ok = q.answer.toLowerCase() === value.value.trim().toLowerCase();
      score += Number(ok);
      display(ok ? "Correct!" : "The answer was " + q.answer, "Score · " + score + " / " + i);
      value.value = "";
      if (i === quiz.length) {
        prompt.textContent = "Quiz complete";
        value.disabled = true;
        submit.hidden = true;
      } else {
        prompt.textContent = quiz[i].question;
        value.focus();
      }
    });
    value.onkeydown = e => {
      if (e.key === "Enter" && i < quiz.length) submit.click();
    };
  } else if (key === "territory") {
    lead(
      "Pass the same device between two players. Claim more tiles than your opponent before the last turn."
    );
    const game = new m.Game(),
      board = el("div", undefined, "board"),
      actions = row();
    tools.prepend(board);
    const controls = ["up", "down", "left", "right"].map((dir, i) =>
      button(
        ["↑ Up", "↓ Down", "← Left", "→ Right"][i],
        () => {
          game.move(game.current, dir);
          draw();
        },
        actions,
        false
      )
    );
    const draw = () => {
      const { positions, owner, scores, current, turnsLeft, over, winner } = game.state();
      board.replaceChildren(
        ...owner.map((v, i) => {
          const p = positions.findIndex(pos => pos.x + 6 * pos.y === i);
          return el(
            "span",
            p === -1 ? (v === null ? "" : "·") : String(p + 1),
            v === null ? "" : "p" + v
          );
        })
      );
      controls.forEach(
        (b, i) => (b.disabled = over || !game.canMove(current, ["up", "down", "left", "right"][i]))
      );
      display(
        over
          ? winner === "draw"
            ? "Draw"
            : "Player " + (winner + 1) + " wins"
          : "Player " + (current + 1) + " to move",
        table(["Mint · 1", "Peach · 2", "Turns left"], [[...scores, turnsLeft]])
      );
    };
    draw();
  } else throw new Error("No module is registered for this exercise.");
}
