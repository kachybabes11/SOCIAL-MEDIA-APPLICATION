import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

function PostSkeleton() {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <div className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
        <Skeleton className="h-20 w-full" />
      </CardContent>
    </Card>
  );
}

export default function Loading() {
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6">
      <div className="mx-auto w-full max-w-lg">
        <Card>
          <CardContent className="flex flex-col items-center pt-6">
            <Skeleton className="h-24 w-24 rounded-full" />
            <Skeleton className="mt-4 h-7 w-40" />
            <Skeleton className="mt-2 h-4 w-28" />
            <Skeleton className="mt-4 h-4 w-3/4" />
            <div className="mt-6 flex w-full justify-between">
              {[0, 1, 2].map((item) => (
                <div key={item} className="space-y-2">
                  <Skeleton className="h-5 w-8" />
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
            <Skeleton className="mt-6 h-10 w-full" />
          </CardContent>
        </Card>
      </div>
      <div className="flex gap-4 border-b pb-3">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="space-y-6">
        <PostSkeleton />
        <PostSkeleton />
      </div>
    </div>
  );
}
