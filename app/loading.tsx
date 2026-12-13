import {
  FeedSkeleton,
  WhoToFollowSkeleton,
} from "@/components/HomeSkeletons";

export default function Loading() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-10">
      <div className="lg:col-span-6">
        <FeedSkeleton />
      </div>
      <div className="hidden lg:col-span-4 lg:block">
        <WhoToFollowSkeleton />
      </div>
    </div>
  );
}
