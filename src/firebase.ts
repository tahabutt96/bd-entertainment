import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { initializeFirestore, type Firestore } from "firebase/firestore";
import { DEMO, firebaseConfig } from "./config";

let app: FirebaseApp | undefined;
let _auth: Auth | undefined;
let _db: Firestore | undefined;

if (!DEMO) {
  app = initializeApp(firebaseConfig);
  _auth = getAuth(app);
  _db = initializeFirestore(app, { ignoreUndefinedProperties: true });
}

export function auth(): Auth {
  if (!_auth) throw new Error("Firebase is not configured");
  return _auth;
}
export function db(): Firestore {
  if (!_db) throw new Error("Firebase is not configured");
  return _db;
}
