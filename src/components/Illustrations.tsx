import type { ServiceId } from "@/data/content";

const TOOTH =
  "M38 24C28 24 24 34 26 46C28 58 34 66 36 80C37 90 40 98 45 98C50 98 51 86 53 78C54 73 56 71 60 71C64 71 66 73 67 78C69 86 70 98 75 98C80 98 83 90 84 80C86 66 92 58 94 46C96 34 92 24 82 24C74 24 68 29 60 29C52 29 46 24 38 24Z";

const M = "#99506D";

/** Line illustrations. `.draw` strokes re-draw on hover/active, `.accent` lifts, `.fillshape` fills with mauve. */
export function Illustration({ id }: { id: ServiceId }) {
  const common = { viewBox: "0 0 120 120", className: "illus h-full w-full", fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
  switch (id) {
    case "implants":
      return (
        <svg {...common}>
          <path className="fillshape" fill={M} stroke="none" d="M40 12C32 12 29 20 31 28C33 36 38 38 60 38C82 38 87 36 89 28C91 20 88 12 80 12C72 12 68 16 60 16C52 16 48 12 40 12Z" />
          <path className="draw" pathLength={1} d="M40 12C32 12 29 20 31 28C33 36 38 38 60 38C82 38 87 36 89 28C91 20 88 12 80 12C72 12 68 16 60 16C52 16 48 12 40 12Z" />
          <path className="draw" pathLength={1} d="M52 38V48M68 38V48" />
          <g className="accent">
            <path className="draw" pathLength={1} d="M50 48H70L67 100Q60 108 53 100Z" />
            <path className="draw" pathLength={1} d="M51 60H69M51.500 70H68.500M52 80H68M52.500 90H67.500" stroke={M} />
          </g>
        </svg>
      );
    case "smile":
      return (
        <svg {...common}>
          <path className="fillshape" fill={M} stroke="none" d={TOOTH} />
          <path className="draw" pathLength={1} d={TOOTH} />
          <path className="draw" pathLength={1} d="M44 50C54 60 66 60 76 50" stroke={M} strokeWidth={2.2} />
          <g className="accent" stroke={M}>
            <path className="draw" pathLength={1} d="M96 8L98 18L108 20L98 22L96 32L94 22L84 20L94 18Z" />
            <path className="draw" pathLength={1} d="M20 30L21.500 36.500L28 38L21.500 39.500L20 46L18.500 39.500L12 38L18.500 36.500Z" />
          </g>
        </svg>
      );
    case "aligners":
      return (
        <svg {...common}>
          {[0, 1, 2, 3].map((i) => {
            const x = 14 + i * 24;
            const y = 52 + (i === 0 || i === 3 ? 6 : 0);
            return (
              <g key={i}>
                <rect className="draw" pathLength={1} x={x} y={y} width="20" height="32" rx="9" />
                <rect className="fillshape accent" x={x + 7} y={y + 10} width="6" height="6" rx="1.500" fill={M} stroke="none" />
              </g>
            );
          })}
          <path className="draw" pathLength={1} d="M6 56Q60 36 114 56" stroke={M} strokeWidth={2} />
          <path className="draw" pathLength={1} d="M6 96Q60 112 114 96" opacity="0.5" />
        </svg>
      );
    case "crowns":
      return (
        <svg {...common}>
          <path className="draw" pathLength={1} d={TOOTH} />
          <g className="accent">
            <path className="fillshape" fill={M} stroke="none" transform="translate(0 -12)" d="M38 24C28 24 24 34 26 40C30 46 44 46 60 46C76 46 90 46 94 40C96 34 92 24 82 24C74 24 68 29 60 29C52 29 46 24 38 24Z" />
            <path d="M38 12C28 12 24 22 26 28C30 34 44 34 60 34C76 34 90 34 94 28C96 22 92 12 82 12C74 12 68 17 60 17C52 17 46 12 38 12Z" stroke={M} strokeDasharray="3 3.500" />
          </g>
        </svg>
      );
    case "rct":
      return (
        <svg {...common}>
          <path className="draw" pathLength={1} d={TOOTH} />
          <path className="fillshape" fill={M} stroke="none" d="M52 40C52 58 50 74 46 90L50 90C52 78 54 68 60 68C66 68 68 78 70 90L74 90C70 74 68 58 68 40Z" />
          <g className="accent" stroke={M}>
            <path className="draw" pathLength={1} d="M52 40C52 58 50 74 46 90M68 40C68 58 70 74 74 90" />
            <path className="draw" pathLength={1} d="M60 6V52" strokeWidth={2.200} />
          </g>
        </svg>
      );
    case "whitening":
      return (
        <svg {...common}>
          <path className="fillshape" fill={M} stroke="none" d={TOOTH} />
          <path className="draw" pathLength={1} d={TOOTH} />
          <g className="accent" stroke={M}>
            <path className="draw" pathLength={1} d="M60 8L62.5 19L73.5 21.5L62.5 24L60 35L57.5 24L46.5 21.5L57.5 19Z" />
            <path className="draw" pathLength={1} d="M96 30L97.5 36.5L104 38L97.5 39.5L96 46L94.5 39.5L88 38L94.5 36.5Z" />
            <path className="draw" pathLength={1} d="M22 66L23.5 72.5L30 74L23.5 75.5L22 82L20.5 75.5L14 74L20.5 72.5Z" />
          </g>
        </svg>
      );
    case "general":
      return (
        <svg {...common}>
          <path className="fillshape" fill={M} stroke="none" d={TOOTH} />
          <path className="draw" pathLength={1} d={TOOTH} />
          <g className="accent" stroke={M}>
            <circle className="draw" pathLength={1} cx="88" cy="34" r="14" />
            <path className="draw" pathLength={1} d="M78 44L58 64" strokeWidth={2} />
            <path className="draw" pathLength={1} d="M84 34h8M88 30v8" />
          </g>
        </svg>
      );
    default:
      return (
        <svg {...common}>
          {[-66, -44, -22, 0, 22, 44, 66].map((a, i) => {
            const r = (a * Math.PI) / 180;
            const x = 60 + 56 * Math.sin(r);
            const y = 104 - 56 * Math.cos(r);
            const centre = Math.abs(a) <= 22;
            return (
              <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})`}>
                <rect className={centre ? "fillshape accent" : "draw"} pathLength={1} x="-7" y="-12" width="14" height="22" rx="6" fill={centre ? M : "none"} stroke={centre ? "none" : "currentColor"} />
                {centre && <rect className="draw" pathLength={1} x="-7" y="-12" width="14" height="22" rx="6" />}
              </g>
            );
          })}
          <path className="draw" pathLength={1} d="M10 104Q60 20 110 104" stroke={M} strokeWidth={1} opacity="0.6" />
        </svg>
      );
  }
}

export function PillarIllustration({ tag }: { tag: string }) {
  const common = {
    viewBox: "0 0 120 120",
    className: "h-full w-full",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  switch (tag) {
    case "01": // Clinical Expertise
      return (
        <svg {...common}>
          <path fill={M} fillOpacity="0.12" stroke="none" d={TOOTH} />
          <path d={TOOTH} />
          <circle cx="88" cy="30" r="14" stroke={M} fill="#fff" />
          <path d="M82 30l4 4 8-8" stroke={M} strokeWidth={2} />
        </svg>
      );
    case "02": // Advanced Technology
      return (
        <svg {...common}>
          <rect x="20" y="24" width="80" height="56" rx="8" />
          <path d="M44 94h32M60 80v14" />
          <path d="M36 52h12l6-12 10 24 8-16 6 4h10" stroke={M} strokeWidth={2} />
          <circle cx="60" cy="52" r="20" stroke={M} strokeOpacity="0.25" strokeDasharray="3 4" />
        </svg>
      );
    case "03": // Personalized Treatment
      return (
        <svg {...common}>
          <rect x="26" y="18" width="68" height="84" rx="8" />
          <path d="M42 38h36M42 54h28M42 70h22" />
          <circle cx="80" cy="76" r="14" fill="#fff" stroke={M} />
          <path d="M75 76l3.5 3.5 7-7" stroke={M} strokeWidth={2} />
        </svg>
      );
    case "04": // Comfortable Experience
      return (
        <svg {...common}>
          <path fill={M} fillOpacity="0.12" stroke="none" d="M60 96C34 78 20 60 20 42a20 20 0 0 1 40-8 20 20 0 0 1 40 8c0 18-14 36-40 54Z" />
          <path d="M60 96C34 78 20 60 20 42a20 20 0 0 1 40-8 20 20 0 0 1 40 8c0 18-14 36-40 54Z" />
          <path d="M44 48c5 7 11 10 16 10s11-3 16-10" stroke={M} strokeWidth={2} />
        </svg>
      );
    case "05": // Transparent Communication
      return (
        <svg {...common}>
          <path d="M22 30h54a10 10 0 0 1 10 10v28a10 10 0 0 1-10 10H46L30 92V78H22a10 10 0 0 1-10-10V40a10 10 0 0 1 10-10Z" />
          <path d="M36 48h32M36 60h22" stroke={M} strokeWidth={2} />
          <circle cx="92" cy="74" r="14" fill="#fff" stroke={M} />
          <path d="M87 74h10M92 69v10" stroke={M} strokeWidth={1.8} />
        </svg>
      );
    default: // 06 Continued Patient Support
      return (
        <svg {...common}>
          <path fill={M} fillOpacity="0.12" stroke="none" d="M60 16l32 14v24c0 22-13.5 40-32 48-18.5-8-32-26-32-48V30l32-14Z" />
          <path d="M60 16l32 14v24c0 22-13.5 40-32 48-18.5-8-32-26-32-48V30l32-14Z" />
          <path d="M48 58l8 8 16-16" stroke={M} strokeWidth={2.2} />
        </svg>
      );
  }
}
