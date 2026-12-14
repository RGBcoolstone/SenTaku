// Forgot password: ask for the email, send the reset link, show "check your email".
//
// Wording matters: we say "If that email has an account..." and never confirm
// whether it does. Otherwise anyone could test who is on SenTaku.

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Icon } from "@/components/Icon";
import { Button, ErrorBanner, TextField } from "@/components/ui";
import { AuthFailure, sendPasswordReset } from "@/lib/authRepo";
import { validateEmail } from "@/lib/validators";

function HeroIcon({ name }: { name: "lock" | "mail" }) {
  return (
    <div className="mx-auto grid size-[84px] place-items-center rounded-full border border-emerald bg-emerald/15 text-emerald">
      <Icon name={name} className="size-10" />
    </div>
  );
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const err = validateEmail(email);
    setEmailError(err);
    if (err) return;
    setBusy(true);
    setFormError(null);
    try {
      await sendPasswordReset(email);
      setSent(true);
    } catch (e2) {
      setFormError(e2 instanceof AuthFailure ? e2.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <HeroIcon name="mail" />
        <h1 className="st-h1">Check your email</h1>
        <p className="text-muted">
          If {email.trim()} has an account, we&apos;ve sent a reset link. It can take a minute. Check spam too, it often
          lands there.
        </p>
        <Link
          href="/login"
          className="inline-flex min-h-12 items-center justify-center rounded-full bg-emerald px-6 font-bold text-ink hover:bg-emerald-hi"
        >
          Back to log in
        </Link>
        <Button variant="ghost" onClick={() => setSent(false)}>
          Use a different email
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <HeroIcon name="lock" />
      <div className="text-center">
        <h1 className="st-h1">Forgot your password?</h1>
        <p className="mt-2 text-muted">Enter the email you signed up with and we&apos;ll send you a link to reset it.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={emailError}
        />
        {formError ? <ErrorBanner message={formError} /> : null}
        <Button type="submit" loading={busy}>
          Send reset link
        </Button>
      </form>
      <p className="text-center">
        <Link href="/login" className="font-bold text-emerald hover:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}
