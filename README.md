# Solana Momentum Desk

> Live Solana token momentum screener — top gainers, breakout watchlist, volume surges and risk filters, powered by CoinGecko. No wallet required.

**Track:** Long Tail hackathon (CoinGecko × Superteam) — Trading & Financial Markets
**Team X:** [@VoVan75698](https://x.com/VoVan75698)
**Built:** 13–15 Dec 2026

## What it does

A single-page trading/investing dashboard for Solana tokens:

- **Live screener** — price, 24h/7d change, 24h volume, market cap, 7d sparkline trend, and a **volume surge** metric (24h volume ÷ median 24h volume of the screened set).
- **Momentum signals** — Top gainers (24h), Breakout watchlist (7d uptrend + price within 5% of its 7d sparkline high), Fresh movers (small cap + heavy volume).
- **Risk filters** — minimum 24h volume, minimum market cap, hide-stablecoins toggle, gainers-only toggle, sort by volume / change / surge / market cap.
- **Token lookup by Solana mint address** — resolves any mint via CoinGecko's `/coins/solana/contract/{mint}` endpoint.
- **Honest fallback** — if the CoinGecko public API rate-limits (429) or is unreachable, the app shows **clearly labelled sample data** with a prominent banner. It never presents sample figures as live prices.
- **No wallet required** — read-only market data, nothing to connect or sign.

## CoinGecko API role

Core data source. The app uses the **public API** (`https://api.coingecko.com/api/v3`, no key needed):

| Endpoint | Used for |
|---|---|
| `GET /coins/markets?category=solana-ecosystem&sparkline=true&price_change_percentage=24h,7d` | Screener + signals |
| `GET /coins/solana/contract/{mint}` | Token lookup by mint address |
| `GET /onchain/networks/solana/new_pools` | **Key-gated:** real new-pool liquidity. The public API returns 401 for this endpoint, so without a key the app shows labelled fresh movers from market data instead. |

## Solana role

Every token screened is in the Solana ecosystem (`category=solana-ecosystem`); mint lookup resolves Solana contract addresses (e.g. wrapped SOL `So11111111111111111111111111111111111111112`) to live market data.

## Run locally

```bash
cd long-tail-trading
python3 -m http.server 8000
# open http://localhost:8000
```

No build step, no dependencies — plain HTML/CSS/JS.

## Optional: CoinGecko API key

For higher rate limits and the onchain `new_pools` endpoint, add a key (Analyst/Pro) **without committing it**:

1. Copy `.env.example` to `.env` and set `COINGECKO_API_KEY=...`, **or**
2. Create `config.local.js` (gitignored) with:
   ```js
   window.MOMENTUM_CONFIG = { coingeckoApiKey: "CG-..." };
   ```
   and load it after `config.js` in `index.html`, **or**
3. Edit `config.js` locally only — never commit a key.

## Files

| File | Purpose |
|---|---|
| `index.html` | Single-page app shell |
| `app.js` | Fetching, signals, filters, mint lookup, sample-data fallback |
| `styles.css` | Dark Solana-themed styling (teal `#14f195` / purple `#9945ff`) |
| `config.js` | API config — empty key placeholder |
| `sample-data.js` | Clearly labelled sample fallback data |
| `README.md` | This file |
| `.env.example` | Key placeholder (no real key) |
| `.gitignore` | Ignores `.env`, `config.local.js` |

## Disclaimer

**Not financial advice.** This app shows public market data and simple momentum rules for research only. Cryptocurrency is volatile — do your own research before any trade.
