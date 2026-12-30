"use client";

import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="section-pad">
      <div className="container-mv max-w-lg">
        <h1 className="display mt-3 text-4xl text-text">
          We couldn’t load this page
        </h1>
        <p className="mt-3 text-muted">
          Please try again. If the problem persists, reach out on our Contact
          page with the page you were viewing.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
