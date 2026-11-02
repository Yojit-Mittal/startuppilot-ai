"use client";

import Link from "next/link";
import { ChevronsUpDown, LogOut, Settings, UserRound } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LogoutButton } from "@/components/auth/logout-button";
import type { DashboardUser } from "./types";

export function UserDropdown({ user }: { user: DashboardUser }) {
  const initials = user.fullName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() || user.email.slice(0, 2).toUpperCase();
  return <DropdownMenu><DropdownMenuTrigger asChild><button type="button" className="flex items-center gap-2 rounded-lg p-1.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Open user menu"><Avatar size="sm" status="online"><AvatarImage src={user.avatarUrl ?? undefined} alt="" /><AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">{initials}</AvatarFallback></Avatar><span className="hidden max-w-28 truncate text-sm font-medium sm:block">{user.fullName || "Your account"}</span><ChevronsUpDown className="hidden h-3.5 w-3.5 text-muted-foreground sm:block" /></button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-56"><DropdownMenuLabel className="font-normal"><p className="truncate text-sm font-medium">{user.fullName || "Your account"}</p><p className="truncate text-xs text-muted-foreground">{user.email}</p></DropdownMenuLabel><DropdownMenuSeparator /><DropdownMenuItem asChild><Link href="/dashboard/profile"><UserRound className="mr-2 h-4 w-4" />View profile</Link></DropdownMenuItem><DropdownMenuItem asChild><Link href="/dashboard/settings"><Settings className="mr-2 h-4 w-4" />Settings</Link></DropdownMenuItem><DropdownMenuItem asChild><Link href="/dashboard/account"><UserRound className="mr-2 h-4 w-4" />Account</Link></DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem asChild><LogoutButton variant="ghost" className="h-8 w-full justify-start px-2 font-normal text-destructive hover:bg-destructive/10" leftIcon={<LogOut className="mr-2 h-4 w-4" />}>Log out</LogoutButton></DropdownMenuItem></DropdownMenuContent></DropdownMenu>;
}
