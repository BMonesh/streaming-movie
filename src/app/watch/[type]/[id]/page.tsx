import Link from "next/link";
import { notFound } from "next/navigation";
import { VideoPlayer } from "@/components/VideoPlayer";
import { getMovieDetails, getTvDetails } from "@/services/tmdbApi";
import { getTitle, type MediaType } from "@/types/tmdb";

function isMediaType(t: string): t is MediaType {
  return t === "movie" || t === "tv";
}

/** Safely coerce a query param to a positive integer with a fallback. */
function toInt(value: string | undefined, fallback: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

export default async function WatchPage({
  params,
  searchParams,
}: {
  params: { type: string; id: string };
  searchParams: { season?: string; episode?: string };
}) {
  const { type, id } = params;

  if (!isMediaType(type)) notFound();

  const season = toInt(searchParams.season, 1);
  const episode = toInt(searchParams.episode, 1);

  // Look up the title (best-effort — playback still works if this fails).
  let title = type === "movie" ? "Movie" : "TV Series";
  try {
    if (type === "movie") {
      title = getTitle(await getMovieDetails(id));
    } else {
      title = getTitle(await getTvDetails(id));
    }
  } catch {
    // Non-fatal: keep the generic title and render the player anyway.
  }

  const detailsHref = `/${type}/${id}`;

  return (
    <div className="mx-auto max-w-5xl">
      <Link
        href={detailsHref}
        className="group mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-mid transition hover:text-white"
      >
        <span className="transition group-hover:-translate-x-0.5">←</span> Back to
        details
      </Link>

      <div className="mb-5">
        <h1 className="truncate text-2xl font-bold tracking-tight text-hi sm:text-3xl">
          {title}
        </h1>
        {type === "tv" && (
          <p className="mt-1 inline-flex items-center gap-2 text-sm text-mid">
            <span className="rounded bg-surface-muted px-2 py-0.5 text-xs font-medium text-white/70 ring-1 ring-white/10">
              S{season} · E{episode}
            </span>
          </p>
        )}
      </div>

      <VideoPlayer
        tmdbId={id}
        mediaType={type}
        season={season}
        episode={episode}
        title={title}
      />

      {type === "tv" && (
        <div className="mt-5 flex items-center justify-between gap-3">
          {episode > 1 ? (
            <Link
              href={`/watch/tv/${id}?season=${season}&episode=${episode - 1}`}
              className="group inline-flex items-center gap-2 rounded-lg bg-surface-card px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10 transition hover:bg-surface-elevated hover:ring-brand/50"
            >
              <span className="transition group-hover:-translate-x-0.5">←</span>{" "}
              Previous episode
            </Link>
          ) : (
            <span className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg bg-surface-card/50 px-5 py-2.5 text-sm font-semibold text-white/30 ring-1 ring-white/5">
              ← Previous episode
            </span>
          )}

          <Link
            href={`/watch/tv/${id}?season=${season}&episode=${episode + 1}`}
            className="group inline-flex items-center gap-2 rounded-lg bg-surface-card px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/10 transition hover:bg-surface-elevated hover:ring-brand/50"
          >
            Next episode{" "}
            <span className="transition group-hover:translate-x-0.5">→</span>
          </Link>
        </div>
      )}
    </div>
  );
}
