import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, onAuthStateChanged, reload, sendEmailVerification,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut as fbSignOut, type User,
} from "firebase/auth";
import { DEMO } from "../config";
import { auth } from "../firebase";
import { api } from "../data/api";
import { DEMO_UID } from "../data/demoApi";
import type { UserDoc } from "../types";
import { authErrorMessage } from "../lib/email-auth";

/** The signed-in Google account (may not have a profile yet). */
export interface Account {
  uid: string;
  email: string | null;
  name: string;
  photoUrl?: string;
  /** False until an email/password user clicks the link in their inbox. */
  verified: boolean;
}

const toAccount = (u: User): Account => ({
  uid: u.uid, email: u.email, name: u.displayName ?? "", photoUrl: u.photoURL ?? undefined, verified: u.emailVerified,
});

export interface AuthState {
  account: Account | null;
  user: UserDoc | null;
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  signIn(): Promise<void>;
  /** Email/password: returns an error message, or null on success. */
  signInWithEmail(email: string, password: string): Promise<string | null>;
  signUpWithEmail(email: string, password: string): Promise<string | null>;
  resetPassword(email: string): Promise<string | null>;
  resendVerification(): Promise<string | null>;
  /** Re-reads the account after the user clicked the verification link. */
  checkVerified(): Promise<boolean>;
  signOut(): Promise<void>;
  refresh(): Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

/** Where Firebase's "Continue" button sends people after they use an email link: back to this site. */
const backToSite = (hash: string) => ({ url: `${window.location.origin}${window.location.pathname}${hash}` });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [user, setUser] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (acc: Account | null) => {
    setAccount(acc);
    if (!acc || !acc.verified) {
      setUser(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      setUser(await api.getUser(acc.uid));
      setError(null);
    } catch {
      setError("Couldn't load your profile. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (DEMO) {
      void load({ uid: DEMO_UID, email: "admin@bit-development.dev", name: "Demo Admin", verified: true });
      return;
    }
    return onAuthStateChanged(auth(), (u) => void load(u ? toAccount(u) : null));
  }, [load]);

  // Keep my own profile live: approval, removal or a role change shows up without a reload.
  const liveUid = account?.verified ? account.uid : null;
  useEffect(() => {
    if (!liveUid || DEMO) return;
    return api.watch({ kind: "user", uid: liveUid }, () => {
      api.getUser(liveUid).then(setUser).catch(() => {});
    });
  }, [liveUid]);

  const value: AuthState = {
    account,
    user,
    loading,
    error,
    isAdmin: user?.role === "admin" && user.status === "approved",
    async signIn() {
      if (DEMO) return;
      setError(null);
      try {
        await signInWithPopup(auth(), new GoogleAuthProvider());
      } catch (e) {
        const code = (e as { code?: string }).code;
        if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
          setError("Sign-in failed. Please try again.");
        }
      }
    },
    async signInWithEmail(email, password) {
      if (DEMO) return null;
      try {
        await signInWithEmailAndPassword(auth(), email.trim(), password);
        return null;
      } catch (e) {
        return authErrorMessage((e as { code?: string }).code);
      }
    },
    async signUpWithEmail(email, password) {
      if (DEMO) return null;
      try {
        const cred = await createUserWithEmailAndPassword(auth(), email.trim(), password);
        await sendEmailVerification(cred.user, backToSite("#/"));
        return null;
      } catch (e) {
        return authErrorMessage((e as { code?: string }).code);
      }
    },
    async resetPassword(email) {
      if (DEMO) return null;
      try {
        await sendPasswordResetEmail(auth(), email.trim(), backToSite("#/signin"));
        return null;
      } catch (e) {
        const code = (e as { code?: string }).code;
        // Don't reveal whether an account exists.
        return code === "auth/user-not-found" ? null : authErrorMessage(code);
      }
    },
    async resendVerification() {
      const u = DEMO ? null : auth().currentUser;
      if (!u) return null;
      try {
        await sendEmailVerification(u, backToSite("#/"));
        return null;
      } catch (e) {
        return authErrorMessage((e as { code?: string }).code);
      }
    },
    async checkVerified() {
      const u = DEMO ? null : auth().currentUser;
      if (!u) return false;
      await reload(u);
      // The ID token carries email_verified for the security rules: refresh it.
      await u.getIdToken(true);
      await load(toAccount(u));
      return u.emailVerified;
    },
    async signOut() {
      if (DEMO) return;
      await fbSignOut(auth());
    },
    async refresh() {
      await load(account);
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const c = useContext(AuthContext);
  if (!c) throw new Error("useAuth must be used inside AuthProvider");
  return c;
}
