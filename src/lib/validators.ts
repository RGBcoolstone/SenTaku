// Form validation rules, as plain functions.
// Each returns null when the value is fine, or a short message to show under
// the field. No React in here, so it's easy to test.

/**
 * Minimum age to create an account.
 * TODO(before launch): confirm with a lawyer. Nigeria's data protection rules
 * treat children (under 18) specially, and the app stores have their own rules
 * for apps with chat and user content.
 */
export const MIN_AGE = 13;

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRe = /^[a-z0-9_]{3,20}$/;

const reservedUsernames = new Set([
  "admin", "administrator", "sentaku", "support", "help", "moderator", "mod",
  "official", "staff", "root", "system", "null", "undefined", "senpai", "sensei",
]);

export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (v === "") return "Enter your email.";
  if (!emailRe.test(v)) return "That email doesn't look right.";
  return null;
}

/** Expects the username already trimmed. The form lowercases it as you type. */
export function validateUsername(value: string): string | null {
  const v = value.trim();
  if (v === "") return "Pick a username.";
  if (v.length < 3) return "At least 3 characters.";
  if (v.length > 20) return "At most 20 characters.";
  if (!usernameRe.test(v)) return "Use lowercase letters, numbers and underscores only.";
  if (reservedUsernames.has(v)) return "That username is reserved.";
  return null;
}

export function validatePassword(value: string): string | null {
  if (value === "") return "Enter a password.";
  if (value.length < 8) return "At least 8 characters.";
  return null;
}

/** Whole years between dob and today. */
export function ageOn(dob: Date, today: Date): number {
  let age = today.getFullYear() - dob.getFullYear();
  const hadBirthday =
    today.getMonth() > dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() >= dob.getDate());
  if (!hadBirthday) age -= 1;
  return age;
}

export function validateDob(dob: Date | null, today: Date = new Date()): string | null {
  if (dob === null) return "Choose your date of birth.";
  if (dob.getTime() > today.getTime()) return "That date hasn't happened yet.";
  if (ageOn(dob, today) < MIN_AGE) return `You need to be at least ${MIN_AGE} to join SenTaku.`;
  return null;
}

/** Turns the "2004-03-14" text from <input type="date"> into a Date (local time). */
export function parseDateInput(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  // Reject things like 2004-02-31 that JavaScript would silently roll over.
  if (d.getFullYear() !== Number(m[1]) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) {
    return null;
  }
  return d;
}

/** Today as "YYYY-MM-DD", for the date picker's max. */
export function todayInputValue(now: Date = new Date()): string {
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}
