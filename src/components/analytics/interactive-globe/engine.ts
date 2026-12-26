// Canvas orthographic globe with HTML pins and an anchored popover on top. Rendering runs on demand only while the
// globe is on screen; the camera flies once from the initial view to the target when ≥40% of it is visible.
import { geoDistance, geoGraticule, geoOrthographic, geoPath, type GeoProjection } from "d3-geo";
import { worldGeo, type Geometry, type LonLat } from "./geo";

/** Camera: rotation centre, zoom (globe radius / fitted radius) and the screen point the centre lands on. */
interface View {
  c: LonLat;
  k: number;
  x: number;
  y: number;
}
interface EngineMarker {
  id: string;
  lng: number;
  lat: number;
  /** Higher wins when pins overlap; ties keep input order. */
  priority?: number;
}
export interface EngineTarget {
  c: LonLat;
  k: number;
}
interface EngineOptions {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  pin: (id: string) => HTMLElement | null;
  popover: () => HTMLElement | null;
  onBackgroundClick: () => void;
  onZoomChange: (s: { canZoomIn: boolean; canZoomOut: boolean; zoomed: boolean }) => void;
}

/** Deepest zoom, as a multiple of the whole-globe fit. */
const MAX_ZOOM = 24;
const LOD0 = 1.6;
const LOD1 = 2.6;
const INTRO_MS = 1600;
const MOVE_MS = 900;
const PIN_R = 12;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function createGlobe(o: EngineOptions): GlobeEngine {
  const { root, canvas } = o;
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const world = worldGeo();
  const sphere = { type: "Sphere" } as const;
  const graticule = geoGraticule().step([20, 20])();
  const proj: GeoProjection = geoOrthographic().precision(0.3);
  const path = geoPath(proj, ctx);

  let W = 0;
  let H = 0;
  let dpr = 1;
  let R0 = 1;
  let markers: EngineMarker[] = [];
  let selected: string | null = null;
  let target: EngineTarget = { c: [0, 20], k: 1 };
  let initial = target;
  let introDone = false;
  let inView = false;
  let visible = false;
  let raf = 0;
  let cam: View = { c: [0, 20], k: 1, x: 0, y: 0 };
  let anim: { from: View; to: View; t0: number; ms: number } | null = null;
  let destroyed = false;

  // ---------- Colours: read from the root's CSS custom properties (theme tokens resolved by the browser) ----------
  let C = { water: "", land: "", border: "", graticule: "" };
  function readColors() {
    const cs = getComputedStyle(root);
    const v = (n: string) => cs.getPropertyValue(`--interactive-globe-${n}`).trim();
    C = { water: v("water"), land: v("land"), border: v("border"), graticule: v("graticule") };
  }

  // ---------- Camera ----------
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R0 = Math.max(1, Math.min(W, H) / 2 - 8);
  }
  const resolve = (t: EngineTarget): View => ({ c: t.c, k: clamp(t.k, 0.5, MAX_ZOOM), x: W / 2, y: H / 2 });
  const homeView = () => resolve(target);

  function moveTo(to: View, ms: number) {
    if (reduced.matches || ms === 0) {
      anim = null;
      cam = to;
    } else anim = { from: { ...cam }, to, t0: performance.now(), ms };
    request();
  }
  function step(now: number) {
    if (!anim) return false;
    const t = clamp((now - anim.t0) / anim.ms);
    const e = easeIO(t);
    const { from: a, to: b } = anim;
    const lerp = (p: number, q: number) => p + (q - p) * e;
    // Shortest way round in longitude.
    const dl = ((((b.c[0] - a.c[0]) % 360) + 540) % 360) - 180;
    cam = {
      c: [a.c[0] + dl * e, lerp(a.c[1], b.c[1])],
      k: Math.exp(lerp(Math.log(a.k), Math.log(b.k))),
      x: lerp(a.x, b.x),
      y: lerp(a.y, b.y),
    };
    if (t >= 1) anim = null;
    return Boolean(anim);
  }

  // ---------- Drawing ----------
  const shape = (g: Geometry) => {
    ctx.beginPath();
    path(g);
  };
  const fill = (color: string, alpha = 1) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = alpha;
    ctx.fill();
    ctx.globalAlpha = 1;
  };
  const stroke = (color: string, width: number, alpha = 1) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.globalAlpha = alpha;
    ctx.stroke();
    ctx.globalAlpha = 1;
  };

  function drawMap() {
    const k = cam.k;
    const R = R0 * k;
    const gA = 1 - clamp((k - LOD0) / (LOD1 - LOD0));
    shape(sphere);
    fill(C.water);
    if (gA > 0) {
      // Soft limb shading and a graticule while the whole globe shows; both fade out as the camera closes in.
      const g = ctx.createRadialGradient(cam.x - R * 0.25, cam.y - R * 0.3, R * 0.4, cam.x, cam.y, R);
      g.addColorStop(0, "transparent");
      g.addColorStop(1, C.graticule);
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.6 * gA;
      ctx.fill();
      ctx.globalAlpha = 1;
      shape(graticule);
      stroke(C.graticule, 0.6, 0.6 * gA);
    }
    shape(world.land);
    fill(C.land);
    shape(world.borders);
    stroke(C.border, 0.9);
    shape(sphere);
    stroke(C.graticule, 1.5, gA);
  }

  // ---------- Pins: back-facing ones hidden, overlapping lower-priority ones hidden, faded while moving ----------
  type Placed = { el: HTMLElement; id: string; x: number; y: number; pr: number; order: number };
  const facing = (ll: LonLat) => geoDistance(ll, cam.c) < Math.PI / 2 - 0.08;
  const anchors = new Map<string, { x: number; y: number; on: boolean }>();
  /** Dot scale: small dots on the whole globe, full size once zoomed in on a region. */
  const pinScale = (k: number) => 0.45 + 0.55 * clamp((k - 1) / 4);
  function placePins(moving: boolean) {
    const s = pinScale(cam.k);
    // Dot radius (6px × scale) plus its 2px ring and a little air.
    const min = 2 * (6 * s + 2) + 4;
    const placed: Placed[] = [];
    anchors.clear();
    markers.forEach((m, order) => {
      const el = o.pin(m.id);
      if (!el) return;
      const ll: LonLat = [m.lng, m.lat];
      const p = proj(ll);
      const on = Boolean(p) && facing(ll) && p![0] > -PIN_R && p![0] < W + PIN_R && p![1] > -PIN_R && p![1] < H + PIN_R;
      if (!on) {
        el.hidden = true;
        return;
      }
      // The selected pin always wins so its popover keeps an anchor.
      const pr = m.id === selected ? Infinity : (m.priority ?? 0);
      placed.push({ el, id: m.id, x: p![0], y: p![1], pr, order });
    });
    // Declutter: keep pins in priority order and hide any that would overlap one already kept.
    placed.sort((a, b) => b.pr - a.pr || a.order - b.order);
    const kept: Placed[] = [];
    for (const p of placed) {
      const clash = kept.some((q) => Math.hypot(p.x - q.x, p.y - q.y) < min);
      p.el.hidden = clash;
      if (clash) continue;
      kept.push(p);
      p.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      p.el.style.setProperty("--pin-s", s.toFixed(3));
      // Pins fade out while the globe spins or is dragged; the selected one stays with its popover.
      const fade = moving && p.id !== selected;
      p.el.style.opacity = fade ? "0" : "";
      p.el.style.pointerEvents = fade ? "none" : "";
      anchors.set(p.id, { x: p.x, y: p.y, on: true });
    }
  }

  /** Popover: above the pin (below when there is no room), clamped to the globe box and the viewport. */
  function placePopover() {
    const el = o.popover();
    if (!el) return;
    const a = selected ? anchors.get(selected) : undefined;
    el.style.visibility = a ? "visible" : "hidden";
    if (!a) return;
    const pw = el.offsetWidth;
    const ph = el.offsetHeight;
    const box = root.getBoundingClientRect();
    const pad = 8;
    // Arrow (8px) tip lands 2px off the pin's edge.
    const gap = PIN_R + 10;
    // Horizontal room: the globe box intersected with the viewport.
    const minX = Math.max(pad, pad - box.left);
    const maxX = Math.min(W - pad, innerWidth - box.left - pad) - pw;
    const x = clamp(a.x - pw / 2, minX, Math.max(minX, maxX));
    const minY = Math.max(pad, pad - box.top);
    const maxY = Math.min(H - pad, innerHeight - box.top - pad) - ph;
    const above = a.y - gap - ph >= minY;
    const y = clamp(above ? a.y - gap - ph : a.y + gap, minY, Math.max(minY, maxY));
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    el.dataset.side = above ? "top" : "bottom";
    el.style.setProperty("--arrow-x", `${clamp(a.x - x, 16, pw - 16).toFixed(1)}px`);
  }

  let zoomState = "";
  function syncZoom() {
    const k = anim ? anim.to.k : cam.k;
    const home = homeView();
    const s = { canZoomIn: k < MAX_ZOOM * 0.999, canZoomOut: k > 1.001, zoomed: Math.abs(k - home.k) > home.k * 0.02 || geoDistance(cam.c, home.c) > 0.01 };
    const key = JSON.stringify(s);
    if (key === zoomState) return;
    zoomState = key;
    root.toggleAttribute("data-zoomed", k > 1.02);
    o.onZoomChange(s);
  }

  function draw(now: number) {
    const moving = step(now);
    proj.rotate([-cam.c[0], -cam.c[1]]).scale(R0 * cam.k).translate([cam.x, cam.y]);
    ctx.clearRect(0, 0, W, H);
    drawMap();
    placePins(moving || canvas.hasAttribute("data-dragging"));
    placePopover();
    syncZoom();
    return moving;
  }
  const loop = (now: number) => {
    raf = 0;
    if (!visible || destroyed) return;
    if (draw(now)) raf = requestAnimationFrame(loop);
  };
  function request() {
    if (visible && !raf && !destroyed) raf = requestAnimationFrame(loop);
  }

  function intro() {
    if (introDone || !inView || W === 0) return;
    introDone = true;
    moveTo(homeView(), INTRO_MS);
  }

  // ---------- Zoom and drag: +/− buttons, ctrl/⌘ + wheel, pinch, drag to rotate ----------
  function zoomBy(f: number, ms = 320) {
    const from = anim ? anim.to : cam;
    moveTo({ ...from, k: clamp(from.k * f, 1, MAX_ZOOM) }, ms);
  }
  function rotateBy(dx: number, dy: number) {
    anim = null;
    const deg = 180 / (Math.PI * R0 * cam.k);
    cam = { ...cam, c: [cam.c[0] - dx * deg, clamp(cam.c[1] + dy * deg, -80, 80)] };
    request();
  }
  let dragged = 0;
  const onWheel = (e: WheelEvent) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    anim = null;
    cam = { ...cam, k: clamp(cam.k * Math.exp(-clamp(d, -100, 100) * 0.01), 1, MAX_ZOOM) };
    request();
  };
  const touches = new Map<number, { x: number; y: number }>();
  const local = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    touches.set(e.pointerId, local(e));
    if (touches.size === 1) dragged = 0;
    canvas.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    const prev = touches.get(e.pointerId);
    if (!prev) return;
    const p = local(e);
    if (touches.size >= 2) {
      const [a0, b0] = [...touches.values()];
      touches.set(e.pointerId, p);
      const [a1, b1] = [...touches.values()];
      const d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y);
      const d1 = Math.hypot(a1.x - b1.x, a1.y - b1.y);
      rotateBy((a1.x + b1.x - a0.x - b0.x) / 2, (a1.y + b1.y - a0.y - b0.y) / 2);
      if (d0 > 0) cam = { ...cam, k: clamp(cam.k * (d1 / d0), 1, MAX_ZOOM) };
      dragged = 99;
      return;
    }
    touches.set(e.pointerId, p);
    // A finger rotates only when zoomed in; otherwise the page scrolls (touch-action) and the browser cancels it.
    if (e.pointerType === "touch" && !root.hasAttribute("data-zoomed")) return;
    dragged += Math.hypot(p.x - prev.x, p.y - prev.y);
    if (dragged > 6) canvas.dataset.dragging = "";
    rotateBy(p.x - prev.x, p.y - prev.y);
  };
  const onUp = (e: PointerEvent) => {
    touches.delete(e.pointerId);
    if (!touches.size && canvas.hasAttribute("data-dragging")) {
      delete canvas.dataset.dragging;
      request(); // bring the faded pins back
    }
  };
  const onClick = () => {
    if (dragged <= 6) o.onBackgroundClick();
  };
  canvas.addEventListener("wheel", onWheel, { passive: false });
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("click", onClick);

  // ---------- Observers ----------
  const visIO = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) request();
  });
  const introIO = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        inView = true;
        intro();
      }
    },
    { threshold: 0.4 },
  );
  const ro = new ResizeObserver(() => {
    resize();
    if (introDone) moveTo({ ...(anim ? anim.to : cam), x: W / 2, y: H / 2 }, 0);
    else {
      cam = resolve(initial);
      if (reduced.matches) {
        introDone = true;
        cam = homeView();
      }
      intro();
    }
    request();
  });
  // Theme switches: class/style/data-theme on <html> or the OS colour scheme.
  const themeMO = new MutationObserver(() => {
    readColors();
    request();
  });
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  const onScheme = () => {
    readColors();
    request();
  };
  readColors();
  visIO.observe(root);
  introIO.observe(root);
  ro.observe(canvas);
  themeMO.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  scheme.addEventListener("change", onScheme);

  return {
    setMarkers(m: EngineMarker[]) {
      markers = m;
      request();
    },
    setInitial(t: EngineTarget) {
      initial = t;
      if (!introDone && W) cam = resolve(initial);
      request();
    },
    /** New target: flies there if the intro already ran, otherwise the intro picks it up. */
    setTarget(t: EngineTarget) {
      target = t;
      if (introDone) moveTo(homeView(), MOVE_MS);
      request();
    },
    /** Select a pin; the camera brings it to the centre without zooming out. */
    select(id: string | null, ll?: LonLat) {
      selected = id;
      if (id && ll) {
        const from = anim ? anim.to : cam;
        moveTo({ c: ll, k: from.k, x: W / 2, y: H / 2 }, MOVE_MS);
      }
      request();
    },
    zoomBy,
    reset() {
      moveTo(homeView(), MOVE_MS);
    },
    refreshColors: onScheme,
    destroy() {
      destroyed = true;
      cancelAnimationFrame(raf);
      visIO.disconnect();
      introIO.disconnect();
      ro.disconnect();
      themeMO.disconnect();
      scheme.removeEventListener("change", onScheme);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("click", onClick);
      // Release the backing store right away instead of waiting for GC.
      canvas.width = 0;
      canvas.height = 0;
    },
  };
}

export interface GlobeEngine {
  setMarkers(m: EngineMarker[]): void;
  setInitial(t: EngineTarget): void;
  setTarget(t: EngineTarget): void;
  select(id: string | null, ll?: LonLat): void;
  zoomBy(f: number, ms?: number): void;
  reset(): void;
  refreshColors(): void;
  destroy(): void;
}
