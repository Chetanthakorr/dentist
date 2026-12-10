import { useMemo, useState } from "react";
import { cn } from "@/utils/cn";
import { AnimatedNumber, Button, Check, SectionLabel } from "@/components/ui";
import { addons, treatments, type Treatment } from "@/data/content";
import { useBooking } from "@/lib/booking";

/* ------------------------------ tooth chart ------------------------------ */
const FDI = {
  upper: [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  lower: [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
};
const typeNames = ["", "central incisor", "lateral incisor", "canine", "first premolar", "second premolar", "first molar", "second molar", "third molar"];
const toothLabel = (n: number) => {
  const q = Math.floor(n / 10);
  const t = n % 10;
  return `${q <= 2 ? "Upper" : "Lower"} ${q === 1 || q === 4 ? "right" : "left"} ${typeNames[t]} (${n})`;
};
const MOLAR = "M-7-13C-12-13-13-5-11.5 3C-10.5 9-9 14-5.5 14C-2.5 14-2.5 8 0 8C2.5 8 2.5 14 5.500 14C9 14 10.500 9 11.500 3C13-5 12-13 7-13C4-13 2.500-10.500 0-10.500C-2.500-10.500-4-13-7-13Z";
const SINGLE = "M-6-13C-10-13-10-4-8.500 2C-7.500 7-4 14 0 14C4 14 7.500 7 8.500 2C10-4 10-13 6-13C3-13-3-13-6-13Z";

const teeth = (["upper", "lower"] as const).flatMap((arch) =>
  FDI[arch].map((fdi, i) => {
    const f = i / 15;
    const th = ((arch === "upper" ? 185 + f * 170 : 175 - f * 170) * Math.PI) / 180;
    const cy = arch === "upper" ? 205 : 245;
    const x = 300 + 250 * Math.cos(th);
    const y = cy + 140 * Math.sin(th);
    const nx = Math.cos(th) * 140;
    const ny = Math.sin(th) * 250;
    const len = Math.hypot(nx, ny);
    const rot = (Math.atan2(-nx / len, ny / len) * 180) / Math.PI;
    const type = fdi % 10;
    return { fdi, arch, x, y, rot, single: type <= 3, scale: type >= 6 ? 1 : type >= 4 ? 0.92 : type === 3 ? 0.95 : 0.88, i };
  })
);
const SMILE_ZONE = [13, 12, 11, 21, 22, 23];

function ToothChart({ scope, selected, onToggle, archSel }: { scope: Treatment["scope"]; selected: Set<number>; onToggle: (n: number) => void; archSel: "upper" | "lower" | "both" }) {
  const interactive = scope === "teeth";
  return (
    <svg viewBox="0 0 600 450" className="mx-auto w-full max-w-[640px]" role="group" aria-label={interactive ? "Tooth chart. Select the teeth you want treated." : "Tooth chart showing the arches included"}>
      <text x="300" y="150" textAnchor="middle" className="fill-ash text-[11px] font-semibold uppercase tracking-[0.3em]">Upper</text>
      <text x="300" y="300" textAnchor="middle" className="fill-ash text-[11px] font-semibold uppercase tracking-[0.3em]">Lower</text>
      <text x="300" y="228" textAnchor="middle" className="fill-mauve font-display text-[34px]">
        {interactive ? selected.size : archSel === "both" ? 2 : 1}
      </text>
      {teeth.map((t) => {
        const on = interactive ? selected.has(t.fdi) : archSel === "both" || archSel === t.arch;
        const label = toothLabel(t.fdi);
        return (
          <g key={t.fdi} transform={`translate(${t.x.toFixed(1)} ${t.y.toFixed(1)}) rotate(${t.rot.toFixed(1)})`}>
            <g
              role={interactive ? "checkbox" : undefined}
              aria-checked={interactive ? on : undefined}
              aria-label={interactive ? label : undefined}
              aria-hidden={interactive ? undefined : true}
              tabIndex={interactive ? 0 : undefined}
              onClick={interactive ? () => onToggle(t.fdi) : undefined}
              onKeyDown={
                interactive
                  ? (e) => {
                      if (e.key === " " || e.key === "Enter") {
                        e.preventDefault();
                        onToggle(t.fdi);
                      }
                    }
                  : undefined
              }
              className={cn("group/tooth outline-none", interactive && "cursor-pointer")}
            >
              <rect x="-17" y="-20" width="34" height="40" fill="transparent" />
              <path
                d={t.single ? SINGLE : MOLAR}
                strokeWidth="1.4"
                className={cn(
                  "[transform-box:fill-box] [transform-origin:center] transition-[transform,fill,stroke] duration-500",
                  on ? "scale-[1.22] fill-mauve stroke-mauve-dark" : "scale-100 fill-white stroke-charcoal/35",
                  interactive && !on && "group-hover/tooth:fill-mauve-100 group-hover/tooth:stroke-mauve group-focus-visible/tooth:stroke-mauve group-focus-visible/tooth:stroke-[3]"
                )}
                style={{ transitionTimingFunction: "cubic-bezier(0.34,1.56,0.64,1)", transitionDelay: interactive ? "0ms" : `${t.i * 22}ms` }}
              />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/* ------------------------------- helpers -------------------------------- */
const inr = (n: number) => "₹" + (Math.round(n / 100) * 100).toLocaleString("en-IN");
const span = (w: [number, number]) => {
  const f = (x: number) => (x >= 12 ? Math.round(x / 4.345) : x);
  const [a, b] = w;
  if (b >= 12) {
    const A = Math.max(1, f(a));
    const B = f(b);
    return A === B ? `${B} months` : `${A} – ${B} months`;
  }
  if (b <= 1) return "Same week";
  const A = Math.max(1, Math.round(a));
  const B = Math.round(b);
  return A === B ? `${B} week${B > 1 ? "s" : ""}` : `${A} – ${B} weeks`;
};

export function Calculator() {
  const [tid, setTid] = useState("implants");
  const [sel, setSel] = useState<Set<number>>(new Set([11]));
  const [archSel, setArchSel] = useState<"upper" | "lower" | "both">("both");
  const [extras, setExtras] = useState<Set<string>>(new Set(["xray"]));
  const { setDraft } = useBooking();
  const t = treatments.find((x) => x.id === tid)!;

  const res = useMemo(() => {
    const units = t.scope === "teeth" ? sel.size : archSel === "both" ? 2 : 1;
    const active = addons.filter((a) => extras.has(a.id) && a.not !== t.id);
    const min = units ? t.min * units + active.reduce((s, a) => s + a.min, 0) : 0;
    const max = units ? t.max * units + active.reduce((s, a) => s + a.max, 0) : 0;
    const extraVisits = t.scope === "teeth" ? Math.floor(Math.max(0, units - 1) / 3) : 0;
    const extraWeeks = t.scope === "teeth" ? Math.floor(Math.max(0, units - 1) / 2) * 2 : 0;
    const peak = Math.max(...t.phases.map((p) => p.weight));
    return {
      units,
      active,
      min,
      max,
      visits: `${t.visits[0] + extraVisits}${t.visits[1] + extraVisits !== t.visits[0] + extraVisits ? ` – ${t.visits[1] + extraVisits}` : ""}`,
      time: span([t.weeks[0], t.weeks[1] + extraWeeks]),
      phases: t.phases.map((p) => ({ ...p, scale: p.weight / peak })),
    };
  }, [t, sel, archSel, extras]);

  const toggleTooth = (n: number) =>
    setSel((s) => {
      const next = new Set(s);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  const unitLabel = t.scope === "teeth" ? `${res.units} ${res.units === 1 ? "tooth" : "teeth"}` : archSel === "both" ? "Both arches" : archSel === "upper" ? "Upper arch" : "Lower arch";

  return (
    <section id="estimate" className="section-overlap bg-white pb-28 pt-28 md:pb-44 md:pt-44">
      <div className="mx-auto max-w-[1500px] px-5 md:px-10">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <SectionLabel index="05">Treatment estimate</SectionLabel>
            <h2 data-reveal="lines" className="mt-8 font-display text-[clamp(2.9rem,6vw,6rem)] leading-[0.95] tracking-tight">
              Plan your smile. See the investment before you visit.
            </h2>
          </div>
          <p data-reveal="fade-up" className="max-w-sm text-[0.98rem] leading-relaxed text-ash lg:col-span-4 lg:justify-self-end">
            Choose a treatment, tap the teeth involved and add what matters to you. Indicative ranges update instantly — Dr. Jubin Patel confirms the final plan after examination.
          </p>
        </div>

        <div className="mt-16 grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* controls */}
          <div data-reveal="fade-up" className="space-y-10 bg-paper p-6 md:p-10 lg:col-span-7">
            <div>
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-mauve" id="calc-treatment">1 · Treatment</h3>
              <div role="radiogroup" aria-labelledby="calc-treatment" className="mt-5 flex flex-wrap gap-2.5">
                {treatments.map((x) => {
                  const on = x.id === tid;
                  return (
                    <button
                      key={x.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTid(x.id)}
                      className={cn(
                        "group relative flex items-center gap-2.5 overflow-hidden rounded-full border px-5 py-3 text-sm font-semibold transition-[color,border-color,background-color,transform] duration-500 active:scale-[0.97]",
                        on ? "border-mauve bg-mauve text-white" : "border-charcoal/20 bg-white text-charcoal hover:border-mauve hover:text-mauve"
                      )}
                    >
                      <span className={cn("grid place-items-center overflow-hidden transition-[width,opacity] duration-500 ease-expo", on ? "w-4 opacity-100" : "w-0 opacity-0")}>
                        <Check className="h-3.5 w-3.5" />
                      </span>
                      {x.name}
                    </button>
                  );
                })}
              </div>
              <p key={t.id} className="swap-in mt-4 text-sm text-ash">{t.note}</p>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-mauve" id="calc-teeth">
                  2 · {t.scope === "teeth" ? "Select teeth" : "Select arch"}
                </h3>
                {t.scope === "teeth" ? (
                  <div className="flex gap-4 text-[0.7rem] font-semibold uppercase tracking-[0.14em]">
                    <button type="button" onClick={() => setSel(new Set(SMILE_ZONE))} className="link-u text-charcoal/70 hover:text-mauve">Smile zone</button>
                    <button type="button" onClick={() => setSel(new Set())} className="link-u text-charcoal/70 hover:text-mauve">Clear</button>
                  </div>
                ) : (
                  <div role="radiogroup" aria-label="Arch" className="relative grid grid-cols-3 rounded-full border border-charcoal/15 bg-white p-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em]">
                    <span
                      aria-hidden="true"
                      className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-full bg-mauve transition-transform duration-700 ease-expo"
                      style={{ transform: `translateX(${["upper", "lower", "both"].indexOf(archSel) * 100}%)` }}
                    />
                    {(["upper", "lower", "both"] as const).map((a) => (
                      <button key={a} type="button" role="radio" aria-checked={archSel === a} onClick={() => setArchSel(a)} className={cn("relative z-10 rounded-full px-4 py-2 capitalize transition-colors duration-500", archSel === a ? "text-white" : "text-charcoal/70 hover:text-mauve")}>
                        {a}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-6">
                <ToothChart scope={t.scope} selected={sel} onToggle={toggleTooth} archSel={archSel} />
              </div>
              <p className="mt-2 text-center text-xs text-ash">
                {t.scope === "teeth" ? "Tap or press Space on a tooth to include it." : "Aligners and whitening are planned per arch."}
              </p>
            </div>

            <div>
              <h3 className="text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-mauve" id="calc-extra">3 · Comfort & extras</h3>
              <div role="group" aria-labelledby="calc-extra" className="mt-5 grid gap-2.5 sm:grid-cols-3">
                {addons.map((a) => {
                  const disabled = a.not === t.id;
                  const on = extras.has(a.id) && !disabled;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      role="checkbox"
                      aria-checked={on}
                      disabled={disabled}
                      onClick={() =>
                        setExtras((s) => {
                          const n = new Set(s);
                          if (n.has(a.id)) n.delete(a.id);
                          else n.add(a.id);
                          return n;
                        })
                      }
                      className={cn(
                        "flex items-start gap-3 border bg-white p-4 text-left transition-[border-color,background-color,opacity] duration-500 disabled:opacity-40",
                        on ? "border-mauve bg-mauve-50" : "border-charcoal/15 hover:border-mauve/60"
                      )}
                    >
                      <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center border transition-[background-color,border-color,transform] duration-500", on ? "scale-100 border-mauve bg-mauve text-white" : "border-charcoal/30 bg-white")}>
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M3 8.500 6.500 12 13 4.500" pathLength={1} strokeDasharray={1} strokeDashoffset={on ? 0 : 1} style={{ transition: "stroke-dashoffset .5s cubic-bezier(.19,1,.22,1)" }} />
                        </svg>
                      </span>
                      <span>
                        <span className="block text-sm font-semibold leading-snug">{a.label}</span>
                        <span className="mt-1 block text-xs text-ash">+ {inr(a.min)} – {inr(a.max)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* result */}
          <aside data-reveal="fade-up" data-delay="0.1" className="on-dark lg:col-span-5" aria-live="polite" aria-label="Estimated result">
            <div className="relative overflow-hidden bg-charcoal p-7 text-white md:p-10 lg:sticky lg:top-28">
              <span aria-hidden="true" className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/10" />
              <span aria-hidden="true" className="absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/10" />
              <p className="relative text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-mauve-light">Estimated investment</p>
              <p className="relative mt-5 font-display text-[clamp(2.6rem,4.4vw,4.2rem)] leading-[1] tracking-tight">
                <AnimatedNumber value={res.min} format={inr} />
                <span className="px-2 text-white/40">–</span>
                <AnimatedNumber value={res.max} format={inr} />
              </p>
              <p key={`${t.id}-${unitLabel}`} className="swap-in relative mt-3 text-sm text-white/65">
                {res.units ? `${t.name} · ${unitLabel}` : t.scope === "teeth" ? "Select at least one tooth to see an estimate." : "Choose an arch."}
              </p>

              <dl className="relative mt-8 grid grid-cols-2 gap-px bg-white/10">
                {[
                  ["Visits", res.units ? res.visits : "—"],
                  ["Timeline", res.units ? res.time : "—"],
                ].map(([k, v]) => (
                  <div key={k} className="bg-charcoal py-5 pr-4">
                    <dt className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-white/50">{k}</dt>
                    <dd key={v} className="swap-in mt-2 font-display text-3xl leading-none">{v}</dd>
                  </div>
                ))}
              </dl>

              <div className="relative mt-8 space-y-4">
                <p className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-white/50">Your journey</p>
                {res.phases.map((p, i) => (
                  <div key={p.label}>
                    <div className="flex justify-between text-xs text-white/75">
                      <span>{String(i + 1).padStart(2, "0")} · {p.label}</span>
                    </div>
                    <div className="mt-2 h-[3px] overflow-hidden bg-white/10">
                      <div
                        className="h-full origin-left bg-mauve-light transition-transform duration-[900ms] ease-expo"
                        style={{ transform: `scaleX(${res.units ? p.scale : 0.05})`, transitionDelay: `${i * 70}ms` }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="relative mt-10">
                <Button
                  href="#appointment"
                  variant="mauveDark"
                  disabled={!res.units}
                  onClick={() =>
                    setDraft({
                      treatment: t.bookAs,
                      note: `Estimate request — ${t.name}, ${unitLabel}${res.active.length ? ` + ${res.active.map((a) => a.label).join(", ")}` : ""}. Indicative ${inr(res.min)} – ${inr(res.max)}.`,
                    })
                  }
                  className="w-full"
                >
                  Book this plan
                </Button>
                <p className="mt-4 text-[0.7rem] leading-relaxed text-white/50">
                  Indicative ranges in Indian rupees, not a quotation. Final cost depends on clinical examination, materials and case complexity.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
