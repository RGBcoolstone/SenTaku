// Your profile: name, bio, your growing Tree, and your own posts.

"use client";

import { FirebaseError } from "firebase/app";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/components/AuthProvider";
import { EditProfileForm } from "@/components/EditProfileForm";
import { useFeed } from "@/components/FeedProvider";
import { PostCard } from "@/components/PostCard";
import { TreeProgress } from "@/components/TreeProgress";
import { Avatar, Button, ErrorBanner, Loading } from "@/components/ui";
import { fetchUserPosts } from "@/lib/postRepo";
import type { Post } from "@/lib/types";

type PostsError = "index" | "other" | null;

export default function ProfilePage() {
  const { profile } = useAuth();
  const { removePost } = useFeed();
  const [editing, setEditing] = useState(false);
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [postsError, setPostsError] = useState<PostsError>(null);
  const uid = profile.status === "ready" ? profile.profile.uid : null;

  useEffect(() => {
    if (!uid) return;
    let cancelled = false;
    fetchUserPosts(uid)
      .then((list) => {
        if (!cancelled) setPosts(list);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        console.error("Couldn't load your posts:", e);
        setPostsError(e instanceof FirebaseError && e.code === "failed-precondition" ? "index" : "other");
      });
    return () => {
      cancelled = true;
    };
  }, [uid]);

  if (profile.status !== "ready") return null;
  const me = profile.profile;

  function handleDeleted(id: string) {
    setPosts((prev) => (prev ? prev.filter((p) => p.id !== id) : prev));
    removePost(id); // also remove it from the Home feed in memory
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <section className="flex items-start gap-4">
        <Avatar name={me.displayName} seed={me.username} size={80} />
        <div className="min-w-0 flex-1">
          <h1 className="st-h1 break-words">{me.displayName}</h1>
          <p className="text-muted">@{me.username}</p>
          {me.bio ? <p className="mt-2 whitespace-pre-wrap break-words">{me.bio}</p> : <p className="mt-2 text-muted">No bio yet.</p>}
        </div>
        <Button variant="outline" className="min-h-10 px-5" onClick={() => setEditing((e) => !e)}>
          {editing ? "Close" : "Edit profile"}
        </Button>
      </section>

      {editing ? <EditProfileForm profile={me} onDone={() => setEditing(false)} /> : null}

      <TreeProgress points={me.otakuPoints} />

      <section className="flex flex-col gap-4">
        <h2 className="st-h2">Your posts</h2>
        {posts === null && postsError === null ? <Loading label="Loading your posts..." /> : null}

        {postsError === "index" ? (
          <div className="flex flex-col gap-2 rounded-st-lg border border-sunset bg-sunset/10 p-4 text-sm">
            <p className="font-bold">One-time setup needed</p>
            <p>
              Firestore needs an &quot;index&quot; to list your posts. Press <b>F12</b>, open the <b>Console</b> tab, click the long
              link in the red message, then press <b>Create index</b>. It takes a couple of minutes. Then refresh this page.
            </p>
          </div>
        ) : null}
        {postsError === "other" ? <ErrorBanner message="We couldn't load your posts. Check your connection and refresh." /> : null}

        {posts !== null && posts.length === 0 ? (
          <div className="rounded-st-lg border border-line bg-ink2 p-8 text-center text-muted">
            You haven&apos;t posted yet.{" "}
            <Link href="/home#compose" className="font-bold text-emerald hover:underline">
              Write your first post
            </Link>
          </div>
        ) : null}

        {posts?.map((post) => <PostCard key={post.id} post={post} mine onDeleted={handleDeleted} />)}
      </section>
    </div>
  );
}
