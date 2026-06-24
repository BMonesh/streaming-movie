// ---------------------------------------------------------------------------
// services/tmdbApi.ts
//
// Central, server-side TMDB client. EVERY call to The Movie Database goes
// through here so that:
//   1. The API key/token never leaves the server (these functions are meant to
//      be called from Server Components and Route Handlers only).
//   2. Caching, error handling, and the base URL live in exactly one place.
//
// Supports either the v3 API key (?api_key=) or the v4 Read Access Token
// (Authorization: Bearer). The v4 token wins if both are present.
// ---------------------------------------------------------------------------

import type {
  MediaSummary,
  MovieDetails,
  PaginatedResponse,
  SeasonDetails,
  TvDetails,
} from "@/types/tmdb";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const API_KEY = process.env.TMDB_API_KEY;
const ACCESS_TOKEN = process.env.TMDB_ACCESS_TOKEN;

/** Revalidate cached TMDB responses every hour by default. */
const DEFAULT_REVALIDATE = 60 * 60;

interface RequestOptions {
  /** Extra query params (the api_key is added automatically when needed). */
  params?: Record<string, string | number | undefined>;
  /** Next.js revalidation window in seconds. */
  revalidate?: number;
}

/**
 * Low-level fetch wrapper. Builds the URL, attaches auth, and normalizes
 * errors. Not exported — use the typed helpers below.
 */
async function tmdbFetch<T>(
  endpoint: string,
  { params = {}, revalidate = DEFAULT_REVALIDATE }: RequestOptions = {}
): Promise<T> {
  if (!API_KEY && !ACCESS_TOKEN) {
    throw new Error(
      "TMDB credentials missing. Set TMDB_ACCESS_TOKEN or TMDB_API_KEY in .env.local"
    );
  }

  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);

  // Always-on defaults.
  url.searchParams.set("language", "en-US");

  // v3 key goes in the query string; v4 token goes in the header.
  if (!ACCESS_TOKEN && API_KEY) {
    url.searchParams.set("api_key", API_KEY);
  }

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const headers: HeadersInit = { accept: "application/json" };
  if (ACCESS_TOKEN) {
    headers.Authorization = `Bearer ${ACCESS_TOKEN}`;
  }

  const res = await fetch(url, {
    headers,
    next: { revalidate },
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `TMDB request failed (${res.status} ${res.statusText}) for ${endpoint}${
        body ? ` — ${body}` : ""
      }`
    );
  }

  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Trending (Home page)
// ---------------------------------------------------------------------------

export function getTrendingMovies(
  window: "day" | "week" = "week"
): Promise<PaginatedResponse<MediaSummary>> {
  return tmdbFetch(`/trending/movie/${window}`);
}

export function getTrendingTv(
  window: "day" | "week" = "week"
): Promise<PaginatedResponse<MediaSummary>> {
  return tmdbFetch(`/trending/tv/${window}`);
}

export function getPopularMovies(): Promise<PaginatedResponse<MediaSummary>> {
  return tmdbFetch(`/movie/popular`);
}

export function getTopRatedTv(): Promise<PaginatedResponse<MediaSummary>> {
  return tmdbFetch(`/tv/top_rated`);
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

/** Multi-search: returns movies, tv, and people in one call. */
export function searchMulti(
  query: string,
  page = 1
): Promise<PaginatedResponse<MediaSummary>> {
  return tmdbFetch(`/search/multi`, {
    params: { query, page, include_adult: "false" },
    // Search results are user-driven and time-sensitive; cache only briefly.
    revalidate: 60,
  });
}

// ---------------------------------------------------------------------------
// Details (Details page)
// ---------------------------------------------------------------------------

export function getMovieDetails(id: number | string): Promise<MovieDetails> {
  return tmdbFetch(`/movie/${id}`);
}

export function getTvDetails(id: number | string): Promise<TvDetails> {
  return tmdbFetch(`/tv/${id}`);
}

/** Episodes for a single season (Details page season selector). */
export function getSeasonDetails(
  tvId: number | string,
  seasonNumber: number | string
): Promise<SeasonDetails> {
  return tmdbFetch(`/tv/${tvId}/season/${seasonNumber}`);
}

// ---------------------------------------------------------------------------
// Recommendations ("More Like This" on the Details pages)
// ---------------------------------------------------------------------------

export function getMovieRecommendations(
  id: number | string
): Promise<PaginatedResponse<MediaSummary>> {
  return tmdbFetch(`/movie/${id}/recommendations`);
}

export function getTvRecommendations(
  id: number | string
): Promise<PaginatedResponse<MediaSummary>> {
  return tmdbFetch(`/tv/${id}/recommendations`);
}
