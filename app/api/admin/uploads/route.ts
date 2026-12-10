import { randomUUID } from "node:crypto";
import { apiError, HttpError, requireAdmin } from "@/lib/admin";
import { assets } from "@/lib/content-store";
import { mediaCloud, uploadFormats, uploadLimits } from "@/lib/cloudinary";

export const runtime = "nodejs";
export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const { resourceType, size, extension } = await request.json();
    if (resourceType !== "image" && resourceType !== "video")
      throw new HttpError(400, "Unsupported media type.");
    const type = resourceType as "image" | "video";
    if (
      !Number.isInteger(size) ||
      size <= 0 ||
      size > uploadLimits[type] ||
      !uploadFormats[type].includes(String(extension).toLowerCase())
    )
      throw new HttpError(400, "Invalid file type or size.");
    const preset =
      process.env[
        type === "image" ? "CLOUDINARY_IMAGE_PRESET" : "CLOUDINARY_VIDEO_PRESET"
      ];
    if (!preset) throw new HttpError(503, "Uploads are not configured yet.");
    const cloud = mediaCloud();
    const publicId = `cirklx/${randomUUID()}`;
    const params = {
      timestamp: Math.floor(Date.now() / 1000),
      public_id: publicId,
      upload_preset: preset,
      overwrite: false,
      allowed_formats: uploadFormats[type].join(","),
    };
    await assets().insertOne({
      _id: `${type}:${publicId}`,
      state: "pending",
      resourceType: type,
      createdAt: new Date(),
      touchedAt: new Date(),
    });
    return Response.json({
      params,
      signature: cloud.utils.api_sign_request(
        params,
        process.env.CLOUDINARY_API_SECRET!,
      ),
      apiKey: process.env.CLOUDINARY_API_KEY,
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    });
  } catch (error) {
    return apiError(error);
  }
}
export async function PUT(request: Request) {
  try {
    await requireAdmin(request);
    const { publicId, resourceType } = await request.json();
    if (
      typeof publicId !== "string" ||
      !/^cirklx\/[a-f0-9-]{36}$/.test(publicId) ||
      !["image", "video"].includes(resourceType)
    )
      throw new HttpError(400, "Invalid upload.");
    const type = resourceType as "image" | "video";
    const asset = await assets().findOne({
      _id: `${type}:${publicId}`,
      state: { $in: ["pending", "ready"] },
    });
    if (!asset) throw new HttpError(400, "Upload not found.");
    const verified = await mediaCloud().api.resource(publicId, {
      resource_type: type,
    });
    if (
      verified.bytes > uploadLimits[type] ||
      !uploadFormats[type].includes(verified.format)
    )
      throw new HttpError(400, "Uploaded file exceeds allowed limits.");
    const result = await assets().updateOne(
      { _id: asset._id, state: { $ne: "deleting" } },
      {
        $set: {
          state: "ready",
          url: verified.secure_url,
          touchedAt: new Date(),
        },
      },
    );
    if (!result.matchedCount)
      throw new HttpError(409, "Upload expired. Upload the file again.");
    return Response.json({
      url: verified.secure_url,
      publicId,
      resourceType: type,
    });
  } catch (error) {
    return apiError(error);
  }
}
