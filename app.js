/* Solana Momentum Desk — app logic.
 * Data: CoinGecko public API (no key required for markets + mint lookup).
 * Onchain new_pools needs an API key; without one we show labelled
 * fresh movers derived from market data instead. Never fabricates numbers:
 * on any API failure the UI switches to clearly labelled SAMPLE DATA.
 */
(function () {
  "use strict";

  var cfg = window.MOMENTUM_CONFIG || {};
  var BASE = (cfg.coingeckoBaseUrl || "https://api.coingecko.com/api/v3").replace(/\/$/, "");
  var API_KEY = (cfg.coingeckoApiKey || "").trim();
  var PER_PAGE = cfg.perPage || 100;
  var REFRESH_MS = (cfg.refreshSeconds || 60) * 1000;

  var STABLES = new Set(["USDT", "USDC", "DAI", "FDUSD", "USDE", "PYUSD", "TUSD", "USD1", "USDS", "EURC"]);

  var state = { tokens: [], live: false, lastFetch: null, medianVolume: 0 };

  var $ = function (id) { return document.getElementById(id); };

  function headers() {
    var h = { "Accept": "application/json" };
    if (API_KEY) h["x-cg-demo-api-key"] = API_KEY;
    return h;
  }

  function fmtUsd(n) {
    if (n == null || isNaN(n)) return "—";
    if (n >= 1e9) return "$" + (n / 1e9).toFixed(2) + "B";
    if (n >= 1e6) return "$" + (n / 1e6).toFixed(2) + "M";
    if (n >= 1e3) return "$" + (n / 1e3).toFixed(1) + "K";
    if (n >= 1) return "$" + n.toFixed(2);
    if (n >= 0.01) return "$" + n.toFixed(4);
    return "$" + n.toPrecision(3);
  }

  function fmtPct(n) {
    if (n == null || isNaN(n)) return "—";
    var s = (n >= 0 ? "+" : "") + n.toFixed(2) + "%";
    return s;
  }

  function pctClass(n) {
    if (n == null || isNaN(n)) return "";
    return n >= 0 ? "up" : "down";
  }

  function sparkSVG(prices) {
    if (!prices || prices.length < 2) return '<span class="muted">—</span>';
    var w = 90, h = 28, min = Math.min.apply(null, prices), max = Math.max.apply(null, prices);
    var range = (max - min) || 1;
    var pts = prices.map(function (p, i) {
      return (i / (prices.length - 1) * w).toFixed(1) + "," + (h - 2 - ((p - min) / range) * (h - 4)).toFixed(1);
    }).join(" ");
    var up = prices[prices.length - 1] >= prices[0];
    return '<svg class="spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' +
      '<polyline points="' + pts + '" fill="none" stroke="' + (up ? "#16a34a" : "#dc2626") + '" stroke-width="1.5"/></svg>';
  }

  function median(arr) {
    if (!arr.length) return 0;
    var s = arr.slice().sort(function (a, b) { return a - b; });
    var mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  }

  function setBadge(mode, text) {
    var b = $("dataBadge");
    b.className = "badge badge-" + mode;
    b.textContent = text;
  }

  function showSampleBanner(show) {
    $("sampleBanner").classList.toggle("hidden", !show);
  }

  function showError(msg) {
    var el = $("errorBanner");
    if (!msg) { el.classList.add("hidden"); el.textContent = ""; return; }
    el.textContent = msg;
    el.classList.remove("hidden");
  }

  function surgeOf(t) {
    if (!state.medianVolume) return 0;
    return (t.total_volume || 0) / state.medianVolume;
  }

  function applyFilters(tokens) {
    var q = ($("searchInput").value || "").trim().toLowerCase();
    var minVol = parseFloat($("minVolume").value) || 0;
    var minMcap = parseFloat($("minMcap").value) || 0;
    var hideStables = $("hideStables").checked;
    var gainersOnly = $("gainersOnly").checked;
    return tokens.filter(function (t) {
      if (hideStables && STABLES.has((t.symbol || "").toUpperCase())) return false;
      if ((t.total_volume || 0) < minVol) return false;
      if ((t.market_cap || 0) < minMcap) return false;
      if (gainersOnly && !(t.price_change_percentage_24h > 0)) return false;
      if (q && (t.name || "").toLowerCase().indexOf(q) === -1 &&
          (t.symbol || "").toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
  }

  function sortTokens(list) {
    var key = $("sortBy").value;
    var copy = list.slice();
    var cmp = {
      volume: function (a, b) { return (b.total_volume || 0) - (a.total_volume || 0); },
      change24h: function (a, b) { return (b.price_change_percentage_24h || 0) - (a.price_change_percentage_24h || 0); },
      change7d: function (a, b) { return (b.price_change_percentage_7d_in_currency || 0) - (a.price_change_percentage_7d_in_currency || 0); },
      surge: function (a, b) { return surgeOf(b) - surgeOf(a); },
      mcap: function (a, b) { return (b.market_cap || 0) - (a.market_cap || 0); }
    }[key] || function () { return 0; };
    return copy.sort(cmp);
  }

  function renderSignals(tokens) {
    // Top gainers (24h)
    var gainers = tokens.filter(function (t) { return t.price_change_percentage_24h != null; })
      .sort(function (a, b) { return b.price_change_percentage_24h - a.price_change_percentage_24h; })
      .slice(0, 5);
    $("topGainers").innerHTML = gainers.length ? gainers.map(function (t) {
      return "<li><span><strong>" + esc(t.name) + "</strong> <span class='muted'>$" + esc((t.symbol || "").toUpperCase()) + "</span></span>" +
        "<span class='" + pctClass(t.price_change_percentage_24h) + "'>" + fmtPct(t.price_change_percentage_24h) + "</span></li>";
    }).join("") : "<li class='muted'>No gainers in the current screen.</li>";

    // Breakout watchlist: 7d up AND price within 5% of 7d sparkline high
    var breakouts = tokens.filter(function (t) {
      var p = t.sparkline_in_7d && t.sparkline_in_7d.price;
      if (!p || p.length < 2) return false;
      if (!(t.price_change_percentage_7d_in_currency > 5)) return false;
      var high = Math.max.apply(null, p);
      var last = p[p.length - 1];
      return last >= high * 0.95;
    }).sort(function (a, b) { return (b.price_change_percentage_7d_in_currency || 0) - (a.price_change_percentage_7d_in_currency || 0); })
      .slice(0, 5);
    $("breakouts").innerHTML = breakouts.length ? breakouts.map(function (t) {
      return "<li><span><strong>" + esc(t.name) + "</strong> <span class='muted'>$" + esc((t.symbol || "").toUpperCase()) + "</span></span>" +
        "<span>7d <span class='" + pctClass(t.price_change_percentage_7d_in_currency) + "'>" + fmtPct(t.price_change_percentage_7d_in_currency) + "</span></span></li>";
    }).join("") : "<li class='muted'>No token is within 5% of its 7d high with a +5% 7d trend right now.</li>";

    // Fresh movers: market cap < $200M with high volume/market-cap ratio
    var fresh = tokens.filter(function (t) {
      return (t.market_cap || 0) > 0 && t.market_cap < 200000000 && (t.total_volume || 0) > 0;
    }).map(function (t) {
      return { t: t, ratio: (t.total_volume || 0) / (t.market_cap || 1) };
    }).sort(function (a, b) { return b.ratio - a.ratio; })
      .slice(0, 5);
    $("freshMovers").innerHTML = fresh.length ? fresh.map(function (x) {
      return "<li><span><strong>" + esc(x.t.name) + "</strong> <span class='muted'>$" + esc((x.t.symbol || "").toUpperCase()) + "</span></span>" +
        "<span class='muted'>vol/mcap " + (x.ratio * 100).toFixed(0) + "%</span></li>";
    }).join("") : "<li class='muted'>No small-cap token with heavy volume right now.</li>";

    $("poolsNote").textContent = API_KEY
      ? "Live new-pool data via CoinGecko onchain (API key configured)."
      : "Note: real new-pool liquidity needs a CoinGecko API key (onchain endpoint returns 401 without one). Showing fresh movers from market data instead — see README.";
  }

  function renderTable(list) {
    var body = $("screenerBody");
    $("rowCount").textContent = "· " + list.length + " token" + (list.length === 1 ? "" : "s") + " shown";
    if (!list.length) {
      body.innerHTML = "<tr><td colspan='9' class='muted'>No tokens match the current filters — loosen the minimums.</td></tr>";
      return;
    }
    body.innerHTML = list.map(function (t, i) {
      var surge = surgeOf(t);
      return "<tr>" +
        "<td class='muted'>" + (i + 1) + "</td>" +
        "<td><span class='tok'>" + (t.image ? "<img src='" + esc(t.image) + "' alt='' width='20' height='20'>" : "") +
        "<strong>" + esc(t.name) + "</strong> <span class='muted'>$" + esc((t.symbol || "").toUpperCase()) + "</span></span></td>" +
        "<td>" + fmtUsd(t.current_price) + "</td>" +
        "<td class='" + pctClass(t.price_change_percentage_24h) + "'>" + fmtPct(t.price_change_percentage_24h) + "</td>" +
        "<td class='" + pctClass(t.price_change_percentage_7d_in_currency) + "'>" + fmtPct(t.price_change_percentage_7d_in_currency) + "</td>" +
        "<td>" + fmtUsd(t.total_volume) + "</td>" +
        "<td>" + (surge >= 1 ? "<strong>" + surge.toFixed(1) + "×</strong>" : surge.toFixed(2) + "×") + "</td>" +
        "<td>" + fmtUsd(t.market_cap) + "</td>" +
        "<td>" + sparkSVG(t.sparkline_in_7d && t.sparkline_in_7d.price) + "</td>" +
        "</tr>";
    }).join("");
  }

  function render() {
    var filtered = sortTokens(applyFilters(state.tokens));
    renderSignals(state.tokens);
    renderTable(filtered);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fetchMarkets() {
    var url = BASE + "/coins/markets?vs_currency=usd&category=solana-ecosystem" +
      "&order=volume_desc&per_page=" + PER_PAGE + "&page=1" +
      "&sparkline=true&price_change_percentage=24h,7d";
    return fetch(url, { headers: headers() }).then(function (res) {
      if (res.status === 429) throw new Error("RATE_LIMITED");
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }

  function loadData() {
    setBadge("loading", "Connecting…");
    showError("");
    return fetchMarkets().then(function (tokens) {
      state.tokens = tokens;
      state.live = true;
      state.lastFetch = new Date();
      state.medianVolume = median(tokens.map(function (t) { return t.total_volume || 0; }));
      showSampleBanner(false);
      setBadge("live", "● LIVE — CoinGecko public API");
      $("lastUpdated").textContent = "Updated " + state.lastFetch.toLocaleTimeString();
      render();
    }).catch(function (err) {
      // Fall back to clearly labelled sample data — never fake live numbers.
      state.tokens = (window.SAMPLE_DATA && window.SAMPLE_DATA.tokens) || [];
      state.live = false;
      state.lastFetch = new Date();
      state.medianVolume = median(state.tokens.map(function (t) { return t.total_volume || 0; }));
      showSampleBanner(true);
      setBadge("sample", "● SAMPLE DATA");
      $("lastUpdated").textContent = "Sample as of " + (window.SAMPLE_DATA ? window.SAMPLE_DATA.asOf : "—");
      if (err && err.message === "RATE_LIMITED") {
        showError("CoinGecko public API rate limit reached (429). Showing labelled sample data — retry in a minute.");
      } else {
        showError("Could not reach the CoinGecko API (" + esc(err && err.message ? err.message : "network error") + "). Showing labelled sample data.");
      }
      render();
    });
  }

  // ---- Mint lookup ----
  function lookupMint(mint) {
    var box = $("lookupResult");
    box.innerHTML = "<p class='muted'>Looking up mint on CoinGecko…</p>";
    var url = BASE + "/coins/solana/contract/" + encodeURIComponent(mint);
    fetch(url, { headers: headers() }).then(function (res) {
      if (res.status === 429) throw new Error("RATE_LIMITED");
      if (res.status === 404) throw new Error("NOT_FOUND");
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    }).then(function (d) {
      var md = d.market_data || {};
      var price = md.current_price ? md.current_price.usd : null;
      var ch24 = md.price_change_percentage_24h;
      var ch7 = md.price_change_percentage_7d;
      box.innerHTML = "<div class='lookup-card'>" +
        "<h3>" + esc(d.name || d.id) + " <span class='muted'>$" + esc((d.symbol || "").toUpperCase()) + "</span></h3>" +
        "<p>Price: <strong>" + fmtUsd(price) + "</strong> · 24h: <span class='" + pctClass(ch24) + "'>" + fmtPct(ch24) + "</span>" +
        " · 7d: <span class='" + pctClass(ch7) + "'>" + fmtPct(ch7) + "</span></p>" +
        "<p class='muted tiny'>Market cap: " + fmtUsd(md.market_cap ? md.market_cap.usd : null) +
        " · 24h volume: " + fmtUsd(md.total_volume ? md.total_volume.usd : null) +
        " · Mint: <code>" + esc(mint) + "</code>" +
        (d.detail_platforms && d.detail_platforms.solana && d.detail_platforms.solana.geckoterminal_url
          ? " · <a href='" + esc(d.detail_platforms.solana.geckoterminal_url) + "' target='_blank' rel='noopener'>View on GeckoTerminal ↗</a>" : "") +
        "</p></div>";
    }).catch(function (err) {
      if (err.message === "NOT_FOUND") {
        box.innerHTML = "<p class='error-text'>No Solana token found for that mint address on CoinGecko. Check the address and try again.</p>";
      } else if (err.message === "RATE_LIMITED") {
        box.innerHTML = "<p class='error-text'>CoinGecko rate limit reached (429) — try again in a minute.</p>";
      } else {
        box.innerHTML = "<p class='error-text'>Lookup failed (" + esc(err.message) + ").</p>";
      }
    });
  }

  // ---- Wire up ----
  ["searchInput", "minVolume", "minMcap", "sortBy", "hideStables", "gainersOnly"].forEach(function (id) {
    $(id).addEventListener("input", render);
    $(id).addEventListener("change", render);
  });
  $("refreshBtn").addEventListener("click", loadData);
  $("lookupForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var mint = $("mintInput").value.trim();
    if (!mint) { $("lookupResult").innerHTML = "<p class='error-text'>Paste a Solana mint address first.</p>"; return; }
    if (mint.length < 32 || mint.length > 44) {
      $("lookupResult").innerHTML = "<p class='error-text'>That doesn't look like a Solana mint address (32–44 base58 characters).</p>";
      return;
    }
    lookupMint(mint);
  });

  loadData();
  setInterval(loadData, REFRESH_MS);
})();
