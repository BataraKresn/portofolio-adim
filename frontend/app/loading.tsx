import { LoadingSkeleton } from "@/components/loading-skeleton";

export default function Loading() {
  return (
    <div className="space-y-4">
      <LoadingSkeleton className="h-40" />
      <div className="grid gap-4 md:grid-cols-2">
        <LoadingSkeleton className="h-28" />
        <LoadingSkeleton className="h-28" />
      </div>
      <LoadingSkeleton className="h-28" />
    </div>
  );
}
