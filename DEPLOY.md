# Deploying Streamr (free, on Vercel)

Vercel is built by the Next.js team — App Router, server components, the
`/api` route, and `next/image` all work with zero config, served from a global
edge CDN. The free **Hobby** tier is enough for a private app.

## 0. Pre-flight (already done)
- ✅ Secrets scrubbed from `.env.local.example` (real keys live only in the
  gitignored `.env.local`).
- ✅ `git init` + initial commit on branch `main`.
- ✅ Production build passes (`npm run build`).

## 1. Push to a PRIVATE GitHub repo
Create an **empty private** repo on github.com (no README/.gitignore — we have
them), then:

```bash
git remote add origin https://github.com/<your-username>/streaming-movie.git
git push -u origin main
```

> Keep it **private**. Don't add a README that advertises what it streams.

## 2. Import to Vercel
1. Go to https://vercel.com → **Sign Up with GitHub**.
2. **Add New… → Project** → import the repo.
3. Framework preset auto-detects **Next.js**. Leave build settings default
   (`next build`, output handled automatically).
4. Expand **Environment Variables** and add the ones below BEFORE deploying.
5. Click **Deploy**. ~1–2 min later you get `https://<name>.vercel.app`.

## 3. Environment variables (set in Vercel, all environments)
| Name | Value | Notes |
|------|-------|-------|
| `TMDB_ACCESS_TOKEN` | your v4 token (`eyJ...`) | server-side, stays secret |
| `NEXT_PUBLIC_PLAYER_MOVIE_BASE_1` | `https://vidking.net/embed/movie` | primary movie embed |
| `NEXT_PUBLIC_PLAYER_SERIES_BASE_1` | `https://vidking.net/embed/tv` | primary series embed |
| `NEXT_PUBLIC_PLAYER_MOVIE_BASE_2` _(optional)_ | backup movie base | enables "Server 2" tab |
| `NEXT_PUBLIC_PLAYER_SERIES_BASE_2` _(optional)_ | backup series base | enables "Server 2" tab |

Copy the values from your local `.env.local`. After changing env vars in
Vercel, **redeploy** (Deployments → ⋯ → Redeploy) for them to take effect.

## 4. Performance tuning (the "no lag" part)
- **Function region:** Project → Settings → Functions → set the region closest
  to your friends (e.g. **Mumbai `bom1`** for India). Cuts TMDB-fetch latency.
- Posters are already optimized via `next/image`; TMDB responses are cached at
  the fetch layer (`services/tmdbApi.ts`).
- **Video playback** speed depends on the embed provider's own servers, not the
  host — that's what the multi-server fallback tabs are for.

## 5. Updating the site later
Every `git push` to `main` triggers an automatic redeploy. Pull requests get
their own preview URLs.

## Notes / risks
- The Hobby tier is for **non-commercial** use — fine for a private group.
- A site streaming third-party embeds can attract DMCA takedowns and may breach
  the host's acceptable-use policy. Keeping the repo private and the URL
  unshared/low-profile reduces that risk.
