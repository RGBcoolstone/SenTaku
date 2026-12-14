// All talking to Firebase Authentication happens in this file.
//
// The screens never import firebase/auth directly. They call these functions.
// That keeps Firebase details in one place and the screens simple.
// (Java comparison: a small service class.)

import { FirebaseError } from "firebase/app";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";

import { auth } from "./firebase";

/** An error whose message is safe to show to the user. */
export class AuthFailure extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthFailure";
  }
}

/** Turns Firebase error codes into human sentences. */
function friendly(e: unknown): string {
  const code = e instanceof FirebaseError ? e.code : "";
  switch (code) {
    case "auth/email-already-in-use":
      return "That email already has an account. Try logging in.";
    case "auth/invalid-email":
      return "That email doesn't look right.";
    case "auth/weak-password":
      return "Pick a stronger password (at least 8 characters).";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      // Same message for all three, so we don't reveal which part was wrong.
      return "Wrong email or password.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/too-many-requests":
      return "Too many tries. Wait a bit and try again.";
    case "auth/network-request-failed":
      return "No connection. Check your data and try again.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google window. Allow pop-ups for this site and try again.";
    case "auth/unauthorized-domain":
      return "This website address isn't approved for sign-in yet.";
    case "auth/operation-not-allowed":
      return "This sign-in method isn't turned on yet.";
    default:
      console.error("Unhandled auth error:", e);
      return "Something went wrong. Please try again.";
  }
}

// --- Email and password ------------------------------------------------------

export async function signUpWithEmail(email: string, password: string): Promise<User> {
  try {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  } catch (e) {
    throw new AuthFailure(friendly(e));
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  try {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    return cred.user;
  } catch (e) {
    throw new AuthFailure(friendly(e));
  }
}

/**
 * Sends the reset email. We deliberately do NOT tell the caller whether the
 * email has an account (that would let strangers check who is on SenTaku).
 */
export async function sendPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (e) {
    if (e instanceof FirebaseError && e.code === "auth/user-not-found") return; // pretend it worked
    throw new AuthFailure(friendly(e));
  }
}

// --- Google --------------------------------------------------------------------

/**
 * Opens the Google popup. Returns the user, or null if they closed the window.
 * Browsers only allow popups that start straight from a click, so call this
 * directly from a button handler.
 */
export async function signInWithGoogle(): Promise<User | null> {
  try {
    const result = await signInWithPopup(auth, new GoogleAuthProvider());
    return result.user;
  } catch (e) {
    const code = e instanceof FirebaseError ? e.code : "";
    if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return null;
    throw new AuthFailure(friendly(e));
  }
}

// --- Sign out --------------------------------------------------------------------

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}
