import { RevealImage } from "@/components/Media";
import { ArrowIcon, Check, SectionLabel } from "@/components/ui";
import { aboutHighlights, images, stats } from "@/data/content";

export function About() {
  return (
    <section id="about" className="section-overlap relative overflow-hidden bg-paper pb-28 pt-28 md:pb-44 md:pt-44">
      {/* oversized brand word, drifts horizontally with scroll */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[38%] select-none overflow-hidden">
        <span data-parallax-x="0.1" className="block whitespace-nowrap font-display text-[34vw] leading-none text-paper-deep">
          Care · Care · Care
        </span>
      </div>

      <div className="relative mx-auto grid max-w-[1500px] gap-16 px-5 md:px-10 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5 lg:pt-10">
          <SectionLabel index="01">About Us</SectionLabel>
          <h2 data-reveal="lines" className="mt-8 font-display text-[clamp(2.9rem,6vw,6rem)] leading-[0.95] tracking-tight">
            Where Expertise Meets Compassion
          </h2>
          <p data-reveal="fade-up" className="mt-8 max-w-md text-[1.02rem] leading-relaxed text-ash">
            At The Smile World, we believe every smile deserves exceptional care. Led by Dr. Jubin Patel, our dental clinic in Ahmedabad combines advanced technology, clinical expertise, and personalized treatment to provide comprehensive dental solutions.
          </p>
          <p data-reveal="fade-up" data-delay="0.1" className="mt-5 max-w-md text-[1.02rem] leading-relaxed text-ash">
            From preventive care to advanced restorative and cosmetic dentistry, we focus on creating healthy, natural-looking smiles while ensuring a comfortable and welcoming patient experience.
          </p>

          <ul data-reveal="fade-up" data-delay="0.15" className="mt-8 space-y-2.5 text-sm font-medium text-charcoal">
            {aboutHighlights.map((item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-mauve/12 text-mauve">
                  <Check className="h-3 w-3" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div data-reveal="fade-up" data-delay="0.2" className="mt-7">
            <a
              href="#technology"
              className="group inline-flex items-center gap-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-mauve"
            >
              <span className="link-u">Discover Our Clinic</span>
              <ArrowIcon />
            </a>
          </div>

          <dl data-count-group className="mt-12 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-charcoal/15 pt-10 sm:gap-x-8 sm:gap-y-10">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span
                    data-count={s.value}
                    data-suffix={s.suffix}
                    className="block font-display text-[2.5rem] leading-none tracking-tight text-charcoal sm:text-[3.4rem] md:text-[4.2rem]"
                  >
                    {s.value.toLocaleString("en-IN")}
                    {s.suffix}
                  </span>
                  <span aria-hidden="true" className="mt-3 block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-ash">
                    {s.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* layered composition */}
        <div className="relative lg:col-span-7 lg:col-start-6">
          <div className="relative ml-auto w-[86%] md:w-[78%]">
            <RevealImage src={images.chair} alt="Bright treatment room with an ergonomic dental chair at The Smile World in Ahmedabad" className="aspect-[4/5] w-full" parallax={0.09} eager />
            <div className="absolute right-2 top-4 z-10 max-w-[11.5rem] bg-mauve p-3.5 text-white shadow-2xl sm:max-w-[13.5rem] sm:p-5 md:-right-5 md:top-8">
              <p className="text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-white/70">Find us</p>
              <p className="mt-2 font-display text-2xl leading-tight">304, Silver Radiance One</p>
              <p className="mt-2 text-xs text-white/75">Near Zydus Hospital, Thaltej–Hebatpur Road</p>
            </div>
          </div>
          <div className="relative z-10 -mt-24 w-[52%] md:-mt-40 md:w-[44%]">
            <RevealImage
              src={images.detail}
              alt="Clean modern dental workspace and clinical instruments at The Smile World"
              className="aspect-square w-full border-[10px] border-paper"
              parallax={0.06}
              dir="left"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
