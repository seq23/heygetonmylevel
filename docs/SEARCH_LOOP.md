# Search loop on learn.levels.time-2-read.com

heygetonmylevel is parked as a business but runs the shared search engine (`seq23/search-loop@v1`, spry brain, 1 Nov 2026).

- **Where pages live:** `questions/<slug>/index.html` (engine output) + `learn-static/` (CSS, OG image, robots, `_redirects`, IndexNow key, Search Console token). `scripts/learn-build.mjs` builds them into `learn-dist/` with the hub list and `sitemap.xml`.
- **Deploy:** Cloudflare Pages project `heygetonmylevel-learn` (git-connected, builds on pushes touching `questions/`, `learn-static/`, the build script). Never Lovable Publish; the Lovable app is untouched.
- **Host:** `learn.levels.time-2-read.com` needs a DNS CNAME `learn.levels` -> `heygetonmylevel-learn.pages.dev` in the time-2-read.com zone at Squarespace Domains (the registrar/DNS host; no API; steps in `SITE_ADDRESS.md`). Until it answers, `.github/scripts/search-loop-commit.sh` keeps main in proof mode (`NAMED STOP [LEARN_HOST_NOT_LIVE]`): pages are built and gated, only the find ledger is committed.
- **Once live:** the next daily run publishes, the `host` job verifies and adds the Search Console property with the service account (`scripts/gsc-property.mjs learn`), and the engine submits new URLs to IndexNow.
- **One action:** "Start a free week of Time-2-Read" -> https://time-2-read.com/pricing. Shares its audience with time-2-read.com (dailystory's ledger), so the two never target the same search.
- **Throttle:** `gh variable set SEARCH_LOOP_MODE --body slow -R seq23/search-loop` (normal | slow | off).

## Curated publishing (4 November 2026)

Automatic generation is paused with site `mode: off`; measurement still runs. The deployed learn build now renders `data/page-quality/guides.json` through `scripts/reading-page.mjs`, using the exact kept/redirect inventory in `data/page-quality/kept.json`. It publishes five guides and the hub, with 13 direct redirects. `questions/` retains readable source artifacts for upstream indexing but does not decide what the build publishes. See `PAGE_QUALITY.md` and `heygetonmylevel-diagnosis.md` for consolidation evidence and limits.
