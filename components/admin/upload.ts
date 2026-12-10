import type { Media } from "@/lib/content-schema";
export async function adminRequest<T>(
  url: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: { "Content-Type": "application/json", ...options?.headers },
  });
  const result = await response.json();
  if (!response.ok)
    throw new Error(result.error || "Request failed. Please try again.");
  return result;
}
export async function uploadFile(
  file: File,
  resourceType: "image" | "video",
  onProgress: (progress: number) => void,
): Promise<Media> {
  const sizeLimit = (resourceType === "image" ? 10 : 100) * 1024 * 1024;
  if (file.size > sizeLimit || !file.type.startsWith(`${resourceType}/`))
    throw new Error(
      `Choose ${resourceType === "image" ? "an image up to 10 MB" : "a video up to 100 MB"}.`,
    );
  const signed = await adminRequest<{
    params: Record<string, string | number | boolean>;
    signature: string;
    apiKey: string;
    cloudName: string;
  }>("/api/admin/uploads", {
    method: "POST",
    body: JSON.stringify({
      resourceType,
      size: file.size,
      extension: file.name.split(".").pop()?.toLowerCase(),
    }),
  });
  const form = new FormData();
  Object.entries(signed.params).forEach(([key, value]) =>
    form.append(key, String(value)),
  );
  form.append("signature", signed.signature);
  form.append("api_key", signed.apiKey);
  form.append("file", file);
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${signed.cloudName}/${resourceType}/upload`,
    );
    xhr.timeout = 10 * 60 * 1000;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable)
        onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onerror = () =>
      reject(new Error("Upload connection failed. Please try again."));
    xhr.ontimeout = () =>
      reject(new Error("Upload timed out. Please try again."));
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(
            new Error("Upload failed. Please check the file and try again."),
          );
    xhr.send(form);
  });
  return adminRequest<Media>("/api/admin/uploads", {
    method: "PUT",
    body: JSON.stringify({ publicId: signed.params.public_id, resourceType }),
  });
}
