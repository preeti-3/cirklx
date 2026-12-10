import { redirect } from "next/navigation";
import { adminSession } from "@/lib/admin";
import { AdminNavigation } from "@/components/admin/navigation";
export const dynamic = "force-dynamic";
export default async function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (
    !process.env.MONGODB_URI ||
    !process.env.BETTER_AUTH_SECRET ||
    !process.env.BETTER_AUTH_URL
  )
    redirect("/admin/login");
  const session = await adminSession();
  if (!session) redirect("/admin/login");
  return (
    <div className="admin-shell">
      <AdminNavigation name={session.user.name} />
      <main className="admin-main">{children}</main>
    </div>
  );
}
