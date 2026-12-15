import { revalidatePath, revalidateTag } from "next/cache";
import { MongoServerError, type Filter } from "mongodb";
import { requireAdmin, apiError, HttpError } from "@/lib/admin";
import { editorialSchema } from "@/lib/editorial-schema";
import {
  editorial,
  serializeEditorial,
  saveEditorial,
  deleteEditorial,
} from "@/lib/editorial-store";
import type { EditorialDocument } from "@/lib/editorial-store";

export const runtime = "nodejs";
function refresh() {
  revalidateTag("editorial", { expire: 0 });
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/admin");
}
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const params = new URL(request.url).searchParams;
    const kind = params.get("kind");
    if (kind !== "review" && kind !== "blog")
      throw new HttpError(400, "Choose reviews or blogs.");
    const q = (params.get("q") || "").trim().slice(0, 100);
    const regex = {
      $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      $options: "i",
    };
    const requestedPage = Number(params.get("page") || 1);
    const page = Number.isInteger(requestedPage)
      ? Math.max(1, Math.min(10000, requestedPage))
      : 1;
    const filter: Filter<EditorialDocument> = {
      kind,
      ...(q
        ? {
            $or: [
              { title: regex },
              { description: regex },
              { category: regex },
            ],
          }
        : {}),
    };
    const [docs, total] = await Promise.all([
      editorial()
        .find(filter)
        .sort({ order: 1, _id: 1 })
        .skip((page - 1) * 12)
        .limit(12)
        .toArray(),
      editorial().countDocuments(filter),
    ]);
    return Response.json(
      { items: docs.map(serializeEditorial), total, page },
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
    const parsed = editorialSchema.safeParse(body);
    if (!parsed.success)
      throw new HttpError(400, parsed.error.issues[0].message);
    if (
      body.id !== undefined &&
      (typeof body.id !== "string" || !/^[a-f\d]{24}$/i.test(body.id))
    )
      throw new HttpError(400, "Invalid item ID.");
    const id = await saveEditorial(parsed.data, body.id);
    refresh();
    return Response.json({ id });
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000)
      return Response.json(
        { error: "This blog URL is already used. Choose another slug." },
        { status: 409 },
      );
    return apiError(error);
  }
}
export async function DELETE(request: Request) {
  try {
    await requireAdmin(request);
    const { id } = await request.json();
    if (typeof id !== "string" || !/^[a-f\d]{24}$/i.test(id))
      throw new HttpError(400, "Invalid item ID.");
    await deleteEditorial(id);
    refresh();
    return Response.json({ ok: true });
  } catch (error) {
    return apiError(error);
  }
}
