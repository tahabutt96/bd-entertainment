# BD Entertainment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A staff-only BD Entertainment site (profiles, PKR 200 monthly contributions via QR, events + RSVP, past-event gallery, ideas, year in review) on GitHub Pages with Firebase (Spark) and Cloudinary.

**Architecture:** Static React SPA built by Vite and deployed by GitHub Actions to Pages. Firebase Auth (Google) + Firestore hold all data; security lives in `firestore.rules`. Images upload straight from the browser to a locked-down Cloudinary unsigned preset; only URLs are stored in Firestore. Pure logic lives in `src/lib/` and is unit-tested with Vitest.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS 3 (`darkMode: "class"`), React Router 6 (`HashRouter`), Firebase JS SDK 10+, Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-12-18-bd-entertainment-design.md`

## Global Constraints

- Free tiers only, no card: Firebase Spark (Auth + Firestore only — no Storage, no Functions), Cloudinary free.
- Any verified Google account may sign in. Company domain `bit-development.dev` (`COMPANY_DOMAIN` in `src/config.ts`) is auto-approved; all others start `status: "pending"` until an admin approves.
- Default monthly amount: `200` (PKR), admin-editable in `settings/app.monthlyAmount`.
- Month keys are `"YYYY-MM"` in Asia/Karachi time.
- Birthday shown to others as `"MM-DD"` only; full DOB only in `users/{uid}/private/profile`.
- Individual payments visible only to owner and admins; everyone sees `months/{YYYY-MM}` totals.
- Cloudinary preset: folder `bd-entertainment`, jpg/png/webp, max 5 MB; client rejects larger files before upload.
- Routes use `HashRouter`. Vite `base: "./"`.
- Brand: primary `#F04A36`, dark bg `#111317`, light bg `#F2F3F5`; logo from user-supplied assets in `public/brand/`.

## Review Focus

1. Gmail user signs in → profile created with `status "pending"`, sees the waiting screen, and cannot reach any other page; a company-email user lands on Home. (Task 3 test.)
2. User submits payment twice for the same month → second submit is blocked while one is `pending`/`confirmed` for that month. (Task 6 test on `canSubmitPayment`.)
3. Admin confirms, then rejects, the same payment → `months` total goes up then back down, never double-counts. (Task 6 test on `paymentTotalDelta`.)
4. Pasted YouTube URL in any common form (`youtu.be/ID`, `watch?v=ID&t=..`, `shorts/ID`, `embed/ID`) → embeds; anything else → validation error. (Task 2 test.)
5. Month boundary: payment made at 00:30 on the 1st in Karachi counts for the new month even though UTC is still the previous month. (Task 2 test.)

---

### Task 1: Scaffold, theme, layout, deploy workflow

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.js`, `postcss.config.js`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`
- Create: `src/theme/ThemeProvider.tsx`, `src/theme/theme.ts`, `src/components/Layout.tsx`, `src/components/ThemeToggle.tsx`
- Create: `public/brand/logo.png`, `public/brand/logo-mark.png` (copied from user's images), `public/favicon.png`
- Create: `.github/workflows/deploy.yml`, `.gitignore`
- Test: `src/theme/theme.test.ts`

**Interfaces:**
- Produces: `type ThemeMode = "light" | "dark" | "system"`; `resolveTheme(mode: ThemeMode, prefersDark: boolean): "light" | "dark"`; `useTheme(): { mode, setMode, resolved }`; `<Layout>` wrapping routed pages with header (logo, nav, ThemeToggle, avatar slot).

- [ ] **Step 1:** `npm create vite@latest . -- --template react-ts`, add tailwind, react-router-dom, firebase, vitest, @testing-library/react, jsdom. Set `base: "./"` and vitest `environment: "jsdom"`.
- [ ] **Step 2: Failing test** `theme.test.ts`: `resolveTheme("system", true) === "dark"`, `resolveTheme("system", false) === "light"`, `resolveTheme("light", true) === "light"`.
- [ ] **Step 3:** Run `npx vitest run src/theme` → FAIL.
- [ ] **Step 4:** Implement `theme.ts`; `ThemeProvider` stores mode in `localStorage["bd-theme"]`, toggles `dark` class on `<html>`.
- [ ] **Step 5:** Run `npx vitest run` → PASS; `npm run build` → succeeds.
- [ ] **Step 6:** `deploy.yml`: on push to `main`, `npm ci && npm test -- --run && npm run build`, `actions/upload-pages-artifact` with `dist`, `actions/deploy-pages`.
- [ ] **Step 7:** `git init`, commit "chore: scaffold app with theme and deploy workflow".

### Task 2: Pure helpers

**Files:**
- Create: `src/lib/dates.ts`, `src/lib/youtube.ts`, `src/lib/auth-rules.ts`, `src/lib/birthdays.ts`
- Test: `src/lib/*.test.ts`

**Interfaces:**
- Produces:
  - `monthKey(d: Date): string` (Asia/Karachi), `formatMonth(key: string): string` (`"December 2026"`)
  - `youtubeId(url: string): string | null`
  - `isCompanyEmail(email: string | null, domain: string): boolean`; `initialStatus(email: string | null, domain: string): "approved" | "pending"`
  - `birthdayKey(dob: string): string` (`"YYYY-MM-DD"` → `"MM-DD"`); `birthdaysInMonth<T extends {birthday?: string}>(users: T[], month: number): T[]` sorted by day

- [ ] **Step 1: Failing tests:**
  - `monthKey(new Date("2026-11-30T19:30:00Z")) === "2026-12"` (00:30 PKT Dec 1); `monthKey(new Date("2026-12-15T10:00:00Z")) === "2026-12"`
  - `youtubeId` returns `"dQw4w9WgXcQ"` for `https://youtu.be/dQw4w9WgXcQ`, `https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=10s`, `https://youtube.com/shorts/dQw4w9WgXcQ`, `https://www.youtube.com/embed/dQw4w9WgXcQ`; `null` for `https://vimeo.com/1`, `"hello"`
  - `isCompanyEmail("a@bit-development.dev", "bit-development.dev") === true`; false for `"a@gmail.com"`, `"a@evilbit-development.dev"`, `null`; case-insensitive `"A@Bit-Development.dev"` → true. `initialStatus("a@gmail.com", d) === "pending"`, company → `"approved"`
  - `birthdayKey("1995-03-07") === "03-07"`; `birthdaysInMonth` filters month 3, sorts by day
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement (use `Intl.DateTimeFormat` with `timeZone: "Asia/Karachi"`). **Step 4:** Run → PASS. **Step 5:** Commit "feat: date, youtube, email and birthday helpers".

### Task 3: Firebase, auth, onboarding

**Files:**
- Create: `src/config.ts`, `src/firebase.ts`, `src/types.ts`, `src/auth/AuthProvider.tsx`, `src/auth/RequireAuth.tsx`, `src/pages/SignIn.tsx`, `src/pages/CompleteProfile.tsx`, `src/pages/Profile.tsx`, `src/lib/cloudinary.ts`, `src/components/ImageUpload.tsx`
- Test: `src/auth/AuthProvider.test.tsx`, `src/lib/cloudinary.test.ts`

**Interfaces:**
- Consumes: `isCompanyEmail`, `initialStatus`, `birthdayKey`.
- Produces:
  - `config.ts`: `firebaseConfig`, `COMPANY_DOMAIN`, `CLOUDINARY = { cloudName, uploadPreset, folder: "bd-entertainment" }`, `MAX_UPLOAD_BYTES = 5 * 1024 * 1024`
  - `types.ts`: `UserDoc { uid, name, email, photoUrl?, birthday?, role: "member"|"admin", status: "pending"|"approved"|"rejected", createdAt }`, `EventDoc`, `MediaItem {type:"image"|"youtube"; url}`, `PaymentDoc`, `MonthDoc {collected, spent}`, `ExpenseDoc`, `IdeaDoc`, `SettingsDoc {monthlyAmount, qrCodes: {label, imageUrl}[]}` — fields exactly as in spec Data model.
  - `useAuth(): { user: UserDoc | null, loading, error: string | null, isAdmin: boolean, signIn(), signOut() }`
  - `<RequireAuth admin?>` — redirects to `/signin`, to `/welcome` if no `users/{uid}` doc, to `/pending` if status is not `approved`, to `/` if `admin` and not admin.
  - `src/pages/Pending.tsx` — "Waiting for admin approval" (or "Your request was declined") with sign-out.
  - `uploadImage(file: File, subfolder: string): Promise<string>` (returns `secure_url`; throws `"File too large (max 5 MB)"` / `"Only JPG, PNG or WebP images"` before any network call)
  - `<ImageUpload onUploaded(url) />`
- [ ] **Step 1: Failing tests:** RequireAuth with mocked auth: user with `status "pending"` → renders `/pending`; `"approved"` → renders child; admin route with member → redirects `/`. `uploadImage` with 6 MB file rejects without calling `fetch`; with `.gif` rejects.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. CompleteProfile writes `users/{uid}` (role `"member"`, `status: initialStatus(email)`, `birthday`) and `users/{uid}/private/profile` (`dob`) in a batch. SignIn page mirrors the banner (logo, ENTERTAINMENT, SPORTS · EVENTS · TEAM MOMENTS, circuit lines). **Step 4:** Run → PASS. **Step 5:** Commit "feat: google sign-in, onboarding and profile".

### Task 4: Events, RSVP, gallery, admin events

**Files:**
- Create: `src/data/events.ts`, `src/pages/Events.tsx`, `src/pages/EventDetail.tsx`, `src/components/Gallery.tsx`, `src/components/Lightbox.tsx`, `src/pages/admin/AdminEvents.tsx`
- Test: `src/data/events.test.ts`

**Interfaces:**
- Consumes: `youtubeId`, `uploadImage`, `useAuth`, types.
- Produces: `splitEvents(events: EventDoc[], now: Date): { upcoming: EventDoc[] (asc), past: EventDoc[] (desc) }`; `listEvents()`, `getEvent(id)`, `saveEvent(e)`, `deleteEvent(id)`, `setRsvp(eventId, status)`, `listRsvps(eventId)`.
- [ ] **Step 1: Failing test:** `splitEvents` puts an event dated today-later in upcoming, yesterday in past, ordering as above.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement; admin form adds photos (multi-upload) and YouTube links (rejects when `youtubeId` is null with "Not a YouTube link"). **Step 4:** PASS. **Step 5:** Commit "feat: events, rsvp and gallery".

### Task 5: Settings and QR codes

**Files:**
- Create: `src/data/settings.ts`, `src/pages/admin/AdminSettings.tsx`, `src/pages/admin/AdminMembers.tsx`
- **Interfaces:** Produces `useSettings(): SettingsDoc` (defaults `{monthlyAmount: 200, qrCodes: []}` when doc missing), `saveSettings(s)`, `setRole(uid, role)`, `setStatus(uid, status)`.
- [ ] Implement; admin can upload QR images with labels, change amount (positive integer), Members page: pending list first with Approve/Reject, then all members with promote/demote (cannot demote self); nav shows a pending-count badge. Commit "feat: admin settings and member approval".

### Task 6: Payments, totals, expenses

**Files:**
- Create: `src/lib/payments.ts`, `src/data/payments.ts`, `src/pages/Pay.tsx`, `src/pages/admin/AdminPayments.tsx`, `src/pages/admin/AdminExpenses.tsx`
- Test: `src/lib/payments.test.ts`

**Interfaces:**
- Consumes: `monthKey`, `useSettings`, `uploadImage`.
- Produces:
  - `canSubmitPayment(existing: PaymentDoc[], month: string): boolean` — false if any for `month` is `pending` or `confirmed`
  - `paymentTotalDelta(from: PaymentStatus, to: PaymentStatus, amount: number): number` — `+amount` entering `confirmed`, `-amount` leaving it, else 0
  - `unpaidMembers(users: UserDoc[], payments: PaymentDoc[], month: string): UserDoc[]` — approved users with no confirmed or pending payment that month
  - `submitPayment({txnId, screenshotUrl?})`, `reviewPayment(id, status)` (Firestore transaction updating payment and `months/{month}.collected` by delta), `addExpense(e)` / `deleteExpense(id)` (transaction on `months.spent`)
- [ ] **Step 1: Failing tests:** `canSubmitPayment` (pending → false, rejected → true, other month → true); `paymentTotalDelta("pending","confirmed",200) === 200`, `("confirmed","rejected",200) === -200`, `("pending","rejected",200) === 0`, `("confirmed","confirmed",200) === 0`; `unpaidMembers` excludes confirmed and pending, includes rejected, excludes users whose status is `pending`.
- [ ] **Step 2:** FAIL. **Step 3:** Implement; Pay page shows amount, QR codes, form (txnId required, screenshot optional), own history. Admin page: month picker, pending list with screenshot preview, confirm/reject, unpaid list, totals. **Step 4:** PASS. **Step 5:** Commit "feat: payments, totals and expenses".

### Task 7: Home, Ideas, Year in review

**Files:**
- Create: `src/pages/Home.tsx`, `src/pages/Ideas.tsx`, `src/pages/YearInReview.tsx`, `src/data/ideas.ts`, `src/lib/ideas.ts`
- Test: `src/lib/ideas.test.ts`
- **Interfaces:** Produces `sortIdeas(ideas: IdeaDoc[]): IdeaDoc[]` (votes desc, then newest); `toggleVote(ideaId, uid)` via `arrayUnion`/`arrayRemove`.
- [ ] **Step 1:** Failing test for `sortIdeas`. **Step 2:** FAIL. **Step 3:** Implement. Home: next event card, birthdays this month (`birthdaysInMonth`), month totals + balance, "Paid ✓ / Pay now" chip. Year in review: events in a year grouped by month with counts of events, photos, going-RSVPs. **Step 4:** PASS. **Step 5:** Commit "feat: home, ideas and year in review".

### Task 8: Security rules and README

**Files:**
- Create: `firestore.rules`, `firebase.json`, `README.md`
- [ ] Rules per spec Security: `isStaff()` = signed in, verified, and (email ends with `@bit-development.dev` or own user doc `status == "approved"`); user doc create requires `status` to match the email rule; users can never change own `status`; `isAdmin()` via `get(users/uid).data.role == "admin"`; users can create own doc only with `role == "member"` and never change `role`; `private/profile` owner+admin; payments create own with `status == "pending"` and `uid == request.auth.uid`, read own or admin, update admin only; `months`, `expenses`, `settings`, `events` write admin only, read staff; rsvps write own doc; ideas create by staff, update limited to `voters` field changes of own uid or by author/admin.
- [ ] README: the five one-time setup steps from the spec, with screenshots-free numbered instructions, plus how to deploy rules (`firebase deploy --only firestore:rules` or paste into console).
- [ ] Run `npm test -- --run` and `npm run build` → all pass. Commit "feat: firestore rules and setup guide".
