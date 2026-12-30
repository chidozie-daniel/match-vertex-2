import Link from "next/link";

export default function NotFound() {
  return (
    <div className="section-pad">
      <div className="container-mv max-w-lg">
        <h1 className="display mt-3 text-5xl text-text">Page not found</h1>
        <p className="mt-3 text-muted">
          The page you’re looking for doesn’t exist or has moved.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">
            Back to home
          </Link>
          <Link href="/predictions" className="btn btn-ghost">
            Today’s predictions
          </Link>
        </div>
      </div>
    </div>
  );
}
