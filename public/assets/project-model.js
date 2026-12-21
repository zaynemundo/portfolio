import {
  Box3, CanvasTexture, DirectionalLight, GLTFLoader, HemisphereLight, Mesh,
  MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator,
  RoomEnvironment, Scene, Vector3, WebGLRenderer,
} from "./vendor/project-three.js";

const radians = Math.PI / 180;
const clamp = (x, min, max) => Math.max(min, Math.min(max, x));

// Trace each mesh where it touches the floor. A single elliptical shadow would
// bridge the gap between the counter and the separate flag stand.
function footprint(points) {
  points.sort((a, b) => a.x - b.x || a.y - b.y);
  function edge(vertices) {
    const hull = [];
    for (const p of vertices) {
      while (hull.length > 1) {
        const a = hull[hull.length - 2], b = hull[hull.length - 1];
        if ((b.x - a.x) * (p.y - a.y) > (b.y - a.y) * (p.x - a.x)) break;
        hull.pop();
      }
      hull.push(p);
    }
    return hull.slice(0, -1);
  }
  return edge(points).concat(edge(points.reverse()));
}

function groundShadow(model, size, vehicle) {
  const width = size.x + size.y * 0.65, depth = size.z + size.y * 0.65;
  const scale = 640 / Math.max(width, depth);
  const image = document.createElement("canvas");
  image.width = Math.round(width * scale);
  image.height = Math.round(depth * scale);
  const ctx = image.getContext("2d");
  ctx.translate(image.width / 2, image.height / 2);
  ctx.fillStyle = "#fff";
  if (vehicle) {
    ctx.globalAlpha = 0.23;
    ctx.filter = `blur(${size.y * scale * 0.09}px)`;
    ctx.fillRect(-size.x * scale * 0.4, -size.z * scale * 0.46, size.x * scale * 0.8, size.z * scale * 0.92);
  }
  const v = new Vector3();
  ctx.beginPath();
  model.traverse((mesh) => {
    if (!mesh.isMesh || new Box3().setFromObject(mesh).min.y > 0.05) return;
    const points = [], position = mesh.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      if (v.y < 0.05) points.push({ x: v.x * scale, y: v.z * scale });
    }
    const polygon = footprint(points);
    if (polygon.length < 3) return;
    ctx.moveTo(polygon[0].x, polygon[0].y);
    polygon.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.closePath();
  });
  for (const [blur, opacity] of [[0.041, 0.22], [0.009, 0.34]]) {
    ctx.filter = `blur(${Math.max(1, blur * scale * size.y)}px)`;
    ctx.globalAlpha = opacity;
    ctx.fill();
  }
  const shadow = new Mesh(new PlaneGeometry(width, depth), new MeshBasicMaterial({
    map: new CanvasTexture(image), color: 0x342a23, transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.001;
  return shadow;
}

function lightStudio(scene, renderer) {
  const generator = new PMREMGenerator(renderer);
  const studio = new RoomEnvironment();
  try {
    // Soft reflections on lacquer, foil and metal without an external HDR file.
    scene.environment = generator.fromScene(studio, 0.055, 0.1, 50, { size: 64 }).texture;
    scene.environmentIntensity = 0.4;
  } finally {
    generator.dispose();
    studio.dispose();
  }
  scene.add(new HemisphereLight(0xfffaf5, 0xf1f3ff, 1));
  for (const [x, y, z, tint, power] of [
    [-3, 6, 4, 0xfffcf8, 1.52], [4, 2, 4, 0xf3f7ff, 0.7], [1, 2, -3, 0xfffffa, 1.12],
  ]) {
    const light = new DirectionalLight(tint, power);
    light.position.set(x, y, z);
    scene.add(light);
  }
}

function disposeScene(scene) {
  const resources = new Set(), bitmaps = new Set();
  scene.traverse((mesh) => {
    if (mesh.geometry) resources.add(mesh.geometry);
    for (const material of [].concat(mesh.material || [])) {
      resources.add(material);
      for (const value of Object.values(material)) {
        if (!value?.isTexture) continue;
        resources.add(value);
        if (value.image?.close) bitmaps.add(value.image);
      }
    }
  });
  resources.forEach((item) => item.dispose());
  bitmaps.forEach((image) => image.close());
  scene.environment?.dispose();
}

// Return a fitted camera distance for this exact view. Preserve the user's
// zoom across resize and rotations, including a truck turning broadside.
function frameCamera(camera, size, yaw, pitch, zoom) {
  const direction = new Vector3().setFromSphericalCoords(1, Math.PI / 2 - pitch, yaw);
  const right = new Vector3(direction.z, 0, -direction.x).normalize();
  const up = new Vector3().crossVectors(direction, right);
  const tangent = Math.tan(camera.fov * radians / 2);
  const corner = new Vector3();
  let distance = 0;
  for (const a of [-0.5, 0.5]) for (const b of [-0.5, 0.5]) for (const c of [-0.5, 0.5]) {
    corner.set(a, b, c).multiply(size);
    const extent = Math.max(Math.abs(right.dot(corner)) / camera.aspect, Math.abs(up.dot(corner)));
    distance = Math.max(distance, direction.dot(corner) + extent / (0.87 * tangent));
  }
  camera.position.copy(direction).multiplyScalar(distance);
  camera.position.y += size.y / 2;
  camera.lookAt(0, size.y / 2, 0);
  camera.zoom = zoom;
  camera.updateProjectionMatrix();
}

function bindInput(canvas, signal, { turn, zoom, reset }) {
  const positions = new Map();
  let lastTap;
  const on = (name, handler) => canvas.addEventListener(name, handler, { signal });
  const pinch = () => {
    const [a, b] = positions.values();
    return Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
  };
  on("pointerdown", (e) => {
    if (e.button !== 0 || positions.size >= 2) return;
    canvas.setPointerCapture(e.pointerId);
    positions.set(e.pointerId, { x: e.clientX, y: e.clientY, travel: 0 });
    canvas.style.cursor = "grabbing";
    if (positions.size > 1) lastTap = null;
  });
  on("pointermove", (e) => {
    const point = positions.get(e.pointerId);
    if (!point) return;
    const before = positions.size === 2 && pinch();
    const dx = e.clientX - point.x, dy = e.clientY - point.y;
    point.x = e.clientX;
    point.y = e.clientY;
    point.travel += Math.hypot(dx, dy);
    if (before) zoom(pinch() / before);
    else turn(-dx * 4.6 / canvas.clientWidth, dy * 2.3 / canvas.clientHeight);
  });
  function release(e) {
    const pt = positions.get(e.pointerId);
    if (!pt) return;
    positions.delete(e.pointerId);
    if (!positions.size) canvas.style.cursor = "grab";
    if (e.type !== "pointerup" || pt.travel > 8 || positions.size) {
      lastTap = null;
    } else if (lastTap && e.timeStamp - lastTap.time < 350 && Math.hypot(pt.x - lastTap.x, pt.y - lastTap.y) < 26) {
      reset();
      lastTap = null;
    } else {
      lastTap = { ...pt, time: e.timeStamp };
    }
  }
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) on(event, release);
  on("wheel", (e) => {
    if (!e.altKey || !e.cancelable) return;
    e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY * 0.003, -0.4, 0.4)));
  });
  on("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case "ArrowRight": turn(0.18, 0); break;
      case "ArrowLeft": turn(-0.18, 0); break;
      case "ArrowUp": turn(0, 0.11); break;
      case "ArrowDown": turn(0, -0.11); break;
      case "+": case "=": zoom(1.2); break;
      case "-": zoom(1 / 1.2); break;
      case "Home": case "0": reset(); break;
      default: return;
    }
    e.preventDefault();
    e.stopPropagation();
  });
}

/** Mount one self-contained GLB. Angles use radians. zoom(1.2) magnifies by 20%. */
export async function mountModel(container, url, label) {
  const canvas = document.createElement("canvas");
  canvas.tabIndex = 0;
  canvas.setAttribute("aria-label", `${label}. Drag or use arrow keys to rotate. Pinch or use plus and minus to zoom. Double-tap or press Home to reset.`);
  Object.assign(canvas.style, { display: "block", width: "100%", height: "100%", cursor: "grab", touchAction: "pan-y" });
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!gl) throw new Error("WebGL 2 unavailable");

  const scene = new Scene(), camera = new PerspectiveCamera(27, 1, 0.01, 150);
  const events = new AbortController();
  let renderer, observer, frame = 0;
  function dispose() {
    if (events.signal.aborted) return;
    events.abort();
    observer?.disconnect();
    cancelAnimationFrame(frame);
    disposeScene(scene);
    renderer?.dispose();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    canvas.remove();
  }

  try {
    renderer = new WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
    const { scene: model } = await new GLTFLoader().loadAsync(url);
    scene.add(model);
    const bounds = new Box3().setFromObject(model, true);
    if (bounds.isEmpty()) throw new Error("Empty GLB");
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    model.position.sub(center);
    model.position.y += size.y / 2;
    model.updateMatrixWorld(true);

    // All models face +Z. The fleet needs a side view to show the wraps.
    const vehicle = size.z > size.x && size.z > size.y;
    const initialYaw = radians * (vehicle ? -58 : size.x > size.y ? -22 : -25);
    const initialPitch = radians * (vehicle ? 11 : 9);
    let yaw = initialYaw, pitch = initialPitch, magnification = 1;
    lightStudio(scene, renderer);
    scene.add(groundShadow(model, size, vehicle));

    function draw() {
      frame = 0;
      frameCamera(camera, size, yaw, pitch, magnification);
      renderer.render(scene, camera);
    }
    function update() {
      if (!frame && !events.signal.aborted) frame = requestAnimationFrame(draw);
    }
    function resize() {
      const width = container.clientWidth, height = container.clientHeight;
      if (!(width && height)) return;
      camera.aspect = width / height;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      update();
    }
    function turn(horizontal, vertical) {
      yaw += horizontal;
      pitch = clamp(pitch + vertical, 0.01, 1.48);
      update();
    }
    function zoom(factor) {
      magnification = clamp(magnification * factor, 0.65, 4);
      update();
    }
    function reset() {
      yaw = initialYaw;
      pitch = initialPitch;
      magnification = 1;
      update();
    }

    bindInput(canvas, events.signal, { turn, reset, zoom });
    observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    cancelAnimationFrame(frame);
    draw();
    if (gl.isContextLost()) throw new Error("WebGL context lost");
    container.append(canvas);
    return { dispose, reset, rotate: (deltaRadians) => turn(deltaRadians, 0), zoom };
  } catch (error) {
    dispose();
    throw error;
  }
}
