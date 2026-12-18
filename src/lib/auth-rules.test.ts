import { isCompanyEmail, initialStatus } from "./auth-rules";

const d = "bit-development.dev";
describe("isCompanyEmail", () => {
  it("accepts the company domain, case-insensitively", () => {
    expect(isCompanyEmail("a@bit-development.dev", d)).toBe(true);
    expect(isCompanyEmail("A@Bit-Development.dev", d)).toBe(true);
  });
  it("rejects other domains and look-alikes", () => {
    expect(isCompanyEmail("a@gmail.com", d)).toBe(false);
    expect(isCompanyEmail("a@evilbit-development.dev", d)).toBe(false);
    expect(isCompanyEmail(null, d)).toBe(false);
  });
});

describe("initialStatus", () => {
  it("approves company emails and holds everyone else", () => {
    expect(initialStatus("a@bit-development.dev", d)).toBe("approved");
    expect(initialStatus("a@gmail.com", d)).toBe("pending");
  });
});
