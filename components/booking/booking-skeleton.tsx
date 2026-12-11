import { Container } from "@/components/layout/section";
import { Skeleton } from "@/components/ui/skeleton";

export function BookingSkeleton() {
  return (
    <Container className="py-10" aria-busy="true" aria-label="Loading booking">
      <Skeleton className="h-7 w-2/3" />
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Skeleton className="h-10 w-1/2" />
          <Skeleton className="h-32 w-full" />
        </div>
        <Skeleton className="hidden h-64 w-full lg:block" />
      </div>
    </Container>
  );
}
