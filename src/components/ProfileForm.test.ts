import { validateProfile } from "./ProfileForm";
import { birthdayRequired } from "../lib/auth-rules";

describe("birthday requirement", () => {
  const optional = ["bitdeventertainment@gmail.com"];
  it("lets the shared admin account skip its birthday, ignoring case", () => {
    expect(birthdayRequired("BitDevEntertainment@gmail.com", optional)).toBe(false);
  });
  it("still asks everyone else", () => {
    expect(birthdayRequired("ali@gmail.com", optional)).toBe(true);
    expect(birthdayRequired(null, optional)).toBe(true);
  });
});

describe("validateProfile", () => {
  it("requires a date of birth by default", () => {
    expect(validateProfile({ name: "Ali Khan", dob: "" })).toBe("Please enter your date of birth.");
  });
  it("accepts no date of birth when it's optional", () => {
    expect(validateProfile({ name: "BitDev Entertainment", dob: "" }, { dobOptional: true })).toBeNull();
  });
  it("still checks a date that is given, even when optional", () => {
    expect(validateProfile({ name: "BitDev Entertainment", dob: "1900-01-01" }, { dobOptional: true })).toBe("That date of birth doesn't look right.");
  });
});
