// The front door ("/"): the landing page. Already signed in? You're sent
// straight on to the app by <RedirectIfSignedIn />.

import type { Metadata } from "next";

import { Landing } from "@/components/landing/Landing";
import { RedirectIfSignedIn } from "@/components/landing/RedirectIfSignedIn";

export const metadata: Metadata = {
  title: "SenTaku: the anime community for Naija fans",
  description: "Join communities, share what you love and watch your tree grow.",
};

export default function LandingPage() {
  return (
    <>
      <RedirectIfSignedIn />
      <Landing />
    </>
  );
}
