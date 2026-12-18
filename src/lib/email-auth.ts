export type EmailMode = "signin" | "signup";

export const MIN_PASSWORD = 8;

export interface Credentials {
  email: string;
  password: string;
  /** Second password box; only used when creating an account. */
  confirm: string;
}

export type FieldErrors = Partial<Record<keyof Credentials, string>>;

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Checks the email form before calling Firebase. Empty object = all good. */
export function fieldErrors(mode: EmailMode, c: Credentials): FieldErrors {
  const out: FieldErrors = {};
  const email = c.email.trim();
  if (!email) out.email = "Enter your email address.";
  else if (!EMAIL.test(email)) out.email = "That doesn't look like an email address.";

  if (!c.password) out.password = "Enter your password.";
  else if (mode === "signup") {
    if (c.password.length < MIN_PASSWORD) out.password = `Use at least ${MIN_PASSWORD} characters.`;
    else if (!/[0-9]/.test(c.password)) out.password = "Include at least one number.";
    else if (!/[A-Za-z]/.test(c.password)) out.password = "Include at least one letter.";
  }

  if (mode === "signup") {
    if (!c.confirm) out.confirm = "Type your password again.";
    else if (c.confirm !== c.password) out.confirm = "Passwords don't match.";
  }
  return out;
}

/** Plain-language message for a Firebase Auth error code. */
export function authErrorMessage(code: string | undefined): string {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-login-credentials":
      return "Wrong email or password.";
    case "auth/email-already-in-use":
      return "That email already has an account. Sign in instead, or reset your password.";
    case "auth/invalid-email":
      return "Enter your email address.";
    case "auth/password-does-not-meet-requirements":
      return `Use at least ${MIN_PASSWORD} characters, including a number.`;
    case "auth/weak-password":
      return `Use at least ${MIN_PASSWORD} characters.`;
    case "auth/too-many-requests":
      return "Too many tries. Wait a few minutes and try again.";
    case "auth/network-request-failed":
      return "No connection. Check your internet and try again.";
    default:
      return "Something went wrong. Please try again.";
  }
}
