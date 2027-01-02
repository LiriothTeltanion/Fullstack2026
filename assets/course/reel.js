// The film in the page header: recordings of some exercises, one after the other.
// It plays only while it is on screen. People who ask for reduced motion or less data, or who
// switched the moving previews off, see its first picture and can still press Play.
(() => {
  "use strict";
  const film = document.getElementById("reel-film");
  if (!film) return;
  const toggle = document.getElementById("reel-toggle");
  const open = document.getElementById("reel-open");
  const chapters = [...document.querySelectorAll(".reel-chapters button")];
  const starts = chapters.map(button => Number(button.dataset.start));
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const previews = document.getElementById("moving-previews");

  function allowed() {
    try {
      if (localStorage.getItem("fullstack2026-moving-previews") === "off") return false;
    } catch {
      // Storage can be blocked. Then only the system preferences count.
    }
    return !calm.matches && !navigator.connection?.saveData;
  }
  let wanted = allowed();
  let onScreen = false;

  function update() {
    if (wanted && onScreen && !document.hidden) film.play().catch(() => {});
    else film.pause();
  }
  function label() {
    toggle.toggleAttribute("data-playing", !film.paused);
    toggle.setAttribute("aria-label", film.paused ? "Play the film" : "Pause the film");
  }

  let current = 0;
  function show() {
    const now = film.currentTime;
    const index = Math.max(0, starts.findLastIndex(start => start <= now + 0.05));
    const end = starts[index + 1] ?? film.duration;
    const done = end > starts[index] ? ((now - starts[index]) / (end - starts[index])) * 100 : 0;
    chapters[index].style.setProperty("--done", Math.min(100, done) + "%");
    if (index === current) return;
    chapters[current].removeAttribute("aria-current");
    chapters[current].style.removeProperty("--done");
    current = index;
    const { title, meta, href } = chapters[index].dataset;
    chapters[index].setAttribute("aria-current", "true");
    document.getElementById("reel-title").textContent = title;
    document.getElementById("reel-meta").textContent = meta;
    open.href = href;
  }

  for (const name of ["play", "pause"]) film.addEventListener(name, label);
  for (const name of ["timeupdate", "seeked"]) film.addEventListener(name, show);
  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    wanted = film.paused;
    update();
  });
  chapters.forEach((button, index) =>
    button.addEventListener("click", () => {
      // The next exercise slides in during the first half second, so start just after it.
      const jump = () => {
        film.currentTime = starts[index] + 0.45;
      };
      if (film.readyState > 0) jump();
      else {
        film.addEventListener("loadedmetadata", jump, { once: true });
        film.load();
      }
      wanted ||= !calm.matches;
      update();
    })
  );
  previews?.addEventListener("click", () => {
    wanted = allowed();
    update();
  });
  calm.addEventListener("change", () => {
    wanted = allowed();
    update();
  });
  document.addEventListener("visibilitychange", update);
  new IntersectionObserver(
    ([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    },
    { threshold: 0.35 }
  ).observe(film);
  label();
})();
