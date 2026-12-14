import { describe, expect, it } from "vitest";
import { greetingFor } from "./greeting";

const at = (hour: number, minute = 0) => greetingFor(new Date(2026, 0, 1, hour, minute));

describe("greetingFor", () => {
  it("morning starts at 05:00", () => {
    expect(at(4, 59).romaji).toBe("Oyasumi");
    expect(at(5).romaji).toBe("Ohayo");
    expect(at(11, 59).romaji).toBe("Ohayo");
  });
  it("afternoon is 12:00 to 16:59", () => {
    expect(at(12).romaji).toBe("Konnichiwa");
    expect(at(16, 59).romaji).toBe("Konnichiwa");
  });
  it("evening is 17:00 to 21:59", () => {
    expect(at(17).romaji).toBe("Konbanwa");
    expect(at(21, 59).romaji).toBe("Konbanwa");
  });
  it("late night is 22:00 to 04:59", () => {
    expect(at(22).romaji).toBe("Oyasumi");
    expect(at(0).romaji).toBe("Oyasumi");
  });
});
