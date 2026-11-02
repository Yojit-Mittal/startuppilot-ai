"use client";

import Link from "next/link";
import { Button, type ButtonProps } from "@/components/ui/button";

export function LogoutButton({ children, leftIcon, ...props }: Omit<ButtonProps, "onClick" | "loading">) {
  return (
    <Button {...props} asChild>
      <Link href="/auth/logout" prefetch={false}>
        {leftIcon && <span className="mr-2">{leftIcon}</span>}
        {children ?? "Log out"}
      </Link>
    </Button>
  );
}
