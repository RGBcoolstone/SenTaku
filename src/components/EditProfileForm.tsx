// Edit your display name and bio. (Username, points and rank can't be edited here.)

"use client";

import { useState, type FormEvent } from "react";

import type { UserProfile } from "@/lib/types";
import { updateProfile } from "@/lib/userRepo";
import { MAX_BIO_LENGTH, MAX_DISPLAY_NAME_LENGTH, validateBio, validateDisplayName } from "@/lib/validators";

import { Button, ErrorBanner, TextArea, TextField } from "./ui";

export function EditProfileForm({ profile, onDone }: { profile: UserProfile; onDone: () => void }) {
  const [name, setName] = useState(profile.displayName);
  const [bio, setBio] = useState(profile.bio);
  const [errors, setErrors] = useState<{ name?: string | null; bio?: string | null }>({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const next = { name: validateDisplayName(name), bio: validateBio(bio) };
    setErrors(next);
    if (next.name || next.bio) return;
    setBusy(true);
    setFormError(null);
    try {
      await updateProfile(profile.uid, { displayName: name, bio });
      onDone(); // the profile listener updates the screen by itself
    } catch (err) {
      console.error("Couldn't save the profile:", err);
      setFormError("We couldn't save that. Check your connection and try again.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4 rounded-st-lg border border-line bg-ink2 p-4">
      <TextField
        label="Display name"
        value={name}
        maxLength={MAX_DISPLAY_NAME_LENGTH + 10}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
      />
      <TextArea
        label="Bio"
        rows={3}
        value={bio}
        onChange={(e) => setBio(e.target.value)}
        error={errors.bio}
        counter={`${[...bio.trim()].length} / ${MAX_BIO_LENGTH}`}
      />
      <p className="text-xs text-muted">Older posts keep the name they were written with.</p>
      {formError ? <ErrorBanner message={formError} /> : null}
      <div className="flex gap-3">
        <Button type="submit" loading={busy}>
          Save
        </Button>
        <Button type="button" variant="ghost" onClick={onDone} disabled={busy}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
