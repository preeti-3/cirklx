import Link from "next/link";
import { LoginForm } from "@/components/admin/login-form";
export const dynamic = "force-dynamic";
export default function LoginPage() {
  const configured = !!(
    process.env.MONGODB_URI &&
    process.env.BETTER_AUTH_SECRET &&
    process.env.BETTER_AUTH_URL
  );
  return (
    <main className="admin-login">
      <div className="admin-login-art">
        <Link href="/" className="admin-wordmark">
          Cirkl<span>X</span>
        </Link>
        <div>
          <p className="admin-eyebrow">THE CONTENT STUDIO</p>
          <h1>
            Great content.
            <br />
            <em>Your control.</em>
          </h1>
          <p>Keep your portfolio as fresh as your next idea.</p>
        </div>
        <p>REELS · GALLERY · CREATIVE WORK</p>
      </div>
      <section className="admin-login-form">
        <p className="admin-eyebrow">WELCOME BACK</p>
        <h2>Let’s make an impression.</h2>
        <p className="admin-muted">Sign in to manage your CirklX portfolio.</p>
        {configured ? (
          <LoginForm />
        ) : (
          <div className="admin-notice" role="status">
            Content studio setup is pending. Follow the admin setup guide to
            configure the database and authentication, then create the first
            admin account.
          </div>
        )}
        <Link href="/" className="admin-back">
          ← Back to website
        </Link>
      </section>
    </main>
  );
}
