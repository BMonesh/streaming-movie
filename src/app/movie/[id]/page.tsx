import { notFound } from "next/navigation";
import { DetailsHero } from "@/components/DetailsHero";
import { DetailsInfoGrid, type InfoItem } from "@/components/DetailsInfoGrid";
import { MediaRow } from "@/components/MediaRow";
import { getMovieDetails, getMovieRecommendations } from "@/services/tmdbApi";
import { getTitle, getYear } from "@/types/tmdb";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}) {
  try {
    const movie = await getMovieDetails(params.id);
    return { title: `${getTitle(movie)} — Streamr` };
  } catch {
    return { title: "Movie — Streamr" };
  }
}

function formatRuntime(minutes: number | null): string {
  if (!minutes) return "—";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export default async function MovieDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  let movie;
  try {
    movie = await getMovieDetails(params.id);
  } catch {
    notFound();
  }

  // Recommendations are non-critical — never block the page on them.
  const recommendations = await getMovieRecommendations(params.id)
    .then((r) => r.results)
    .catch(() => []);

  const runtime = formatRuntime(movie.runtime);

  const info: InfoItem[] = [
    { label: "Status", value: movie.status || "—" },
    { label: "Runtime", value: runtime },
    { label: "Rating", value: rating(movie.vote_average) },
    { label: "Release", value: getYear(movie) },
    {
      label: "Genres",
      value: movie.genres.map((g) => g.name).join(" · ") || "—",
      full: true,
    },
  ];

  return (
    <div>
      <DetailsHero
        item={movie}
        mediaType="movie"
        meta={runtime}
        watchHref={`/watch/movie/${movie.id}`}
      />

      <DetailsInfoGrid items={info} />

      {recommendations.length > 0 && (
        <div className="pt-10 sm:pt-12">
          <MediaRow title="More Like This" items={recommendations} />
        </div>
      )}
    </div>
  );
}

function rating(value: number): string {
  return value ? `★ ${value.toFixed(1)}` : "—";
}
