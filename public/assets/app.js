import { modelViewer, setupModelViewer } from "./project-view.js";
import { PROFILE, PROJECTS, GALLERY } from "./data.js";

const app = document.getElementById("app");
const root = document.documentElement;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const state = {
  route: "home",
  slug: null,
  index: 0,
  inverted: root.dataset.invert === "on",
  soundOn: false,
  audio: null,
  musicFadeTimer: 0,
  timers: [],
  autoTimer: null,
  lastFocused: null,
  lightboxTrigger: null,
  lightboxCloseTimer: 0,
  pointer: { x: -100, y: -100, tx: -100, ty: -100 },
  cursorSeen: false,
  cursorRefresh: null,
  orbitRaf: 0,
  overlayTickRaf: 0,
  orbitCleanup: [],
  orbitIntroStart: 0,
  introTimers: [],
  introPlaying: false,
  introStartedSite: false,
  introCleanup: null,
  deferMotion: false,
  deckTimer: 0,
  deckOutTimer: 0,
  routeMotionCleanup: [],
  motionObserver: null,
  motionRun: 0,
  wheelLock: 0,
  touchStart: null,
  didNavigate: false,
  routeRequest: 0,
};

const ICONS = {
  work: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="2.4" y="2.4" width="4.6" height="4.6" rx="1" fill="currentColor"/><rect x="11" y="2.4" width="4.6" height="4.6" rx="1" fill="currentColor"/><rect x="2.4" y="11" width="4.6" height="4.6" rx="1" fill="currentColor"/><rect x="11" y="11" width="4.6" height="4.6" rx="1" fill="currentColor"/></svg>`,
  about: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle cx="9" cy="6" r="2.7" stroke="currentColor" stroke-width="1.35"/><path d="M3.6 15c.5-3 2.5-4.6 5.4-4.6s4.9 1.6 5.4 4.6" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>`,
  play: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2.1l1.55 4.15L15 6.4l-3.45 2.82 1.16 4.55L9 11.24l-3.71 2.53L6.45 9.22 3 6.4l4.45-.15L9 2.1z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
  insights: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M4 2.5h7.2L14.5 5.8v9.7H4V2.5z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/><path d="M6.6 8h5M6.6 10.7h5M6.6 13.4h3" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>`,
  contrast: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="6.2" stroke="currentColor" stroke-width="1.35"/><path d="M9 2.8a6.2 6.2 0 010 12.4V2.8z" fill="currentColor"/></svg>`,
  sound: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M2.2 10.7c1.3-3.3 2.6-3.3 3.9 0s2.6 3.3 3.9 0 2.6-3.3 3.9 0 1.4 2.1 1.9 1.4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`,
};

const pad2 = (n) => String(n).padStart(2, "0");
const escapeHtml = (value = "") =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function projectBySlug(slug) {
  return PROJECTS.find((project) => project.slug === slug);
}

function topNav(route) {
  const workActive = route === "home" || route === "project";
  const insightsActive = route === "insights" || route === "article";
  return `
    <header class="top-nav">
      <nav class="top-nav__links" aria-label="Primary">
        <a href="/" class="${workActive ? "is-active" : ""}"${workActive ? ' aria-current="page"' : ""}>Work</a>
        <a href="/about" class="${route === "about" ? "is-active" : ""}"${route === "about" ? ' aria-current="page"' : ""}>About</a>
        <a href="/playground" class="${route === "playground" ? "is-active" : ""}"${route === "playground" ? ' aria-current="page"' : ""}>Playground</a>
        <a href="/insights" class="${insightsActive ? "is-active" : ""}"${insightsActive ? ' aria-current="page"' : ""}>Insights</a>
      </nav>
      <a class="top-nav__mail" href="mailto:${PROFILE.email}">${PROFILE.email.replace("@", "@")} <span aria-hidden="true">↗</span></a>
    </header>`;
}

function mobileDock(route) {
  const active = route === "project" ? "home" : route === "article" ? "insights" : route;
  const label = { home: "Work", about: "About", playground: "Play" }[active];
  const link = (target, icon, text, label = text) => {
    const isActive = active === target;
    return `<a class="dock-link ${isActive ? "is-active" : ""}" href="${target === "home" ? "/" : "/" + target}" aria-label="${label}"${isActive ? ' aria-current="page"' : ""}>${ICONS[icon]}<span>${text}</span></a>`;
  };
  return `
    <nav class="mobile-dock" aria-label="Mobile navigation">
      ${link("home", "work", "Work")}
      ${link("about", "about", "About")}
      ${link("playground", "play", "Play")}
      ${link("insights", "insights", "Read", "Insights")}
      <span class="dock-sep" aria-hidden="true"></span>
      <button class="dock-button" type="button" data-invert aria-label="Invert color" aria-pressed="${state.inverted}">${ICONS.contrast}</button>
      <button class="dock-button" type="button" data-sound aria-label="Toggle music" aria-pressed="${state.soundOn}">${ICONS.sound}</button>
    </nav>`;
}

/* The sound indicator is two lines with a heartbeat. They stay gently wavy
   between a quick "lub-dub" pair of pulses, swelling until they cross each
   other. There is no ladder or rung—just the two lines. */
function buildSoundMark() {
  const centerY = 8;
  const frequency = Math.PI / 10;
  const baseOffset = 1.3;
  const restAmplitude = 0.65;
  const peakAmplitude = 4.3;
  const edges = [1, 6, 11, 16, 21, 26, 31];
  const fmt = (value) => value.toFixed(2);
  const wrap = (value) => ((value + 0.5) % 1 + 1) % 1 - 0.5;
  const beat = (time, center, width, weight) =>
    weight * Math.exp(-Math.pow(wrap(time - center) / width, 2));
  const amplitudeAt = (time) => {
    const pulse = Math.min(1, beat(time, 0.035, 0.045, 1) + beat(time, 0.205, 0.06, 0.62));
    return restAmplitude + (peakAmplitude - restAmplitude) * pulse;
  };
  const yAt = (x, time, side) => {
    const phase = time * Math.PI * 2;
    const wave = amplitudeAt(time) * Math.sin(phase + frequency * x);
    return centerY + side * (baseOffset + wave);
  };
  const slopeAt = (x, time, side) => {
    const phase = time * Math.PI * 2;
    return side * amplitudeAt(time) * frequency * Math.cos(phase + frequency * x);
  };

  const strandPath = (time, side) => {
    let d = `M${fmt(edges[0])} ${fmt(yAt(edges[0], time, side))}`;
    for (let i = 0; i < edges.length - 1; i++) {
      const x0 = edges[i];
      const x1 = edges[i + 1];
      const step = (x1 - x0) / 3;
      const y0 = yAt(x0, time, side);
      const y1 = yAt(x1, time, side);
      const c1 = y0 + slopeAt(x0, time, side) * step;
      const c2 = y1 - slopeAt(x1, time, side) * step;
      d += ` C${fmt(x0 + step)} ${fmt(c1)} ${fmt(x1 - step)} ${fmt(c2)} ${fmt(x1)} ${fmt(y1)}`;
    }
    return d;
  };

  const frames = Array.from({ length: 32 }, (_, i) => i / 32);
  const animate = (side) => {
    const values = frames.map((time) => strandPath(time, side)).join(";");
    return `<animate attributeName="d" dur="1.15s" repeatCount="indefinite" calcMode="linear" values="${values}"/>`;
  };

  return `<span class="sound-mark" aria-hidden="true">
          <svg class="sound-mark__icon" viewBox="0 0 32 16" focusable="false">
            <g class="sound-mark__rest"><path d="M7 6.7H25M7 9.3H25"/></g>
            <g class="sound-mark__beat">
              <path class="sound-mark__strand" d="${strandPath(0, 1)}">${animate(1)}</path>
              <path class="sound-mark__strand" d="${strandPath(0, -1)}">${animate(-1)}</path>
            </g>
          </svg>
        </span>`;
}

const SOUND_MARK = buildSoundMark();

function leftControls() {
  return `
    <div class="left-controls">
      <button class="text-control" type="button" data-invert aria-pressed="${state.inverted}">
        <span class="invert-arm" aria-hidden="true"><i></i></span><span class="control-label">Invert color</span>
      </button>
      <button class="text-control" type="button" data-sound aria-label="Toggle music" aria-pressed="${state.soundOn}">
        <span class="control-label">Sound:</span>${SOUND_MARK}
      </button>
    </div>`;
}

function orbitLeft() {
  return `
    <div class="orbit-stage">
      <div class="orbit-wrap" id="orbitWrap">
        <canvas class="orbit-lines" id="orbitCanvas" aria-hidden="true"></canvas>
        <div class="orbit-labels" id="orbitLabels" aria-hidden="true"></div>
        <div class="orbit-center" id="orbitClock" role="timer" aria-label="Local time in Dubai">-- : --</div>
      </div>
    </div>`;
}

function curvedCopy(id, text, kicker) {
  return `
    <svg class="arc-copy" viewBox="0 0 600 976" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${escapeHtml(kicker)}">
      <defs>
        <linearGradient id="${id}" x1="90" y1="720" x2="570" y2="230" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="#ffffff"/>
          <stop offset="0.22" stop-color="#ffffff"/>
          <stop offset="0.29" stop-color="#ff5d1a"/>
          <stop offset="0.63" stop-color="#c34516"/>
          <stop offset="0.83" stop-color="#64240f"/>
          <stop offset="1" stop-color="#32140b"/>
        </linearGradient>
      </defs>
      <path id="${id}-path" d="M 102 708 C 170 520, 320 360, 566 245" fill="none"/>
      <text fill="url(#${id})" font-size="105">
        <textPath href="#${id}-path" startOffset="0%" textLength="602" lengthAdjust="spacingAndGlyphs">${escapeHtml(text)}</textPath>
      </text>
    </svg>`;
}

function leftPanel(route, content, label = PROFILE.location.toUpperCase(), extraStyle = "") {
  return `
    <aside class="panel panel-left panel-left--${route}"${extraStyle ? ` style="${extraStyle}"` : ""} aria-label="Studio details and appearance">
      ${label ? `<p class="left-location">${label}</p>` : ""}
      ${content}
      ${leftControls()}
    </aside>`;
}

function shell(route, left, right) {
  return `
    <div class="site-shell route-${route}">
      ${left}
      <section class="panel panel-right ${route === "home" ? "panel-right--home" : "panel-right--page"}" id="main" tabindex="-1" aria-label="${route === "home" ? "Selected work" : "Content"}">
        ${topNav(route)}
        ${right}
        ${mobileDock(route)}
      </section>
    </div>`;
}

/* ── Home ────────────────────────────────────────────────────────────────── */

function projectHeroDim(project) {
  return {
    "nordic-home-healthcare": ["0.55", "0.6"],
    "jr-design": ["0.6", "0.64"],
  }[project.slug] || ["0.67", "0.72"];
}

function heroSlide(project, index) {
  const n = PROJECTS.length;
  const [dim, dimMobile] = projectHeroDim(project);
  return `
    <article class="hero-slide" data-slide="${index}" data-slug="${project.slug}" style="--project-accent:${project.accent};--hero-dim:${dim};--hero-dim-mobile:${dimMobile}" aria-roledescription="slide" aria-label="${index + 1} of ${n}: ${escapeHtml(project.title)}" aria-hidden="true">
      <a class="hero-media" href="/work/${project.slug}" tabindex="-1" aria-label="View ${escapeHtml(project.title)} case study">
        <img src="${project.hero}" srcset="${project.heroSm} 640w, ${project.hero} 1200w" sizes="(max-width: 900px) calc(100vw - 28px), 58vw" width="1200" height="1500" alt="${escapeHtml(project.heroAlt)}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      </a>
    </article>`;
}

/* One shared info layer sits above the reel. It stays put while the project
   images scroll, and its two rails roll to the new active project. */
function projectOverlay() {
  return `
    <div class="project-overlay" id="projectOverlay" aria-hidden="true">
      <span class="ov-index"><span class="ov-roll">${escapeHtml(PROJECTS[0].n)}</span></span>
      <div class="ov-col ov-category" aria-hidden="true">
        ${PROJECTS.map((project, index) => `<span class="ov-item" data-project-index="${index}">${escapeHtml(project.category)}</span>`).join("")}
      </div>
      <span class="ov-ticks" aria-hidden="true">${Array.from({ length: 15 }, () => "<i class=\"ov-tick\"></i>").join("")}</span>
      <div class="ov-col ov-titles">
        ${PROJECTS.map((project, index) => `<a class="ov-item" href="/work/${project.slug}" data-project-index="${index}" tabindex="-1">${escapeHtml(project.title)}</a>`).join("")}
      </div>
      <span class="ov-year"><span class="ov-roll">${escapeHtml(PROJECTS[0].year ?? "")}</span></span>
    </div>`;
}

function renderHome() {
  const deckCards = PROJECTS.slice(0, 5)
    .map((project, index) => {
      const [dim, dimMobile] = projectHeroDim(project);
      return `<img class="home-deck__card" data-slide="${index}" style="--hero-dim:${dim};--hero-dim-mobile:${dimMobile}" src="${project.heroSm}" alt="" width="640" height="800" decoding="async">`;
    })
    .join("");
  const right = `
    <h1 class="sr-only">Zayne Mundo — selected work</h1>
    <div class="home-deck" id="homeDeck" aria-hidden="true">${deckCards}</div>
    <div class="carousel" id="carousel" aria-live="off">
      ${PROJECTS.map(heroSlide).join("")}
      ${projectOverlay()}
      <div class="grain" aria-hidden="true"></div>
      <span class="carousel-see" aria-hidden="true"><i></i>See details</span>
    </div>`;
  return shell("home", leftPanel("home", orbitLeft()), right);
}

function paintOverlaySlot(slot, value, animate) {
  if (!slot) return;
  const next = String(value);
  if (slot.dataset.value === next) return;
  const initial = slot.dataset.value === undefined;
  slot.dataset.value = next;
  slot.textContent = next;
  if (initial || !animate || reduceMotion.matches || typeof slot.animate !== "function") return;
  slot.animate(
    [
      { transform: "translateY(95%)", opacity: 0 },
      { transform: "translateY(0)", opacity: 1 },
    ],
    { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
  );
}

function paintOverlayTicks(shift = 0) {
  const overlay = document.getElementById("projectOverlay");
  if (!overlay) return;
  const ticks = overlay.querySelectorAll(".ov-tick");
  if (!ticks.length) return;
  const tickWidth = parseFloat(getComputedStyle(overlay).getPropertyValue("--ov-tick-w")) || 36;
  // One tick-width cycle runs every 10px, three cycles per project change,
  // mirroring the scroll-driven ruler on the reference folio.
  const wrapped = ((shift % 10) + 10) % 10;
  ticks.forEach((tick, index) => {
    const offset = (index - 7) * 10 - wrapped;
    const distance = Math.abs(offset);
    const width =
      distance <= 10
        ? tickWidth + (20 - tickWidth) * (distance / 10)
        : distance <= 20
          ? 20 + (16 - 20) * ((distance - 10) / 10)
          : 16;
    const fade =
      distance <= 10
        ? 1 - 0.6 * (distance / 10)
        : 0.4;
    const edge =
      distance <= 40 ? 1 : distance >= 46 ? 0 : (46 - distance) / 6;
    tick.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0) scaleX(${(width / tickWidth).toFixed(4)})`;
    tick.style.opacity = String(fade * edge);
  });
}

function animateOverlayTicks(direction = 1) {
  if (state.overlayTickRaf) {
    window.cancelAnimationFrame(state.overlayTickRaf);
    state.overlayTickRaf = 0;
  }
  if (reduceMotion.matches || !document.getElementById("projectOverlay")) {
    paintOverlayTicks(0);
    return;
  }
  const target = direction >= 0 ? 30 : -30;
  const duration = 900;
  const started = performance.now();
  const frame = (now) => {
    const progress = Math.min(1, (now - started) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    paintOverlayTicks(target * eased);
    if (progress < 1) {
      state.overlayTickRaf = window.requestAnimationFrame(frame);
    } else {
      state.overlayTickRaf = 0;
      paintOverlayTicks(0);
    }
  };
  state.overlayTickRaf = window.requestAnimationFrame(frame);
}

function paintOverlay(active, { animate = true } = {}) {
  const overlay = document.getElementById("projectOverlay");
  if (!overlay) return;
  const n = PROJECTS.length;
  if (!n) return;
  const normalized = ((active % n) + n) % n;
  const row = parseFloat(getComputedStyle(overlay).getPropertyValue("--ov-row")) || 32;
  const firstPaint = overlay.dataset.painted !== "1";
  if (firstPaint) overlay.classList.add("is-reset");

  overlay.querySelectorAll(".ov-item").forEach((item) => {
    const index = Number(item.dataset.projectIndex);
    let distance = index - normalized;
    if (distance > n / 2) distance -= n;
    if (distance < -n / 2) distance += n;
    const away = Math.abs(distance);
    const current = away === 0;
    const adjacent = away === 1;
    item.style.transform = `translate3d(0, ${(distance * row).toFixed(2)}px, 0) scale(${current ? 1 : 0.666667})`;
    item.style.opacity = current ? "1" : adjacent ? "0.6" : "0";
    item.classList.toggle("is-current", current);
    item.classList.toggle("is-adjacent", adjacent);
    item.setAttribute("aria-hidden", current ? "false" : "true");
    if (item.tagName === "A") item.tabIndex = current ? 0 : -1;
  });

  paintOverlaySlot(
    overlay.querySelector(".ov-index .ov-roll"),
    PROJECTS[normalized].n,
    animate && !firstPaint,
  );
  paintOverlaySlot(
    overlay.querySelector(".ov-year .ov-roll"),
    PROJECTS[normalized].year ?? "",
    animate && !firstPaint,
  );
  overlay.dataset.active = String(normalized);
  overlay.setAttribute("aria-hidden", "false");
  paintOverlayTicks(0);

  if (firstPaint) {
    overlay.dataset.painted = "1";
    void overlay.offsetWidth;
    overlay.classList.remove("is-reset");
  }
}

function paintSlides() {
  const slides = [...document.querySelectorAll(".hero-slide")];
  if (!slides.length) return;
  const n = slides.length;
  const active = ((state.index % n) + n) % n;
  slides.forEach((slide, i) => {
    const isActive = i === active;
    const isPrev = i === (active - 1 + n) % n;
    const isNext = i === (active + 1) % n;
    slide.classList.toggle("is-active", isActive);
    slide.classList.toggle("is-prev", isPrev);
    slide.classList.toggle("is-next", isNext);
    slide.classList.toggle("is-hidden", !isActive && !isPrev && !isNext);
    slide.setAttribute("aria-hidden", isActive ? "false" : "true");
  });
  paintOverlay(active);
}

function resetAutoAdvance() {
  window.clearTimeout(state.autoTimer);
  state.autoTimer = null;
}

/* The home deck introduces the selected work after the brand intro. It
   riffles through the covers for five seconds while the visitor stays on the
   stage, then the current card grows out to fill the whole right-hand box. */
function startHomeDeck() {
  const shellEl = document.querySelector(".site-shell");
  const deck = document.getElementById("homeDeck");
  if (!shellEl || !deck || state.route !== "home" || reduceMotion.matches) return false;
  const cards = [...deck.querySelectorAll(".home-deck__card")];
  if (!cards.length) return false;
  // Land back on the first project and spend five seconds on the stage.
  const totalSteps = cards.length * Math.max(1, Math.round(25 / cards.length));
  const stepMs = Math.round(5000 / totalSteps);
  let step = 0;
  const paint = () => {
    const front = step % cards.length;
    const back = (front + 1) % cards.length;
    cards.forEach((card, i) => {
      card.classList.toggle("is-front", i === front);
      card.classList.toggle("is-back", i === back);
      card.classList.toggle("is-out", i !== front && i !== back);
    });
  };
  shellEl.classList.add("is-decking");
  shellEl.classList.remove("is-revealed", "is-deck-expanding");
  deck.classList.remove("is-leaving", "is-expanding");
  deck.style.removeProperty("--deck-expand-scale");
  paint();
  state.orbitIntroStart = performance.now();
  state.deckTimer = window.setInterval(() => {
    if (state.route !== "home" || !document.body.contains(deck)) {
      finishHomeDeck(true);
      return;
    }
    step += 1;
    paint();
    if (step >= totalSteps) {
      window.clearInterval(state.deckTimer);
      state.deckTimer = 0;
      expandHomeDeck();
    }
  }, stepMs);
  return true;
}

/* After the five-second dwell, the front cover scales up over the whole
   stage. Other cards fade, the stage darkens like the hero image, and the
   real carousel takes over seamlessly when the cover fills the panel. */
function expandHomeDeck() {
  const shellEl = document.querySelector(".site-shell");
  const deck = document.getElementById("homeDeck");
  if (!shellEl || !deck || !shellEl.classList.contains("is-decking")) return;
  const front = deck.querySelector(".home-deck__card.is-front");
  if (!front || !deck.clientWidth || !deck.clientHeight || !front.offsetWidth || !front.offsetHeight) {
    finishHomeDeck();
    return;
  }
  const scale = Math.max(deck.clientWidth / front.offsetWidth, deck.clientHeight / front.offsetHeight);
  deck.style.setProperty("--deck-expand-scale", scale.toFixed(4));
  shellEl.classList.add("is-deck-expanding");
  deck.classList.add("is-expanding");
  state.deckOutTimer = window.setTimeout(() => {
    state.deckOutTimer = 0;
    finishHomeDeck();
  }, 1080);
}

function finishHomeDeck(aborted = false) {
  window.clearInterval(state.deckTimer);
  window.clearTimeout(state.deckOutTimer);
  state.deckTimer = 0;
  state.deckOutTimer = 0;
  const shellEl = document.querySelector(".site-shell");
  const deck = document.getElementById("homeDeck");
  if (!shellEl || !shellEl.classList.contains("is-decking")) return;
  const front = deck?.querySelector(".home-deck__card.is-front");
  const landedIndex = Number(front?.dataset.slide || 0);
  deck?.classList.remove("is-leaving", "is-expanding");
  deck?.style.removeProperty("--deck-expand-scale");
  if (aborted) {
    shellEl.classList.remove("is-decking", "is-deck-expanding");
    state.orbitIntroStart = 0;
    return;
  }
  if (state.index !== landedIndex) {
    state.index = landedIndex;
    paintSlides();
    resetAutoAdvance();
  }
  shellEl.classList.remove("is-decking", "is-deck-expanding");
  shellEl.classList.add("is-revealed", "is-from-deck");
  playRouteEntrance();
  refreshCursorMode();
}

function goToSlide(nextIndex) {
  if (state.route !== "home" || document.querySelector(".site-shell.is-decking")) return;
  const n = PROJECTS.length;
  const normalized = ((nextIndex % n) + n) % n;
  if (normalized === state.index) return;
  const direction = Math.sign(nextIndex - state.index) || 1;
  state.index = normalized;
  paintSlides();
  animateOverlayTicks(direction);
  resetAutoAdvance();
  animateOverlayLiquid();
}

/* ── Orbit clock ─────────────────────────────────────────────────────────── */

const ORBIT_SLOTS = 60;
const ORBIT_STEP_DEG = 360 / ORBIT_SLOTS;
const clockNumberFormat = new Intl.DateTimeFormat("en-GB", {
  timeZone: PROFILE.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const smoothStep = (edge0, edge1, value) => {
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};
const easeOutQuart = (value) => 1 - Math.pow(1 - clamp01(value), 4);
const easeInOutCubic = (value) => {
  const t = clamp01(value);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const smoothOrbitUnit = (value) => 0.92 * easeInOutCubic(Math.pow(value, 1.25)) + 0.08 * value;

function orbitClockTime(nowSeconds) {
  // Same eased time base as the reference: the seconds ring advances
  // continuously instead of holding still and jumping at a minute boundary.
  const shifted = nowSeconds + 0.6;
  const base = Math.floor(shifted);
  return base + smoothOrbitUnit(shifted - base);
}

function orbitGeometry(width, height) {
  // Reference geometry: a circular 60-slot ring with a 10–12px mono label,
  // sized from the available orbit area.
  const weight = 0.64;
  const half = Math.min(width, height) / 2;
  let fit = half * 0.92 * weight;
  for (let pass = 0; pass < 2; pass += 1) {
    const gap = Math.max(10, fit * 0.038) * 1.2;
    const needed = fit * 1.01 + 4 + gap + 1;
    if (needed > half) fit *= half / needed;
  }
  const lineRadius = Math.hypot(1.2, 0.7);
  const radius = Math.min(
    half - (12 * 1.2) / 2,
    Math.max(
      fit * 1.01 + 4 + 12 * 0.6,
      (lineRadius * 12 + 5) / (2 * Math.sin(Math.PI / ORBIT_SLOTS)),
    ),
  );
  const fontSize = Math.max(
    10,
    Math.min(12, (2 * radius * Math.sin(Math.PI / ORBIT_SLOTS)) / (lineRadius + 0.8)),
  );
  return { radius, fontSize };
}

function clockCharsMarkup(text) {
  return [...text]
    .map((ch) => {
      const char = ch === " " ? "\u00a0" : ch;
      return `<span class="orbit-ch${ch === ":" ? " is-colon" : ""}"><span class="orbit-ch-in">${char}</span></span>`;
    })
    .join("");
}

function paintClockText(clock, text, animate) {
  const chars = [...text];
  const existing = [...clock.children].filter((el) => el.classList.contains("orbit-ch"));
  const canAnimate =
    animate &&
    !document.hidden &&
    !reduceMotion.matches &&
    typeof Element.prototype.animate === "function";
  if (existing.length !== chars.length) {
    clock.innerHTML = clockCharsMarkup(text);
    if (canAnimate) {
      clock.querySelectorAll(".orbit-ch-in").forEach((inner, index) => {
        inner.animate(
          [{ transform: "translateY(120%)" }, { transform: "translateY(0)" }],
          {
            duration: 620,
            delay: index * 50,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)",
            fill: "backwards",
          },
        );
      });
    }
    return;
  }
  let order = 0;
  chars.forEach((ch, index) => {
    const mask = existing[index];
    const next = ch === " " ? "\u00a0" : ch;
    const current = [...mask.querySelectorAll(".orbit-ch-in:not(.is-old)")].pop();
    if (!current) {
      // Defensive: never leave a slot empty or stacked after an interrupted roll.
      mask.replaceChildren();
      const replacement = document.createElement("span");
      replacement.className = "orbit-ch-in";
      replacement.textContent = next;
      mask.appendChild(replacement);
      return;
    }
    mask.querySelectorAll(".orbit-ch-in.is-old").forEach((el) => el.remove());
    if (current.textContent === next) return;
    if (!canAnimate) {
      current.textContent = next;
      current.classList.remove("is-old");
      current.style.position = "";
      current.style.left = "";
      current.style.top = "";
      return;
    }
    const delay = order * 50;
    order += 1;
    const easing = "cubic-bezier(0.16, 1, 0.3, 1)";
    const old = current;
    old.classList.add("is-old");
    // Take the outgoing digit out of flow inline as well as by class so a
    // paused tab can never paint the old and new digits side by side.
    old.style.position = "absolute";
    old.style.left = "0";
    old.style.top = "0";
    old.setAttribute("aria-hidden", "true");
    void mask.offsetWidth;
    const outAnimation = old.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-120%)" }],
      { duration: 620, delay, easing, fill: "forwards" },
    );
    const removeOld = () => {
      if (old.isConnected) old.remove();
    };
    if (outAnimation.finished && typeof outAnimation.finished.then === "function") {
      outAnimation.finished.then(removeOld, removeOld);
    }
    window.setTimeout(removeOld, 1300 + delay);
    const incoming = document.createElement("span");
    incoming.className = "orbit-ch-in";
    incoming.textContent = next;
    mask.appendChild(incoming);
    incoming.animate(
      [{ transform: "translateY(120%)" }, { transform: "translateY(0)" }],
      { duration: 620, delay, easing, fill: "backwards" },
    );
  });
}

function updateClock() {
  if (state.route !== "home") return;
  const clock = document.getElementById("orbitClock");
  if (!clock) return;
  const now = new Date();
  const parts = clockNumberFormat.formatToParts(now);
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const hour = value.hour || "00";
  const minute = value.minute || "00";
  const key = `${hour}:${minute}`;
  if (clock.dataset.key === key) return;
  const first = !clock.dataset.key;
  const freshMinute = now.getTime() % 60000 < 1500;
  clock.dataset.key = key;
  paintClockText(clock, `${hour} : ${minute}`, !first && freshMinute);
  clock.setAttribute("aria-label", `Local time in Dubai: ${hour}:${minute}`);
}

function startOrbitClock() {
  const wrap = document.getElementById("orbitWrap");
  const canvas = document.getElementById("orbitCanvas");
  const labelHost = document.getElementById("orbitLabels");
  if (!wrap || !canvas || !labelHost) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  labelHost.replaceChildren();
  const labelEls = Array.from({ length: ORBIT_SLOTS }, (_, slot) => {
    const el = document.createElement("span");
    el.className = "orbit-label";
    el.textContent = pad2(slot);
    el.style.display = "none";
    labelHost.appendChild(el);
    return el;
  });
  let width = 0;
  let height = 0;
  let dpr = 1;
  let lastFrame = 0;
  const lineStates = new Map();
  const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0, active: false };
  const introScatter = labelEls.map((_, slot) => ({
    angle: (((slot * 137.508 + 31) % 360) * Math.PI) / 180,
    radius: 0.17 + ((slot * 37) % 23) / 38,
    delay: (((slot * 13) % 17) / 17) * 0.36,
  }));

  const resize = () => {
    const rect = wrap.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    if (width < 2 || height < 2) return;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * dpr);
    const pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const handlePointerMove = (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = wrap.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (pointer.active) {
      pointer.vx = x - pointer.x;
      pointer.vy = y - pointer.y;
    }
    pointer.x = x;
    pointer.y = y;
    pointer.active = true;
  };
  const handlePointerLeave = () => {
    pointer.active = false;
    pointer.vx = 0;
    pointer.vy = 0;
  };
  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.addEventListener("pointerleave", handlePointerLeave);
  state.orbitCleanup.push(() => window.removeEventListener("pointermove", handlePointerMove));
  state.orbitCleanup.push(() => document.removeEventListener("pointerleave", handlePointerLeave));

  const accentColor = [255, 86, 16, 1];
  const blendColor = (from, to, mix) =>
    `rgba(${Math.round(from[0] + (to[0] - from[0]) * mix)}, ${Math.round(
      from[1] + (to[1] - from[1]) * mix,
    )}, ${Math.round(from[2] + (to[2] - from[2]) * mix)}, ${(
      from[3] +
      (to[3] - from[3]) * mix
    ).toFixed(3)})`;
  const stringPhysics = {
    stiffness: 140,
    damping: 14,
    inertia: 1.2,
    pluck: 260,
    windAmp: 18,
    mouseRadius: 250,
    mouseForce: 2400,
    maxBend: 60,
  };

  const frame = () => {
    if (state.route !== "home" || !wrap.isConnected) return;
    state.orbitRaf = window.requestAnimationFrame(frame);
    const rect = wrap.getBoundingClientRect();
    if (rect.width !== width || rect.height !== height) resize();
    if (width < 2 || height < 2) return;

    const perfNow = performance.now();
    const delta = lastFrame ? Math.min(0.033, (perfNow - lastFrame) / 1000) : 1 / 60;
    lastFrame = perfNow;
    const now = Date.now() / 1000;
    const minuteStart = Math.floor(now / 60) * 60;
    const currentSecond = Math.floor(now) - minuteStart;
    const fraction = now - Math.floor(now);
    const reduced = reduceMotion.matches;
    const smoothTime = reduced ? Math.floor(now) + 1 : orbitClockTime(now);
    const { radius, fontSize } = orbitGeometry(width, height);
    const introElapsed = state.orbitIntroStart ? (perfNow - state.orbitIntroStart) / 1000 : 99;
    const introActive = introElapsed >= 0 && introElapsed < 1.95;
    if (state.orbitIntroStart && !introActive) state.orbitIntroStart = 0;
    wrap.style.setProperty("--orbit-fs", `${fontSize.toFixed(2)}px`);
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;
    const bodyColor = state.inverted ? [26, 9, 2, 0.6] : [254, 243, 238, 0.6];
    const bodyLine = state.inverted ? "#1a0902" : "#fef3ee";
    const labelLineRadius = Math.max(0, radius - fontSize * 0.6 - 6);
    const usedLineIds = new Set();
    ctx.lineCap = "round";

    for (let slot = 0; slot < ORBIT_SLOTS; slot += 1) {
      const el = labelEls[slot];
      if (!introActive && slot > currentSecond) {
        if (el.style.display !== "none") el.style.display = "none";
        continue;
      }
      if (el.style.display === "none") el.style.display = "";

      const angleDeg = 180 - ORBIT_STEP_DEG * (smoothTime - (minuteStart + slot + 1));
      const finalAngle = (angleDeg * Math.PI) / 180;
      let angle = finalAngle;
      const isCurrent = slot === currentSecond;
      const entering = isCurrent && !reduced && fraction < 0.45;
      let labelRadius = radius;
      let opacity = 1;
      let blur = 0;
      let color = "";
      let lineScale = 1;

      if (introActive) {
        // The orbit first appears as a loose cloud of numbers and winds into
        // its ring while the home deck is riffled into place.
        const scatter = introScatter[slot];
        const settle = easeOutQuart(clamp01((introElapsed - scatter.delay) / 1.24));
        let delta = finalAngle - scatter.angle;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        angle = scatter.angle + delta * settle;
        labelRadius = radius * (scatter.radius + (1 - scatter.radius) * settle);
        lineScale = 0.22 + 0.78 * settle;
        opacity = smoothStep(0, 0.13, introElapsed);
        blur = 1.7 * (1 - settle);
        color = blendColor(accentColor, bodyColor, settle);
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
        el.style.color = color;
      } else if (entering) {
        const enterProgress = easeOutQuart(fraction / 0.45);
        labelRadius = radius * (1 + 0.254 * (1 - enterProgress));
        lineScale = enterProgress;
        opacity = smoothStep(0, 0.1, fraction);
        blur = 1.5 * (1 - enterProgress);
        color = blendColor(accentColor, bodyColor, smoothStep(0.1, 0.28, fraction));
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
        el.style.color = color;
      } else {
        el.style.opacity = "";
        el.style.filter = "";
        el.style.color = "";
      }
      el.dataset.current = isCurrent ? "1" : "0";

      const x = cx + Math.cos(angle) * labelRadius;
      const y = cy - Math.sin(angle) * labelRadius;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -50%)`;

      // A fan of plucked strings. Wind, spring inertia and the newest line's
      // entry keep each line gently wiggling like the reference.
      const tx = cx + Math.cos(angle) * labelLineRadius * lineScale;
      const ty = cy - Math.sin(angle) * labelLineRadius * lineScale;
      const lineId = minuteStart + slot;
      usedLineIds.add(lineId);
      let string = lineStates.get(lineId);
      if (!string) {
        string = {
          bend: 0,
          vel: 0,
          px: tx,
          py: ty,
          seen: false,
          phase: Math.random() * Math.PI * 2,
          period: 5 + Math.random() * 6,
          pluckDir: Math.random() < 0.5 ? -1 : 1,
        };
        lineStates.set(lineId, string);
      }
      const segmentX = tx - cx;
      const segmentY = ty - cy;
      const segmentLength = Math.max(1, Math.hypot(segmentX, segmentY));
      const unitX = segmentX / segmentLength;
      const unitY = segmentY / segmentLength;
      if (!reduced) {
        if (string.seen) {
          string.bend -=
            ((tx - string.px) * -unitY + (ty - string.py) * unitX) *
            0.5 *
            stringPhysics.inertia;
        }
        if (!string.seen && entering) {
          string.vel += stringPhysics.pluck * string.pluckDir;
        }
        string.seen = true;
        const wind =
          Math.sin((now / string.period) * Math.PI * 2 + string.phase) *
          stringPhysics.windAmp;
        if (pointer.active) {
          const squaredLength = segmentX * segmentX + segmentY * segmentY || 1;
          const along = clamp01(
            ((pointer.x - cx) * segmentX + (pointer.y - cy) * segmentY) / squaredLength,
          );
          const nearestX = cx + segmentX * along;
          const nearestY = cy + segmentY * along;
          const distance = Math.hypot(pointer.x - nearestX, pointer.y - nearestY);
          if (distance < stringPhysics.mouseRadius) {
            const proximity =
              Math.pow(1 - distance / stringPhysics.mouseRadius, 1.7) * Math.sin(Math.PI * along);
            const side =
              Math.sign((pointer.x - nearestX) * -unitY + (pointer.y - nearestY) * unitX) || 1;
            const energy = Math.min(2.2, 0.4 + Math.hypot(pointer.vx, pointer.vy) * 0.08);
            string.vel -=
              side * proximity * stringPhysics.mouseForce * energy * delta;
          }
        }
        const acceleration =
          -stringPhysics.stiffness * (string.bend - wind) - stringPhysics.damping * string.vel;
        string.vel += acceleration * delta;
        string.bend = Math.max(
          -stringPhysics.maxBend,
          Math.min(stringPhysics.maxBend, string.bend + string.vel * delta),
        );
      } else {
        string.bend = 0;
        string.vel = 0;
        string.seen = true;
      }
      string.px = tx;
      string.py = ty;

      const controlX = (cx + tx) / 2 + -unitY * string.bend * 2;
      const controlY = (cy + ty) / 2 + unitX * string.bend * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.quadraticCurveTo(controlX, controlY, tx, ty);
      ctx.strokeStyle = isCurrent ? "#ff5610" : bodyLine;
      ctx.globalAlpha = isCurrent ? 0.68 : 0.125;
      ctx.lineWidth = isCurrent ? 1 : 0.85;
      ctx.stroke();
    }
    for (const lineId of lineStates.keys()) {
      if (!usedLineIds.has(lineId)) lineStates.delete(lineId);
    }
    pointer.vx *= 0.85;
    pointer.vy *= 0.85;
    ctx.globalAlpha = 1;
  };

  resize();
  state.orbitRaf = window.requestAnimationFrame(frame);
}

function setupHome() {
  state.index = 0;
  paintSlides();
  resetAutoAdvance();
  updateClock();
  state.timers.push(window.setInterval(updateClock, 250));
  startOrbitClock();

  const resizeOverlay = () => {
    if (state.overlayTickRaf) {
      window.cancelAnimationFrame(state.overlayTickRaf);
      state.overlayTickRaf = 0;
    }
    paintOverlay(state.index, { animate: false });
  };
  window.addEventListener("resize", resizeOverlay);
  state.routeMotionCleanup.push(() => window.removeEventListener("resize", resizeOverlay));

  const carousel = document.getElementById("carousel");
  if (carousel) {
    carousel.addEventListener("mouseenter", () => window.clearTimeout(state.autoTimer));
    carousel.addEventListener("mouseleave", resetAutoAdvance);
    carousel.addEventListener("focusin", () => window.clearTimeout(state.autoTimer));
    carousel.addEventListener("focusout", resetAutoAdvance);
    carousel.addEventListener(
      "wheel",
      (event) => {
        if (window.innerWidth <= 900) return;
        event.preventDefault();
        const now = performance.now();
        if (now - state.wheelLock < 900) return;
        if (Math.abs(event.deltaY) < 12) return;
        state.wheelLock = now;
        goToSlide(state.index + (event.deltaY > 0 ? 1 : -1));
      },
      { passive: false },
    );
    carousel.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse") return;
      state.touchStart = { x: event.clientX, y: event.clientY, t: performance.now() };
    });
    carousel.addEventListener("pointerup", (event) => {
      if (!state.touchStart) return;
      const dx = event.clientX - state.touchStart.x;
      const dy = event.clientY - state.touchStart.y;
      state.touchStart = null;
      if (Math.abs(dy) > 36 && Math.abs(dy) > Math.abs(dx) * 1.15) {
        goToSlide(state.index + (dy < 0 ? 1 : -1));
      }
    });
  }
}

/* ── About ───────────────────────────────────────────────────────────────── */

function aboutRoll() {
  const prints = ["jr-design", "sarad-lash-academy", "nordic-home-healthcare", "al-kabayel", "office-inspirations", "hazar"]
    .map(projectBySlug).filter(Boolean);
  const loading = window.innerWidth <= 900 ? "lazy" : "eager";
  return `
    <div class="about-roll" role="region" aria-label="Selected project photos" tabindex="0" style="--prints:${prints.length}">
      <div class="about-stage">
        <svg class="arc-copy about-arc" viewBox="0 0 600 784" role="img" aria-label="Beyond the pixels — about Zayne Mundo">
          <defs>
            <path id="about-arc-path" d="M75 955 A790 790 0 0 1 865 165"/>
            <linearGradient id="about-fade" gradientUnits="userSpaceOnUse" x1="0" y1="735" x2="660" y2="75">
              <stop offset=".06" stop-opacity="0"/>
              <stop offset=".16"/>
              <stop offset=".37"/>
              <stop offset=".63" stop-opacity=".65"/>
              <stop offset=".8" stop-opacity=".34"/>
              <stop offset=".87" stop-opacity="0"/>
            </linearGradient>
            <mask id="about-window" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="784">
              <rect width="600" height="784" fill="url(#about-fade)"/>
            </mask>
          </defs>
          <g mask="url(#about-window)">
            <g class="about-wheel" fill="currentColor" font-size="100" text-anchor="middle">
              <text>
                <textPath href="#about-arc-path" startOffset="50%" textLength="602" lengthAdjust="spacingAndGlyphs">Beyond the pixels<tspan class="arc-accent">.</tspan></textPath>
              </text>
              <text transform="rotate(-270 865 955)">
                <textPath href="#about-arc-path" startOffset="50%" textLength="602" lengthAdjust="spacingAndGlyphs">${escapeHtml(PROFILE.name)}<tspan class="arc-accent">.</tspan></textPath>
              </text>
            </g>
          </g>
        </svg>
        <div class="about-prints">
          ${prints.map((project) => `
            <img class="about-print" src="${project.heroSm}" alt="${escapeHtml(project.title)} — ${escapeHtml(project.heroAlt)}"
                 width="640" height="800" loading="${loading}" decoding="async" draggable="false">
          `).join("")}
        </div>
      </div>
    </div>`;
}

function renderAbout() {
  const experience = [
    { period: "2025 — Now", role: "Graphic Designer · Assistant Marketing", org: "Office Inspirations" },
    { period: "2025 — Now", role: "Founder · Product Designer · Developer", org: "Corez.pro" },
    { period: "2024", role: "Digital Marketing · Designer", org: "Nordic Home Healthcare" },
    { period: "2023 — 24", role: "Graphic Designer & Web Developer", org: "Media OnClick FZ LLC" },
  ];
  const impact = [
    { value: "+640%", label: "Account visibility growth at Office Inspirations" },
    { value: "+146%", label: "Website visibility growth" },
    { value: "35 → 68%", label: "Follower-driven engagement" },
    { value: "100+", label: "Posts, sites and brand assets shipped" },
  ];
  const toolkit = ["Graphic design", "2D illustration", "Brand identity", "Mockups", "Figma", "Adobe Photoshop", "Adobe Illustrator", "Adobe Premiere Pro", "HTML5", "CSS3", "JavaScript", "PHP", "WordPress", "SEO", "Social campaigns"];
  const right = `
    <div class="page-scroll" role="region" aria-label="Biography and experience" tabindex="0">
      <div class="about-page">
        <div class="about-heading"><h1>A bit more<br>about myself</h1></div>
        <div class="about-row">
          <div class="about-label">Info</div>
          <div class="about-body">
            <p>Hi, I'm Zayne — a graphic designer and web developer based in Dubai. I design the visual side of a brand: identities, 2D illustration, mockups and social campaigns. Then I build the websites that hold it together.</p>
            <p>I'm currently a graphic designer at Office Inspirations and the founder of Corez.pro. My work sits where visual craft meets measurable growth: understand the audience, design for the platform the work will live on, then follow the analytics so the work earns attention.</p>
            <figure class="about-portrait">
              <img src="/portrait.jpg" width="1600" height="1066" alt="Black-and-white portrait of Zayne Mundo wearing glasses and looking to the right" loading="lazy" decoding="async">
              <canvas class="about-cloth" aria-hidden="true"></canvas>
            </figure>
          </div>
        </div>
        <div class="about-row">
          <div class="about-label">Experiences</div>
          <div class="about-body">
            <ol class="experience-list">
              ${experience.map((item) => `<li class="experience-item"><span class="experience-period">${item.period}</span><span><span class="experience-role">${item.role}</span><span class="experience-org">${item.org}</span></span></li>`).join("")}
            </ol>
          </div>
        </div>
        <div class="about-row">
          <div class="about-label">Impact</div>
          <div class="about-body">
            <div class="about-impact">
              ${impact.map((item) => `<div class="impact-row"><strong>${item.value}</strong><span>${item.label}</span></div>`).join("")}
            </div>
          </div>
        </div>
        <div class="about-row">
          <div class="about-label">Education</div>
          <div class="about-body">
            <p><strong style="font-weight:600;color:var(--ink-bright)">BSc (Hons) Creative Computing</strong><br>Bath Spa University · 2020 — 2023</p>
          </div>
        </div>
        <div class="about-row">
          <div class="about-label">Toolkit</div>
          <div class="about-body">
            <ul class="tag-list">${toolkit.map((item) => `<li>${item}</li>`).join("")}</ul>
            <div class="about-links">
              <a class="about-link" href="mailto:${PROFILE.email}">Email me <span aria-hidden="true">↗</span></a>
              <a class="about-link" href="tel:+971508059968">Call +971 50 805 9968 <span aria-hidden="true">↗</span></a>
              <a class="about-link" href="${PROFILE.linkedin}" target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
              <a class="about-link" href="/docs/zayne-mundo-cv.pdf" download>Download CV <span aria-hidden="true">↗</span></a>
              <a class="about-link" href="/insights" data-native>Insights <span aria-hidden="true">↗</span></a>
              <a class="about-link" href="${PROFILE.corez}" target="_blank" rel="noreferrer">Corez.pro <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  return shell("about", leftPanel("about", aboutRoll(), null), right);
}

/* ── Playground ──────────────────────────────────────────────────────────── */

const PLAYGROUND_COPY = "Away from the brief: offcuts, alternate directions and visual notes from the studio. Some became work. Some stayed play.";
const PLAYGROUND_FEATURED = new Set([6, 13]);

function playgroundIntro(extraClass, titleTag = "h1") {
  const count = String(GALLERY.length).padStart(2, "0");
  const cells = Array.from({ length: 20 }, (_, i) => `<span>${i % 10}</span>`).join("");
  const odometer = [...count]
    .map(
      (digit, i) =>
        `<span class="odo-digit" aria-hidden="true"><span class="odo-sizer">${digit}</span><span class="odo-strip" style="--odo-target:${10 + Number(digit)};--odo-delay:${i * 130}ms">${cells}</span></span>`,
    )
    .join("");
  return `
    <div class="playground-intro ${extraClass}">
      <${titleTag} class="playground-title">Playground</${titleTag}>
      <p class="playground-lede">${PLAYGROUND_COPY}</p>
      <p class="playground-count"><span class="sr-only">${GALLERY.length} experiments</span><span class="odometer" aria-hidden="true">${odometer}</span></p>
    </div>`;
}

function renderPlayground() {
  const tiles = GALLERY.map((item, i) => {
    const feature = PLAYGROUND_FEATURED.has(i) ? " gallery-item--feature" : "";
    return `
      <button class="gallery-item${feature}" type="button" data-gallery-index="${i}" aria-label="Open image: ${escapeHtml(item.title)} — ${escapeHtml(item.caption)}">
        <span class="gallery-frame"><img src="/assets/gallery/${item.file}" alt="${escapeHtml(item.title)} — ${escapeHtml(item.caption)}" loading="lazy" decoding="async"></span>
        <span class="gallery-caption"><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.caption)}</span></span>
      </button>`;
  }).join("");
  const right = `
    <div class="page-scroll">
      <div class="playground-page">
        ${playgroundIntro("playground-intro--mobile", "p")}
        <div class="gallery" id="gallery" aria-label="Studio experiments">${tiles}</div>
      </div>
    </div>`;
  return shell("playground", leftPanel("playground", playgroundIntro("playground-intro--desktop"), null), right);
}

/* ── Insights ────────────────────────────────────────────────────────────── */

const INSIGHTS_API = "/api/insights";
const HOOK_ESSAY = "the-best-hook-depends-on-what-the-buyer-already-knows";

/** Cover art for an article. Posts without an entry get a type-only feature. */
const INSIGHT_ART = {
  [HOOK_ESSAY]: {
    src: "/assets/media/hero-hooks.webp",
    srcset: "/assets/media/hero-hooks-sm.webp 640w, /assets/media/hero-hooks.webp 1440w",
    alt: "A ribbed orange question mark with a polished chrome sphere for its dot",
  },
};

const insightHref = (slug) => `/insights/${encodeURIComponent(slug)}`;

function insightDateLine(post) {
  return [post.dateFormatted, post.readTime]
    .filter(Boolean)
    .map((item) => escapeHtml(item))
    .join(" &middot; ");
}

function insightFeature(post) {
  const art = INSIGHT_ART[post.slug] || null;
  const label = post.featured ? "Featured essay" : "Latest essay";
  return `
    <article class="insight-feature${art ? "" : " insight-feature--no-art"}">
      <a class="insight-feature__link" href="${insightHref(post.slug)}" aria-label="Read ${escapeHtml(post.title)}">
        <div class="insight-feature__body">
          <div class="insight-feature__meta">
            <span class="insight-flag">${label}</span>
            ${post.category ? `<span>${escapeHtml(post.category)}</span>` : ""}
          </div>
          <h2>${escapeHtml(post.title)}</h2>
          ${post.excerpt ? `<p class="insight-feature__excerpt">${escapeHtml(post.excerpt)}</p>` : ""}
        </div>
        ${art ? `
        <figure class="insight-feature__media">
          <img src="${art.src}" srcset="${art.srcset}" sizes="(max-width: 900px) calc(100vw - 32px), 50vw" alt="${escapeHtml(art.alt)}" loading="eager" fetchpriority="high" decoding="async">
        </figure>` : ""}
        <div class="insight-feature__foot">
          <span class="insight-date">${insightDateLine(post)}</span>
          <span class="insight-readmore">Read the essay <span class="insight-arrow" aria-hidden="true">&rarr;</span></span>
        </div>
      </a>
    </article>`;
}

function insightRow(post, index) {
  return `
    <article class="insight-row">
      <a class="insight-row__link" href="${insightHref(post.slug)}" aria-label="Read ${escapeHtml(post.title)}">
        <span class="insight-row__num" aria-hidden="true">${pad2(index + 2)}</span>
        <span class="insight-row__body">
          <span class="insight-row__meta">
            ${post.category ? `<span class="insight-flag">${escapeHtml(post.category)}</span>` : ""}
            ${post.dateFormatted ? `<span>${escapeHtml(post.dateFormatted)}</span>` : ""}
            ${post.readTime ? `<span>${escapeHtml(post.readTime)}</span>` : ""}
          </span>
          <strong class="insight-row__title">${escapeHtml(post.title)}</strong>
          ${post.excerpt ? `<span class="insight-row__excerpt">${escapeHtml(post.excerpt)}</span>` : ""}
        </span>
        <span class="insight-row__arrow" aria-hidden="true">&rarr;</span>
      </a>
    </article>`;
}

function renderInsights(data) {
  const posts = Array.isArray(data.posts) ? data.posts : [];
  const featured = posts.find((post) => post.featured) || posts[0];
  if (!featured) return renderNotFound();
  const rest = posts.filter((post) => post !== featured);
  const heading = data.heading || "Insights";
  const intro = data.intro || "Notes on design, creative strategy, and the web.";
  const right = `
    <div class="page-scroll">
      <section class="insights-page" aria-labelledby="insights-title">
        <header class="insights-head">
          <div class="insights-head__meta">
            <span>Journal</span>
            <span>${pad2(posts.length)} ${posts.length === 1 ? "essay" : "essays"}</span>
          </div>
          <h1 class="insights-title" id="insights-title">${escapeHtml(heading)}</h1>
          <p class="insights-intro">${escapeHtml(intro)}</p>
        </header>
        ${insightFeature(featured)}
        ${rest.length ? `
        <section class="insights-more" aria-label="More writing">
          <div class="insights-more__head"><span>More writing</span><span>${pad2(rest.length)}</span></div>
          ${rest.map(insightRow).join("")}
        </section>` : ""}
      </section>
    </div>`;
  return shell("insights", leftPanel("insights", curvedCopy("insights-arc", "In other words.", "Insights - notes from the studio")), right);
}

function renderInsightArticle(post, posts) {
  const art = INSIGHT_ART[post.slug] || null;
  const listing = Array.isArray(posts) ? posts : [];
  const index = listing.findIndex((item) => item.slug === post.slug);
  const newer = index > 0 ? listing[index - 1] : null;
  const older = index >= 0 && index < listing.length - 1 ? listing[index + 1] : null;
  const right = `
    <div class="page-scroll">
      <article class="insight-article">
        <header class="insight-article__head">
          <a class="insight-back" href="/insights">&larr; All insights</a>
          <div class="insight-article__meta">
            ${post.category ? `<span class="insight-flag">${escapeHtml(post.category)}</span>` : ""}
            ${post.dateFormatted ? `<span>${escapeHtml(post.dateFormatted)}</span>` : ""}
            ${post.readTime ? `<span>${escapeHtml(post.readTime)}</span>` : ""}
          </div>
          <h1>${escapeHtml(post.title)}</h1>
          ${post.excerpt ? `<p class="insight-article__dek">${escapeHtml(post.excerpt)}</p>` : ""}
        </header>
        ${art ? `
        <figure class="insight-cover">
          <img src="${art.src}" srcset="${art.srcset}" sizes="(max-width: 900px) calc(100vw - 32px), 700px" alt="${escapeHtml(art.alt)}" loading="eager" fetchpriority="high" decoding="async">
        </figure>` : ""}
        <div class="insight-body">
          ${post.contentHtml || ""}
        </div>
        <footer class="insight-article__foot">
          <div class="insight-byline">
            <span class="insight-flag">Written by</span>
            <strong>Zayne Mundo</strong>
          </div>
          <a class="insight-back" href="/insights">Back to all insights &rarr;</a>
        </footer>
        ${(newer || older) ? `
        <nav class="insight-pager" aria-label="More insights">
          ${newer ? `<a class="insight-pager__link" href="${insightHref(newer.slug)}"><span>Newer</span><strong>${escapeHtml(newer.title)}</strong></a>` : "<span></span>"}
          ${older ? `<a class="insight-pager__link insight-pager__link--next" href="${insightHref(older.slug)}"><span>Older</span><strong>${escapeHtml(older.title)}</strong></a>` : "<span></span>"}
        </nav>` : ""}
      </article>
    </div>`;
  return shell("article", leftPanel("article", curvedCopy("insights-arc", "In other words.", "Insights - notes from the studio")), right);
}

async function fetchInsightsData() {
  const response = await fetch(INSIGHTS_API, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Insights request failed (${response.status})`);
  return response.json();
}

async function fetchInsightArticle(slug) {
  const response = await fetch(`${INSIGHTS_API}/${encodeURIComponent(slug)}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Insight request failed (${response.status})`);
  return response.json();
}

function setInsightStructuredData(post) {
  const id = "insight-structured-data";
  const existing = document.getElementById(id);
  if (!post) {
    existing?.remove();
    return;
  }
  const origin = window.location.origin;
  const url = `${origin}${window.location.pathname}`;
  const art = INSIGHT_ART[post.slug];
  const image = art ? `${origin}${art.src}` : `${origin}/opengraph-image`;
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      articleSection: post.category,
      datePublished: post.date,
      dateModified: post.updatedAt,
      author: { "@type": "Person", name: "Zayne Mundo", url: origin },
      publisher: { "@type": "Person", name: "Zayne Mundo", url: origin },
      image,
      url,
      mainEntityOfPage: url,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: origin },
        { "@type": "ListItem", position: 2, name: "Insights", item: `${origin}/insights` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];
  const script = existing || document.createElement("script");
  script.id = id;
  script.type = "application/ld+json";
  script.textContent = JSON.stringify(data).replace(/</g, "\\u003c");
  if (!existing) document.head.appendChild(script);
}

/* ── Project detail ──────────────────────────────────────────────────────── */

function projectArt(item, featured = false) {
  return `
    <figure class="project-art${featured ? " project-hero" : ""}">
      <button type="button" class="project-art__open" data-artwork="${escapeHtml(item.caption)}" aria-label="Enlarge ${escapeHtml(item.caption)}">
        <img src="${escapeHtml(item.src)}" width="${item.width}" height="${item.height}" alt="${escapeHtml(item.alt)}" ${featured ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      </button>
      <figcaption>${escapeHtml(item.caption)}</figcaption>
    </figure>`;
}

function renderProject(project) {
  const idx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const next = PROJECTS[(idx + 1) % PROJECTS.length];
  const leftContent = `
    <div class="project-left-art">
      <h1 class="pl-project-title">${escapeHtml(project.title)}</h1>
      <div class="pl-project-details">
        <div class="pl-project-row is-description">
          <span class="pl-project-label">Info</span>
          <p>${escapeHtml(project.tagline)}</p>
        </div>
        <div class="project-info-divider" aria-hidden="true"></div>
        ${project.year ? `<div class="pl-project-row">
          <span class="pl-project-label">Year</span>
          <p>${escapeHtml(project.year)}</p>
        </div>` : ""}
        <div class="pl-project-row">
          <span class="pl-project-label">Category</span>
          <p>${escapeHtml(project.category)}</p>
        </div>
        <div class="pl-project-row">
          <span class="pl-project-label">Client</span>
          <p>${escapeHtml(project.client)}</p>
        </div>
        <div class="pl-project-row">
          <span class="pl-project-label">Role</span>
          <p>${escapeHtml(project.role)}</p>
        </div>
      </div>
    </div>`;
  const sections = project.sections
    .map(
      (section, i) => `
      <section class="project-section">
        <div class="project-section__label">${pad2(i + 1)} / ${escapeHtml(section.label)}</div>
        <div>
          <h2>${escapeHtml(section.heading)}</h2>
          <p>${escapeHtml(section.text)}</p>
        </div>
        ${section.images ? `<div class="project-images">${section.images.map((item) => projectArt(item)).join("")}</div>` : ""}
      </section>`,
    )
    .join("");
  const right = `
    <div class="page-scroll">
      <article class="project-page" style="--project-accent:${project.accent}">
        <header class="project-mobile-head">
          <a class="project-back" href="/">← Back to selected work</a>
          <div class="project-meta-top">
            <span class="accent">${project.n} / ${escapeHtml(project.category)}</span>
            ${project.year ? `<span>${escapeHtml(project.year)}</span>` : ""}
            <span>${escapeHtml(project.client)}</span>
          </div>
          <h1>${escapeHtml(project.title)}</h1>
          <p class="project-tagline">${escapeHtml(project.tagline)}</p>
        </header>
        <div class="project-body">
          <div class="project-hero-full">
            ${project.models ? modelViewer(project, escapeHtml) : projectArt(project.feature, true)}
          </div>
          <p class="project-intro">${escapeHtml(project.intro)}</p>
          ${project.impact ? `<div class="project-impact">
            ${project.impact.map((item) => `<div class="project-impact__item"><strong>${escapeHtml(item.value)}</strong><span>${escapeHtml(item.label)}</span></div>`).join("")}
          </div>` : ""}
          <div class="project-story">${sections}</div>
          <div class="project-details">
            <h2 class="project-section__label">Project details</h2>
            <dl class="project-facts">
              ${project.facts.map((fact) => `<div class="project-fact"><dt>${escapeHtml(fact.label)}</dt><dd>${escapeHtml(fact.value)}</dd></div>`).join("")}
              <div class="project-fact">
                <dt>Toolkit</dt>
                <dd><ul class="project-tools">${project.tools.map((tool) => `<li>${escapeHtml(tool)}</li>`).join("")}</ul></dd>
              </div>
            </dl>
          </div>
          <footer class="project-footer">
            ${project.link ? `<a class="project-link" href="${escapeHtml(project.link.href)}" target="_blank" rel="noreferrer">${escapeHtml(project.link.label)} <span aria-hidden="true">↗</span></a>` : `<span></span>`}
            <a class="project-next" href="/work/${next.slug}"><small>Next project — ${next.n}</small><strong>${escapeHtml(next.title)} →</strong></a>
          </footer>
        </div>
      </article>
    </div>
    <a class="project-close" href="/" aria-label="Back to selected work"><span aria-hidden="true">×</span></a>`;
  return shell("project", leftPanel("project", leftContent, null, `--project-accent:${project.accent}`), right);
}

function renderNotFound() {
  const right = `
    <div class="page-scroll">
      <div class="about-page">
        <div class="about-heading"><h1>Lost the<br>thread.</h1></div>
        <div class="about-row">
          <div class="about-label">404</div>
          <div class="about-body">
            <p>That page isn't part of the portfolio — yet.</p>
            <div class="about-links"><a class="about-link" href="/">Back to selected work <span aria-hidden="true">↗</span></a></div>
          </div>
        </div>
      </div>
    </div>`;
  return shell("notfound", leftPanel("notfound", curvedCopy("lost-arc", "Wrong turn.", "Wrong turn — page not found")), right);
}

/* ── Routing and lifecycle ───────────────────────────────────────────────── */

function clearRouteTimers() {
  window.clearInterval(state.autoTimer);
  state.autoTimer = null;
  window.clearInterval(state.deckTimer);
  window.clearTimeout(state.deckOutTimer);
  state.deckTimer = 0;
  state.deckOutTimer = 0;
  state.orbitIntroStart = 0;
  state.routeMotionCleanup.forEach((cleanup) => cleanup());
  state.routeMotionCleanup = [];
  if (state.orbitRaf) {
    window.cancelAnimationFrame(state.orbitRaf);
    state.orbitRaf = 0;
  }
  if (state.overlayTickRaf) {
    window.cancelAnimationFrame(state.overlayTickRaf);
    state.overlayTickRaf = 0;
  }
  state.orbitCleanup.forEach((cleanup) => cleanup());
  state.orbitCleanup = [];
  state.timers.forEach((timer) => {
    window.clearInterval(timer);
    window.clearTimeout(timer);
  });
  state.timers = [];
}

function setMeta(title, description) {
  document.title = title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && description) meta.setAttribute("content", description);
  const path = window.location.pathname === "/work" ? "/" : window.location.pathname;
  const url = `${window.location.origin}${path}`;
  const set = (selector, attr, value) => {
    const el = document.querySelector(selector);
    if (el && value) el.setAttribute(attr, value);
  };
  set('link[rel="canonical"]', "href", url);
  set('meta[property="og:url"]', "content", url);
  set('meta[property="og:title"]', "content", title);
  set('meta[name="twitter:title"]', "content", title);
  if (description) {
    set('meta[property="og:description"]', "content", description);
    set('meta[name="twitter:description"]', "content", description);
  }
}

function resolveRoute(pathname) {
  let path = pathname || "/";
  if (path.length > 1) path = path.replace(/\/+$/, "");
  if (path === "/" || path === "/work" || path === "/index.html") return { kind: "home" };
  if (path === "/about") return { kind: "about" };
  if (path === "/playground") return { kind: "playground" };
  if (path === "/insights") return { kind: "insights" };
  const insightMatch = path.match(/^\/insights\/([^/]+)$/);
  if (insightMatch) {
    try {
      return { kind: "article", slug: decodeURIComponent(insightMatch[1]) };
    } catch {
      return { kind: "notfound" };
    }
  }
  const match = path.match(/^\/work\/([^/]+)$/);
  if (match) {
    const slug = decodeURIComponent(match[1]);
    const aliases = { "nordic-home-health": "nordic-home-healthcare" };
    const project = projectBySlug(aliases[slug] || slug);
    if (project) return { kind: "project", project };
  }
  return { kind: "notfound" };
}

async function renderRoute({ focus = false } = {}) {
  let resolved = resolveRoute(window.location.pathname);
  let insightData = null;
  let articleData = null;

  if (resolved.kind === "insights" || resolved.kind === "article") {
    const request = ++state.routeRequest;
    state.route = resolved.kind;
    try {
      if (resolved.kind === "insights") {
        insightData = await fetchInsightsData();
        // Keep the Insights address hidden while there is nothing to read.
        if (!Array.isArray(insightData.posts) || insightData.posts.length === 0) {
          if (request === state.routeRequest) window.location.replace("/");
          return;
        }
      } else {
        articleData = await fetchInsightArticle(resolved.slug);
        if (!articleData) resolved = { kind: "notfound" };
      }
    } catch (error) {
      console.error("Could not load insights.", error);
      resolved = { kind: "notfound" };
    }
    if (request !== state.routeRequest) return;
  } else {
    state.routeRequest += 1;
  }

  closeLightbox(false);
  clearRouteTimers();
  state.route = resolved.kind;
  state.slug = resolved.project?.slug || resolved.slug || null;
  state.index = 0;
  document.body.classList.remove("route-home", "route-about", "route-playground", "route-project", "route-insights", "route-article", "route-notfound");
  document.body.classList.add(`route-${state.route}`);

  if (state.route === "home") {
    app.innerHTML = renderHome();
    setMeta("Zayne Mundo — Graphic Designer & Web Developer", PROFILE.intro);
    setupHome();
  } else if (state.route === "about") {
    app.innerHTML = renderAbout();
    initAboutRoll();
    setMeta("About — Zayne Mundo", "A bit more about Zayne Mundo: designer, developer and founder of Corez.pro, based in Dubai.");
  } else if (state.route === "playground") {
    app.innerHTML = renderPlayground();
    setMeta("Playground — Zayne Mundo", "Offcuts, alternate directions and visual notes from Zayne Mundo's studio.");
  } else if (state.route === "insights") {
    app.innerHTML = renderInsights(insightData);
    setMeta(`${insightData.heading || "Insights"} — Zayne Mundo`, insightData.intro || "Notes on design, creative strategy, and the web.");
  } else if (state.route === "article") {
    app.innerHTML = renderInsightArticle(articleData.post, articleData.posts);
    if (articleData.post.slug === HOOK_ESSAY) {
      const shell = app.querySelector(".site-shell");
      import("./hook-sequence.js").then(({ mountHookSequence }) => {
        if (shell.isConnected) state.routeMotionCleanup.push(mountHookSequence(shell, reduceMotion));
      }).catch(() => { /* The original ordered list is complete without the illustration. */ });
    }
    setMeta(`${articleData.post.title} — Zayne Mundo`, articleData.post.excerpt);
  } else if (state.route === "project") {
    app.innerHTML = renderProject(resolved.project);
    if (resolved.project.models) {
      state.routeMotionCleanup.push(setupModelViewer(app.querySelector(".model-viewer"), resolved.project.models));
    }
    setMeta(`${resolved.project.title} — Zayne Mundo`, resolved.project.intro);
  } else {
    app.innerHTML = renderNotFound();
    setMeta("Page not found — Zayne Mundo", "That page is not part of the portfolio.");
  }
  setInsightStructuredData(state.route === "article" ? articleData?.post : null);
  syncControls();
  prepareRouteMotion();
  if (!state.deferMotion) playRouteEntrance();
  if (focus && !reduceMotion.matches) {
    requestAnimationFrame(() => {
      const main = document.getElementById("main");
      if (main) main.focus({ preventScroll: true });
    });
  }
}

function navigate(href, { replace = false } = {}) {
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin) {
    window.location.href = url.href;
    return;
  }
  if (url.pathname === window.location.pathname && url.hash) {
    window.location.hash = url.hash;
    return;
  }
  if (replace) window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  else window.history.pushState({}, "", url.pathname + url.search + url.hash);
  state.didNavigate = true;
  renderRoute({ focus: true });
}

/* ── Appearance, sound, lightbox, cursor ─────────────────────────────────── */

function syncControls() {
  document.querySelectorAll("button[data-invert]").forEach((el) => {
    el.setAttribute("aria-pressed", String(state.inverted));
    if (el.classList.contains("dock-button")) el.setAttribute("aria-label", state.inverted ? "Use dark colors" : "Invert color");
  });
  document.querySelectorAll("[data-sound]").forEach((el) => {
    el.setAttribute("aria-pressed", String(state.soundOn));
    el.setAttribute("aria-label", state.soundOn ? "Turn music off" : "Turn music on");
  });
  syncSoundMotion();
}

function syncSoundMotion() {
  document.querySelectorAll(".sound-mark__icon").forEach((svg) => {
    if (typeof svg.pauseAnimations !== "function") return;
    if (state.soundOn && !reduceMotion.matches) {
      svg.unpauseAnimations();
    } else {
      svg.pauseAnimations();
      if (reduceMotion.matches) svg.setCurrentTime(0);
    }
  });
}

/* The reference folio is light during local daytime and dark at night. A
   manual invert lasts until the next 06:00 / 18:00 boundary, then the page
   returns to the time-of-day theme. */
function prefersLightTheme(now = new Date()) {
  const hour = now.getHours();
  return hour >= 6 && hour < 18;
}

function nextThemeBoundary(now = new Date()) {
  const boundary = new Date(now);
  boundary.setMinutes(0, 0, 0);
  const hour = now.getHours();
  if (hour < 6) boundary.setHours(6);
  else if (hour < 18) boundary.setHours(18);
  else {
    boundary.setDate(boundary.getDate() + 1);
    boundary.setHours(6);
  }
  return boundary.getTime();
}

function syncThemeColor() {
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", state.inverted ? "#e6e1df" : "#201f1e");
}

function commitTheme(light) {
  state.inverted = light;
  if (light) root.dataset.invert = "on";
  else delete root.dataset.invert;
  syncThemeColor();
  syncControls();
  if (!root.classList.contains("is-theme-switch")) refreshCursorMode();
}

/* A circular View Transition reveals the new palette out from the switch
   click over one second. Keyboard clicks and automatic day/night changes
   start from the control or the middle of the viewport instead. */
function themeRippleGeometry(event = null) {
  const control =
    event?.target?.closest?.("button[data-invert]") ||
    document.querySelector(".left-controls button[data-invert], .mobile-dock button[data-invert]");
  const rect = control?.getBoundingClientRect?.();
  const hasPointer = Boolean(event && event.detail > 0 && Number.isFinite(event.clientX) && Number.isFinite(event.clientY));
  const x = hasPointer ? event.clientX : rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const y = hasPointer ? event.clientY : rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
  const radius = Math.ceil(Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))) + 24;
  return { x, y, radius };
}

let themeTransitionRun = 0;

function runThemeTransition(update, origin = null) {
  if (reduceMotion.matches || typeof document.startViewTransition !== "function") {
    update();
    return;
  }
  const point = origin || {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    radius: Math.ceil(Math.hypot(window.innerWidth / 2, window.innerHeight / 2)) + 24,
  };
  root.style.setProperty("--theme-ripple-x", `${Math.round(point.x)}px`);
  root.style.setProperty("--theme-ripple-y", `${Math.round(point.y)}px`);
  root.style.setProperty("--theme-ripple-radius", `${Math.round(point.radius)}px`);
  const run = ++themeTransitionRun;
  root.classList.add("is-theme-switch");
  try {
    const transition = document.startViewTransition(update);
    const cleanup = () => {
      if (run !== themeTransitionRun) return;
      root.classList.remove("is-theme-switch");
      root.style.removeProperty("--theme-ripple-x");
      root.style.removeProperty("--theme-ripple-y");
      root.style.removeProperty("--theme-ripple-radius");
      refreshCursorMode();
    };
    transition.finished.then(cleanup, cleanup);
  } catch (error) {
    if (run === themeTransitionRun) {
      root.classList.remove("is-theme-switch");
      root.style.removeProperty("--theme-ripple-x");
      root.style.removeProperty("--theme-ripple-y");
      root.style.removeProperty("--theme-ripple-radius");
    }
    update();
  }
}

function applyTheme(light) {
  if (state.inverted === light) return;
  runThemeTransition(() => commitTheme(light));
}

let themeClock = 0;

function refreshAutomaticTheme() {
  let choice = null;
  let until = 0;
  try {
    choice = localStorage.getItem("zm-invert");
    until = Number(localStorage.getItem("zm-invert-until") || 0);
  } catch (error) {}
  if ((choice === "on" || choice === "off") && Date.now() < until) return;
  if (choice !== null) {
    try {
      localStorage.removeItem("zm-invert");
      localStorage.removeItem("zm-invert-until");
    } catch (error) {}
  }
  applyTheme(prefersLightTheme());
}

function startThemeClock() {
  window.clearTimeout(themeClock);
  let until = 0;
  try {
    const choice = localStorage.getItem("zm-invert");
    const savedUntil = Number(localStorage.getItem("zm-invert-until") || 0);
    if ((choice === "on" || choice === "off") && Date.now() < savedUntil) until = savedUntil;
  } catch (error) {}
  const target = until || nextThemeBoundary();
  const wait = Math.min(Math.max(1000, target - Date.now() + 60), 2147483647);
  themeClock = window.setTimeout(() => {
    refreshAutomaticTheme();
    startThemeClock();
  }, wait);
}

function toggleInvert(event = null) {
  const next = !state.inverted;
  const followsClock = next === prefersLightTheme();
  try {
    if (followsClock) {
      window.localStorage.removeItem("zm-invert");
      window.localStorage.removeItem("zm-invert-until");
    } else {
      window.localStorage.setItem("zm-invert", next ? "on" : "off");
      window.localStorage.setItem("zm-invert-until", String(nextThemeBoundary()));
    }
  } catch (error) {}
  runThemeTransition(() => commitTheme(next), themeRippleGeometry(event));
  startThemeClock();
}

const MUSIC_SRC = "/assets/audio/one-punch-man-ballad.mp3";
const MUSIC_VOLUME = 0.5;

function ensureAudio() {
  if (state.audio) return state.audio;
  try {
    const audio = new Audio();
    audio.src = MUSIC_SRC;
    audio.loop = true;
    audio.preload = "none";
    audio.volume = 0;
    audio.setAttribute("aria-hidden", "true");
    audio.dataset.siteMusic = "";
    audio.addEventListener("error", () => {
      if (state.audio !== audio) return;
      state.soundOn = false;
      syncControls();
    });
    document.body.appendChild(audio);
    state.audio = audio;
    return state.audio;
  } catch (error) {
    return null;
  }
}

/** Fade the native audio element so play/pause never clicks or cuts abruptly. */
function fadeMusic(targetVolume, duration, onDone) {
  const audio = state.audio;
  window.clearInterval(state.musicFadeTimer);
  state.musicFadeTimer = 0;
  if (!audio) {
    if (onDone) onDone();
    return;
  }
  const from = audio.volume;
  const target = Math.min(1, Math.max(0, targetVolume));
  const started = performance.now();
  state.musicFadeTimer = window.setInterval(() => {
    const progress = Math.min(1, (performance.now() - started) / duration);
    audio.volume = Math.min(1, Math.max(0, from + (target - from) * progress));
    if (progress < 1) return;
    window.clearInterval(state.musicFadeTimer);
    state.musicFadeTimer = 0;
    if (onDone) onDone();
  }, 25);
}

function toggleSound() {
  const audio = state.audio;
  if (!state.soundOn) {
    const music = ensureAudio();
    if (!music) return;
    state.soundOn = true;
    music.volume = 0;
    // Browsers require a user gesture before audio can start. This button is
    // that gesture, so the song only ever plays after a deliberate click/tap.
    const playback = music.play();
    if (playback && typeof playback.then === "function") {
      playback
        .then(() => {
          if (state.soundOn && state.audio === music) fadeMusic(MUSIC_VOLUME, 750);
        })
        .catch(() => {
          if (state.audio !== music) return;
          state.soundOn = false;
          syncControls();
        });
    } else if (state.audio === music) {
      fadeMusic(MUSIC_VOLUME, 750);
    }
  } else {
    state.soundOn = false;
    if (audio) {
      fadeMusic(0, 300, () => {
        if (!state.soundOn && state.audio === audio) audio.pause();
      });
    }
  }
  syncControls();
  refreshCursorMode();
}

function openLightbox(index, trigger = null) {
  const lightbox = document.getElementById("lightbox");
  const artwork = trigger?.dataset.artwork;
  const item = artwork ? { title: projectBySlug(state.slug).title, caption: artwork } : GALLERY[index];
  if (!lightbox || !item) return;
  window.clearTimeout(state.lightboxCloseTimer);
  state.lastFocused = document.activeElement;
  const source = trigger || document.querySelector(`.gallery-item[data-gallery-index="${index}"]`);
  state.lightboxTrigger = source;
  const sourceImage = source?.querySelector("img");
  const first = sourceImage?.getBoundingClientRect();
  const image = document.getElementById("lightboxImage");
  const figure = lightbox.querySelector(".lightbox__figure");
  const closeButton = lightbox.querySelector("[data-lightbox-close]");
  const wasHidden = lightbox.hidden;
  image.src = sourceImage.src;
  image.alt = sourceImage.alt;
  lightbox.setAttribute("aria-label", `${item.title} image viewer`);
  if (artwork) {
    const zoom = document.createElement("button");
    zoom.type = "button";
    zoom.className = "lightbox__close lightbox__zoom";
    zoom.textContent = "Zoom in +";
    zoom.addEventListener("click", () => {
      const enlarged = lightbox.classList.toggle("is-zoomed");
      zoom.textContent = enlarged ? "Fit image −" : "Zoom in +";
      lightbox.scrollTo(0, 0);
    });
    lightbox.prepend(zoom);
  }
  document.getElementById("lightboxTitle").textContent = item.title;
  document.getElementById("lightboxCaption").textContent = item.caption;
  image.style.visibility = "hidden";
  lightbox.hidden = false;
  document.body.classList.add("lightbox-open");
  closeButton?.focus({ preventScroll: true });
  refreshCursorMode();

  const calm = reduceMotion.matches;
  if (wasHidden && !calm && lightbox.animate) {
    lightbox.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: "ease-out" });
    closeButton?.animate(
      [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 420, delay: 160, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
    );
  }
  const reveal = () => {
    if (lightbox.hidden || !image.isConnected) return;
    image.style.visibility = "";
    if (calm || !lightbox.animate) return;
    const last = image.getBoundingClientRect();
    if (first && first.width > 0 && last.width > 0) {
      const dx = first.left + first.width / 2 - (last.left + last.width / 2);
      const dy = first.top + first.height / 2 - (last.top + last.height / 2);
      const scaleX = Math.max(0.04, first.width / last.width);
      const scaleY = Math.max(0.04, first.height / last.height);
      image.animate(
        [
          { transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`, borderRadius: "12px" },
          { transform: "translate(0px, 0px) scale(1, 1)", borderRadius: "8px" },
        ],
        { duration: 640, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }
    figure?.animate(
      [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 520, delay: 70, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" },
    );
  };
  if (image.complete && image.naturalWidth > 0) window.requestAnimationFrame(reveal);
  else image.addEventListener("load", () => window.requestAnimationFrame(reveal), { once: true });
}

function closeLightbox(restoreFocus = true, animated = restoreFocus) {
  const lightbox = document.getElementById("lightbox");
  if (!lightbox || lightbox.hidden) return;
  lightbox.querySelector(".lightbox__zoom")?.remove();
  lightbox.classList.remove("is-zoomed");
  window.clearTimeout(state.lightboxCloseTimer);
  const image = document.getElementById("lightboxImage");
  const trigger = state.lightboxTrigger;
  const finish = () => {
    state.lightboxCloseTimer = 0;
    lightbox.hidden = true;
    document.body.classList.remove("lightbox-open");
    refreshCursorMode();
    if (image) {
      image.style.visibility = "";
      image.removeAttribute("src");
      image.alt = "";
    }
    if (restoreFocus && state.lastFocused && state.lastFocused.isConnected) {
      state.lastFocused.focus({ preventScroll: true });
    }
    state.lastFocused = null;
    state.lightboxTrigger = null;
  };
  if (animated && !reduceMotion.matches && lightbox.animate && trigger?.isConnected && image?.getBoundingClientRect().width) {
    const last = image.getBoundingClientRect();
    const target = trigger.querySelector("img")?.getBoundingClientRect() || trigger.getBoundingClientRect();
    if (target.width > 0) {
      const dx = target.left + target.width / 2 - (last.left + last.width / 2);
      const dy = target.top + target.height / 2 - (last.top + last.height / 2);
      const scaleX = Math.max(0.04, target.width / last.width);
      const scaleY = Math.max(0.04, target.height / last.height);
      image.animate(
        [
          { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`, opacity: 0.25 },
        ],
        { duration: 260, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
      );
      lightbox.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-in", fill: "forwards" });
      state.lightboxCloseTimer = window.setTimeout(finish, 260);
      return;
    }
  }
  finish();
}

function cursorModeFor(target) {
  if (!target || typeof target.closest !== "function") return ["", ""];
  const lightbox = document.getElementById("lightbox");
  if (target.closest(".lightbox__zoom")) return ["hover", ""];
  if (lightbox && !lightbox.hidden && target.closest("#lightbox")) return ["close", "Close"];
  if (target.closest("button[data-invert]")) return ["invert", state.inverted ? "Light" : "Dark"];
  if (target.closest("[data-sound]")) return ["sound", state.soundOn ? "On" : "Off"];
  if (target.closest(".project-close")) return ["close", "Close"];
  if (target.closest(".gallery-item, [data-artwork]")) return ["focus", "Focus"];
  if (target.closest(".about-roll")) return ["scroll", "Scroll"];
  if (target.closest(".about-portrait.is-cloth-ready")) return ["drag", "Drag"];
  if (target.closest(".route-home .hero-slide.is-active, .route-home .carousel, .route-home .project-overlay")) {
    return ["see", "See details"];
  }
  if (target.closest("a, button, [role='button'], input, select, textarea")) return ["hover", ""];
  return ["", ""];
}

function refreshCursorMode() {
  state.cursorRefresh?.();
}

function initCursor() {
  const cursor = document.getElementById("cursor");
  const label = document.getElementById("cursorLabel");
  const labelText = document.getElementById("cursorText");
  if (!cursor || !label || !labelText) return;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (!finePointer.matches) return;

  let lastMode = null;
  let lastLabel = null;
  let lastTarget = null;
  const updateMode = (target) => {
    lastTarget = target;
    const [mode, text] = cursorModeFor(target);
    const nextMode = mode || "";
    cursor.dataset.mode = nextMode;
    label.dataset.mode = nextMode;
    if (nextMode === lastMode && text === lastLabel) return;
    lastMode = nextMode;
    lastLabel = text;
    if (text) scrambleLabel(labelText, text.toUpperCase(), 330, 0);
    else {
      labelText.dataset.scrambleRun = String((Number(labelText.dataset.scrambleRun) || 0) + 1);
      labelText.textContent = "";
      labelText.classList.remove("is-scrambling");
    }
  };
  state.cursorRefresh = () => {
    if (state.cursorSeen) updateMode(document.elementFromPoint(state.pointer.tx, state.pointer.ty));
  };

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType !== "mouse") return;
      state.pointer.tx = event.clientX;
      state.pointer.ty = event.clientY;
      if (!state.cursorSeen) {
        state.pointer.x = event.clientX;
        state.pointer.y = event.clientY;
        state.cursorSeen = true;
      }
      cursor.classList.add("is-visible");
      label.classList.add("is-visible");
      if (event.target !== lastTarget) updateMode(event.target);
    },
    { passive: true },
  );
  document.addEventListener("mouseleave", () => {
    cursor.classList.remove("is-visible");
    label.classList.remove("is-visible");
  });
  const loop = () => {
    state.pointer.x += (state.pointer.tx - state.pointer.x) * 0.2;
    state.pointer.y += (state.pointer.ty - state.pointer.y) * 0.2;
    cursor.style.transform = `translate3d(${(state.pointer.x - 8).toFixed(2)}px, ${(state.pointer.y - 8).toFixed(2)}px, 0)`;
    label.style.transform = `translate3d(${(state.pointer.x + 17).toFixed(2)}px, ${(state.pointer.y - 8).toFixed(2)}px, 0)`;
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
}

function bindGlobalEvents() {
  document.addEventListener("click", (event) => {
    const close = event.target.closest?.("[data-lightbox-close]");
    if (close) {
      closeLightbox();
      return;
    }
    if (event.target.id === "lightbox") {
      closeLightbox();
      return;
    }
    const galleryItem = event.target.closest?.("[data-gallery-index], [data-artwork]");
    if (galleryItem) {
      openLightbox(Number(galleryItem.dataset.galleryIndex), galleryItem);
      return;
    }
    const invert = event.target.closest?.("button[data-invert]");
    if (invert) {
      toggleInvert(event);
      return;
    }
    const sound = event.target.closest?.("[data-sound]");
    if (sound) {
      toggleSound();
      return;
    }
    const dot = event.target.closest?.("[data-slide-to]");
    if (dot) {
      goToSlide(Number(dot.dataset.slideTo));
      return;
    }
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    const href = link.getAttribute("href");
    if (!href) return;
    if (href.startsWith("/") && !href.startsWith("//")) {
      if (
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        link.target === "_blank" || link.hasAttribute("download") || link.hasAttribute("data-native")
      ) return;
      event.preventDefault();
      navigate(href);
    }
  });

  document.addEventListener("keydown", (event) => {
    const lightbox = document.getElementById("lightbox");
    if (lightbox && !lightbox.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      }
      if (event.key === "Tab") {
        event.preventDefault();
        const close = lightbox.querySelector("[data-lightbox-close]");
        const zoom = lightbox.querySelector(".lightbox__zoom");
        (zoom && document.activeElement === close ? zoom : close)?.focus();
      }
      return;
    }
    if (state.route !== "home") return;
    const tag = event.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || event.isComposing) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowDown" || event.key === "ArrowRight" || event.key === "PageDown") {
      event.preventDefault();
      goToSlide(state.index + 1);
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft" || event.key === "PageUp") {
      event.preventDefault();
      goToSlide(state.index - 1);
    }
  });

  window.addEventListener("popstate", () => {
    state.didNavigate = true;
    renderRoute({ focus: true });
  });

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.route === "home") updateClock();
  });

  reduceMotion.addEventListener?.("change", () => {
    syncSoundMotion();
    if (state.route === "home") resetAutoAdvance();
  });
}

/* ── Motion choreography ─────────────────────────────────────────────────── */

const MOTION_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&*/";
const LIQUID_SELECTORS = [
  ".top-nav__links a",
  ".left-controls .text-control .control-label",
  ".about-body > p",
  ".playground-title",
  ".playground-lede",
  ".project-tagline",
  ".project-intro",
  ".project-section h2:not(.project-section__label)",
  ".project-section p",
  ".project-sub h3",
  ".project-sub p",
];

/** Split a plain-text element into words so each can catch the highlight in turn. */
function prepareLiquid(el) {
  if (!el) return false;
  if (el.querySelector(".liquid-word")) return true;
  if (el.children.length > 0) return false;
  const value = el.textContent.trim();
  if (!value) return false;
  const fragment = document.createDocumentFragment();
  value.split(/\s+/).forEach((word, index) => {
    if (index) fragment.appendChild(document.createTextNode(" "));
    const span = document.createElement("span");
    span.className = "liquid-word";
    span.textContent = word;
    fragment.appendChild(span);
  });
  el.replaceChildren(fragment);
  el.dataset.liquidState = "pending";
  return true;
}

function startLiquid(el, baseDelay = 0) {
  if (!el || el.dataset.liquidState === "running" || el.dataset.liquidState === "solid") return;
  const words = [...el.querySelectorAll(".liquid-word")];
  if (!words.length || typeof words[0].animate !== "function") return;
  el.dataset.liquidState = "running";
  words.forEach((word, index) => {
    if (word.dataset.liquidDone === "1") return;
    const delay = Math.max(0, baseDelay) + index * 26;
    const sweep = word.animate(
      [{ backgroundPosition: "100% 50%" }, { backgroundPosition: "0% 50%" }],
      { duration: 620, delay, easing: "cubic-bezier(0.45, 0, 0.2, 1)", fill: "both" },
    );
    sweep.finished
      .then(() => {
        word.classList.add("is-solid");
        word.dataset.liquidDone = "1";
        sweep.cancel();
      })
      .catch(() => {
        word.classList.add("is-solid");
        sweep.cancel();
      });
  });
}

/** Decode a short mono label from random glyphs, as in the reference index. */
function scrambleLabel(el, value, duration = 430, delay = 0) {
  if (!el || !el.isConnected) return;
  const finalChars = [...value];
  const current = [...finalChars];
  const start = performance.now() + delay;
  const runId = String((Number(el.dataset.scrambleRun) || 0) + 1);
  el.dataset.scrambleRun = runId;
  let lastFlip = -100;
  const randomGlyph = () => MOTION_GLYPHS[Math.floor(Math.random() * MOTION_GLYPHS.length)];
  const run = (now) => {
    if (!el.isConnected || el.dataset.scrambleRun !== runId) return;
    if (now < start) {
      window.requestAnimationFrame(run);
      return;
    }
    const progress = clamp01((now - start) / duration);
    if (progress >= 1) {
      el.textContent = value;
      el.classList.remove("is-scrambling");
      return;
    }
    if (now - lastFlip > 36) {
      lastFlip = now;
      finalChars.forEach((char, index) => {
        const resolveAt = 0.46 + (index / Math.max(1, finalChars.length - 1)) * 0.46;
        current[index] = progress >= resolveAt || char === " " ? char : randomGlyph();
      });
      el.textContent = current.join("");
    }
    window.requestAnimationFrame(run);
  };
  el.classList.add("is-scrambling");
  window.requestAnimationFrame(run);
}

function initAboutRoll() {
  const roll = app.querySelector(".about-roll");
  const wheel = roll.querySelector(".about-wheel");
  const prints = [...roll.querySelectorAll(".about-print")];
  let position = 0, speed = 0, target = 0, frame = 0, last = 0, range = 0;

  function draw() {
    // Rotate the opening line out and the signature in about the path's centre.
    wheel.setAttribute("transform", `rotate(${position * 270} 865 955)`);
    // One unit between prints, with room at either end for the lettering.
    const travel = position * (prints.length + 2);
    prints.forEach((print, i) => {
      const t = Math.max(-1.6, Math.min(1.6, travel - i - 1.5));
      const x = (i % 2 ? 56 : 43) + 24 * t + 12 * t * t;
      const y = 46 - 47 * t;
      const tilt = (i % 2 ? 9 : -9) + 14 * t;
      print.style.transform = `translate3d(${x}cqw, ${y}cqh, 0) translate(-50%, -50%) rotate(${tilt}deg)`;
    });
  }

  // Critically damped tracking lets a wheel tick settle gently and a trackpad
  // reverse immediately. Leave scrolling itself to the browser in both panels.
  function turn(now) {
    const dt = Math.min(0.064, Math.max(0, now - last) / 1000);
    last = now;
    const gap = position - target;
    const decay = Math.exp(-20 * dt);
    const drift = (speed + 20 * gap) * dt;
    position = target + (gap + drift) * decay;
    speed = (speed - 20 * drift) * decay;
    if (Math.abs(position - target) < 0.00002 && Math.abs(speed) < 0.0004) {
      position = target;
      speed = frame = 0;
    } else {
      frame = requestAnimationFrame(turn);
    }
    draw();
  }

  function measure() {
    cancelAnimationFrame(frame);
    speed = frame = 0;
    range = reduceMotion.matches || !roll.clientHeight ? 0 : roll.scrollHeight - roll.clientHeight;
    if (range) {
      position = target = clamp01(roll.scrollTop / range);
      draw();
    } else {
      wheel.removeAttribute("transform");
      prints.forEach((print) => print.style.removeProperty("transform"));
    }
  }

  function update() {
    if (!range) return;
    target = clamp01(roll.scrollTop / range);
    if (!frame && position !== target) {
      last = performance.now();
      frame = requestAnimationFrame(turn);
    }
  }

  const resize = new ResizeObserver(measure);
  resize.observe(roll);
  roll.addEventListener("scroll", update, { passive: true });
  reduceMotion.addEventListener("change", measure);
  state.routeMotionCleanup.push(() => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    roll.removeEventListener("scroll", update);
    reduceMotion.removeEventListener("change", measure);
  });
}

/* A small silk simulation for the About portrait. Rows of the photo are
   redrawn with spring-coupled horizontal and vertical offsets, so a drag
   pulls ripples through the fabric and lets them settle naturally. */
function initAboutCloth() {
  const holder = document.querySelector(".about-portrait");
  const img = holder?.querySelector("img");
  const canvas = holder?.querySelector(".about-cloth");
  const ctx = canvas?.getContext("2d", { alpha: true });
  if (!holder || !img || !canvas || !ctx || reduceMotion.matches) return;
  if (holder.dataset.clothInit === "1") return;
  holder.dataset.clothInit = "1";

  const ROWS = 32;
  const REST_STIFFNESS = 52;
  const NEIGHBOR_SPREAD = 170;
  const DAMPING = 3.8;
  const u = new Float32Array(ROWS);
  const v = new Float32Array(ROWS);
  const vu = new Float32Array(ROWS);
  const vv = new Float32Array(ROWS);
  const nextU = new Float32Array(ROWS);
  const nextV = new Float32Array(ROWS);
  const source = document.createElement("canvas");
  const sctx = source.getContext("2d");
  let ready = false;
  let raf = 0;
  let last = 0;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let pressed = false;
  let activePointer = null;
  let lastX = 0;
  let lastY = 0;
  let cleaned = false;

  const measure = () => {
    const cssWidth = holder.clientWidth;
    const cssHeight = holder.clientHeight;
    if (cssWidth < 2 || cssHeight < 2) return false;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (Math.abs(cssWidth - width) > 0.4 || Math.abs(cssHeight - height) > 0.4) {
      width = cssWidth;
      height = cssHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    return true;
  };

  const draw = () => {
    if (!ready || width < 2) return;
    ctx.clearRect(0, 0, width, height);
    const overlap = 3;
    const sourceOverlapY = overlap * (source.height / height);
    const sourceOverlapX = overlap * (source.width / width);
    const stripHeight = height / ROWS;
    const sourceStripHeight = source.height / ROWS;
    for (let row = 0; row < ROWS; row += 1) {
      const sy = row * sourceStripHeight - sourceOverlapY;
      const sh = sourceStripHeight + sourceOverlapY * 2;
      const dx = -overlap + u[row];
      const dy = row * stripHeight - overlap + v[row];
      const dw = width + overlap * 2;
      const dh = stripHeight + overlap * 2;
      const sx = -sourceOverlapX;
      const sw = source.width + sourceOverlapX * 2;
      ctx.drawImage(source, sx, sy, sw, sh, dx, dy, dw, dh);
    }
  };

  const start = () => {
    if (raf || cleaned || !ready) return;
    last = performance.now();
    raf = window.requestAnimationFrame(tick);
  };

  const tick = (now) => {
    raf = 0;
    if (cleaned) return;
    const dt = Math.min(0.03, Math.max(0.006, (now - last) / 1000 || 0.016));
    last = now;
    // Fixed sub-steps keep the coupling stable on slower devices.
    const steps = dt > 0.021 ? 2 : 1;
    const h = dt / steps;
    let energy = 0;
    for (let step = 0; step < steps; step += 1) {
      for (let row = 1; row < ROWS - 1; row += 1) {
        const spreadU = NEIGHBOR_SPREAD * (u[row - 1] + u[row + 1] - 2 * u[row]);
        const spreadV = NEIGHBOR_SPREAD * (v[row - 1] + v[row + 1] - 2 * v[row]);
        vu[row] += (spreadU - REST_STIFFNESS * u[row] - DAMPING * vu[row]) * h;
        vv[row] += (spreadV - REST_STIFFNESS * v[row] - DAMPING * vv[row]) * h;
        nextU[row] = Math.max(-26, Math.min(26, u[row] + vu[row] * h));
        nextV[row] = Math.max(-7, Math.min(7, v[row] + vv[row] * h));
      }
      for (let row = 1; row < ROWS - 1; row += 1) {
        u[row] = nextU[row];
        v[row] = nextV[row];
      }
    }
    for (let row = 0; row < ROWS; row += 1) {
      energy += Math.abs(u[row]) + Math.abs(v[row]) + Math.abs(vu[row]) * 0.06 + Math.abs(vv[row]) * 0.06;
    }
    draw();
    if (energy > 0.015) {
      raf = window.requestAnimationFrame(tick);
    } else {
      u.fill(0);
      v.fill(0);
      vu.fill(0);
      vv.fill(0);
      draw();
    }
  };

  const impulse = (x, y, dx, dy, strength) => {
    if (!ready) return;
    const center = Math.max(0, Math.min(1, y / Math.max(1, height))) * (ROWS - 1);
    const sigma = pressed ? 4.4 : 3.2;
    const xBias = 0.62 + 0.38 * Math.max(0, Math.min(1, x / Math.max(1, width)));
    for (let row = 1; row < ROWS - 1; row += 1) {
      const dist = row - center;
      const weight = Math.exp(-(dist * dist) / (2 * sigma * sigma)) * xBias;
      if (weight < 0.015) continue;
      vu[row] += dx * 0.8 * strength * weight;
      vv[row] += dy * 0.3 * strength * weight;
      u[row] = Math.max(-26, Math.min(26, u[row] + dx * 0.3 * strength * weight));
      v[row] = Math.max(-7, Math.min(7, v[row] + dy * 0.14 * strength * weight));
    }
    start();
  };

  const localPoint = (event) => {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const onPointerDown = (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    pressed = true;
    activePointer = event.pointerId;
    const point = localPoint(event);
    lastX = point.x;
    lastY = point.y;
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (error) {}
    impulse(point.x, point.y, event.pointerType === "touch" ? 4 : 9, 0, 0.55);
  };
  const onPointerMove = (event) => {
    if (event.pointerType === "touch" && !pressed) return;
    const point = localPoint(event);
    const dx = point.x - lastX;
    const dy = point.y - lastY;
    if (pressed) {
      if (event.pointerId !== activePointer) return;
      impulse(point.x, point.y, dx, dy, 1);
    } else {
      impulse(point.x, point.y, dx, dy, 0.26);
    }
    lastX = point.x;
    lastY = point.y;
  };
  const onPointerUp = (event) => {
    if (event.pointerId !== activePointer) return;
    pressed = false;
    activePointer = null;
    try {
      canvas.releasePointerCapture(event.pointerId);
    } catch (error) {}
  };
  const onPointerLeave = () => {
    if (!pressed) {
      lastX = -1;
      lastY = -1;
    }
  };
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerleave", onPointerLeave);

  const setupSource = () => {
    if (cleaned || ready || !img.naturalWidth) return;
    source.width = img.naturalWidth;
    source.height = img.naturalHeight;
    sctx.drawImage(img, 0, 0);
    ready = true;
    if (!measure()) {
      window.requestAnimationFrame(() => {
        if (!cleaned && measure()) {
          draw();
          holder.classList.add("is-cloth-ready");
        }
      });
      return;
    }
    draw();
    holder.classList.add("is-cloth-ready");
  };
  if (img.complete && img.naturalWidth > 0) setupSource();
  else img.addEventListener("load", setupSource, { once: true });

  let resizeObserver = null;
  if (typeof ResizeObserver === "function") {
    resizeObserver = new ResizeObserver(() => {
      if (!ready) return;
      measure();
      draw();
    });
    resizeObserver.observe(holder);
  } else {
    window.addEventListener("resize", measure);
  }
  state.routeMotionCleanup.push(() => {
    cleaned = true;
    if (raf) window.cancelAnimationFrame(raf);
    resizeObserver?.disconnect();
    window.removeEventListener("resize", measure);
    img.removeEventListener("load", setupSource);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerUp);
    canvas.removeEventListener("pointercancel", onPointerUp);
    canvas.removeEventListener("pointerleave", onPointerLeave);
  });
}

/** Prepare initial states synchronously after a route's DOM is inserted. */
function prepareRouteMotion() {
  if (state.motionObserver) {
    state.motionObserver.disconnect();
    state.motionObserver = null;
  }
  if (reduceMotion.matches) return;
  let liquidOrder = 0;
  document.querySelectorAll(LIQUID_SELECTORS.join(",")).forEach((el) => {
    if (!prepareLiquid(el)) return;
    el.dataset.liquidDelay = String(Math.min(liquidOrder * 24, 300));
    liquidOrder += 1;
  });
  document.querySelectorAll(".project-overlay .ov-titles .is-current").forEach((el) => {
    if (prepareLiquid(el)) el.dataset.liquidDelay = "190";
  });

  document
    .querySelectorAll(".about-heading h1, .playground-title, .pl-project-title, .project-mobile-head h1, .insights-title, .insight-article__head h1")
    .forEach((el) => el.classList.add("motion-mask"));

  let riseOrder = 0;
  document
    .querySelectorAll(".about-row, .project-impact, .project-section, .project-details, .project-footer, .insight-feature, .insight-row, .insight-article__foot")
    .forEach((el) => {
      el.classList.add("motion-rise");
      el.style.setProperty("--motion-delay", `${Math.min(riseOrder * 55, 240)}ms`);
      riseOrder += 1;
    });

  let scrambleOrder = 0;
  document
    .querySelectorAll(".pl-project-label, .about-label, .project-meta-top span, .project-section__label, .insight-feature__meta span, .insight-article__meta span, .insight-row__meta span")
    .forEach((el) => {
      el.dataset.scrambleText = el.textContent;
      el.dataset.scrambleDelay = String(Math.min(scrambleOrder * 36, 210));
      scrambleOrder += 1;
    });

  document.querySelectorAll(".gallery-frame").forEach((frame, index) => {
    frame.classList.add("motion-media");
    frame.style.setProperty("--motion-delay", `${Math.min(index * 44, 540)}ms`);
    frame.style.setProperty("--motion-i", String(index));
  });
  document.querySelectorAll(".about-portrait").forEach((portrait) => {
    portrait.classList.add("motion-media");
    portrait.style.setProperty("--motion-delay", "160ms");
  });
  document.querySelectorAll(".project-hero-full").forEach((hero) => {
    hero.classList.add("motion-media", "motion-media--hero");
    hero.style.setProperty("--motion-delay", "80ms");
  });
  document.querySelectorAll(".arc-copy").forEach((arc) => arc.classList.add("motion-arc"));
  if (state.route === "about") initAboutCloth();
}

/** Start observers and animation sweeps for the freshly rendered route. */
function playRouteEntrance() {
  if (state.deferMotion || reduceMotion.matches) return;
  if (!document.querySelector(".site-shell")) return;
  if (state.motionObserver) {
    state.motionObserver.disconnect();
    state.motionObserver = null;
  }
  const targets = [
    ...document.querySelectorAll(
      ".motion-mask:not(.is-revealed), .motion-arc:not(.is-revealed), .motion-media:not(.is-revealed), .motion-rise:not(.is-inview), [data-liquid-state='pending'], [data-scramble-text]",
    ),
  ];
  if (targets.length && typeof IntersectionObserver === "function") {
    // Clip-path and scale(0) hide the target's own intersection rectangle, so
    // those effects are triggered by their layout-visible parent instead.
    const watched = new Map();
    targets.forEach((target) => {
      const probe = target.matches(".motion-mask, .motion-arc, .motion-media")
        ? target.parentElement || target
        : target;
      if (!watched.has(probe)) watched.set(probe, []);
      watched.get(probe).push(target);
    });
    const reveal = (el) => {
      if (!el.isConnected) return;
      if (el.classList.contains("motion-media")) el.classList.add("is-revealed");
      if (el.classList.contains("motion-mask")) el.classList.add("is-revealed");
      if (el.classList.contains("motion-arc")) el.classList.add("is-revealed");
      if (el.classList.contains("motion-rise")) el.classList.add("is-inview");
      if (el.dataset.liquidState === "pending") {
        startLiquid(el, Number(el.dataset.liquidDelay || 0));
      }
      if (el.dataset.scrambleText) {
        scrambleLabel(el, el.dataset.scrambleText, 430, Number(el.dataset.scrambleDelay || 0));
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const candidates = watched.get(entry.target) || [entry.target];
          observer.unobserve(entry.target);
          candidates.forEach(reveal);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -3% 0px" },
    );
    watched.forEach((_, probe) => observer.observe(probe));
    state.motionObserver = observer;
    state.routeMotionCleanup.push(() => observer.disconnect());
  }

  // Odometer: each drum makes one full pass from 0 to 9 and settles on its digit.
  const strips = [...document.querySelectorAll(".odo-strip")];
  if (strips.length) {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => strips.forEach((strip) => strip.classList.add("is-rolling")));
    });
  }
}

/** Re-run word sweeps after the carousel swaps its active overlay copy. */
function animateOverlayLiquid() {
  if (state.deferMotion || reduceMotion.matches) return;
  document.querySelectorAll(".project-overlay .ov-titles .is-current").forEach((el) => {
    if (!prepareLiquid(el)) return;
    startLiquid(el, 130);
  });
}

/* ── Boot ────────────────────────────────────────────────────────────────── */

function finishLoader(immediate = false) {
  const loader = document.getElementById("loader");
  document.body.classList.remove("is-loading", "is-intro-playing");
  if (!loader) return;
  loader.classList.add("is-done");
  window.setTimeout(() => loader.remove(), immediate ? 0 : 320);
}

/* The page entrance is started once the intro curtain begins opening, so it
   is never wasted behind the covered screen. */
function startSiteEntrance({ skipDeck = false } = {}) {
  if (state.introStartedSite) return;
  state.introStartedSite = true;
  state.deferMotion = false;
  if (state.route === "home" && !skipDeck && !reduceMotion.matches) {
    startHomeDeck();
  } else {
    playRouteEntrance();
  }
}

function endIntro({ skipped = false } = {}) {
  if (!state.introPlaying) return;
  state.introPlaying = false;
  state.introTimers.forEach((timer) => window.clearTimeout(timer));
  state.introTimers = [];
  if (state.introCleanup) {
    state.introCleanup();
    state.introCleanup = null;
  }
  finishLoader();
  startSiteEntrance({ skipDeck: skipped });
}

/* Brand opening: an orbit monogram draws on black, the name slides in from
   both sides, then orange panels close over the screen and part to reveal
   the portfolio. Click Skip intro or press Escape to leave immediately. */
function playIntro() {
  const loader = document.getElementById("loader");
  if (!loader) {
    startSiteEntrance({ skipDeck: true });
    return;
  }
  state.introPlaying = true;
  document.body.classList.add("is-intro-playing");
  const skipButton = document.getElementById("introSkip");
  const skipNow = (event) => {
    event?.preventDefault?.();
    endIntro({ skipped: true });
  };
  const onKey = (event) => {
    if (event.key === "Escape") skipNow(event);
  };
  skipButton?.addEventListener("click", skipNow);
  document.addEventListener("keydown", onKey);
  state.introCleanup = () => {
    skipButton?.removeEventListener("click", skipNow);
    document.removeEventListener("keydown", onKey);
  };

  state.introTimers.push(window.setTimeout(() => {
    if (state.introPlaying) loader.classList.add("is-drawing");
  }, 40));
  state.introTimers.push(window.setTimeout(() => {
    if (!state.introPlaying) return;
    loader.classList.add("is-covered");
  }, 1520));
  state.introTimers.push(window.setTimeout(() => {
    if (!state.introPlaying) return;
    loader.classList.add("is-opening");
    startSiteEntrance();
  }, 2280));
  state.introTimers.push(window.setTimeout(() => {
    endIntro();
  }, 3220));
}

function boot() {
  document.documentElement.style.removeProperty("--loader-pending");
  // Whether the preloader plays is already decided before first paint.
  state.deferMotion = !root.classList.contains("intro-skip") && !reduceMotion.matches;
  renderRoute({ focus: false });
  bindGlobalEvents();
  initCursor();
  state.inverted = root.dataset.invert === "on";
  syncThemeColor();
  startThemeClock();

  const loader = document.getElementById("loader");
  if (state.deferMotion && loader) {
    playIntro();
  } else {
    state.deferMotion = false;
    document.body.classList.remove("is-loading");
    finishLoader(true);
    startSiteEntrance({ skipDeck: true });
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
else boot();
