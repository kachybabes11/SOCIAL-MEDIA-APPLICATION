import { Suspense } from "react";
import { getPosts } from "@/actions/post.action";
import { syncUser } from "@/actions/user.action";
import CreatePost from "@/components/CreatePost";
import PostCard from "@/components/PostCard";
import WhoToFollow from "@/components/WhoToFollow";
import { currentUser } from "@clerk/nextjs/server";

async function HomeFeed() {
  const user = await currentUser();
  const posts = await getPosts();
  const dbUser = user ? await syncUser() : null;

  return (
    <>
      {user ? <CreatePost /> : null}

      <div className="space-y-6">
        {posts.map((post) => (
          <PostCard key={post.id} post={post} dbUserId={dbUser?.id ?? null} />
        ))}
      </div>
    </>
  );
}

function FeedSkeleton() {
  return (
    <div className="space-y-6">
      {[0, 1].map((item) => (
        <div key={item} className="h-56 animate-pulse rounded-xl border bg-card" />
      ))}
    </div>
  );
}

function WhoToFollowSkeleton() {
  return <div className="h-56 animate-pulse rounded-xl border bg-card" />;
}

export default function Home() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-10 gap-6">
      <div className="lg:col-span-6">
        <Suspense fallback={<FeedSkeleton />}>
          <HomeFeed />
        </Suspense>
      </div>

      <div className="hidden lg:block lg:col-span-4 sticky top-20">
        <Suspense fallback={<WhoToFollowSkeleton />}>
          <WhoToFollow />
        </Suspense>
      </div>
    </div>
  );
}
