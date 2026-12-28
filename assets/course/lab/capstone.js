// The project brief and rehearsal are interactive deliverables in their own right.
// Both run in the hosted viewer as well as on a laptop without a cloud service.
export function deckLab(ctx, word, meaning) {
  const { tools, button, el, table, row, field } = ctx;
  const panel = el("section", undefined, "extension");
  panel.id = "review-demo";
  const heading = el("h2", "SCOPE   /   POSTGRESQL");
  const status = el(
    "p",
    "Create a card for one of two fictional learners. A review writes its rating and next due date in one transaction."
  );
  status.role = "status";
  const output = el("div", undefined, "cap-output");
  const name = field("Test learner", "Alex", ["Alex", "Dana"], panel);
  const owner = () => name.selectedIndex + 1;
  const controls = row(panel);
  panel.prepend(heading, status);
  panel.append(output);
  tools.closest("main").querySelector("#bench").before(panel);
  let db,
    dayOffset = 0,
    selected = 0,
    busy = false;
  async function init() {
    if (db) return;
    const { PGlite } = await import("./runtime/pg/index.js");
    const fresh = new PGlite();
    await fresh.exec(
      "CREATE TABLE decks (id int PRIMARY KEY, learner int NOT NULL UNIQUE);" +
        "CREATE TABLE cards (id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, deck int REFERENCES decks, word text NOT NULL, translation text NOT NULL, due timestamp NOT NULL);" +
        "CREATE TABLE reviews (id int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, card int REFERENCES cards, rating text, reviewed timestamp);" +
        "INSERT INTO decks VALUES (1,1),(2,2);"
    );
    db = fresh;
  }
  async function report() {
    const result = await db.query(
      "SELECT c.id,c.word,c.due <= CURRENT_DATE+$2::int AS ready, to_char(c.due,'YYYY-MM-DD') next_date, count(r.id) FILTER (WHERE r.reviewed >= CURRENT_DATE+$2::int-6) AS recent " +
        "FROM decks d JOIN cards c ON c.deck=d.id LEFT JOIN reviews r ON r.card=c.id WHERE d.learner=$1 GROUP BY c.id ORDER BY c.due,c.id",
      [owner(), dayOffset]
    );
    const cards = result.rows,
      card = cards.find(c => c.ready);
    output.replaceChildren();
    output.append(
      el(
        "p",
        name.value +
          " · " +
          cards.filter(c => c.ready).length +
          " due · " +
          cards.reduce((s, c) => s + Number(c.recent), 0) +
          " reviews in the last seven days"
      )
    );
    selected = card?.id || 0;
    if (card) {
      const face = el("p", card.word, "word-live");
      face.lang = "he";
      face.dir = "rtl";
      const rail = row(output);
      rail.append(face);
      const reveal = button(
        "Reveal saved card",
        () =>
          perform(async () => {
            // Re-check ownership on read and on the write, even for a stale selection.
            const a = await db.query(
              "SELECT c.translation FROM cards c JOIN decks d ON d.id=c.deck WHERE c.id=$1 AND d.learner=$2",
              [card.id, owner()]
            );
            if (!a.rows.length || selected !== card.id)
              throw Error("Switch back to the learner who owns this card.");
            reveal.remove();
            const text = el("strong", a.rows[0].translation);
            text.dir = "auto";
            rail.append(text);
            const ratings = row(output);
            for (const [label, days] of [
              ["Again today", 0],
              ["Good · tomorrow", 1],
              ["Easy · four days", 4],
            ]) {
              button(
                label,
                () =>
                  perform(async () => {
                    await db.transaction(async tx => {
                      const changed = await tx.query(
                        "UPDATE cards c SET due=CURRENT_DATE+$1::int FROM decks d WHERE c.id=$2 AND c.deck=d.id AND d.learner=$3 AND c.due<=CURRENT_DATE+$4::int RETURNING c.id",
                        [days + dayOffset, card.id, owner(), dayOffset]
                      );
                      if (!changed.rows.length) throw Error("The card is no longer available.");
                      await tx.query(
                        "INSERT INTO reviews(card,rating,reviewed) VALUES ($1,$2,CURRENT_DATE+$3::int)",
                        [card.id, label, dayOffset]
                      );
                    });
                    await report();
                    status.textContent = "Review committed · " + label;
                  }),
                ratings,
                days === 1
              );
            }
            status.textContent = "How well did you remember the translation?";
          }),
        rail
      );
    }
    if (cards.length)
      output.append(
        table(
          ["Word", "Due date", "Reviews · 7 d"],
          cards.map(c => [c.word, c.next_date, String(c.recent)])
        )
      );
    else
      output.append(el("small", "Empty deck. Enter a word below, then choose Save to PostgreSQL."));
  }
  async function perform(action) {
    if (busy) return;
    busy = true;
    panel.setAttribute("aria-busy", "true");
    name.disabled = true;
    status.textContent = "Working in PostgreSQL…";
    try {
      await init();
      await action();
    } catch (e) {
      status.textContent = e.message;
    } finally {
      busy = false;
      name.disabled = false;
      panel.removeAttribute("aria-busy");
    }
  }
  const save = button(
    "Save to PostgreSQL",
    () =>
      perform(async () => {
        const w = word.value.trim(),
          m = meaning.value.trim();
        if (!w || !m) throw Error("Enter both the word and its translation.");
        await db.query(
          "INSERT INTO cards(deck,word,translation,due) SELECT id,$2,$3,CURRENT_DATE+$4::int FROM decks WHERE learner=$1",
          [owner(), w, m, dayOffset]
        );
        await report();
        status.textContent =
          "Saved to " + name.value + "’s deck. This database lasts until you leave.";
      }),
    controls
  );
  save.id = "save-review";
  button(
    "Next practice day",
    () =>
      perform(async () => {
        dayOffset++;
        await report();
        status.textContent = "Practice calendar · day " + (dayOffset + 1);
      }),
    controls,
    false
  );
  name.onchange = () =>
    perform(async () => {
      await report();
      status.textContent = "Showing only " + name.value + "’s deck.";
    });
  // The same editable fields power both the original prototype and the database.
  const fields = el("div", undefined, "cap-fields");
  fields.append(word.closest("label"), meaning.closest("label"));
  name.closest("label").before(fields);
  const note = el("p", "Use the word and translation above for the separate quick rehearsal.");
  tools.prepend(note);
}

export function presentLab(ctx, titles, cues, lengths, slide, pick) {
  const { el, button, row, tools } = ctx;
  const panel = el("section", undefined, "extension");
  panel.id = "presentation-demo";
  const controls = row(panel),
    status = el(
      "p",
      "Edit a cue below, present all eight slides, then export a copy to use away from this page."
    );
  status.setAttribute("role", "status");
  panel.prepend(el("h2", "DEMO DAY   /   05:00"), status);
  tools.closest("main").querySelector("#bench").before(panel);
  const dialog = el("dialog", undefined, "showcase-stage");
  dialog.setAttribute("aria-label", "Presentation rehearsal");
  document.body.append(dialog);
  const tag = el("p"),
    title = el("h2"),
    note = el("p"),
    clock = el("output"),
    nav = el("div", undefined, "row");
  dialog.append(tag, title, note, clock, nav);
  let i = 0,
    timer,
    stamp,
    started;
  const laps = [];
  function time() {
    const duration = Math.floor((performance.now() - started) / 1000),
      left = Math.max(0, 300 - duration);
    clock.textContent =
      String(Math.floor(left / 60)) +
      ":" +
      String(left % 60).padStart(2, "0") +
      " remaining · " +
      lengths[i] +
      " s target for this slide";
  }
  function paint() {
    tag.textContent = String(i + 1).padStart(2, "0") + " / 08";
    title.textContent = titles[i];
    note.textContent = cues[i];
    note.dir = "auto";
    previous.disabled = i === 0;
    next.textContent = i === 7 ? "Finish" : "Next";
    time();
  }
  function record() {
    const now = performance.now();
    laps[i] = (laps[i] || 0) + now - stamp;
    stamp = now;
  }
  function step(dir) {
    if (i === 0 && dir < 0) return;
    if (i === 7 && dir > 0) {
      dialog.close();
      return;
    }
    record();
    i += dir;
    paint();
  }
  const previous = button("Back", () => step(-1), nav, false);
  button("End rehearsal", () => dialog.close(), nav, false);
  const next = button("Next", () => step(1), nav);
  dialog.onkeydown = e => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  dialog.onclose = () => {
    record();
    clearInterval(timer);
    pick(i);
    status.textContent =
      "Rehearsal · " +
      Math.round(laps.reduce((a, b) => a + b, 0) / 1000) +
      " s over " +
      laps.filter(t => t > 0).length +
      " slides.";
    const old = panel.querySelector(".scroll");
    if (old) old.remove();
    panel.append(
      ctx.table(
        ["Slide", "Target", "Elapsed"],
        titles.map((name, j) => [
          name,
          lengths[j] + " s",
          laps[j] == null ? "—" : Math.round(laps[j] / 1000) + " s",
        ])
      )
    );
  };
  button(
    "Present slides",
    () => {
      i = slide.selectedIndex;
      laps.length = 0;
      stamp = started = performance.now();
      paint();
      dialog.showModal();
      next.focus();
      timer = setInterval(time, 400);
    },
    controls
  );
  button(
    "Download slides",
    () => {
      // Create a standalone, script-free presentation. textContent also escapes edited cues.
      const doc = document.implementation.createHTMLDocument("Demo day");
      const meta = doc.createElement("meta");
      meta.name = "viewport";
      meta.content = "width=device-width,initial-scale=1";
      doc.head.append(meta);
      const style = doc.createElement("style");
      style.textContent =
        "body{font:clamp(20px,3vw,42px)/1.4 system-ui;margin:0;background:#0b1a2b;color:#ecfaf9}section{min-height:100vh;box-sizing:border-box;padding:9vw;display:grid;align-content:center;gap:1rem;break-before:page;overflow-wrap:anywhere}h1,p{margin:0}h1{color:#97f2df}p{white-space:pre-wrap}@media print{body{background:white}body,h1{color:#111}section{min-height:0}}";
      doc.head.append(style);
      titles.forEach((t, j) => {
        const s = el("section"),
          p = el("p", cues[j]);
        p.dir = "auto";
        s.append(el("small", j + 1 + " / 8 · " + lengths[j] + " s"), el("h1", t), p);
        doc.body.append(s);
      });
      const a = el("a");
      a.download = "demo-day.html";
      a.href = URL.createObjectURL(
        new Blob(["<!doctype html>" + doc.documentElement.outerHTML], {
          type: "text/html;charset=utf-8",
        })
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      status.textContent = "Eight slides prepared for offline use. Check your downloads.";
    },
    controls,
    false
  );
}
