# Week 6 · Local Node exercises

From the repository root, use Node.js 24 or later.

```sh
npm ci --prefix tools/live-labs/node-extra --ignore-scripts --no-audit --no-fund
npm test --prefix tools/live-labs/node-extra
```

The host imports `demos` from `index.mjs`. Each entry accepts one string through its asynchronous `run(value)` method. The module locates the course three directories up or uses a trusted `COURSE_ROOT` set before importing.

| Key      | Try                               | What runs                                                                 |
| -------- | --------------------------------- | ------------------------------------------------------------------------- |
| text     | Blue Quartet 42                   | The original digit, name, date and title helpers from practice.js         |
| console  | greet Blue Trio                   | The original Commander parser and greeting handler                        |
| console  | read sample                       | The lesson's UTF-8 reader on its fixed sample.txt                         |
| console  | fetch 1 or fetch 2                | Axios and the original post response validator                            |
| console  | weather Haifa or weather Tel Aviv | The geocoding and forecast code with two local HTTP responses             |
| calendar | 2000-04-12 @ 2026-04-01T14:59:59Z | The Israeli public holiday calculation one second before a holiday starts |

Use invented inputs. The optional UTC reference makes the calendar repeatable. Omit it to use the current instant. The library supplies a practice calendar, not an official holiday notice.

Each run starts a worker with its own environment and module loader. The source list in `sources.json` contains SHA-256 digests of the nine original files at revision `0d3bbdb`, normalized to LF. Review changed files before updating that list.

The HTTP examples use a short-lived loopback-only fixture server. Only the lesson's specified request paths are supported. The titles, posts and weather reports are synthetic and labeled as such. No public services are contacted, no account is required and the CLI accepts no user-supplied paths.
