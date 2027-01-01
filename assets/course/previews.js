// Plays the recorded clip of an exercise over its still picture.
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

  function stop() {
    if (!current) return;
    const { preview, image, url } = current;
    current = null;
    image?.remove();
    if (url) URL.revokeObjectURL(url);
    delete preview.dataset.state;
  }

  function load(address) {
    if (!clips.has(address)) {
      const clip = fetch(address).then(response => {
        if (!response.ok) throw new Error("Missing clip");
        return response.blob();
      });
      clip.catch(() => clips.delete(address));
      clips.set(address, clip);
    }
    return clips.get(address);
  }

  async function play(preview) {
    if (!moving() || current?.preview === preview) return;
    stop();
    const turn = { preview };
    current = turn;
    try {
      const blob = await load(preview.dataset.clip);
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
      preview.dataset.state = "playing";
    } catch {
      if (current === turn) stop();
    }
  }

  const zone = target => target.closest?.(".card, .preview");
  const clipIn = area =>
    area &&
    (area.matches(".preview[data-clip]") ? area : area.querySelector(".preview[data-clip]"));

  let wait;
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
  const middle = new IntersectionObserver(
    entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) centred.add(target);
        else centred.delete(target);
      }
      clearTimeout(wait);
      if (current && !centred.has(current.preview)) stop();
      if (!touch.matches || navigator.connection?.saveData) return;
      const offset = preview => {
        const box = preview.getBoundingClientRect();
        return Math.abs(box.top + box.height / 2 - innerHeight / 2);
      };
      const [nearest] = [...centred].sort((a, b) => offset(a) - offset(b));
      if (nearest) wait = setTimeout(play, 350, nearest);
    },
    { rootMargin: "-18% 0px -18% 0px", threshold: 0.9 }
  );

  function watch(root = document) {
    for (const preview of root.querySelectorAll(".preview[data-clip]")) {
      if (touch.matches) middle.observe(preview);
    }
  }

  const button = document.getElementById("moving-previews");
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
    label();
  });
  calm.addEventListener("change", () => {
    if (!moving()) stop();
    label();
  });

  label();
  watch();
  window.coursePreviews = { watch, stop };
})();
