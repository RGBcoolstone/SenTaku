// Log in with email + password, or with Google.
// When login succeeds nothing needs to navigate: the (auth) layout notices the
// new user and sends them on.

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { BrandMark, Button, ErrorBanner, GoogleButton, OrDivider, PasswordField, TextField } from "@/components/ui";
import { AuthFailure, signInWithEmail, signInWithGoogle } from "@/lib/authRepo";
import { validateEmail } from "@/lib/validators";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  /** Runs an action with a spinner, and shows any AuthFailure on screen. */
  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setFormError(null);
    try {
      await action();
    } catch (e) {
      setFormError(e instanceof AuthFailure ? e.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = { email: validateEmail(email), password: password === "" ? "Enter your password." : null };
    setErrors(next);
    if (next.email || next.password) return;
    await run(() => signInWithEmail(email, password));
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-center lg:hidden">
        <BrandMark />
      </div>
      <div className="text-center lg:text-left">
        <h1 className="st-display">Welcome back</h1>
        <p className="text-muted">Your Trees missed you.</p>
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
        <PasswordField
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        <div className="-mt-2 text-right">
          <Link href="/forgot-password" className="text-sm font-bold text-emerald hover:underline">
            Forgot password?
          </Link>
        </div>
        {formError ? <ErrorBanner message={formError} /> : null}
        <Button type="submit" loading={busy}>
          Log in
        </Button>
      </form>

      <OrDivider />
      <GoogleButton disabled={busy} onClick={() => void run(() => signInWithGoogle())} />

      <p className="text-center text-muted">
        New here?{" "}
        <Link href="/signup" className="font-bold text-emerald hover:underline">
          Create account
        </Link>
      </p>
    </div>
  );
}
