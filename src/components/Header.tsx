import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/utils/cn";
import { Logo } from "./Logo";
import { Button } from "./ui";
import { clinic, nav } from "@/data/content";
import { useBooking } from "@/lib/booking";
import { ScrollTrigger, lockScroll, prefersReducedMotion, scrollToTarget } from "@/lib/motion";

export function Header({ ready }: { ready: boolean }) {
  const [scrolled, setScrolled] = useState(() => typeof window !== "undefined" && window.scrollY > 40);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const hdr = useRef<HTMLElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const indicator = useRef<HTMLSpanElement>(null);
  const menuFirst = useRef<HTMLAnchorElement>(null);
  const { setSelectedService } = useBooking();

  /* hidden start state for the entrance (skipped for reduced motion) */
  useLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.set("[data-logo]", { clipPath: "inset(0 100% 0 0)" });
      gsap.set("[data-hdr]", { autoAlpha: 0, y: -14 });
    }, hdr);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to("[data-logo]", { clipPath: "inset(0 0% 0 0)", duration: 1.3, ease: "expo.inOut" });
      gsap.to("[data-hdr]", { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.07, ease: "power3.out", delay: 0.55 });
    }, hdr);
    return () => ctx.revert();
  }, [ready]);

  /* sticky state */
  useEffect(() => {
    let last = window.scrollY > 40;
    const onScroll = () => {
      const next = window.scrollY > 40;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* active section tracking */
  useEffect(() => {
    const ids = [...nav.map((n) => n.id), "team"];
    const triggers = ids.map((id) => {
      const el = document.getElementById(id);
      if (!el) return null;
      const navKey = id === "team" ? "about" : id;
      return ScrollTrigger.create({
        trigger: el,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => {
          if (self.isActive) setActive(navKey);
          else setActive((cur) => (cur === navKey ? "" : cur));
        },
      });
    });
    return () => triggers.forEach((t) => t?.kill());
  }, []);

  /* sliding underline */
  useLayoutEffect(() => {
    const place = () => {
      const ind = indicator.current;
      const wrap = navRef.current;
      if (!ind || !wrap) return;
      const link = wrap.querySelector<HTMLElement>(`[data-nav="${active}"]`);
      if (!link) {
        ind.style.opacity = "0";
        return;
      }
      ind.style.opacity = "1";
      ind.style.transform = `translateX(${link.offsetLeft + 10}px) scaleX(${Math.max(0, link.offsetWidth - 20)})`;
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active, scrolled]);

  /* mobile menu: scroll lock, focus, Escape */
  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    menuFirst.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  const light = false;

  return (
    <>
      <header ref={hdr} className="fixed inset-x-0 top-0 z-[70] px-3 pt-3 md:px-6 md:pt-4">
        <div
          className={cn(
            "mx-auto flex items-center justify-between transition-[background-color,box-shadow,padding,max-width] duration-700 ease-expo",
            scrolled && !open
              ? "max-w-[1180px] rounded-full bg-white/95 py-1.5 pl-5 pr-1.5 shadow-[0_10px_40px_-14px_rgba(42,42,40,0.35)] backdrop-blur-xl"
              : "max-w-[1600px] px-2 py-2 md:px-4"
          )}
        >
          <a href="#top" aria-label="The Smile World – back to top" className="block rounded-md">
            <span data-logo className="block">
              <Logo tone={light ? "light" : "dark"} compact={scrolled && !open} />
            </span>
          </a>

          <nav aria-label="Primary" className="hidden lg:block">
            <div ref={navRef} className="relative flex items-center">
              {nav.map((n) => {
                const hasDropdown = !!n.dropdown?.length;
                const isOpen = openDropdown === n.id;
                return (
                  <div
                    key={n.id}
                    data-nav={n.id}
                    className="relative"
                    onMouseEnter={() => hasDropdown && setOpenDropdown(n.id)}
                    onMouseLeave={() => hasDropdown && setOpenDropdown((cur) => (cur === n.id ? null : cur))}
                  >
                    <a
                      data-hdr
                      href={`#${n.id}`}
                      aria-current={active === n.id ? "true" : undefined}
                      aria-haspopup={hasDropdown ? "true" : undefined}
                      aria-expanded={hasDropdown ? isOpen : undefined}
                      onFocus={() => hasDropdown && setOpenDropdown(n.id)}
                      onBlur={(e) => {
                        if (hasDropdown && !e.currentTarget.parentElement?.contains(e.relatedTarget as Node)) {
                          setOpenDropdown((cur) => (cur === n.id ? null : cur));
                        }
                      }}
                      className={cn(
                        "inline-flex items-center gap-1 whitespace-nowrap px-2.5 py-2 text-[0.66rem] font-semibold uppercase tracking-[0.14em] transition-colors duration-500 xl:px-3",
                        light ? "text-white/75 hover:text-white" : "text-charcoal/70 hover:text-charcoal",
                        active === n.id && (light ? "!text-white" : "!text-mauve")
                      )}
                    >
                      {n.label}
                      {hasDropdown && (
                        <svg viewBox="0 0 12 12" className={cn("h-2.5 w-2.5 opacity-60 transition-transform duration-300", isOpen && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                          <path d="M2.5 4.5 6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </a>

                    {hasDropdown && (
                      <div
                        className={cn(
                          "absolute left-0 top-full pt-2 transition-[opacity,transform,visibility] duration-300 ease-expo",
                          isOpen ? "visible translate-y-0 opacity-100" : "pointer-events-none invisible -translate-y-1.5 opacity-0"
                        )}
                      >
                        <ul className="min-w-[230px] rounded-2xl border border-charcoal/10 bg-white/95 p-2 text-charcoal shadow-[0_24px_60px_-20px_rgba(42,42,40,0.35)] backdrop-blur-xl">
                          {n.dropdown!.map((sub) => (
                            <li key={sub.label}>
                              <a
                                href={`#${sub.id}`}
                                onClick={(e) => {
                                  if (sub.serviceId) {
                                    e.preventDefault();
                                    setSelectedService(sub.serviceId);
                                    scrollToTarget("#services");
                                  }
                                  setOpenDropdown(null);
                                }}
                                onBlur={(e) => {
                                  if (!e.currentTarget.closest("[data-nav]")?.contains(e.relatedTarget as Node)) {
                                    setOpenDropdown(null);
                                  }
                                }}
                                className="block rounded-xl px-3.5 py-2 text-xs font-medium text-charcoal/80 transition-colors duration-300 hover:bg-mauve-50 hover:text-mauve"
                              >
                                {sub.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
              <span
                ref={indicator}
                aria-hidden="true"
                className={cn("pointer-events-none absolute -bottom-0.5 left-0 h-[2px] w-px origin-left opacity-0 transition-[transform,opacity] duration-700 ease-expo", light ? "bg-mauve-light" : "bg-mauve")}
              />
            </div>
          </nav>

          <div className="flex items-center gap-2">
            <span data-hdr className="hidden md:block">
              <Button href="#appointment" variant={light ? "mauveDark" : "mauve"} className="!px-5 !py-3 !text-[0.64rem]">
                Book Appointment
              </Button>
            </span>
            <button
              data-hdr
              type="button"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpen((o) => !o)}
              className={cn("relative grid h-11 w-11 place-items-center rounded-full lg:hidden", light ? "text-white" : "text-charcoal")}
            >
              <span aria-hidden="true" className={cn("absolute h-px w-5 bg-current transition-transform duration-500 ease-expo", open ? "rotate-45" : "-translate-y-[4px]")} />
              <span aria-hidden="true" className={cn("absolute h-px w-5 bg-current transition-transform duration-500 ease-expo", open ? "-rotate-45" : "translate-y-[4px]")} />
            </button>
          </div>
        </div>
      </header>

      {/* mobile menu */}
      <div
        id="mobile-menu"
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "fixed inset-0 z-[65] flex flex-col justify-between overflow-y-auto overscroll-contain bg-paper px-6 pb-8 pt-24 text-charcoal transition-[clip-path,visibility] duration-[900ms] ease-expo lg:hidden",
          open ? "visible [clip-path:inset(0_0_0_0)]" : "invisible [clip-path:inset(0_0_100%_0)]"
        )}
      >
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            {[...nav, { id: "team", label: "Dr. Jubin Patel" }, { id: "appointment", label: "Book Appointment" }]
              .filter((item, idx, arr) => arr.findIndex((x) => x.label === item.label) === idx)
              .map((n, i) => (
                <li key={n.label} className="overflow-hidden">
                  <a
                    ref={i === 0 ? menuFirst : undefined}
                    href={`#${n.id}`}
                    onClick={() => {
                      setOpen(false);
                      lockScroll(false);
                    }}
                    style={{ transitionDelay: open ? `${160 + i * 55}ms` : "0ms" }}
                    className={cn(
                      "flex items-baseline gap-4 py-1 font-display text-[2.2rem] leading-none transition-transform duration-[900ms] ease-expo sm:text-[2.5rem]",
                      open ? "translate-y-0" : "translate-y-[110%]",
                      active === n.id && "text-mauve"
                    )}
                  >
                    <span className="text-[0.65rem] font-sans font-semibold tracking-[0.2em] text-ash">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {n.label}
                  </a>
                </li>
              ))}
          </ul>
        </nav>
        <div className="space-y-1 text-sm text-ash">
          <a href={clinic.phoneHref} className="block text-lg text-charcoal">{clinic.phone}</a>
          <a href={`mailto:${clinic.email}`} className="block">{clinic.email}</a>
          <p className="pt-2 text-xs text-ash">Monday – Saturday · 9:30 AM – 8:30 PM · Sunday: Prior Appointment Only</p>
        </div>
      </div>
    </>
  );
}
