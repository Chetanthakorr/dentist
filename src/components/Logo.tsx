import { cn } from "@/utils/cn";

/**
 * Vector lock-up of The Smile World mark (tooth + smile) with wordmark.
 * Colours are driven by `tone` so the artwork is never distorted or recoloured outside the brand palette.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 48" className={cn("shrink-0", className)} aria-hidden="true" focusable="false">
      <path
        fill="#99506D"
        d="M12 4C5 4 2 11 3.5 19 5 27 8 31 9 39c.6 5 2.500 7 4.500 7 2.500 0 3.500-6 4.500-11 .6-3 2-4 4-4s3.400 1 4 4c1 5 2 11 4.500 11 2 0 3.900-2 4.500-7 1-8 4-12 5.500-20C42 11 39 4 32 4c-4 0-7 2.500-10 2.500S16 4 12 4Z"
      />
      <path d="M12.500 17.500c6 6.500 13 6.500 19 0" fill="none" stroke="#fff" strokeWidth="2.600" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ tone = "dark", className, compact = false }: { tone?: "dark" | "light"; className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-8 w-auto md:h-9" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-display text-[1.45rem] leading-[0.95] tracking-tight md:text-[1.6rem]", tone === "light" ? "text-white" : "text-charcoal")}>
          The Smile World
        </span>
        {!compact && (
          <span
            className={cn(
              "mt-1 text-[0.5rem] font-semibold uppercase tracking-[0.28em] md:text-[0.54rem]",
              tone === "light" ? "text-mauve-light" : "text-mauve"
            )}
          >
            Advanced Dental Care
          </span>
        )}
      </span>
    </span>
  );
}
