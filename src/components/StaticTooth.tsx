import { useId } from "react";
import { cn } from "@/utils/cn";

/** Lightweight crystal tooth for mobile / no-WebGL. Transform-only float; same palette & light direction as the 3D set. */
export function StaticTooth({ className, float = true }: { className?: string; float?: boolean }) {
  const id = useId().replace(/:/g, "");
  return (
    <div className={cn("pointer-events-none relative", className)} aria-hidden="true">
      <svg viewBox="0 0 400 460" className={cn("h-full w-full", float && "anim-floaty")} fill="none">
        <defs>
          <radialGradient id={`${id}g`} cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#99506D" stopOpacity="0.55" />
            <stop offset="1" stopColor="#99506D" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={`${id}t`} x1="0.1" y1="0" x2="0.9" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.55" stopColor="#ecd9e2" />
            <stop offset="1" stopColor="#b97b98" />
          </linearGradient>
          <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="230" r="200" fill={`url(#${id}g)`} />
        <circle cx="200" cy="230" r="108" stroke="#fff" strokeOpacity="0.2" />
        <circle cx="200" cy="230" r="164" stroke="#fff" strokeOpacity="0.09" />
        <ellipse cx="200" cy="432" rx="96" ry="12" fill="#000" fillOpacity="0.4" />
        <g transform="translate(46 40) scale(7.1)">
          <path
            fill={`url(#${id}t)`}
            d="M12 4C5 4 2 11 3.500 19 5 27 8 31 9 39c.600 5 2.500 7 4.500 7 2.500 0 3.500-6 4.500-11 .600-3 2-4 4-4s3.400 1 4 4c1 5 2 11 4.500 11 2 0 3.900-2 4.500-7 1-8 4-12 5.500-20C42 11 39 4 32 4c-4 0-7 2.500-10 2.500S16 4 12 4Z"
          />
          <path fill={`url(#${id}h)`} d="M9 8c-3 2-4 6-3.200 11 .5 3 1.600 5.500 2.600 7.500C8 20 8 14 11 9.500 11.200 8.500 10 7.800 9 8Z" />
          <path d="M12 17.500c6 6.500 13 6.500 19 0" stroke="#99506D" strokeOpacity="0.55" strokeWidth="0.9" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
