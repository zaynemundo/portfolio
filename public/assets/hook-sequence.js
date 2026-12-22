// A single coil of lacquered discs bends into five different answers.
// Sample the curves by distance so the ribs stay evenly spaced on tight turns.
const frames = [
  { label: "The hook", note: "Buyer awareness", radius: 47, bead: [0, 142, 24, 43],
    curve: [[-116,-64,-31],[-97,-118,5],[-47,-147,33],[33,-148,47],[100,-116,19],[114,-60,-19],[84,-14,-9],[13,25,30],[0,59,35]] },
  { label: "Scene", note: "Unaware", radius: 29, bead: [0, 0, 35, 77],
    curve: [[-207,0,0],[-168,-46,23],[-87,-99,6],[0,-119,-31],[92,-93,-25],[166,-46,-3],[207,0,0],[166,46,25],[90,95,22],[0,119,0],[-90,95,-25],[-165,46,-20],[-207,0,0]] },
  { label: "Friction", note: "Problem aware", radius: 34, bead: [110,-50,99,28],
    curve: Array.from({ length: 25 }, (_, i) => {
      const t = i * Math.PI / 12;
      return [68 * (Math.sin(t) + 2 * Math.sin(2*t)), -61 * (Math.cos(t) - 2 * Math.cos(2*t)) - 28, 75 * Math.sin(3*t)];
    }) },
  { label: "Method", note: "Solution aware", radius: 35, bead: [-167,-51,71,32],
    curve: Array.from({ length: 21 }, (_, i) => {
      const t = i * Math.PI / 10;
      return [185 * Math.sin(t), 98 * Math.sin(2*t), 72 * Math.cos(t)];
    }) },
  { label: "Proof", note: "Product aware", radius: 50, bead: [183,-131,61,44],
    curve: [[-186,-16,-54],[-96,78,10],[-48,115,47],[5,71,31],[79,-17,-26],[145,-93,-16]] },
  { label: "Action", note: "Most aware", radius: 37, bead: [-173,144,59,35],
    curve: [[-114,101,-50],[-10,13,-6],[115,-93,38],[136,-109,44],[96,-112,35],[-47,-112,6],[-93,-112,-1],[-47,-112,-12],[109,-112,-25],[142,-82,0],[142,93,45]] },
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
  return Array.from({ length: 144 }, (_, i) => {
    const distance = i * length / 143;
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

function render(ctx, from, to, t) {
  const mix = (a, b) => a + t * (b - a);
  const swell = Math.sin(Math.PI*t);
  const turn = .72*swell;
  const r = mix(from.radius, to.radius) * (1 - .23*swell);
  const points = from.points.map(([x,y,z], i) => {
    const next = to.points[i];
    const u = mix(x, next[0]), v = mix(z, next[2]);
    const wave = swell * Math.sin(i*.045 + 4*t);
    return [u*Math.cos(turn) - v*Math.sin(turn), mix(y, next[1]) + 45*wave,
      v*Math.cos(turn) + u*Math.sin(turn) + 68*wave];
  });
  const [bx, by, , br] = from.bead.map((v, i) => mix(v, to.bead[i]));
  const width = ctx.canvas.width, height = ctx.canvas.height;
  const scale = Math.min(width/530, height/434) * (1 - .10*swell);
  ctx.setTransform(scale, 0, 0, scale, width/2, height/2);
  ctx.clearRect(-width/scale, -height/scale, 2*width/scale, 2*height/scale);
  // Painter's order gives the loop real crossings. Each circular section
  // projects to an ellipse whose width depends on its depth tangent.
  const order = points.map((_,i)=>i).sort((a,b)=>points[a][2]-points[b][2]);
  for (const i of order) {
    const [x,y,z] = points[i];
    const a = points[i-1] || points[i], b = points[i+1] || points[i];
    const dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2];
    const angle = Math.atan2(dy,dx);
    const radius = r * (1 + z/1100);
    const halfWidth = Math.max(4, .42 * Math.hypot(dx, dy)) +
      Math.abs(dz) / (Math.hypot(dx,dy,dz) || 1) * radius;
    const c = Math.cos(angle), s = Math.sin(angle);
    ctx.setTransform(c*scale,s*scale,-s*scale,c*scale,width/2+x*scale,height/2+y*scale);
    const projection = .53*s - .84*c;
    const light = ctx.createLinearGradient(0,-radius,0,radius);
    const band = .5 + .25 * projection;
    for (const [offset, colour] of [[0,"#671302"],[.05,"#c12700"],[band-.15,"#ff4902"],
      [band-.025,"#ff873f"],[band,"#ffd39d"],[band+.055,"#ff8230"],[band+.17,"#fa4000"],
      [.96,"#a01a00"],[1,"#551000"]]) light.addColorStop(offset,colour);
    ctx.beginPath();
    ctx.ellipse(0,0,halfWidth,radius,0,0,Math.PI*2);
    ctx.fillStyle = light;
    ctx.fill();
    const shade = ctx.createLinearGradient(-halfWidth,0,halfWidth,0);
    shade.addColorStop(0,"#420100db");
    shade.addColorStop(.045,"#60100055");
    shade.addColorStop(.16,"#ffaf680e");
    shade.addColorStop(.8,"#ffaf680e");
    shade.addColorStop(.95,"#60100055");
    shade.addColorStop(1,"#420100d9");
    ctx.fillStyle = shade;
    ctx.fill();
    if (z < 0) {
      ctx.fillStyle = `rgba(55,5,2,${Math.min(.62, -z/245)})`;
      ctx.fill();
    }
  }
  ctx.setTransform(scale,0,0,scale,width/2,height/2);
  chrome(ctx, bx + swell*90, by - swell*65, br*(1-.48*swell));
}

const clamp = n => Math.min(1, Math.max(0, n));
const smooth = n => n * n * (3 - 2 * n);
const openings = frames.slice(1);

export function mountHookSequence(shell, reduced) {
  const list = shell.querySelector(".insight-body > ol");
  const heading = shell.querySelector(".insight-body h2");
  const scroll = shell.querySelector(".page-scroll");
  const panel = shell.querySelector(".panel-left--article");
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || !list || list.children.length !== openings.length ||
      heading?.textContent.trim() !== "Five ways to open an ad") return () => {};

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
  const shots = frames.map(f => ({ ...f, points: sample(f.curve) }));
  // Return to the question mark as the reader moves into the research.
  shots.push(shots[0]);
  let frame = 0;
  let active = -1;
  let last = -1;

  function paint(position) {
    const width = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    const height = Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 2));
    if (!width || !height) return;
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      last = -1;
    }
    const i = Math.floor(position);
    const t = smooth(clamp((position - i - .16) / .68));
    if (i+t === last) return;
    last = i+t;
    render(ctx, shots[i], shots[i+1] || shots[i], t);
    const step = Math.round(last) % frames.length;
    const shift = last - Math.round(last);
    label.setAttribute("transform", `translate(${-34*shift} 0)`);
    label.setAttribute("opacity", 1 - Math.abs(shift));
    if (step === active) return;
    active = step;
    plate.dataset.shot = String(step);
    label.textContent = frames[step].label.toUpperCase();
    label.setAttribute("font-size", step === 2 || !step ? "117" : "145");
    note.textContent = frames[step].note;
    rows.forEach((row, n) => {
      row.classList.toggle("is-current", n+1 === step);
      buttons[n].setAttribute("aria-current", String(n+1 === step));
    });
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

  function update() {
    frame = 0;
    if (reduced.matches) return paint(0);
    const centers = offsets();
    const next = centers.findIndex(y => y > 0);
    if (next === -1) {
      const after = -centers.at(-1) / rows.at(-1).offsetHeight;
      return paint(rows.length + clamp(after - .65));
    }
    const start = next ? centers[next-1] : centers[0] - rows[0].offsetHeight;
    paint(next + clamp(-start / (centers[next] - start)));
  }

  buttons.forEach((button, n) => button.addEventListener("click", () => {
    scroll.scrollBy({ top: offsets()[n], behavior: reduced.matches ? "instant" : "smooth" });
  }));

  function schedule() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  function layout() {
    if (mobile.matches) section.prepend(plate);
    else panel.append(plate);
    scroll.removeEventListener("scroll", schedule);
    if (!reduced.matches) scroll.addEventListener("scroll", schedule, { passive: true });
    schedule();
  }

  const observer = new ResizeObserver(schedule);
  observer.observe(scroll);
  observer.observe(list);
  observer.observe(canvas);
  mobile.addEventListener("change", layout);
  reduced.addEventListener("change", layout);
  layout();
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    scroll.removeEventListener("scroll", schedule);
    mobile.removeEventListener("change", layout);
    reduced.removeEventListener("change", layout);
  };
}
