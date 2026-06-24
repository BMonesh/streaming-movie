# Streamr — Movie & TV Discovery + Playback

A private streaming-discovery web app built with **Next.js 14 (App Router)**,
**TypeScript**, and **Tailwind CSS**. Metadata comes from **TMDB**; playback is
delegated to a third-party iframe embed provider (currently mocked).

## Why this architecture

- **App Router + Server Components** — All TMDB calls run on the server, so your
  TMDB key/token **never reaches the browser**. The client only ever talks to
  your own routes.
- **One TMDB client** (`src/services/tmdbApi.ts`) — every fetch, auth header,
  and cache rule lives in a single file.
- **One player seam** (`src/lib/config.ts` → `VideoPlayer`) — the mock embed URL
  lives in exactly one place. Swapping in your real provider is a one-function
  change; no page or component needs editing.

## Folder structure

```
src/
├── app/
│   ├── layout.tsx                      # Shell: header, search bar, footer
│   ├── globals.css
│   ├── page.tsx                        # HOME — trending/popular rows
│   ├── error.tsx / not-found.tsx
│   ├── search/page.tsx                 # SEARCH results (server-rendered)
│   ├── movie/[id]/page.tsx             # Movie DETAILS
│   ├── tv/[id]/page.tsx                # TV DETAILS + season/episode selector
│   ├── watch/[type]/[id]/page.tsx      # WATCH — renders the iframe player
│   └── api/tv/[id]/season/[season]/route.ts   # proxy for client-side episode loads
│
├── components/
│   ├── SearchBar.tsx                   # client — navigates to /search
│   ├── MediaCard.tsx / MediaRow.tsx    # poster card + scrolling row
│   ├── DetailsHero.tsx                 # backdrop/poster/synopsis/rating
│   ├── SeasonEpisodeSelector.tsx       # client — season dropdown + episodes
│   └── VideoPlayer.tsx                 # client — the responsive <iframe>
│
├── services/
│   └── tmdbApi.ts                      # ★ central TMDB client
│
├── lib/
│   └── config.ts                       # image URLs + player URL builders
│
└── types/
    └── tmdb.ts                         # shared types + helpers
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` from the example and add a TMDB credential
   (free at <https://www.themoviedb.org/settings/api>):

   ```bash
   cp .env.local.example .env.local
   ```

   Set **either** `TMDB_ACCESS_TOKEN` (v4 token, recommended) **or**
   `TMDB_API_KEY` (v3 key).

3. Run it:

   ```bash
   npm run dev
   ```

   Open <http://localhost:3000>.

## Wiring up your real player

The player currently points at placeholder URLs:

- Movies → `https://mock-player.local/movie?id=${tmdbId}`
- Series → `https://mock-player.local/series?id=${tmdbId}&s=${season}&e=${episode}`

To go live, edit **only** these two env vars in `.env.local`:

```env
NEXT_PUBLIC_PLAYER_MOVIE_BASE=https://your-provider.example/movie
NEXT_PUBLIC_PLAYER_SERIES_BASE=https://your-provider.example/series
```

If your provider uses a different path shape (e.g. `/embed/movie/{id}` instead
of a query string), adjust the two `build*EmbedUrl` functions in
`src/lib/config.ts`. Nothing else changes.

## Routes at a glance

| Route                              | Purpose                                   |
| ---------------------------------- | ----------------------------------------- |
| `/`                                | Home — trending & popular rows            |
| `/search?q=...`                    | Search results                            |
| `/movie/{id}`                      | Movie details                             |
| `/tv/{id}`                         | TV details + season/episode selector      |
| `/watch/movie/{id}`                | Watch a movie                             |
| `/watch/tv/{id}?season=1&episode=1`| Watch a TV episode                        |

---

_This product uses the TMDB API but is not endorsed or certified by TMDB._
