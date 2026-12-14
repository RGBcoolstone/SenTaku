// The splash: the logo, the name and a loading line. Nothing else.
// Shown while the app finds out whether you're signed in.

import Image from "next/image";

export function SplashScreen() {
  return (
    <div className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_50%_40%,#0f4a39_0%,#08201a_38%,#050807_74%)]">
      <div className="flex flex-col items-center gap-8">
        <Image src="/images/lockup-splash-640.png" alt="SenTaku" width={320} height={267} priority />
        <div className="relative h-[3px] w-[120px] overflow-hidden rounded-full bg-ink3" role="progressbar" aria-label="Loading">
          <div className="st-loader absolute inset-y-0 w-2/5 rounded-full bg-[linear-gradient(90deg,#f6e2a8,#d1ab62,#a98240)]" />
        </div>
      </div>
    </div>
  );
}
