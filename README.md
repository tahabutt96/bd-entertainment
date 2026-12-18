# BD Entertainment

The Bit-Dev team's home for sports, events and team moments: profiles, the monthly PKR 200 contribution, upcoming events with RSVP, a gallery of past events, event ideas with voting, and a year-in-review page. Light and dark mode, phone-friendly.

Built with React + Vite, hosted free on **GitHub Pages**, with **Firebase** (free Spark plan, no card) for sign-in and the database and **Cloudinary** (free, no card) for photos.

## Try it locally

```bash
npm install
npm run dev
```

Open http://localhost:5173. Until Firebase is connected the site runs in **preview mode**: sample data, a pretend admin user, and nothing is saved.

```bash
npx vitest run     # tests
npm run build      # production build into dist/
```

## Going live: one-time setup (about 20 minutes)

### 1. Firebase (sign-in + database)
1. Go to https://console.firebase.google.com, then **Add project**. Name it e.g. `bd-entertainment` (Google Analytics is not needed).
2. **Build → Authentication → Get started → Google → Enable → Save.**
3. **Build → Firestore Database → Create database**. Pick location `asia-south1 (Mumbai)`, the closest to Karachi, and start in **production mode**.
4. **Firestore → Rules**: replace everything with the contents of [`firestore.rules`](firestore.rules), then click **Publish**.
5. **Project settings (gear) → General → Your apps → Web (`</>`)**. Register the app (no hosting) and copy the `firebaseConfig` values into `firebaseConfig` in [`src/config.ts`](src/config.ts).
6. **Authentication → Settings → Authorized domains → Add domain**: `YOUR-GITHUB-NAME.github.io`.

### 2. Cloudinary (photos)
1. Sign up at https://cloudinary.com (free plan). Copy your **Cloud name** from the dashboard.
2. **Settings → Upload → Upload presets → Add upload preset**:
   - Signing mode: **Unsigned**
   - Folder: `bd-entertainment`
   - Allowed formats: `jpg, png, webp`
   - Incoming transformation: `c_limit,w_1600` (keeps photos a sensible size)
3. Put the cloud name and preset name into `CLOUDINARY` in [`src/config.ts`](src/config.ts).

The site refuses files over 5 MB before uploading. To delete a photo for good, remove it in the Cloudinary **Media Library**. Removing it from an event only hides it on the site.

### 3. GitHub Pages (hosting)
1. Create a **public** repository on GitHub, e.g. `bd-entertainment`, and push this folder to its `main` branch.
2. Repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Every push to `main` now tests, builds and publishes the site to `https://YOUR-GITHUB-NAME.github.io/bd-entertainment/`.

### 4. Make yourself the first admin
1. Open the live site, sign in with Google and fill in your profile.
2. In Firebase **Firestore → Data → users → (your document)**, change `role` from `member` to `admin`.
3. Refresh the site. You'll now see **Admin** in your avatar menu, where you can make other admins.

## How it works

| Who | Can do |
| --- | --- |
| Anyone with a `@bit-development.dev` Google account | Joins instantly |
| Gmail accounts | Wait as **pending** until an admin approves them under Admin → Members |
| Members | Edit their profile, pay and report payments, RSVP, suggest and vote on ideas |
| Admins | Create events and galleries, confirm payments, record expenses, set the amount and QR codes, approve and remove members |

- **Payments:** members scan a QR code (JazzCash or Easypaisa), then tap **I've paid** and attach a screenshot of the payment (required). An admin confirms it, and the month's **Collected** total updates.
- **Privacy:** everyone sees monthly totals (collected, spent, balance) but never who paid what. Teammates see birthdays as day and month only; the full date of birth is visible only to the person and admins.
- **Security** is enforced by `firestore.rules`, not by the web page. If you change what the site saves, update the rules too.

## Where things live

```
src/config.ts          ← Firebase + Cloudinary settings, default QR codes
src/pages/             ← one file per screen (admin screens in pages/admin/)
src/data/              ← database access (firestoreApi) and preview data (demoApi)
src/lib/               ← small tested helpers (dates, payments, YouTube links…)
public/qr/             ← default payment QR codes
public/brand/          ← logos and banners
firestore.rules        ← database security
```
