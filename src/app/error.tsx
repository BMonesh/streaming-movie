"use client";

import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-24 text-center">
      <h1 className="text-xl font-bold text-white">Something went wrong</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-white/50">
        {error.message || "An unexpected error occurred."}
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <button
          onClick={reset}
          className="rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
        >
          Try again
        </button>
        <Link
          href="/"
          className="rounded-lg bg-surface-muted px-5 py-2.5 text-sm font-bold text-white ring-1 ring-white/10"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
