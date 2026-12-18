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

/** Passwords people really use. Blocked outright (a short list, not a full breach database). */
const commonPasswords = new Set([
  "password", "password1", "password123", "12345678", "123456789", "1234567890", "qwertyuiop", "qwerty123",
  "iloveyou", "11111111", "00000000", "abc12345", "abcd1234", "admin123", "welcome1", "letmein123",
  "sentaku", "sentaku1", "sentaku123", "animelover", "narutouzumaki", "goku1234", "monkey123", "football1",
]);

/** Does this password contain something obvious about the person (name, username, email)? */
function containsPersonalBit(lower: string, avoid: string[]): boolean {
  return avoid.some((a) => {
    const bit = a.trim().toLowerCase();
    return bit.length >= 4 && lower.includes(bit);
  });
}

function isObvious(password: string, avoid: string[]): boolean {
  const lower = password.toLowerCase();
  return commonPasswords.has(lower) || /^(.)\1+$/.test(password) || containsPersonalBit(lower, avoid);
}

/**
 * Blocks too-short and obviously-guessable passwords. We deliberately do NOT
 * force symbols or capitals: length and not being common matter more.
 * `avoid` = things from the form (username, email name) it shouldn't contain.
 */
export function validatePassword(value: string, avoid: string[] = []): string | null {
  if (value === "") return "Enter a password.";
  if (value.length < 8) return "At least 8 characters.";
  if (isObvious(value, avoid)) return "That password is too easy to guess. Try something longer or more unusual.";
  return null;
}

export interface Strength {
  /** 0 = nothing typed or too short, 1 weak, 2 okay, 3 good, 4 strong. */
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  /** What would make it stronger (empty when it's already strong). */
  tips: string[];
}

/** A live "how strong is it?" reading for the meter under the password box. */
export function passwordStrength(password: string, avoid: string[] = []): Strength {
  if (password === "") return { score: 0, label: "", tips: [] };
  if (password.length < 8) return { score: 0, label: "Too short", tips: ["Use at least 8 characters."] };
  if (isObvious(password, avoid)) {
    return { score: 1, label: "Too easy to guess", tips: ["Avoid common passwords and your own name or username."] };
  }
  const hasLower = /[a-z]/.test(password);
  const hasUpper = /[A-Z]/.test(password);
  const hasDigit = /[0-9]/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const classes = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  const points = classes + (password.length >= 12 ? 1 : 0) + (password.length >= 16 ? 1 : 0);

  const tips: string[] = [];
  if (password.length < 12) tips.push("Make it longer (12 or more characters).");
  if (!hasUpper || !hasLower) tips.push("Mix capital and small letters.");
  if (!hasDigit) tips.push("Add a number.");
  if (!hasSymbol) tips.push("Add a symbol like ! or #.");

  if (points <= 1) return { score: 1, label: "Weak", tips };
  if (points === 2) return { score: 2, label: "Okay", tips };
  if (points === 3) return { score: 3, label: "Good", tips };
  return { score: 4, label: "Strong", tips: [] };
}

export const MAX_POST_LENGTH = 500;
export const MAX_DISPLAY_NAME_LENGTH = 40;
export const MAX_BIO_LENGTH = 150;

// Counting with [...text] counts real characters (an emoji is 1, not 2).
export function validatePostText(value: string): string | null {
  const v = value.trim();
  if (v === "") return "Write something first.";
  if ([...v].length > MAX_POST_LENGTH) return `Keep it under ${MAX_POST_LENGTH} characters.`;
  return null;
}

export function validateDisplayName(value: string): string | null {
  const v = value.trim();
  if (v === "") return "Enter a name.";
  if ([...v].length > MAX_DISPLAY_NAME_LENGTH) return `At most ${MAX_DISPLAY_NAME_LENGTH} characters.`;
  return null;
}

export function validateBio(value: string): string | null {
  if ([...value.trim()].length > MAX_BIO_LENGTH) return `At most ${MAX_BIO_LENGTH} characters.`;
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
