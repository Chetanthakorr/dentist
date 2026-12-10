/**
 * Centralized motion system.
 * – Lenis <> ScrollTrigger sync
 * – Declarative reveals driven by data attributes (see initReveals)
 * – Reusable primitives: fadeUp, splitLines, splitWords, labelReveal, imageReveal,
 *   staggerReveal, parallaxY / parallaxX, counterGroup, magnetic
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger, SplitText };

/* ------------------------------ environment ------------------------------ */
const mq = (q: string) => typeof window !== "undefined" && window.matchMedia(q).matches;
export const prefersReducedMotion = () => mq("(prefers-reduced-motion: reduce)");
export const hasFinePointer = () => mq("(hover: hover) and (pointer: fine)");
export const isMobileViewport = () => mq("(max-width: 767px)");

export const ease = {
  out: "power3.out",
  expo: "expo.out",
  inOut: "expo.inOut",
};

/* ------------------------------ smooth scroll ---------------------------- */
let lenis: Lenis | null = null;
export const getLenis = () => lenis;

/** Lenis is only used for fine-pointer desktops without reduced-motion. Touch keeps native scrolling. */
export function initSmoothScroll(): () => void {
  if (prefersReducedMotion() || !hasFinePointer()) return () => {};
  const instance = new Lenis({
    lerp: 0.12,
    smoothWheel: true,
    wheelMultiplier: 1,
    syncTouch: false,
  });
  lenis = instance;
  const onScroll = () => ScrollTrigger.update();
  instance.on("scroll", onScroll);
  // keep Lenis' scroll limit honest whenever layout (fonts, split text, images) changes
  const onRefresh = () => instance.resize();
  ScrollTrigger.addEventListener("refresh", onRefresh);
  const tick = (time: number) => instance.raf(time * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  return () => {
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    gsap.ticker.remove(tick);
    instance.off("scroll", onScroll);
    instance.destroy();
    if (lenis === instance) lenis = null;
    gsap.ticker.lagSmoothing(500, 33);
  };
}

export function lockScroll(lock: boolean) {
  document.documentElement.classList.toggle("is-locked", lock);
  if (lock) lenis?.stop();
  else lenis?.start();
}

export function scrollToTarget(
  target: string | HTMLElement | number,
  { immediate = false, offset = 0 }: { immediate?: boolean; offset?: number } = {}
) {
  const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : typeof target === "number" ? null : target;
  if (typeof target !== "number" && !el) return;
  const skip = immediate || prefersReducedMotion();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(typeof target === "number" ? target : el!, {
      offset,
      immediate: skip,
      duration: 1.5,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
    });
    return;
  }
  const top = typeof target === "number" ? target : el!.getBoundingClientRect().top + window.scrollY + offset;
  window.scrollTo({ top, behavior: skip ? "auto" : "smooth" });
}

/* ------------------------------ primitives -------------------------------- */
type Opts = { start?: string; delay?: number; trigger?: boolean };

const st = (el: Element, start = "top 88%") => ({ trigger: el, start, once: true });

export function fadeUp(el: Element, o: Opts = {}) {
  return gsap.from(el, {
    y: 34,
    autoAlpha: 0,
    duration: 1.1,
    ease: ease.out,
    delay: o.delay,
    scrollTrigger: st(el, o.start),
  });
}

export function splitLines(el: HTMLElement, o: Opts & { stagger?: number; duration?: number } = {}) {
  return SplitText.create(el, {
    type: "lines",
    mask: "lines",
    autoSplit: true,
    linesClass: "split-line",
    maskClass: "split-mask",
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 110,
        duration: o.duration ?? 1.25,
        ease: ease.expo,
        stagger: o.stagger ?? 0.1,
        delay: o.delay,
        scrollTrigger: st(el, o.start ?? "top 86%"),
      }),
  });
}

export function splitWords(el: HTMLElement, o: Opts = {}) {
  return SplitText.create(el, {
    type: "words",
    autoSplit: true,
    onSplit: (self) =>
      gsap.from(self.words, {
        autoAlpha: 0,
        y: 16,
        duration: 0.9,
        ease: ease.out,
        stagger: 0.028,
        delay: o.delay,
        scrollTrigger: st(el, o.start ?? "top 88%"),
      }),
  });
}

/** Section label: rule draws in, characters rise (character-level motion used sparingly). */
export function labelReveal(el: HTMLElement, o: Opts = {}) {
  const rule = el.querySelector<HTMLElement>("[data-rule]");
  const text = el.querySelector<HTMLElement>("[data-label-text]");
  const tl = gsap.timeline({ scrollTrigger: st(el, o.start ?? "top 92%"), delay: o.delay });
  if (rule) tl.from(rule, { scaleX: 0, transformOrigin: "left center", duration: 1, ease: ease.expo }, 0);
  if (text) {
    SplitText.create(text, {
      type: "chars",
      mask: "chars",
      autoSplit: true,
      onSplit: (self) => tl.from(self.chars, { yPercent: 115, duration: 0.8, ease: ease.expo, stagger: 0.018 }, 0.1),
    });
  }
  return tl;
}

export function imageReveal(el: HTMLElement, o: Opts & { dir?: string } = {}) {
  const img = el.querySelector("[data-img]");
  const from =
    o.dir === "left" ? "inset(0% 100% 0% 0%)" : o.dir === "right" ? "inset(0% 0% 0% 100%)" : "inset(100% 0% 0% 0%)";
  const tl = gsap.timeline({ scrollTrigger: st(el, o.start ?? "top 86%"), delay: o.delay });
  tl.fromTo(el, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: ease.inOut }, 0);
  if (img) tl.fromTo(img, { scale: 1.28 }, { scale: 1, duration: 2, ease: ease.expo }, 0);
  return tl;
}

export function staggerReveal(el: HTMLElement, o: Opts = {}) {
  const items = el.querySelectorAll("[data-item]");
  if (!items.length) return;
  return gsap.from(items, {
    y: 44,
    autoAlpha: 0,
    duration: 1.1,
    ease: ease.out,
    stagger: 0.1,
    delay: o.delay,
    scrollTrigger: st(el, o.start ?? "top 84%"),
  });
}

export function parallaxY(el: HTMLElement, amount = 0.1) {
  return gsap.fromTo(
    el,
    { yPercent: -amount * 100 },
    {
      yPercent: amount * 100,
      ease: "none",
      scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
    }
  );
}

export function parallaxX(el: HTMLElement, amount = 0.08) {
  return gsap.fromTo(
    el,
    { xPercent: -amount * 100 },
    {
      xPercent: amount * 100,
      ease: "none",
      scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true },
    }
  );
}

const fmt = (v: number, dec: number, pad: number) =>
  pad ? String(Math.round(v)).padStart(pad, "0") : v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec });

/** All counters inside a group share one tween → perfectly synchronised. */
export function counterGroup(group: HTMLElement, animate = true) {
  const items = Array.from(group.querySelectorAll<HTMLElement>("[data-count]")).map((el) => ({
    el,
    target: parseFloat(el.dataset.count ?? "0"),
    dec: parseInt(el.dataset.decimals ?? "0", 10),
    pad: parseInt(el.dataset.pad ?? "0", 10),
    suffix: el.dataset.suffix ?? "",
  }));
  const render = (p: number) => items.forEach((i) => (i.el.textContent = fmt(i.target * p, i.dec, i.pad) + i.suffix));
  if (!animate) {
    render(1);
    return;
  }
  render(0);
  const prog = { p: 0 };
  return gsap.to(prog, {
    p: 1,
    duration: 2.4,
    ease: "power3.out",
    onUpdate: () => render(prog.p),
    scrollTrigger: st(group, "top 82%"),
  });
}

/** Magnetic hover for desktop pointers only. */
export function magnetic(el: HTMLElement, strength = 0.3, inner?: HTMLElement | null) {
  if (!hasFinePointer() || prefersReducedMotion()) return () => {};
  const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" });
  const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });
  const ixTo = inner ? gsap.quickTo(inner, "x", { duration: 0.7, ease: "power3.out" }) : null;
  const iyTo = inner ? gsap.quickTo(inner, "y", { duration: 0.7, ease: "power3.out" }) : null;
  const move = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    xTo(dx * strength);
    yTo(dy * strength);
    ixTo?.(dx * strength * 0.35);
    iyTo?.(dy * strength * 0.35);
  };
  const leave = () => {
    xTo(0);
    yTo(0);
    ixTo?.(0);
    iyTo?.(0);
  };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    gsap.set([el, inner].filter(Boolean) as Element[], { x: 0, y: 0 });
  };
}

/* --------------------------- declarative reveals -------------------------- */
/**
 * Scans a root for data-reveal hooks and builds every scroll animation inside ONE gsap.context,
 * so React unmount / StrictMode re-mount cleanly reverts everything (including SplitText).
 *
 * data-reveal="fade-up | lines | words | label | image | stagger"
 * data-parallax="0.1" · data-parallax-x="0.08" · data-count-group
 */
export function initReveals(root: HTMLElement) {
  return gsap.context(() => {
    const q = <T extends HTMLElement = HTMLElement>(s: string) => gsap.utils.toArray<T>(s, root);
    if (prefersReducedMotion()) {
      q("[data-count-group]").forEach((g) => counterGroup(g, false));
      return;
    }
    const mobile = isMobileViewport();
    q('[data-reveal="fade-up"]').forEach((el) => fadeUp(el, { delay: parseFloat(el.dataset.delay ?? "0") }));
    q('[data-reveal="lines"]').forEach((el) => splitLines(el, { delay: parseFloat(el.dataset.delay ?? "0") }));
    q('[data-reveal="words"]').forEach((el) => splitWords(el, { delay: parseFloat(el.dataset.delay ?? "0") }));
    q('[data-reveal="label"]').forEach((el) => labelReveal(el));
    q('[data-reveal="image"]').forEach((el) => imageReveal(el, { dir: el.dataset.dir }));
    q('[data-reveal="stagger"]').forEach((el) => staggerReveal(el));
    q("[data-count-group]").forEach((g) => counterGroup(g, true));
    if (!mobile) {
      q("[data-parallax]").forEach((el) => parallaxY(el, parseFloat(el.dataset.parallax ?? "0.08")));
      q("[data-parallax-x]").forEach((el) => parallaxX(el, parseFloat(el.dataset.parallaxX ?? "0.08")));
    }
  }, root);
}
