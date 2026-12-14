"use client";

export default function PublicError({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="section container-x text-center">
      <p className="eyebrow"><b>Error</b>Something went wrong</p>
      <h1 className="h2 font-display mt-4">This page failed to load.</h1>
      <p className="lead mx-auto mt-4">Please try again. If it keeps happening, contact me directly.</p>
      <button className="btn btn-primary mt-8" onClick={reset}>Try again</button>
    </section>
  );
}
