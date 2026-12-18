// "Your Tree": the tree grows as your rank goes up, inside a gold ring that
// fills as you earn Otaku points towards the next rank.

import Image from "next/image";

import { rankFor } from "@/lib/ranks";

import { PointsBadge } from "./ui";

const TREE_IMAGES = {
  kouhai: "/images/tree-sapling.svg",
  senpai: "/images/tree-young.svg",
  sensei: "/images/symbol-512.png",
} as const;

export function TreeProgress({ points }: { points: number }) {
  const { current, next, progress } = rankFor(points);
  const circumference = 2 * Math.PI * 92; // the ring's length, used to draw part of it

  return (
    <section className="flex flex-col items-center gap-4 rounded-st-lg border border-line bg-[radial-gradient(circle_at_50%_30%,#0c2b22,#0c1512_70%)] p-6 text-center">
      <div className="flex w-full items-center justify-between">
        <h2 className="text-xs font-bold tracking-wider text-gold">YOUR TREE</h2>
        <span className="rounded-full border border-gold-lo bg-ink3 px-3 py-1 text-sm font-bold text-gold">{current.label}</span>
      </div>

      <div className="relative size-[190px]">
        <svg viewBox="0 0 200 200" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
          <defs>
            <linearGradient id="treeRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f6e2a8" />
              <stop offset="1" stopColor="#a98240" />
            </linearGradient>
          </defs>
          <circle cx="100" cy="100" r="92" fill="none" stroke="#14211c" strokeWidth="8" />
          <circle
            cx="100"
            cy="100"
            r="92"
            fill="none"
            stroke="url(#treeRing)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${circumference * progress} ${circumference}`}
          />
        </svg>
        <Image
          src={TREE_IMAGES[current.id]}
          alt={`Your ${current.label} tree`}
          width={150}
          height={150}
          unoptimized
          className="absolute left-1/2 top-1/2 size-[150px] -translate-x-1/2 -translate-y-1/2 object-contain"
        />
      </div>

      <PointsBadge points={points} />
      <p className="text-sm text-muted">
        {next
          ? `${(next.min - points).toLocaleString("en-NG")} OP to ${next.label}. Your tree grows as you rank up.`
          : "You've reached the top rank."}
      </p>
    </section>
  );
}
