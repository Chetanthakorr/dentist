import { useEffect, useLayoutEffect, useRef, type ReactNode, type MouseEventHandler } from "react";
import gsap from "gsap";
import { cn } from "@/utils/cn";
import { magnetic, prefersReducedMotion } from "@/lib/motion";

/* Arrow with a two-arrow swap on hover (parent needs `group`). */
export function ArrowIcon({ className, dir = "right" }: { className?: string; dir?: "right" | "left" | "up" }) {
  const rot = dir === "left" ? "rotate-180" : dir === "up" ? "-rotate-90" : "";
  const path = (
    <svg viewBox="0 0 16 16" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
  return (
    <span className={cn("relative inline-block h-4 w-4 shrink-0 overflow-hidden", rot, className)} aria-hidden="true">
      <span className="absolute inset-0 transition-transform duration-500 ease-expo group-hover:translate-x-[130%] group-focus-visible:translate-x-[130%]">{path}</span>
      <span className="absolute inset-0 -translate-x-[130%] transition-transform duration-500 ease-expo group-hover:translate-x-0 group-focus-visible:translate-x-0">{path}</span>
    </span>
  );
}

type Variant = "mauve" | "mauveDark" | "ghost" | "ghostDark" | "white";
const variants: Record<Variant, { base: string; fill: string }> = {
  mauve: { base: "bg-mauve text-white", fill: "bg-charcoal" },
  mauveDark: { base: "bg-mauve text-white hover:text-charcoal focus-visible:text-charcoal", fill: "bg-white" },
  ghost: { base: "border border-charcoal/25 text-charcoal hover:text-white focus-visible:text-white", fill: "bg-charcoal" },
  ghostDark: { base: "border border-white/30 text-white hover:text-charcoal focus-visible:text-charcoal", fill: "bg-white" },
  white: { base: "bg-white text-charcoal hover:text-white focus-visible:text-white", fill: "bg-charcoal" },
};

type ButtonProps = {
  children: ReactNode;
  href?: string;
  onClick?: MouseEventHandler<HTMLElement>;
  variant?: Variant;
  arrow?: boolean;
  magnet?: boolean;
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  external?: boolean;
  "aria-label"?: string;
};

export function Button({ children, href, onClick, variant = "mauve", arrow = true, magnet = true, className, type = "button", disabled, external, ...rest }: ButtonProps) {
  const ref = useRef<HTMLElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!magnet || !ref.current) return;
    return magnetic(ref.current, 0.28, inner.current);
  }, [magnet]);
  const v = variants[variant];
  const cls = cn(
    "group relative isolate inline-flex select-none items-center justify-center overflow-hidden rounded-full px-7 py-4 text-[0.72rem] font-semibold uppercase tracking-[0.16em] transition-colors duration-500 disabled:opacity-60",
    v.base,
    className
  );
  const content = (
    <>
      <span aria-hidden="true" className={cn("absolute inset-0 -z-10 translate-y-[102%] rounded-[50%_50%_0_0/100%_100%_0_0] transition-[transform,border-radius] duration-700 ease-expo group-hover:translate-y-0 group-hover:rounded-none group-focus-visible:translate-y-0", v.fill)} />
      <span ref={inner} className="relative flex items-center gap-3">
        {children}
        {arrow && <ArrowIcon />}
      </span>
    </>
  );
  if (href) {
    return (
      <a ref={ref as React.Ref<HTMLAnchorElement>} href={href} onClick={onClick} className={cls} {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})} {...rest}>
        {content}
      </a>
    );
  }
  return (
    <button ref={ref as React.Ref<HTMLButtonElement>} type={type} onClick={onClick} disabled={disabled} className={cls} {...rest}>
      {content}
    </button>
  );
}

/* Animated section label: rule + number + text. Reveal handled by data-reveal="label". */
export function SectionLabel({ index, children, dark, className }: { index: string; children: ReactNode; dark?: boolean; className?: string }) {
  return (
    <div data-reveal="label" className={cn("flex items-center gap-4 text-[0.68rem] font-semibold uppercase tracking-[0.28em]", dark ? "text-mauve-light" : "text-mauve", className)}>
      <span data-rule className="block h-px w-12 bg-current" />
      <span data-label-text className="block">
        {index} — {children}
      </span>
    </div>
  );
}

/* Number that tweens between values. Text is owned by the DOM (not React) to avoid flicker. */
export function AnimatedNumber({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const cur = useRef({ v: value });
  const fmtRef = useRef(format);
  fmtRef.current = format;
  useLayoutEffect(() => {
    if (ref.current) ref.current.textContent = fmtRef.current(cur.current.v);
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      cur.current.v = value;
      el.textContent = fmtRef.current(value);
      return;
    }
    const tween = gsap.to(cur.current, {
      v: value,
      duration: 0.9,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = fmtRef.current(cur.current.v);
      },
    });
    return () => {
      tween.kill();
    };
  }, [value]);
  return <span ref={ref} className={className} />;
}

export function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 8.500 6.500 12 13 4.500" />
    </svg>
  );
}
