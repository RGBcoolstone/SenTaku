// Small reusable pieces: buttons, text fields, banners...
// Colours and sizes come from the design system (see sentaku-theme.css).

"use client";

import Image from "next/image";
import {
  useId,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";

import { passwordStrength } from "@/lib/validators";

import { Icon } from "./Icon";

export function Spinner() {
  return <span className="inline-block size-5 animate-spin rounded-full border-2 border-ink border-t-transparent" aria-label="Loading" />;
}

// --- Button ---------------------------------------------------------------------

type Variant = "primary" | "outline" | "ghost" | "danger";

const variantClasses: Record<Variant, string> = {
  // Text on emerald is dark `ink`, never white (white fails contrast).
  primary: "bg-emerald text-ink hover:bg-emerald-hi",
  outline: "border-[1.5px] border-emerald text-emerald hover:bg-emerald/10",
  ghost: "text-emerald hover:bg-emerald/10",
  danger: "bg-danger text-ink",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
}

export function Button({ variant = "primary", loading = false, disabled, className = "", children, ...rest }: ButtonProps) {
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${className}`}
    >
      {loading ? <Spinner /> : children}
    </button>
  );
}

// --- Text field -------------------------------------------------------------------

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  helper?: string;
  /** Text shown before the value, like "@" for usernames. */
  prefixText?: string;
  /** Something to show inside the right edge (like a show/hide button). */
  trailing?: ReactNode;
}

export function TextField({ label, error, helper, prefixText, trailing, id, className = "", ...rest }: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const noteId = `${fieldId}-note`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-[13px] text-muted">
        {label}
      </label>
      <div
        className={`relative flex min-h-12 items-center rounded-st-md border bg-ink2 px-4 focus-within:ring-2 focus-within:ring-emerald/40 ${
          error ? "border-danger" : "border-line-strong focus-within:border-emerald"
        }`}
      >
        {prefixText ? <span className="mr-1 text-muted">{prefixText}</span> : null}
        <input
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error || helper ? noteId : undefined}
          className={`h-12 w-full bg-transparent text-fg outline-none placeholder:text-muted ${className}`}
          {...rest}
        />
        {trailing ? <div className="-mr-2 ml-2">{trailing}</div> : null}
      </div>
      {error ? (
        <p id={noteId} className="text-xs text-danger">
          {error}
        </p>
      ) : helper ? (
        <p id={noteId} className="text-xs text-muted">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

/** Password field with an eye button to show/hide what you typed. */
export function PasswordField(props: Omit<TextFieldProps, "type" | "trailing">) {
  const [hidden, setHidden] = useState(true);
  return (
    <TextField
      {...props}
      type={hidden ? "password" : "text"}
      autoComplete={props.autoComplete ?? "current-password"}
      trailing={
        <button
          type="button"
          onClick={() => setHidden((h) => !h)}
          aria-label={hidden ? "Show password" : "Hide password"}
          className="grid size-10 place-items-center rounded-full text-muted hover:text-fg"
        >
          <Icon name={hidden ? "eye" : "eyeOff"} className="size-5" />
        </button>
      }
    />
  );
}

/** Checkbox with a label (used for the terms). */
export function Checkbox({
  label,
  error,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { label: ReactNode; error?: string | null }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm text-muted">
        <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-emerald" {...rest} />
        <span>{label}</span>
      </label>
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
    </div>
  );
}

// --- Small bits --------------------------------------------------------------------

export function ErrorBanner({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-st-md border border-danger bg-danger/15 p-3 text-[13px] text-fg">
      {message}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3 text-xs text-muted">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

/**
 * PLACEHOLDER Google button. Before launch, replace it with Google's official
 * "Sign in with Google" button and follow their branding rules.
 */
export function GoogleButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }) {
  return (
    <Button type="button" variant="outline" onClick={onClick} disabled={disabled}>
      <span className="grid size-[22px] place-items-center rounded-full bg-fg text-xs font-bold text-ink">G</span>
      Continue with Google
    </Button>
  );
}

export function BrandMark({ size = 84 }: { size?: number }) {
  return <Image src="/images/symbol-512.png" alt="SenTaku" width={size} height={size} priority />;
}

/** The gold "1,240 OP" pill. */
export function PointsBadge({ points }: { points: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-lo bg-ink3 px-3.5 py-1.5 text-gold shadow-glow-gold">
      <span className="st-h2">{points.toLocaleString("en-NG")}</span>
      <span className="text-sm font-bold">OP</span>
    </span>
  );
}

/** A round "photo" made from the first letter of a name, in a colour picked from the username. */
const AVATAR_COLORS = ["bg-sakura", "bg-cyan", "bg-sunset", "bg-violet", "bg-gold", "bg-emerald"];

function hashOf(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

export function Avatar({ name, seed, size = 40 }: { name: string; seed?: string; size?: number }) {
  const color = AVATAR_COLORS[hashOf(seed ?? name) % AVATAR_COLORS.length];
  const letter = [...name.trim()][0]?.toUpperCase() ?? "?";
  return (
    <span
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      className={`grid shrink-0 place-items-center rounded-full font-bold text-ink ${color}`}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}

/** The bar under the password box: how strong it is, and one tip to make it stronger. */
const strengthColors = ["bg-ink3", "bg-danger", "bg-sunset", "bg-emerald-hi", "bg-emerald"];

export function PasswordStrength({ password, avoid = [] }: { password: string; avoid?: string[] }) {
  if (password === "") return null;
  const s = passwordStrength(password, avoid);
  const level = s.score === 0 ? 1 : s.score; // "too short" still shows one red segment
  return (
    <div className="flex flex-col gap-1.5" aria-live="polite">
      <div className="flex gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= level ? strengthColors[level] : "bg-ink3"}`} />
        ))}
      </div>
      <p className="text-xs">
        <span className="font-bold text-fg">{s.label}</span>
        {s.tips[0] ? <span className="text-muted"> · {s.tips[0]}</span> : null}
      </p>
    </div>
  );
}

/** Multi-line text box with a label, an optional counter and an error. */
interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string | null;
  counter?: string;
}

export function TextArea({ label, error, counter, id, className = "", ...rest }: TextAreaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-[13px] text-muted">
        {label}
      </label>
      <textarea
        id={fieldId}
        aria-invalid={error ? true : undefined}
        className={`min-h-24 w-full resize-y rounded-st-md border bg-ink2 p-4 text-fg outline-none placeholder:text-muted focus:ring-2 focus:ring-emerald/40 ${
          error ? "border-danger" : "border-line-strong focus:border-emerald"
        } ${className}`}
        {...rest}
      />
      <div className="flex justify-between text-xs">
        <span className="text-danger">{error ?? ""}</span>
        {counter ? <span className="text-muted">{counter}</span> : null}
      </div>
    </div>
  );
}

/** A spinner with a label, for "loading the feed". */
export function Loading({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-10 text-muted">
      <span className="inline-block size-5 animate-spin rounded-full border-2 border-emerald border-t-transparent" />
      {label}
    </div>
  );
}
