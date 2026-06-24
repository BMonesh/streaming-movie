// ---------------------------------------------------------------------------
// Shared TMDB types. Only the fields this app actually uses are typed; TMDB
// responses contain many more, but keeping these lean makes intent clear.
// ---------------------------------------------------------------------------

export type MediaType = "movie" | "tv";

/** A single item as it appears in trending / search / list responses. */
export interface MediaSummary {
  id: number;
  /** TMDB returns `media_type` on multi-search & trending-all endpoints. */
  media_type?: MediaType | "person";
  title?: string; // movies
  name?: string; // tv
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string; // movies
  first_air_date?: string; // tv
}

export interface Genre {
  id: number;
  name: string;
}

export interface MovieDetails extends MediaSummary {
  runtime: number | null;
  genres: Genre[];
  tagline: string | null;
  status: string;
}

export interface SeasonSummary {
  id: number;
  season_number: number;
  name: string;
  episode_count: number;
  air_date: string | null;
  poster_path: string | null;
}

export interface TvDetails extends MediaSummary {
  genres: Genre[];
  tagline: string | null;
  status: string;
  number_of_seasons: number;
  number_of_episodes: number;
  seasons: SeasonSummary[];
}

export interface Episode {
  id: number;
  episode_number: number;
  season_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  air_date: string | null;
  runtime: number | null;
  vote_average: number;
}

export interface SeasonDetails {
  id: number;
  season_number: number;
  name: string;
  overview: string;
  episodes: Episode[];
}

export interface PaginatedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

/** Normalized helper — works for both movies and tv. */
export function getTitle(item: MediaSummary): string {
  return item.title ?? item.name ?? "Untitled";
}

export function getYear(item: MediaSummary): string {
  const date = item.release_date ?? item.first_air_date;
  return date ? date.slice(0, 4) : "—";
}

/** Best-effort guess of media type when TMDB omits `media_type`. */
export function resolveMediaType(item: MediaSummary): MediaType {
  if (item.media_type === "movie" || item.media_type === "tv") {
    return item.media_type;
  }
  return item.title ? "movie" : "tv";
}
