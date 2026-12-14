// The time-of-day greeting ("Ohayo", "Konbanwa"...).
//
// Uses the clock of the DEVICE (new Date() is local browser time), so it
// follows whatever timezone the user is in. Plain function, easy to test.

export interface Greeting {
  romaji: string; // shown big: "Ohayo"
  japanese: string; // shown small: おはよう
  english: string; // shown small: Good morning
}

export function greetingFor(now: Date): Greeting {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return { romaji: "Ohayo", japanese: "おはよう", english: "Good morning" };
  if (hour >= 12 && hour < 17) return { romaji: "Konnichiwa", japanese: "こんにちは", english: "Good afternoon" };
  if (hour >= 17 && hour < 22) return { romaji: "Konbanwa", japanese: "こんばんは", english: "Good evening" };
  // 22:00 to 04:59. "Oyasumi" means "good night / sleep well": a playful
  // nudge for people who are up late. Change it to Konbanwa if you prefer.
  return { romaji: "Oyasumi", japanese: "おやすみ", english: "Still up?" };
}
