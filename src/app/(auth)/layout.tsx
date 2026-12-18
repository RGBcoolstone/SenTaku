// Everything inside the (auth) folder is for people who are NOT signed in
// (log in, sign up, forgot password). If you're already signed in, you get
// sent on to the app.

"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { useAuth } from "@/components/AuthProvider";
import { AuthShell } from "@/components/AuthShell";
import { ProfileError } from "@/components/ProfileError";
import { SplashScreen } from "@/components/SplashScreen";

export default function AuthLayout({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user) return;
    if (profile.status === "ready") router.replace("/home");
    else if (profile.status === "missing") router.replace("/complete-profile");
  }, [user, profile.status, router]);

  if (user && profile.status === "error") return <ProfileError />;
  // undefined = still checking. A user = signed in, about to be redirected.
  if (user === undefined || user) return <SplashScreen />;
  return <AuthShell>{children}</AuthShell>;
}
