// All talking to Firestore about POSTS happens here.
//
// Cost rules we follow (the free tier has daily read limits):
//   * We read with getDocs (one-time reads), NOT live listeners, so a busy feed
//     doesn't re-read itself every time someone posts.
//   * One page = PAGE_SIZE reads. "Load more" fetches the next page only.
//   * New posts are added to the screen locally, with no re-read.
//   * The author's name is copied onto each post when it's written, so showing
//     a post never needs a second read for the author.

import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

import { db } from "./firebase";
import type { Post, UserProfile } from "./types";

export const PAGE_SIZE = 20;

/** Remembers where the last page ended, so "load more" can carry on from there. */
export type FeedCursor = QueryDocumentSnapshot<DocumentData> | null;

export interface FeedPage {
  posts: Post[];
  cursor: FeedCursor;
  hasMore: boolean;
}

function toPost(snap: QueryDocumentSnapshot<DocumentData>): Post {
  const d = snap.data();
  return {
    id: snap.id,
    authorUid: String(d.authorUid ?? ""),
    authorUsername: String(d.authorUsername ?? ""),
    authorDisplayName: String(d.authorDisplayName ?? ""),
    text: String(d.text ?? ""),
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : new Date(),
  };
}

/** Writes a post and returns it, ready to show straight away. */
export async function createPost(author: UserProfile, text: string): Promise<Post> {
  const clean = text.trim();
  const ref = await addDoc(collection(db, "posts"), {
    authorUid: author.uid,
    authorUsername: author.username,
    authorDisplayName: author.displayName,
    text: clean,
    createdAt: serverTimestamp(),
  });
  return {
    id: ref.id,
    authorUid: author.uid,
    authorUsername: author.username,
    authorDisplayName: author.displayName,
    text: clean,
    createdAt: new Date(),
  };
}

/** The newest posts from everyone. Pass the cursor from the previous page to get the next one. */
export async function fetchFeedPage(after: FeedCursor): Promise<FeedPage> {
  const q = query(
    collection(db, "posts"),
    orderBy("createdAt", "desc"),
    ...(after ? [startAfter(after)] : []),
    limit(PAGE_SIZE),
  );
  const snap = await getDocs(q);
  return {
    posts: snap.docs.map(toPost),
    cursor: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : after,
    hasMore: snap.docs.length === PAGE_SIZE,
  };
}

/**
 * One person's newest posts. NOTE: Firestore needs a one-time "composite index"
 * for this query (authorUid + createdAt). The first time it runs, the browser
 * console shows an error with a link: open it and click "Create index".
 */
export async function fetchUserPosts(uid: string): Promise<Post[]> {
  const q = query(
    collection(db, "posts"),
    where("authorUid", "==", uid),
    orderBy("createdAt", "desc"),
    limit(PAGE_SIZE),
  );
  const snap = await getDocs(q);
  return snap.docs.map(toPost);
}

export async function deletePost(id: string): Promise<void> {
  await deleteDoc(doc(db, "posts", id));
}
