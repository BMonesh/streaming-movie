import { MediaCard } from "./MediaCard";
import type { MediaSummary } from "@/types/tmdb";

/**
 * A horizontally-scrolling titled row of poster cards with edge fades and
 * snap scrolling (Home + Details "More Like This").
 */
export function MediaRow({
  title,
  items,
}: {
  title: string;
  items: MediaSummary[];
}) {
  if (!items?.length) return null;

  return (
    <section className="mb-12">
      <div className="mb-4 flex items-center justify-between px-1">
        <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-hi sm:text-xl">
          <span className="h-5 w-1 rounded-full bg-brand" aria-hidden />
          {title}
        </h2>
      </div>

      <div className="relative">
        {/* Edge fades signal there's more to scroll. */}
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-surface to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-surface to-transparent" />

        <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-1 pb-3 sm:gap-4">
          {items.map((item) => (
            <MediaCard
              key={`${item.media_type ?? "x"}-${item.id}`}
              item={item}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
