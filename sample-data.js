/* SAMPLE DATA — clearly labelled fallback only.
 *
 * Used ONLY when the CoinGecko API is unreachable or rate-limited (HTTP 429).
 * The UI shows a prominent "SAMPLE DATA" banner whenever these figures are
 * displayed. These numbers are illustrative, dated 13 Dec 2026, and must
 * never be presented as live market data.
 */
window.SAMPLE_DATA = {
  asOf: "2026-12-13 (illustrative sample)",
  tokens: [
    { id: "solana", symbol: "SOL", name: "Solana", image: "", current_price: 142.31, market_cap: 77200000000, total_volume: 3850000000, price_change_percentage_24h: 3.42, price_change_percentage_7d: 8.15, sparkline_in_7d: { price: [132, 134, 131, 136, 138, 140, 139, 142.31] } },
    { id: "jupiter-exchange-solana", symbol: "JUP", name: "Jupiter", image: "", current_price: 0.412, market_cap: 1180000000, total_volume: 96000000, price_change_percentage_24h: 11.8, price_change_percentage_7d: 22.4, sparkline_in_7d: { price: [0.33, 0.35, 0.34, 0.37, 0.38, 0.39, 0.40, 0.412] } },
    { id: "raydium", symbol: "RAY", name: "Raydium", image: "", current_price: 1.87, market_cap: 540000000, total_volume: 72000000, price_change_percentage_24h: 7.9, price_change_percentage_7d: 15.2, sparkline_in_7d: { price: [1.6, 1.62, 1.66, 1.7, 1.74, 1.78, 1.82, 1.87] } },
    { id: "bonk", symbol: "BONK", name: "Bonk", image: "", current_price: 0.0000124, market_cap: 980000000, total_volume: 210000000, price_change_percentage_24h: -4.2, price_change_percentage_7d: -9.6, sparkline_in_7d: { price: [0.0000138, 0.0000135, 0.0000131, 0.0000129, 0.0000127, 0.0000126, 0.0000125, 0.0000124] } },
    { id: "dogwifcoin", symbol: "WIF", name: "dogwifhat", image: "", current_price: 0.61, market_cap: 610000000, total_volume: 145000000, price_change_percentage_24h: 6.3, price_change_percentage_7d: -2.1, sparkline_in_7d: { price: [0.63, 0.62, 0.60, 0.59, 0.58, 0.59, 0.60, 0.61] } },
    { id: "pyth-network", symbol: "PYTH", name: "Pyth Network", image: "", current_price: 0.098, market_cap: 560000000, total_volume: 48000000, price_change_percentage_24h: 2.1, price_change_percentage_7d: 4.8, sparkline_in_7d: { price: [0.093, 0.094, 0.095, 0.094, 0.096, 0.097, 0.097, 0.098] } },
    { id: "helium", symbol: "HNT", name: "Helium", image: "", current_price: 2.45, market_cap: 440000000, total_volume: 31000000, price_change_percentage_24h: -1.4, price_change_percentage_7d: 6.9, sparkline_in_7d: { price: [2.28, 2.31, 2.35, 2.38, 2.41, 2.43, 2.44, 2.45] } },
    { id: "orca", symbol: "ORCA", name: "Orca", image: "", current_price: 1.12, market_cap: 64000000, total_volume: 18000000, price_change_percentage_24h: 18.6, price_change_percentage_7d: 31.0, sparkline_in_7d: { price: [0.85, 0.88, 0.92, 0.96, 1.0, 1.04, 1.08, 1.12] } },
    { id: "marinade", symbol: "MNDE", name: "Marinade", image: "", current_price: 0.052, market_cap: 48000000, total_volume: 2200000, price_change_percentage_24h: 0.8, price_change_percentage_7d: -3.3, sparkline_in_7d: { price: [0.054, 0.053, 0.053, 0.052, 0.052, 0.051, 0.052, 0.052] } },
    { id: "drift-protocol", symbol: "DRIFT", name: "Drift Protocol", image: "", current_price: 0.34, market_cap: 118000000, total_volume: 9500000, price_change_percentage_24h: 9.4, price_change_percentage_7d: 12.7, sparkline_in_7d: { price: [0.30, 0.31, 0.31, 0.32, 0.32, 0.33, 0.33, 0.34] } }
  ]
};
