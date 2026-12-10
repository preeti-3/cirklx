import type { Metadata } from "next";
import "./admin.css";
export const metadata: Metadata = {
  title: "Content studio | CirklX",
  robots: { index: false, follow: false },
};
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="admin-root">{children}</div>;
}
