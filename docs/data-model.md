# Data model (step 2)

Firestore reads a WHOLE document at a time and can't hide single fields, so
anything private lives in a different document.

| Collection | Document id | Who can read | Fields |
|---|---|---|---|
| `users` | the user's uid | any signed-in user | username, displayName, bio, photoUrl, otakuPoints, rank, createdAt |
| `usersPrivate` | the user's uid | only that user | email, dateOfBirth, createdAt |
| `usernames` | the username (lowercase) | `get` by anyone, never listed | uid, createdAt |
| `posts` | auto id | any signed-in user | authorUid, authorUsername, authorDisplayName, text, createdAt |

## Why `usernames` is its own collection
Firestore has no "unique" constraint. So the username is the DOCUMENT ID of a
separate document. Creating one that already exists is an update, and the rules
forbid updates, so two people can never own the same name.

## Posts: designed around read costs
- A page of the feed is 20 reads. The free tier has a daily read limit, so we
  never use live listeners on the feed. We read once and keep it in memory.
- "Load more" reads the next 20 only. A new post is added to the screen
  locally, with no re-read.
- The author's username and display name are COPIED onto each post. Showing a
  post then needs no second read for its author. The trade-off: if someone
  changes their display name, their old posts keep the old one until a server
  job updates them (later).
- "Your posts" on the profile needs a composite index (authorUid + createdAt).
  Firestore shows a link in the browser console the first time. Click it once.

## Rules in plain English
- You can only create your own profile, and it must start at 0 points, rank kouhai.
- You can edit only displayName, bio and photoUrl. Never points, rank or username.
- Otaku points will be changed by trusted server code, never by the app. If the app
  could write them, anyone could give themselves a million points.
- You can only post as yourself, and the username and name on the post must match your
  profile. You can delete your own posts. Nobody can edit a post.
- Deleting accounts is blocked for now (it needs server code and the Blaze plan), and
  both app stores require it before launch.

## Not built yet (and what it means)
- **No spam limits.** The rules can't count "posts per minute". A script could flood
  the feed. We'll add limits (and reporting) before launch.
- **Counts** (likes, comments, followers) are not stored yet.
