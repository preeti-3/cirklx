"use client";
export default function AdminError({ reset }: { reset: () => void }) {
  return (
    <section className="admin-panel">
      <h1>Unable to load the studio</h1>
      <p>Please check the connection and try again.</p>
      <button className="admin-primary" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
