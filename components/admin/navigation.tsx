"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Film,
  Images,
  LayoutDashboard,
  ArrowUpRight,
  LogOut,
  BookOpen,
  MessageSquare,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export function AdminNavigation({ name }: { name: string }) {
  const router = useRouter();
  const path = usePathname();
  const [error, setError] = useState("");
  return (
    <aside className="admin-sidebar">
      <Link className="admin-wordmark" href="/admin">
        Cirkl<span>X</span>
      </Link>
      <p className="admin-eyebrow">CONTENT STUDIO</p>
      <nav aria-label="Admin navigation">
        {(
          [
            ["/admin", "Overview", LayoutDashboard],
            ["/admin/reels", "Reels", Film],
            ["/admin/gallery", "Gallery", Images],
            ["/admin/blogs", "Blogs", BookOpen],
            ["/admin/reviews", "Reviews", MessageSquare],
          ] as const
        ).map(([href, label, Icon]) => (
          <Link
            key={String(href)}
            href={String(href)}
            aria-current={path === href ? "page" : undefined}
          >
            <Icon size={19} />
            {String(label)}
          </Link>
        ))}
      </nav>
      <div className="admin-sidebar-bottom">
        <Link href="/" target="_blank">
          View website <ArrowUpRight size={17} />
        </Link>
        <div className="admin-account">
          <span className="admin-avatar">{name.slice(0, 1).toUpperCase()}</span>
          <span>
            {name}
            <small>Administrator</small>
          </span>
        </div>
        <button
          onClick={async () => {
            try {
              const result = await authClient.signOut();
              if (result.error) throw new Error();
              router.push("/admin/login");
              router.refresh();
            } catch {
              setError("Unable to sign out. Try again.");
            }
          }}
        >
          <LogOut size={17} /> Sign out
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
    </aside>
  );
}
