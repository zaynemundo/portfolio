// The artwork is one sheet of six scenes in reading order, three per row.
const deck = [
  {
    title: "My tiny roommate",
    subject: "Pet hamster",
    art: "A hamster in black glasses and an orange scarf holding a sunflower seed",
    note: "The hamster is my pet. The glasses are mine. I thought we could share them for a few pictures.",
    ink: "#244eb3",
  },
  {
    title: "My first sushi",
    subject: "In the kitchen",
    art: "My hamster rolling sushi on a bamboo mat",
    note: "I love to cook, and I made sushi for the first time. Please admire the roll for a second before you eat it.",
    ink: "#ae381d",
  },
  {
    title: "The Hatta hike",
    subject: "Hatta, Dubai",
    art: "A tiny hiker with an orange backpack looking out over Hatta Dam",
    note: "I hiked in Hatta, Dubai. Those rocky peaks and that stretch of blue are the Dubai I’d put on a postcard.",
    ink: "#006b79",
  },
  {
    title: "Up in the air",
    subject: "Travel",
    art: "My hamster in headphones watching the sunset from a plane",
    note: "I love travelling. On this trip, I’ve given my hamster the window seat.",
    ink: "#234e6d",
  },
  {
    title: "One more page",
    subject: "Studying",
    art: "My hamster with a pencil and an open notebook under a green desk lamp",
    note: "I like studying. My hamster can borrow the pencil, but I still have to do the reading.",
    ink: "#20604a",
  },
  {
    title: "One more rep",
    subject: "At the gym",
    art: "My hamster in a headband lifting a miniature barbell",
    note: "I like going to the gym. That barbell looks a lot heavier when you’re the size of a hamster.",
    ink: "#a13d09",
  },
];

const twoDigits = (n) => String(n).padStart(2, "0");
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

const flipIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
  <path d="M3 10a9.2 9.2 0 0 1 16.5-3L21 9M21 3v6h-6M21 14A9.2 9.2 0 0 1 4.5 17L3 15M3 21v-6h6"/>
</svg>`;

function print({ title, subject, art, note, ink }, index, escape) {
  const number = twoDigits(index + 1);
  const scene = `${(index % 3) * 50}% ${Math.floor(index / 3) * 100}%`;
  return `
    <button class="pass-card" type="button" aria-pressed="false" aria-label="Flip card — ${escape(title)}" aria-describedby="pass-photo-${number}">
      <span class="pass-turn" style="--scene:${scene};--stamp-ink:${ink}">
        <span class="pass-face pass-front">
          <span class="pass-eyelet" aria-hidden="true"></span>
          <span class="pass-head"><b>ZM<span>.</span></b><span>OFF DUTY / ${number}</span></span>
          <span id="pass-photo-${number}" class="pass-photo" role="img" aria-label="${escape(art)}"></span>
          <span class="pass-note">
            <span><strong>${escape(title)}</strong><small>${escape(subject)}</small></span>
            <span class="pass-flip">Flip ${flipIcon}</span>
          </span>
        </span>
        <span class="pass-face pass-back" aria-hidden="true">
          <span class="pass-eyelet"></span>
          <span class="pass-postmark">
            <span>From Zayne<br>Dubai, UAE</span>
            <span class="pass-stamp"></span>
          </span>
          <span class="pass-letter" id="pass-letter-${number}">${escape(note)}</span>
          <span class="pass-sign"><i>— Zayne</i>${flipIcon}</span>
        </span>
      </span>
    </button>`;
}

export function studioPass(escape) {
  return `
    <div class="about-roll" role="region" aria-label="Off duty. Scroll or use the arrow keys to browse personal cards." tabindex="0" style="--turns:${deck.length - 1}">
      <div class="pass-stage">
        <div class="pass-scene">
          <svg class="pass-orbit" viewBox="0 0 600 810" aria-hidden="true">
            <defs><path id="pass-track" d="M300 682a264 264 0 1 1 .01 0"/></defs>
            <g class="about-wheel">
              <text text-anchor="middle">
                <textPath href="#pass-track" startOffset="35%" textLength="334" lengthAdjust="spacingAndGlyphs">Beyond the pixels.</textPath>
                <textPath href="#pass-track" startOffset="63%" textLength="248" lengthAdjust="spacingAndGlyphs">Zayne Mundo.</textPath>
              </text>
              <circle cx="24" cy="462" r="5"/>
              <circle cx="576" cy="462" r="5"/>
            </g>
            <g opacity=".4" stroke="currentColor">
              ${Array.from({ length: 61 }, (_, i) => `<path d="M300 716v-${i % 5 ? 6 : 13}" transform="rotate(${2 * i - 60} 300 418)"/>`).join("")}
            </g>
            <path class="pass-needle" d="M300 719v-23" stroke="var(--accent)" stroke-width="4"/>
          </svg>
          <div class="pass-pivot">
            <span class="pass-hardware" aria-hidden="true">
              <span class="pass-band pass-band-back"></span>
              <span class="pass-band pass-band-front"><span>✳ &nbsp; ZAYNE MUNDO &nbsp; ✳ &nbsp; ZAYNE MUNDO &nbsp; ✳</span></span>
            </span>
            ${deck.map((card, i) => print(card, i, escape)).join("")}
          </div>
        </div>
        <div class="pass-pager" role="group" aria-label="Browse personal cards">
          <button type="button" aria-label="Previous card" data-step="-1">←</button>
          <span aria-live="polite" aria-atomic="true"><b>01</b> / ${twoDigits(deck.length)}</span>
          <button type="button" aria-label="Next card" data-step="1">→</button>
        </div>
      </div>
    </div>`;
}

export function mountStudioPass(roll, reduced) {
  const narrow = window.matchMedia("(max-width: 900px)");
  const panel = roll.parentElement;
  const portrait = panel.closest(".site-shell").querySelector(".about-portrait");
  const pivot = roll.querySelector(".pass-pivot");
  const wheel = roll.querySelector(".about-wheel");
  const needle = roll.querySelector(".pass-needle");
  const cards = [...roll.querySelectorAll(".pass-card")];
  const counter = roll.querySelector(".pass-pager b");
  const count = cards.length;
  const wrap = (i) => (i % count + count) % count;
  const abort = new AbortController();
  const listen = (el, type, handler) => el.addEventListener(type, handler, { signal: abort.signal });
  let width = 0, step = 0, active = -1, frame = 0, last = 0;
  let position = 0, target = 0, velocity = 0;
  let swing = 0, speed = 0, drag = null, ignoreClick = false;

  function flip(card, showNote) {
    card.setAttribute("aria-pressed", String(showNote));
    card.querySelector(".pass-front").setAttribute("aria-hidden", String(showNote));
    card.querySelector(".pass-back").setAttribute("aria-hidden", String(!showNote));
    card.setAttribute("aria-describedby", card.querySelector(showNote ? ".pass-letter" : ".pass-photo").id);
  }

  function select(index) {
    if (active === index) return;
    active = index;
    counter.textContent = twoDigits(index + 1);
    const focused = cards.includes(document.activeElement);
    cards.forEach((card, i) => {
      const visible = i === index;
      card.inert = !visible && !(reduced.matches && !narrow.matches);
      if (card.inert && card.getAttribute("aria-pressed") === "true") flip(card, false);
      if (visible) card.setAttribute("aria-current", "true");
      else card.removeAttribute("aria-current");
    });
    if (focused) cards[index].focus({ preventScroll: true });
  }

  function draw() {
    select(wrap(Math.round(position)));
    // The pin is the common origin of the cards, the clasp and the two bands.
    const lift = Math.min(3, Math.abs(velocity) * 0.3);
    pivot.style.transform = `translate3d(${swing * 0.46}cqw, ${-lift + swing * swing * 0.002}cqw, 0) rotate(${swing}deg)`;
    const progress = clamp(position / Math.max(1, count - 1), 0, 1);
    const angle = progress * 7 - 3.5 + clamp(velocity * 3, -22, 22) - swing * 0.5;
    wheel.setAttribute("transform", `rotate(${angle} 300 418)`);
    needle.setAttribute("transform", `rotate(${60 - progress * 120} 300 418)`);
    cards.forEach((card, i) => {
      // Wrap the two neighbours around the pin, even at the ends of the book.
      const delta = i - position;
      const d = delta - count * Math.round(delta / count);
      const distance = Math.abs(d);
      const hand = Math.sign(d);
      const fold = distance < 1 ? Math.sin(Math.PI * distance) ** 2 : 0;
      const spread = clamp(2 - distance, 0, 1);
      const fan = -hand * (13 * Math.min(distance, 1) * spread + 22 * fold);
      const scale = 1 - 0.022 * Math.min(distance, 2);
      card.style.zIndex = String(100 - Math.round(distance * 20));
      card.style.transform = `perspective(165cqw) rotateZ(${fan - 4}deg) rotateY(${hand * fold * 64}deg) rotateX(${-lift * 1.4}deg) scale(${scale})`;
      card.style.setProperty("--shade", Math.min(distance * 0.15 + fold * 0.2, 0.3));
    });
  }

  function animate(now) {
    // Exact damping for the page turn. A second, looser spring carries the
    // weight of the whole deck after a page has settled or a drag is released.
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    const gap = position - target, k = 10.5, decay = Math.exp(-k * dt);
    const drift = (velocity + k * gap) * dt;
    position = target + (gap + drift) * decay;
    velocity = (velocity - k * drift) * decay;
    const lean = drag ? drag.lean : 0;
    const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n;
    for (let i = 0; i < n; i++) {
      speed += ((lean - swing) * (drag ? 330 : 76) - speed * (drag ? 27 : 10) - clamp(velocity, -6, 6) * 60) * h;
      swing += speed * h;
    }
    const moving = Math.abs(position - target) + Math.abs(velocity) > 0.001 ||
      Math.abs(swing - lean) + Math.abs(speed) > 0.01;
    if (!moving) {
      position = target;
      swing = lean;
      velocity = speed = 0;
    }
    draw();
    frame = moving ? requestAnimationFrame(animate) : 0;
  }

  function wake() {
    if (frame || !width || reduced.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(animate);
  }

  function scroll() {
    if (!step) return;
    const value = clamp(roll.scrollTop / step, 0, count - 1);
    target = Math.round(value) + (value - Math.round(value)) * 0.13;
    wake();
  }

  function layout() {
    cancelAnimationFrame(frame);
    frame = velocity = speed = swing = 0;
    drag = null;
    width = pivot.clientWidth;
    const stacked = reduced.matches && !narrow.matches;
    step = !stacked && !narrow.matches && count > 1 ? (roll.scrollHeight - roll.clientHeight) / (count - 1) : 0;
    const previous = Math.max(0, active);
    active = -1;
    if (stacked || !width) {
      wheel.removeAttribute("transform");
      needle.removeAttribute("transform");
      pivot.style.removeProperty("transform");
      cards.forEach((card) => card.removeAttribute("style"));
      select(0);
      return;
    }
    position = target = step ? clamp(Math.round(roll.scrollTop / step), 0, count - 1) : previous;
    draw();
  }

  function advance(direction) {
    const next = wrap(Math.round(target) + direction);
    // Across the first/last boundary, turn just one card.
    position += count * Math.round((next - position) / count);
    target = next;
    if (step) roll.scrollTop = next * step;
    if (reduced.matches) {
      position = target;
      draw();
    } else wake();
  }

  // On a phone the same passes live below the portrait. Keep the vertical
  // gesture for the biography and take only horizontal swipes.
  function place() {
    if (narrow.matches) portrait.after(roll);
    else panel.prepend(roll);
    roll.setAttribute("aria-label", narrow.matches
      ? "Off duty. Swipe or use the arrows to browse personal cards."
      : "Off duty. Scroll or use the arrow keys to browse personal cards.");
    layout();
  }

  listen(roll, "scroll", scroll);
  listen(roll, "click", (event) => {
    const button = event.target.closest("[data-step]");
    if (button) return advance(Number(button.dataset.step));
    const card = event.target.closest(".pass-card");
    if (!card || card.inert || (ignoreClick && event.detail)) return;
    flip(card, card.getAttribute("aria-pressed") !== "true");
  });
  listen(roll, "keydown", (event) => {
    if ((reduced.matches && !narrow.matches) || event.ctrlKey || event.altKey || event.metaKey) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      advance(event.key === "ArrowRight" ? 1 : -1);
    }
  });
  listen(roll, "pointerdown", (event) => {
    ignoreClick = false;
    if ((reduced.matches && !narrow.matches) || event.button !== 0 || !event.isPrimary || event.target.closest("[data-step]")) return;
    drag = { id: event.pointerId, x: event.clientX, lean: 0 };
  });
  listen(roll, "pointermove", (event) => {
    if (drag?.id !== event.pointerId) return;
    if (!event.buttons) {
      drag = null;
      wake();
      return;
    }
    const dx = event.clientX - drag.x;
    if (!ignoreClick && Math.abs(dx) < 6) return;
    if (!ignoreClick) roll.setPointerCapture(event.pointerId);
    ignoreClick = true;
    drag.lean = clamp(-dx / width * 52, -14, 14);
    wake();
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    // Touch starts with implicit capture on the card. Transferring capture
    // to the roll also sends a bubbling loss event from that card.
    if (event.type === "lostpointercapture" && event.target !== roll) return;
    if (event.type === "pointerup" && Math.abs(drag.lean) > 6) advance(Math.sign(drag.lean));
    drag = null;
    wake();
  }
  listen(roll, "pointerup", release);
  listen(roll, "pointercancel", release);
  listen(roll, "lostpointercapture", release);
  listen(narrow, "change", place);
  listen(reduced, "change", layout);
  const resize = new ResizeObserver(layout);
  resize.observe(roll);
  place();
  return () => {
    abort.abort();
    resize.disconnect();
    cancelAnimationFrame(frame);
  };
}
