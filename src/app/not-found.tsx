import Link from "next/link";

export default function RootNotFound() {
  return (
    <div className="container-x py-32 text-center">
      <p className="eyebrow"><b>404</b>Page not found</p>
      <h1 className="h1 font-display mt-4">This page doesn’t exist.</h1>
      <Link href="/" className="btn btn-primary mt-8">Back to home</Link>
    </div>
  );
}
