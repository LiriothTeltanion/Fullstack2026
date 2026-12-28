import express from "express4";
import assert from "node:assert/strict";
import { listen, request } from "./loopback.mjs";

const stories = [
  ["Ocean currents", "Water"],
  ["Life in the deep ocean", "Nature"],
  ["Rain over a lake", "Water"],
];
const fixture =
  '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>' +
  "<title>Field notes</title><description>A local feed</description>" +
  stories
    .map(
      ([title, category]) =>
        "<item><title>" + title + "</title><category>" + category + "</category></item>"
    )
    .join("") +
  "</channel></rss>";

export async function rss({ lesson, value, step }) {
  step("starting a three-story RSS feed");
  let downloads = 0;
  process.env.FEED_URL = await listen((_req, res) => {
    downloads++;
    res.writeHead(200, { "Content-Type": "application/rss+xml; charset=utf-8" }).end(fixture);
  });
  const router = (await lesson("routes/feed.js")).default;
  const app = express();
  app.use(express.urlencoded({ extended: false }));
  // Return the exact view model from the exercise controller as JSON.
  app.response.render = function (_template, model) {
    this.json(model);
  };
  app.use("/", router);
  app.use((_error, _req, res, _next) => res.sendStatus(502));
  const origin = await listen(app);
  step("fetching and parsing the local RSS feed");
  const all = await (await request(origin, 200)).json();
  step("checking the title filter and feed cache");
  const found = await (
    await request(origin + "/search/title", 200, {
      method: "POST",
      body: new URLSearchParams({ title: value }),
    })
  ).json();
  assert.equal(downloads, 1);
  assert.equal(all.posts.length, stories.length);
  const matches = found.posts.map(item => item.title);
  assert.deepEqual(
    matches,
    all.posts
      .filter(item => item.title.toLowerCase().includes(value.toLowerCase()))
      .map(item => item.title)
  );
  return {
    query: found.query,
    available: all.posts.map(item => item.title),
    matches,
    categories: found.categories,
    feedDownloads: downloads,
    explanation:
      "The list and the title search reused one feed download. The controller ignores letter case.",
  };
}
