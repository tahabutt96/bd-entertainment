import { authErrorMessage, fieldErrors } from "./email-auth";

const good = { email: "ali@bitdevglobal.com", password: "Cricket2026", confirm: "Cricket2026" };

describe("fieldErrors", () => {
  it("asks for an email", () => {
    expect(fieldErrors("signin", { ...good, email: "" }).email).toBe("Enter your email address.");
  });

  it("rejects badly formed emails", () => {
    for (const email of ["ali", "ali@", "@bitdevglobal.com", "ali@bitdevglobal", "ali @bitdevglobal.com", "ali@bitdevglobal..com"]) {
      expect(fieldErrors("signin", { ...good, email }).email).toBe("That doesn't look like an email address.");
    }
  });

  it("asks for a password", () => {
    expect(fieldErrors("signin", { ...good, password: "" }).password).toBe("Enter your password.");
  });

  it("does not judge password strength when signing in", () => {
    expect(fieldErrors("signin", { ...good, password: "short" })).toEqual({});
  });

  it("needs 8+ characters with a letter and a number for new accounts", () => {
    expect(fieldErrors("signup", { ...good, password: "Ab1", confirm: "Ab1" }).password).toBe("Use at least 8 characters.");
    expect(fieldErrors("signup", { ...good, password: "abcdefgh", confirm: "abcdefgh" }).password).toBe("Include at least one number.");
    expect(fieldErrors("signup", { ...good, password: "12345678", confirm: "12345678" }).password).toBe("Include at least one letter.");
  });

  it("needs the two passwords to match for new accounts", () => {
    expect(fieldErrors("signup", { ...good, confirm: "" }).confirm).toBe("Type your password again.");
    expect(fieldErrors("signup", { ...good, confirm: "Cricket2025" }).confirm).toBe("Passwords don't match.");
  });

  it("accepts good details, ignoring spaces around the email", () => {
    expect(fieldErrors("signup", { ...good, email: "  ali@bitdevglobal.com " })).toEqual({});
    expect(fieldErrors("signin", { email: "ali@gmail.com", password: "x", confirm: "" })).toEqual({});
  });
});

describe("authErrorMessage", () => {
  it("explains wrong email or password without saying which", () => {
    expect(authErrorMessage("auth/invalid-credential")).toBe("Wrong email or password.");
    expect(authErrorMessage("auth/wrong-password")).toBe("Wrong email or password.");
    expect(authErrorMessage("auth/user-not-found")).toBe("Wrong email or password.");
  });

  it("explains an email that already has an account", () => {
    expect(authErrorMessage("auth/email-already-in-use")).toMatch(/already has an account/);
  });

  it("explains the server-side password policy", () => {
    expect(authErrorMessage("auth/password-does-not-meet-requirements")).toBe("Use at least 8 characters, including a number.");
  });

  it("falls back to a generic message", () => {
    expect(authErrorMessage("auth/something-new")).toBe("Something went wrong. Please try again.");
    expect(authErrorMessage(undefined)).toBe("Something went wrong. Please try again.");
  });
});
