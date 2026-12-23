import { createSculpture } from "./hook-sculpture.js";

// Sample the curves by distance so the ribs stay evenly spaced on tight turns.
const samples = 145;
const frames = [
  { label: "The hook", note: "Buyer awareness", radius: 46, bead: [0, 149, 24, 40],
    curve: [[-116,-64,-31],[-97,-118,5],[-47,-147,33],[33,-148,47],[100,-116,19],[114,-60,-19],[84,-14,-9],[18,16,25],[0,53,36]] },
  { label: "Scene", note: "Unaware", radius: 29, bead: [0, 0, 35, 70],
    curve: [[-207,0,0],[-168,-46,23],[-87,-99,6],[0,-119,-31],[92,-93,-25],[166,-46,-3],[207,0,0],[166,46,25],[90,95,22],[0,119,0],[-90,95,-25],[-165,46,-20],[-207,0,0]] },
  { label: "Friction", note: "Problem aware", radius: 34, bead: [112,-49,117,28],
    curve: Array.from({ length: 25 }, (_, i) => {
      const t = i * Math.PI / 12;
      return [68 * (Math.sin(t) + 2 * Math.sin(2*t)), -61 * (Math.cos(t) - 2 * Math.cos(2*t)) - 28, 75 * Math.sin(3*t)];
    }) },
  { label: "Method", note: "Solution aware", radius: 35, bead: [-167,-51,71,32],
    curve: Array.from({ length: 21 }, (_, i) => {
      const t = i * Math.PI / 10;
      return [185 * Math.sin(t), 98 * Math.sin(2*t), 72 * Math.cos(t)];
    }) },
  { label: "Proof", note: "Product aware", radius: 50, bead: [182,-132,53,39],
    curve: [[-186,-16,-54],[-96,78,10],[-48,115,47],[5,71,31],[69,-11,-26],[126,-76,-17]] },
  { label: "Action", note: "Most aware", radius: 37, bead: [-176,146,59,33],
    curve: [[-114,101,-50],[-10,13,-6],[97,-80,5],[124,-107,-17],[96,-112,-25],[-47,-112,-30],[-93,-112,-5],[-47,-112,19],[101,-112,42],[142,-72,45],[142,93,45]] },
];

function sample(curve) {
  const path = [];
  let length = 0;
  for (let i = 0; i < curve.length - 1; i++) {
    const a = curve[i-1] || curve[i], b = curve[i], c = curve[i+1], d = curve[i+2] || c;
    for (let j = 0; j <= 16; j++) {
      const t = j / 16;
      if (i && !j) continue;
      const point = b.map((v, k) => v + .5 * t * (c[k] - a[k] + t *
        (2*a[k] - 5*v + 4*c[k] - d[k] + t * (3*(v - c[k]) + d[k] - a[k]))));
      if (path.length) length += Math.hypot(...point.map((v, k) => v - path.at(-1)[k]));
      path.push([...point, length]);
    }
  }
  let cursor = 1;
  return Array.from({ length: samples }, (_, i) => {
    const distance = i * length / (samples - 1);
    while (cursor < path.length-1 && path[cursor][3] < distance) cursor++;
    const p = path[cursor-1], q = path[cursor];
    const t = (distance - p[3]) / (q[3] - p[3] || 1);
    return [0, 1, 2].map(k => p[k] + (q[k] - p[k]) * t);
  });
}

function chrome(ctx, x, y, r) {
  const metal = ctx.createRadialGradient(x+.12*r, y+1.8*r, .85*r, x+.12*r, y+1.8*r, 2.80*r);
  const colours = [[0,"#1f1d1d"],[.11,"#c2bcb8"],[.23,"#eee6dc"],[.33,"#645955"],[.39,"#1e1b1a"],
    [.44,"#060607"],[.47,"#282526"],[.48,"#e8e4e2"],[.55,"#fff"],[.88,"#7b797a"],[1,"#212127"]];
  for (const [offset, colour] of colours) metal.addColorStop(offset, colour);
  ctx.beginPath();
  ctx.arc(x,y,r,0,2*Math.PI);
  ctx.fillStyle = metal;
  ctx.fill();
  const edge = ctx.createRadialGradient(x-.02*r, y-.08*r, .57*r, x, y, r);
  edge.addColorStop(0, "transparent");
  edge.addColorStop(.68, "#15141666");
  edge.addColorStop(.92, "#ff6a2777");
  edge.addColorStop(1, "#fff8e9aa");
  ctx.fillStyle = edge;
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x-.41*r, y-.61*r, .28*r, .075*r, -.52, 0, 2*Math.PI);
  ctx.fillStyle = "#fff";
  ctx.fill();
}

// Browsers without WebGL still get the scroll-driven poses. Draw the same
// centerline in depth order, with a single reusable gradient.
function flatRenderer(canvas) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return {
    draw(points, radius, bead) {
      const { width, height } = canvas;
      const scale = Math.min(width/530, height/434);
      ctx.resetTransform();
      ctx.clearRect(0,0,width,height);
      const order = points.map((_, i) => i).sort((a,b) => points[a][2]-points[b][2]);
      ctx.setTransform(scale,0,0,scale,width/2,height/2);
      const gradient = ctx.createLinearGradient(0,-1,0,1);
      for (const [offset, colour] of [[0,"#ad2704"],[.18,"#ff5711"],[.25,"#ffbb88"],
          [.36,"#ff6508"],[.75,"#d83504"],[1,"#641500"]]) gradient.addColorStop(offset,colour);
      ctx.fillStyle = gradient;
      ctx.strokeStyle = "#70180455";
      ctx.lineWidth = .025;
      for (const i of order) {
        const [x,y,z] = points[i];
        const r = radius*(1+z/1750);
        ctx.setTransform(r*scale,0,0,r*scale,width/2+x*scale,height/2+y*scale);
        ctx.beginPath();
        ctx.arc(0,0,1,0,Math.PI*2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.setTransform(scale,0,0,scale,width/2,height/2);
      chrome(ctx,bead[0],bead[1],bead[3]);
    },
    dispose() {},
  };
}

const clamp = n => Math.min(1, Math.max(0, n));
const smooth = n => n * n * (3 - 2 * n);
const openings = frames.slice(1);

// Exact critically damped spring step. A wheel tick, a trackpad flick and
// a jump across several openings all converge on the selected pose without
// needing to finish a previous transition or play the skipped poses.
function spring(value, velocity, target, dt) {
  const rate = 12, decay = Math.exp(-rate * dt);
  const gap = value - target;
  const drift = (velocity + rate * gap) * dt;
  return [target + (gap + drift) * decay, (velocity - rate * drift) * decay];
}

function createPose() {
  const paths = frames.map(f => sample(f.curve));
  const points = paths[0].map(() => [0,0,0]);
  const bead = [0,0,0,0];
  const ribCounts = [43,59,78,66,37,63];
  const weights = frames.map((_,i) => Number(!i));
  const speeds = frames.map(() => 0);
  let yaw = 0, pitch = 0, vx = 0, vy = 0;

  function advance(target, dx, dy, dt) {
    let moving = false;
    for (let i=0; i<frames.length; i++) {
      const goal = Number(target === i);
      [weights[i],speeds[i]] = spring(weights[i], speeds[i], goal, dt);
      if (Math.abs(weights[i]-goal) < .0006 && Math.abs(speeds[i]) < .007) {
        weights[i] = goal;
        speeds[i] = 0;
      } else moving = true;
    }
    [yaw,vx] = spring(yaw,vx,dx,dt);
    [pitch,vy] = spring(pitch,vy,dy,dt);
    return moving || Math.abs(dx-yaw)+Math.abs(dy-pitch) > .00045;
  }

  function draw(renderer, label) {
    const largest = Math.max(...weights);
    const dominant = weights.indexOf(largest);
    // The chrome bead lifts towards the viewer as the tube folds.
    const lift = Math.min(1,4*largest*(1-largest));
    let radius = 0, ribs = 0;
    bead.fill(0);
    for (let j=0; j<frames.length; j++) {
      const w = weights[j];
      radius += w * frames[j].radius;
      ribs += w * ribCounts[j];
      for (let k=0; k<4; k++) bead[k] += w * frames[j].bead[k];
    }
    const turn = yaw + .48*lift;
    const c = Math.cos(turn), s = Math.sin(turn), cp = Math.cos(pitch), sp = Math.sin(pitch);
    function rotate(p) {
      const z = p[2]*c - p[0]*s;
      p[0] = p[0]*c + p[2]*s;
      p[2] = z*cp + p[1]*sp;
      p[1] = p[1]*cp - z*sp;
    }
    for (let i=0; i<samples; i++) {
      const p = points[i];
      p.fill(0);
      for (let j=0; j<frames.length; j++) {
        if (!weights[j]) continue;
        for (let k=0; k<3; k++) p[k] += weights[j]*paths[j][i][k];
      }
      p[2] += lift * 74*Math.sin(i*.064);
      rotate(p);
    }
    rotate(bead);
    bead[1] -= 26*lift;
    bead[2] += 135*lift;
    bead[3] *= 1 - .22*lift;
    renderer.draw(points, radius*(1-.28*lift), bead, ribs);

    const name = frames[dominant].label.toUpperCase();
    if (name !== label.textContent) {
      label.textContent = name;
      label.setAttribute("font-size", dominant === 2 || !dominant ? "117" : "145");
    }
    const fade = smooth(clamp((largest - .5)*2));
    label.setAttribute("opacity", fade);
    label.setAttribute("transform", `translate(${(1-fade)*Math.sign(speeds[dominant])*31} 0)`);
  }
  return { advance, draw };
}

export function mountHookSequence(shell, reduced) {
  const list = shell.querySelector(".insight-body > ol");
  const heading = shell.querySelector(".insight-body h2");
  const scroll = shell.querySelector(".page-scroll");
  const panel = shell.querySelector(".panel-left--article");
  if (!list || list.children.length !== openings.length ||
      heading?.textContent.trim() !== "Five ways to open an ad") return () => {};

  let canvas = document.createElement("canvas");
  let renderer = createSculpture(canvas, samples);
  if (!renderer) {
    canvas = document.createElement("canvas");
    renderer = flatRenderer(canvas);
    if (!renderer) return () => {};
  }

  const rows = [...list.children];
  const section = document.createElement("div");
  section.className = "hook-openings";
  list.before(section);
  section.append(list);
  list.setAttribute("role", "list");
  rows.forEach((row, i) => {
    const index = document.createElement("span");
    index.className = "hook-index";
    index.textContent = `0${i + 1}  /  ${openings[i].note}`;
    row.prepend(index);
  });

  const plate = document.createElement("div");
  plate.className = "hook-print";
  plate.innerHTML = `
    <div class="hook-art" aria-hidden="true">
      <svg viewBox="0 0 550 213" focusable="false">
        <g transform="rotate(-11 275 108)">
          <text class="hook-label" text-anchor="middle" x="271" y="149"
            textLength="479" lengthAdjust="spacingAndGlyphs"></text>
        </g>
      </svg>
    </div>
    <div class="hook-key">
      <span class="hook-note" aria-hidden="true"></span>
      <div class="hook-nav" role="group" aria-label="Jump to an opening">
        ${openings.map(({label, note}, i) =>
          `<button type="button" aria-label="Opening ${i+1}, ${note}, ${label}">0${i+1}</button>`).join("")}
      </div>
    </div>`;
  plate.querySelector(".hook-art").append(canvas);
  const label = plate.querySelector(".hook-label");
  const note = plate.querySelector(".hook-note");
  const buttons = [...plate.querySelectorAll("button")];
  const mobile = window.matchMedia("(max-width: 900px)");
  const pose = createPose();
  let frame = 0, lastTime = 0, active = -1, jump = -1;
  let dx = 0, dy = 0;
  let measure = true, resize = true, redraw = true;

  function select(step) {
    if (active === step) return;
    active = step;
    plate.dataset.shot = String(step);
    note.textContent = frames[step].note;
    rows.forEach((row, n) => {
      row.classList.toggle("is-current", n+1 === step);
      buttons[n].setAttribute("aria-current", String(n+1 === step));
    });
    redraw = true;
  }

  // Keep the active question in the reading area between navigation and dock.
  function offsets() {
    const top = mobile.matches ? plate.offsetHeight : 80;
    const bottom = mobile.matches ? 84 : 0;
    const viewport = scroll.getBoundingClientRect();
    const focus = viewport.top + top + (viewport.height - top - bottom) * .45;
    return rows.map(row => {
      const rect = row.getBoundingClientRect();
      return rect.top + rect.height/2 - focus;
    });
  }

  function readScroll() {
    if (reduced.matches) return select(0);
    const centers = offsets();
    if (jump >= 0) {
      if (Math.abs(centers[jump]) < 2) jump = -1;
      else return;
    }
    const nearest = centers.reduce((a,y,i) => Math.abs(y)<Math.abs(centers[a]) ? i : a, 0);
    if (centers[0] > rows[0].offsetHeight*.54 || centers.at(-1) < -rows.at(-1).offsetHeight*1.1) {
      select(0);
    } else if (!active || active < 0 || Math.abs(centers[active-1]) > Math.abs(centers[nearest])+10) {
      select(nearest+1);
    }
  }

  function tick(now) {
    frame = 0;
    if (measure) {
      measure = false;
      readScroll();
    }
    if (resize) {
      resize = false;
      const ratio = Math.min(window.devicePixelRatio, 2, 1100/Math.max(1,canvas.clientWidth));
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      redraw = true;
    }
    const dt = reduced.matches || document.hidden ? 2 :
      lastTime ? Math.min(.1,(now-lastTime)/1000) : 1/60;
    const moving = pose.advance(active,dx,dy,dt);
    if (redraw || moving || lastTime) pose.draw(renderer,label);
    redraw = false;
    lastTime = moving ? now : 0;
    if (moving) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function onScroll() {
    measure = true;
    schedule();
  }
  function onResize() {
    resize = true;
    onScroll();
  }
  function endJump() {
    if (jump < 0) return;
    jump = -1;
    onScroll();
  }
  function lean(event) {
    if (event.pointerType !== "mouse" || reduced.matches || mobile.matches) return;
    const box = panel.getBoundingClientRect();
    dx = ((event.clientX-box.left)/box.width - .5) * .45;
    dy = ((event.clientY-box.top)/box.height - .5) * .35;
    schedule();
  }
  function center() {
    dx = dy = 0;
    schedule();
  }
  function layout() {
    if (mobile.matches) section.prepend(plate);
    else panel.append(plate);
    jump = -1;
    center();
    onResize();
  }

  const events = new AbortController();
  const options = { passive:true, signal:events.signal };
  buttons.forEach((button, n) => button.addEventListener("click", () => {
    jump = n;
    select(n+1);
    schedule();
    scroll.scrollBy({ top: offsets()[n], behavior: "smooth" });
  }, options));
  const observer = new ResizeObserver(onResize);
  observer.observe(scroll);
  observer.observe(list);
  observer.observe(canvas);
  scroll.addEventListener("scroll", onScroll, options);
  for (const type of ["scrollend","wheel","touchstart","pointerdown","keydown"]) {
    scroll.addEventListener(type, endJump, options);
  }
  panel.addEventListener("pointermove", lean, options);
  panel.addEventListener("pointerleave", center, options);
  mobile.addEventListener("change", layout, options);
  reduced.addEventListener("change", layout, options);
  canvas.addEventListener("webglcontextlost", () => {
    const replacement = document.createElement("canvas");
    const fallback = flatRenderer(replacement);
    if (!fallback) return;
    observer.unobserve(canvas);
    canvas.replaceWith(replacement);
    canvas = replacement;
    renderer = fallback;
    observer.observe(canvas);
    onResize();
  }, options);
  layout();
  return () => {
    events.abort();
    cancelAnimationFrame(frame);
    observer.disconnect();
    renderer.dispose();
  };
}
