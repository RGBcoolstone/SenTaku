// Ranks and how far along you are. Your profile tree grows with your rank.
// The names and point thresholds are PROPOSALS (see the mockups notes).
// Points themselves can only be changed by trusted server code, never the app.

export interface Rank {
  id: "kouhai" | "senpai" | "sensei";
  label: string;
  /** Otaku points needed to reach this rank. */
  min: number;
}

export const RANKS: Rank[] = [
  { id: "kouhai", label: "Kouhai", min: 0 },
  { id: "senpai", label: "Senpai", min: 2000 },
  { id: "sensei", label: "Sensei", min: 8000 },
];

export function rankFor(points: number): { current: Rank; next: Rank | null; progress: number } {
  const p = Math.max(0, Math.floor(points));
  let index = 0;
  RANKS.forEach((rank, i) => {
    if (p >= rank.min) index = i;
  });
  const current = RANKS[index];
  const next = RANKS[index + 1] ?? null;
  const progress = next ? (p - current.min) / (next.min - current.min) : 1;
  return { current, next, progress };
}
