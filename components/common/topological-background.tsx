import * as React from "react";
import { cn } from "@/lib/utils";

export interface TopologicalBackgroundProps
  extends React.HTMLAttributes<HTMLDivElement> {
  opacity?: number;
  showVignette?: boolean;
}

export function TopologicalBackground({
  className,
  showVignette = true,
  ...props
}: TopologicalBackgroundProps) {
  const rawId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const octave1Id = `octave1-${rawId}`;
  const octave2Id = `octave2-${rawId}`;

  return (
    <div
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      {...props}
    >
      {/* SVG Octave Filters for the Organic Topographic Island Effect */}
      <svg
        className="absolute w-0 h-0 pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id={octave1Id} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.015 0.015"
              numOctaves="2"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="45"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
          <filter id={octave2Id} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="turbulence"
              baseFrequency="0.025 0.025"
              numOctaves="3"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="35"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Layer 1: Topological Island */}
      <div
        className="topo-island"
        style={{ filter: `url(#${octave1Id}) brightness(1.8) contrast(1.2)` }}
      />

      {/* Layer 2: Secondary Offset Wave */}
      <div
        className="topo-islandt"
        style={{ filter: `url(#${octave2Id}) brightness(1.8) contrast(1.2)` }}
      />

      {/* Dark vignette mask for subtle depth */}
      {showVignette && (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_20%,rgba(2,6,23,0.85)_100%)]" />
      )}
    </div>
  );
}
