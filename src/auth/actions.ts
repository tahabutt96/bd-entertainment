import { applyActionCode, confirmPasswordReset, reload, verifyPasswordResetCode } from "firebase/auth";
import { auth } from "../firebase";

/** Checks a reset link and returns the email it belongs to. */
export async function checkResetCode(code: string): Promise<string> {
  return verifyPasswordResetCode(auth(), code);
}

export async function setNewPassword(code: string, password: string): Promise<void> {
  await confirmPasswordReset(auth(), code, password);
}

/** Marks the email as verified; if that person is signed in here, refresh them so the site opens up. */
export async function verifyEmailCode(code: string): Promise<void> {
  await applyActionCode(auth(), code);
  const u = auth().currentUser;
  if (u) {
    await reload(u);
    await u.getIdToken(true);
  }
}
