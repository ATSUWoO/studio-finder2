# Legal / Compliance Records

This directory contains periodic snapshots of robots.txt and Terms of Service pages
for each data provider. Update these whenever accessing a new provider or quarterly.

## Providers

| Provider | Site | robots.txt | ToS | Last Checked |
|----------|------|-----------|-----|-------------|
| Studio AX | yoyaku.rental-ax.com | [robots.txt](robots-studioax.txt) | — | 2026-05-20 |
| Alleyoop | st-alleyoop.com | [robots.txt](robots-alleyoop.txt) | — | 2026-05-20 |
| Studio1000 | api.m.studio1000.jp | [robots.txt](robots-studio1000.txt) | — | 2026-05-20 |
| BUZZ | buzz-st.com | [robots.txt](robots-buzz.txt) | — | 2026-05-20 |
| Sprout | sprout-rental.com | [robots.txt](robots-sprout.txt) | — | 2026-05-20 |

## Key Findings (2026-05-20)

- **Studio1000**: Uses a public REST API (`api.m.studio1000.jp`) — lowest legal risk
- **Studio AX**: Uses public `wp-admin/admin-ajax.php` endpoint (no auth required)
- **Alleyoop**: Public HTML page scraping
- **BUZZ**: Blocked by Cloudflare WAF (HTTP 403) — **disabled, not fetched**
- **Sprout**: TLS fingerprint bypass removed; standard fetch may be blocked by Cloudflare

## Opt-Out

If a studio operator requests removal, immediately:
1. Remove the provider from `src/lib/providers/index.ts` PROVIDERS array
2. Deploy to production
3. Confirm via email

Contact: contact@studio-finder.example.com
