import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger, hasFinePointer, prefersReducedMotion } from "@/lib/motion";

/** 3px mauve progress line pinned to the top of the viewport. Transform-only, driven by ScrollTrigger. */
export function ScrollProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current!;
    const set = gsap.quickSetter(el, "scaleX");
    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 0,
      end: "max",
      onUpdate: (self) => set(self.progress),
    });
    set(trigger.progress);
    return () => trigger.kill();
  }, []);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[90] h-[3px]" role="presentation">
      <div ref={bar} className="h-full origin-left scale-x-0 bg-mauve shadow-[0_0_0_0.5px_rgba(255,255,255,0.55)]" />
    </div>
  );
}

/**
 * Contextual cursor label. Only appears over elements with [data-cursor="Label"] on fine pointers.
 * Native cursor is preserved everywhere else (text, forms, buttons).
 */
export function CursorLabel() {
  const wrap = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!hasFinePointer() || prefersReducedMotion()) return;
    const el = wrap.current!;
    gsap.set(el, { xPercent: -50, yPercent: -50, scale: 0, autoAlpha: 0 });
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    let visible = false;
    const show = (label: string) => {
      if (text.current) text.current.textContent = label;
      if (!visible) {
        visible = true;
        gsap.to(el, { scale: 1, autoAlpha: 1, duration: 0.5, ease: "expo.out", overwrite: "auto" });
      }
    };
    const hide = () => {
      if (visible) {
        visible = false;
        gsap.to(el, { scale: 0, autoAlpha: 0, duration: 0.35, ease: "power3.out", overwrite: "auto" });
      }
    };
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const zone = (e.target as Element | null)?.closest<HTMLElement>("[data-cursor]");
      if (zone && !(e.target as Element).closest("button, a, input, textarea, select, label")) show(zone.dataset.cursor ?? "");
      else hide();
    };
    const leave = () => hide();
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);
  return (
    <div ref={wrap} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[80] flex h-20 w-20 items-center justify-center rounded-full bg-mauve text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white opacity-0">
      <span ref={text} />
    </div>
  );
}
