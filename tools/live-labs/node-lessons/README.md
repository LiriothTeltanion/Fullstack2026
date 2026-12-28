# Week 6 · Node lessons

These eleven labs run course code under Node on the host computer. They do not start a web server. The caller chooses a fixed key and passes one string to `demos[key].run(value)`. Each result is a JSON-serializable object. Render strings as text, including file contents and printable ANSI sequences.

## Run the checks

From the repository root, use Node 22.13+ or Node 24+ and npm.

```sh
npm ci --prefix tools/live-labs/node-lessons --ignore-scripts --no-audit --no-fund
npm test --prefix tools/live-labs/node-lessons
```

When developing outside this repository, set `COURSE_ROOT` to a trusted checkout before importing the module. The normal location resolves the course root relative to this package.

```js
import { demos } from "./tools/live-labs/node-lessons/index.mjs";

const lesson = demos.math;
const answer = await lesson.run(lesson.sample);
// { unique: [2, 3, 6], sum: 11, product: 36 }
```

## What the examples exercise

| Key | Course entry point or module | Check |
| --- | --- | --- |
| greet | greeting.js | A blank name uses the module's fallback. |
| shop | shop.js and products.js | Case and surrounding spaces do not affect an exact product match. |
| colors | task-2/app.js and colorful-message.js | Run the original Task 2 output and add a Chalk caption. |
| ages | app.js and data.js | Execute the same reducer twice, first on the fixture and then with new ages in the in-memory module. |
| read | task-3/app.js and read-file.js | Read a fixed UTF-8 fixture populated from the message. |
| files | fileManager.js | Read the original greeting and round-trip a new message through the nested output directory. |
| todos | todo.js | Use the original class to add, complete and list tasks. A leading plus selects a completed task. |
| math | math.js and Lodash | Deduplicate, sort and call the original arithmetic helpers. Reject unsafe integer results. |
| chalk | npm beginner app.js | Compare the original output with three styles applied to the sample text. |
| copy | copy-file.js and read-directory.js | Verify file contents, hashes and directory entries. |
| combine | challenge.js | Run the greeting, coloured message and file reader in order. |

The tests also check all sample responses, source integrity, concurrent runs, invalid input and UTF-8 byte limits. Input errors return an `error` field. A missing or modified course file stops execution with a generic error.

## Execution boundary

The source list is pinned to revision `0d3bbdb4f47bee702a81dc504be13f39e420d99e`. Review changes to the exercises before updating the corresponding SHA-256 values in `sources.json`. Only CRLF line endings are normalized to LF. The runner copies the listed files into a fresh temporary directory, invokes Node with fixed entry points and removes the directory after each run. User text is limited to 4,096 UTF-8 bytes and travels through standard input or a fixed fixture. It never selects an executable or file path.

This runner uses trusted course modules and installed dependencies. A child process isolates module caches and console output. It does not provide an operating-system sandbox for arbitrary code. Keep the host local, limit concurrent requests and never accept scripts or module locations from users.
