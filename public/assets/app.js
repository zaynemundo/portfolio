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
  timers: [],
  autoTimer: null,
  lastFocused: null,
  pointer: { x: -100, y: -100, tx: -100, ty: -100 },
  cursorSeen: false,
  orbitRaf: 0,
  orbitCleanup: [],
  wheelLock: 0,
  touchStart: null,
  didNavigate: false,
};

const ICONS = {
  work: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="2.4" y="2.4" width="4.6" height="4.6" rx="1" fill="currentColor"/><rect x="11" y="2.4" width="4.6" height="4.6" rx="1" fill="currentColor"/><rect x="2.4" y="11" width="4.6" height="4.6" rx="1" fill="currentColor"/><rect x="11" y="11" width="4.6" height="4.6" rx="1" fill="currentColor"/></svg>`,
  about: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle cx="9" cy="6" r="2.7" stroke="currentColor" stroke-width="1.35"/><path d="M3.6 15c.5-3 2.5-4.6 5.4-4.6s4.9 1.6 5.4 4.6" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/></svg>`,
  play: `<svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2.1l1.55 4.15L15 6.4l-3.45 2.82 1.16 4.55L9 11.24l-3.71 2.53L6.45 9.22 3 6.4l4.45-.15L9 2.1z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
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
  return `
    <header class="top-nav">
      <nav class="top-nav__links" aria-label="Primary">
        <a href="/" class="${workActive ? "is-active" : ""}"${workActive ? ' aria-current="page"' : ""}>Work</a>
        <a href="/about" class="${route === "about" ? "is-active" : ""}"${route === "about" ? ' aria-current="page"' : ""}>About</a>
        <a href="/playground" class="${route === "playground" ? "is-active" : ""}"${route === "playground" ? ' aria-current="page"' : ""}>Playground</a>
      </nav>
      <a class="top-nav__mail" href="mailto:${PROFILE.email}">${PROFILE.email.replace("@", "@")} <span aria-hidden="true">↗</span></a>
    </header>`;
}

function mobileDock(route) {
  const active = route === "project" ? "home" : route;
  const label = { home: "Work", about: "About", playground: "Play" }[active];
  const link = (target, icon, text) => {
    const isActive = active === target;
    return `<a class="dock-link ${isActive ? "is-active" : ""}" href="${target === "home" ? "/" : "/" + target}" aria-label="${text}"${isActive ? ' aria-current="page"' : ""}>${ICONS[icon]}<span>${text}</span></a>`;
  };
  return `
    <nav class="mobile-dock" aria-label="Mobile navigation">
      ${link("home", "work", "Work")}
      ${link("about", "about", "About")}
      ${link("playground", "play", "Play")}
      <span class="dock-sep" aria-hidden="true"></span>
      <button class="dock-button" type="button" data-invert aria-label="Invert color" aria-pressed="${state.inverted}">${ICONS.contrast}</button>
      <button class="dock-button" type="button" data-sound aria-label="Toggle ambient sound" aria-pressed="${state.soundOn}">${ICONS.sound}</button>
    </nav>`;
}

function leftControls() {
  return `
    <div class="left-controls">
      <button class="text-control" type="button" data-invert aria-pressed="${state.inverted}">Invert color</button>
      <button class="text-control" type="button" data-sound aria-pressed="${state.soundOn}">
        <span>Sound:</span><span class="sound-mark" aria-hidden="true"></span>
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

function heroSlide(project, index) {
  const n = PROJECTS.length;
  const prev = PROJECTS[(index - 1 + n) % n];
  const next = PROJECTS[(index + 1) % n];
  const dim = { "nordic-home-healthcare": "0.55", "jr-design": "0.6" }[project.slug] || "0.67";
  const dimMobile = { "nordic-home-healthcare": "0.6", "jr-design": "0.64" }[project.slug] || "0.72";
  return `
    <article class="hero-slide" data-slide="${index}" data-slug="${project.slug}" style="--project-accent:${project.accent};--hero-dim:${dim};--hero-dim-mobile:${dimMobile}" aria-roledescription="slide" aria-label="${index + 1} of ${n}: ${escapeHtml(project.title)}" aria-hidden="true">
      <a class="hero-media" href="/work/${project.slug}" tabindex="-1" aria-label="View ${escapeHtml(project.title)} case study">
        <img src="${project.hero}" srcset="${project.heroSm} 640w, ${project.hero} 1200w" sizes="(max-width: 900px) calc(100vw - 28px), 58vw" width="1200" height="1500" alt="${escapeHtml(project.heroAlt)}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      </a>
      <div class="project-overlay" aria-hidden="true">
        <span class="ov-index">${project.n}</span>
        <div class="ov-rail ov-category">
          <span class="adj">${escapeHtml(prev.category)}</span>
          <span class="is-current">${escapeHtml(project.category)}</span>
          <span class="adj">${escapeHtml(next.category)}</span>
        </div>
        <span class="ov-cross" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
        <div class="ov-rail ov-titles">
          <span class="adj">${escapeHtml(prev.title)}</span>
          <a class="is-current" href="/work/${project.slug}" tabindex="-1">${escapeHtml(project.title)}</a>
          <span class="adj">${escapeHtml(next.title)}</span>
        </div>
        <span class="ov-year">${escapeHtml(project.year)}</span>
      </div>
    </article>`;
}

function renderHome() {
  const right = `
    <h1 class="sr-only">Zayne Mundo — selected work</h1>
    <div class="carousel" id="carousel" aria-live="off">
      ${PROJECTS.map(heroSlide).join("")}
      <div class="grain" aria-hidden="true"></div>
      <span class="carousel-see" aria-hidden="true"><i></i>See details</span>
    </div>`;
  return shell("home", leftPanel("home", orbitLeft()), right);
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
    slide.querySelectorAll(".project-overlay a").forEach((a) => {
      a.tabIndex = isActive ? 0 : -1;
    });
    slide.querySelector(".project-overlay")?.setAttribute("aria-hidden", isActive ? "false" : "true");
  });
}

function resetAutoAdvance() {
  window.clearTimeout(state.autoTimer);
  state.autoTimer = null;
}

function goToSlide(nextIndex, { automatic = false } = {}) {
  if (state.route !== "home") return;
  const n = PROJECTS.length;
  const normalized = ((nextIndex % n) + n) % n;
  if (normalized === state.index) return;
  state.index = normalized;
  paintSlides();
  resetAutoAdvance();
  if (state.soundOn) {
    const p = PROJECTS[state.index];
    playTone(automatic ? 329.63 : 392 + state.index * 26, 0.42);
  }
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
      if (slot > currentSecond) {
        if (el.style.display !== "none") el.style.display = "none";
        continue;
      }
      if (el.style.display === "none") el.style.display = "";

      const angleDeg = 180 - ORBIT_STEP_DEG * (smoothTime - (minuteStart + slot + 1));
      const angle = (angleDeg * Math.PI) / 180;
      const isCurrent = slot === currentSecond;
      const entering = isCurrent && !reduced && fraction < 0.45;
      let labelRadius = radius;
      let opacity = 1;
      let blur = 0;
      let color = "";
      let lineScale = 1;

      if (entering) {
        const enterProgress = easeOutQuart(fraction / 0.45);
        labelRadius = radius * (1 + 0.254 * (1 - enterProgress));
        lineScale = enterProgress;
        opacity = smoothStep(0, 0.1, fraction);
        blur = 1.5 * (1 - enterProgress);
        color = blendColor(accentColor, bodyColor, smoothStep(0.1, 0.28, fraction));
        el.style.opacity = opacity.toFixed(3);
        el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
        el.style.color = color;
      } else if (el.dataset.current === "1" || isCurrent) {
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
    <div class="page-scroll">
      <div class="about-page">
        <div class="about-heading"><h1>A bit more<br>about myself</h1></div>
        <div class="about-row">
          <div class="about-label">Info</div>
          <div class="about-body">
            <p>Hi, I'm Zayne — a graphic designer and web developer based in Dubai. I design the visual side of a brand: identities, 2D illustration, mockups and social campaigns. Then I build the websites that hold it together.</p>
            <p>I'm currently a graphic designer at Office Inspirations and the founder of Corez.pro. My work sits where visual craft meets measurable growth: understand the audience, design for the platform the work will live on, then follow the analytics so the work earns attention.</p>
            <figure class="about-portrait">
              <img src="/assets/media/zayne-portrait.webp" width="900" height="1200" alt="Zayne Mundo, graphic designer and web developer, smiling with her chin resting on her hands" loading="lazy" decoding="async">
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
              <a class="about-link" href="/insights" data-native>Writing <span aria-hidden="true">↗</span></a>
              <a class="about-link" href="${PROFILE.corez}" target="_blank" rel="noreferrer">Corez.pro <span aria-hidden="true">↗</span></a>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  return shell("about", leftPanel("about", curvedCopy("about-arc", "Beyond the pixels.", "Beyond the pixels — about Zayne Mundo"), null), right);
}

/* ── Playground ──────────────────────────────────────────────────────────── */

const PLAYGROUND_COPY = "Away from the brief: offcuts, alternate directions and visual notes from the studio. Some became work. Some stayed play.";
const PLAYGROUND_FEATURED = new Set([6, 13]);

function playgroundIntro(extraClass, titleTag = "h1") {
  const count = String(GALLERY.length).padStart(2, "0");
  return `
    <div class="playground-intro ${extraClass}">
      <${titleTag} class="playground-title">Playground</${titleTag}>
      <p class="playground-lede">${PLAYGROUND_COPY}</p>
      <p class="playground-count" aria-label="${GALLERY.length} experiments">${count}</p>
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

/* ── Project detail ──────────────────────────────────────────────────────── */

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
        <div class="pl-project-row">
          <span class="pl-project-label">Year</span>
          <p>${escapeHtml(project.year)}</p>
        </div>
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
        <h2 class="project-section__label">${pad2(i + 1)} / ${escapeHtml(section.heading)}</h2>
        <div>
          <h2>${escapeHtml(section.heading)}</h2>
          ${(section.paras || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          ${section.subs ? `<div class="project-subs">${section.subs.map((sub) => `<div class="project-sub"><h3>${escapeHtml(sub.title)}</h3><p>${escapeHtml(sub.text)}</p></div>`).join("")}</div>` : ""}
        </div>
      </section>`,
    )
    .join("");
  const right = `
    <div class="page-scroll">
      <article class="project-page" style="--project-accent:${project.accent}">
        <figure class="project-hero-full">
          <img src="${project.hero}" srcset="${project.heroSm} 640w, ${project.hero} 1200w" sizes="(max-width: 900px) 100vw, 58vw" width="1200" height="1500" alt="${escapeHtml(project.heroAlt)}" fetchpriority="high" decoding="async">
        </figure>
        <header class="project-mobile-head">
          <a class="project-back" href="/">← Back to selected work</a>
          <div class="project-meta-top">
            <span class="accent">${project.n} / ${escapeHtml(project.category)}</span>
            <span>${escapeHtml(project.year)}</span>
            <span>${escapeHtml(project.client)}</span>
          </div>
          <h1>${escapeHtml(project.title)}</h1>
          <p class="project-tagline">${escapeHtml(project.tagline)}</p>
        </header>
        <div class="project-body">
          <p class="project-intro">${escapeHtml(project.intro)}</p>
          <div class="project-impact">
            ${project.impact.map((item) => `<div class="project-impact__item"><strong>${escapeHtml(item.value)}</strong><span>${escapeHtml(item.label)}</span></div>`).join("")}
          </div>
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
  if (state.orbitRaf) {
    window.cancelAnimationFrame(state.orbitRaf);
    state.orbitRaf = 0;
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
  const match = path.match(/^\/work\/([^/]+)$/);
  if (match) {
    const slug = decodeURIComponent(match[1]);
    const aliases = { "nordic-home-health": "nordic-home-healthcare" };
    const project = projectBySlug(aliases[slug] || slug);
    if (project) return { kind: "project", project };
  }
  return { kind: "notfound" };
}

function renderRoute({ focus = false } = {}) {
  closeLightbox(false);
  clearRouteTimers();
  const resolved = resolveRoute(window.location.pathname);
  state.route = resolved.kind;
  state.slug = resolved.project?.slug || null;
  state.index = 0;
  document.body.classList.remove("route-home", "route-about", "route-playground", "route-project", "route-notfound");
  document.body.classList.add(`route-${state.route}`);

  if (state.route === "home") {
    app.innerHTML = renderHome();
    setMeta("Zayne Mundo — Graphic Designer & Web Developer", PROFILE.intro);
    setupHome();
  } else if (state.route === "about") {
    app.innerHTML = renderAbout();
    setMeta("About — Zayne Mundo", "A bit more about Zayne Mundo: designer, developer and founder of Corez.pro, based in Dubai.");
  } else if (state.route === "playground") {
    app.innerHTML = renderPlayground();
    setMeta("Playground — Zayne Mundo", "Offcuts, alternate directions and visual notes from Zayne Mundo's studio.");
  } else if (state.route === "project") {
    app.innerHTML = renderProject(resolved.project);
    setMeta(`${resolved.project.title} — Zayne Mundo`, resolved.project.intro);
  } else {
    app.innerHTML = renderNotFound();
    setMeta("Page not found — Zayne Mundo", "That page is not part of the portfolio.");
  }
  syncControls();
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
    if (el.classList.contains("dock-button")) el.setAttribute("aria-label", state.soundOn ? "Turn ambient sound off" : "Turn ambient sound on");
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

function applyTheme(light) {
  if (state.inverted === light) return;
  state.inverted = light;
  if (light) root.dataset.invert = "on";
  else delete root.dataset.invert;
  syncThemeColor();
  syncControls();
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

function toggleInvert() {
  state.inverted = !state.inverted;
  if (state.inverted) root.dataset.invert = "on";
  else delete root.dataset.invert;
  syncThemeColor();
  const followsClock = state.inverted === prefersLightTheme();
  try {
    if (followsClock) {
      window.localStorage.removeItem("zm-invert");
      window.localStorage.removeItem("zm-invert-until");
    } else {
      window.localStorage.setItem("zm-invert", state.inverted ? "on" : "off");
      window.localStorage.setItem("zm-invert-until", String(nextThemeBoundary()));
    }
  } catch (error) {}
  syncControls();
  startThemeClock();
}

function ensureAudio() {
  if (state.audio) return state.audio;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  try {
    const ctx = new AudioContextClass();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 520;
    filter.Q.value = 0.45;
    filter.connect(master);
    const voices = [
      { freq: 110, type: "sine", gain: 0.46 },
      { freq: 164.81, type: "sine", gain: 0.24 },
      { freq: 220.4, type: "triangle", gain: 0.08 },
      { freq: 329.63, type: "sine", gain: 0.04 },
    ];
    const nodes = voices.map((voice) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = voice.type;
      osc.frequency.value = voice.freq;
      g.gain.value = voice.gain;
      osc.connect(g);
      g.connect(filter);
      osc.start();
      return osc;
    });
    state.audio = { ctx, master, nodes };
    return state.audio;
  } catch (error) {
    return null;
  }
}

function playTone(frequency = 440, duration = 0.45) {
  if (!state.soundOn || !state.audio) return;
  const { ctx, master } = state.audio;
  if (ctx.state !== "running") return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(master);
    osc.start();
    osc.stop(ctx.currentTime + duration + 0.04);
  } catch (error) {}
}

function toggleSound() {
  if (!state.soundOn) {
    const audio = ensureAudio();
    if (!audio) return;
    state.soundOn = true;
    audio.ctx.resume().catch(() => {});
    const now = audio.ctx.currentTime;
    audio.master.gain.cancelScheduledValues(now);
    audio.master.gain.setValueAtTime(Math.max(0.0001, audio.master.gain.value), now);
    audio.master.gain.linearRampToValueAtTime(0.021, now + 0.4);
    playTone(523.25, 0.75);
  } else {
    state.soundOn = false;
    if (state.audio) {
      const now = state.audio.ctx.currentTime;
      state.audio.master.gain.cancelScheduledValues(now);
      state.audio.master.gain.setValueAtTime(Math.max(0.0001, state.audio.master.gain.value), now);
      state.audio.master.gain.linearRampToValueAtTime(0, now + 0.3);
      window.setTimeout(() => {
        if (!state.soundOn && state.audio) state.audio.ctx.suspend().catch(() => {});
      }, 420);
    }
  }
  syncControls();
}

function openLightbox(index) {
  const lightbox = document.getElementById("lightbox");
  const item = GALLERY[index];
  if (!lightbox || !item) return;
  state.lastFocused = document.activeElement;
  const image = document.getElementById("lightboxImage");
  image.src = `/assets/gallery/${item.file}`;
  image.alt = `${item.title} — ${item.caption}`;
  document.getElementById("lightboxTitle").textContent = item.title;
  document.getElementById("lightboxCaption").textContent = item.caption;
  lightbox.hidden = false;
  document.body.classList.add("lightbox-open");
  lightbox.querySelector("[data-lightbox-close]")?.focus({ preventScroll: true });
}

function closeLightbox(restoreFocus = true) {
  const lightbox = document.getElementById("lightbox");
  if (!lightbox || lightbox.hidden) return;
  lightbox.hidden = true;
  document.body.classList.remove("lightbox-open");
  const image = document.getElementById("lightboxImage");
  if (image) {
    image.removeAttribute("src");
    image.alt = "";
  }
  if (restoreFocus && state.lastFocused && state.lastFocused.isConnected) state.lastFocused.focus({ preventScroll: true });
  state.lastFocused = null;
}

function initCursor() {
  const dot = document.getElementById("cursorDot");
  if (!dot) return;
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
      dot.classList.add("is-visible");
      const interactive = event.target.closest?.("a, button, [role='button']");
      dot.classList.toggle("is-link", Boolean(interactive));
    },
    { passive: true },
  );
  document.addEventListener("mouseleave", () => dot.classList.remove("is-visible"));
  const loop = () => {
    state.pointer.x += (state.pointer.tx - state.pointer.x) * 0.18;
    state.pointer.y += (state.pointer.ty - state.pointer.y) * 0.18;
    dot.style.transform = `translate3d(${state.pointer.x - 3.5}px, ${state.pointer.y - 3.5}px, 0)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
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
    const galleryItem = event.target.closest?.("[data-gallery-index]");
    if (galleryItem) {
      openLightbox(Number(galleryItem.dataset.galleryIndex));
      return;
    }
    const invert = event.target.closest?.("button[data-invert]");
    if (invert) {
      toggleInvert();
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
        lightbox.querySelector("[data-lightbox-close]")?.focus();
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
    if (state.route === "home") resetAutoAdvance();
  });
}

/* ── Boot ────────────────────────────────────────────────────────────────── */

function finishLoader() {
  const loader = document.getElementById("loader");
  document.body.classList.remove("is-loading");
  if (!loader) return;
  loader.classList.add("is-done");
  window.setTimeout(() => loader.remove(), 650);
}

function boot() {
  document.documentElement.style.removeProperty("--loader-pending");
  renderRoute({ focus: false });
  bindGlobalEvents();
  initCursor();
  state.inverted = root.dataset.invert === "on";
  syncThemeColor();
  startThemeClock();

  const start = performance.now();
  const minimum = reduceMotion.matches ? 0 : 620;
  const reveal = () => {
    const wait = Math.max(0, minimum - (performance.now() - start));
    window.setTimeout(() => {
      const fonts = document.fonts?.ready || Promise.resolve();
      Promise.race([fonts, new Promise((resolve) => window.setTimeout(resolve, 520))]).then(finishLoader);
    }, wait);
  };
  if (document.readyState === "complete") reveal();
  else window.addEventListener("load", reveal, { once: true });
  window.setTimeout(() => {
    if (!document.body.classList.contains("is-loading")) return;
    finishLoader();
  }, 1800);
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, { once: true });
else boot();
