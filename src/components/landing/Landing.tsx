// The landing page: what you see BEFORE you sign up. Like an onboarding page:
// what SenTaku is, how it works, and a clear way in.
//
// No hooks or state in here, so it renders on the server. Change the words
// freely: they're all in the lists at the top of the file.

import Image from "next/image";
import Link from "next/link";

import { Icon, type IconName } from "../Icon";

const primaryLink =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-emerald px-8 font-bold text-ink transition hover:bg-emerald-hi";
const outlineLink =
  "inline-flex min-h-12 items-center justify-center rounded-full border-[1.5px] border-emerald px-8 font-bold text-emerald transition hover:bg-emerald/10";

const STEPS = [
  { title: "Plant your Tree", text: "Sign up with your email or Google and pick your username. It takes a minute." },
  { title: "Join your Trees", text: "Find communities for every kind of fan: shonen, isekai, cosplay and more." },
  { title: "Watch it grow", text: "Post, join in and earn Otaku points. Your tree grows as you rank up." },
];

const STAGES = [
  { img: "/images/tree-sapling.svg", name: "Kouhai" },
  { img: "/images/tree-young.svg", name: "Senpai" },
  { img: "/images/symbol-512.png", name: "Sensei" },
];

// `live` = you can use it today. Keep this honest: flip it when you ship the feature.
const FEATURES: { icon: IconName; title: string; text: string; color: string; live: boolean }[] = [
  { icon: "plus", title: "Posts and feed", text: "Share what you're watching, reading and thinking about with fans who get it.", color: "bg-emerald", live: true },
  { icon: "trees", title: "Trees", text: "Communities for every kind of fan, run by people who love the same things.", color: "bg-violet", live: false },
  { icon: "spark", title: "Otaku points", text: "Earn points for joining in, and watch your profile tree grow from sapling to Sensei.", color: "bg-gold", live: false },
  { icon: "question", title: "Daily question", text: "Set your heart ablaze. Test your anime knowledge every day.", color: "bg-sunset", live: false },
  { icon: "chat", title: "Stories, reels and chats", text: "Share your day, send voice notes and hang out with your crew.", color: "bg-sakura", live: false },
  { icon: "cart", title: "Marketplace", text: "Buy and sell figures, manga and art from sellers across Naija.", color: "bg-cyan", live: false },
];

// The same geometric motifs as the logo's ring, as a thin decorative border.
const MOTIFS = [
  <path key="x" d="M-6,-9 L6,9 M6,-9 L-6,9" />,
  <path key="d" d="M0,-10 L7,0 L0,10 L-7,0Z" />,
  <path key="h" d="M-6,-9 L6,-9 L0,0Z M-6,9 L6,9 L0,0Z" />,
  <path key="c" d="M-6,-7 L0,-2 L6,-7 M-6,-1 L0,4 L6,-1 M-6,5 L0,10 L6,5" />,
];

function MotifStrip() {
  const count = 19;
  return (
    <svg
      viewBox={`0 0 ${count * 36} 28`}
      className="h-5 w-[min(520px,90%)] opacity-75"
      fill="none"
      stroke="#d1ab62"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${18 + i * 36} 14)`}>
          {MOTIFS[i % 4]}
        </g>
      ))}
    </svg>
  );
}

export function Landing() {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-line bg-ink/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link href="/" aria-label="SenTaku home">
            <Image src="/images/sentaku-wordmark-clean.svg" alt="SenTaku" width={130} height={40} unoptimized priority />
          </Link>
          <nav className="flex items-center gap-2" aria-label="Account">
            <Link href="/login" className="rounded-full px-4 py-2 text-sm font-bold text-fg hover:bg-ink3">
              Log in
            </Link>
            <Link href="/signup" className="rounded-full bg-emerald px-5 py-2 text-sm font-bold text-ink hover:bg-emerald-hi">
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,#10513f_0%,#08201a_55%,#050807_100%)]">
          <div className="mx-auto flex max-w-3xl flex-col items-center px-6 pb-16 pt-12 text-center md:pb-24 md:pt-20">
            <Image src="/images/symbol-512.png" alt="" width={200} height={200} priority />
            <p className="mt-6 text-xs font-bold tracking-[0.25em] text-gold">ANIME CULTURE · NAIJA ENERGY · ONE COMMUNITY</p>
            <h1 className="mt-4 font-display text-5xl font-bold leading-tight md:text-7xl">
              Plant your <span className="text-emerald-hi">Tree.</span>
            </h1>
            <p className="mt-4 max-w-xl text-lg text-fg md:text-xl">
              The new home for anime fans in Naija. Join communities, share what you love and watch your tree grow.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className={primaryLink}>
                Get started
              </Link>
              <Link href="/login" className={outlineLink}>
                I have an account
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="st-h1 text-center">How it works</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-st-lg border border-line bg-ink2 p-6">
                <span className="grid size-10 place-items-center rounded-full bg-gold font-bold text-ink">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                <p className="mt-1 text-muted">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Tree growth */}
        <section className="border-y border-line bg-ink2/60 px-6 py-16">
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
            <h2 className="st-h1">Your tree grows as you do</h2>
            <p className="mt-2 text-muted">Earn Otaku points and rank up from Kouhai to Senpai to Sensei.</p>
            <div className="mt-8 flex items-center justify-center gap-3 md:gap-6">
              {STAGES.map((stage, i) => (
                <div key={stage.name} className="flex items-center gap-3 md:gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`grid size-24 place-items-center rounded-full border bg-ink3 md:size-32 ${
                        i === 2 ? "border-gold-lo shadow-glow-gold" : "border-line"
                      }`}
                    >
                      <Image src={stage.img} alt="" width={88} height={88} unoptimized className="size-3/4 object-contain" />
                    </div>
                    <span className="text-sm font-bold">{stage.name}</span>
                  </div>
                  {i < STAGES.length - 1 ? <Icon name="chevron" className="mb-6 size-6 text-gold" /> : null}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-5xl px-6 py-16">
          <h2 className="st-h1 text-center">Everything in one place</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted">We&apos;re building SenTaku in the open. Here&apos;s what&apos;s live and what&apos;s coming.</p>
          <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-4 rounded-st-lg border border-line bg-ink2 p-5">
                <span className={`grid size-11 shrink-0 place-items-center rounded-xl text-ink ${f.color}`}>
                  <Icon name={f.icon} className="size-6" />
                </span>
                <div>
                  <h3 className="flex items-center gap-2 font-bold">
                    {f.title}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        f.live ? "bg-emerald/15 text-emerald-hi" : "bg-ink3 text-muted"
                      }`}
                    >
                      {f.live ? "Live" : "Coming soon"}
                    </span>
                  </h3>
                  <p className="mt-1 text-sm text-muted">{f.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* Final call to action */}
        <section className="px-6 pb-20">
          <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 rounded-[28px] border border-emerald-lo bg-[linear-gradient(120deg,#0c2b22,#14211c)] p-10 text-center">
            <h2 className="font-display text-3xl font-bold md:text-4xl">Be one of the first.</h2>
            <p className="max-w-md text-fg">Create your account, pick your username and plant your Tree.</p>
            <Link href="/signup" className={primaryLink}>
              Create your account
            </Link>
          </div>
        </section>
      </main>

      <footer className="flex flex-col items-center gap-3 border-t border-line px-6 py-10 text-center">
        <MotifStrip />
        <p className="text-xs font-bold tracking-[0.3em] text-gold">ANIME CULTURE ◆ NAIJA ENERGY ◆ ONE COMMUNITY</p>
        <p className="text-xs text-muted">SenTaku</p>
      </footer>
    </div>
  );
}
