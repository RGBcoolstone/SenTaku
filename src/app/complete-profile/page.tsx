// "Almost there": signed in, but no SenTaku profile yet.
//
// You land here when:
//   * you signed in with Google for the first time (Google gives us an email
//     but not a username or date of birth), or
//   * a normal signup was interrupted before the profile was saved.

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { useAuth } from "@/components/AuthProvider";
import { AuthShell } from "@/components/AuthShell";
import { ProfileError } from "@/components/ProfileError";
import { SplashScreen } from "@/components/SplashScreen";
import { BrandMark, Button, Checkbox, ErrorBanner, TextField } from "@/components/ui";
import { signOut } from "@/lib/authRepo";
import { UsernameTakenError, createProfile } from "@/lib/userRepo";
import { parseDateInput, todayInputValue, validateDob, validateUsername } from "@/lib/validators";

type Errors = Partial<Record<"username" | "dob" | "terms", string | null>>;

export default function CompleteProfilePage() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [dobText, setDobText] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (user === null) router.replace("/login");
    else if (user && profile.status === "ready") router.replace("/home");
  }, [user, profile.status, router]);

  if (user && profile.status === "error") return <ProfileError />;
  if (!user || profile.status === "loading" || profile.status === "ready") return <SplashScreen />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    const dob = parseDateInput(dobText);
    const next: Errors = {
      username: validateUsername(username),
      dob: validateDob(dob),
      terms: terms ? null : "You need to agree to continue.",
    };
    setErrors(next);
    if (Object.values(next).some((v) => v)) return;

    setBusy(true);
    setFormError(null);
    try {
      const googleName = user.displayName?.trim();
      await createProfile({
        uid: user.uid,
        username,
        displayName: googleName ? googleName : username,
        dateOfBirth: dob!,
        email: user.email,
      });
      // Nothing else to do: the profile listener fires and we get redirected.
    } catch (err) {
      if (err instanceof UsernameTakenError) setErrors({ ...next, username: "That username is taken." });
      else setFormError("We couldn't save that. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell>
      <div className="flex flex-col gap-4">
        <div className="flex justify-center lg:hidden">
          <BrandMark size={72} />
        </div>
        <div className="text-center lg:text-left">
          <h1 className="st-display">Almost there</h1>
          <p className="text-muted">Pick your username to finish setting up.</p>
        </div>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <TextField
            label="Username"
            prefixText="@"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={20}
            helper="3 to 20 characters. Letters, numbers, underscores."
            value={username}
            onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
            error={errors.username}
          />
          <TextField
            label="Date of birth"
            type="date"
            max={todayInputValue()}
            value={dobText}
            onChange={(e) => setDobText(e.target.value)}
            error={errors.dob}
          />
          <Checkbox
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            error={errors.terms}
            label="I agree to the Terms and Privacy Policy"
          />
          {formError ? <ErrorBanner message={formError} /> : null}
          <Button type="submit" loading={busy}>
            Finish
          </Button>
        </form>
        <Button variant="ghost" onClick={() => void signOut()}>
          Log out
        </Button>
      </div>
    </AuthShell>
  );
}
