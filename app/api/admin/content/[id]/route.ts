import { ObjectId } from "mongodb";
import { apiError, HttpError, requireAdmin } from "@/lib/admin";
import { contents, serializeContent } from "@/lib/content-store";
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    if (!/^[a-f\d]{24}$/i.test(id))
      throw new HttpError(400, "Invalid content ID.");
    const item = await contents().findOne({ _id: new ObjectId(id) });
    if (!item) throw new HttpError(404, "Content not found.");
    return Response.json(serializeContent(item), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return apiError(error);
  }
}
