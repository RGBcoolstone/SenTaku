import { describe, expect, it } from "vitest";
import { rankFor } from "./ranks";

describe("rankFor", () => {
  it("starts as Kouhai", () => expect(rankFor(0).current.id).toBe("kouhai"));
  it("1,240 points is 62% of the way to Senpai", () => {
    const r = rankFor(1240);
    expect(r.current.id).toBe("kouhai");
    expect(r.next?.id).toBe("senpai");
    expect(Math.round(r.progress * 100)).toBe(62);
  });
  it("2,000 points is Senpai", () => expect(rankFor(2000).current.id).toBe("senpai"));
  it("8,000 points is Sensei and full", () => {
    const r = rankFor(8000);
    expect(r.current.id).toBe("sensei");
    expect(r.next).toBeNull();
    expect(r.progress).toBe(1);
  });
  it("negative points count as zero", () => expect(rankFor(-5).current.id).toBe("kouhai"));
});
