// The long film is opt-in. The short reel and course map stay in the header.
(() => {
  "use strict";
  const dialog = document.getElementById("cinema");
  if (!dialog?.showModal) return; // The launch link still goes to the MP4.
  const launch = document.getElementById("watch-film");
  const video = document.getElementById("film");
  const open = document.getElementById("open-scene");
  const chapters = [...document.querySelectorAll("#chapters button")];
  let current;
  let requested;
  let loading = false;
  let objectURL;

  function select(button) {
    if (button === current) return;
    current?.removeAttribute("aria-current");
    current = button;
    current.setAttribute("aria-current", "true");
    open.textContent = "Open " + button.textContent + " ↗";
    open.href = button.dataset.href;
  }
  function follow() {
    if (requested) return;
    const chapter = chapters.findLast(b => Number(b.dataset.start) <= video.currentTime);
    select(chapter || chapters[0]);
  }
  function play() {
    // Native controls are always available, even if playback is blocked.
    video.play().catch(() => {});
  }

  // Local HTTP servers (including python -m http.server) may send the whole
  // film without supporting byte ranges. A zero-length seekable range makes
  // the browser silently jump to 0 instead of the selected chapter. Only
  // on these servers, load one seekable blob on the first requested jump.
  async function jump() {
    if (!requested || loading || video.readyState < 1) return;
    // Each chapter opens with a 450 ms cross-fade.
    const time = Number(requested.dataset.start) + 0.45;
    const spans = video.seekable;
    if (!objectURL && (!spans.length || spans.end(spans.length - 1) < time)) {
      loading = true;
      try {
        const response = await fetch(video.currentSrc);
        if (!response.ok) throw new Error("Film unavailable");
        const blob = await response.blob();
        if (!requested) return;
        objectURL = URL.createObjectURL(blob);
        video.src = objectURL;
        video.load(); // loadedmetadata will apply the latest requested jump.
      } catch {
        requested = null;
        follow(); // Keep the native player and direct MP4 link available.
      } finally {
        loading = false;
      }
      return;
    }
    video.currentTime = time;
    requested = null;
    if (dialog.open && !document.hidden) play();
  }

  select(chapters[0]);
  video.addEventListener("loadedmetadata", jump);
  video.addEventListener("timeupdate", follow);
  video.addEventListener("seeked", follow);
  launch.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.coursePreviews.stop();
    dialog.showModal();
    play();
  });
  dialog.addEventListener("close", () => {
    requested = null;
    video.pause();
    follow();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) video.pause();
  });
  for (const button of chapters) {
    button.addEventListener("click", () => {
      requested = button;
      select(button);
      jump();
    });
  }
})();
