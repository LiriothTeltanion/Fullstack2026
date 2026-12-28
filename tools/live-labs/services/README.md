# Five local service labs

Run the original Week 7, 10 and 14 service code with two real Socket.IO clients, a local feed, an in-memory SQLite database and a temporary object store.

Use Node.js 24 or newer. From this directory, run the following commands.

```sh
npm ci --ignore-scripts
npm test
node --input-type=module -e "import {demos} from './index.mjs'; console.log(await demos.territory.run('left, right, left'))"
```

The package exports `demos`. Each entry has a title, summary, input label, sample and asynchronous `run(value)` method. Pass a string and render the result as text or JSON. Invalid input rejects the promise before a worker starts.

| Demo | Sample input | What to inspect |
| --- | --- | --- |
| `territory` | `left, right, left` | A blocked move leaves A in control. Two clients compare the game server's next board. |
| `chat` | `Any news?` | The reader sees a typing event. Both clients receive identical messages. The writer leaves the room. |
| `rss` | `ocean` | Two titles match. The RSS service downloads the three-story feed once for the list and search routes. |
| `session` | `reader_42` | Local confirmation, sign-in, profile access, refresh and logout all use the original Express API. The previous session then receives HTTP 401. |
| `storage` | `My Photo (1).png` | Multer receives a generated PNG. The AWS SDK uploads and lists the bytes. The lab downloads the file through a presigned URL, compares it and removes the object. |

## Scope and isolation

The repository root defaults to three directories above this module. Set `COURSE_ROOT` only when running against a separate trusted course checkout. The runner locates each exercise in `assets/course/lab/manifest.json`. It checks the SHA-256 digest of each loaded course file against `sources.json` after normalizing CRLF to LF. Review changes to the lessons before updating these digests.

Each call runs in a fresh worker with an isolated environment and a 15-second deadline. Servers bind to ephemeral ports on `127.0.0.1`. Workers keep the original handlers, resolve dependencies from this package and load the appropriate Express major version. The Socket.IO exercises receive a loopback HTTP server in place of their default listener. Static pages are disabled. The feed router returns its view model as JSON. Session credentials are generated for one run and stay in the worker.

The small filesystem-backed S3 fixture handles a single object and the operations used by this lesson. It accepts the SDK's HTTP requests without validating cloud signatures or IAM policies. The returned URL stays inside the worker. Its origin and lifetime are checked before download. No cloud account, real uploads or external RSS site are required. The temporary directory is removed after each run.

The tests cover invalid inputs, blocked turns, simultaneous rooms, cache hits and empty searches, repeat registration in fresh databases, revoked sessions and byte-for-byte image retrieval. They use the prebuilt bcrypt binary shipped for supported platforms. These exercises are intended for a trusted local checkout.
