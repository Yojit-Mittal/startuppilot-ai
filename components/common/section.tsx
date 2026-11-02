import { cn } from "@/lib/utils"

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  background?: "default" | "muted" | "primary"
}

export function Section({
  className,
  background = "default",
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        "py-12 md:py-16 lg:py-24",
        {
          "bg-background": background === "default",
          "bg-muted": background === "muted",
          "bg-primary/5": background === "primary",
        },
        className
      )}
      {...props}
    />
  )
}
