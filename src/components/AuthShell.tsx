// The frame around login/signup pages.
// Desktop: brand panel on the left, form on the right.
// Phone-sized windows: just the form, with the logo mark on top.

import Image from "next/image";
import type { ReactNode } from "react";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-2">
      <div className="hidden items-center justify-center bg-[radial-gradient(ellipse_at_50%_40%,#0f4a39_0%,#08201a_38%,#050807_74%)] lg:flex">
        <Image src="/images/lockup-splash-640.png" alt="SenTaku" width={440} height={368} priority />
      </div>
      <div className="flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </main>
  );
}
