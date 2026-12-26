import { Minus, Plus, RotateCcw, X } from "lucide-react";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { cn } from "@/lib/utils";
import { createGlobe, type EngineTarget, type GlobeEngine } from "./engine";

export interface GlobeMarker {
  id: string;
  lat: number;
  lng: number;
  title: string;
  /** When pins overlap, higher priority stays visible and the rest hide until zoomed in. Defaults to 0; ties keep array order. */
  priority?: number;
  /** Dot diameter in px. */
  size: number;
  /** Highlighted from outside, as on hover. */
  active?: boolean;
}

/** A camera position. `zoom` 1 fits the whole globe in the box; 2 doubles its radius. */
interface GlobeView {
  lat: number;
  lng: number;
  zoom: number;
}

interface InteractiveGlobeProps {
  markers: GlobeMarker[];
  /** Where the camera starts. */
  initialView: GlobeView;
  /** Where the camera flies once the globe is 40% on screen, and again whenever this changes. */
  zoomTo: GlobeView;
  selectedId: string | null;
  onMarkerSelect: (marker: GlobeMarker | null) => void;
  onMarkerHover: (id: string | null) => void;
  colors: { water: string; land: string; border: string; graticule: string; marker: string };
  /** Accessible name of the globe. */
  label: string;
  className?: string;
}

/** Liquid glass surface shared by the popover, the pin labels and the controls. */
const glass =
  "border border-white/50 bg-popover/95 text-popover-foreground shadow-[0_8px_32px_-8px_rgb(0_0_0/0.25),inset_0_1px_0_rgb(255_255_255/0.6)] backdrop-blur-sm dark:border-white/10 dark:bg-popover/90 dark:shadow-[0_8px_32px_-8px_rgb(0_0_0/0.6),inset_0_1px_0_rgb(255_255_255/0.08)]";

const toTarget = (v: GlobeView): EngineTarget => ({ c: [v.lng, v.lat], k: v.zoom });

export function InteractiveGlobe({
  markers,
  initialView,
  zoomTo,
  selectedId: selected,
  onMarkerSelect,
  onMarkerHover,
  colors,
  label,
  className,
}: InteractiveGlobeProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pins = useRef(new Map<string, HTMLButtonElement>());
  const engine = useRef<GlobeEngine | null>(null);
  const focusOnOpen = useRef(false);
  const popoverId = useId();
  const current = markers.find((m) => m.id === selected) ?? null;
  const [zoom, setZoom] = useState({ canZoomIn: true, canZoomOut: false, zoomed: false });

  const markersRef = useRef(markers);
  markersRef.current = markers;
  const onSelectRef = useRef(onMarkerSelect);
  onSelectRef.current = onMarkerSelect;

  const select = useCallback(
    (id: string | null, opts: { focusPopover?: boolean; returnFocus?: boolean } = {}) => {
      const prev = selected;
      focusOnOpen.current = Boolean(opts.focusPopover);
      onSelectRef.current(markersRef.current.find((m) => m.id === id) ?? null);
      if (!id && prev && opts.returnFocus) pins.current.get(prev)?.focus({ preventScroll: true });
    },
    [selected],
  );
  const selectRef = useRef(select);
  selectRef.current = select;

  // Engine lifetime: created once per mount (before the layout effects below push props into it).
  useLayoutEffect(() => {
    const e = createGlobe({
      root: rootRef.current!,
      canvas: canvasRef.current!,
      pin: (id) => pins.current.get(id) ?? null,
      popover: () => popoverRef.current,
      onBackgroundClick: () => selectRef.current(null),
      onZoomChange: setZoom,
    });
    engine.current = e;
    return () => {
      e.destroy();
      engine.current = null;
    };
  }, []);

  useLayoutEffect(() => engine.current?.setInitial(toTarget(initialView)), [initialView.lat, initialView.lng, initialView.zoom]);
  useLayoutEffect(() => engine.current?.setTarget(toTarget(zoomTo)), [zoomTo.lat, zoomTo.lng, zoomTo.zoom]);
  useLayoutEffect(
    () => engine.current?.setMarkers(markers.map(({ id, lat, lng, priority }) => ({ id, lat, lng, priority }))),
    [markers],
  );
  useLayoutEffect(() => {
    const m = markersRef.current.find((x) => x.id === selected);
    engine.current?.select(m ? m.id : null, m && focusOnOpen.current ? [m.lng, m.lat] : undefined);
    // The popover stays hidden (unfocusable) until the engine anchors it on the next frame.
    if (m && focusOnOpen.current)
      requestAnimationFrame(() => requestAnimationFrame(() => popoverRef.current?.focus({ preventScroll: true })));
    focusOnOpen.current = false;
  }, [selected]);
  useLayoutEffect(() => engine.current?.refreshColors(), [colors]);

  // Esc closes the popover and returns focus to its pin; a press outside the globe closes it.
  useEffect(() => {
    if (!current) return;
    const onKey = (e: KeyboardEvent) => {
      const a = document.activeElement;
      if (e.key !== "Escape" || (a && a !== document.body && !rootRef.current?.contains(a))) return;
      e.preventDefault();
      selectRef.current(null, { returnFocus: true });
    };
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) selectRef.current(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [current]);

  const style = Object.fromEntries(
    Object.entries(colors).map(([k, v]) => [`--interactive-globe-${k}`, v]),
  ) as CSSProperties;

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      style={style}
      className={cn("relative isolate h-[28rem] w-full min-w-0 overflow-hidden select-none", className)}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 size-full cursor-grab touch-pan-y data-[dragging]:cursor-grabbing [[data-zoomed]>&]:touch-none"
      />

      {markers.map((m) => (
        <button
          key={m.id}
          ref={(el) => {
            if (el) pins.current.set(m.id, el);
            else pins.current.delete(m.id);
          }}
          type="button"
          aria-label={m.title}
          aria-haspopup="dialog"
          aria-expanded={m.id === selected}
          aria-controls={m.id === selected ? popoverId : undefined}
          onPointerEnter={() => onMarkerHover(m.id)}
          onPointerLeave={() => onMarkerHover(null)}
          data-active={m.active || undefined}
          onClick={() => select(m.id === selected ? null : m.id, { focusPopover: m.id !== selected })}
          style={{ transform: "translate(-999px, -999px)" }}
          className="group/pin absolute top-0 left-0 -mt-3 -ml-3 grid size-6 place-items-center rounded-full outline-none transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
        >
          <span style={{ width: m.size, height: m.size }} className="rounded-full bg-(--interactive-globe-marker) shadow-[0_0_10px_2px_var(--interactive-globe-marker)] transition-[scale] group-hover/pin:scale-150 group-aria-expanded/pin:scale-150 group-data-active/pin:scale-[1.8] group-data-active/pin:ring-2 group-data-active/pin:ring-foreground motion-reduce:transition-none" />
          <span
            className={cn(
              glass,
              "pointer-events-none absolute top-full left-1/2 mt-1 -translate-x-1/2 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap opacity-0 transition-opacity group-data-active/pin:opacity-100 group-hover/pin:opacity-100 group-focus-visible/pin:opacity-100 group-aria-expanded/pin:opacity-0 motion-reduce:transition-none",
            )}
          >
            {m.title}
          </span>
        </button>
      ))}

      {current && (
        <GlobePopover
          ref={popoverRef}
          id={popoverId}
          marker={current}
          onClose={() => select(null, { returnFocus: true })}
          // Hidden until the engine anchors it to the pin on the next frame.
          style={{ visibility: "hidden" }}
          className="absolute top-0 left-0 z-10"
        />
      )}

      <div className={cn(glass, "absolute right-3 bottom-3 flex flex-col overflow-hidden rounded-xl")}>
        {(
          [
            ["Zoom in", Plus, () => engine.current?.zoomBy(1.6), zoom.canZoomIn],
            ["Zoom out", Minus, () => engine.current?.zoomBy(1 / 1.6), zoom.canZoomOut],
            ["Reset view", RotateCcw, () => engine.current?.reset(), zoom.zoomed],
          ] as const
        ).map(([name, Icon, run, enabled]) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            title={name}
            disabled={!enabled}
            onClick={run}
            className="grid size-9 place-items-center outline-none transition-colors hover:bg-foreground/10 focus-visible:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset disabled:opacity-35 disabled:hover:bg-transparent"
          >
            <Icon className="size-4" aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}

interface GlobePopoverProps {
  id: string;
  marker: GlobeMarker;
  onClose: () => void;
  className: string;
  style: CSSProperties;
}

/** Popover for one marker; the engine positions it (transform, `data-side`, `--arrow-x`). */
const GlobePopover = forwardRef<HTMLDivElement, GlobePopoverProps>(function GlobePopover({ id, marker, onClose, className, style }, ref) {
  const titleId = `${id}-title`;
  return (
    <div
      ref={ref}
      id={id}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      data-side="top"
      style={style}
      className={cn(
        glass,
        "group/pop relative w-72 max-w-[calc(100%-1rem)] rounded-2xl p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute left-[calc(var(--arrow-x)-0.5rem)] h-2 w-4 bg-popover/95 group-data-[side=bottom]/pop:bottom-full group-data-[side=bottom]/pop:[clip-path:polygon(50%_0,100%_100%,0_100%)] group-data-[side=top]/pop:top-full group-data-[side=top]/pop:[clip-path:polygon(0_0,100%_0,50%_100%)] dark:bg-popover/90"
      />
      <div className="flex items-start gap-2">
        <h3 id={titleId} className="min-w-0 flex-1 text-sm leading-snug font-semibold">
          {marker.title}
        </h3>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mt-1 -mr-1 grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
});
