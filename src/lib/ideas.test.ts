import { sortIdeas } from "./ideas";
import type { IdeaDoc } from "../types";

const idea = (id: string, votes: number, createdAt: number): IdeaDoc => ({
  id, title: id, description: "", createdBy: "u", createdByName: "U", voters: Array.from({ length: votes }, (_, i) => `v${i}`), createdAt,
});

describe("sortIdeas", () => {
  it("orders by votes, then newest", () => {
    const out = sortIdeas([idea("a", 1, 1), idea("b", 3, 1), idea("c", 1, 5)]);
    expect(out.map((i) => i.id)).toEqual(["b", "c", "a"]);
  });
});
