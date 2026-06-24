"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  buildMovieEmbedUrl,
  buildSeriesEmbedUrl,
  providerCount,
} from "@/lib/config";
import type { MediaType } from "@/types/tmdb";

/** Show the "taking too long" banner after this many ms still loading. */
const LOAD_TIMEOUT_MS = 7000;

interface VideoPlayerProps {
  /** TMDB id of the movie or series. */
  tmdbId: number | string;
  mediaType: MediaType;
  /** Required for series; ignored for movies. */
  season?: number | string;
  episode?: number | string;
  title?: string;
}

/**
 * Responsive, full-width iframe embed player with a multi-vendor fallback
 * system.
 *
 * - URLs come from lib/config.ts, which exposes an ORDERED array of provider
 *   bases. This component lets the user switch between them ("Server 1/2/3")
 *   and surfaces a gentle prompt to try a backup if the active source stalls.
 * - The iframe is keyed on its src, so switching servers (or reloading) fully
 *   remounts it — the previous instance is torn down cleanly, avoiding stale
 *   listeners / layout artifacts.
 *
 * Cross-origin caveat: we can't inspect a third-party embed's contents, so a
 * "broken resource" inside an otherwise-reachable provider can't be detected
 * automatically. `onLoad` only tells us the provider page responded. The 7s
 * timer catches an unreachable/stalled provider; the manual server tabs cover
 * the rest.
 */
export function VideoPlayer({
  tmdbId,
  mediaType,
  season = 1,
  episode = 1,
  title,
}: VideoPlayerProps) {
  const count = providerCount(mediaType);

  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [timedOut, setTimedOut] = useState(false);
  /** Bumped to force-remount the iframe on a manual reload of the same src. */
  const [reloadNonce, setReloadNonce] = useState(0);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const src =
    mediaType === "movie"
      ? buildMovieEmbedUrl(tmdbId, activeIndex)
      : buildSeriesEmbedUrl(tmdbId, season, episode, activeIndex);

  // When the media itself changes (different movie/episode), fall back to the
  // primary server so we don't strand the viewer on a vendor that only had the
  // previous title.
  useEffect(() => {
    setActiveIndex(0);
  }, [tmdbId, mediaType, season, episode]);

  // Reset the loading state and (re)start the 7s stall timer whenever the
  // effective source changes — server switch, media change, or manual reload.
  useEffect(() => {
    setLoading(true);
    setTimedOut(false);

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setTimedOut(true), LOAD_TIMEOUT_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [src, reloadNonce]);

  const handleLoad = useCallback(() => {
    setLoading(false);
    setTimedOut(false);
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const switchTo = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const reload = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  const hasNext = activeIndex < count - 1;
  const nextIndex = activeIndex + 1;

  return (
    <div>
      {/* Server / source selector — only meaningful with > 1 provider. */}
      {count > 1 && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-mid">
            Server
          </span>
          <div
            role="tablist"
            aria-label="Video source server"
            className="flex gap-1 rounded-lg bg-surface-card p-1 ring-1 ring-white/10"
          >
            {Array.from({ length: count }).map((_, i) => {
              const active = i === activeIndex;
              return (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => switchTo(i)}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${
                    active
                      ? "bg-brand text-white shadow"
                      : "text-mid hover:bg-white/5 hover:text-white"
                  }`}
                >
                  Server {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Player frame */}
      <div className="w-full overflow-hidden rounded-2xl bg-black shadow-player ring-1 ring-white/10">
        <div className="relative w-full" style={{ paddingTop: "56.25%" }}>
          {/* Loading spinner */}
          {loading && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black">
              <span className="h-10 w-10 animate-spin rounded-full border-2 border-white/20 border-t-brand" />
              <span className="text-sm text-mid">
                Loading Server {activeIndex + 1}…
              </span>
            </div>
          )}

          {/* "Taking too long" banner — only while still stalled. */}
          {timedOut && loading && (
            <div className="absolute inset-x-3 bottom-3 z-20 flex flex-col items-center gap-3 rounded-xl bg-surface-card/95 p-4 text-center ring-1 ring-white/10 backdrop-blur sm:flex-row sm:justify-between sm:text-left">
              <p className="text-sm text-white/85">
                Source taking too long?{" "}
                {hasNext
                  ? `You can switch to Backup Server ${nextIndex + 1}.`
                  : "Try reloading the source."}
              </p>
              <div className="flex shrink-0 gap-2">
                {hasNext && (
                  <button
                    type="button"
                    onClick={() => switchTo(nextIndex)}
                    className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                  >
                    Try Server {nextIndex + 1}
                  </button>
                )}
                <button
                  type="button"
                  onClick={reload}
                  className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
                >
                  Reload
                </button>
              </div>
            </div>
          )}

          <iframe
            // Keying on src + nonce remounts the iframe on every switch/reload,
            // tearing down the previous instance cleanly.
            key={`${src}|${reloadNonce}`}
            src={src}
            title={title ?? "Video player"}
            onLoad={handleLoad}
            className="absolute inset-0 h-full w-full border-0"
            // `fullscreen *` (not bare `fullscreen`, which means `fullscreen 'src'`)
            // is required because the embed nests a cross-origin player frame:
            // fullscreen must be delegated to ALL nested origins, not just the
            // provider's. Same reasoning for autoplay/encrypted-media/PiP.
            allow="autoplay *; encrypted-media *; fullscreen *; picture-in-picture *"
            allowFullScreen
            referrerPolicy="origin"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
}
