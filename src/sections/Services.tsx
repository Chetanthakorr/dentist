import { useEffect, useState } from "react";
import { cn } from "@/utils/cn";
import { Illustration } from "@/components/Illustrations";
import { SectionLabel, ArrowIcon } from "@/components/ui";
import { services } from "@/data/content";
import { scrollToTarget } from "@/lib/motion";
import { useBooking } from "@/lib/booking";

export function Services() {
  const [active, setActive] = useState(0);
  const s = services[active];
  const { setDraft, selectedService, setSelectedService } = useBooking();

  useEffect(() => {
    if (!selectedService) return;
    const idx = services.findIndex((item) => item.id === selectedService);
    if (idx >= 0) setActive(idx);
    setSelectedService(null);
  }, [selectedService, setSelectedService]);

  return (
    <section id="services" className="section-overlap bg-white pb-28 pt-28 md:pb-44 md:pt-44">
      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 md:px-10 lg:grid-cols-12 lg:gap-8">
        <div className="min-w-0 lg:col-span-5 xl:col-span-4">
          <div className="lg:sticky lg:top-28">
            <SectionLabel index="02">Our Treatments</SectionLabel>
            <h2 data-reveal="lines" className="mt-8 font-display text-[clamp(2.9rem,5.2vw,5.1rem)] leading-[0.95] tracking-tight">
              Advanced Dental Care for Every Smile
            </h2>
            <p data-reveal="fade-up" className="mt-5 max-w-md text-[0.95rem] leading-relaxed text-ash">
              Discover comprehensive dental treatments designed to restore, protect, and enhance your smile. Our experienced team combines modern dentistry with personalized care to address your unique oral health needs.
            </p>

            {/* active service detail */}
            <div className="mt-8 border-t border-charcoal/15 pt-7" aria-live="polite">
              <div key={s.id} className="swap-in">
                <div className="flex items-baseline justify-between">
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-mauve">
                    {String(active + 1).padStart(2, "0")} / {String(services.length).padStart(2, "0")}
                  </span>
                  <span className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-ash">{s.category}</span>
                </div>
                <h3 className="mt-3 font-display text-4xl leading-none">{s.title}</h3>
                <p className="mt-4 max-w-md text-[0.98rem] leading-relaxed text-ash">{s.long}</p>
                <p className="mt-4 text-xs font-semibold uppercase tracking-[0.16em] text-charcoal/70">{s.detail}</p>
                <div className="mt-6 flex flex-wrap items-center gap-6">
                  <a
                    href={s.calc ? "#estimate" : "#appointment"}
                    onClick={() => !s.calc && setDraft({ treatment: s.bookAs })}
                    className="group inline-flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-mauve"
                  >
                    <span className="link-u">{s.calc ? "Estimate this treatment" : "Book a consultation"}</span>
                    <ArrowIcon />
                  </a>
                  <a
                    href="#appointment"
                    onClick={() => setDraft({ treatment: s.bookAs })}
                    className="link-u text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-charcoal/70 hover:text-mauve"
                  >
                    Book an Appointment
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-7 xl:col-span-8 xl:pl-10">
          <div
            data-reveal="stagger"
            role="list"
            aria-label="Our Dental Treatments"
            className="hide-scrollbar -mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-6 md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0"
          >
            {services.map((sv, i) => (
              <div key={sv.id} role="listitem" data-item className={cn("w-[78%] shrink-0 snap-start sm:w-[55%] md:w-auto", i % 2 === 1 && "md:translate-y-16")}>
                <button
                  type="button"
                  data-active={active === i}
                  aria-pressed={active === i}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => {
                    setActive(i);
                    if (window.matchMedia("(max-width: 1023px)").matches) scrollToTarget("#services", { offset: 0 });
                  }}
                  className={cn(
                    "svc-card group relative flex h-full w-full flex-col overflow-hidden border bg-white p-6 text-left transition-[background-color,border-color,box-shadow] duration-500 md:p-7",
                    active === i ? "border-mauve/60 bg-mauve-50 shadow-[0_24px_60px_-30px_rgba(153,80,109,0.5)]" : "border-charcoal/10 hover:border-mauve/40"
                  )}
                >
                  <div className="flex items-start justify-between">
                    <span className="text-[0.68rem] font-semibold tracking-[0.2em] text-ash">{String(i + 1).padStart(2, "0")}</span>
                    <span className={cn("grid h-8 w-8 place-items-center rounded-full border transition-colors duration-500", active === i ? "border-mauve bg-mauve text-white" : "border-charcoal/20 text-charcoal")}>
                      <ArrowIcon className="h-3 w-3 -rotate-45" />
                    </span>
                  </div>
                  <div className={cn("mx-auto my-6 aspect-square w-[58%] max-w-[170px] transition-colors duration-500", active === i ? "text-mauve" : "text-charcoal")}>
                    <Illustration id={sv.id} />
                  </div>
                  <h3 className="font-display text-[1.9rem] leading-[1.02]">{sv.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ash">{sv.short}</p>
                  <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-0 h-[3px] origin-left bg-mauve transition-transform duration-700 ease-expo", active === i ? "scale-x-100" : "scale-x-0")} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
