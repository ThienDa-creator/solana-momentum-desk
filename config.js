/* Solana Momentum Desk — configuration.
 *
 * Copy .env.example / config.local.js guidance in README.md.
 * NEVER commit a real API key. This file ships with an empty key, which
 * means the app uses the free CoinGecko public API only.
 *
 * To enable the onchain new-pools endpoint (needs a CoinGecko API key):
 *   1. Create config.local.js next to this file with:
 *        window.MOMENTUM_CONFIG = { coingeckoApiKey: "CG-..." };
 *      (config.local.js is gitignored) — it overrides the values below.
 *   2. Or set the key in a local .env and inject it at build/serve time.
 */
window.MOMENTUM_CONFIG = {
  // CoinGecko API key (Analyst / Pro). Leave "" for the public API.
  coingeckoApiKey: "",
  // Public base URL. Pro keys use https://pro-api.coingecko.com/api/v3
  coingeckoBaseUrl: "https://api.coingecko.com/api/v3",
  // Auto-refresh interval in seconds (public API: keep >= 60 to respect rate limits)
  refreshSeconds: 60,
  // How many Solana-ecosystem tokens to pull per refresh
  perPage: 100
};
