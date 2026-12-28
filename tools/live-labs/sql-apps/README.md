# Five local database labs

Run the original Week 7 and Week 14 coursework with a new database for every submission. No database service, account, API key or environment file is required.

Use Node.js 24 or newer. From the repository root, install the locked dependencies and run the integration tests.

```sh
npm ci --prefix tools/live-labs/sql-apps --ignore-scripts --no-audit --no-fund
npm test --prefix tools/live-labs/sql-apps
```

The host imports the named export `demos` from `index.mjs`. Each entry provides `title`, `summary`, `input`, `sample` and an asynchronous `run(value)` function. Calls accept a single string and return a small JSON-serializable report.

```js
import { demos } from "./tools/live-labs/sql-apps/index.mjs";

console.log(await demos.knex.run("2"));
```

| Lab          | Example input            | What to check                                                                                                                                                             |
| ------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Posts        | Postcards from the coast | Read the new row, edit its content, delete it and check for HTTP 404. The companion books route reads two seeded books.                                                   |
| Knex         | 2                        | The shop starts with seven lamps. Two sold leaves five. A second order exceeding stock fails. A separate failure after reservation verifies rollback.                     |
| Authors      | The Glass Archive        | The original migrations and seed create the library. A fictional author has zero books before the insert and one after it. A missing author triggers a foreign key error. |
| Registration | study_demo               | The original controller registers a fictional account. A second registration returns 409. Login succeeds and the join finds one linked row.                               |
| Sales        | Orchid Workshop          | The dashboard records three meetings. An independent SQL query matches the API total. The deletion safeguard returns 409 and access ends after logout.                    |

## Boundaries

- Each call runs in a fresh worker. A queue limits this module to one live database at a time. The host should bound incoming requests. Initial PostgreSQL startup can take several seconds.
- The worker confirms the exercise key in `assets/course/lab/manifest.json` and imports the fixed course modules directly. The default tree is three levels above this directory. To test a separate checkout, set `COURSE_ROOT` to its trusted repository root before starting Node.
- A worker-local import hook connects the original database imports to an isolated Knex instance. The Express 4 and Express 5 applications use their corresponding framework versions. A small compatibility export supplies the rate limiter under the course's original import name.
- The PostgreSQL labs use the [PGlite API](https://pglite.dev/docs/api) and [Knex](https://knexjs.org/guide/). The adapter bridges single statements to an in-memory engine and preserves bound parameters and transaction commands. It depends on the PostgreSQL dialect in the locked Knex version. Keep the tests with any dependency upgrade.
- The sales exercise keeps its own SQLite engine in memory. The other three HTTP exercises and the dashboard use short-lived loopback listeners, private request headers and fixed internal routes. No public HTTP server starts here. The store calls the original query helpers directly.
- Use invented titles, companies and handles. The host never needs a password. Secrets for the practice sessions are generated inside the worker and excluded from reports. Returned statements omit bindings. No exercise server entry point or production configuration is loaded.
- Tests cover all five controls, invalid input, HTTP outcomes, constraints, rollback, quoted text, Unicode and simultaneous submissions with isolated state. They do not test a remote PostgreSQL service or production deployment.
