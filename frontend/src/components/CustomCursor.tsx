import { useEffect, useRef, useState } from "react";
import { cursorStateFor, type CursorState as State } from "@/lib/cursorState";

/**
 * SHV cursor: a precise dot plus a small diamond (the SHV mark's shape) that follows it.
 * Only on devices with a fine pointer that can hover. Touch devices keep the native cursor.
 * Rules and states: docs/ui/CURSOR.md.
 *
 * States, chosen from the element under the pointer:
 *   default  - small diamond
 *   link     - a, [role=link]: diamond grows and fills softly
 *   button   - button, [role=button], summary, label[for]: diamond grows, dot hides
 *   card     - [data-cursor="card"] or .card-lift: large outline diamond; optional label from data-cursor-label
 *   drag     - [data-cursor="drag"], [draggable=true]: arrows label
 *   text     - inputs, textareas, contenteditable, selects: custom cursor hides, native caret shows
 *   disabled - :disabled, [aria-disabled=true]: dim, crossed
 *   busy     - [aria-busy=true] anywhere under the pointer: diamond turns
 */

const canUse = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const CustomCursor = () => {
  const [on, setOn] = useState(false);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>("default");
  const [label, setLabel] = useState("");
  const [down, setDown] = useState(false);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => setOn(canUse());
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  useEffect(() => {
    if (!on) return;
    const root = document.documentElement;
    root.classList.add("shv-cursor");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let x = -100, y = -100, rx = -100, ry = -100, frame = 0;
    const place = () => {
      // The ring eases toward the dot. With reduced motion it sits on the dot.
      const k = reduce ? 1 : 0.22;
      rx += (x - rx) * k;
      ry += (y - ry) * k;
      if (dot.current) dot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ring.current) ring.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(place) : 0;
    };
    const kick = () => { if (!frame) frame = requestAnimationFrame(place); };

    let last: Element | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      setHidden(false);
      const el = e.target as Element | null;
      if (el !== last) {
        last = el;
        const next = cursorStateFor(el);
        setState(next.state);
        setLabel(next.label);
      }
      kick();
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onLeave = () => setHidden(true);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);
    return () => {
      root.classList.remove("shv-cursor");
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, [on]);

  if (!on) return null;

  return (
    <div aria-hidden="true" className="shv-cursor-layer" data-state={state} data-down={down || undefined} data-hidden={hidden || state === "text" || undefined}>
      <div ref={ring} className="shv-cursor-ring">
        <span className="shv-cursor-diamond" />
        {label && <span className="shv-cursor-label">{label}</span>}
      </div>
      <div ref={dot} className="shv-cursor-dot" />
    </div>
  );
};

export default CustomCursor;
