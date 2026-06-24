import type { MediaType } from "@/types/tmdb";

// ---------------------------------------------------------------------------
// Central config. Keeps env-var access in one place so the rest of the app
// never reads process.env directly.
// ---------------------------------------------------------------------------

/** TMDB image CDN. Sizes are TMDB's documented presets. */
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const imageUrl = (
  path: string | null | undefined,
  size: "w200" | "w300" | "w500" | "w780" | "w1280" | "original" = "w500"
): string | null => (path ? `${TMDB_IMAGE_BASE}/${size}${path}` : null);

// ---------------------------------------------------------------------------
// Video player providers — ordered fallback array.
//
// Supports up to 3 priority layers per media type via env vars:
//   NEXT_PUBLIC_PLAYER_MOVIE_BASE_1 / _2 / _3
//   NEXT_PUBLIC_PLAYER_SERIES_BASE_1 / _2 / _3
//
// IMPORTANT: Next.js inlines NEXT_PUBLIC_* vars at build time only when they
// are referenced *statically*. We therefore CANNOT index them dynamically
// (e.g. process.env[`..._${i}`]) — each slot must be named literally below,
// then compacted into an array. The legacy single-name vars are honoured as
// slot 1 so existing .env.local files keep working.
// ---------------------------------------------------------------------------

const DEFAULT_MOVIE_BASE = "https://vidking.net/embed/movie";
const DEFAULT_SERIES_BASE = "https://vidking.net/embed/tv";

/** Drop empty/whitespace-only values and trim the survivors, preserving order. */
function compact(...values: (string | undefined)[]): string[] {
  return values
    .map((v) => v?.trim())
    .filter((v): v is string => !!v && v.length > 0);
}

const MOVIE_BASES = compact(
  process.env.NEXT_PUBLIC_PLAYER_MOVIE_BASE_1 ??
    process.env.NEXT_PUBLIC_PLAYER_MOVIE_BASE,
  process.env.NEXT_PUBLIC_PLAYER_MOVIE_BASE_2,
  process.env.NEXT_PUBLIC_PLAYER_MOVIE_BASE_3
);

const SERIES_BASES = compact(
  process.env.NEXT_PUBLIC_PLAYER_SERIES_BASE_1 ??
    process.env.NEXT_PUBLIC_PLAYER_SERIES_BASE,
  process.env.NEXT_PUBLIC_PLAYER_SERIES_BASE_2,
  process.env.NEXT_PUBLIC_PLAYER_SERIES_BASE_3
);

/** Ordered provider bases for movies (index 0 = primary). Always ≥ 1 entry. */
export const MOVIE_PROVIDERS: readonly string[] = MOVIE_BASES.length
  ? MOVIE_BASES
  : [DEFAULT_MOVIE_BASE];

/** Ordered provider bases for series (index 0 = primary). Always ≥ 1 entry. */
export const SERIES_PROVIDERS: readonly string[] = SERIES_BASES.length
  ? SERIES_BASES
  : [DEFAULT_SERIES_BASE];

/** How many providers are configured for a media type (drives the UI tabs). */
export function providerCount(mediaType: MediaType): number {
  return mediaType === "movie"
    ? MOVIE_PROVIDERS.length
    : SERIES_PROVIDERS.length;
}

/** Clamp an arbitrary index into the valid provider range for a media type. */
function safeIndex(providers: readonly string[], providerIndex: number): number {
  if (!Number.isInteger(providerIndex)) return 0;
  if (providerIndex < 0) return 0;
  if (providerIndex > providers.length - 1) return providers.length - 1;
  return providerIndex;
}

/**
 * Build the iframe `src` for a movie from the chosen fallback provider.
 *   buildMovieEmbedUrl(123)    -> {MOVIE_PROVIDERS[0]}/123
 *   buildMovieEmbedUrl(123, 1) -> {MOVIE_PROVIDERS[1]}/123
 */
export function buildMovieEmbedUrl(
  tmdbId: number | string,
  providerIndex = 0
): string {
  const base = MOVIE_PROVIDERS[safeIndex(MOVIE_PROVIDERS, providerIndex)];
  return `${base}/${tmdbId}`;
}

/**
 * Build the iframe `src` for a series episode from the chosen fallback provider.
 *   buildSeriesEmbedUrl(123, 1, 2)    -> {SERIES_PROVIDERS[0]}/123/1/2
 *   buildSeriesEmbedUrl(123, 1, 2, 1) -> {SERIES_PROVIDERS[1]}/123/1/2
 */
export function buildSeriesEmbedUrl(
  tmdbId: number | string,
  season: number | string,
  episode: number | string,
  providerIndex = 0
): string {
  const base = SERIES_PROVIDERS[safeIndex(SERIES_PROVIDERS, providerIndex)];
  return `${base}/${tmdbId}/${season}/${episode}`;
}
