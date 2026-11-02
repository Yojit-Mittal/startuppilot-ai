"use client";

import { useState } from "react";
import { Filter, Grid2X2, List, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "./dashboard-primitives";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ProjectToolbar() {
  const [view, setView] = useState<"grid" | "list">("grid");
  return <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><SearchBar placeholder="Search projects" className="lg:max-w-sm" /><div className="flex flex-wrap items-center gap-2"><Button variant="outline" size="sm" disabled className="gap-2"><Filter className="h-3.5 w-3.5" />Filter</Button><Select defaultValue="recent"><SelectTrigger className="h-9 w-[130px] bg-background text-xs"><SlidersHorizontal className="mr-2 h-3.5 w-3.5 text-muted-foreground" /><SelectValue /></SelectTrigger><SelectContent><SelectItem value="recent">Most recent</SelectItem><SelectItem value="name">Name</SelectItem><SelectItem value="status">Status</SelectItem></SelectContent></Select><div className="flex rounded-md border border-input bg-background p-0.5"><Button type="button" variant={view === "grid" ? "secondary" : "ghost"} size="icon" className="h-7 w-7" onClick={() => setView("grid")} aria-label="Grid view"><Grid2X2 className="h-3.5 w-3.5" /></Button><Button type="button" variant={view === "list" ? "secondary" : "ghost"} size="icon" className="h-7 w-7" onClick={() => setView("list")} aria-label="List view"><List className="h-3.5 w-3.5" /></Button></div></div></div>;
}
