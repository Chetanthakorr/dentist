import { useState } from "react";
import { Logo } from "@/components/Logo";
import { ArrowIcon, Button } from "@/components/ui";
import { clinic, services } from "@/data/content";
import { useBooking } from "@/lib/booking";
import { scrollToTarget } from "@/lib/motion";

const FootLink = ({
  href,
  children,
  external,
  onClick,
}: {
  href: string;
  children: React.ReactNode;
  external?: boolean;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) => (
  <a
    href={href}
    onClick={onClick}
    {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
    className="group inline-flex items-center gap-2 py-1 text-[0.95rem] text-charcoal/75 transition-colors duration-500 hover:text-charcoal"
  >
    <span className="link-u">{children}</span>
    <ArrowIcon className="h-3 w-3 -translate-x-1 opacity-0 transition-[opacity,transform] duration-500 group-hover:translate-x-0 group-hover:opacity-100" />
  </a>
);

const quickLinks = [
  { id: "top", label: "Home" },
  { id: "about", label: "About Us" },
  { id: "team", label: "Dr. Jubin Patel" },
  { id: "services", label: "Treatments" },
  { id: "technology", label: "Technology" },
  { id: "stories", label: "Smile Gallery" },
  { id: "appointment", label: "Contact Us" },
];

export function Footer() {
  const { setSelectedService } = useBooking();
  const [legalDoc, setLegalDoc] = useState<"privacy" | "terms" | null>(null);

  return (
    <footer id="footer" className="section-overlap overflow-hidden bg-paper pt-24 text-charcoal md:pt-36">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        {/* Appointment CTA Banner (Section 18) */}
        <div className="grid gap-10 border-b border-charcoal/10 pb-16 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="mb-4 text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-mauve">
              Your Smile Deserves the Best Care
            </p>
            <h2 data-reveal="lines" className="font-display text-[clamp(2.8rem,6vw,6rem)] leading-[0.95] tracking-tight">
              Your Journey to a Healthier Smile Starts Here.
            </h2>
            <p data-reveal="fade-up" className="mt-5 max-w-xl text-sm leading-relaxed text-ash md:text-base">
              Experience personalized dental care, advanced technology, and compassionate treatment designed around your unique needs.
            </p>
          </div>
          <div data-reveal="fade-up" className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-self-end">
            <Button href="#appointment" variant="mauve">Book an Appointment</Button>
            <Button href={clinic.phoneHref} variant="ghost" arrow={false}>Call Our Clinic</Button>
          </div>
        </div>

        <div data-reveal="stagger" className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-12">
          <div data-item className="lg:col-span-4">
            <Logo tone="dark" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-ash">
              Creating healthy, confident smiles through advanced dentistry, personalized treatments, and compassionate patient care in Ahmedabad.
            </p>
          </div>
          <nav data-item aria-label="Quick Links" className="lg:col-span-2">
            <p className="mb-4 text-[0.64rem] font-semibold uppercase tracking-[0.24em] text-mauve">Quick Links</p>
            <ul>
              {quickLinks.map((n) => (
                <li key={n.label}>
                  <FootLink href={`#${n.id}`}>{n.label}</FootLink>
                </li>
              ))}
            </ul>
          </nav>
          <div data-item className="lg:col-span-3">
            <p className="mb-4 text-[0.64rem] font-semibold uppercase tracking-[0.24em] text-mauve">Our Treatments</p>
            <ul>
              {services.map((s) => (
                <li key={s.id}>
                  <FootLink
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedService(s.id);
                      scrollToTarget("#services");
                    }}
                  >
                    {s.title}
                  </FootLink>
                </li>
              ))}
            </ul>
          </div>
          <div data-item className="space-y-6 text-sm lg:col-span-3">
            <div>
              <p className="mb-4 text-[0.64rem] font-semibold uppercase tracking-[0.24em] text-mauve">Contact</p>
              <a href={clinic.mapHref} target="_blank" rel="noreferrer noopener" className="link-u max-w-xs leading-relaxed text-charcoal/80 hover:text-charcoal">
                {clinic.shortAddress}
              </a>
            </div>
            <div className="space-y-1">
              <FootLink href={clinic.phoneHref}>{clinic.phone}</FootLink>
              <br />
              <FootLink href={`mailto:${clinic.email}`}>{clinic.email}</FootLink>
            </div>
            <ul className="space-y-1 text-ash">
              {clinic.hours.map((h) => (
                <li key={h.d}>
                  {h.d} — <span className="text-charcoal">{h.t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* oversized wordmark, tied to the brand mauve */}
      <div aria-hidden="true" className="select-none overflow-hidden">
        <p data-reveal="lines" className="whitespace-nowrap text-center font-display text-[15.2vw] leading-[0.8] tracking-tight text-mauve">
          The Smile World
        </p>
      </div>

      <div className="relative mx-auto flex max-w-[1500px] flex-col items-start justify-between gap-4 px-5 py-8 text-xs text-ash sm:flex-row sm:items-center md:px-10">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <p>
            © 2026 The Smile World. All Rights Reserved by{" "}
            <a
              href="https://chetanthakor.vercel.app/"
              target="_blank"
              rel="noreferrer noopener"
              className="link-u font-medium text-charcoal hover:text-mauve"
            >
              Chetan
            </a>
            .
          </p>
          <div className="flex items-center gap-3 text-charcoal/70">
            <button type="button" onClick={() => setLegalDoc("privacy")} className="link-u hover:text-charcoal">
              Privacy Policy
            </button>
            <span aria-hidden="true">|</span>
            <button type="button" onClick={() => setLegalDoc("terms")} className="link-u hover:text-charcoal">
              Terms &amp; Conditions
            </button>
          </div>
        </div>
        <a href="#top" className="group inline-flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-charcoal/80 hover:text-charcoal">
          Back to top <ArrowIcon dir="up" />
        </a>
      </div>

      {legalDoc && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-title"
          className="fixed inset-0 z-[110] flex items-center justify-center bg-charcoal/40 p-5 backdrop-blur-sm"
          onClick={() => setLegalDoc(null)}
        >
          <div
            className="max-w-lg border border-charcoal/15 bg-white p-7 text-charcoal shadow-2xl md:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <h3 id="legal-title" className="font-display text-3xl leading-none">
                {legalDoc === "privacy" ? "Privacy Policy" : "Terms & Conditions"}
              </h3>
              <button
                type="button"
                onClick={() => setLegalDoc(null)}
                aria-label="Close"
                className="text-xs font-semibold uppercase tracking-[0.2em] text-ash hover:text-charcoal"
              >
                Close
              </button>
            </div>
            {legalDoc === "privacy" ? (
              <p className="mt-5 text-sm leading-relaxed text-ash">
                Information submitted through The Smile World appointment request form (such as your name, phone number, email address, and preferred visit details) is used solely by our clinic team to respond to your inquiry and coordinate dental consultations. For questions, contact{" "}
                <a href={`mailto:${clinic.email}`} className="underline text-charcoal">{clinic.email}</a> or call{" "}
                <a href={clinic.phoneHref} className="underline text-charcoal">{clinic.phone}</a>.
              </p>
            ) : (
              <p className="mt-5 text-sm leading-relaxed text-ash">
                Content on this website is provided for general patient education and does not replace an in-person clinical examination by Dr. Jubin Patel. Treatment options, timelines, and indicative estimates vary according to individual oral health needs and are confirmed following consultation at The Smile World, Thaltej, Ahmedabad.
              </p>
            )}
          </div>
        </div>
      )}
    </footer>
  );
}
