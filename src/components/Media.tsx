import { Component, type ReactNode } from "react";
import { cn } from "@/utils/cn";

/** Image frame: clip-path reveal + inner parallax + restrained hover zoom/lighting. */
export function RevealImage({
  src,
  alt,
  className,
  parallax = 0.08,
  dir,
  eager,
  position = "center",
}: {
  src: string;
  alt: string;
  className?: string;
  parallax?: number;
  dir?: "left" | "right";
  eager?: boolean;
  position?: string;
}) {
  return (
    <div data-reveal="image" data-dir={dir} className={cn("group relative overflow-hidden bg-paper-deep", className)}>
      <div data-parallax={parallax ? parallax : undefined} className={cn("absolute inset-x-0", parallax ? "-top-[11%] h-[122%]" : "inset-0")}>
        <img
          data-img
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          style={{ objectPosition: position }}
          className="h-full w-full object-cover transition-[scale] duration-[1400ms] ease-expo group-hover:scale-[1.045]"
        />
      </div>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-mauve/0 mix-blend-multiply transition-colors duration-700 group-hover:bg-mauve/15" />
    </div>
  );
}

export class ErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    /* fall back silently to the static visual */
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
