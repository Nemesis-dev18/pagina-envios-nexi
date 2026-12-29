// Efectos locales. Las acciones de contacto y los formularios siguen en envios.js.
(() => {
  const root = document.documentElement;
  const hero = document.querySelector(".hero");
  const globe = hero?.querySelector(".globo");
  const orbit = hero?.querySelector(".airspace svg");
  const footer = document.querySelector(".terminal");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const meter = document.createElement("div");
  meter.className = "progress";
  meter.setAttribute("aria-hidden", "true");
  document.body.append(meter);
  let paused = false,
    quiet = true,
    visible = true,
    toggle;
  paused = window.nexiPreferencias.pausa;
  window.addEventListener("nexi:reiniciar", () => {
    paused = false;
    configure();
  });
  const animations = new Set();
  function play(element, frames, duration, delay = 0) {
    if (quiet || !element?.animate || element.matches(":focus-within")) return;
    const effect = element.animate(frames, {
      duration,
      delay,
      easing: "cubic-bezier(.18,.75,.24,1)",
      fill: "backwards",
    });
    animations.add(effect);
    effect.oncancel = effect.onfinish = () => animations.delete(effect);
  }
  function syncSky() {
    if (!orbit) return;
    if (quiet || !visible || document.hidden) orbit.pauseAnimations?.();
    else orbit.unpauseAnimations?.();
  }
  if (hero) {
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "motion-switch";
    toggle.addEventListener("click", () => {
      paused = !paused;
      window.nexiPreferencias.pausa = paused;
      configure();
    });
    hero.append(toggle);
  }
  // Un halo amplio por sección y un reflejo corto sobre el control activo.
  const lights = new Map();
  const active = new Set();
  let frame = 0,
    pointer = null,
    x = 0,
    y = 0,
    dx = 0,
    dy = 0,
    last = 0;
  function light(node, set) {
    if (!node) return;
    if (!lights.has(node)) {
      const layer = document.createElement("span");
      layer.className = "aurora";
      layer.setAttribute("aria-hidden", "true");
      layer.append(document.createElement("i"));
      node.append(layer);
      lights.set(node, layer);
    }
    set.add(lights.get(node));
  }
  function request() {
    if (!quiet && !frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    const ease = 1 - Math.exp(-Math.min(64, now - last || 16) / 82);
    last = now;
    let aimX = 0,
      aimY = 0;
    if (pointer) {
      x += (pointer.x - x) * ease;
      y += (pointer.y - y) * ease;
      if (pointer.sky && orbit) {
        aimX = (pointer.x / innerWidth - 0.5) * 34;
        aimY = (pointer.y / innerHeight - 0.5) * 26;
      }
      const bounds = [...active].map((layer) => [layer, layer.getBoundingClientRect()]);
      for (const [layer, box] of bounds) {
        layer.firstChild.style.transform =
          "translate3d(" + (x - box.left) + "px," + (y - box.top) + "px,0) translate(-50%,-50%)";
      }
    }
    dx += (aimX - dx) * ease;
    dy += (aimY - dy) * ease;
    if (globe) globe.style.transform = "translate3d(" + (-dx * .55) + "px," + (-dy * .55) + "px,0)";
    if (orbit) orbit.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
    if (
      Math.abs(dx - aimX) + Math.abs(dy - aimY) > 0.1 ||
      (pointer && Math.abs(pointer.x - x) + Math.abs(pointer.y - y) > 0.2)
    )
      request();
  }
  function follow(e) {
    if (quiet || e.pointerType === "touch") return;
    const panel = e.target.closest("section,.terminal");
    const control = e.target.closest(".btn,.line,.grid a");
    if (!panel && !control) {
      reset();
      return;
    }
    const next = new Set();
    light(panel, next);
    light(control, next);
    for (const item of active)
      if (!next.has(item)) {
        item.classList.remove("on");
        active.delete(item);
      }
    for (const item of next) {
      item.classList.add("on");
      active.add(item);
    }
    if (!pointer) {
      x = e.clientX;
      y = e.clientY;
      last = performance.now();
    }
    pointer = { x: e.clientX, y: e.clientY, sky: panel === hero };
    request();
  }
  function reset() {
    if (!pointer) return;
    for (const item of active) item.classList.remove("on");
    active.clear();
    pointer = null;
    request();
  }
  document.addEventListener("pointermove", follow, { passive: true });
  root.addEventListener("pointerleave", reset);
  window.addEventListener("blur", reset);
  document.addEventListener("visibilitychange", () => {
    reset();
    syncSky();
  });
  function progress() {
    const max = root.scrollHeight - innerHeight;
    meter.style.transform = "scaleX(" + (max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0) + ")";
  }
  addEventListener(
    "scroll",
    () => {
      reset();
      if (!quiet) progress();
    },
    { passive: true },
  );
  addEventListener("resize", () => {
    reset();
    if (!quiet) progress();
  });
  function configure() {
    quiet = reduced.matches || paused;
    root.classList.toggle("quiet", quiet);
    if (toggle) {
      toggle.title = paused ? "Reanudar animaciones" : "Pausar animaciones";
      toggle.setAttribute("aria-label", toggle.title);
      toggle.setAttribute("aria-pressed", String(paused));
    }
    if (quiet) {
      reset();
      cancelAnimationFrame(frame);
      frame = dx = dy = 0;
      if (orbit) orbit.style.transform = "";
      if (globe) globe.style.transform = "";
      for (const animation of animations) animation.cancel();
    }
    progress();
    syncSky();
  }
  configure();
  reduced.addEventListener("change", configure);
  const rise = [
    { opacity: 0, translate: "0 18px" },
    { opacity: 1, translate: "0 0" },
  ];
  if ("IntersectionObserver" in window) {
    const observe = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const el = entry.target;
        if (el === hero) {
          visible = entry.isIntersecting;
          syncSky();
          continue;
        }
        if (el === footer) {
          footer.classList.toggle("in-view", entry.isIntersecting);
          continue;
        }
        if (!entry.isIntersecting) continue;
        observe.unobserve(el);
        play(el, rise, 520, Number(el.dataset.delay || 0));
      }
    });
    if (hero) observe.observe(hero);
    observe.observe(footer);
    document
      .querySelectorAll(
        ".hero>div>*,.inner>h1,.inner>p,section h2,.grid>a,ol>li,.split .card,.dispatch,.directory-grid>div",
      )
      .forEach((el) => {
        if (el.matches(".grid>a,ol>li,.directory-grid>div,.hero>div>*")) {
          el.dataset.delay = [...el.parentElement.children].indexOf(el) * 55;
        }
        observe.observe(el);
      });
  }
  document.querySelectorAll("details").forEach((item) => {
    item.addEventListener("toggle", () => {
      if (item.open)
        play(
          item.querySelector("p"),
          [
            { opacity: 0, translate: "0 -6px" },
            { opacity: 1, translate: "0 0" },
          ],
          260,
        );
    });
  });
  document.querySelector("#toggle")?.addEventListener("click", () => {
    const nav = document.querySelector("#menu");
    if (nav.classList.contains("open")) play(nav, rise, 220);
  });
  // Separa la flecha del texto sin cambiar el enlace ni el nombre accesible.
  document.querySelectorAll("main a, .btn, .agent .chat").forEach((control) => {
    const text = control.lastChild;
    if (text?.nodeType !== Node.TEXT_NODE) return;
    const match = text.data.match(/[↗→]\s*$/u);
    if (!match) return;
    const arrow = document.createElement("span");
    arrow.className = "flecha";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = match[0].trim();
    text.data = text.data.slice(0, match.index);
    control.append(arrow);
  });
})();
