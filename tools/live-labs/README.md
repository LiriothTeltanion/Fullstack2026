# 49 practice labs

[Browse the labs](https://kevincusnir.netlify.app/live-labs.html) · [Go back to the full showcase](https://kevincusnir.netlify.app/code.html?demos=1)

Search for **chat**, open the exercise and compare two ways of delivering the same message. The browser practice uses two tabs. The local runner sends it through the exercise's server, checks both Socket.IO clients and reports who is still connected after a disconnect.

## Start a local session

Use Node.js 24 or later, npm and Python 3. Run the following from the repository root.

```sh
npm ci --ignore-scripts
npm run labs:setup
npm run labs:check
npm run labs:live
```

Open the printed loopback URL. Choose a card, edit its sample and press **Run original**. Use Ctrl+C in the terminal to stop the server. Setup prepares the source index and the browser database and installs each lab group's locked dependencies. It needs network access. Use fictional data. No AWS account, production database or personal API credentials are needed.

![Local course directory with search and practice area filters](../../assets/readme/live-directory.jpg)

## What runs where

| Path | What to try |
| --- | --- |
| 16 browser SQL labs | Inspect the starting schema, edit a query, run it in a fresh PostgreSQL engine with PGlite and read the result tables. Several labs include multiple variants. |
| 14 Node exercises | Try [modules and files](node-lessons/) or [text, commands and dates](node-extra/). The runner prepares temporary inputs and executes the lesson. |
| 10 HTTP exercises | Send a request to the original Express handlers. Inspect the actual response and, when supported, read the record back. |
| 5 [database projects](sql-apps/) | Exercise database-backed handlers against disposable data. Posts, Knex and authors also have browser SQL labs. |
| 5 [service exercises](services/) | Exchange messages, test a session, query a feed, synchronize a board and store an object locally. Third-party services are represented by local test fixtures. |
| 2 browser workshops | Save and review a Hebrew card with separate practice learners, then rehearse and export an eight-slide presentation. |

These are 49 distinct exercise pages. Three pages offer both SQL and local Node execution. The public site retains the browser activities and instructions for starting the 34 Node exercises locally.

## How to inspect a result

<p>
<img width="31%" src="../../assets/readme/live-chat.jpg" alt="Socket.IO result showing two deliveries and one remaining client">
<img width="31%" src="../../assets/readme/live-scope.jpg" alt="Hebrew card saved to the practice database with tomorrow's due date">
<img width="31%" src="../../assets/readme/live-talk.jpg" alt="Second rehearsal slide with a speaking target and navigation">
</p>

1. In the study workshop, save a word as Alex, reveal its meaning and mark it good. Switch to Dana and check the empty deck. Switch back and advance the practice day to review the card again.
2. In the presentation workshop, edit the notes, navigate with the arrow keys and finish. Compare elapsed times with the slide targets. The exported HTML opens offline.
3. In a local project, compare the response for the sample input with a second input of your own. The server accepts a predefined exercise ID and a text value, never a program or a destination URL.

## Testing and scope

`npm run labs:check` exercises all 34 local samples over HTTP, invalid input, origin checks, an unknown exercise and a middleware rejection. To run an individual group's regression suite, use `npm test --prefix tools/live-labs/node-extra` or replace the final folder name with `node-lessons`, `sql-apps` or `services`.

The local companion serves known lab pages and assets on a random loopback port. Run one sample at a time. Browser edits stay in the practice session. Temporary data is discarded after a runner finishes. The original exercise folders remain the source of the programs. The course submission portal and real cloud services are independent of this practice setup.
