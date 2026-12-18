import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext, type AuthState } from "./AuthProvider";
import { RequireAuth } from "./RequireAuth";
import type { UserDoc } from "../types";

const base: UserDoc = { uid: "u1", name: "Ali", email: "ali@gmail.com", role: "member", status: "approved", createdAt: 0 };

function renderAt(auth: Partial<AuthState>, admin = false) {
  const value: AuthState = {
    account: { uid: "u1", email: "ali@gmail.com", name: "Ali", photoUrl: undefined, verified: true },
    user: base,
    loading: false,
    error: null,
    isAdmin: false,
    signIn: async () => {},
    signOut: async () => {},
    refresh: async () => {},
    signInWithEmail: async () => null,
    signUpWithEmail: async () => null,
    resetPassword: async () => null,
    resendVerification: async () => null,
    checkVerified: async () => true,
    ...auth,
  };
  return render(
    <AuthContext.Provider value={value}>
      <MemoryRouter initialEntries={["/secret"]}>
        <Routes>
          <Route path="/secret" element={<RequireAuth admin={admin}><p>secret page</p></RequireAuth>} />
          <Route path="/signin" element={<p>sign in page</p>} />
          <Route path="/welcome" element={<p>welcome page</p>} />
          <Route path="/pending" element={<p>pending page</p>} />
          <Route path="/verify" element={<p>verify page</p>} />
          <Route path="/" element={<p>home page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("RequireAuth", () => {
  it("sends signed-out visitors to sign in", () => {
    renderAt({ account: null, user: null });
    expect(screen.getByText("sign in page")).toBeInTheDocument();
  });
  it("asks email sign-ups to confirm their address first", () => {
    renderAt({ account: { uid: "u1", email: "ali@outlook.com", name: "", verified: false }, user: null });
    expect(screen.getByText("verify page")).toBeInTheDocument();
  });
  it("sends new accounts without a profile to the welcome form", () => {
    renderAt({ user: null });
    expect(screen.getByText("welcome page")).toBeInTheDocument();
  });
  it("holds pending members on the waiting screen", () => {
    renderAt({ user: { ...base, status: "pending" } });
    expect(screen.getByText("pending page")).toBeInTheDocument();
  });
  it("holds rejected members on the waiting screen", () => {
    renderAt({ user: { ...base, status: "rejected" } });
    expect(screen.getByText("pending page")).toBeInTheDocument();
  });
  it("lets approved members through", () => {
    renderAt({});
    expect(screen.getByText("secret page")).toBeInTheDocument();
  });
  it("keeps members out of admin pages", () => {
    renderAt({}, true);
    expect(screen.getByText("home page")).toBeInTheDocument();
  });
  it("lets admins into admin pages", () => {
    renderAt({ isAdmin: true, user: { ...base, role: "admin" } }, true);
    expect(screen.getByText("secret page")).toBeInTheDocument();
  });
});
