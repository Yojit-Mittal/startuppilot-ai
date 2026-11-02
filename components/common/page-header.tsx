import * as React from "react"
import { cn } from "@/lib/utils"
import { Container } from "./container"

export interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  description?: string
  breadcrumbs?: React.ReactNode
  action?: React.ReactNode
}

export function PageHeader({
  title,
  description,
  breadcrumbs,
  action,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      className={cn("bg-background py-8 border-b", className)}
      {...props}
    >
      <Container>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            {breadcrumbs && <div className="mb-4">{breadcrumbs}</div>}
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {title}
            </h1>
            {description && (
              <p className="text-lg text-muted-foreground">{description}</p>
            )}
          </div>
          {action && <div>{action}</div>}
        </div>
      </Container>
    </div>
  )
}
