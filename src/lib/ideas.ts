import type { IdeaDoc } from "../types";

export function sortIdeas(ideas: IdeaDoc[]): IdeaDoc[] {
  return [...ideas].sort((a, b) => b.voters.length - a.voters.length || b.createdAt - a.createdAt);
}
