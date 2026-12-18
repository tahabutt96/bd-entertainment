/**
 * Fill these in after creating your Firebase project and Cloudinary account
 * (see README). These values are public by design — security comes from
 * firestore.rules and the Cloudinary upload preset limits.
 *
 * While firebaseConfig.apiKey is empty the site runs in DEMO mode with
 * sample data and a pretend admin user, so you can click around.
 */
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

export const COMPANY_DOMAIN = "bit-development.dev";

export const CLOUDINARY = {
  cloudName: "",
  uploadPreset: "",
  folder: "bd-entertainment",
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const DEFAULT_MONTHLY_AMOUNT = 200;

export const DEFAULT_QR_CODES = [
  { label: "JazzCash", imageUrl: "./qr/jazzcash.png" },
  { label: "Easypaisa", imageUrl: "./qr/easypaisa.png" },
];

export const DEMO = !firebaseConfig.apiKey;
