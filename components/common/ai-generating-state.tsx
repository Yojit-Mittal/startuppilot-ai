"use client";

import * as React from "react";
import { OrbLoader } from "@/components/ui/orb-loader";
import { cn } from "@/lib/utils";

export interface AiGeneratingStateProps
  extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  description?: string;
  word?: string;
  size?: "sm" | "md" | "lg";
}

export function AiGeneratingState({
  title = "Analyzing & Synthesizing",
  description = "StartupPilot AI is orchestrating market signals, competitive moats, and strategic models.",
  word = "GENERATING",
  size = "md",
  className,
  ...props
}: AiGeneratingStateProps) {
  return (
    <div
      className={cn(
        "flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-gray-800 bg-gray-950/80 p-8 text-center backdrop-blur-md transition-all",
        className
      )}
      {...props}
    >
      <div className="my-4">
        <OrbLoader text={word} size={size} />
      </div>

      <h3 className="mt-6 text-xl font-semibold tracking-tight text-gray-100">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-gray-400">
        {description}
      </p>
    </div>
  );
}
