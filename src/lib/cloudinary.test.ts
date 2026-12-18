import { fullSize, uploadImage } from "./cloudinary";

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

describe("fullSize", () => {
  it("asks Google for a large profile picture instead of the 96px one", () => {
    expect(fullSize("https://lh3.googleusercontent.com/a/ACg8ocJ=s96-c")).toBe("https://lh3.googleusercontent.com/a/ACg8ocJ=s800-c");
  });
  it("leaves Cloudinary and other URLs alone", () => {
    const c = "https://res.cloudinary.com/x/image/upload/v1/a.png";
    expect(fullSize(c)).toBe(c);
    expect(fullSize("./qr/jazzcash.png")).toBe("./qr/jazzcash.png");
    expect(fullSize(undefined)).toBeUndefined();
  });
});
