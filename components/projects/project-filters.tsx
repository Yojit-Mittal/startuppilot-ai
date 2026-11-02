"use client";

import { Filter, Grid2X2, List, Search, SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { INDUSTRIES, INDUSTRY_LABELS, PROJECT_PAGE_SIZES, PROJECT_STATUSES, STARTUP_STAGES } from "@/lib/projects/constants";
import type { ProjectListQueryValues } from "@/lib/projects/validation";
import { cn } from "@/lib/utils";

type ProjectFiltersProps = {
  query: ProjectListQueryValues;
};

const visibilityOptions = [
  { value: "active", label: "Active" },
  { value: "archived", label: "Archived" },
  { value: "deleted", label: "Deleted" },
  { value: "all", label: "All" },
];

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "alphabetical", label: "Alphabetical" },
  { value: "updated", label: "Recently updated" },
];

export function ProjectFilters({ query }: ProjectFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  function setParam(key: string, value?: string | boolean | number) {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "active" || value === "newest" || value === "grid") {
      params.delete(key);
    } else {
      params.set(key, String(value));
    }
    params.delete("page");
    startTransition(() => router.push(`${pathname}?${params.toString()}`));
  }

  function submitSearch(formData: FormData) {
    setParam("search", String(formData.get("search") ?? "").trim());
  }

  return (
    <div className={cn("space-y-4", isPending && "opacity-70")}>
      <form action={submitSearch} className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input name="search" defaultValue={query.search ?? ""} placeholder="Search by name, industry, or country" className="h-9 bg-background pl-9" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" variant="outline" size="sm" className="gap-2">
            <Filter className="h-3.5 w-3.5" />
            Search
          </Button>
          <Button type="button" variant={query.favorite ? "secondary" : "outline"} size="sm" onClick={() => setParam("favorite", query.favorite ? undefined : true)}>
            Favorites
          </Button>
          <div className="flex rounded-md border border-input bg-background p-0.5">
            <Button type="button" variant={(query.view ?? "grid") === "grid" ? "secondary" : "ghost"} size="icon" className="h-7 w-7" onClick={() => setParam("view", "grid")} aria-label="Grid view">
              <Grid2X2 className="h-3.5 w-3.5" />
            </Button>
            <Button type="button" variant={query.view === "list" ? "secondary" : "ghost"} size="icon" className="h-7 w-7" onClick={() => setParam("view", "list")} aria-label="List view">
              <List className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </form>

      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-6">
        <FilterSelect label="Industry" value={query.industry ?? "all"} onValueChange={(value) => setParam("industry", value === "all" ? undefined : value)}>
          <SelectItem value="all">All industries</SelectItem>
          {INDUSTRIES.map((industry) => (
            <SelectItem key={industry} value={industry}>
              {INDUSTRY_LABELS[industry]}
            </SelectItem>
          ))}
        </FilterSelect>
        <FilterSelect label="Stage" value={query.startupStage ?? "all"} onValueChange={(value) => setParam("startupStage", value === "all" ? undefined : value)}>
          <SelectItem value="all">All stages</SelectItem>
          {STARTUP_STAGES.map((stage) => (
            <SelectItem key={stage} value={stage}>
              {stage}
            </SelectItem>
          ))}
        </FilterSelect>
        <FilterSelect label="Status" value={query.status ?? "all"} onValueChange={(value) => setParam("status", value === "all" ? undefined : value)}>
          <SelectItem value="all">All statuses</SelectItem>
          {PROJECT_STATUSES.map((status) => (
            <SelectItem key={status} value={status}>
              {status}
            </SelectItem>
          ))}
        </FilterSelect>
        <FilterSelect label="Visibility" value={query.visibility ?? "active"} onValueChange={(value) => setParam("visibility", value)}>
          {visibilityOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </FilterSelect>
        <FilterSelect label="Sort" value={query.sort ?? "newest"} onValueChange={(value) => setParam("sort", value)}>
          {sortOptions.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </FilterSelect>
        <FilterSelect label="Page size" value={String(query.pageSize ?? 12)} onValueChange={(value) => setParam("pageSize", value)}>
          {PROJECT_PAGE_SIZES.map((size) => (
            <SelectItem key={size} value={String(size)}>
              {size} per page
            </SelectItem>
          ))}
        </FilterSelect>
      </div>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <SlidersHorizontal className="h-3.5 w-3.5" />
        <span>Filters run on the server and only return projects owned by the signed-in user.</span>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onValueChange, children }: { label: string; value: string; onValueChange: (value: string) => void; children: React.ReactNode }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="h-9 bg-background text-xs" aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </Select>
  );
}
