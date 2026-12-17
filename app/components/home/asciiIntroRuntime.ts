/**
 * Homepage ASCII opening — shared runtime constants.
 *
 * The opening is intentionally a tiny, self-contained bootstrap string: it
 * runs inline immediately after the overlay markup is parsed (before React
 * hydrates) so Skip intro and Escape work from the first painted frame. The
 * same bootstrap is replayed by the client component only after a soft
 * navigation to "/" where an inline script was not executed by the router.
 */
export const ASCII_INTRO_TIMINGS = {
  autoDismissMs: 1700,
  exitMs: 260,
  sessionKey: "zayne.ascii-intro.v1",
} as const;

export const ASCII_INTRO_BOOTSTRAP = `(function () {
  var html = document.documentElement;
  if (html.hasAttribute("data-ascii-intro")) return;
  function mark(value) { html.setAttribute("data-ascii-intro", value); }

  // Homepage only. Anchor landings, reduced-motion visitors and back/forward
  // restores never see the overlay. If storage cannot prove "once per tab",
  // fail closed and leave the homepage alone.
  if (window.location.pathname !== "/") return;
  var motion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (motion && motion.matches) { mark("skipped"); return; }
  if (window.location.hash) { mark("skipped"); return; }
  var navigation = null;
  try { navigation = performance.getEntriesByType("navigation")[0] || null; } catch (error) {}
  if (navigation && navigation.type === "back_forward") { mark("skipped"); return; }

  var AUTO_MS = ${ASCII_INTRO_TIMINGS.autoDismissMs};
  var EXIT_MS = ${ASCII_INTRO_TIMINGS.exitMs};
  var STORE_KEY = ${JSON.stringify(ASCII_INTRO_TIMINGS.sessionKey)};
  try {
    if (!window.sessionStorage || window.sessionStorage.getItem(STORE_KEY)) { mark("skipped"); return; }
    window.sessionStorage.setItem(STORE_KEY, "1");
  } catch (error) { mark("skipped"); return; }

  var overlay = document.querySelector("[data-ascii-intro]");
  var skip = overlay && overlay.querySelector("[data-ascii-intro-skip]");
  if (!overlay || !skip) { mark("skipped"); return; }

  var previousFocus = document.activeElement;
  var timer = 0;
  var exitTimer = 0;
  var exiting = false;
  var finished = false;

  function focusQuietly(node) {
    if (!node || typeof node.focus !== "function") return;
    try { node.focus({ preventScroll: true }); } catch (error) { try { node.focus(); } catch (ignored) {} }
  }

  function restoreFocus() {
    var active = document.activeElement;
    if (previousFocus && previousFocus !== document.body && previousFocus !== document.documentElement && previousFocus.isConnected) {
      focusQuietly(previousFocus);
    } else if (active && overlay.contains(active) && typeof active.blur === "function") {
      try { active.blur(); } catch (error) {}
    }
  }

  function detach() {
    window.clearTimeout(timer);
    window.clearTimeout(exitTimer);
    document.removeEventListener("keydown", onKey, true);
    overlay.removeEventListener("transitionend", onEnd);
    skip.removeEventListener("click", onClick);
    if (motion && motion.removeEventListener) motion.removeEventListener("change", onMotion);
  }

  function finish() {
    if (finished) return;
    finished = true;
    exiting = true;
    detach();
    mark("done");
    restoreFocus();
  }

  function onEnd(event) {
    if (event.target === overlay && event.propertyName === "opacity") finish();
  }

  function dismiss() {
    if (finished || exiting) return;
    exiting = true;
    window.clearTimeout(timer);
    if (motion && motion.matches) { finish(); return; }
    mark("leaving");
    overlay.addEventListener("transitionend", onEnd);
    exitTimer = window.setTimeout(finish, EXIT_MS + 90);
  }

  function onClick() { dismiss(); }

  function onKey(event) {
    if (finished || exiting || event.isComposing) return;
    if (event.key === "Escape" || event.key === "Esc") {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (event.key === "Tab") {
      // The single Skip control is the only tab stop while the opening is up.
      event.preventDefault();
      focusQuietly(skip);
    }
  }

  function onMotion() {
    if (motion && motion.matches) finish();
  }

  // Exposed only so React can clean up if the visitor navigates away before
  // the exit animation ends. It never restarts or replays the opening.
  window.__zayneAsciiIntroCleanup = function () {
    if (!finished) {
      finished = true;
      exiting = true;
      detach();
      restoreFocus();
    }
    try { delete window.__zayneAsciiIntroCleanup; } catch (error) { window.__zayneAsciiIntroCleanup = undefined; }
    html.removeAttribute("data-ascii-intro");
  };

  skip.addEventListener("click", onClick);
  document.addEventListener("keydown", onKey, true);
  if (motion && motion.addEventListener) motion.addEventListener("change", onMotion);

  mark("visible");
  focusQuietly(skip);
  timer = window.setTimeout(dismiss, AUTO_MS);
})();`;
