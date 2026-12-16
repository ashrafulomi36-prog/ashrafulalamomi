"use client";

export default function ControlRoomError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const msg = error.message || "";
  const grants = /42501|permission denied/i.test(msg);
  return (
    <div className="mx-auto max-w-xl rounded-xl border border-line p-6">
      <h1 className="text-lg font-semibold">This page could not load</h1>
      <p className="mt-2 text-sm text-muted">
        {grants
          ? "The database refused access (permission denied). Run supabase/setup.sql (or supabase/migrations/20260101000004_grants.sql) in the Supabase SQL Editor, then reload."
          : "A database or server error occurred. Check that supabase/setup.sql was run and that your email is in owner_allowlist (supabase/owner.sql)."}
      </p>
      {process.env.NODE_ENV !== "production" && <pre className="mt-3 overflow-auto text-xs">{msg}</pre>}
      {error.digest && <p className="mt-2 text-xs text-muted">Reference: {error.digest}</p>}
      <button type="button" className="btn btn-sm mt-4" onClick={reset}>Try again</button>
    </div>
  );
}
