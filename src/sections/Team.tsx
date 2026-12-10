import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";
import { cn } from "@/utils/cn";
import { ArrowIcon, Button, SectionLabel } from "@/components/ui";
import { PillarIllustration } from "@/components/Illustrations";
import { LogoMark } from "@/components/Logo";
import { clinicPillars, dentist } from "@/data/content";

const total = 1 + clinicPillars.length + 1; // Dr. Jubin Patel card + 6 pillars + closing CTA card

export function Team() {
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [index, setIndex] = useState(0);
  const idxRef = useRef(0);
  const drag = useRef({ down: false, startX: 0, startScroll: 0, moved: false, startIndex: 0 });

  const positions = useCallback(() => {
    const el = track.current;
    if (!el) return [];
    const pad = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    return Array.from(el.children).map((c) => (c as HTMLElement).offsetLeft - pad);
  }, []);

  const goTo = useCallback(
    (i: number) => {
      const el = track.current;
      if (!el) return;
      const pos = positions();
      const clamped = Math.max(0, Math.min(pos.length - 1, i));
      const max = el.scrollWidth - el.clientWidth;
      el.style.scrollSnapType = "none";
      gsap.to(el, {
        scrollLeft: Math.min(pos[clamped], max),
        duration: prefersReducedMotion() ? 0 : 0.95,
        ease: "power3.out",
        overwrite: true,
        onComplete: () => {
          el.style.scrollSnapType = "";
        },
      });
    },
    [positions]
  );

  /* active index + progress from native scroll position (works for touch, wheel, drag, keys) */
  useEffect(() => {
    const el = track.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const pos = positions();
      let best = 0;
      let dist = Infinity;
      pos.forEach((p, i) => {
        const d = Math.abs(el.scrollLeft - p);
        if (d < dist) {
          dist = d;
          best = i;
        }
      });
      const max = el.scrollWidth - el.clientWidth;
      if (el.scrollLeft >= max - 4) best = pos.length - 1;
      if (best !== idxRef.current) {
        idxRef.current = best;
        setIndex(best);
      }
      if (bar.current) bar.current.style.transform = `scaleX(${Math.max(0.06, max > 0 ? el.scrollLeft / max : 1)})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [positions]);

  /* mouse drag (touch uses native momentum scrolling + scroll-snap) */
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = track.current!;
    gsap.killTweensOf(el);
    drag.current = { down: true, startX: e.clientX, startScroll: el.scrollLeft, moved: false, startIndex: idxRef.current };
    el.style.scrollSnapType = "none";
    el.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 4) d.moved = true;
    track.current!.scrollLeft = d.startScroll - dx;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d.down) return;
    d.down = false;
    track.current?.releasePointerCapture?.(e.pointerId);
    const dx = e.clientX - d.startX;
    const next = dx < -60 ? d.startIndex + 1 : dx > 60 ? d.startIndex - 1 : d.startIndex;
    goTo(d.moved ? next : idxRef.current);
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") goTo(idxRef.current + 1);
    else if (e.key === "ArrowLeft") goTo(idxRef.current - 1);
    else if (e.key === "Home") goTo(0);
    else if (e.key === "End") goTo(total - 1);
    else return;
    e.preventDefault();
  };

  return (
    <section id="team" className="section-overlap overflow-hidden bg-paper pb-28 pt-28 md:pb-44 md:pt-44">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionLabel index="04">{dentist.eyebrow}</SectionLabel>
            <h2 data-reveal="lines" className="mt-8 font-display text-[clamp(2.9rem,6vw,6rem)] leading-[0.95] tracking-tight">
              {dentist.name}
            </h2>
            <p data-reveal="fade-up" className="mt-4 max-w-xl text-base font-medium text-mauve md:text-lg">
              {dentist.subheading}
            </p>
          </div>
          <div data-reveal="fade-up" className="flex items-center justify-between gap-8 lg:col-span-5 lg:justify-end">
            <div className="flex items-center gap-4" aria-live="polite">
              <span className="font-display text-3xl tabular-nums">{String(index + 1).padStart(2, "0")}</span>
              <span className="relative block h-px w-24 overflow-hidden bg-charcoal/20" aria-hidden="true">
                <span ref={bar} className="absolute inset-0 origin-left scale-x-[0.06] bg-mauve" />
              </span>
              <span className="text-sm tabular-nums text-ash">{String(total).padStart(2, "0")}</span>
            </div>
            <div className="flex gap-2">
              {(["left", "right"] as const).map((d) => {
                const disabled = d === "left" ? index === 0 : index === total - 1;
                return (
                  <button
                    key={d}
                    type="button"
                    disabled={disabled}
                    onClick={() => goTo(index + (d === "left" ? -1 : 1))}
                    aria-label={d === "left" ? "Previous card" : "Next card"}
                    className="group grid h-14 w-14 place-items-center rounded-full border border-charcoal/25 text-charcoal transition-[background-color,color,border-color,opacity] duration-500 hover:border-mauve hover:bg-mauve hover:text-white disabled:pointer-events-none disabled:opacity-30"
                  >
                    <ArrowIcon dir={d} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div
        ref={track}
        data-cursor="Drag"
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Dr. Jubin Patel and The Smile World Difference. Use left and right arrow keys to browse."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        onDragStart={(e) => e.preventDefault()}
        className="hide-scrollbar mt-16 flex cursor-grab snap-x snap-mandatory select-none gap-5 overflow-x-auto scroll-pl-5 px-5 pb-4 active:cursor-grabbing md:scroll-pl-10 md:gap-8 md:px-10 min-[1530px]:scroll-pl-[calc((100vw-1500px)/2+2.5rem)] min-[1530px]:px-[calc((100vw-1500px)/2+2.5rem)]"
      >
        {/* Slide 1: Dr. Jubin Patel — Lead Dentist (authentic profile without fabricated stock portrait) */}
        <article
          role="group"
          aria-roledescription="slide"
          aria-label={`1 of ${total}: ${dentist.name}`}
          className={cn(
            "flex w-[84vw] shrink-0 snap-start flex-col justify-between border border-charcoal/10 bg-white p-7 transition-opacity duration-700 sm:w-[68vw] lg:w-[44vw] lg:max-w-[620px] lg:p-10",
            index === 0 ? "opacity-100" : "opacity-65"
          )}
        >
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-mauve">{dentist.role}</p>
                <h3 className="mt-2 font-display text-[2.4rem] leading-none md:text-[2.8rem]">{dentist.name}</h3>
              </div>
              <LogoMark className="h-10 w-auto shrink-0 opacity-90" />
            </div>

            <p className="mt-6 text-sm leading-relaxed text-ash md:text-[0.95rem]">{dentist.bio1}</p>
            <p className="mt-4 text-sm leading-relaxed text-ash md:text-[0.95rem]">{dentist.bio2}</p>

            <div className="mt-7">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-charcoal/60">Areas of Focus</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {dentist.focusAreas.map((area) => (
                  <span key={area} className="border border-charcoal/15 bg-paper px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-charcoal/80">
                    {area}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-charcoal/10 pt-6">
            <Button href="#appointment" variant="mauve">Book a Consultation</Button>
            <a href="#about" className="link-u text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-charcoal/75 hover:text-mauve">
              Know More About Dr. Jubin Patel
            </a>
          </div>
        </article>

        {/* Slides 2–7: The Smile World Difference (Section 10) */}
        {clinicPillars.map((pillar, i) => (
          <article
            key={pillar.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 2} of ${total}: ${pillar.title}`}
            className={cn(
              "flex w-[78vw] shrink-0 snap-start flex-col justify-between border border-charcoal/10 bg-white p-7 transition-opacity duration-700 sm:w-[52vw] lg:w-[30vw] lg:max-w-[440px] lg:p-9",
              index === i + 1 ? "opacity-100" : "opacity-65"
            )}
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[0.64rem] font-semibold uppercase tracking-[0.24em] text-mauve">
                  The Smile World Difference
                </span>
                <span className="font-display text-3xl leading-none text-charcoal/25">{pillar.tag}</span>
              </div>
              <h3 className="mt-8 font-display text-[2.2rem] leading-[1.02]">{pillar.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-ash md:text-[0.95rem]">{pillar.bio}</p>
            </div>
            <div className="mx-auto my-8 aspect-square w-36 text-charcoal/85">
              <PillarIllustration tag={pillar.tag} />
            </div>
            <p className="border-t border-charcoal/10 pt-5 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-charcoal/60">
              Exceptional Care. Personalized for You.
            </p>
          </article>
        ))}

        {/* Closing CTA Card */}
        <article
          role="group"
          aria-roledescription="slide"
          aria-label={`${total} of ${total}: Book an appointment`}
          className="flex w-[78vw] shrink-0 snap-start flex-col justify-between bg-mauve p-8 text-white sm:w-[52vw] lg:w-[34vw] lg:max-w-[500px] lg:p-10"
        >
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-white/75">
            Your Smile Deserves the Best Care
          </p>
          <div>
            <h3 className="font-display text-[clamp(2.5rem,3.8vw,3.8rem)] leading-[0.98]">
              Your Journey to a Healthier Smile Starts Here.
            </h3>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/85">
              Experience personalized dental care, advanced technology, and compassionate treatment designed around your unique needs.
            </p>
            <div className="mt-8">
              <Button href="#appointment" variant="white">Book an Appointment</Button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
