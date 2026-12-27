// Runs inside an opaque-origin frame. Nothing in here has access to the site's storage.
window.vanillaRuntime = function vanillaRuntime(config) {
  "use strict";
  const { id, answers, page, query, pages, media } = config;
  const post = (kind, value, search = "") =>
    window.parent.postMessage({ channel: "vanilla-v1", kind, value, search }, "*");
  const stringify = value => {
    if (value instanceof Error) return value.message;
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value, null, 2) ?? String(value);
    } catch {
      return String(value);
    }
  };
  let count = 0;
  function log(...args) {
    if (++count <= 300) post("log", args.map(stringify).join(" ").slice(0, 5000));
  }
  for (const method of ["info", "log", "table", "error", "warn", "debug", "dir"])
    console[method] = log;
  console.clear = () => post("clear", "");
  window.addEventListener("error", event => post("error", event.message || "Script error"));
  window.addEventListener("unhandledrejection", event => post("error", stringify(event.reason)));
  window.alert = log;
  let line = 0;
  window.prompt = message => {
    // Empty or malformed answers must never leave a do/while prompt loop running.
    if (line > answers.length + 8) throw new Error(config.invalid);
    const value = answers[line++] ?? (id === 0 ? "12" : id === 6 ? "3" : null);
    log(message, /password/i.test(message) ? "••••" : value);
    return value;
  };
  if ([2, 12, 22].includes(id)) {
    // Only the CLI entry guard, module.exports and positional args are needed.
    window.module = { exports: {} };
    window.require = { main: window.module };
    window.process = { argv: ["node", page, answers[0] || "code, learn, create"] };
  }

  function volatileStorage() {
    const store = new Map();
    return {
      get length() {
        return store.size;
      },
      key: i => [...store.keys()][i] ?? null,
      getItem: key => store.get(String(key)) ?? null,
      setItem: (key, value) => store.set(String(key), String(value)),
      removeItem: key => store.delete(String(key)),
      clear: () => store.clear(),
    };
  }
  for (const key of ["localStorage", "sessionStorage"]) {
    Object.defineProperty(window, key, { value: volatileStorage() });
  }
  if (id === 16) {
    Object.defineProperty(navigator, "geolocation", {
      value: {
        getCurrentPosition: success => success({ coords: { latitude: 32.1, longitude: 34.8 } }),
      },
    });
  }
  if (id === 25) {
    const NativeAudio = window.Audio;
    window.Audio = function (path) {
      return new NativeAudio(media[path.replace(/\.mp3$/, ".wav")]);
    };
  }

  window.demoQuery = query;
  window.demoURL = page + query;
  // A sandbox without allow-forms also suppresses native submit events.
  // Reproduce the event locally, preserving validation and the course listeners
  // while never enabling a network submission or allowing a target navigation.
  function submit(form, submitter) {
    if (!form.noValidate && !submitter?.formNoValidate && !form.reportValidity()) return;
    form.dispatchEvent(new SubmitEvent("submit", { bubbles: true, cancelable: true, submitter }));
  }
  document.addEventListener("click", event => {
    const button = event.target.closest("button, input");
    if (!button?.form || button.type !== "submit" || event.defaultPrevented) return;
    event.preventDefault();
    submit(button.form, button);
  });
  document.addEventListener("keydown", event => {
    const input = event.target;
    if (
      event.defaultPrevented ||
      event.isComposing ||
      event.key !== "Enter" ||
      !input.form ||
      !input.matches("input") ||
      ["button", "reset", "submit", "checkbox", "radio"].includes(input.type)
    )
      return;
    event.preventDefault();
    const button = [...input.form.elements].find(control => control.type === "submit");
    if (button) button.click();
    else submit(input.form, null);
  });
  window.addEventListener("submit", event => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    if (![35, 41, 42].includes(id)) return;
    const form = event.target;
    const fields = new URLSearchParams(new FormData(form)).toString();
    if (form.method === "get") post("page", id === 42 ? "result.html" : page, "?" + fields);
    else log("POST", fields);
  });
  document.addEventListener("click", event => {
    const toggle = event.target.closest('[data-bs-toggle="collapse"]');
    if (toggle) {
      const panel = document.getElementById(toggle.dataset.bsTarget.slice(1));
      if (!panel) return;
      const open = panel.classList.toggle("show");
      toggle.classList.toggle("collapsed", !open);
      toggle.setAttribute("aria-expanded", String(open));
      return;
    }
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented) return;
    event.preventDefault();
    const href = link.getAttribute("href").replace(/^\.\//, "");
    if (href.startsWith("#")) {
      document.getElementById(href.slice(1))?.scrollIntoView();
    } else if (pages.includes(href)) post("page", href);
    else log(config.external);
  });

  // Preserve the original asynchronous programs. Return small local Response objects
  // so pagination, Promise.all, HTTP status handling and filtering can be tested offline.
  if (id < 49 || id > 56) return;
  window.GIPHY_CONFIG = { apiKey: "local" };
  window.CURRENCY_CONFIG = { CURRENCY_API_KEY: "local" };
  const sampleImage = seed => {
    const hue = [...String(seed)].reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) % 360, 9);
    const art =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 180" width="260" height="180">' +
      '<rect rx="12" width="260" height="180" fill="hsl(' +
      hue +
      ',54%,17%)"/>' +
      '<circle cx="105" cy="88" r="65" fill="hsl(' +
      hue +
      ',80%,60%)"/>' +
      '<circle cx="156" cy="88" r="51" fill="hsl(' +
      (hue + 65) +
      ',85%,70%)" opacity=".84"/>' +
      '<circle cx="146" cy="75" r="15" fill="white"/></svg>';
    return "data:image/svg+xml," + encodeURIComponent(art);
  };
  const send = (body, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  window.fetch = async (input, opts = {}) => {
    const url = new URL(input);
    const { pathname: path, hostname, searchParams: params } = url;
    const tail = path.split("/").filter(Boolean).pop();
    const n = Number(tail);
    await new Promise(resolve => setTimeout(resolve, 50));
    opts.signal?.throwIfAborted();
    if (hostname === "jsonplaceholder.typicode.com") {
      if (opts.method === "POST") return send({ ...JSON.parse(opts.body), id: 101 }, 201);
      const row = i => ({
        id: i,
        userId: 1,
        name: "Student " + i,
        title: "Example " + i,
        completed: i % 2 === 1,
      });
      if (n > 100) return send({}, 404);
      if (n) return send(row(n));
      const rows = [1, 2, 3, 4, 5].map(row);
      const limit = Number(params.get("_limit")) || rows.length;
      const start = ((Number(params.get("_page")) || 1) - 1) * limit;
      return send(rows.slice(start, start + limit));
    }
    if (hostname === "api.giphy.com") {
      const tag = params.get("tag") || params.get("q") || "Example";
      const gif = {
        title: tag,
        url: "local sample",
        images: { fixed_height: { url: sampleImage(tag) } },
      };
      return send({ data: tail === "random" ? gif : [gif] });
    }
    if (hostname === "api.sunrise-sunset.org") {
      const offset = Number(params.get("lng")) * 4 + Number(params.get("lat")) * 0.5;
      const sunrise = new Date(Date.UTC(2026, 0, 1, 6, -Math.round(offset))).toISOString();
      return send({ status: "OK", results: { sunrise } });
    }
    if (hostname === "v6.exchangerate-api.com") {
      const rates = { USD: 1, ILS: 3.5, EUR: 0.9, GBP: 0.8, JPY: 150, CAD: 1.4 };
      const names = [
        "US dollar",
        "Israeli shekel",
        "Euro",
        "Pound sterling",
        "Yen",
        "Canadian dollar",
      ];
      const codes = Object.keys(rates).map((key, i) => [key, names[i]]);
      if (tail === "codes") return send({ result: "success", supported_codes: codes });
      const [from, to, amount] = path.split("/").slice(-3);
      const rate = rates[to] / rates[from];
      return send({
        result: "success",
        conversion_rate: rate,
        conversion_result: rate * Number(amount),
      });
    }
    if (hostname === "pokeapi.co") {
      const sprite = { front_default: sampleImage(n) };
      return send({
        id: n,
        name: "Aurora " + n,
        weight: 15 + n,
        height: 8 + (n % 10),
        types: [{ type: { name: n % 2 === 0 ? "water" : "grass" } }],
        sprites: { ...sprite, other: { "official-artwork": sprite } },
      });
    }
    if (hostname === "www.swapi.tech") {
      const properties = path.includes("/people/")
        ? {
            name: "Explorer " + n,
            height: String(155 + (n % 32)),
            gender: "—",
            birth_year: String(2100 + n),
            homeworld: "https://www.swapi.tech/api/planets/" + n,
          }
        : { name: path.includes("/starships/") ? "Orion" : "Horizon " + n, model: "XR-3" };
      return send({ result: { properties } });
    }
    return send({}, 404);
  };
};
