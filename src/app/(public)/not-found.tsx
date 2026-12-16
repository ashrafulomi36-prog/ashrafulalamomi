import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section container-x text-center">
      <p className="eyebrow"><b>404</b>Page not found</p>
      <h1 className="h1 font-display mt-4">This page doesn’t exist.</h1>
      <p className="lead mx-auto mt-4">It may have been moved, unpublished or never existed.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn btn-primary">Back to home</Link>
        <Link href="/work" className="btn">View my work</Link>
      </div>
    </section>
  );
}
