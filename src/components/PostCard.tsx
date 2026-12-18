// One post in the feed or on a profile.

"use client";

import { useState } from "react";

import { deletePost } from "@/lib/postRepo";
import { timeAgo } from "@/lib/time";
import type { Post } from "@/lib/types";

import { Avatar } from "./ui";

export function PostCard({ post, mine, onDeleted }: { post: Post; mine: boolean; onDeleted: (id: string) => void }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await deletePost(post.id);
      onDeleted(post.id);
    } catch (e) {
      console.error("Couldn't delete the post:", e);
      setError("Couldn't delete that. Try again.");
      setBusy(false);
    }
  }

  const name = post.authorDisplayName || post.authorUsername;

  return (
    <article className="flex gap-3 rounded-st-lg border border-line bg-ink2 p-4">
      <Avatar name={name} seed={post.authorUsername} />
      <div className="min-w-0 flex-1">
        <header className="flex flex-wrap items-baseline gap-x-2">
          <span className="font-bold">{name}</span>
          <span className="text-sm text-muted">
            @{post.authorUsername} · {timeAgo(post.createdAt)}
          </span>
        </header>
        <p className="mt-1 whitespace-pre-wrap break-words">{post.text}</p>
        {mine ? (
          <div className="mt-3 flex items-center gap-3 text-sm">
            {confirming ? (
              <>
                <span className="text-muted">Delete this post?</span>
                <button type="button" disabled={busy} onClick={() => void remove()} className="font-bold text-danger hover:underline">
                  {busy ? "Deleting..." : "Yes, delete"}
                </button>
                <button type="button" disabled={busy} onClick={() => setConfirming(false)} className="text-muted hover:text-fg">
                  Cancel
                </button>
              </>
            ) : (
              <button type="button" onClick={() => setConfirming(true)} className="text-muted hover:text-danger">
                Delete
              </button>
            )}
            {error ? <span className="text-danger">{error}</span> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
