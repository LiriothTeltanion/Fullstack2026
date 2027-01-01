// Play recorded clips over the original stills. Where no clip exists, a
// clearly labelled camera move explores the screenshot, never a fake interaction.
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
  const moving = () => (choice ? choice === "on" : !calm.matches);

  const CACHE_LIMIT = 6;
  const STILL_MS = 12000;
  let wait;
  function stop() {
    clearTimeout(wait);
    if (!current) return;
    const { preview, image, url, controller } = current;
    current = null;
    controller.abort();
    image?.remove();
    if (url) URL.revokeObjectURL(url);
    delete preview.dataset.state;
    delete preview.dataset.caption;
    preview.style.removeProperty("--preview-time");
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
    preview.dataset.caption = label + " / " + Number((ms / 1000).toFixed(1)) + " s";
    preview.dataset.state = state;
  }

  async function play(preview) {
    if (!moving() || current?.preview === preview || document.hidden ||
        !preview.isConnected || !preview.getClientRects().length) return;
    stop();
    const turn = { preview, controller: new AbortController() };
    current = turn;
    if (!preview.dataset.clip) {
      show(preview, "exploring", STILL_MS, "Still zoom");
      return;
    }
    try {
      const { blob, ms } = await load(preview.dataset.clip, turn.controller.signal);
      if (current !== turn) return;
      // A new object URL starts the animation from its first frame every time.
      turn.url = URL.createObjectURL(blob);
      turn.image = new Image();
      turn.image.className = "clip";
      turn.image.alt = "";
      turn.image.src = turn.url;
      await turn.image.decode();
      if (current !== turn) return;
      preview.append(turn.image);
      show(preview, "playing", ms, "Clip");
    } catch {
      if (current === turn) stop();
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
        ? "Recorded preview. Open the exercise."
        : "Still screenshot. Open the exercise.");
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
    button.setAttribute("aria-pressed", String(moving()));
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
