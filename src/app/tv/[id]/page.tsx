import { notFound } from "next/navigation";
import { DetailsHero } from "@/components/DetailsHero";
import { DetailsInfoGrid, type InfoItem } from "@/components/DetailsInfoGrid";
import { MediaRow } from "@/components/MediaRow";
import { SeasonEpisodeSelector } from "@/components/SeasonEpisodeSelector";
import { getTvDetails, getTvRecommendations } from "@/services/tmdbApi";
import { getTitle, getYear } from "@/types/tmdb";

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}) {
  try {
    const tv = await getTvDetails(params.id);
    return { title: `${getTitle(tv)} — Streamr` };
  } catch {
    return { title: "TV Series — Streamr" };
  }
}

export default async function TvDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  let tv;
  try {
    tv = await getTvDetails(params.id);
  } catch {
    notFound();
  }

  const recommendations = await getTvRecommendations(params.id)
    .then((r) => r.results)
    .catch(() => []);

  // Default "Play" jumps to S1E1.
  const firstSeason =
    tv.seasons.find((s) => s.season_number > 0)?.season_number ?? 1;

  const info: InfoItem[] = [
    { label: "Status", value: tv.status || "—" },
    { label: "Seasons", value: String(tv.number_of_seasons) },
    { label: "Episodes", value: String(tv.number_of_episodes) },
    { label: "First aired", value: getYear(tv) },
    {
      label: "Genres",
      value: tv.genres.map((g) => g.name).join(" · ") || "—",
      full: true,
    },
  ];

  return (
    <div>
      <DetailsHero
        item={tv}
        mediaType="tv"
        meta={`${tv.number_of_seasons} season${
          tv.number_of_seasons === 1 ? "" : "s"
        }`}
        watchHref={`/watch/tv/${tv.id}?season=${firstSeason}&episode=1`}
      />

      <DetailsInfoGrid items={info} />

      <SeasonEpisodeSelector tvId={tv.id} seasons={tv.seasons} />

      {recommendations.length > 0 && (
        <div className="pt-10 sm:pt-12">
          <MediaRow title="More Like This" items={recommendations} />
        </div>
      )}
    </div>
  );
}
