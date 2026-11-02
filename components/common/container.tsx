import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"

const containerVariants = cva("mx-auto w-full px-4 sm:px-6 lg:px-8", {
  variants: {
    variant: {
      default: "max-w-7xl",
      narrow: "max-w-4xl",
      wide: "max-w-[1400px]",
      full: "max-w-none",
    },
  },
  defaultVariants: {
    variant: "default",
  },
})

export interface ContainerProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof containerVariants> {}

export function Container({ className, variant, ...props }: ContainerProps) {
  return (
    <div
      className={cn(containerVariants({ variant, className }))}
      {...props}
    />
  )
}
