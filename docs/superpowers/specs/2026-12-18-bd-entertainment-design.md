# BD Entertainment — Design

_Date: 2026-12-18 · Status: draft, awaiting approval_

## Intent

Bit-Dev has started **BD Entertainment**, a staff fund and website to encourage the ~45 people in the Karachi office to enjoy life outside work and feel like a team (sports, events, team moments). Every staff member contributes a small monthly amount; the company funds on top. The site is where people join, pay, see what's coming up, and relive what the team has done.

Success: everyone has a profile, monthly payments are easy to make and easy for the admin to reconcile, and the past-events gallery makes people want to show up to the next one.

## Goals

- Staff-only site: sign in with Google using a company email **or a Gmail address**. Company-domain accounts are approved automatically; any other account waits as **pending** until an admin approves it.
- One-time profile: photo (optional), name, date of birth.
- Mandatory monthly contribution of **PKR 200** (admin can change the amount). Paid by scanning admin-uploaded QR codes (JazzCash / Easypaisa / bank).
- Payment self-report ("I've paid" + a **required** payment screenshot), admin confirms.
- Admin sees "not paid yet this month".
- Transparency: everyone sees monthly **totals** collected and spent — never per-person amounts.
- Upcoming events (admin-created) with RSVP (Going / Not going).
- Past events gallery: photos, YouTube links, grouped by event.
- Extras: birthdays-this-month strip, event ideas with upvotes, year-in-review page.
- Light and dark mode, Bit-Dev branding (red #F04A36-ish hexagon logo, charcoal dark / light grey backgrounds, "ENTERTAINMENT · SPORTS · EVENTS · TEAM MOMENTS").

## Non-goals

- No in-site payment processing (no Stripe/gateway). Money moves via QR outside the site.
- No public (non-staff) access.
- No video file hosting — videos are YouTube (unlisted is fine) links.
- No email/WhatsApp reminders in v1.

## Anti-goals

- Shaming people: individual payment status is visible only to that person and admins.
- Any cost or credit card requirement: everything must run on free tiers with no card on file.
- Exposing birth years to other staff.

## Constraints

- Hosting: **GitHub Pages** (static).
- Backend: **Firebase Spark (free) plan** — Authentication (Google) + Cloud Firestore. No Cloud Functions, no Firebase Storage (both need a card).
- Images: **Cloudinary free tier**, no card.
- GitHub CLI is not installed on the developer machine; repo creation may be done by the user in the browser or after installing `gh`.

## Approaches considered

**Front end**
- **React + Vite, deployed by GitHub Actions — chosen.** ~10 screens incl. admin, auth gating and theming; components keep it maintainable for the team.
- Plain HTML/JS — rejected: admin screens and auth checks get messy without structure.

**Image storage**
- Firebase Storage — rejected: requires the pay-as-you-go plan with a card; the company can't add one.
- **Cloudinary free tier (unsigned upload preset) — chosen.** No card; automatic resizing. Trade-off: unsigned uploads can be made by anyone who knows the preset name, so the preset is locked down (see Security).
- Base64 images inside Firestore — rejected: 1 MB document limit, slow galleries.

## Design

### Stack
React 18 + Vite + TypeScript, Tailwind CSS (class-based dark mode), React Router **HashRouter** (GitHub Pages has no SPA fallback), Firebase JS SDK v10+ (auth, firestore). Deployed with the official GitHub Pages Actions workflow on push to `main`.

### Screens
Staff:
1. **Sign in** — branded landing (matches the banner design), "Sign in with Google". After completing their profile, non-company accounts see a "Waiting for admin approval" screen until approved.
2. **Complete profile** (first sign-in only) — photo upload, name (prefilled from Google), email (locked), date of birth.
3. **Home** — next upcoming event, birthdays this month, this month's fund totals (collected / spent / balance), "Pay for this month" status chip.
4. **Pay** — monthly amount, QR codes, "I've paid" form (payment screenshot, required), own payment history.
5. **Events** — upcoming (with RSVP) and past (cards → event page).
6. **Event page** — details, RSVP list (names + photos), gallery (photos lightbox, YouTube embeds).
7. **Ideas** — suggest an event, upvote others.
8. **Year in review** — counts (events, photos, attendees), highlights per month.
9. **Profile** — edit own photo/name/DOB.

Admin (same app, admin-only routes):
10. **Admin › Payments** — month selector; pending list to confirm/reject; "not paid yet" list; totals.
11. **Admin › Events** — create/edit/delete events, upload photos, add YouTube links, mark as past.
12. **Admin › Expenses** — record spending per month (amount, note, optional event).
13. **Admin › Members** — approve/reject pending sign-ups, promote/demote admins.
14. **Admin › Settings** — monthly amount, QR code images + labels.

Header: logo, nav, theme toggle (light/dark/system, saved in localStorage), avatar menu.

### Data model (Firestore)
- `users/{uid}` — `name, email, photoUrl, birthday ("MM-DD"), role ("member"|"admin"), status ("pending"|"approved"|"rejected"), createdAt`. Readable by approved staff (a pending user can read only their own). Unpaid lists and birthdays include approved users only.
- `users/{uid}/private/profile` — `dob ("YYYY-MM-DD")`. Readable only by owner and admins.
- `events/{id}` — `title, description, date, location, coverUrl, media: [{type:"image"|"youtube", url}], createdBy, createdAt`. "Upcoming" vs "past" derived from `date`.
- `events/{id}/rsvps/{uid}` — `status ("going"|"not_going"), name, photoUrl`.
- `payments/{id}` — `uid, name, month ("YYYY-MM"), amount, screenshotUrl (required), status ("pending"|"confirmed"|"rejected"), createdAt, reviewedBy`.
- `months/{YYYY-MM}` — `collected, spent` totals; written by admins only (updated in the same transaction as confirming a payment or adding an expense). Readable by all staff.
- `expenses/{id}` — `month, amount, note, eventId?`. Admin only.
- `ideas/{id}` — `title, description, createdBy, voters: [uid], createdAt`.
- `settings/app` — `monthlyAmount (200), qrCodes: [{label, imageUrl}], companyDomain`.

### Security
- Every read/write requires a signed-in Google account with `email_verified == true`.
- "Approved staff" = email ends with the company domain, **or** `users/{uid}.status == "approved"`. Only approved staff can read or write anything beyond their own user doc.
- A new user may create their own doc only with `role == "member"` and `status == "approved"` if their email is company-domain, otherwise `status == "pending"`. Users can never change their own `role` or `status`.
- Admin = `users/{uid}.role == "admin"`. First admin is set by hand in the Firebase console.
- Payments: a member can create their own (status must be `pending`) and read their own; admins read/update all.
- Cloudinary unsigned preset restricted to: one folder (`bd-entertainment/`), images only (jpg/png/webp), max 5 MB, incoming transformation to max 1600 px. Deleting images is done from the Cloudinary console (unsigned uploads can't delete); removing from the site just drops the reference.
- Firebase web config and Cloudinary cloud name/preset are public by design; kept in a `src/config.ts`.

### Setup the user does once (documented in README)
1. Create Firebase project (Spark plan), enable Google sign-in and Firestore, paste web config.
2. Add the GitHub Pages domain to Firebase Auth "authorized domains".
3. Create Cloudinary account and an unsigned upload preset with the limits above.
4. Create GitHub repo, enable Pages → "GitHub Actions".
5. Sign in once, then set own `role` to `admin` in the Firestore console.

## Left to the builder
- Exact component structure, colours within the brand palette, animations.
- Image compression before upload (client-side resize is a nice-to-have).
- Empty states and loading skeletons.

## Calls I made (please check)
- Gmail sign-ups need admin approval; company emails are approved automatically.
- Hash URLs (`/#/events`) instead of clean URLs — needed for GitHub Pages.
- Birth year hidden from other staff; only day + month shown on the birthday strip.
- Payment amount is per-month and fixed by admin; overpayment/partial payments are just noted in the transaction ID field, not modelled.
- Totals are kept in a `months` document updated by admins, because Firestore rules wouldn't let members add up other people's payments.
