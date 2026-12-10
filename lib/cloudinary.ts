import { v2 as cloudinary } from "cloudinary";
export function mediaCloud() {
  for (const name of [
    "CLOUDINARY_CLOUD_NAME",
    "CLOUDINARY_API_KEY",
    "CLOUDINARY_API_SECRET",
  ]) {
    if (!process.env[name])
      throw new Error(`Configure ${name} to upload media.`);
  }
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
  return cloudinary;
}
export const uploadLimits = {
  image: 10 * 1024 * 1024,
  video: 100 * 1024 * 1024,
};
export const uploadFormats = {
  image: ["jpg", "jpeg", "png", "webp", "avif"],
  video: ["mp4", "webm", "mov"],
};
