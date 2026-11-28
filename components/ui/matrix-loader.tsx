import * as React from "react";
import { cn } from "@/lib/utils";

export interface MatrixLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  size?: "sm" | "md" | "lg";
  variant?: "white" | "violet" | "dark";
}

const sizeMap = {
  sm: "w-5 h-4",
  md: "w-8 h-7",
  lg: "w-11 h-10",
};

const variantMap = {
  white: "matrix-loader",
  violet: "matrix-loader-violet",
  dark: "matrix-loader-dark",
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
        variantMap[variant],
        sizeMap[size],
        className
      )}
      {...props}
    />
  );
}
