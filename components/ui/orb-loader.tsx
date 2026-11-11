"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface OrbLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  text?: string;
  size?: "sm" | "md" | "lg";
}

const sizeStyles = {
  sm: {
    container: "w-[120px] h-[120px] text-xs",
    letterSpacing: "tracking-[0.18em]",
  },
  md: {
    container: "w-[180px] h-[180px] text-sm",
    letterSpacing: "tracking-[0.24em]",
  },
  lg: {
    container: "w-[240px] h-[240px] text-base",
    letterSpacing: "tracking-[0.3em]",
  },
};

export function OrbLoader({
  text = "GENERATING",
  size = "md",
  className,
  ...props
}: OrbLoaderProps) {
  const letters = Array.from(text);
  const selectedSize = sizeStyles[size];

  return (
    <div
      role="status"
      aria-label={text}
      className={cn("ai-orb-wrapper", selectedSize.container, className)}
      {...props}
    >
      <div className="ai-orb-spinner" />
      <div
        className={cn(
          "relative z-10 flex font-mono font-semibold select-none",
          selectedSize.letterSpacing
        )}
      >
        {letters.map((char, index) => (
          <span
            key={`${char}-${index}`}
            className="ai-orb-letter"
            style={{
              animationDelay: `${index * 0.1}s`,
            }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </div>
    </div>
  );
}
