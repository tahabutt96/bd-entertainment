/**
 * Fill these in after creating your Firebase project and Cloudinary account
 * (see README). These values are public by design — security comes from
 * firestore.rules and the Cloudinary upload preset limits.
 *
 * While firebaseConfig.apiKey is empty the site runs in DEMO mode with
 * sample data and a pretend admin user, so you can click around.
 */
export const firebaseConfig = {
  apiKey: "AIzaSyBD3NbGQSOofu51y0xrwcXxtzA2Z_unRvo",
  authDomain: "bd-entertainment-f233d.firebaseapp.com",
  projectId: "bd-entertainment-f233d",
  storageBucket: "bd-entertainment-f233d.firebasestorage.app",
  messagingSenderId: "223942223262",
  appId: "1:223942223262:web:c254658e9a65bac55e628f",
};

export const COMPANY_DOMAIN = "bit-development.dev";

/** Accounts that may skip date of birth (shared team accounts, not people). */
export const BIRTHDAY_OPTIONAL_EMAILS = ["bitdeventertainment@gmail.com"];

export const CLOUDINARY = {
  cloudName: "mla1nkzk",
  uploadPreset: "bd_entertainment_uploads",
  folder: "bd-entertainment",
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const DEFAULT_MONTHLY_AMOUNT = 200;

export const DEFAULT_QR_CODES = [
  { label: "JazzCash", imageUrl: "./qr/jazzcash.png" },
  { label: "Easypaisa", imageUrl: "./qr/easypaisa.png" },
];

export const DEMO = !firebaseConfig.apiKey;
