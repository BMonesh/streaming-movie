"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, type FormEvent } from "react";

/**
 * Client-side search input. It does NOT call TMDB directly (the key is
 * server-side) — it navigates to /search?q=... where a Server Component does
 * the fetch. Keeps the API key off the browser.
 */
export function SearchBar() {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");

  // Keep the input in sync if the URL query changes (e.g. back/forward).
  useEffect(() => {
    setValue(params.get("q") ?? "");
  }, [params]);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const q = value.trim();
    if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <form onSubmit={onSubmit} role="search">
      <div className="flex items-center gap-2 rounded-full bg-white/[0.06] px-3.5 py-2 ring-1 ring-white/10 transition focus-within:bg-white/10 focus-within:ring-2 focus-within:ring-brand/60 hover:ring-white/20">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-4 w-4 shrink-0 text-mid"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Search movies & TV…"
          className="w-full bg-transparent text-sm text-hi placeholder:text-lo focus:outline-none"
          aria-label="Search movies and TV shows"
        />
      </div>
    </form>
  );
}
