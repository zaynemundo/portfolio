// Only the poster is needed until the visitor asks for the interactive model.
export function modelViewer({ models, modelRatio }, escapeHtml) {
  return `
    <figure class="project-hero model-viewer">
      <div class="model-options" role="group" aria-label="Choose a model">
        ${models.map((item, i) => `
          <button type="button" data-model="${i}" aria-pressed="${i === 0}">${escapeHtml(item.name)}</button>`).join("")}
      </div>
      <div class="model-stage"${modelRatio ? ` style="--model-ratio:${escapeHtml(modelRatio)}"` : ""}>
        <div class="model-canvas"></div>
        <button type="button" class="model-poster">
          <img src="${escapeHtml(models[0].poster)}" alt="${escapeHtml(models[0].label)}" fetchpriority="high">
          <span>
            <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-linejoin="round" aria-hidden="true">
              <path d="M9 1 16 5V13L9 17 2 13V5Z M2 5 9 9 16 5 M9 9V17"/>
            </svg>
            <span>View in 3D</span>
          </span>
        </button>
      </div>
      <div class="model-tools" role="group" aria-label="3D controls" hidden>
        <button type="button" data-action="left" aria-label="Rotate left">←</button>
        <button type="button" data-action="right" aria-label="Rotate right">→</button>
        <button type="button" data-action="out" aria-label="Zoom out">−</button>
        <button type="button" data-action="in" aria-label="Zoom in">+</button>
        <button type="button" data-action="reset">Reset</button>
        <button type="button" data-action="photo">Still</button>
      </div>
      <figcaption aria-live="polite">${escapeHtml(models[0].label)}</figcaption>
    </figure>`;
}

export function setupModelViewer(viewer, models) {
  const poster = viewer.querySelector(".model-poster");
  const image = poster.querySelector("img");
  const prompt = poster.querySelector("span span");
  const caption = viewer.querySelector("figcaption");
  const stage = viewer.querySelector(".model-canvas");
  const tools = viewer.querySelector(".model-tools");
  const options = viewer.querySelectorAll("[data-model]");
  let selected = models[0];
  let active;
  let revision = 0;

  function dispose() {
    revision++;
    active?.dispose();
    active = null;
  }

  function showStill() {
    dispose();
    tools.hidden = true;
    poster.hidden = false;
    image.src = selected.poster;
    image.alt = selected.label;
    poster.disabled = false;
    prompt.textContent = "View in 3D";
    caption.textContent = selected.label;
  }

  async function showModel(focus = false) {
    const request = ++revision;
    poster.disabled = true;
    prompt.textContent = "Loading…";
    caption.textContent = `Loading 3D · ${selected.label}`;
    try {
      const { mountModel } = await import("./project-model.js");
      if (revision !== request) return;
      const model = await mountModel(stage, selected.src, selected.label);
      // A different model or page may have been selected during the download.
      if (revision !== request) {
        model.dispose();
        return;
      }
      active = model;
      poster.hidden = true;
      tools.hidden = false;
      caption.textContent = `${selected.label} · Drag to rotate`;
      const canvas = stage.querySelector("canvas");
      canvas.addEventListener("webglcontextlost", fallback, { once: true });
      if (focus) canvas.focus({ preventScroll: true });
    } catch {
      fallback();
    }

    function fallback() {
      if (revision !== request) return;
      showStill();
      prompt.textContent = "Retry 3D";
      caption.textContent = "3D is unavailable. You can still switch views and see the artwork below.";
    }
  }

  for (const option of options) {
    option.addEventListener("click", () => {
      const next = models[option.dataset.model];
      if (next === selected) return;
      const interactive = Boolean(active) || poster.disabled;
      selected = next;
      for (const button of options) button.setAttribute("aria-pressed", String(option === button));
      showStill();
      if (interactive) showModel();
    });
  }
  poster.addEventListener("click", () => showModel(true));
  tools.addEventListener("click", (event) => {
    if (!active) return;
    switch (event.target.dataset.action) {
      case "left": active.rotate(-Math.PI / 6); break;
      case "right": active.rotate(Math.PI / 6); break;
      case "out": active.zoom(1 / 1.2); break;
      case "in": active.zoom(1.2); break;
      case "reset": active.reset(); break;
      case "photo":
        showStill();
        poster.focus({ preventScroll: true });
        break;
    }
  });
  return dispose;
}
