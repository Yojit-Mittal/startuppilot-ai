import { LoadingCard, PageContainer } from "@/components/dashboard";

export default function ProjectsLoading() {
  return (
    <PageContainer>
      <div className="mb-7 space-y-3">
        <div className="h-4 w-28 rounded-md bg-muted" />
        <div className="h-9 w-52 rounded-md bg-muted" />
        <div className="h-4 w-full max-w-lg rounded-md bg-muted" />
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <LoadingCard key={index} />
        ))}
      </div>
    </PageContainer>
  );
}
