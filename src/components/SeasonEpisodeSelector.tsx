"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { imageUrl } from "@/lib/config";
import type { Episode, SeasonDetails, SeasonSummary } from "@/types/tmdb";

interface Props {
  tvId: number;
  seasons: SeasonSummary[];
}

/**
 * Season dropdown + episode list for the TV Details page. Picking a season
 * loads its episodes from /api/tv/:id/season/:n. Each episode links to the
 * Watch page with the chosen season/episode in the query string.
 */
export function SeasonEpisodeSelector({ tvId, seasons }: Props) {
  // Skip "Specials" (season 0) as the default; fall back to the first season.
  const realSeasons = seasons.filter((s) => s.season_number > 0);
  const initial = realSeasons[0]?.season_number ?? seasons[0]?.season_number ?? 1;

  const [selected, setSelected] = useState<number>(initial);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(`/api/tv/${tvId}/season/${selected}`)
      .then(async (res) => {
        if (!res.ok) throw new Error("Could not load episodes");
        return (await res.json()) as SeasonDetails;
      })
      .then((data) => {
        if (!cancelled) setEpisodes(data.episodes ?? []);
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [tvId, selected]);

  return (
    <section className="mt-10">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-hi">Episodes</h2>
        <div className="relative">
          <label className="sr-only" htmlFor="season-select">
            Select season
          </label>
          <select
            id="season-select"
            value={selected}
            onChange={(e) => setSelected(Number(e.target.value))}
            className="appearance-none rounded-lg bg-surface-muted py-2.5 pl-4 pr-10 text-sm font-medium text-white ring-1 ring-white/15 transition hover:ring-white/30 focus:outline-none focus:ring-2 focus:ring-brand/60"
          >
            {seasons
              .filter((s) => s.episode_count > 0)
              .map((s) => (
                <option key={s.id} value={s.season_number}>
                  {s.name}
                </option>
              ))}
          </select>
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-mid">
            ▾
          </span>
        </div>
      </div>

      {error && <p className="text-sm text-brand">{error}</p>}

      {loading && (
        <ul className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <li
              key={i}
              className="flex gap-4 rounded-xl bg-surface-card p-3 ring-1 ring-white/5"
            >
              <div className="aspect-video w-44 shrink-0 animate-pulse rounded-lg bg-surface-muted" />
              <div className="flex-1 space-y-2 py-1">
                <div className="h-4 w-1/3 animate-pulse rounded bg-surface-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-surface-muted" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-surface-muted" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {!loading && !error && (
        <ul className="space-y-3">
          {episodes.map((ep) => {
            const still = imageUrl(ep.still_path, "w300");
            return (
              <li key={ep.id}>
                <Link
                  href={`/watch/tv/${tvId}?season=${ep.season_number}&episode=${ep.episode_number}`}
                  className="group flex flex-col gap-4 rounded-xl bg-surface-card p-3 ring-1 ring-white/5 transition hover:bg-surface-elevated hover:ring-brand/50 sm:flex-row sm:items-center"
                >
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-surface-muted sm:w-44">
                    {still ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={still}
                        alt={ep.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-white/30">
                        No image
                      </div>
                    )}
                    <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-3xl text-white opacity-0 transition group-hover:opacity-100">
                      ▶
                    </span>
                    {ep.runtime ? (
                      <span className="absolute bottom-1.5 right-1.5 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-medium text-white/90">
                        {ep.runtime}m
                      </span>
                    ) : null}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-sm font-semibold text-white sm:text-base">
                        <span className="text-white/40">{ep.episode_number}.</span>{" "}
                        {ep.name}
                      </p>
                      {ep.air_date && (
                        <span className="shrink-0 text-xs text-white/40">
                          {new Date(ep.air_date).toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-white/60 sm:text-sm">
                      {ep.overview || "No description available."}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
          {episodes.length === 0 && (
            <p className="text-sm text-mid">No episodes found.</p>
          )}
        </ul>
      )}
    </section>
  );
}
