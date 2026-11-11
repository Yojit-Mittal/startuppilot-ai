import * as React from "react";
import { cn } from "@/lib/utils";

export interface AuthCardProps {
  title: string;
  description: string;
  children: React.ReactNode;
  className?: string;
}

export function AuthCard({ title, description, children, className }: AuthCardProps) {
  return (
    <div
      className={cn(
        "w-full rounded-xl bg-gray-900 border border-gray-800 p-6 sm:p-8 text-gray-100 shadow-2xl shadow-black/60 transition-all",
        className
      )}
    >
      <div className="mb-6 text-center sm:text-left">
        <h1 className="text-2xl font-bold tracking-tight text-gray-100">{title}</h1>
        <p className="mt-1.5 text-sm text-gray-400 leading-relaxed">{description}</p>
      </div>
      <div>{children}</div>
    </div>
  );
}
