// Play the recording of an exercise over its still. Exercises whose result is mostly text
// then show the original result and both windows of their source code. Earlier takes remain in rotation. If a recording cannot load,
// a labelled tour of the real screenshots (exercise + source) takes its place.
// Mouse or keyboard: while the card is hovered or holds the focus.
// Touch screens: while the card rests in the middle of the screen, one at a time.
// Clips are fetched only when they are about to play. People who ask for reduced motion
// see the stills, and the "Moving previews" button turns the clips on or off for everyone.
(() => {
  "use strict";
  const KEY = "fullstack2026-moving-previews";
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const touch = matchMedia("(hover: none)");
  const clips = new Map();
  let choice = null;
  try {
    choice = localStorage.getItem(KEY);
  } catch {
    // Storage can be blocked. The choice then lasts until the page closes.
  }
  let current = null;
  const moving = () => !calm.matches && choice !== "off";

  const CACHE_LIMIT = 6;
  const STILL_MS = 12000;
  const SLIDE_MS = 6000;
  let wait;
  function stop() {
    clearTimeout(wait);
    if (!current) return;
    const { preview, image, url, controller, slides, slideURLs, slideTimer } = current;
    current = null;
    controller.abort();
    clearTimeout(slideTimer);
    image?.remove();
    for (const slide of slides || []) slide.remove();
    for (const slideURL of slideURLs || []) URL.revokeObjectURL(slideURL);
    if (url) URL.revokeObjectURL(url);
    delete preview.dataset.state;
    delete preview.dataset.caption;
    delete preview.dataset.slide;
    delete preview.dataset.tour;
    preview.style.removeProperty("--preview-time");
    preview.style.removeProperty("--story-step");
  }

  // Read actual WebP frame delays, not a nominal FPS. Skip padded RIFF chunks.
  function duration(buffer) {
    const view = new DataView(buffer);
    let ms = 0;
    for (let i = 12; i + 8 <= view.byteLength;) {
      const size = view.getUint32(i + 4, true);
      if (i + 8 + size > view.byteLength) return 0;
      if (view.getUint32(i) === 0x414e4d46 && size >= 16) { // ANMF
        ms += view.getUint32(i + 20, true) & 0xffffff;
      }
      i += 8 + size + (size & 1);
    }
    return ms;
  }

  async function load(address, signal) {
    if (clips.has(address)) {
      const hit = clips.get(address);
      clips.delete(address);
      clips.set(address, hit);
      return hit;
    }
    const response = await fetch(address, { signal });
    if (!response.ok) throw new Error("Missing clip");
    const blob = await response.blob();
    const ms = duration(await blob.arrayBuffer());
    if (!ms || signal.aborted) throw new Error("No active animation");
    const clip = { blob, ms };
    if (clips.size >= CACHE_LIMIT) clips.delete(clips.keys().next().value);
    clips.set(address, clip);
    return clip;
  }

  function show(preview, state, ms, label) {
    preview.style.setProperty("--preview-time", ms + "ms");
    preview.dataset.caption = label + " / " + Math.round(ms / 100) / 10 + " s";
    preview.dataset.state = state;
  }

  // Fetch the two source pictures of one exercise and lay them, still hidden, over its preview.
  async function loadSlides(turn) {
    const { preview, controller } = turn;
    const still = preview.querySelector("img");
    if (!still) return;
    const base = (still.currentSrc || still.src).replace(/\.webp(?:[?#].*)?$/, "");
    if (!base || base === (still.currentSrc || still.src)) return;
    turn.slides = [];
    turn.slideURLs = [];
    // Only this hovered/focused/centred exercise fetches its two source images.
    const results = await Promise.all(["code1", "code2"].map(async name => {
      let url;
      try {
        const response = await fetch(base + "." + name + ".webp", { signal: controller.signal });
        if (!response.ok) return null;
        const blob = await response.blob();
        if (controller.signal.aborted || current !== turn) return null;
        url = URL.createObjectURL(blob);
        turn.slideURLs.push(url);
        const slide = new Image();
        slide.alt = "";
        slide.setAttribute("aria-hidden", "true");
        slide.className = "story-slide";
        slide.dataset.slideName = name;
        slide.src = url;
        await slide.decode();
        return slide;
      } catch {
        return null;
      }
    }));
    if (current !== turn) return;
    turn.slides = results.filter(Boolean);
    preview.append(...turn.slides);
  }
  const labels = { exercise: "Exercise", code1: "Source 1", code2: "Source 2" };

  function stillTour(turn, clip) {
    const { preview } = turn;
    const frames = [null, ...turn.slides];
    const step = Math.max(SLIDE_MS, 18000 / frames.length);
    const cycle = frames.length * step;
    preview.style.setProperty("--story-step", step + "ms");
    preview.dataset.tour = "true";
    turn.image?.remove();
    turn.image = null;
    let index = 0;
    const advance = () => {
      if (current !== turn) return;
      if (index === frames.length) {
        if (clip) {
          // Restart the recording from its actual beginning after all three stills.
          startClip(turn, clip.blob).then(started => {
            if (!started) return;
            delete preview.dataset.tour;
            delete preview.dataset.slide;
            turn.slides.forEach(slide => slide.classList.toggle("is-visible", false));
            show(preview, "playing", clip.ms, "Clip");
            turn.slideTimer = setTimeout(() => stillTour(turn, clip), clip.ms);
          }).catch(() => {
            if (current === turn) stillTour(turn);
          });
          return;
        }
        index = 0;
      }
      const slide = frames[index++];
      const key = slide?.dataset.slideName || "exercise";
      preview.dataset.slide = key;
      for (const item of turn.slides) item.classList.toggle("is-visible", item === slide);
      show(preview, "exploring", cycle, "Still tour / " + labels[key]);
      turn.slideTimer = setTimeout(advance, step);
    };
    advance();
  }

  async function tour(turn) {
    show(turn.preview, "exploring", STILL_MS, "Still zoom");
    await loadSlides(turn);
    if (current === turn && turn.slides?.length) stillTour(turn);
  }

  // A new object URL starts the recording from its first frame every time.
  async function startClip(turn, blob) {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.className = "clip";
    image.alt = "";
    image.src = url;
    try {
      await image.decode();
    } catch (error) {
      URL.revokeObjectURL(url);
      throw error;
    }
    if (current !== turn) {
      URL.revokeObjectURL(url);
      return false;
    }
    // The first slide, if any, stays above the recording.
    if (turn.slides?.length) turn.slides[0].before(image);
    else turn.preview.append(image);
    turn.image?.remove();
    if (turn.url) URL.revokeObjectURL(turn.url);
    Object.assign(turn, { image, url });
    return true;
  }

  // Fetch an earlier take only if the visitor watches the entire new one.
  // No hidden requests for neighbouring cards, even on a touch screen.
  async function firstCut(turn, clip) {
    const { preview, controller } = turn;
    try {
      const first = await load(preview.dataset.firstCut, controller.signal);
      if (current !== turn) return;
      let old = true;
      const swap = async () => {
        const take = old ? first : clip;
        if (current !== turn || !(await startClip(turn, take.blob))) return;
        show(preview, old ? "original" : "playing", take.ms, old ? "First take" : "Clip");
        if (!clip) return;
        old = !old;
        turn.slideTimer = setTimeout(() => swap().catch(() => {}), take.ms);
      };
      await swap();
    } catch {
      // The latest successful take or the original screenshot stays visible.
    }
  }

  async function play(preview) {
    if (!moving() || current?.preview === preview || document.hidden ||
        !preview.isConnected || !preview.getClientRects().length) return;
    stop();
    const turn = { preview, controller: new AbortController() };
    current = turn;
    if (!preview.dataset.clip) return tour(turn);
    let clip;
    try {
      clip = await load(preview.dataset.clip, turn.controller.signal);
      if (current !== turn || !(await startClip(turn, clip.blob))) return;
    } catch {
      if (current !== turn) return;
      if (preview.dataset.source !== undefined) return tour(turn);
      if (preview.dataset.firstCut) return firstCut(turn);
      stop();
      return;
    }
    show(preview, "playing", clip.ms, "Clip");
    if (preview.dataset.source !== undefined) {
      // Delay the transition until both the clip and the screenshot requests finish.
      const ready = loadSlides(turn);
      turn.slideTimer = setTimeout(async () => {
        await ready;
        if (current === turn && turn.slides?.length) stillTour(turn, clip);
      }, clip.ms);
    } else if (preview.dataset.firstCut && !navigator.connection?.saveData) {
      turn.slideTimer = setTimeout(() => firstCut(turn, clip), clip.ms);
    }
  }

  const zone = target => target.closest?.(".card") || target.closest?.(".preview");
  const clipIn = area =>
    area && (area.matches(".preview") ? area : area.querySelector(".preview"));

  function enter(event) {
    if (event.type === "pointerover" && event.pointerType !== "mouse") return;
    const preview = clipIn(zone(event.target));
    if (!preview || current?.preview === preview) return;
    clearTimeout(wait);
    wait = setTimeout(play, 120, preview);
  }
  function leave(event) {
    if (event.type === "pointerout" && event.pointerType !== "mouse") return;
    const area = zone(event.target);
    if (!area || area.contains(event.relatedTarget)) return;
    clearTimeout(wait);
    if (current && area.contains(current.preview)) stop();
  }
  document.addEventListener("pointerover", enter);
  document.addEventListener("pointerout", leave);
  document.addEventListener(
    "focusin",
    event => event.target.matches(":focus-visible") && enter(event)
  );
  document.addEventListener("focusout", leave);

  const centred = new Set();
  function playCentred() {
    if (!touch.matches || navigator.connection?.saveData || !moving()) return;
    clearTimeout(wait);
    const offset = preview => {
      const box = preview.getBoundingClientRect();
      return Math.abs(box.top + box.height / 2 - innerHeight / 2);
    };
    const [nearest] = [...centred].sort((a, b) => offset(a) - offset(b));
    if (nearest) wait = setTimeout(play, 350, nearest);
  }

  const middle = new IntersectionObserver(
    entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting && target.isConnected) centred.add(target);
        else centred.delete(target);
      }
      if (current && !centred.has(current.preview)) stop();
      playCentred();
    },
    { rootMargin: "-18% 0px -18% 0px", threshold: 0.9 }
  );

  let readerPreview;
  function watch(root = document) {
    if (readerPreview && !readerPreview.isConnected) {
      middle.unobserve(readerPreview);
      readerPreview = null;
    }
    for (const preview of centred) {
      if (!preview.isConnected) centred.delete(preview);
    }
    for (const preview of root.querySelectorAll(".preview")) {
      if (preview.closest("#shot")) {
        readerPreview = preview;
        preview.tabIndex = 0;
      }
      preview.setAttribute("aria-description", preview.dataset.clip
        ? "Recorded preview" + (preview.dataset.source === undefined ? "" : " and source code") +
          ". Open the exercise."
        : "Still screenshot and source tour, when available. Open the exercise.");
      if (touch.matches) middle.observe(preview);
    }
  }

  let button = document.getElementById("moving-previews");
  const readerText = document.querySelector("#shot .shot-text");
  if (!button && readerText) {
    button = document.createElement("button");
    button.id = "moving-previews";
    button.type = "button";
    button.textContent = "Moving previews";
    readerText.append(button);
  }
  function label() {
    if (!button) return;
    button.hidden = false;
    button.disabled = calm.matches;
    button.setAttribute("aria-pressed", String(moving()));
    button.title = calm.matches ? "Disabled by your reduced-motion preference" : "";
  }
  button?.addEventListener("click", () => {
    choice = moving() ? "off" : "on";
    try {
      localStorage.setItem(KEY, choice);
    } catch {
      // See above: the page still follows the choice until it closes.
    }
    if (!moving()) stop();
    else playCentred();
    label();
  });
  calm.addEventListener("change", () => {
    if (!moving()) stop();
    else playCentred();
    label();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else playCentred();
  });
  // Filtering can hide a card without firing pointerout.
  function stopIfHidden() {
    if (current?.preview.closest("[hidden]")) stop();
  }
  document.addEventListener("input", stopIfHidden);
  document.addEventListener("click", stopIfHidden);
  label();
  watch();
  window.coursePreviews = { watch, stop };
})();
