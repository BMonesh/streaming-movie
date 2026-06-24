import { FeaturedHero } from "@/components/FeaturedHero";
import { MediaRow } from "@/components/MediaRow";
import {
  getTrendingMovies,
  getTrendingTv,
  getPopularMovies,
  getTopRatedTv,
} from "@/services/tmdbApi";

// Render on demand rather than at build time — the page needs live TMDB data,
// and we don't want `next build` to fail if TMDB is briefly unreachable.
// Response caching still happens at the fetch layer (see services/tmdbApi.ts,
// which sets `next: { revalidate }` on every request).
export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Fire all four requests in parallel.
  const [trendingMovies, trendingTv, popularMovies, topRatedTv] =
    await Promise.all([
      getTrendingMovies("week"),
      getTrendingTv("week"),
      getPopularMovies(),
      getTopRatedTv(),
    ]).catch((err) => {
      // Surface a clean message instead of crashing the whole page.
      throw new Error(
        `Could not load home content. Is your TMDB key set? (${
          err instanceof Error ? err.message : err
        })`
      );
    });

  const featured = trendingMovies.results[0];

  return (
    <div>
      {featured && <FeaturedHero item={featured} />}

      <MediaRow title="🔥 Trending Movies" items={trendingMovies.results} />
      <MediaRow title="📺 Trending TV Shows" items={trendingTv.results} />
      <MediaRow title="🎬 Popular Movies" items={popularMovies.results} />
      <MediaRow title="⭐ Top Rated TV" items={topRatedTv.results} />
    </div>
  );
}
