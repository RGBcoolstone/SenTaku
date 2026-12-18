// Create an account: email, username, password, date of birth, terms.
//
// Order of events on "Create account":
//   1. Check the form.
//   2. Check the username isn't taken (a friendly early warning).
//   3. Create the Firebase login (email + password).
//   4. Create the profile (claims the username in a transaction).
// If step 4 fails, the account exists but has no profile. That's fine: the
// layouts see "signed in, no profile" and send the user to /complete-profile
// to finish. Nothing gets stuck.

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { useAuth } from "@/components/AuthProvider";
import {
  BrandMark,
  Button,
  Checkbox,
  ErrorBanner,
  GoogleButton,
  OrDivider,
  PasswordField,
  PasswordStrength,
  TextField,
} from "@/components/ui";
import { AuthFailure, signInWithGoogle, signUpWithEmail } from "@/lib/authRepo";
import { createProfile, isUsernameAvailable } from "@/lib/userRepo";
import {
  parseDateInput,
  todayInputValue,
  validateDob,
  validateEmail,
  validatePassword,
  validateUsername,
} from "@/lib/validators";

type Errors = Partial<Record<"email" | "username" | "password" | "dob" | "terms", string | null>>;

export default function SignupPage() {
  const { setCreating } = useAuth();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [dobText, setDobText] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Things a password shouldn't contain: your username or the first part of your email.
  const avoid = [username, email.split("@")[0]];

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const dob = parseDateInput(dobText);
    const next: Errors = {
      email: validateEmail(email),
      username: validateUsername(username),
      password: validatePassword(password, avoid),
      dob: validateDob(dob),
      terms: terms ? null : "You need to agree to continue.",
    };
    setErrors(next);
    if (Object.values(next).some((v) => v)) return;

    setBusy(true);
    setFormError(null);
    try {
      if (!(await isUsernameAvailable(username))) {
        setErrors({ ...next, username: "That username is taken." });
        return;
      }

      // While we create the profile, tell the layouts not to redirect yet.
      setCreating(true);
      let user;
      try {
        user = await signUpWithEmail(email, password);
      } catch (err) {
        setCreating(false);
        throw err;
      }
      try {
        await createProfile({ uid: user.uid, username, displayName: username, dateOfBirth: dob!, email: user.email });
        // Success: the layouts will notice the new profile and open the app.
      } catch (err) {
        console.error("createProfile failed; /complete-profile will retry:", err);
        setCreating(false);
      }
    } catch (err) {
      setFormError(err instanceof AuthFailure ? err.message : "Something went wrong. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onGoogle() {
    setBusy(true);
    setFormError(null);
    try {
      await signInWithGoogle(); // new Google users are sent on to /complete-profile
    } catch (err) {
      setFormError(err instanceof AuthFailure ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center lg:hidden">
        <BrandMark size={72} />
      </div>
      <div className="text-center lg:text-left">
        <h1 className="st-display">Plant your Tree</h1>
        <p className="text-muted">Join Naija&apos;s anime community. Earn Otaku points from day one.</p>
      </div>

      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
        />
        <TextField
          label="Username"
          prefixText="@"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          helper="3 to 20 characters. Letters, numbers, underscores."
          value={username}
          // Force lowercase and drop anything that isn't allowed, as you type.
          onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
          error={errors.username}
        />
        <PasswordField
          label="Password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="-mt-2">
          <PasswordStrength password={password} avoid={avoid} />
        </div>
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
          // TODO: make "Terms" and "Privacy Policy" link to your real pages.
          label="I agree to the Terms and Privacy Policy"
        />
        {formError ? <ErrorBanner message={formError} /> : null}
        <Button type="submit" loading={busy}>
          Create account
        </Button>
      </form>

      <OrDivider />
      <GoogleButton disabled={busy} onClick={() => void onGoogle()} />

      <p className="text-center text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-emerald hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
