import * as React from "react";
import { cn } from "@/lib/utils";

export interface MatrixLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg";
  variant?: "white" | "violet";
}

const sizeMap = {
  sm: "w-5 h-4",
  md: "w-8 h-7",
  lg: "w-11 h-10",
};

export function MatrixLoader({
  size = "md",
  variant = "white",
  className,
  ...props
}: MatrixLoaderProps) {
  return (
    <div
      role="status"
      aria-label="Loading..."
      className={cn(
        variant === "violet" ? "matrix-loader-violet" : "matrix-loader",
        sizeMap[size],
        className
      )}
      {...props}
    />
  );
}
