import { NextResponse } from "next/server";
import { getSeasonDetails } from "@/services/tmdbApi";

/**
 * GET /api/tv/:id/season/:season
 *
 * Thin proxy so the client-side SeasonEpisodeSelector can load episodes for a
 * chosen season without the TMDB key ever reaching the browser. The fetch
 * still happens server-side inside getSeasonDetails().
 */
export async function GET(
  _req: Request,
  { params }: { params: { id: string; season: string } }
) {
  try {
    const season = await getSeasonDetails(params.id, params.season);
    return NextResponse.json(season);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load season";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
