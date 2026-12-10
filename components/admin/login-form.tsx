"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
export function LoginForm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <form
      className="admin-form"
      onSubmit={async (event) => {
        event.preventDefault();
        setBusy(true);
        setError("");
        const form = new FormData(event.currentTarget);
        try {
          const result = await authClient.signIn.email({
            email: String(form.get("email")),
            password: String(form.get("password")),
          });
          if (result.error) {
            setError(result.error.message || "Unable to sign in.");
            setBusy(false);
          } else {
            const access = await fetch("/api/admin/session");
            if (!access.ok) {
              await authClient.signOut();
              setError("This account does not have administrator access.");
              setBusy(false);
              return;
            }
            router.push("/admin");
            router.refresh();
          }
        } catch {
          setError("Unable to connect. Please try again.");
          setBusy(false);
        }
      }}
    >
      <label>
        Email address
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      <button className="admin-primary" disabled={busy}>
        {busy ? "Signing in…" : "Sign in →"}
      </button>
    </form>
  );
}
