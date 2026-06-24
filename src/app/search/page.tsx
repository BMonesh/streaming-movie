import { MediaCard } from "@/components/MediaCard";
import { searchMulti } from "@/services/tmdbApi";

export const metadata = { title: "Search — Streamr" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: { q?: string };
}) {
  const query = (searchParams.q ?? "").trim();

  if (!query) {
    return (
      <div className="py-20 text-center text-white/60">
        <p className="text-lg">Type something in the search bar to begin.</p>
      </div>
    );
  }

  const data = await searchMulti(query);
  // Drop people results; keep movies & tv that have a poster.
  const results = data.results.filter(
    (r) => r.media_type !== "person"
  );

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold text-white">
        Results for &ldquo;{query}&rdquo;
      </h1>
      <p className="mb-6 text-sm text-white/50">
        {data.total_results.toLocaleString()} matches
      </p>

      {results.length === 0 ? (
        <p className="py-16 text-center text-white/60">
          No movies or TV shows found. Try a different search.
        </p>
      ) : (
        // Flex-wrap (not a tight grid) so the cards' hover lift/scale/ring
        // have room to breathe and don't clip against neighbours.
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-8 sm:justify-start">
          {results.map((item) => (
            <MediaCard key={`${item.media_type}-${item.id}`} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
