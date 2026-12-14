# Data model (step 1)

Three Firestore collections. Firestore reads a WHOLE document at a time and
can't hide single fields, so anything private lives in a different document.

| Collection | Document id | Who can read | Fields |
|---|---|---|---|
| `users` | the user's uid | any signed-in user | username, displayName, bio, photoUrl, otakuPoints, rank, createdAt |
| `usersPrivate` | the user's uid | only that user | email, dateOfBirth, createdAt |
| `usernames` | the username (lowercase) | `get` by anyone, never listed | uid, createdAt |

## Why `usernames` is its own collection
Firestore has no "unique" constraint. So we make the username the DOCUMENT ID
of a separate document. Creating a document that already exists is an update,
and the rules forbid updates, so two people can never own the same name. The
signup transaction writes all three documents together, all or nothing.

## Rules in plain English
- You can only create your own profile, and it must start at 0 points, rank kouhai.
- You can edit only displayName, bio and photoUrl. Never points, rank or username.
- Otaku points will be changed by trusted server code later, never by the app.
  If the app could write them, anyone could give themselves a million points.
- Deleting accounts is blocked for now. It needs server code (and the Blaze plan),
  and both app stores require it before launch.

## Cost notes
- Each screen that shows a profile costs one read. Keep profile data small and
  don't re-read it on every rebuild (the app listens once, in AuthGate).
- The free quota is limited per day, so we avoid "read everything" queries.
  The `usernames` list is closed on purpose: it can't be scanned.
