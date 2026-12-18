// The landing page is plain server-rendered content (fast, and search engines
// can read it). This tiny invisible piece only checks "are you already signed
// in?" and, if so, sends you on to the app.

"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useAuth } from "@/components/AuthProvider";

export function RedirectIfSignedIn() {
  const { user, profile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    if (profile.status === "ready") router.replace("/home");
    else if (profile.status === "missing") router.replace("/complete-profile");
  }, [user, profile.status, router]);

  return null;
}
