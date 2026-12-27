"use client";

import React from "react";
import Link from "next/link";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="py-20">
      <div className="container-x max-w-xl text-center">
        <p className="eyebrow">Something went wrong</p>
        <h1 className="h-section mt-2">We couldn&apos;t load this page</h1>
        <p className="lead mt-3">
          Please try again, or return to the homepage to continue browsing SK Tapes.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={reset} className="btn btn-dark">
            Try again
          </button>
          <Link href="/" className="btn btn-outline">
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
