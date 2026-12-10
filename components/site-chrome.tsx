"use client";
import { usePathname } from "next/navigation";
export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const admin = usePathname().startsWith("/admin");
  if (admin) return children;
  return (
    <>
      {header}
      <main>{children}</main>
      {footer}
    </>
  );
}
