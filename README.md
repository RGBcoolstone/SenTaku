# SenTaku web app, step 2: landing page, posts, profile, password strength

This is an UPDATE to the step-1 kit you already have running. Your Firebase setup and your
`.env.local` stay exactly as they are.

**What I checked, and what I couldn't:**
- The logic (password strength, validators, ranks, time, greeting) has unit tests. I ran them: 58 pass.
- Every file passes a syntax check and a strict TypeScript check of how my files fit together (with React,
  Next and Firebase replaced by simple stand-ins). No route clashes, no missing images, no unknown colour classes.
- I could **not** run `npm run dev` here, so none of this has run in a browser. Expect that you might need one
  small fix. If something fails, send me the exact error or a screenshot.

## What's new
- **Landing page** at `/` for people who aren't signed in: what SenTaku is, how it works, your tree growing from
  Kouhai to Sensei, what's live and what's coming, and Sign up / Log in buttons. Signed-in people are sent straight
  to the app.
- **The app's Home moved to `/home`**, and now has a real **post box and feed**.
- **Posts:** write up to 500 characters (Ctrl+Enter posts), see the latest posts from everyone, load more, delete your own.
- **Profile page** at `/profile`: your name, bio, **your growing Tree** (it changes with your rank), your own posts,
  and **Edit profile** (display name and bio).
- **Password strength meter** on sign up: four bars, a label, and one tip. Very common passwords and passwords
  containing your username or email name are blocked.
- Small fix: the Notifications icon no longer gets squashed in the menu.

---

## Part A. Copy the update in
Same as before. Unzip `sentaku-web-step2.zip`, then **double-click `install-kit.bat`** in the kit folder and
paste the path of your project folder when it asks.

This time the installer also **deletes your old `src\app\(app)\page.tsx`** (the old Home), because Home now lives at
`src\app\(app)\home\page.tsx`. If you copy by hand instead, delete that old file yourself or Next.js will complain
that two pages claim the same address.

## Part B. Publish the new rules (do not skip)
Posts need new database rules. Without them, posting says "permission denied".

In the Firebase console: **Firestore Database**, **Rules** tab. Select everything, paste the whole of the new
`firestore.rules`, click **Publish**.

## Part C. Run it
Stop the dev server (Ctrl+C) and start it again:
```
npm run dev
```
Open **http://localhost:3000**. You should now see the landing page.

## Part D. Test checklist
1. **Landing page** loads at `/`. Try the **Get started** and **Log in** buttons. Shrink the window and check it
   still looks right.
2. Log in. You should land on **/home** (not `/`).
3. **Password strength:** log out, go to Sign up, and type a password slowly. Try `abc` (Too short), `password123`
   (Too easy to guess), `abcdefghijk` (Weak), `Abcdefgh1` (Good), `Blue-Tree-Grows-92!` (Strong). Try one that contains
   your username.
4. **Post something** on Home. It should appear at the top straight away. Press Ctrl+Enter to post from the keyboard.
5. **Delete** your post (Delete, then Yes, delete).
6. Open **Profile**. You should see your name, your sapling Tree in a gold ring, and your posts.
7. **Edit profile:** change your display name and bio, Save. Check they update on screen and that the counter works.
8. In the Firebase console, open Firestore: a `posts` collection exists, with your post's author fields filled in.
9. Open the site in an **Incognito window**, sign up as someone else, post, then come back to your first window
   and press **Refresh**. You should see their post.
10. Press **F12** and look at the Console tab for red errors. Send me any.

### The one-time "index" step
The first time you open **Profile**, the "Your posts" list may show an orange box called "One-time setup needed".
That's Firestore asking for an index. Press **F12**, open the **Console** tab, click the long link in the red message,
click **Create index**, wait a couple of minutes, then refresh. You only do this once.

## If something breaks
| What you see | Most likely cause |
|---|---|
| "permission-denied" when you post | You didn't publish the new rules (Part B). |
| "Two parallel pages that resolve to the same path" | The old `src\app\(app)\page.tsx` is still there. Delete it. |
| Profile "Your posts" shows the orange setup box | The index step above. |
| Landing page shows, but then flashes to /home | That's normal when you're signed in. It's the redirect. |
| Red error mentioning a missing file in `/images/` | The `public` folder wasn't copied. Run the installer again. |
| Strength meter doesn't show | You're on an old `signup` page. Run the installer again. |

## How the feed keeps your database bill small
Firebase's free tier has a daily limit on document reads. So: the feed is read ONCE (20 posts) and kept in memory,
"Load more" reads the next 20, new posts are added to the screen without re-reading, and you only re-read when you press
**Refresh**. Navigating between Home and Profile costs nothing. More detail in `docs/data-model.md`.

## Honest limits
- **No spam protection yet.** The database rules can't limit "posts per minute". Add limits and a report button
  before you let strangers in.
- **Everyone sees everyone's posts.** There's no following yet, so Home is one global feed. That fills an empty app,
  but it won't scale. Following (and later Trees) comes next.
- **Display name changes don't update old posts.** They keep the name they were written with.
- **Otaku points don't go up yet.** Points can only be changed by trusted server code (which needs Firebase's paid
  plan). So your tree stays a sapling for now. The Tree card and ranks are built and ready.
- **Landing page claims:** it marks only "Posts and feed" as Live. Keep that honest as you ship.
- **Deploying:** the "put it online" steps from step 1 may need changing on Next.js 16. We'll sort that out when you deploy.

## Where the new things are
```
src/app/page.tsx                    the landing page route
src/components/landing/Landing.tsx  the landing page content (edit the words at the top)
src/app/(app)/home/page.tsx         Home: greeting, post box, feed
src/app/(app)/profile/page.tsx      your profile
src/components/FeedProvider.tsx     keeps the feed in memory (saves reads)
src/components/Composer.tsx         the post box
src/components/PostCard.tsx         one post
src/components/TreeProgress.tsx     the tree in its gold ring
src/components/EditProfileForm.tsx  edit name and bio
src/lib/postRepo.ts                 reading and writing posts
src/lib/ranks.ts                    Kouhai / Senpai / Sensei and progress
src/lib/validators.ts               now includes password strength
```

## What's next (step 3)
Following people (so Home becomes "people you follow"), other people's profile pages, reactions (Sugoi!, Kawaii,
Nani?!) and comments. Then Trees, and photo upload with compression (that needs Firebase's paid plan).
