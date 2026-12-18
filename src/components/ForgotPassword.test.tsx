import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { AuthContext, type AuthState } from "../auth/AuthProvider";
import { ForgotPassword } from "./ForgotPassword";

function setup(resetPassword: AuthState["resetPassword"], initialEmail = "") {
  const onClose = vi.fn();
  const value = { resetPassword } as unknown as AuthState;
  render(
    <AuthContext.Provider value={value}>
      <ForgotPassword open initialEmail={initialEmail} onClose={onClose} />
    </AuthContext.Provider>,
  );
  return { onClose };
}

describe("ForgotPassword dialog", () => {
  it("opens as its own dialog with the email from the sign-in form filled in", () => {
    setup(async () => null, "areeb@bitdevglobal.com");
    expect(screen.getByRole("dialog", { name: "Reset your password" })).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveValue("areeb@bitdevglobal.com");
  });

  it("checks the email before sending anything", async () => {
    const reset = vi.fn(async () => null);
    setup(reset);
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByText("Enter your email address.")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "not-an-email" } });
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    expect(await screen.findByText("That doesn't look like an email address.")).toBeInTheDocument();
    expect(reset).not.toHaveBeenCalled();
  });

  it("sends once, then shows a clear 'check your inbox' screen", async () => {
    let finish: (v: null) => void = () => {};
    const reset = vi.fn(() => new Promise<string | null>((r) => { finish = r; }));
    const { onClose } = setup(reset, "areeb@bitdevglobal.com");
    const send = screen.getByRole("button", { name: "Send reset link" });
    fireEvent.click(send);
    fireEvent.click(send);
    expect(reset).toHaveBeenCalledTimes(1);
    expect(reset).toHaveBeenCalledWith("areeb@bitdevglobal.com");
    finish(null);
    expect(await screen.findByText("Check your inbox")).toBeInTheDocument();
    expect(screen.getByText(/Junk/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Back to sign in" }));
    expect(onClose).toHaveBeenCalled();
  });

  it("shows the error and stays on the form when sending fails", async () => {
    setup(async () => "Too many tries. Wait a few minutes and try again.", "a@b.com");
    fireEvent.click(screen.getByRole("button", { name: "Send reset link" }));
    await waitFor(() => expect(screen.getByText("Too many tries. Wait a few minutes and try again.")).toBeInTheDocument());
    expect(screen.queryByText("Check your inbox")).toBeNull();
  });
});
