import { CLOUDINARY, MAX_UPLOAD_BYTES } from "../config";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export function validateImage(file: File): void {
  if (!ALLOWED.includes(file.type)) throw new Error("Only JPG, PNG or WebP images");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("File too large (max 5 MB)");
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read file"));
    r.readAsDataURL(file);
  });
}

/** Upload an image to Cloudinary and return its https URL. */
export async function uploadImage(file: File, subfolder: string): Promise<string> {
  validateImage(file);
  if (!CLOUDINARY.cloudName || !CLOUDINARY.uploadPreset) {
    // Demo mode: keep the image in the browser only.
    return readAsDataUrl(file);
  }
  const body = new FormData();
  body.append("file", file);
  body.append("upload_preset", CLOUDINARY.uploadPreset);
  body.append("folder", `${CLOUDINARY.folder}/${subfolder}`);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY.cloudName}/image/upload`, { method: "POST", body });
  if (!res.ok) throw new Error("Upload failed. Please try again.");
  const json = (await res.json()) as { secure_url: string };
  return json.secure_url;
}

/** Ask Cloudinary for a resized version of an uploaded image. */
export function sized(url: string | undefined, width: number): string | undefined {
  if (!url || !url.includes("res.cloudinary.com")) return url;
  return url.replace("/upload/", `/upload/c_limit,w_${width},q_auto,f_auto/`);
}

/** The biggest sensible version of a photo, for viewing full screen. Google avatars come at 96px by default. */
export function fullSize(url: string | undefined): string | undefined {
  if (!url) return url;
  if (url.includes("googleusercontent.com")) return url.replace(/=s\d+(-c)?$/, "=s800-c");
  return url;
}
