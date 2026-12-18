import { describe, expect, it } from "vitest";
import {
  ageOn,
  passwordStrength,
  validateBio,
  validateDisplayName,
  validatePostText,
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
  it("8+ characters that aren't common is fine", () => expect(validatePassword("blue-tree-92")).toBeNull());
  it("short is rejected", () => expect(validatePassword("1234567")).not.toBeNull());
  it("a very common password is rejected", () => expect(validatePassword("password123")).not.toBeNull());
  it("a repeated character is rejected", () => expect(validatePassword("aaaaaaaaaa")).not.toBeNull());
  it("a password containing the username is rejected", () =>
    expect(validatePassword("mykurogane99", ["kurogane"])).not.toBeNull());
  it("short bits of the username are ignored", () => expect(validatePassword("blue-tree-92", ["ab"])).toBeNull());
});

describe("password strength", () => {
  it("nothing typed gives no reading", () => expect(passwordStrength("").label).toBe(""));
  it("under 8 is too short", () => expect(passwordStrength("abc").label).toBe("Too short"));
  it("common password is flagged", () => expect(passwordStrength("password123").score).toBe(1));
  it("lowercase only is weak", () => expect(passwordStrength("abcdefghijk").score).toBe(1));
  it("letters plus number is okay", () => expect(passwordStrength("abcdefgh1").score).toBe(2));
  it("mixed case plus number is good", () => expect(passwordStrength("Abcdefgh1").score).toBe(3));
  it("long with every kind of character is strong", () => expect(passwordStrength("Blue-Tree-Grows-92!").score).toBe(4));
  it("strong has no tips", () => expect(passwordStrength("Blue-Tree-Grows-92!").tips.length).toBe(0));
  it("weak has tips", () => expect(passwordStrength("abcdefghijk").tips.length > 0).toBe(true));
});

describe("posts and profile", () => {
  it("empty post rejected", () => expect(validatePostText("   ")).not.toBeNull());
  it("normal post fine", () => expect(validatePostText("Just finished the finale")).toBeNull());
  it("501 characters rejected", () => expect(validatePostText("a".repeat(501))).not.toBeNull());
  it("500 characters fine", () => expect(validatePostText("a".repeat(500))).toBeNull());
  it("emoji count as one character", () => expect(validatePostText("😀".repeat(500))).toBeNull());
  it("display name needed", () => expect(validateDisplayName(" ")).not.toBeNull());
  it("display name too long", () => expect(validateDisplayName("a".repeat(41))).not.toBeNull());
  it("bio can be empty", () => expect(validateBio("")).toBeNull());
  it("bio too long", () => expect(validateBio("a".repeat(151))).not.toBeNull());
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
