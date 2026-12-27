import { MAX_IMAGE_SIZE } from "./image-validation";

export const SESSION_EXPIRED = "Your session has expired. Sign in again in a new tab, then retry here. Your edits are still on this page.";

// Uploads from the admin browser and returns the hosted image address.
export async function uploadImage(file: File): Promise<string> {
  if (file.size > MAX_IMAGE_SIZE) throw new Error("Choose an image smaller than 5 MB");
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/admin/upload", { method: "POST", body });
  const data = await response.json().catch(() => null);
  if (response.status === 401) throw new Error(SESSION_EXPIRED);
  if (!response.ok) throw new Error(data?.error || (response.status === 413 ? "This image is too large for the server. Choose a smaller one." : "Failed to upload image"));
  if (typeof data?.url !== "string" || !data.url.startsWith("https://res.cloudinary.com/")) throw new Error("The upload did not return a valid image URL. Please try again.");
  return data.url;
}
