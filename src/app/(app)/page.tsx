// Home ("/"). A placeholder that proves login works: greeting, your name,
// your points. The real feed arrives in the next step.

"use client";

import Image from "next/image";

import { useAuth } from "@/components/AuthProvider";
import { PointsBadge } from "@/components/ui";
import { greetingFor } from "@/lib/greeting";

export default function HomePage() {
  const { profile } = useAuth();
  if (profile.status !== "ready") return null; // the layout already guards this

  const { displayName, username, otakuPoints } = profile.profile;
  const greeting = greetingFor(new Date()); // the device's clock

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="st-h1">
            {greeting.romaji}, {displayName}
          </h1>
          <p className="text-[13px] text-muted">
            {greeting.japanese} · {greeting.english}
          </p>
        </div>
        <PointsBadge points={otakuPoints} />
      </div>

      <div className="flex flex-col items-center gap-3 rounded-st-lg border border-line bg-ink2 p-8 text-center">
        <Image src="/images/symbol-512.png" alt="" width={96} height={96} />
        <h2 className="st-h2">You&apos;re in</h2>
        <p className="text-emerald">@{username}</p>
        <p className="text-muted">Feed, Trees and your profile arrive in the next steps.</p>
      </div>
    </div>
  );
}
