// Home: greeting, the post box, and the feed.

"use client";

import Image from "next/image";
import { useEffect } from "react";

import { useAuth } from "@/components/AuthProvider";
import { Composer } from "@/components/Composer";
import { useFeed } from "@/components/FeedProvider";
import { PostCard } from "@/components/PostCard";
import { Button, ErrorBanner, Loading, PointsBadge } from "@/components/ui";
import { greetingFor } from "@/lib/greeting";

export default function HomePage() {
  const { profile } = useAuth();
  const { posts, status, hasMore, loadingMore, refresh, loadMore, removePost } = useFeed();

  // Load the feed the first time we get here. After that it's kept in memory.
  useEffect(() => {
    if (status === "idle") void refresh();
  }, [status, refresh]);

  if (profile.status !== "ready") return null; // the layout already guards this
  const me = profile.profile;
  const greeting = greetingFor(new Date()); // the device's clock

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="st-h1">
            {greeting.romaji}, {me.displayName}
          </h1>
          <p className="text-[13px] text-muted">
            {greeting.japanese} · {greeting.english}
          </p>
        </div>
        <PointsBadge points={me.otakuPoints} />
      </div>

      <Composer />

      <section aria-label="Feed" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="st-h2">Latest posts</h2>
          <Button variant="ghost" className="min-h-9 px-4 text-sm" onClick={() => void refresh()} disabled={status === "loading"}>
            Refresh
          </Button>
        </div>

        {status === "loading" || status === "idle" ? <Loading label="Loading posts..." /> : null}

        {status === "error" ? (
          <div className="flex flex-col items-start gap-3">
            <ErrorBanner message="We couldn't load the feed. Check your connection and try again." />
            <Button variant="outline" onClick={() => void refresh()}>
              Try again
            </Button>
          </div>
        ) : null}

        {status === "ready" && posts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-st-lg border border-line bg-ink2 p-10 text-center">
            <Image src="/images/tree-sapling.svg" alt="" width={110} height={140} unoptimized />
            <h3 className="st-h2">Your forest is quiet</h3>
            <p className="text-muted">Be the first to post something.</p>
          </div>
        ) : null}

        {status === "ready" || (status === "loading" && posts.length > 0)
          ? posts.map((post) => (
              <PostCard key={post.id} post={post} mine={post.authorUid === me.uid} onDeleted={removePost} />
            ))
          : null}

        {status === "ready" && hasMore ? (
          <Button variant="outline" loading={loadingMore} onClick={() => void loadMore()}>
            Load more
          </Button>
        ) : null}
      </section>
    </div>
  );
}
