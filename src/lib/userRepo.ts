// All talking to the Firestore database about USERS happens here.
//
// Three collections are involved (see docs/data-model.md):
//   users/{uid}          public profile (username, display name, points...)
//   usersPrivate/{uid}   private data (email, date of birth). Owner-only.
//   usernames/{name}     one document per taken username. Guarantees uniqueness.

import {
  Timestamp,
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  updateDoc,
  type DocumentSnapshot,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "./firebase";
import type { ProfileState, UserProfile } from "./types";

/** Thrown when someone else claimed the username first. */
export class UsernameTakenError extends Error {
  constructor() {
    super("That username is taken.");
    this.name = "UsernameTakenError";
  }
}

/**
 * A quick check so the form can say "taken" before we create an account.
 * (The real guarantee is the transaction in createProfile, plus the rules.)
 */
export async function isUsernameAvailable(username: string): Promise<boolean> {
  const snap = await getDoc(doc(db, "usernames", username));
  return !snap.exists();
}

export interface NewProfile {
  uid: string;
  username: string;
  displayName: string;
  dateOfBirth: Date;
  email: string | null;
}

/**
 * Claims the username AND creates the profile in ONE transaction: either
 * everything is saved, or nothing is. Two people racing for the same name
 * can't both win. The security rules enforce this on the server too.
 */
export async function createProfile(p: NewProfile): Promise<void> {
  await runTransaction(db, async (tx) => {
    const nameRef = doc(db, "usernames", p.username);
    const nameSnap = await tx.get(nameRef);
    if (nameSnap.exists()) throw new UsernameTakenError();

    tx.set(nameRef, { uid: p.uid, createdAt: serverTimestamp() });
    tx.set(doc(db, "users", p.uid), {
      username: p.username,
      displayName: p.displayName,
      bio: "",
      photoUrl: null,
      otakuPoints: 0, // only the server may change this later
      rank: "kouhai",
      createdAt: serverTimestamp(),
    });
    tx.set(doc(db, "usersPrivate", p.uid), {
      email: p.email,
      dateOfBirth: Timestamp.fromDate(p.dateOfBirth),
      createdAt: serverTimestamp(),
    });
  });
}

function toProfile(snap: DocumentSnapshot): UserProfile {
  const d = snap.data() ?? {};
  return {
    uid: snap.id,
    username: String(d.username ?? ""),
    displayName: String(d.displayName ?? ""),
    bio: String(d.bio ?? ""),
    photoUrl: typeof d.photoUrl === "string" ? d.photoUrl : null,
    otakuPoints: Number(d.otakuPoints ?? 0),
    rank: String(d.rank ?? "kouhai"),
  };
}

/**
 * Live view of a profile. Calls onState again whenever it changes.
 * Returns a function that stops listening (call it when you're done).
 */
export function watchProfile(uid: string, onState: (state: ProfileState) => void): Unsubscribe {
  return onSnapshot(
    doc(db, "users", uid),
    { includeMetadataChanges: true },
    (snap) => {
      if (snap.exists()) onState({ status: "ready", profile: toProfile(snap) });
      // Not found in a local cache doesn't mean it's missing on the server.
      else if (snap.metadata.fromCache) onState({ status: "loading" });
      else onState({ status: "missing" });
    },
    () => onState({ status: "error" }),
  );
}

/**
 * Saves the parts of the profile a person may edit. The security rules allow
 * ONLY these fields to change (not points, rank or username).
 * Note: posts already written keep the old name. They're a snapshot.
 */
export async function updateProfile(uid: string, data: { displayName: string; bio: string }): Promise<void> {
  await updateDoc(doc(db, "users", uid), { displayName: data.displayName.trim(), bio: data.bio.trim() });
}
