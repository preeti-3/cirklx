import { apiError, requireAdmin } from "@/lib/admin";
export async function GET() {
  try {
    await requireAdmin();
    return Response.json(
      { ok: true },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return apiError(error);
  }
}
