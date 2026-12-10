import "server-only";
import { headers } from "next/headers";
import { getAuth } from "./auth";
import { database } from "./db";
import { ContentConflictError } from "./content-store";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function adminSession() {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const admin = await database()
    .collection("admins")
    .findOne({ userId: session.user.id });
  return admin ? session : null;
}
export async function requireAdmin(request?: Request) {
  if (
    !process.env.MONGODB_URI ||
    !process.env.BETTER_AUTH_SECRET ||
    !process.env.BETTER_AUTH_URL
  )
    throw new HttpError(503, "Content management setup is pending.");
  if (request && request.method !== "GET") {
    const origin = request.headers.get("origin");
    if (!origin || origin !== new URL(process.env.BETTER_AUTH_URL!).origin)
      throw new HttpError(403, "Invalid request origin.");
  }
  const session = await adminSession();
  if (!session) throw new HttpError(401, "Please sign in as an administrator.");
  return session;
}
export function apiError(error: unknown) {
  if (error instanceof ContentConflictError)
    return Response.json({ error: error.message }, { status: 409 });
  if (error instanceof HttpError)
    return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof SyntaxError)
    return Response.json({ error: "Invalid request." }, { status: 400 });
  console.error(
    "Admin request failed",
    error instanceof Error ? error.message : "Unknown error",
  );
  return Response.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 },
  );
}
