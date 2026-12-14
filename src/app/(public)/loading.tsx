export default function Loading() {
  return (
    <div className="container-x section" aria-busy="true" aria-live="polite">
      <div className="h-4 w-32 animate-pulse rounded bg-surface2" />
      <div className="mt-6 h-16 max-w-3xl animate-pulse rounded bg-surface2" />
      <div className="mt-4 h-5 max-w-xl animate-pulse rounded bg-surface2" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}
