// Keeps track of WHO is signed in and whether they have a SenTaku profile,
// and shares that with every screen through React "context".
//
// Think of it as a global read-only value that any component can ask for with
// useAuth(). It listens to Firebase, so when you log in or out the whole app
// updates by itself.

"use client";

import { onAuthStateChanged, type User } from "firebase/auth";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { auth } from "@/lib/firebase";
import type { ProfileState } from "@/lib/types";
import { watchProfile } from "@/lib/userRepo";

interface AuthContextValue {
  /** undefined = still checking, null = signed out, otherwise the Firebase user. */
  user: User | null | undefined;
  profile: ProfileState;
  /**
   * Signup sets this to true while it creates the profile, so the redirect
   * logic doesn't send people to "pick a username" a split second too early.
   */
  setCreating: (creating: boolean) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [watched, setWatched] = useState<{ uid: string; state: ProfileState } | null>(null);
  const [creating, setCreating] = useState(false);
  const uid = user?.uid;

  // 1. Listen for login/logout.
  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u)), []);

  // 2. When someone is signed in, listen to their profile document.
  useEffect(() => {
    if (!uid) return;
    return watchProfile(uid, (state) => setWatched({ uid, state }));
  }, [uid]);

  const value = useMemo<AuthContextValue>(() => {
    // Ignore a stored profile state that belongs to a previous user.
    let profile: ProfileState = uid && watched?.uid === uid ? watched.state : { status: "loading" };
    if (creating && profile.status === "missing") profile = { status: "loading" };
    return { user, profile, setCreating };
  }, [user, uid, watched, creating]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
