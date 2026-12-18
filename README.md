<p align="center">
  <img src="public/brand/logo-mark.png" alt="Bit-Dev logo" width="96" />
</p>

<h1 align="center">BD Entertainment</h1>

<p align="center">
  The Bit-Dev Karachi team's home for sports, events and team moments.<br />
  <a href="https://tahabutt96.github.io/bd-entertainment/"><b>Open the site → tahabutt96.github.io/bd-entertainment</b></a>
</p>

---

## What it does

- **Monthly contribution:** every member pays **PKR 200** a month. Scan the JazzCash or Easypaisa QR code, tap **I've paid** and attach a screenshot (required). An admin confirms it.
- **Fund totals:** everyone sees what was collected, spent and left each month, but never who paid what.
- **Events:** upcoming events with a countdown and RSVP. Past events keep their photos, videos and YouTube links.
- **Ideas:** suggest an event and vote for others' ideas.
- **Our Year:** a year-in-review page with events, photos and money spent on fun.
- **Birthdays:** teammates see your day and month only. Your full date of birth stays private.
- Light and dark mode, works on phones and desktops.

## Joining

1. Open the site and choose **Create account** (any email address) or **Continue with Google**.
2. With email, confirm the link sent to your inbox first.
3. Fill in your profile: name, date of birth and an optional photo.
4. `@bit-development.dev` accounts get in straight away. Everyone else waits until an admin approves them under **Admin → Members**.

## For admins

Admins see **Admin** in the header and can:

- confirm or reject payment screenshots (**Payments**)
- create events and add photos and videos afterwards (**Events**)
- record what the fund spent (**Expenses**)
- approve members and make other admins (**Members**)
- change the monthly amount and the QR codes (**Settings**)

The first admin is set by hand: in the Firebase console, open **Firestore → users → (the account)** and set `role` to `admin` and `status` to `approved`.

## How it's built

| Part | Service | Cost |
| --- | --- | --- |
| Website | React + Vite + Tailwind, hosted on **GitHub Pages** | Free |
| Sign-in and database | **Firebase** Authentication + Firestore (Spark plan, Mumbai region) | Free, no card |
| Photos | **Cloudinary** (unsigned upload preset, JPG/PNG/WebP, 5 MB max) | Free, no card |

Every push to `main` runs the tests, builds the site and publishes it with GitHub Actions ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).

**Security** lives in [`firestore.rules`](firestore.rules), not in the web page: members can only change their own profile, RSVP and vote; only admins can confirm payments or edit events; amounts and dates are checked by the database. If you change what the site saves, update and republish the rules in the Firebase console too.

The Firebase web config and the Cloudinary cloud name in [`src/config.ts`](src/config.ts) are meant to be public; they are not passwords.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:5173
npx vitest run     # tests
npm run build      # production build into dist/
```

To try it without touching real data, clear `firebaseConfig.apiKey` in `src/config.ts`: the site then runs in **preview mode** with sample data and saves nothing.

## Where things live

```
src/config.ts          Firebase + Cloudinary settings, monthly amount, QR codes
src/pages/             one file per screen (admin screens in pages/admin/)
src/auth/              sign-in, email confirmation, route guards
src/data/              database access (firestoreApi) and preview data (demoApi)
src/lib/               small tested helpers (validation, dates, payments, YouTube links)
public/brand/          logos and banners
public/qr/             default payment QR codes
firestore.rules        database security rules
```
