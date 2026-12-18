// Keeps the feed in memory while you move around the app.
//
// Why: going Home -> Profile -> Home would re-read 20 posts from the database
// every time, and the free tier has a daily read limit. Here the feed is loaded
// once, kept, and only re-read when you press Refresh.

"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";

import { fetchFeedPage, type FeedCursor } from "@/lib/postRepo";
import type { Post } from "@/lib/types";

type Status = "idle" | "loading" | "ready" | "error";

interface FeedContextValue {
  posts: Post[];
  status: Status;
  hasMore: boolean;
  loadingMore: boolean;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  /** Show a new post at the top right away, without re-reading anything. */
  addPost: (post: Post) => void;
  removePost: (id: string) => void;
}

const FeedContext = createContext<FeedContextValue | null>(null);

export function FeedProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const cursorRef = useRef<FeedCursor>(null); // where the last page ended

  const refresh = useCallback(async () => {
    setStatus("loading");
    try {
      const page = await fetchFeedPage(null);
      cursorRef.current = page.cursor;
      setPosts(page.posts);
      setHasMore(page.hasMore);
      setStatus("ready");
    } catch (e) {
      console.error("Couldn't load the feed:", e);
      setStatus("error");
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!cursorRef.current) return;
    setLoadingMore(true);
    try {
      const page = await fetchFeedPage(cursorRef.current);
      cursorRef.current = page.cursor;
      // Skip anything already on screen (for example a post we just added ourselves).
      setPosts((prev) => [...prev, ...page.posts.filter((p) => !prev.some((x) => x.id === p.id))]);
      setHasMore(page.hasMore);
    } catch (e) {
      console.error("Couldn't load more posts:", e);
    } finally {
      setLoadingMore(false);
    }
  }, []);

  const addPost = useCallback((post: Post) => setPosts((prev) => [post, ...prev]), []);
  const removePost = useCallback((id: string) => setPosts((prev) => prev.filter((p) => p.id !== id)), []);

  const value = useMemo(
    () => ({ posts, status, hasMore, loadingMore, refresh, loadMore, addPost, removePost }),
    [posts, status, hasMore, loadingMore, refresh, loadMore, addPost, removePost],
  );
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function useFeed(): FeedContextValue {
  const ctx = useContext(FeedContext);
  if (!ctx) throw new Error("useFeed must be used inside <FeedProvider>");
  return ctx;
}
