import { Suspense, lazy, useEffect, useLayoutEffect, useRef } from "react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/motion";
import { ScrollTrigger } from "@/lib/motion";
import { Button } from "@/components/ui";
import { StaticTooth } from "@/components/StaticTooth";
import { ErrorBoundary } from "@/components/Media";
import { stage } from "@/three/shared";
import { useInView, useMediaQuery, useReducedMotion, webglSupported } from "@/lib/hooks";
import { resolveHeroReady } from "@/lib/ready";

const HeroCanvas = lazy(() => import("@/three/HeroCanvas"));

const lines: React.ReactNode[] = ["Beautiful", "Smiles.", <>Healthier <em className="text-mauve">Lives.</em></>];

export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);
  const visual = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const eyebrow = useRef<HTMLParagraphElement>(null);
  const [viewRef, inView] = useInView<HTMLDivElement>("120px 0px");
  const wide = useMediaQuery("(min-width: 768px)");
  const reduced = useReducedMotion();
  const use3D = wide && webglSupported();

  useEffect(() => {
    if (!use3D) resolveHeroReady();
  }, [use3D]);

  /* initial (hidden) states + scroll-linked behaviour */
  useLayoutEffect(() => {
    const el = root.current!;
    const ctx = gsap.context(() => {
      stage.hero.intro = prefersReducedMotion() ? 1 : 0;
      stage.hero.scroll = 0;
      if (!prefersReducedMotion()) {
        gsap.set("[data-line]", { yPercent: 112 });
        gsap.set(visual.current, { autoAlpha: 0 });
        gsap.set("[data-hero-fade]", { autoAlpha: 0, y: 26 });
        gsap.set(eyebrow.current, { autoAlpha: 0 });
      }
      gsap.to(stage.hero, { scroll: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      if (!prefersReducedMotion()) {
        gsap.to(content.current, { yPercent: -12, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
        gsap.to(visual.current, { yPercent: 7, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
      }
    }, root);
    return () => ctx.revert();
  }, []);

  /* cinematic entrance: logo (header) → headline masks → support → tooth → CTA */
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    let split: SplitText | null = null;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline();
      tl.to(visual.current, { autoAlpha: 1, duration: 1.6, ease: "power2.out" }, 0.1)
        .to(stage.hero, { intro: 1, duration: 3, ease: "expo.out" }, 0.1);
      if (eyebrow.current) {
        split = SplitText.create(eyebrow.current, { type: "chars", mask: "chars" });
        gsap.set(eyebrow.current, { autoAlpha: 1 });
        tl.from(split.chars, { yPercent: 120, duration: 1, ease: "expo.out", stagger: 0.016 }, 0.45);
      }
      tl.to("[data-line]", { yPercent: 0, duration: 1.5, ease: "expo.out", stagger: 0.14 }, 0.55)
        .to("[data-hero-fade='support']", { autoAlpha: 1, y: 0, duration: 1.2, ease: "power3.out" }, 1.25)
        .to("[data-hero-fade='cta']", { autoAlpha: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.12 }, 1.7)
        .to("[data-hero-fade='meta']", { autoAlpha: 1, y: 0, duration: 1.2, ease: "power3.out" }, 1.95);
    }, root);
    return () => {
      split?.revert();
      ctx.revert();
    };
  }, [ready]);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [use3D]);

  return (
    <section
      id="top"
      ref={root}
      data-paused={!inView}
      className="relative isolate min-h-[100svh] overflow-hidden bg-paper text-charcoal"
    >
      <div ref={viewRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />
      {/* visual layer */}
      <div ref={visual} className="absolute inset-0 z-0" aria-hidden="true">
        {use3D ? (
          <ErrorBoundary fallback={<StaticTooth className="absolute right-[8%] top-[12%] h-[68%]" />}>
            <Suspense fallback={null}>
              <HeroCanvas active={inView} reduced={reduced} onReady={resolveHeroReady} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <div className="absolute inset-0 opacity-35 sm:opacity-60 md:opacity-100">
            <div className="absolute -right-[10%] top-[9svh] h-[34svh] w-[72vw] max-w-[420px]">
              <StaticTooth className="h-full w-full" />
            </div>
          </div>
        )}
      </div>

      <div ref={content} className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1600px] flex-col justify-end px-5 pb-16 pt-24 sm:pb-24 sm:pt-28 md:px-10 md:pb-20">
        <p ref={eyebrow} className="mb-4 text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-mauve sm:mb-6 md:mb-8 md:tracking-[0.3em]">
          Advanced Dental Care in Ahmedabad
        </p>

        <h1 className="font-display text-[clamp(2.6rem,min(10.8vw,13.5svh),10.5rem)] leading-[0.9] tracking-[-0.025em] [text-wrap:balance]">
          {lines.map((l, i) => (
            <span key={i} className="block overflow-hidden pb-[0.1em] -mb-[0.1em]">
              <span data-line className="block">
                {l}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-8 flex flex-col gap-10 md:mt-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p data-hero-fade="support" className="max-w-lg text-[0.98rem] leading-relaxed text-ash md:text-base">
              Experience advanced dental care with Dr. Jubin Patel at The Smile World. From routine dental check-ups to complete smile transformations, we combine modern technology with personalized care to help you achieve a healthy, confident smile.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span data-hero-fade="cta">
                <Button href="#appointment" variant="mauve">Book an Appointment</Button>
              </span>
              <span data-hero-fade="cta">
                <Button href="#services" variant="ghost" arrow={false}>Explore Treatments</Button>
              </span>
            </div>
          </div>

          <div data-hero-fade="meta" className="hidden items-end gap-8 sm:flex text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ash">
            <div className="hidden text-right leading-relaxed sm:block">
              <span className="block text-mauve">Your Smile. Our Expertise. Your Confidence.</span>
              <span className="mt-1.5 block text-charcoal">Mon – Sat · 9:30 AM – 8:30 PM</span>
            </div>
            <a href="#about" aria-label="Scroll to about section" className="group flex flex-col items-center gap-3 text-charcoal/70 transition-colors hover:text-charcoal">
              <span>Scroll</span>
              <span className="relative block h-14 w-px overflow-hidden bg-charcoal/15">
                <span className="anim-cue absolute inset-0 bg-mauve" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
