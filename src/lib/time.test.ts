import { describe, expect, it } from "vitest";
import { timeAgo } from "./time";

const now = new Date(2026, 11, 14, 12, 0, 0);
const ago = (seconds: number) => new Date(now.getTime() - seconds * 1000);

describe("timeAgo", () => {
  it("under a minute is now", () => expect(timeAgo(ago(20), now)).toBe("now"));
  it("a future time (clock skew) is now", () => expect(timeAgo(ago(-30), now)).toBe("now"));
  it("minutes", () => expect(timeAgo(ago(5 * 60 + 3), now)).toBe("5m"));
  it("hours", () => expect(timeAgo(ago(3 * 3600 + 10), now)).toBe("3h"));
  it("days", () => expect(timeAgo(ago(2 * 86400 + 10), now)).toBe("2d"));
  it("a week or more shows a date", () => expect(timeAgo(ago(10 * 86400), now).includes("2026")).toBe(true));
});
