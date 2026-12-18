// Everything inside the (app) folder needs a signed-in user WITH a profile.
// This layout is the bouncer:
//   signed out            -> the landing page (/)
//   no profile yet        -> /complete-profile
//   signed in + profile   -> show the app

"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/components/AuthProvider";
import { FeedProvider } from "@/components/FeedProvider";
import { ProfileError } from "@/components/ProfileError";
import { SplashScreen } from "@/components/SplashScreen";

export default function AppLayout({ children }: { children: ReactNode }) {
  const { user, profile } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user === null) router.replace("/");
    else if (user && profile.status === "missing") router.replace("/complete-profile");
  }, [user, profile.status, router]);

  if (profile.status === "error") return <ProfileError />;
  if (!user || profile.status !== "ready") return <SplashScreen />;
  return (
    <FeedProvider>
      <AppShell profile={profile.profile}>{children}</AppShell>
    </FeedProvider>
  );
}
