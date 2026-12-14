# Where the site lives, and how to move it

The addresses are in `config/site.json` and nowhere else that can read it. `scripts/site-address.test.mjs`
fails CI if a file drifts from it or a retired address comes back.

| What | Address | Host | DNS record (zone time-2-read.com, at Squarespace Domains) |
|---|---|---|---|
| App | https://levels.time-2-read.com | Lovable (publishes from the Publish button, not on merge) | `A` `levels` -> `185.41.148.203`, `AAAA` `levels` -> `2a07:8240::203`, `TXT` `_lovable.levels` -> the `lovable_verify=` value Lovable shows |
| Reading guides | https://learn.levels.time-2-read.com | Cloudflare Pages, project `heygetonmylevel-learn` (deploys on merge) | `CNAME` `learn.levels` -> `heygetonmylevel-learn.pages.dev` |

Moved 13 Dec 2026 from heygetonmylevel.com and learn.heygetonmylevel.com: that domain lapsed on 11 Dec 2026.

## Steps for the move, in order

1. **Bring the app back now.** Lovable, project HeyGetOnMyLevel, More > Domains, the three dots beside `heygetonmylevel.com`: **Unset as primary**. While it is primary, the app's own Lovable address redirects to the dead domain.
2. **Repository homepage:** `gh repo edit seq23/heygetonmylevel --homepage https://levels.time-2-read.com` (the weekly backlink watch reads it).
3. **Merge**, then press **Publish** in Lovable. Lovable redeploys the edge functions from main; they must accept the new address or no passage is generated.
4. **Connect the app's address.** Lovable, More > Domains: connect `levels.time-2-read.com`, "Connect a different way", "Set up manually". Add the `A` and `TXT` records above at Squarespace, with the exact values Lovable shows. When it says Active: three dots, **Set as primary**. A second domain never becomes primary by itself.
5. **Connect the guides' address.** Cloudflare, Workers & Pages, `heygetonmylevel-learn`, Custom domains: add `learn.levels.time-2-read.com` first, then the `CNAME` above at Squarespace.
6. **Auth.** The app has no accounts, sign-in page, password email or OAuth client. The backend still has a Site URL: set it to `https://levels.time-2-read.com`, with the one redirect URL `https://levels.time-2-read.com/**`, and remove the heygetonmylevel.com entries.
7. **Visitor counts.** Cloudflare, Web Analytics, the heygetonmylevel.com site, Manage site: change the hostname to `levels.time-2-read.com`. The beacon in `index.html` is refused from any other hostname.
8. **Prove it.** Some of these workflows were switched off by hand when the old domain died. For each of
   `post-deploy-live-check.yml`, `indexnow-after-deploy.yml`, `search-console-daily.yml`, `weekly-outcome-report.yml`,
   `entity-backlink-watch.yml` and `search-loop.yml`, in that order: `gh workflow enable <file>`, then
   `gh workflow run <file>`. `search-console-daily` adds the app's Search Console property, `search-loop` the guides' one.

## Until the address answers

`scripts/host-state.mjs` runs first in every workflow that reads the app's live site. Until `move_deadline` in
`config/site.json` an address that does not answer is `NAMED STOP [SITE_NOT_LIVE]` and the checks are skipped, not
passed. From the day after, it is a failure (`[SITE_DOWN]`). The guides keep their own stop, `LEARN_HOST_NOT_LIVE`.

Search Console counts start again at the new address, so the weekly report can call the site red at first.
Weeks measured on the old address stay in `gsc_query_history.json` under that property.

Anyone who installed the app from the old domain has to open the new address and install it again: an installed
web app belongs to the address it came from.
