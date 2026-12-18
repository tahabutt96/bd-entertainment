export interface AuthActionLink {
  mode: string;
  code: string;
}

/**
 * Firebase email links point at our site with ?mode=…&oobCode=… added.
 * Returns what the link wants to do, or null on a normal visit.
 */
export function parseAuthAction(search: string): AuthActionLink | null {
  const q = new URLSearchParams(search);
  const mode = q.get("mode");
  const code = q.get("oobCode");
  return mode && code ? { mode, code } : null;
}
