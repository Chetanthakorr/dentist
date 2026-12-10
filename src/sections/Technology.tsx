import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { Button, SectionLabel } from "@/components/ui";
import { LogoMark } from "@/components/Logo";
import { StaticTooth } from "@/components/StaticTooth";
import { ErrorBoundary } from "@/components/Media";
import { technologyHighlights } from "@/data/content";
import { useInView, useMediaQuery, useReducedMotion, webglSupported } from "@/lib/hooks";
import type { ModelKind, ViewerControl } from "@/three/ViewerCanvas";

const ViewerCanvas = lazy(() => import("@/three/ViewerCanvas"));

export function Technology() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = technologyHighlights[activeIdx];
  const kind: ModelKind = current.model;

  return (
    <section id="technology" className="section-overlap overflow-hidden bg-paper pb-28 pt-28 text-charcoal md:pb-44 md:pt-44">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionLabel index="03">Innovation in Dentistry</SectionLabel>
            <h2 data-reveal="lines" className="mt-8 font-display text-[clamp(3rem,6.5vw,6.8rem)] leading-[0.92] tracking-tight">
              Modern Technology. <em className="text-mauve">More Personalized</em> Care.
            </h2>
          </div>
          <div data-reveal="fade-up" className="space-y-4 lg:col-span-4 lg:justify-self-end">
            <p className="max-w-sm text-[0.98rem] leading-relaxed text-ash">
              At The Smile World, we integrate advanced dental technology into our diagnostic and treatment processes to support precision, patient comfort, and effective care.
            </p>
            <p className="max-w-sm text-sm leading-relaxed text-ash/85">
              Our modern approach helps us understand your dental needs more accurately and create personalized treatment plans focused on your oral health.
            </p>
          </div>
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 lg:order-1 lg:col-span-5">
            <ul data-reveal="stagger" className="divide-y divide-charcoal/10 border-y border-charcoal/10">
              {technologyHighlights.map((m, i) => (
                <li key={m.id} data-item>
                  <button
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    aria-pressed={activeIdx === i}
                    className="group relative w-full py-6 text-left"
                  >
                    <span className="flex items-baseline gap-5">
                      <span className={cn("text-[0.68rem] font-semibold tracking-[0.2em] transition-colors duration-500", activeIdx === i ? "text-mauve" : "text-charcoal/40")}>
                        0{i + 1}
                      </span>
                      <span className={cn("font-display text-3xl leading-none transition-[color,transform] duration-700 ease-expo md:text-4xl", activeIdx === i ? "translate-x-2 text-charcoal" : "text-charcoal/45 group-hover:text-charcoal/80")}>
                        {m.title}
                      </span>
                    </span>
                    <span className={cn("grid transition-[grid-template-rows,opacity] duration-700 ease-expo", activeIdx === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <span className="overflow-hidden">
                        <span className="mt-4 block max-w-sm pl-[2.9rem] text-sm leading-relaxed text-ash">{m.text}</span>
                      </span>
                    </span>
                    <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-[-1px] h-px origin-left bg-mauve transition-transform duration-1000 ease-expo", activeIdx === i ? "scale-x-100" : "scale-x-0")} />
                  </button>
                </li>
              ))}
            </ul>
            <div data-reveal="fade-up" className="mt-8">
              <Button href="#team" variant="mauve">Explore Our Clinic</Button>
            </div>
          </div>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <Viewer kind={kind} label={`0${activeIdx + 1} / ${current.title}`} />
          </div>
        </div>
      </div>
    </section>
  );
}

function Viewer({ kind, label }: { kind: ModelKind; label: string }) {
  const [mountRef, near] = useInView<HTMLDivElement>("500px 0px", true);
  const [activeRef, visible] = useInView<HTMLDivElement>("0px");
  const [ready, setReady] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const ctl = useRef<ViewerControl>({ rotY: 0.4, rotX: 0, dragging: false });
  const last = useRef({ x: 0, y: 0 });
  const reduced = useReducedMotion();
  const small = useMediaQuery("(max-width: 767px)");
  const gl = typeof window !== "undefined" && webglSupported();

  useEffect(() => {
    ctl.current.rotX = 0;
  }, [kind]);

  const onDown = (e: React.PointerEvent) => {
    ctl.current.dragging = true;
    last.current = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!ctl.current.dragging) return;
    ctl.current.rotY += (e.clientX - last.current.x) * 0.009;
    ctl.current.rotX += (e.clientY - last.current.y) * 0.004;
    last.current = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: React.PointerEvent) => {
    ctl.current.dragging = false;
    (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = 0.25;
    if (e.key === "ArrowLeft") ctl.current.rotY -= step;
    else if (e.key === "ArrowRight") ctl.current.rotY += step;
    else if (e.key === "ArrowUp") ctl.current.rotX -= 0.12;
    else if (e.key === "ArrowDown") ctl.current.rotX += 0.12;
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={(n) => {
        wrap.current = n;
        (mountRef as React.RefObject<HTMLDivElement | null>).current = n;
        (activeRef as React.RefObject<HTMLDivElement | null>).current = n;
      }}
      data-cursor="Drag"
      tabIndex={0}
      role="group"
      aria-label="Interactive 3D anatomical dental model. Use arrow keys or drag to rotate."
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onKeyDown={onKey}
      className="relative aspect-[5/4] w-full touch-pan-y select-none overflow-hidden rounded-[1.75rem] bg-white ring-1 ring-charcoal/10 md:aspect-[16/11] lg:aspect-auto lg:h-[min(74vh,720px)]"
    >
      {/* loading / fallback mark */}
      <div className={cn("absolute inset-0 grid place-items-center transition-opacity duration-1000", ready ? "opacity-0" : "opacity-100")} aria-hidden="true">
        <LogoMark className="h-14 w-auto opacity-60" />
      </div>

      {near && gl && (
        <div className={cn("absolute inset-0 transition-opacity duration-1000", ready ? "opacity-100" : "opacity-0")}>
          <ErrorBoundary fallback={<StaticTooth className="mx-auto h-full max-h-[80%] py-8" />}>
            <Suspense fallback={null}>
              <ViewerCanvas kind={kind} ctl={ctl.current} active={visible} quality={small ? "lite" : "high"} reduced={reduced} onReady={() => setReady(true)} />
            </Suspense>
          </ErrorBoundary>
        </div>
      )}
      {!gl && <StaticTooth className="mx-auto h-full max-h-[85%] py-8" />}

      {/* HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-5 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/65 md:p-7">
        <span key={label} className="swap-in">{label}</span>
        <span>Interactive Dental Model</span>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-ash md:p-7">
        <span className="flex items-center gap-3">
          <span className="grid h-7 w-7 place-items-center rounded-full border border-charcoal/25">
            <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 8h12M5 5 2 8l3 3M11 5l3 3-3 3" />
            </svg>
          </span>
          Drag to rotate
        </span>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            ctl.current.rotY = 0.4;
            ctl.current.rotX = 0;
          }}
          className="pointer-events-auto link-u text-charcoal/80 transition-colors hover:text-mauve"
        >
          Reset view
        </button>
      </div>
    </div>
  );
}
