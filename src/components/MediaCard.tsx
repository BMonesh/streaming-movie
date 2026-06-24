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
 * A single poster card. Links to the Details page for the correct media type.
 * Skips `person` results (multi-search can return them) by rendering nothing.
 */
export function MediaCard({ item }: { item: MediaSummary }) {
  if (item.media_type === "person") return null;

  const type = resolveMediaType(item);
  const title = getTitle(item);
  const poster = imageUrl(item.poster_path, "w500");
  const rating = item.vote_average ? item.vote_average.toFixed(1) : null;

  return (
    <Link
      href={`/${type}/${item.id}`}
      className="group block w-36 shrink-0 snap-start sm:w-44"
    >
      <div className="relative aspect-poster overflow-hidden rounded-xl bg-surface-card shadow-sm ring-1 ring-white/5 transition-all duration-300 ease-out group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-black/60 group-hover:ring-2 group-hover:ring-brand/70">
        {poster ? (
          <Image
            src={poster}
            alt={title}
            fill
            sizes="(max-width: 640px) 9rem, 11rem"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-110"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-surface-card to-surface p-3 text-center">
            <span className="text-2xl opacity-40">🎬</span>
            <span className="line-clamp-3 text-xs font-medium text-mid">
              {title}
            </span>
          </div>
        )}

        {/* Bottom gradient on hover for extra depth. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {rating && (
          <span className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-md bg-black/75 px-1.5 py-0.5 text-xs font-bold text-gold backdrop-blur-sm">
            ★ {rating}
          </span>
        )}

        <span className="absolute left-2 top-2 rounded-md bg-brand/90 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
          {type}
        </span>
      </div>

      <div className="mt-2.5 px-0.5">
        <p className="line-clamp-1 text-sm font-semibold text-hi transition-colors group-hover:text-white">
          {title}
        </p>
        <p className="text-xs text-lo">{getYear(item)}</p>
      </div>
    </Link>
  );
}
