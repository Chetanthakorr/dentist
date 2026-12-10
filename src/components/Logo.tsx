import { cn } from "@/utils/cn";
import clinicLogo from "@/assets/img/the-smile-world-logo.webp";

/**
 * Vector mark of The Smile World (tooth + smile) used as a compact icon in cards and 3D viewer fallback.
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

export function Logo({ className, compact = false }: { tone?: "dark" | "light"; className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center", className)}>
      <img
        src={clinicLogo}
        alt="The Smile World – Advanced Dental Care"
        className={cn(
          "w-auto object-contain transition-[height] duration-500 ease-expo",
          compact ? "h-8 md:h-9" : "h-10 md:h-12"
        )}
        decoding="async"
      />
    </span>
  );
}
