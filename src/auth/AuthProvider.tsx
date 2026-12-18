import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut as fbSignOut } from "firebase/auth";
import { DEMO } from "../config";
import { auth } from "../firebase";
import { api } from "../data/api";
import { DEMO_UID } from "../data/demoApi";
import type { UserDoc } from "../types";

/** The signed-in Google account (may not have a profile yet). */
export interface Account {
  uid: string;
  email: string | null;
  name: string;
  photoUrl?: string;
}

export interface AuthState {
  account: Account | null;
  user: UserDoc | null;
  loading: boolean;
  error: string | null;
  isAdmin: boolean;
  signIn(): Promise<void>;
  signOut(): Promise<void>;
  refresh(): Promise<void>;
}

export const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account | null>(null);
  const [user, setUser] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (acc: Account | null) => {
    setAccount(acc);
    if (!acc) {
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
      void load({ uid: DEMO_UID, email: "admin@bit-development.dev", name: "Demo Admin" });
      return;
    }
    return onAuthStateChanged(auth(), (u) => {
      if (u && !u.emailVerified) {
        setError("Please use a verified Google account.");
        void fbSignOut(auth());
        return;
      }
      void load(u ? { uid: u.uid, email: u.email, name: u.displayName ?? "", photoUrl: u.photoURL ?? undefined } : null);
    });
  }, [load]);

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
