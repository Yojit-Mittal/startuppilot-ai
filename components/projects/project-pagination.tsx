import Link from "next/link";
import { Button } from "@/components/ui/button";

type ProjectPaginationProps = {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  searchParams: Record<string, string | string[] | undefined>;
};

export function ProjectPagination({ page, totalPages, total, pageSize, searchParams }: ProjectPaginationProps) {
  const previousPage = Math.max(1, page - 1);
  const nextPage = Math.min(totalPages, page + 1);
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col gap-3 border-t border-border/60 pt-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <span>
        Showing {start}-{end} of {total} projects
      </span>
      <div className="flex items-center gap-2">
        <Button asChild variant="outline" size="sm" disabled={page <= 1}>
          <Link href={buildPageHref(searchParams, previousPage)} aria-disabled={page <= 1}>
            Previous
          </Link>
        </Button>
        <span className="rounded-md border border-border/70 px-3 py-1 text-xs">
          Page {page} of {totalPages}
        </span>
        <Button asChild variant="outline" size="sm" disabled={page >= totalPages}>
          <Link href={buildPageHref(searchParams, nextPage)} aria-disabled={page >= totalPages}>
            Next
          </Link>
        </Button>
      </div>
    </div>
  );
}

function buildPageHref(searchParams: Record<string, string | string[] | undefined>, page: number) {
  const params = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((entry) => params.append(key, entry));
    } else if (value) {
      params.set(key, value);
    }
  });
  if (page <= 1) params.delete("page");
  else params.set("page", String(page));

  const query = params.toString();
  return query ? `/dashboard/projects?${query}` : "/dashboard/projects";
}
