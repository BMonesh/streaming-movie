import Image from "next/image";
import Link from "next/link";
import { imageUrl } from "@/lib/config";
import {
  getTitle,
  getYear,
  resolveMediaType,
  type MediaSummary,
} from "@/types/tmdb";

/**
 * Cinematic featured hero for the Home page. Uses the #1 trending item's
 * backdrop as a full-bleed background with layered gradient scrims, then a
 * title / meta / overview / CTA stack on the lower-left.
 */
export function FeaturedHero({ item }: { item: MediaSummary }) {
  const type = resolveMediaType(item);
  const title = getTitle(item);
  const backdrop = imageUrl(item.backdrop_path, "w1280");
  const rating = item.vote_average ? item.vote_average.toFixed(1) : null;

  return (
    <section className="relative isolate -mx-4 -mt-6 mb-10 h-[60vh] min-h-[440px] overflow-hidden sm:-mx-6 sm:h-[72vh] sm:min-h-[560px] lg:min-h-[620px]">
      {backdrop ? (
        <Image
          src={backdrop}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[50%_20%]"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-brand/30 via-surface-card to-surface" />
      )}

      {/* Scrims: bottom-up (blend into page) + left-right (text legibility). */}
      <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/70 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-surface/95 via-surface/50 to-transparent" />

      <div className="absolute inset-0 flex items-end sm:items-center">
        <div className="mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 sm:pb-0">
          <div className="max-w-xl lg:max-w-2xl">
            <span className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-brand/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand ring-1 ring-brand/30">
              ● #1 Trending
            </span>

            <h1 className="text-3xl font-black leading-[1.05] tracking-tight text-hi drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)] sm:text-5xl lg:text-6xl">
              {title}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-mid">
              {rating && (
                <span className="inline-flex items-center gap-1 font-semibold text-gold">
                  ★ {rating}
                </span>
              )}
              <span className="text-white/30">•</span>
              <span>{getYear(item)}</span>
              <span className="text-white/30">•</span>
              <span className="rounded border border-white/20 px-1.5 py-px text-[11px] uppercase tracking-wide text-mid">
                {type}
              </span>
            </div>

            <p className="mt-4 line-clamp-3 max-w-prose text-sm leading-relaxed text-mid sm:text-base">
              {item.overview}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href={`/watch/${type}/${item.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-2.5 text-sm font-bold text-black shadow-lg transition hover:bg-white/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[.98]"
              >
                ▶ Play
              </Link>
              <Link
                href={`/${type}/${item.id}`}
                className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-6 py-2.5 text-sm font-bold text-white ring-1 ring-white/15 backdrop-blur-sm transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[.98]"
              >
                ℹ More Info
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
