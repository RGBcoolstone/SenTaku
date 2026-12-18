// The "What's on your mind?" box at the top of Home.

"use client";

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";

import { createPost } from "@/lib/postRepo";
import { MAX_POST_LENGTH, validatePostText } from "@/lib/validators";

import { useAuth } from "./AuthProvider";
import { useFeed } from "./FeedProvider";
import { Avatar, Button, ErrorBanner } from "./ui";

export function Composer() {
  const { profile } = useAuth();
  const { addPost } = useFeed();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  // The "Create post" buttons link to /home#compose. Jump straight into typing.
  useEffect(() => {
    if (window.location.hash === "#compose") box.current?.focus();
  }, []);

  if (profile.status !== "ready") return null;
  const me = profile.profile;
  const count = [...text].length;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const problem = validatePostText(text);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      addPost(await createPost(me, text));
      setText("");
    } catch (err) {
      console.error("Couldn't post:", err);
      setError("We couldn't post that. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  // Ctrl+Enter (or Cmd+Enter) posts.
  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") e.currentTarget.form?.requestSubmit();
  }

  return (
    <form id="compose" onSubmit={onSubmit} noValidate className="flex gap-3 rounded-st-lg border border-line bg-ink2 p-4">
      <Avatar name={me.displayName} seed={me.username} />
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <textarea
          ref={box}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          rows={3}
          placeholder="What's on your mind?"
          aria-label="Write a post"
          className="w-full resize-none bg-transparent text-fg outline-none placeholder:text-muted"
        />
        {error ? <ErrorBanner message={error} /> : null}
        <div className="flex items-center justify-between gap-3">
          <span className={`text-xs ${count > MAX_POST_LENGTH ? "text-danger" : "text-muted"}`}>
            {count} / {MAX_POST_LENGTH}
          </span>
          <Button type="submit" loading={busy} disabled={text.trim() === ""} className="min-h-10 px-6">
            Post
          </Button>
        </div>
      </div>
    </form>
  );
}
