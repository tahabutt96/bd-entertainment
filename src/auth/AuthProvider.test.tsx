import { act, render, screen } from "@testing-library/react";

let authCb: ((u: unknown) => void) | null = null;
let resolveUser: ((u: unknown) => void) | null = null;

vi.mock("../config", async (orig) => ({ ...(await orig<object>()), DEMO: false }));
vi.mock("../firebase", () => ({ auth: () => ({}) }));
vi.mock("firebase/auth", () => ({
  onAuthStateChanged: (_a: unknown, cb: (u: unknown) => void) => { authCb = cb; return () => {}; },
  signOut: vi.fn(), signInWithPopup: vi.fn(), GoogleAuthProvider: class {},
}));
vi.mock("../data/api", () => ({ api: { getUser: () => new Promise((r) => { resolveUser = r; }), watch: () => () => {} } }));
vi.mock("../data/demoApi", () => ({ DEMO_UID: "demo" }));

import { AuthProvider, useAuth } from "./AuthProvider";

function Probe() {
  const { account, user, loading } = useAuth();
  return <p>{loading ? "loading" : account && !user ? "needs-profile" : account ? "ready" : "signed-out"}</p>;
}

it("stays loading while a returning user's profile is fetched (no setup-form flash)", async () => {
  render(<AuthProvider><Probe /></AuthProvider>);
  await act(async () => authCb!(null));
  expect(screen.getByText("signed-out")).toBeInTheDocument();
  await act(async () => authCb!({ uid: "u1", email: "a@bit-development.dev", emailVerified: true, displayName: "A" }));
  expect(screen.getByText("loading")).toBeInTheDocument();
  await act(async () => resolveUser!({ uid: "u1", name: "A", email: "a@bit-development.dev", role: "member", status: "approved", createdAt: 0 }));
  expect(screen.getByText("ready")).toBeInTheDocument();
});
