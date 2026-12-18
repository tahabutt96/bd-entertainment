import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { parseAuthAction } from "../lib/auth-action";

const actions = vi.hoisted(() => ({
  checkResetCode: vi.fn(async () => "areeb@bitdevglobal.com"),
  setNewPassword: vi.fn(async () => {}),
  verifyEmailCode: vi.fn(async () => {}),
}));
vi.mock("../auth/actions", () => actions);

import { AuthAction } from "./AuthAction";

beforeEach(() => Object.values(actions).forEach((f) => f.mockClear()));

describe("parseAuthAction", () => {
  it("reads the mode and code Firebase adds to our link", () => {
    expect(parseAuthAction("?mode=resetPassword&oobCode=ABC&apiKey=k&lang=en")).toEqual({ mode: "resetPassword", code: "ABC" });
    expect(parseAuthAction("?mode=verifyEmail&oobCode=XYZ")).toEqual({ mode: "verifyEmail", code: "XYZ" });
  });
  it("is null for normal visits", () => {
    expect(parseAuthAction("")).toBeNull();
    expect(parseAuthAction("?mode=resetPassword")).toBeNull();
    expect(parseAuthAction("?utm=x")).toBeNull();
  });
});

describe("AuthAction page", () => {
  it("reset link: shows who it's for, checks the new password, then saves it", async () => {
    render(<AuthAction action={{ mode: "resetPassword", code: "ABC" }} />);
    expect(await screen.findByText("areeb@bitdevglobal.com")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "short" } });
    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: "short" } });
    fireEvent.click(screen.getByRole("button", { name: "Save new password" }));
    expect(await screen.findByText("Use at least 8 characters.")).toBeInTheDocument();
    expect(actions.setNewPassword).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("New password"), { target: { value: "cricket2026" } });
    fireEvent.change(screen.getByLabelText("Confirm password"), { target: { value: "cricket2026" } });
    fireEvent.click(screen.getByRole("button", { name: "Save new password" }));
    expect(await screen.findByText("Password changed")).toBeInTheDocument();
    expect(actions.setNewPassword).toHaveBeenCalledWith("ABC", "cricket2026");
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", expect.stringContaining("#/signin"));
  });

  it("expired or used reset link: explains and offers a new one", async () => {
    actions.checkResetCode.mockRejectedValueOnce(Object.assign(new Error("x"), { code: "auth/expired-action-code" }));
    render(<AuthAction action={{ mode: "resetPassword", code: "OLD" }} />);
    expect(await screen.findByText("This link has expired or was already used")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to sign in" })).toBeInTheDocument();
  });

  it("verify link: confirms the email and lets you continue", async () => {
    render(<AuthAction action={{ mode: "verifyEmail", code: "XYZ" }} />);
    expect(await screen.findByText("Email verified")).toBeInTheDocument();
    expect(actions.verifyEmailCode).toHaveBeenCalledWith("XYZ");
    expect(screen.getByRole("link", { name: "Continue" })).toBeInTheDocument();
  });

  it("anything else gets a friendly 'not supported' message", async () => {
    render(<AuthAction action={{ mode: "recoverEmail", code: "Q" }} />);
    expect(await screen.findByText("This link can't be used here")).toBeInTheDocument();
  });
});
