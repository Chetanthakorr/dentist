import { useState } from "react";
import { cn } from "@/utils/cn";
import { ArrowIcon, SectionLabel } from "@/components/ui";
import { galleryCases } from "@/data/content";
import { useBooking } from "@/lib/booking";

const categoryToBooking: Record<string, string> = {
  "smile-designing": "Smile Designing",
  "dental-implants": "Dental Implants",
  "teeth-whitening": "Teeth Whitening",
  "full-mouth-rehab": "Full Mouth Rehabilitation",
  "crowns-veneers": "Crowns, Bridges & Veneers",
  orthodontics: "Braces & Clear Aligners",
};

export function Stories() {
  const [idx, setIdx] = useState(0);
  const item = galleryCases[idx];
  const { setDraft } = useBooking();

  return (
    <section id="stories" className="section-overlap overflow-hidden bg-paper pb-28 pt-28 text-charcoal md:pb-44 md:pt-44">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <SectionLabel index="06">Real Smiles. Real Stories.</SectionLabel>
            <h2 data-reveal="lines" className="mt-8 font-display text-[clamp(3rem,6.5vw,6.8rem)] leading-[0.92] tracking-tight">
              Every Smile <em className="text-mauve">Has a Story</em>
            </h2>
            <p data-reveal="fade-up" className="mt-5 max-w-md text-[0.98rem] leading-relaxed text-ash">
              Discover how personalized dental treatments can restore confidence, improve oral function, and enhance the natural beauty of a smile.
            </p>
          </div>
          <div data-reveal="fade-up" className="lg:col-span-6">
            <div role="tablist" aria-label="Smile Gallery categories" className="flex flex-wrap gap-x-6 gap-y-3 lg:justify-end">
              {galleryCases.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  id={`story-tab-${c.id}`}
                  aria-selected={idx === i}
                  aria-controls="story-panel"
                  onClick={() => setIdx(i)}
                  className={cn("relative pb-2 text-[0.7rem] font-semibold uppercase tracking-[0.18em] transition-colors duration-500", idx === i ? "text-charcoal" : "text-charcoal/50 hover:text-charcoal/85")}
                >
                  {c.category}
                  <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-0 h-px origin-left bg-mauve transition-transform duration-700 ease-expo", idx === i ? "scale-x-100" : "scale-x-0")} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div id="story-panel" role="tabpanel" aria-labelledby={`story-tab-${item.id}`} className="mt-14 grid gap-0 lg:grid-cols-12">
          <div data-reveal="image" className="lg:col-span-8">
            <div className="relative aspect-[13/9] w-full overflow-hidden bg-paper-deep">
              {galleryCases.map((c, i) => (
                <div
                  key={c.id}
                  aria-hidden={i !== idx}
                  className={cn(
                    "absolute inset-0 transition-[opacity,scale] duration-[1100ms] ease-expo",
                    i === idx ? "scale-100 opacity-100" : "pointer-events-none scale-[1.04] opacity-0"
                  )}
                >
                  <img
                    data-img
                    src={c.img}
                    alt={i === idx ? c.alt : ""}
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ objectPosition: c.pos }}
                  />
                </div>
              ))}
              <span className="pointer-events-none absolute left-4 top-4 bg-white/90 px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-charcoal backdrop-blur">
                Smile Gallery · {item.category}
              </span>
            </div>
          </div>

          <div className="relative z-10 border border-charcoal/10 bg-white p-7 shadow-[0_30px_80px_-30px_rgba(42,42,40,0.18)] md:p-10 lg:col-span-4 lg:-ml-16 lg:mt-20 lg:self-start">
            <div key={item.id} className="swap-in">
              <p className="text-[0.66rem] font-semibold uppercase tracking-[0.24em] text-mauve">{item.category}</p>
              <h3 className="mt-4 font-display text-[clamp(1.8rem,2.6vw,2.5rem)] leading-[1.08]">{item.title}</h3>
              <p className="mt-4 text-sm leading-relaxed text-ash">{item.summary}</p>
              <p className="mt-4 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-charcoal/60">{item.highlights}</p>

              <div className="mt-7 border-t border-charcoal/10 pt-6">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-mauve">
                  Patient Experiences
                </p>
                <p className="mt-2 text-xs leading-relaxed text-ash">
                  Trusted by Patients. Inspired by Smiles. Verified patient reviews and consented clinical before-and-after cases are shared during your in-clinic consultation.
                </p>
              </div>

              <a
                href="#appointment"
                onClick={() => setDraft({ treatment: categoryToBooking[item.id] ?? "Smile Designing" })}
                className="group mt-6 inline-flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-mauve hover:text-mauve-dark"
              >
                <span className="link-u">Explore Smile Gallery &amp; Book</span>
                <ArrowIcon />
              </a>
            </div>
          </div>
        </div>
        <p className="mt-8 text-xs text-ash">
          Individual treatment results may vary. Imagery shown is illustrative; authentic patient case documentation is shared in-clinic with patient consent.
        </p>
      </div>
    </section>
  );
}
