# Solana Momentum Desk — Superteam Earn submission (Trading & Financial Markets)

Track listing: https://superteam.fun/earn/listing/long-tail-trading-and-financial-markets-with-coingecko-data
Deadline: 15 Dec 2026, 23:59 UTC. Submit via the yellow "Submit Now" button on the track page.
Tick the confirmation that the project was built during the hackathon, integrates the
CoinGecko API, and is ready for judging.

## Links (fill in before submitting)

- **Link to Your Submission (live app):** <LIVE URL — GitHub Pages for solana-momentum-desk, or the hosted artifact page>
- **Public GitHub repository:** https://github.com/ThienDa-creator/solana-momentum-desk
- **Demo video (up to 3 min):** <PUBLIC YOUTUBE URL for demo-video.mp4 — 1m 17s>
- **Tweet Link:** (optional — leave blank unless a build-in-public post is made)

## Project name and one-line pitch

**Solana Momentum Desk — Live Solana token momentum screener: top gainers, breakout
watchlist, volume surges and risk filters, powered by CoinGecko. No wallet required.**

## What role does the CoinGecko API play in your project?

CoinGecko API is the core data source. The app uses the public API
(`https://api.coingecko.com/api/v3`, no key needed):

- `GET /coins/markets?category=solana-ecosystem&sparkline=true&price_change_percentage=24h,7d`
  — the screener, the three momentum signals (top gainers, breakout watchlist,
  fresh movers) and the volume-surge metric.
- `GET /coins/solana/contract/{mint}` — token lookup by Solana mint address.
- The onchain `new_pools` endpoint is key-gated (the public API returns 401), so
  without a key the app shows labelled fresh movers from market data instead and
  says so on screen. An optional Analyst/Pro key (never committed) unlocks it.
- If the public API rate-limits, the app falls back to clearly labelled sample data
  with a prominent banner — it never presents sample figures as live prices.

## How does your project use Solana?

Every token screened is in the Solana ecosystem (`category=solana-ecosystem`);
mint lookup resolves any Solana contract address (e.g. Wrapped SOL
`So11111111111111111111111111111111111111112`) to live market data. Signals are
simple, transparent rules on Solana market data: gainers sort by 24h change,
breakouts need a positive 7d trend and a price within 5% of the 7d sparkline high,
fresh movers are low market cap with a high volume-to-market-cap ratio. The desk
is read-only — no wallet connection or signing is ever requested.

## Team members' X handles

@VoVan75698

## Notes for the submitter

- Demo video: `demo-video.mp4` in this repo (1m 17s, 1280x720). Screenshots show
  real live CoinGecko data captured 13 Dec 2026 (LIVE badge, 53 tokens screened,
  $33.2B total 24h volume; top gainers $PUMP +6.3%, $JUP +6.1%; Wrapped SOL
  lookup $58.18). Narration is offline TTS (espeak-ng, en-GB) — gTTS was
  rate-limited at build time — with burned-in captions. No API key appears in
  the repo or the video.
- This is a separate project from the Analytics-track entry "Solana Launch
  Survival" (different repo, different app) — one project per track, as required.
- README includes setup/run instructions, the CoinGecko API role, the Solana
  role, and a "not financial advice" disclaimer.
