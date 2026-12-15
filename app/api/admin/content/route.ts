import { revalidatePath, revalidateTag } from "next/cache";
import { apiError, HttpError, requireAdmin } from "@/lib/admin";
import {
  contents,
  deleteContent,
  saveContent,
  serializeContent,
} from "@/lib/content-store";
import { contentSchema } from "@/lib/content-schema";
import { contentSearch } from "@/lib/reel-search";

export const runtime = "nodejs";
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const params = new URL(request.url).searchParams;
    const kind: "gallery" | "reel" =
      params.get("kind") === "gallery" ? "gallery" : "reel";
    const q = (params.get("q") || "").slice(0, 100).trim();
    const category = params.get("category");
    const parsedPage = Number(params.get("page") || 1);
    const page = Number.isInteger(parsedPage)
      ? Math.max(1, Math.min(10000, parsedPage))
      : 1;
    const filter = {
      kind,
      ...(category ? { category } : {}),
      ...(q
        ? {
            $and: contentSearch(q),
          }
        : {}),
    };
    const [docs, total, categories] = await Promise.all([
      contents()
        .find(filter)
        .sort({ order: 1, _id: 1 })
        .skip((page - 1) * 12)
        .limit(12)
        .toArray(),
      contents().countDocuments(filter),
      contents().distinct("category", { kind }),
    ]);
    return Response.json(
      { items: docs.map(serializeContent), total, page, categories },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const body = await request.json();
    const parsed = contentSchema.safeParse(body);
    if (!parsed.success)
      return Response.json(
        {
          error: parsed.error.issues[0].message,
          fields: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    if (
      body.id &&
      (typeof body.id !== "string" || !/^[a-f\d]{24}$/i.test(body.id))
    )
      throw new HttpError(400, "Invalid content ID.");
    const id = await saveContent(parsed.data, body.id);
    revalidateTag("portfolio", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath("/admin");
    return Response.json({ id });
  } catch (error) {
    return apiError(error);
  }
}
export async function DELETE(request: Request) {
  try {
    await requireAdmin(request);
    const { id } = await request.json();
    if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id))
      throw new HttpError(400, "Invalid content ID.");
    await deleteContent(id);
    revalidateTag("portfolio", { expire: 0 });
    revalidatePath("/");
    revalidatePath("/work");
    revalidatePath("/admin");
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
