import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-96" />
      </div>
      <Skeleton className="h-80 w-full max-w-2xl" />
      <Skeleton className="h-96 w-full max-w-2xl" />
    </div>
  );
}
