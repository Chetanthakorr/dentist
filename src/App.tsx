import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BookingProvider } from "@/lib/booking";
import { useReveals } from "@/lib/hooks";
import { ScrollTrigger, initSmoothScroll, lockScroll, scrollToTarget } from "@/lib/motion";
import { Header } from "@/components/Header";
import { Loader } from "@/components/Loader";
import { CursorLabel, ScrollProgress } from "@/components/Chrome";
import { Hero } from "@/sections/Hero";
import { About } from "@/sections/About";
import { Services } from "@/sections/Services";
import { Technology } from "@/sections/Technology";
import { Team } from "@/sections/Team";
import { Calculator } from "@/sections/Calculator";
import { Stories } from "@/sections/Stories";
import { Appointment } from "@/sections/Appointment";
import { Footer } from "@/sections/Footer";

export default function App() {
  const [phase, setPhase] = useState<"loading" | "revealing" | "done">("loading");
  const main = useRef<HTMLElement>(null);

  /* 1 · smooth scroll (desktop fine-pointer only) – must be created before the scroll lock */
  useLayoutEffect(() => initSmoothScroll(), []);

  /* 2 · hold scroll while the loader is up */
  useLayoutEffect(() => {
    lockScroll(true);
    return () => lockScroll(false);
  }, []);

  /* 3 · all scroll reveals live in one reverted gsap.context */
  useReveals(main);

  /* 4 · anchor navigation with history support */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute("href")!;
      if (hash.length < 2) return;
      const target = document.querySelector<HTMLElement>(hash);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(hash === "#top" ? 0 : target);
      if (location.hash !== hash) history.pushState(null, "", hash);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  /* 5 · keep ScrollTrigger measurements honest as fonts / content settle */
  useEffect(() => {
    let t = 0;
    const refresh = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    };
    const ro = new ResizeObserver(refresh);
    ro.observe(document.body);
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);
    return () => {
      ro.disconnect();
      window.removeEventListener("load", refresh);
      window.clearTimeout(t);
    };
  }, []);

  const onReveal = useCallback(() => setPhase((p) => (p === "loading" ? "revealing" : p)), []);
  const onDone = useCallback(() => {
    setPhase("done");
    lockScroll(false);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      if (location.hash.length > 1) {
        const el = document.querySelector<HTMLElement>(location.hash);
        if (el) scrollToTarget(el, { immediate: true });
      }
    });
  }, []);

  const ready = phase !== "loading";

  return (
    <BookingProvider>
      <a
        href="#about"
        className="fixed left-4 top-4 z-[120] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-semibold text-charcoal shadow-lg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>
      {phase !== "done" && <Loader onReveal={onReveal} onDone={onDone} />}
      <ScrollProgress />
      <CursorLabel />
      <Header ready={ready} />
      <main ref={main} id="main">
        <Hero ready={ready} />
        <About />
        <Services />
        <Technology />
        <Team />
        <Calculator />
        <Stories />
        <Appointment />
      </main>
      <Footer />
    </BookingProvider>
  );
}
