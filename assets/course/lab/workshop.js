// Browser versions of activities whose deployed originals need a private
// service, a shared socket, or a live presentation. Each names that boundary.
import { deckLab, presentLab } from "./capstone.js";
export async function start(ctx, key) {
  const { field, tools, el, button, table, row, display, lead, status, read, folder } = ctx;
  if (key === "register") {
    lead(
      "Try registration and login with bcrypt and the exercise’s two PostgreSQL tables. Only use invented data. The database lasts until you leave."
    );
    const [{ PGlite }, { hash }, sources] = await Promise.all([
      import("./runtime/pg/index.js"),
      import("./runtime/register.js"),
      read("lessons.json"),
    ]);
    const db = new PGlite();
    await db.exec(Object.fromEntries(sources)[folder + "/db/schema.sql"]);
    const name = field("Practice username", "student");
    const email = field("Fictional email", "student@example.test", "email");
    const pass = field("Practice passphrase", "practice-only", "password");
    const actions = row();
    button(
      "Register",
      async () => {
        if (!name.value.trim() || !email.checkValidity() || !email.value || pass.value.length < 8)
          throw new Error("Enter a username, example email and at least eight characters.");
        const digest = await hash.hash(pass.value, 10);
        await db.transaction(async tx => {
          await tx.query("INSERT INTO users(username,email) VALUES ($1,$2)", [
            name.value,
            email.value,
          ]);
          await tx.query("INSERT INTO hashpwd(username,password) VALUES ($1,$2)", [
            name.value,
            digest,
          ]);
        });
        display(
          "Both rows committed.",
          (
            await db.query(
              "SELECT users.id, users.username,users.email, length(hashpwd.password) AS hash_length FROM users JOIN hashpwd USING(username)"
            )
          ).rows
        );
      },
      actions
    );
    button(
      "Log in",
      async () => {
        const result = await db.query("SELECT password FROM hashpwd WHERE username=$1", [
          name.value,
        ]);
        const ok = result.rows.length && (await hash.compare(pass.value, result.rows[0].password));
        display(ok ? "Signed in as " + name.value : "Credentials did not match.");
      },
      actions,
      false
    );
    display("Register, then try signing in with a different passphrase.");
    status("Ready");
  } else if (key === "rss") {
    lead("Parse and search an editable RSS sample. The server version fetches a live feed.");
    const xml = field(
      "Feed XML",
      '<rss version="2.0"><channel>\n<item><title>How a piano makes sound</title><category>Music</category></item>\n<item><title>The Negev at night</title><category>Nature</category></item>\n<item><title>Guitar harmonics</title><category>Music</category></item>\n</channel></rss>',
      "textarea"
    );
    const term = field("Search by title or category", "music");
    const search = () => {
      const doc = new DOMParser().parseFromString(xml.value, "application/xml");
      if (doc.querySelector("parsererror")) throw new Error("This feed is not valid XML.");
      const results = [...doc.querySelectorAll("item")]
        .map(n => [
          n.querySelector("title")?.textContent || "Untitled",
          [...n.querySelectorAll("category")].map(c => c.textContent).join(", "),
        ])
        .filter(pair => pair.join(" ").toLowerCase().includes(term.value.toLowerCase()));
      display(results.length ? table(["Title", "Category"], results) : "No matching items.");
    };
    button("Search feed", search);
    search();
  } else if (key === "storage") {
    lead(
      "Practise the S3 workflow in this tab with real files and five-minute object links. Nothing goes to AWS. Reset revokes all links."
    );
    const name = field("Sample object name", "rehearsal.txt"),
      contents = field("Sample content", "Take one", "textarea");
    const upload = field("Or select a local file", "", "file"),
      objects = new Map();
    const drop = k => {
      const entry = objects.get(k);
      if (entry?.url) URL.revokeObjectURL(entry.url);
      objects.delete(k);
    };
    const draw = () => {
      const stack = el("div", undefined, "stack");
      for (const [k, v] of objects) {
        stack.append(el("p", k + " · " + v.blob.size + " bytes"));
        const actions = row(stack);
        button(
          "Create link",
          () => {
            if (v.url) URL.revokeObjectURL(v.url);
            const url = URL.createObjectURL(v.blob);
            v.url = url;
            setTimeout(() => {
              URL.revokeObjectURL(url);
              if (v.url === url) {
                v.url = "";
                draw();
              }
            }, 300000);
            draw();
          },
          actions
        );
        button(
          "Remove",
          () => {
            drop(k);
            draw();
          },
          actions,
          false
        );
        if (v.url) {
          const link = el("a", "Download · 5 min");
          link.href = v.url;
          link.download = k;
          stack.append(link);
        }
      }
      display(objects.size ? stack : "No objects yet.");
    };
    button("Store locally", () => {
      const file = upload.files[0],
        k = file?.name || name.value.trim();
      if (!k) throw new Error("Choose a file name.");
      drop(k);
      objects.set(k, {
        blob: new Blob([file || contents.value], { type: "application/octet-stream" }),
      });
      draw();
    });
    draw();
  } else if (key === "chat") {
    lead(
      "Open this exercise in another tab of the same browser to exchange messages in real time. This version uses BroadcastChannel instead of a remote chat server."
    );
    const who = field("Nickname", "Guest " + (1 + Math.floor(Math.random() * 99))),
      room = field("Room", "studio"),
      text = field("Message", "Is the piano ready?");
    const channel =
      typeof BroadcastChannel === "undefined"
        ? null
        : new BroadcastChannel("fullstack-practice-room");
    const stream = [];
    const paint = () => {
      const items = stream.filter(m => m.room === room.value);
      display(
        items.length
          ? table(
              ["Time", "Name", "Message"],
              items.map(m => [m.time, m.who, m.text])
            )
          : "The room is empty."
      );
    };
    if (channel)
      channel.onmessage = ({ data }) => {
        if (data?.room && data?.text) {
          stream.push(data);
          paint();
        }
      };
    else tools.append(el("small", "This device supports a single-tab room only."));
    room.oninput = paint;
    const send = button("Send message", () => {
      if (!room.value.trim() || !text.value.trim() || !who.value.trim())
        throw new Error("Fill in all three fields.");
      const message = {
        time: new Date().toLocaleTimeString(),
        room: room.value,
        text: text.value,
        who: who.value,
      };
      stream.push(message);
      channel?.postMessage(message);
      text.value = "";
      paint();
    });
    text.onkeydown = e => {
      if (e.key === "Enter") send.click();
    };
    paint();
  } else if (key === "scope") {
    lead(
      "Test the proposed review flow for Ivrit Sheli. Create a card, reveal it and rate your recall. This local prototype keeps its own deck."
    );
    const word = field("Hebrew", "תודה"),
      meaning = field("Translation", "Gracias");
    word.dir = "rtl";
    word.lang = "he";
    const cards = [
      { word: "שלום", answer: "Hola", due: 0 },
      { word: "ספר", answer: "Libro", due: 0 },
    ];
    let clock = Date.now();
    const draw = () => {
      const due = cards.filter(c => c.due <= clock),
        card = due[0];
      const stack = el("div", undefined, "stack");
      if (card) {
        const face = el("div", card.word, "glyph");
        face.lang = "he";
        face.dir = "rtl";
        stack.append(face);
        const reveal = button(
          "Reveal translation",
          () => {
            reveal.remove();
            stack.append(el("h3", card.answer));
            const actions = row(stack);
            for (const [label, days] of [
              ["Again · 1 min", 1 / 1440],
              ["Good · 1 day", 1],
              ["Easy · 4 days", 4],
            ]) {
              button(
                label,
                () => {
                  card.due = clock + days * 86400000;
                  draw();
                },
                actions,
                false
              );
            }
          },
          stack
        );
      } else stack.append(el("p", "You have reviewed all due cards."));
      display(
        stack,
        el("small", due.length + " due · " + cards.length + " saved"),
        table(
          ["Word", "Next review"],
          cards.map(c => [c.word, c.due > clock ? new Date(c.due).toLocaleString() : "Now"])
        )
      );
    };
    button("Save card", () => {
      if (!word.value.trim() || !meaning.value.trim())
        throw new Error("Enter both sides of the card.");
      if (cards.some(c => c.word === word.value.trim()))
        throw new Error("This word is already saved.");
      cards.unshift({ word: word.value.trim(), answer: meaning.value.trim(), due: 0 });
      draw();
    });
    button(
      "Advance practice by one day",
      () => {
        clock += 86400000;
        draw();
      },
      tools,
      false
    );
    const live = el("a", "Visit Ivrit Sheli ↗");
    live.href = "https://ivrit-sheli.onrender.com/";
    tools.append(live);
    draw();
    deckLab(ctx,word,meaning);
  } else if (key === "talk") {
    lead(
      "Use the eight-slide outline to rehearse a five-minute presentation. Edit the cues and track the current slide."
    );
    const cues = [
      "What makes a new word stick?",
      "A learner needs a way to revisit forgotten words.",
      "Ivrit Sheli · save a word in Hebrew and review it in context.",
      "Open a card. Add a word. Reveal the translation. Schedule its next review.",
      "Walk through the interface, API and database.",
      "Explain one challenge, the trade-off and its test.",
      "What I learned and what I would build next.",
      "Thank you. Questions?",
    ];
    const lengths = [15, 15, 20, 150, 30, 30, 30, 10];
    const titles = [
      "Hook",
      "Problem",
      "Solution",
      "Live demo",
      "Architecture",
      "Trade-off",
      "Learning",
      "Closing",
    ];
    const slide = field("Slide", titles[0], titles),
      cue = field("Speaker notes", cues[0], "textarea");
    let elapsed = 0,
      startAt = null;
    const actions = row(),
      reset = button(
        "Reset clock",
        () => {
          elapsed = 0;
          startAt = null;
          start.textContent = "Start";
          pick(0);
        },
        actions,
        false
      );
    const start = button(
      "Start",
      () => {
        if (startAt === null) {
          startAt = Date.now();
          start.textContent = "Pause";
        } else {
          elapsed += (Date.now() - startAt) / 1000;
          startAt = null;
          start.textContent = "Start";
        }
        paint();
      },
      actions
    );
    actions.insertBefore(start, reset);
    const pick = i => {
      slide.selectedIndex = i;
      cue.value = cues[i];
      paint();
    };
    const paint = () => {
      const time = elapsed + (startAt === null ? 0 : (Date.now() - startAt) / 1000),
        left = Math.max(0, 300 - Math.floor(time));
      const p = el("progress");
      p.max = 300;
      p.value = time;
      p.setAttribute("aria-label", "Rehearsal progress");
      const i = slide.selectedIndex;
      display(
        el("div", Math.floor(left / 60) + ":" + String(left % 60).padStart(2, "0"), "glyph"),
        p,
        el("h3", i + 1 + " / 8 · " + titles[i] + " · " + lengths[i] + " s"),
        el("p", cues[i])
      );
      if (time >= 300) {
        startAt = null;
        elapsed = 300;
        start.textContent = "Time is up";
        start.disabled = true;
      } else start.disabled = false;
    };
    cue.oninput = () => {
      cues[slide.selectedIndex] = cue.value;
      paint();
    };
    slide.onchange = () => pick(slide.selectedIndex);
    presentLab(ctx,titles,cues,lengths,slide,pick);
    button("Next slide", () => pick((slide.selectedIndex + 1) % 8), tools, false);
    setInterval(() => {
      if (startAt !== null) paint();
    }, 500);
    paint();
  }
}
