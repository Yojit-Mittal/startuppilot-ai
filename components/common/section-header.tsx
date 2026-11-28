import * as React from "react"
import { cn } from "@/lib/utils"

export interface SectionHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  eyebrow?: string
  align?: "left" | "center"
  tone?: "default" | "dark"
}

export function SectionHeader({
  title,
  description,
  eyebrow,
  align = "center",
  tone = "default",
  className,
  ...props
}: SectionHeaderProps) {
  const isDark = tone === "dark"

  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        align === "center" ? "items-center text-center" : "items-start text-left",
        className
      )}
      {...props}
    >
      {eyebrow && (
        <span
          className={cn(
            "text-sm font-medium tracking-wider uppercase",
            isDark ? "text-violet-400" : "text-primary"
          )}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={cn(
          "text-3xl md:text-4xl font-bold tracking-tight",
          isDark ? "text-gray-100" : "text-foreground"
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "max-w-[750px] text-lg mt-2",
            isDark ? "text-gray-400" : "text-muted-foreground"
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
