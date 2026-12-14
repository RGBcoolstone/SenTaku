// Shown when we can't read the user's profile (for example the rules block it).

"use client";

import { signOut } from "@/lib/authRepo";

import { Button } from "./ui";

export function ProfileError() {
  return (
    <div className="grid min-h-dvh place-items-center px-6 text-center">
      <div className="flex max-w-sm flex-col items-center gap-4">
        <p>We couldn&apos;t load your profile.</p>
        <Button variant="outline" onClick={() => void signOut()}>
          Log out
        </Button>
      </div>
    </div>
  );
}
