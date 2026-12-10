import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Logo } from "./Logo";
import { prefersReducedMotion } from "@/lib/motion";
import { heroReady } from "@/lib/ready";

/**
 * Branded loader. Tracks real readiness (fonts, window load, hero visual) with a hard cap,
 * so it never holds visitors longer than ~2.6s and shows for a minimum of ~0.9s for continuity.
 */
export function Loader({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const cb = useRef({ onReveal, onDone });
  cb.current = { onReveal, onDone };

  useEffect(() => {
    let cancelled = false;
    const reduced = prefersReducedMotion();
    const p = { v: 0 };
    const paint = () => {
      if (bar.current) bar.current.style.transform = `scaleX(${p.v})`;
    };
    const to = (v: number, d = 0.6) => gsap.to(p, { v, duration: d, ease: "power2.out", onUpdate: paint, overwrite: true });

    const ctx = gsap.context(() => {
      gsap.from(logo.current, { autoAlpha: 0, y: 16, duration: 0.9, ease: "power3.out" });
      to(0.3, 0.8);

      const minTime = new Promise<void>((r) => setTimeout(r, reduced ? 150 : 950));
      const fonts = (document.fonts?.ready ?? Promise.resolve()).then(() => to(0.6));
      const loaded =
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise<void>((r) => window.addEventListener("load", () => r(), { once: true }));
      const hero = heroReady.then(() => to(0.85));
      const cap = new Promise<void>((r) => setTimeout(r, 2600));

      Promise.race([Promise.all([minTime, fonts, loaded, hero]), cap]).then(() => {
        if (cancelled) return;
        to(1, 0.3);
        const exit = gsap.timeline({ delay: 0.35, onComplete: () => !cancelled && cb.current.onDone() });
        if (reduced) {
          exit.call(() => cb.current.onReveal()).to(root.current, { autoAlpha: 0, duration: 0.3 });
        } else {
          exit
            .to(logo.current, { autoAlpha: 0, y: -14, duration: 0.5, ease: "power3.in" })
            .call(() => cb.current.onReveal(), undefined, "-=0.1")
            .to(root.current, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, "<");
        }
      });
    }, root);

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  return (
    <div ref={root} role="status" aria-live="polite" className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-paper text-charcoal">
      <span className="sr-only">Loading The Smile World</span>
      <div ref={logo} className="flex flex-col items-center">
        <Logo tone="dark" className="scale-125 md:scale-150" />
        <div className="mt-10 h-px w-44 overflow-hidden bg-charcoal/15" aria-hidden="true">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-mauve" />
        </div>
      </div>
    </div>
  );
}
