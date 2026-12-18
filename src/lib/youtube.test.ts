import { youtubeId } from "./youtube";

describe("youtubeId", () => {
  const id = "dQw4w9WgXcQ";
  it.each([
    `https://youtu.be/${id}`,
    `https://www.youtube.com/watch?v=${id}&t=10s`,
    `https://youtube.com/shorts/${id}`,
    `https://www.youtube.com/embed/${id}`,
    `https://m.youtube.com/watch?v=${id}`,
    `www.youtube.com/watch?v=${id}`,
    `youtu.be/${id}`,
  ])("extracts the id from %s", (url) => {
    expect(youtubeId(url)).toBe(id);
  });
  it.each(["https://vimeo.com/1", "hello", ""])("rejects %s", (url) => {
    expect(youtubeId(url)).toBeNull();
  });
});
