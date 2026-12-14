import { describe, expect, it } from "vitest";
import {
  ageOn,
  parseDateInput,
  todayInputValue,
  validateDob,
  validateEmail,
  validatePassword,
  validateUsername,
} from "./validators";

describe("email", () => {
  it("accepts a normal email", () => expect(validateEmail("aiko@mail.com")).toBeNull());
  it("rejects a missing @", () => expect(validateEmail("aiko.mail.com")).not.toBeNull());
  it("rejects empty", () => expect(validateEmail("  ")).not.toBeNull());
});

describe("username", () => {
  it("accepts letters, numbers, underscore", () => expect(validateUsername("kurogane_01")).toBeNull());
  it("too short", () => expect(validateUsername("ab")).not.toBeNull());
  it("too long", () => expect(validateUsername("a".repeat(21))).not.toBeNull());
  it("uppercase rejected (the form lowercases first)", () => expect(validateUsername("Kuro")).not.toBeNull());
  it("spaces rejected", () => expect(validateUsername("kuro gane")).not.toBeNull());
  it("reserved name rejected", () => expect(validateUsername("admin")).not.toBeNull());
});

describe("password", () => {
  it("8+ characters is fine", () => expect(validatePassword("12345678")).toBeNull());
  it("short is rejected", () => expect(validatePassword("1234567")).not.toBeNull());
});

describe("age", () => {
  const today = new Date(2026, 9, 28); // 28 Oct 2026
  it("birthday not yet this year", () => expect(ageOn(new Date(2013, 9, 29), today)).toBe(12));
  it("birthday today", () => expect(ageOn(new Date(2013, 9, 28), today)).toBe(13));
  it("old enough passes", () => expect(validateDob(new Date(2004, 2, 14), today)).toBeNull());
  it("too young fails", () => expect(validateDob(new Date(2018, 0, 1), today)).not.toBeNull());
  it("future date fails", () => expect(validateDob(new Date(2027, 0, 1), today)).not.toBeNull());
  it("missing fails", () => expect(validateDob(null, today)).not.toBeNull());
});

describe("date input", () => {
  it("parses a good date", () => expect(parseDateInput("2004-03-14")?.getDate()).toBe(14));
  it("rejects nonsense", () => expect(parseDateInput("not a date")).toBeNull());
  it("rejects a date that doesn't exist", () => expect(parseDateInput("2004-02-31")).toBeNull());
  it("formats today for the picker", () => expect(todayInputValue(new Date(2026, 0, 5))).toBe("2026-01-05"));
});
