import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/utils/cn";
import { Button, Check, SectionLabel } from "@/components/ui";
import { RevealImage } from "@/components/Media";
import { bookingTreatments, clinic, images } from "@/data/content";
import { useBooking } from "@/lib/booking";

type Values = { name: string; phone: string; email: string; treatment: string; date: string; slot: string; message: string; consent: boolean };
type Errors = Partial<Record<keyof Values, string>>;
const empty: Values = { name: "", phone: "", email: "", treatment: "", date: "", slot: "", message: "", consent: false };

const todayISO = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your full name.";
  const digits = v.phone.replace(/[\s-]/g, "").replace(/^(\+91|0)/, "");
  if (!/^[6-9]\d{9}$/.test(digits)) e.phone = "Enter a valid 10-digit Indian mobile number.";
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email)) e.email = "That email address doesn’t look right.";
  if (!v.treatment) e.treatment = "Choose the treatment you’re interested in.";
  if (!v.date) e.date = "Pick a preferred date.";
  else if (v.date < todayISO()) e.date = "Please choose today or a future date.";
  if (!v.slot) e.slot = "Select a preferred time of day.";
  if (!v.consent) e.consent = "Please agree so our team can contact you to confirm your appointment.";
  return e;
}

function Field({ id, label, error, forceFloat, children }: { id: string; label: string; error?: string; forceFloat?: boolean; children: (p: { className: string; "aria-invalid": boolean; "aria-describedby"?: string }) => React.ReactNode }) {
  return (
    <div className="relative pt-6">
      {children({
        className:
          "peer block w-full rounded-none border-0 border-b bg-transparent pb-2.5 pt-3 text-base text-charcoal outline-none transition-colors duration-500 placeholder-transparent disabled:opacity-60 " +
          (error ? "border-red-700/70" : "border-charcoal/25"),
        "aria-invalid": !!error,
        "aria-describedby": error ? `${id}-err` : undefined,
      })}
      <label
        htmlFor={id}
        className={cn(
          "pointer-events-none absolute left-0 top-[2.15rem] origin-left text-base text-charcoal/60 transition-[transform,color] duration-500 ease-expo peer-focus:-translate-y-[1.7rem] peer-focus:scale-[0.75] peer-focus:text-mauve peer-[:not(:placeholder-shown)]:-translate-y-[1.7rem] peer-[:not(:placeholder-shown)]:scale-[0.75]",
          forceFloat && "-translate-y-[1.7rem] scale-[0.75]"
        )}
      >
        {label}
      </label>
      <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-full origin-left scale-x-0 bg-mauve transition-transform duration-700 ease-expo peer-focus:scale-x-100" />
      <p id={`${id}-err`} role={error ? "alert" : undefined} className={cn("grid text-xs text-red-800 transition-[grid-template-rows,opacity] duration-500", error ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <span className="overflow-hidden pt-1.5">{error ?? ""}</span>
      </p>
    </div>
  );
}

function Chips({ legend, name, options, value, onChange, error, id }: { legend: string; name: string; options: { value: string; label: string; sub?: string }[]; value: string; onChange: (v: string) => void; error?: string; id: string }) {
  return (
    <fieldset className="min-w-0" aria-describedby={error ? `${id}-err` : undefined}>
      <legend className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-charcoal/60">{legend}</legend>
      <div role="radiogroup" aria-label={legend} className="mt-3 flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value === o.value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              name={name}
              aria-checked={on}
              onClick={() => onChange(o.value)}
              className={cn(
                "relative flex items-center gap-2 overflow-hidden rounded-full border px-4 py-2.5 text-sm font-medium transition-[color,background-color,border-color,transform] duration-500 active:scale-[0.97]",
                on ? "border-mauve bg-mauve text-white" : error ? "border-red-700/40 text-charcoal hover:border-mauve" : "border-charcoal/20 text-charcoal hover:border-mauve hover:text-mauve"
              )}
            >
              <span className={cn("grid place-items-center overflow-hidden transition-[width,opacity] duration-500 ease-expo", on ? "w-3.5 opacity-100" : "w-0 opacity-0")}>
                <Check className="h-3.5 w-3.5" />
              </span>
              <span>
                {o.label}
                {o.sub && <span className={cn("ml-2 text-xs", on ? "text-white/75" : "text-ash")}>{o.sub}</span>}
              </span>
            </button>
          );
        })}
      </div>
      <p id={`${id}-err`} role={error ? "alert" : undefined} className={cn("grid text-xs text-red-800 transition-[grid-template-rows,opacity] duration-500", error ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
        <span className="overflow-hidden pt-1.5">{error ?? ""}</span>
      </p>
    </fieldset>
  );
}

export function Appointment() {
  const [v, setV] = useState<Values>(empty);
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const [ref, setRef] = useState("");
  const [fromPlan, setFromPlan] = useState(false);
  const formEl = useRef<HTMLFormElement>(null);
  const timer = useRef<number>(0);
  const { draft, setDraft } = useBooking();

  const errors = useMemo(() => validate(v), [v]);
  const show = (k: keyof Values) => (touched[k] ? errors[k] : undefined);
  const set = <K extends keyof Values>(k: K, val: Values[K]) => setV((s) => ({ ...s, [k]: val }));
  const blur = (k: keyof Values) => setTouched((t) => ({ ...t, [k]: true }));

  /* receive a plan from the estimate calculator or treatment selection */
  useEffect(() => {
    if (!draft.treatment) return;
    setStatus("idle");
    setV((s) => ({ ...s, treatment: draft.treatment ?? s.treatment, message: draft.note ?? s.message }));
    setFromPlan(!!draft.note);
    setTouched((t) => ({ ...t, treatment: true }));
  }, [draft]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    setTouched({ name: true, phone: true, email: true, treatment: true, date: true, slot: true, consent: true });
    if (Object.keys(errors).length) {
      requestAnimationFrame(() => {
        const first = formEl.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]');
        first?.focus();
      });
      return;
    }
    setStatus("loading");
    timer.current = window.setTimeout(() => {
      setRef("TSW-" + Math.random().toString(36).slice(2, 8).toUpperCase());
      setStatus("success");
    }, 1700);
  };

  const reset = () => {
    setV(empty);
    setTouched({});
    setFromPlan(false);
    setDraft({});
    setStatus("idle");
  };

  const loading = status === "loading";
  const dateLabel = v.date ? new Date(v.date + "T00:00").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : "";

  return (
    <section id="appointment" className="section-overlap on-dark overflow-hidden bg-mauve pb-28 pt-28 text-white md:pb-44 md:pt-44">
      <div className="mx-auto grid max-w-[1500px] gap-14 px-5 md:px-10 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <SectionLabel index="07" dark className="!text-white/85">Get in Touch</SectionLabel>
          <h2 data-reveal="lines" className="mt-8 font-display text-[clamp(2.8rem,5.4vw,5.4rem)] leading-[0.94] tracking-tight">
            Let’s Create a Healthier, <em>Brighter Smile</em>
          </h2>
          <p data-reveal="fade-up" className="mt-8 max-w-md text-[1rem] leading-relaxed text-white/85">
            Whether you're looking for routine dental care or advanced treatment, our friendly team is here to assist you. Contact us today to schedule your consultation.
          </p>

          <div data-reveal="stagger" className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            <div data-item className="flex flex-col items-start">
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.24em] text-white/70">Phone & Email</p>
              <a href={clinic.phoneHref} className="link-u mt-3 block font-display text-3xl leading-none">{clinic.phone}</a>
              <a href={`mailto:${clinic.email}`} className="link-u mt-3 block text-sm text-white/90">{clinic.email}</a>
            </div>
            <div data-item>
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.24em] text-white/70">Clinic Timings</p>
              <ul className="mt-3 space-y-2 text-sm">
                {clinic.hours.map((h) => (
                  <li key={h.d}>
                    <span className="block text-white/70">{h.d}</span>
                    <span className="block">{h.t}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div data-item className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.24em] text-white/70">Clinic Address</p>
              <a href={clinic.mapHref} target="_blank" rel="noreferrer noopener" className="link-u mt-3 block max-w-sm text-sm leading-relaxed">
                {clinic.address}
              </a>
            </div>
          </div>

          <RevealImage src={images.wide} alt="Modern dental treatment room at The Smile World in Thaltej, Ahmedabad" className="mt-12 hidden aspect-[16/10] w-full lg:block" parallax={0.07} />
        </div>

        <div className="lg:col-span-7">
          <div data-reveal="fade-up" className="relative bg-white p-6 text-charcoal shadow-[0_50px_100px_-40px_rgba(42,42,40,0.6)] sm:p-10 md:p-12">
            {status === "success" ? (
              <div className="swap-in py-6 text-center" role="status">
                <svg viewBox="0 0 80 80" className="mx-auto h-20 w-20 text-mauve" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="40" cy="40" r="34" pathLength={1} strokeDasharray={1} style={{ animation: "tick 1s cubic-bezier(.19,1,.22,1) both" }} />
                  <path d="M26 41 36 51 55 30" pathLength={1} strokeDasharray={1} style={{ animation: "tick .7s .5s cubic-bezier(.19,1,.22,1) both", strokeDashoffset: 1 }} />
                </svg>
                <h3 className="mt-6 font-display text-5xl leading-none">Request received{v.name ? `, ${v.name.trim().split(" ")[0]}` : ""}.</h3>
                <p className="mx-auto mt-4 max-w-md text-ash">
                  Our team will contact you on <strong className="text-charcoal">{v.phone}</strong> during clinic hours to confirm your appointment.
                </p>
                <dl className="mx-auto mt-8 grid max-w-md grid-cols-1 gap-px bg-charcoal/10 text-left text-sm sm:grid-cols-2">
                  {[
                    ["Reference", ref],
                    ["Treatment", v.treatment],
                    ["Preferred date", dateLabel],
                    ["Time of day", v.slot],
                  ].map(([k, val]) => (
                    <div key={k} className="bg-white p-4">
                      <dt className="text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ash">{k}</dt>
                      <dd className="mt-1 font-medium">{val}</dd>
                    </div>
                  ))}
                </dl>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Button variant="ghost" onClick={reset} arrow={false}>Book another</Button>
                  <Button href={clinic.phoneHref} variant="mauve">Call Our Clinic</Button>
                </div>
              </div>
            ) : (
              <form ref={formEl} onSubmit={submit} noValidate aria-busy={loading}>
                <fieldset disabled={loading} className="space-y-3 disabled:opacity-80">
                  <legend className="sr-only">Request an appointment at The Smile World</legend>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="font-display text-4xl leading-none">Book an Appointment</h3>
                    {fromPlan && <span className="bg-mauve-50 px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-mauve">Estimate attached</span>}
                  </div>

                  <div className="grid gap-x-8 sm:grid-cols-2">
                    <Field id="f-name" label="Full Name *" error={show("name")}>
                      {(p) => <input {...p} id="f-name" name="name" autoComplete="name" placeholder=" " value={v.name} onChange={(e) => set("name", e.target.value)} onBlur={() => blur("name")} />}
                    </Field>
                    <Field id="f-phone" label="Phone Number *" error={show("phone")}>
                      {(p) => <input {...p} id="f-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder=" " value={v.phone} onChange={(e) => set("phone", e.target.value)} onBlur={() => blur("phone")} />}
                    </Field>
                  </div>
                  <div className="grid gap-x-8 sm:grid-cols-2">
                    <Field id="f-email" label="Email Address (optional)" error={show("email")}>
                      {(p) => <input {...p} id="f-email" name="email" type="email" autoComplete="email" placeholder=" " value={v.email} onChange={(e) => set("email", e.target.value)} onBlur={() => blur("email")} />}
                    </Field>
                    <Field id="f-date" label="Preferred Date *" error={show("date")} forceFloat>
                      {(p) => <input {...p} id="f-date" name="date" type="date" min={todayISO()} placeholder=" " value={v.date} onChange={(e) => set("date", e.target.value)} onBlur={() => blur("date")} />}
                    </Field>
                  </div>

                  <div className="pt-4">
                    <Chips
                      id="f-treatment"
                      legend="Treatment Selection *"
                      name="treatment"
                      value={v.treatment}
                      onChange={(x) => {
                        set("treatment", x);
                        blur("treatment");
                      }}
                      options={bookingTreatments.map((t) => ({ value: t, label: t }))}
                      error={show("treatment")}
                    />
                  </div>
                  <div className="pt-3">
                    <Chips
                      id="f-slot"
                      legend="Preferred Time *"
                      name="slot"
                      value={v.slot}
                      onChange={(x) => {
                        set("slot", x);
                        blur("slot");
                      }}
                      options={[
                        { value: "Morning", label: "Morning", sub: "9:30 AM – 1:30 PM" },
                        { value: "Afternoon / Evening", label: "Afternoon / Evening", sub: "1:30 PM – 8:30 PM" },
                      ]}
                      error={show("slot")}
                    />
                  </div>

                  <Field id="f-message" label="Message (optional)">
                    {(p) => <textarea {...p} id="f-message" name="message" rows={2} placeholder=" " className={p.className + " resize-none"} value={v.message} onChange={(e) => set("message", e.target.value)} />}
                  </Field>

                  <div className="pt-4">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={v.consent}
                      data-invalid={!!show("consent")}
                      aria-describedby={show("consent") ? "f-consent-err" : undefined}
                      onClick={() => {
                        set("consent", !v.consent);
                        blur("consent");
                      }}
                      className="group flex items-start gap-3 text-left text-sm text-charcoal/80"
                    >
                      <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center border transition-[background-color,border-color,transform] duration-500 group-active:scale-90", v.consent ? "border-mauve bg-mauve text-white" : show("consent") ? "border-red-700/60" : "border-charcoal/35 group-hover:border-mauve")}>
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 8.500 6.500 12 13 4.500" pathLength={1} strokeDasharray={1} strokeDashoffset={v.consent ? 0 : 1} style={{ transition: "stroke-dashoffset .5s cubic-bezier(.19,1,.22,1)" }} />
                        </svg>
                      </span>
                      <span>I agree to be contacted by The Smile World about this appointment request.</span>
                    </button>
                    <p id="f-consent-err" role={show("consent") ? "alert" : undefined} className={cn("grid text-xs text-red-800 transition-[grid-template-rows,opacity] duration-500", show("consent") ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <span className="overflow-hidden pt-1.5">{show("consent") ?? ""}</span>
                    </p>
                  </div>
                </fieldset>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <Button type="submit" variant="mauve" arrow={!loading} disabled={loading} className="w-full sm:w-auto sm:min-w-[16rem]">
                    {loading ? (
                      <>
                        <span className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white" style={{ animation: "spin 0.8s linear infinite" }} aria-hidden="true" />
                        Submitting request…
                      </>
                    ) : (
                      "Request an Appointment"
                    )}
                  </Button>
                  <p className="max-w-[17rem] text-xs leading-relaxed text-ash">Our team will contact you to confirm your appointment.</p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
