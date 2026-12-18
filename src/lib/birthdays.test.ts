import { birthdayKey, birthdaysInMonth } from "./birthdays";

describe("birthdayKey", () => {
  it("drops the year", () => {
    expect(birthdayKey("1995-03-07")).toBe("03-07");
  });
});

describe("birthdaysInMonth", () => {
  it("keeps the month's birthdays sorted by day", () => {
    const users = [
      { name: "A", birthday: "03-21" },
      { name: "B", birthday: "04-02" },
      { name: "C", birthday: "03-07" },
      { name: "D" },
    ];
    expect(birthdaysInMonth(users, 3).map((u) => u.name)).toEqual(["C", "A"]);
  });
});
