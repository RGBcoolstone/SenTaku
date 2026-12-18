// The shapes of the data we pass around.
// (TypeScript interfaces are like Java interfaces/records: they only describe
// fields, they don't create objects.)

/** The PUBLIC profile (the `users/{uid}` document). Private data lives elsewhere. */
export interface UserProfile {
  uid: string;
  username: string;
  displayName: string;
  bio: string;
  photoUrl: string | null;
  otakuPoints: number;
  rank: string;
}

/**
 * The situations a signed-in user can be in.
 * This is a "discriminated union": check `status` and TypeScript knows which
 * other fields exist (like a sealed class in Java).
 */
export type ProfileState =
  | { status: "loading" } // waiting for the server, don't flash the wrong screen
  | { status: "missing" } // signed in, but no profile yet -> pick a username
  | { status: "ready"; profile: UserProfile }
  | { status: "error" };

/** One post in the feed. */
export interface Post {
  id: string;
  authorUid: string;
  /** Copied onto the post when it's written, so the feed needs no extra reads. */
  authorUsername: string;
  authorDisplayName: string;
  text: string;
  createdAt: Date;
}
