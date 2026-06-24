import Image from "next/image";
import Link from "next/link";
import { imageUrl } from "@/lib/config";
import {
  getTitle,
  getYear,
  type Genre,
  type MediaType,
  type MediaSummary,
} from "@/types/tmdb";

interface Props {
  item: MediaSummary & { genres?: Genre[]; tagline?: string | null };
  mediaType: MediaType;
  /** Where the primary "Play" button links to. */
  watchHref: string;
  /** Extra meta line, e.g. runtime or season count. */
  meta?: string;
}

/**
 * Full-bleed cinematic header shared by the movie and TV Details pages:
 * backdrop + poster + title + meta + genres + overview + actions.
 */
export function DetailsHero({ item, mediaType, watchHref, meta }: Props) {
  const title = getTitle(item);
  const backdrop = imageUrl(item.backdrop_path, "original");
  const poster = imageUrl(item.poster_path, "w500");
  const rating = item.vote_average ? item.vote_average.toFixed(1) : null;

  return (
    <section className="relative -mx-4 -mt-6 min-h-[68vh] overflow-hidden sm:-mx-6 sm:min-h-[78vh]">
      {/* Backdrop + layered scrims (visible artwork, legible text). */}
      {backdrop && (
        <div className="absolute inset-0">
          <Image
            src={backdrop}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-[50%_20%] opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/85 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-surface/95 via-surface/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-surface/70 via-transparent to-transparent" />
        </div>
      )}

      <div className="relative mx-auto flex h-full max-w-7xl items-end px-4 pb-10 pt-28 sm:px-6 sm:pb-14 sm:pt-44">
        <div className="flex w-full flex-col gap-6 sm:flex-row sm:items-end sm:gap-8">
          {/* Poster */}
          <div className="relative aspect-poster w-36 shrink-0 overflow-hidden rounded-xl bg-surface-card shadow-poster ring-1 ring-white/15 sm:w-52 lg:w-60">
            {poster ? (
              <Image
                src={poster}
                alt={title}
                fill
                sizes="15rem"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center p-3 text-center text-sm text-mid">
                {title}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded bg-brand/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
              {mediaType === "movie" ? "Film" : "Series"}
            </span>

            <h1 className="mt-3 text-4xl font-black leading-[1.05] tracking-tight drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-5xl lg:text-6xl">
              {title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-mid">
              {rating && (
                <span className="inline-flex items-center gap-1 font-semibold text-gold">
                  ★ {rating}
                </span>
              )}
              <span className="text-white/30">•</span>
              <span>{getYear(item)}</span>
              {meta && (
                <>
                  <span className="text-white/30">•</span>
                  <span>{meta}</span>
                </>
              )}
              <span className="rounded border border-white/25 px-1.5 py-0.5 text-[11px] uppercase tracking-wide text-mid">
                HD
              </span>
            </div>

            {item.genres && item.genres.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {item.genres.map((g) => (
                  <span
                    key={g.id}
                    className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80 ring-1 ring-white/10 backdrop-blur-sm"
                  >
                    {g.name}
                  </span>
                ))}
              </div>
            )}

            {item.tagline && (
              <p className="mt-4 max-w-2xl text-base italic text-white/60">
                &ldquo;{item.tagline}&rdquo;
              </p>
            )}

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
              {item.overview || "No synopsis available."}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={watchHref}
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-7 py-3 text-sm font-bold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-dark hover:shadow-brand/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <span className="text-base">▶</span> Play
              </Link>

              {/* Secondary actions — not wired yet; flagged "Coming soon". */}
              <button
                type="button"
                aria-label="Add to my list (coming soon)"
                title="Coming soon"
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <span className="text-base leading-none">＋</span> My List
              </button>
              <button
                type="button"
                aria-label="Watch trailer (coming soon)"
                title="Coming soon"
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              >
                <span className="text-base leading-none">▷</span> Trailer
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
