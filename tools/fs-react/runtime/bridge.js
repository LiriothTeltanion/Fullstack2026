/** Data adapter for the client-only gallery. The deployed site never receives user submissions. */
(() => {
  const ex = Number(document.currentScript.dataset.id);
  const native = window.fetch.bind(window),
    scene = i => "../common/scene-" + (i % 6) + ".svg";
  const fakeId = () => Math.floor(Date.now() / 1000) + serial++;
  let serial = 30;
  const fleet =
    [2, 4, 6, 8].find(n => String(n) === new URL(location.href).searchParams.get("fleet")) || 4;
  if (ex === 87) {
    const chooser = document.getElementById("fleet");
    chooser.value = String(fleet);
    chooser.addEventListener("change", () => {
      const link = new URL(location.href);
      link.searchParams.set("fleet", chooser.value);
      location.assign(link.href);
    });
  }
  const stamp = () => new Date().toISOString(),
    json = (o, status = 200) =>
      new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json" } });
  const invalid = (error, status = 400) => json({ error }, status);
  const list = (n, fn) => Array.from({ length: n }, (_, i) => fn(i + 1));
  const topics = [
    "Rendering a list",
    "State and props",
    "Keyboard navigation",
    "Flexbox in practice",
    "Testing a reducer",
    "Local data",
  ];
  const users = [
    "Ada Brooks",
    "Emil Park",
    "Mira Cole",
    "Noa Reed",
    "Sam Grey",
    "Lucía Cruz",
    "Oz Day",
    "Jo Lin",
    "Alex Ray",
    "Bea Shin",
  ].map((name, i) => ({
    id: i + 1,
    name,
    username: name.split(" ")[0],
    email: "student" + (i + 1) + "@example.test",
    phone: "Example " + (i + 1),
    address: { city: ["Haifa", "Porto", "Paris"][i % 3], street: "Example road", zipcode: "00000" },
    company: { name: "Studio " + (i + 1) },
    website: "example.test",
  }));
  const posts = list(45, i => ({
    userId: ((i - 1) % 10) + 1,
    id: i,
    title: topics[i % 6] + " · " + i,
    body: "Exercise " + i + ". Change the selection to see how the list is rendered.",
  }));
  const todos = list(8, i => ({ id: i, title: topics[i % 6], userId: 1, completed: i % 3 === 0 }));
  const stories = [],
    orders = {},
    comments = {},
    items = [],
    messages = [],
    desk = new Map();
  let user = null;
  function demoUser(b) {
    const email = String(b.email || "reader@example.test").slice(0, 90);
    return {
      id: 1,
      name: String(b.name || "Demo reader").slice(0, 40),
      email,
      username: String(b.username || email.split("@")[0]).slice(0, 32),
      bio: String(b.bio || ""),
      role: "user",
      created_at: stamp(),
      joinedAt: stamp(),
      joined: stamp().slice(0, 10),
    };
  }
  function filter(rows, q) {
    let res = rows;
    for (const key of ["id", "userId", "name", "username", "title", "email"])
      if (q.get(key))
        res = res.filter(v => String(v[key]).toLowerCase().includes(q.get(key).toLowerCase()));
    if (q.get("q"))
      res = res.filter(x => JSON.stringify(x).toLowerCase().includes(q.get("q").toLowerCase()));
    const limit = Number(q.get("_limit") || res.length),
      start = Number(q.get("_start") || (Number(q.get("_page") || 1) - 1) * limit);
    return res.slice(start, start + limit);
  }
  const find = (xs, id) => xs.find(x => x.id === Number(id));
  const remove = (xs, id) => {
    const i = xs.findIndex(x => x.id === Number(id));
    if (i >= 0) xs.splice(i, 1);
    return new Response(null, { status: 204 });
  };
  window.fetch = async (input, options = {}) => {
    const req = new Request(input, options),
      u = new URL(req.url),
      q = u.searchParams,
      path = u.pathname,
      h = u.hostname,
      verb = req.method;
    const body =
      verb === "GET" || verb === "HEAD"
        ? {}
        : await req
            .clone()
            .json()
            .catch(() => ({}));
    if (req.signal?.aborted) throw new DOMException("Cancelled", "AbortError");
    if (u.origin === location.origin && /\/(?:recipes|images)\.json$/.test(path))
      return native(req);
    const p = path.replace(/^\/api(?=\/)/, ""),
      segments = p.split("/").filter(Boolean),
      id = Number(segments[1]);
    if (h === "jsonplaceholder.typicode.com") {
      const table = { posts, users, todos }[segments[0]] || [];
      if (segments[0] === "users" && segments[2] === "posts")
        return json(posts.filter(x => x.userId === id));
      if (verb === "POST") {
        const x = { ...body, id: fakeId() };
        table.push(x);
        return json(x, 201);
      }
      if (verb === "PATCH" || verb === "PUT")
        return json(Object.assign(find(table, id) || {}, body));
      if (verb === "DELETE") return remove(table, id);
      return json(id ? find(table, id) : filter(table, q));
    }
    if (h === "dummyjson.com")
      return json({
        recipes: list(12, i => ({
          id: i,
          name: ["Garden salad", "Lemon rice", "Fresh pasta", "Berry oats"][i % 4] + " " + i,
          cuisine: ["Greek", "Spanish", "Italian"][i % 3],
          difficulty: "Easy",
          image: scene(i),
          rating: 4.5,
          ingredients: ["Herbs", "Olive oil"],
        })),
      });
    if (h === "picsum.photos")
      return json(
        list(2, i => ({
          id: String(i),
          download_url: scene(i),
          author: "Local landscape " + i,
          url: scene(i),
        }))
      );
    if (ex === 33) return json({ success: true, message: "Local preview only" });
    if (p === "/hello") return json({ message: "Hello From Express" });
    if (p === "/world")
      return body.post?.trim()
        ? json({ message: "I received your POST request. This is what you sent me: " + body.post })
        : invalid("Please type something first.");
    if (ex === 43) {
      if (p.includes("locations") || h.includes("geocoding")) {
        const places = [q.get("name") || q.get("q") || "Tel Aviv", "Haifa", "Paris"].map(
          (name, i) => ({
            id: i + 100,
            key: String(100 + i),
            name,
            country: "Demo",
            latitude: 32 + i,
            longitude: 34 + i,
          })
        );
        return h.includes("geocoding") ? json({ results: places }) : json(places);
      }
      const deg = q.get("temperature_unit") === "fahrenheit" || q.get("unit") === "F" ? 1.8 : 1,
        days = list(5, i => ({
          date: new Date(Date.now() + (i - 1) * 86400000).toISOString().slice(0, 10),
          code: [0, 1, 3, 61, 2][i - 1],
          max: Math.round((19 + i) * deg + (deg > 1 ? 32 : 0)),
          min: Math.round((12 + i) * deg + (deg > 1 ? 32 : 0)),
        }));
      if (p.includes("accuweather"))
        return json({ current: { temperature: days[0].max, code: 0 }, days });
      return json({
        current: { temperature_2m: days[0].max, weather_code: 0 },
        daily: {
          time: days.map(d => d.date),
          weather_code: days.map(d => d.code),
          temperature_2m_max: days.map(d => d.max),
          temperature_2m_min: days.map(d => d.min),
        },
      });
    }
    if (ex === 46) {
      const term = q.get("query") || "Landscape",
        n = [...term].reduce((a, c) => a + c.codePointAt(0), 0);
      return json({
        photos: list(6, i => ({
          id: i,
          photographer: "Local illustration",
          src: { medium: new URL(scene(n + i), location.href).href },
          alt: term + " · " + i,
          url: new URL(scene(n + i), location.href).href,
        })),
      });
    }
    if ([75, 76, 78, 84].includes(ex)) {
      if (p === "/csrf-token") return json({ csrfToken: "local-demo" });
      if (p.endsWith("/logout")) {
        user = null;
        return json({ message: "Signed out" });
      }
      if (p.endsWith("/refresh"))
        return user
          ? json({ accessToken: "preview" })
          : invalid("Use a demonstration account.", 401);
      if (/\/(?:login|signin|register|signup)$/.test(p)) {
        if (!body.username && !body.email) return invalid("Enter a sample name or email.");
        user = demoUser(body);
        return json(ex === 84 ? user : { user, token: "preview", accessToken: "preview" });
      }
      if (!user) return invalid("Sign in with sample values.", 401);
      if (["/auth/me", "/users/me", "/profile"].includes(p)) {
        if (verb === "PUT") user = demoUser({ ...user, ...body });
        return json({ user });
      }
      if (p === "/stories/comment-capabilities") return json({ edit: true, delete: true });
      if (segments[0] === "stories") {
        if (segments[2] === "contributors") {
          const story = find(stories, id);
          if (!story) return invalid("Story not found", 404);
          if (!body.username) return invalid("Enter a contributor name.");
          if (!story.contributors.some(c => c.username === body.username))
            story.contributors.push({
              username: body.username,
              id: fakeId(),
              contributionId: fakeId(),
            });
          return json({ story });
        }
        if (segments[2] === "comment-settings") {
          const story = find(stories, id);
          if (story && verb === "PATCH") story.commentsOpen = !!body.commentsOpen;
          return json({
            supported: true,
            commentsOpen: story?.commentsOpen ?? true,
            canChange: true,
          });
        }
        if (segments[2] === "comments") {
          const xs = (comments[id] ??= []);
          const cid = Number(segments[3]);
          if (verb === "GET") return json({ comments: xs });
          if (verb === "DELETE") return remove(xs, cid);
          const c = find(xs, cid) || {
            id: fakeId(),
            storyId: id,
            story_id: id,
            userId: user.id,
            authorId: user.id,
            author: { id: user.id, username: user.username },
            username: user.username,
            createdAt: stamp(),
            created_at: stamp(),
          };
          c.body = body.body;
          c.updatedAt = c.updated_at = stamp();
          if (!cid) xs.push(c);
          return json({ comment: c });
        }
        if (verb === "GET") return json(id ? { story: find(stories, id) } : { stories });
        if (verb === "DELETE") return remove(stories, id);
        const s = find(stories, id) || {
          id: fakeId(),
          authorId: user.id,
          author_id: user.id,
          author: { id: user.id, username: user.username },
          username: user.username,
          contributors: [],
          createdAt: stamp(),
          created_at: stamp(),
          commentsOpen: true,
        };
        Object.assign(s, body, { updated_at: stamp(), updatedAt: stamp() });
        if (!id) stories.push(s);
        return json({ story: s });
      }
      if (segments[0] === "contributors" && verb === "DELETE") {
        for (const s of stories)
          s.contributors = s.contributors.filter(c => c.contributionId !== id);
        return new Response(null, { status: 204 });
      }
      return json({ contributors: [], users: [] });
    }
    if (ex === 77 || ex === 80) {
      const xs = ex === 77 ? items : messages;
      if (verb === "GET") return json(xs);
      if (verb === "DELETE") return remove(xs, id);
      if (verb === "PATCH") {
        const x = find(xs, id);
        if (!x) return invalid("Item not found", 404);
        x.done = !x.done;
        x.completed = x.done;
        return json(x);
      }
      const x = { ...body, id: fakeId(), created_at: stamp(), done: false, completed: false };
      xs.unshift(x);
      return json(x, 201);
    }
    if (ex === 79) {
      const { tips } = await import("./tips.js");
      return json(
        p.includes("health")
          ? { status: "ok", uptime: Math.round(performance.now() / 1000) }
          : tips[serial++ % tips.length]
      );
    }
    if (ex === 81)
      return json({
        success: true,
        data: {
          memes: list(6, i => ({
            id: String(i),
            name: "Landscape " + i,
            url: scene(i),
            width: 720,
            height: 480,
          })),
        },
      });
    if (ex === 82) {
      const term = q.get("q") || "Book";
      return json({
        items: list(6, i => ({
          id: String(i),
          volumeInfo: {
            title: term + " · " + topics[i % 6],
            authors: [users[i].name],
            publishedDate: "202" + i,
            description: "Sample catalogue for the search exercise.",
            imageLinks: { thumbnail: scene(i) },
          },
        })),
      });
    }
    if (ex === 86) {
      const catalog = await import("./catalog.js");
      if (p === "/stores" || p === "/books") {
        const t = segments[0];
        return json({
          [t]: catalog[t].map((v, i) => ({ ...v, image: scene(i), cover: scene(i) })),
        });
      }
      if (verb === "POST") {
        const { validateOrder } = await import("./order-check.js");
        const check = validateOrder(body);
        if (check.error) return invalid(check.error);
        const key = req.headers.get("idempotency-key");
        if (key && desk.has(key)) return json({ order: desk.get(key) });
        const order = {
          id: String(fakeId()),
          createdAt: stamp(),
          firstName: check.order.firstName,
          amount: check.order.amount,
        };
        orders[order.id] = order;
        if (key) desk.set(key, order);
        return json({ order }, 201);
      }
      return json({ order: orders[segments[1]] });
    }
    if (ex === 87) {
      const prefix = "https://swapi.dev/api/";
      if (p.includes("vehicles"))
        return json({
          results: list(fleet, i => ({
            name: "Rover " + i,
            pilots: [prefix + "people/" + i + "/"],
          })),
          next: null,
        });
      if (p.includes("people"))
        return json({ name: "Pilot " + id, homeworld: prefix + "planets/" + id + "/" });
      if (q.has("search"))
        return json({
          results: [
            {
              name: q.get("search"),
              population: String(
                [...q.get("search")].reduce((n, c) => n + c.charCodeAt(0) * 1100, 0)
              ),
            },
          ],
          next: null,
        });
      return json({ name: "World " + id, population: String(250000 * id) });
    }
    return invalid("No local data source for this route.", 404);
  };
})();
