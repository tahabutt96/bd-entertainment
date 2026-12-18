import { uploadImage } from "./cloudinary";

const file = (bytes: number, type: string) => new File([new Uint8Array(bytes)], "x", { type });

describe("uploadImage", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => vi.unstubAllGlobals());

  it("rejects files over 5 MB without uploading", async () => {
    await expect(uploadImage(file(6 * 1024 * 1024, "image/jpeg"), "events")).rejects.toThrow("File too large (max 5 MB)");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("rejects non-image formats without uploading", async () => {
    await expect(uploadImage(file(10, "image/gif"), "events")).rejects.toThrow("Only JPG, PNG or WebP images");
    expect(fetch).not.toHaveBeenCalled();
  });
});
