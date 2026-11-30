/*
 * ============================================================================
 * BLUE-BUTTON NEXT 2.8.3 — UNIVERSAL SOURCE AGGREGATOR FOR LAMPA
 * ============================================================================
 * Strict ES5 single-file bundle (40 modules). The src/ tree is not in this repository:
 * modules are replaced in place with tools/splice_module.js (see CHANGELOG.md).
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== "undefined") {
    // Do not run twice and do not run next to an old 2.4.x copy (it would add a second blue button)
    if (window.plugin_blue_button_next_loaded || window.plugin_blue_button_next_2_4_0_full_loaded) return;
    window.plugin_blue_button_next_loaded = true;
    window.plugin_blue_button_next_2_4_0_full_loaded = true;
  }


// ==================== MODULE: src/core/config.js ====================
/*
 * BLUE-BUTTON NEXT 2.6.0 — Core Configuration
 * Strict ES5 module. Zero external plugin dependencies.
 *
 * 2.5.0: per-source time budgets raised (Lampac servers need far more than 7-11 s to answer
 * every balancer — official Lampac online.js waits up to 60 s per balancer), search cache is
 * opt-in, new sources UAKino API / GPBX / Luma Vision.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  BB.VERSION = '2.8.3';
  BB.EDITION = 'FULL';
  BB.RELEASE_LABEL = 'BLUE-BUTTON NEXT 2.8.3';
  // IDs stay unchanged so saved settings, enabled-source maps and tokens survive the upgrade.
  BB.PLUGIN_ID = 'blue_button_next_v2_full';
  BB.COMPONENT_ID = 'blue_button_next_v2_aggregator';
  BB.STORAGE_PREFIX = 'bb9_';
  BB.BOOT_FLAG = '__bb2_6_0_booted__';

  BB.SOURCE_MODES = {
    INSTALLED: 'installed',
    BUILTIN: 'builtin',
    HYBRID: 'hybrid'
  };

  BB.STATUS = {
    SUCCESS: 'SUCCESS',
    PARTIAL: 'PARTIAL',
    EMPTY: 'EMPTY',
    HTTP_ERROR: 'HTTP_ERROR',
    NETWORK_ERROR: 'NETWORK_ERROR',
    CORS_ERROR: 'CORS_ERROR',
    TIMEOUT: 'TIMEOUT',
    PARSE_ERROR: 'PARSE_ERROR',
    AUTH_REQUIRED: 'AUTH_REQUIRED',
    DISABLED: 'DISABLED',
    SKIPPED: 'SKIPPED'
  };

  // Total time budget of one source inside one search (ms). When the budget runs out the source
  // returns everything collected so far and is marked PARTIAL (nothing already received is lost).
  BB.SOURCE_TIMEOUTS = {
    lumio: 30000,
    smotret24: 30000,
    z01: 30000,
    wtch: 30000,
    skaz: 30000,
    arkmv: 6000, // 2.8.0: 15 -> 6 s, the server did not answer in the 2026-11-29 and 2026-11-30 probes
    showwwy: 30000,
    lvid: 30000,
    bwa_custom: 30000,
    gpbx: 30000,
    lumavision: 30000,
    uakino_api: 25000,
    harvest: 11000, // 2.8.3: whole search fits in SEARCH_HARD_LIMIT_MS (owner: "максимум 10–13 секунд")
    harvestSeries: 11000, // series open other seasons/voices only while time is left
    onlinemod_rezka: 25000,
    fx_filmix: 20000,
    onlinemod_cdnvideohub: 20000,
    onlinemod_collaps: 15000,
    onlinemod_anilibria: 15000,
    uafresh_uaserials: 20000,
    uafresh_uaflix: 20000,
    uafresh_eneyida: 20000,
    uafresh_uafilm: 20000,
    uafresh_kinotron: 20000,
    uafresh_anitube: 20000,
    uafresh_animeua: 20000,
    uafresh_uakino: 20000
  };

  // Hard ceiling for a whole search session; after it every unfinished source is flushed as PARTIAL.
  // 2.8.0: 60 -> 50 s; the list is shown as soon as the first variants arrive, so the user does
  // not wait for this limit any more — it only stops sources that never answer.
  // 2.8.3: 12 s for the whole search (owner: "зайшов — воно вже знайшло, максимум 10–13 секунд").
  // A source that has not finished by then gives what it has found so far.
  BB.SEARCH_HARD_LIMIT_MS = 12000;

  // 2.8.0: the list opens by itself when this many variants are found, or when the first variant
  // has been on hand for REVEAL_AFTER_MS; everything found later is added to the open list.
  // 2.8.3: the list is NOT opened while the search runs (owner asked for a finished list).
  // "Показать сейчас" on the search screen still opens it earlier on demand.
  BB.AUTO_REVEAL = false;
  BB.REVEAL_MIN_ITEMS = 12;
  BB.REVEAL_AFTER_MS = 2500;

  // Lampac protocol limits (per balancer)
  BB.LAMPAC_LIMITS = {
    balancerTimeoutMs: 20000,   // one balancer request
    hopTimeoutMs: 15000,        // one followed link (voice / season page)
    maxHopDepth: 3,             // voice -> season -> episodes
    maxLinksPerBalancer: 80,    // safety cap against runaway pagination
    hopConcurrency: 4,
    balancerConcurrency: 6
  };

  BB.FOUR_K_CAPABLE = {
    lumio: true,
    onlinemod_cdnvideohub: true,
    fx_filmix: true,
    onlinemod_rezka: true,
    z01: true,
    smotret24: true,
    wtch: true,
    skaz: true,
    bwa_custom: true,
    uakino_api: true
  };

  BB.DEFAULTS = {
    uiLang: '',
    sourceMode: 'hybrid', // 'installed' | 'builtin' | 'hybrid' (all available)
    proxyMode: 'off',
    timeoutMs: 20000,
    // 2.8.0: 6 -> 32. Sources are different servers; with 6 at a time the rest waited in a queue
    // behind the slow ones (installed plugins need 5–15 s), measured live on 2026-11-30.
    maxConcurrency: 32,
    cacheTtlMs: 20 * 60 * 1000,
    // Cache is opt-in: the blue button must always start a real search (ТЗ п.2).
    cacheEnabled: false,
    langPref: 'uk,ru,en',
    preferFormat: 'hls',
    corsProxy: '',
    fxToken: '',
    z01PremKey: '',
    showyToken: '',
    lvidToken: '',
    customBwaHost: '',
    gpbxUid: '',
    gpbxEmail: '',
    lumaToken: '',
    enabledSources: {
      lumio: true,
      onlinemod_rezka: true,
      onlinemod_collaps: true,
      onlinemod_cdnvideohub: true,
      onlinemod_anilibria: true,
      fx_filmix: true,
      uakino_api: true,
      uafresh_uaserials: true,
      uafresh_uaflix: true,
      uafresh_eneyida: true,
      uafresh_uafilm: true,
      uafresh_kinotron: true,
      uafresh_anitube: true,
      uafresh_animeua: true,
      uafresh_uakino: true,
      smotret24: true,
      z01: true,
      wtch: true,
      skaz: false,  // 2026-11-29: /lite/events answers accsdb "Войдите в аккаунт" without an account
      arkmv: false, // 2026-11-29: hdpoisk.ru:2053 unreachable (timeout > 15 s)
      showwwy: false,
      lvid: false,
      bwa_custom: false,
      gpbx: false,
      lumavision: false
    }
  };

  BB.QUALITY_RANKS = {
    '2160p': 2160,
    '4k': 2160,
    'uhd': 2160,
    '1440p': 1440,
    '2k': 1440,
    '1080p': 1080,
    'fhd': 1080,
    '720p': 720,
    'hd': 720,
    '480p': 480,
    'sd': 480,
    '360p': 360,
    '240p': 240,
    'unknown': 0
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/core/utils.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Core Utilities, Sanitizers & Stream Decoders
 * Strict ES5. Includes PlayerJS (#2), HDrezka trash-base64, Lampac relayLink.fv decoders,
 * strict playable URL validator, secret redaction, strict movie/series detection, and title scoring.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function trim(str) {
    return String(str == null ? '' : str).replace(/^\s+|\s+$/g, '');
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function decodeEntities(str) {
    return String(str == null ? '' : str)
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#039;|&apos;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&nbsp;/g, ' ');
  }

  function stripTags(str) {
    return trim(decodeEntities(String(str == null ? '' : str).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' '));
  }

  // Redacts tokens, cookies, passwords, and API keys from URLs or text before logging
  function sanitizeUrl(url) {
    var s = String(url == null ? '' : url);
    if (!s) return '';
    return s.replace(/([?&](?:token|user_dev_token|showy_token|alpac_token|api_?key|key|secret|pass|password|cookie|auth|access_token|session|uid)=)([^&#\s]+)/gi, '$1[REDACTED]');
  }

  function sanitizeText(str) {
    var s = String(str == null ? '' : str);
    if (!s) return '';
    s = sanitizeUrl(s);
    s = s.replace(/("(?:token|user_dev_token|showy_token|alpac_token|api_?key|password|secret|cookie|authorization|x-zprem-key)"\s*:\s*")([^"]*)(")/gi, '$1[REDACTED]$3');
    s = s.replace(/(authorization|cookie|set-cookie|x-zprem-key)\s*:\s*([^\r\n;]+)/gi, '$1: [REDACTED]');
    return s;
  }

  function safeSnippet(raw, maxLen) {
    var limit = maxLen || 180;
    if (raw == null) return '';
    var text = '';
    if (typeof raw === 'string') {
      text = raw;
    } else {
      try { text = JSON.stringify(raw); } catch (e) { text = String(raw); }
    }
    text = sanitizeText(text).replace(/[\r\n\t]+/g, ' ').replace(/\s+/g, ' ');
    text = trim(text);
    if (text.length > limit) return text.slice(0, limit) + '...';
    return text;
  }

  function preferredProtocol() {
    try {
      if (root.location && root.location.protocol === 'https:') return 'https:';
    } catch (e) {}
    return 'http:';
  }

  function isHttpsContext() {
    return preferredProtocol() === 'https:';
  }

  function safeAtob(b64) {
    var clean = String(b64 || '').replace(/[^A-Za-z0-9+/=]/g, '');
    while (clean.length % 4 !== 0) clean += '=';
    if (typeof atob === 'function') {
      try { return atob(clean); } catch (e) {}
    }
    if (typeof Buffer !== 'undefined') {
      try { return Buffer.from(clean, 'base64').toString('binary'); } catch (e2) {}
    }
    var chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
    var output = '';
    var i = 0;
    while (i < clean.length) {
      var e1 = chars.indexOf(clean.charAt(i++));
      var e2 = chars.indexOf(clean.charAt(i++));
      var e3 = chars.indexOf(clean.charAt(i++));
      var e4 = chars.indexOf(clean.charAt(i++));
      var c1 = (e1 << 2) | (e2 >> 4);
      var c2 = ((e2 & 15) << 4) | (e3 >> 2);
      var c3 = ((e3 & 3) << 6) | e4;
      output += String.fromCharCode(c1);
      if (e3 !== 64) output += String.fromCharCode(c2);
      if (e4 !== 64) output += String.fromCharCode(c3);
    }
    return output;
  }

  function decodeBase64Utf8(b64) {
    var bin = safeAtob(b64);
    try {
      return decodeURIComponent(escape(bin));
    } catch (e) {
      return bin;
    }
  }

  // PlayerJS "#2..." obfuscated stream/playlist decoder (used by UAFresh / Ashdi / Tortuga / Zetvideo)
  function decodePlayerjs(str) {
    var s = trim(str);
    if (!s) return '';
    if (s.indexOf('#2') !== 0) return s;
    var body = s.slice(2);
    var trashPatterns = ['//_//', '//==//', '//@//', '//##//', '//#//'];
    var i;
    for (i = 0; i < trashPatterns.length; i++) {
      body = body.split(trashPatterns[i]).join('');
    }
    body = body.replace(/\/\/[^/]{2,12}\/\//g, '');
    return decodeBase64Utf8(body);
  }

  // HDrezka trash-base64 stream decoder (derived from online_mod rezka2)
  function decodeRezkaStreams(raw) {
    var s = trim(raw);
    if (!s) return '';
    if (s.indexOf('#h') === 0) {
      var body = s.slice(2);
      var trash = ['//_//', '$$#!!@#!@##', '^^^!@##!!##', '####^!!##!@@', '@@@@@!^!^^^', '$$!!@$$@^!@#$$@'];
      var i;
      body = body.replace(/\/\/_\/\//g, '');
      if (typeof btoa === 'function' || typeof Buffer !== 'undefined') {
        var enc = function (x) {
          if (typeof btoa === 'function') return btoa(x);
          return Buffer.from(x, 'binary').toString('base64');
        };
        for (i = 0; i < trash.length; i++) {
          body = body.split(enc(trash[i])).join('');
        }
      }
      s = decodeBase64Utf8(body);
    }
    return s;
  }

  // Lampac / Skaz relayLink {"fv": "..."} reversed-base64 decoder
  function decodeLampacRelayLink(input) {
    if (!input) return '';
    var fv = '';
    if (typeof input === 'object' && input.fv) {
      fv = String(input.fv);
    } else if (typeof input === 'string' && input.indexOf('{') === 0) {
      try {
        var parsed = JSON.parse(input);
        if (parsed && parsed.fv) fv = String(parsed.fv);
      } catch (e) {}
    }
    if (!fv) return typeof input === 'string' ? input : '';
    var rev = fv.split('').reverse().join('');
    var decoded = decodeBase64Utf8(rev);
    return trim(decoded);
  }

  // Strict playable stream URL validator: NEVER treats an HTML movie page or iframe page as playable!
  function isDirectPlayableUrl(url) {
    var u = trim(url);
    if (!u || u.length < 10) return false;
    if (!/^https?:\/\//i.test(u)) return false;
    var lower = u.toLowerCase();
    // Explicitly reject HTML pages, embeds, and non-media endpoints
    if (/\.(html?|php|asp|aspx|jsp)(\?|#|$)/i.test(lower)) {
      if (!/(\.m3u8|\.mp4|\.mpd|\.mkv|\.ts|\/hls\/|\/stream\/|\/manifest|\/proxy\/|\/video\/)/i.test(lower)) {
        return false;
      }
    }
    if (/\/(embed|iframe|player)\/[^.?]*$/i.test(lower) && !/(\.m3u8|\.mp4|\.mpd)/i.test(lower)) {
      return false;
    }
    if (/\.(m3u8|m3u|mp4|mpd|webm|mkv|ts)(\?|#|$)/i.test(lower)) return true;
    if (/(\/hls\/|\/dash\/|\/stream\/|\/manifest|\/proxy\/|\/get_stream|\/videoplayback|\/master\.|\/index\.m3u8|:hls:|\/lite\/[^/]+\/video(\?|$|\/)|\/proxyimg\/|\/play\?)/i.test(lower)) {
      return true;
    }
    return false;
  }

  function detectStreamFormat(url, hint) {
    var h = String(hint || '').toLowerCase();
    var u = String(url || '').toLowerCase();
    if (h === 'hls' || /\.m3u8(\?|#|$)/i.test(u) || u.indexOf(':hls:') !== -1 || u.indexOf('/hls/') !== -1) return 'hls';
    if (h === 'dash' || /\.mpd(\?|#|$)/i.test(u) || u.indexOf('/dash/') !== -1) return 'dash';
    if (h === 'mp4' || /\.mp4(\?|#|$)/i.test(u)) return 'mp4';
    if (/\.mkv(\?|#|$)/i.test(u)) return 'mkv';
    if (/\.webm(\?|#|$)/i.test(u)) return 'webm';
    return 'unknown';
  }

  function parseQualityLabel(raw) {
    var s = String(raw == null ? '' : raw).toLowerCase();
    if (!s) return { label: 'Unknown', rank: 0 };
    if (/2160|4k|uhd/.test(s)) return { label: '2160p', rank: 2160 };
    if (/1440|2k/.test(s)) return { label: '1440p', rank: 1440 };
    if (/1080|fhd/.test(s)) return { label: '1080p', rank: 1080 };
    if (/720|\bhd\b/.test(s)) return { label: '720p', rank: 720 };
    if (/480|\bsd\b/.test(s)) return { label: '480p', rank: 480 };
    if (/360/.test(s)) return { label: '360p', rank: 360 };
    if (/240/.test(s)) return { label: '240p', rank: 240 };
    return { label: 'Unknown', rank: 0 };
  }

  function parseQualitiesString(str) {
    var map = {};
    var text = trim(str);
    if (!text) return map;
    var parts = text.split(',');
    var i, m, qLabel, urlPart, urls, k, candidate;
    for (i = 0; i < parts.length; i++) {
      m = /^\s*\[([^\]]+)\]\s*(.+)$/.exec(parts[i]);
      if (!m) continue;
      qLabel = parseQualityLabel(m[1]).label;
      if (qLabel === 'Unknown') qLabel = trim(m[1]);
      urlPart = trim(m[2]);
      urls = urlPart.split(/\s+or\s+/i);
      for (k = 0; k < urls.length; k++) {
        candidate = trim(urls[k]);
        if (candidate.indexOf('//') === 0) candidate = 'https:' + candidate;
        if (isDirectPlayableUrl(candidate)) {
          if (!map[qLabel] || detectStreamFormat(candidate) === 'hls') {
            map[qLabel] = candidate;
          }
          break;
        }
      }
    }
    return map;
  }

  function pickBestQualityFromMap(qMap) {
    var bestLabel = 'Unknown';
    var bestRank = -1;
    var bestUrl = '';
    var k, q, u;
    if (!qMap || typeof qMap !== 'object') return { label: 'Unknown', rank: 0, url: '' };
    for (k in qMap) {
      if (!Object.prototype.hasOwnProperty.call(qMap, k)) continue;
      u = trim(qMap[k]);
      if (!u) continue;
      q = parseQualityLabel(k);
      if (q.rank > bestRank) {
        bestRank = q.rank;
        bestLabel = q.label !== 'Unknown' ? q.label : k;
        bestUrl = u;
      }
    }
    return { label: bestLabel, rank: bestRank < 0 ? 0 : bestRank, url: bestUrl };
  }

  function normalizeTitle(str) {
    return trim(String(str == null ? '' : str)
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/['"`«»„“]/g, '')
      .replace(/[^a-z0-9а-яіїєґ\s]/gi, ' ')
      .replace(/\s+/g, ' '));
  }

  function scoreTitleMatch(candidate, target) {
    var a = normalizeTitle(candidate);
    var b = normalizeTitle(target);
    if (!a || !b) return 0;
    if (a === b) return 100;
    if (a.indexOf(b) !== -1 || b.indexOf(a) !== -1) {
      // 2.6.3: a short title inside a long one ("зверь" in "сердце зверя ...") is not a match
      var ratio = Math.min(a.length, b.length) / Math.max(a.length, b.length);
      return ratio >= 0.5 ? 80 : 45;
    }
    var wa = a.split(' ');
    var wb = b.split(' ');
    var map = {};
    var i, hits = 0;
    for (i = 0; i < wb.length; i++) if (wb[i].length > 1) map[wb[i]] = true;
    for (i = 0; i < wa.length; i++) if (map[wa[i]]) hits++;
    return wb.length ? Math.round((hits / wb.length) * 70) : 0;
  }

  function extractYear(card) {
    if (!card) return '';
    var raw = card.release_date || card.first_air_date || card.year || '';
    var m = /(\d{4})/.exec(String(raw));
    return m ? m[1] : '';
  }

  // Strict movie vs series detection: NEVER turns a movie into a series because of empty seasons[] or 0 values
  function detectMediaType(card, extra) {
    var c = card || {};
    var ex = extra || {};
    if (typeof ex.isSerial === 'boolean') return ex.isSerial ? 'tv' : 'movie';
    var explicitEx = String(ex.mediaType || ex.type || '').toLowerCase();
    if (explicitEx === 'movie' || explicitEx === 'film') return 'movie';
    if (explicitEx === 'tv' || explicitEx === 'serial' || explicitEx === 'series') return 'tv';

    var explicitCard = String(c.media_type || c.type || '').toLowerCase();
    if (explicitCard === 'movie' || explicitCard === 'film') return 'movie';
    if (explicitCard === 'tv' || explicitCard === 'serial' || explicitCard === 'series') return 'tv';

    // TMDB movie cards have title + release_date (and no valid seasons)
    var hasPositiveSeasons = (typeof c.number_of_seasons === 'number' && c.number_of_seasons > 0) ||
      (Array.isArray(c.seasons) && c.seasons.length > 0);
    var hasFirstAir = !!trim(c.first_air_date || '');
    var hasReleaseDate = !!trim(c.release_date || '');
    var hasTvNameOnly = !!trim(c.name || '') && !trim(c.title || '');

    if (hasReleaseDate && !hasFirstAir && !hasPositiveSeasons) return 'movie';
    if (hasPositiveSeasons || hasFirstAir || hasTvNameOnly) return 'tv';
    return 'movie';
  }

  function buildQuery(params) {
    var parts = [];
    var k;
    for (k in params) {
      if (!Object.prototype.hasOwnProperty.call(params, k)) continue;
      if (params[k] === undefined || params[k] === null || params[k] === '') continue;
      parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(params[k])));
    }
    return parts.join('&');
  }

  function appendQueryParams(url, params) {
    var base = trim(url);
    if (!base) return '';
    var existing = {};
    var qIdx = base.indexOf('?');
    if (qIdx !== -1) {
      var qs = base.slice(qIdx + 1).split('&');
      for (var i = 0; i < qs.length; i++) {
        var eq = qs[i].indexOf('=');
        var key = eq === -1 ? qs[i] : qs[i].slice(0, eq);
        if (key) existing[decodeURIComponent(key)] = true;
      }
    }
    var toAdd = [];
    var k;
    for (k in params) {
      if (!Object.prototype.hasOwnProperty.call(params, k)) continue;
      if (params[k] === undefined || params[k] === null || params[k] === '') continue;
      if (existing[k]) continue;
      toAdd.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(params[k])));
    }
    if (!toAdd.length) return base;
    return base + (qIdx === -1 ? '?' : '&') + toAdd.join('&');
  }

  function detectLanguageFromText(text, fallback) {
    var s = String(text || '').toLowerCase();
    if (/\b(ukr|ua|укр|україн|бабай|цiкава|цікава|незупиняйпродакшн|dniprofilm|uafilm|eneyida|uaserials)\b/i.test(s)) return 'uk';
    if (/\b(eng|orig|original|оригинал|оригінал|english)\b/i.test(s)) return 'en';
    if (/\b(rus|ru|рус|дубляж|лостфильм|lostfilm|hdrezka|rhs|red head|кубик|jaskier|newstudio|anilibria|анилибрия|дублированный|многоголосый)\b/i.test(s)) return 'ru';
    return fallback || 'ru';
  }

  function isCloudflareOrCaptcha(text, status) {
    var s = String(text || '').toLowerCase();
    if (status === 403 || status === 503 || status === 429) {
      if (s.indexOf('cloudflare') !== -1 || s.indexOf('cf-browser-verification') !== -1 ||
          s.indexOf('just a moment') !== -1 || s.indexOf('captcha') !== -1 || s.indexOf('g-recaptcha') !== -1) {
        return true;
      }
    }
    if (s.indexOf('cf-chl-') !== -1 || s.indexOf('turnstile') !== -1 || s.indexOf('attention required! | cloudflare') !== -1) {
      return true;
    }
    return false;
  }

  BB.Utils = {
    trim: trim,
    escapeHtml: escapeHtml,
    decodeEntities: decodeEntities,
    stripTags: stripTags,
    sanitizeUrl: sanitizeUrl,
    sanitizeText: sanitizeText,
    safeSnippet: safeSnippet,
    preferredProtocol: preferredProtocol,
    isHttpsContext: isHttpsContext,
    safeAtob: safeAtob,
    decodeBase64Utf8: decodeBase64Utf8,
    decodePlayerjs: decodePlayerjs,
    decodeRezkaStreams: decodeRezkaStreams,
    decodeLampacRelayLink: decodeLampacRelayLink,
    isDirectPlayableUrl: isDirectPlayableUrl,
    detectStreamFormat: detectStreamFormat,
    parseQualityLabel: parseQualityLabel,
    parseQualitiesString: parseQualitiesString,
    pickBestQualityFromMap: pickBestQualityFromMap,
    normalizeTitle: normalizeTitle,
    scoreTitleMatch: scoreTitleMatch,
    extractYear: extractYear,
    detectMediaType: detectMediaType,
    buildQuery: buildQuery,
    appendQueryParams: appendQueryParams,
    detectLanguageFromText: detectLanguageFromText,
    isCloudflareOrCaptcha: isCloudflareOrCaptcha
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/core/smart_meta.js ====================

/*
 * BLUE-BUTTON NEXT 2.1.2 FULL — Unified Quality, Season & Episode Normalizers + Smart 4K Metadata
 * Strict ES5.
 *   - normalizeQuality(raw): single canonical quality detector & bucketizer.
 *   - normalizeSeasonNumber(rawSeason, fallbackText): canonical positive integer season parser
 *       (handles 1, "06", "S06", "S06E01", "Season 6", "Сезон 7", "6 сезон", "6-й сезон", etc.,
 *        never confuses episode numbers or years with season numbers).
 *   - normalizeEpisodeNumber(rawEpisode, fallbackText): canonical positive integer episode parser
 *       (handles 1, "05", "E05", "S06E05", "Episode 5", "Серия 5", "5 серия", "Серія 5", etc.,
 *        never confuses season numbers with episode numbers).
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function normalizeQuality(raw) {
    var orig = BB.Utils.trim(raw == null ? '' : String(raw));
    var low = orig.toLowerCase();
    if (!low || low === 'unknown' || low === 'неизвестно' || low === 'невідомо' || low === 'auto') {
      return { raw: orig, label: 'Unknown', bucket: 'unknown', rank: 0 };
    }

    if (/(?:^|[^0-9])2160p?(?:[^0-9]|$)|(?:^|[^a-z0-9])(4k|uhd)(?:[^a-z0-9]|$)|uhd[\s-]*blu[\s-]*ray/i.test(low)) {
      return { raw: orig, label: '2160p', bucket: '2160p', rank: 2160 };
    }
    if (/(?:^|[^0-9])1440p?(?:[^0-9]|$)|(?:^|[^a-z0-9])(2k|qhd)(?:[^a-z0-9]|$)/i.test(low)) {
      return { raw: orig, label: '1440p', bucket: '1440p', rank: 1440 };
    }
    if (/(?:^|[^0-9])1080p?(?:[^0-9]|$)|(?:^|[^a-z0-9])fhd(?:[^a-z0-9]|$)|full[\s-]*hd/i.test(low)) {
      return { raw: orig, label: '1080p', bucket: '1080p', rank: 1080 };
    }
    if (/(?:^|[^0-9])720p?(?:[^0-9]|$)|(?:^|[^a-z0-9])hd(?:[^a-z0-9]|$)/i.test(low)) {
      return { raw: orig, label: '720p', bucket: '720p', rank: 720 };
    }
    if (/(?:^|[^0-9])480p?(?:[^0-9]|$)|(?:^|[^a-z0-9])sd(?:[^a-z0-9]|$)/i.test(low)) {
      return { raw: orig, label: '480p', bucket: '480p', rank: 480 };
    }
    if (/(?:^|[^0-9])360p?(?:[^0-9]|$)/i.test(low)) {
      return { raw: orig, label: '360p', bucket: 'below_480', rank: 360 };
    }
    if (/(?:^|[^0-9])240p?(?:[^0-9]|$)/i.test(low)) {
      return { raw: orig, label: '240p', bucket: 'below_480', rank: 240 };
    }
    if (/(?:^|[^0-9])160p?(?:[^0-9]|$)/i.test(low)) {
      return { raw: orig, label: '160p', bucket: 'below_480', rank: 160 };
    }
    if (/(?:^|[^0-9])144p?(?:[^0-9]|$)/i.test(low)) {
      return { raw: orig, label: '144p', bucket: 'below_480', rank: 144 };
    }

    var numM = /(?:^|[^0-9])(\d{3,4})p?(?:[^0-9]|$)/i.exec(low);
    if (numM) {
      var h = Number(numM[1]);
      if (h >= 2000 && h <= 4320) return { raw: orig, label: '2160p', bucket: '2160p', rank: 2160 };
      if (h >= 1350 && h < 2000)  return { raw: orig, label: '1440p', bucket: '1440p', rank: 1440 };
      if (h >= 960 && h < 1350)   return { raw: orig, label: '1080p', bucket: '1080p', rank: 1080 };
      if (h >= 640 && h < 960)    return { raw: orig, label: '720p', bucket: '720p', rank: 720 };
      if (h >= 440 && h < 640)    return { raw: orig, label: '480p', bucket: '480p', rank: 480 };
      if (h >= 100 && h < 440)    return { raw: orig, label: h + 'p', bucket: 'below_480', rank: h };
    }

    return { raw: orig, label: 'Unknown', bucket: 'unknown', rank: 0 };
  }

  function extractExplicitSeasonFromText(text) {
    var s = BB.Utils.trim(text == null ? '' : String(text));
    if (!s) return null;
    var m;
    // S01E05 or S06 (never matches Episode/E06)
    m = /(?:^|[^a-z0-9а-яёіїє])s0*(\d{1,3})(?=(?:e\d+|[^0-9a-zа-яёіїє]|$))/i.exec(s);
    if (m) {
      var n1 = parseInt(m[1], 10);
      if (n1 >= 1 && n1 <= 200) return n1;
    }
    // "Season 6", "Сезон 07", "Сезон #2"
    m = /(?:season|сезон|сезона|сезоне|сезону)\s*[#№:\-.]?\s*0*(\d{1,3})(?:[^0-9]|$)/i.exec(s);
    if (m) {
      var n2 = parseInt(m[1], 10);
      if (n2 >= 1 && n2 <= 200) return n2;
    }
    // "6 сезон", "6-й сезон", "1st season"
    m = /(?:^|[^0-9])0*(\d{1,3})(?:\s*[-–]?\s*(?:й|ий|ой|я|ая|st|nd|rd|th))?\s*(?:season|сезон|сезона|сезону)(?:[^a-zа-яёіїє]|$)/i.exec(s);
    if (m) {
      var n3 = parseInt(m[1], 10);
      if (n3 >= 1 && n3 <= 200) return n3;
    }
    return null;
  }

  function normalizeSeasonNumber(rawSeason, fallbackText) {
    if (typeof rawSeason === 'number') {
      if (!isNaN(rawSeason) && rawSeason >= 1 && rawSeason <= 200) return Math.floor(rawSeason);
      return fallbackText ? extractExplicitSeasonFromText(fallbackText) : null;
    }
    var s = BB.Utils.trim(rawSeason == null ? '' : String(rawSeason));
    if (s) {
      if (/^\d{1,3}(?:\.0+)?$/.test(s)) {
        var pure = parseInt(s, 10);
        if (pure >= 1 && pure <= 200) return pure;
      }
      var fromRaw = extractExplicitSeasonFromText(s);
      if (fromRaw !== null) return fromRaw;
    }
    if (fallbackText) {
      return extractExplicitSeasonFromText(fallbackText);
    }
    return null;
  }

  function extractExplicitEpisodeFromText(text) {
    var s = BB.Utils.trim(text == null ? '' : String(text));
    if (!s) return null;
    var m;
    // Strict ES5 (no lookbehind): S01E05, E05, ep 5, ep.05, episode 5
    m = /(?:^|[^a-z0-9а-яёіїє])(?:s\d{1,3}\s*)?(?:e|ep\.?|episode)\s*[#№:\-.]?\s*0*(\d{1,4})(?:[^0-9]|$)/i.exec(s);
    if (m) {
      var n1 = parseInt(m[1], 10);
      if (n1 >= 1 && n1 <= 9999) return n1;
    }
    // "Серия 5", "Серія 5", "Эпизод 5", "Епізод 5"
    m = /(?:серия|серии|серія|серії|эпизод|епізод|выпуск)\s*[#№:\-.]?\s*0*(\d{1,4})(?:[^0-9]|$)/i.exec(s);
    if (m) {
      var n2 = parseInt(m[1], 10);
      if (n2 >= 1 && n2 <= 9999) return n2;
    }
    // "5 серия", "5-я серия", "5 серія"
    m = /(?:^|[^0-9])0*(\d{1,4})(?:\s*[-–]?\s*(?:я|ая|а|й|ий|st|nd|rd|th))?\s*(?:серия|серии|серія|серії|эпизод|епізод|episode)(?:[^a-zа-яёіїє]|$)/i.exec(s);
    if (m) {
      var n3 = parseInt(m[1], 10);
      if (n3 >= 1 && n3 <= 9999) return n3;
    }
    return null;
  }

  function normalizeEpisodeNumber(rawEpisode, fallbackText) {
    if (typeof rawEpisode === 'number') {
      if (!isNaN(rawEpisode) && rawEpisode >= 1 && rawEpisode <= 9999) return Math.floor(rawEpisode);
      return fallbackText ? extractExplicitEpisodeFromText(fallbackText) : null;
    }
    var s = BB.Utils.trim(rawEpisode == null ? '' : String(rawEpisode));
    if (s) {
      if (/^\d{1,4}(?:\.0+)?$/.test(s)) {
        var pure = parseInt(s, 10);
        if (pure >= 1 && pure <= 9999) return pure;
      }
      var fromRaw = extractExplicitEpisodeFromText(s);
      if (fromRaw !== null) return fromRaw;
    }
    if (fallbackText) {
      return extractExplicitEpisodeFromText(fallbackText);
    }
    return null;
  }

  function parseReleaseMetadata(raw) {
    var s = String(raw == null ? '' : raw);
    var low = s.toLowerCase();
    var norm = normalizeQuality(s);
    var releaseTag = '';
    var hdr = '';

    if (/bluray\s*remux|bd\s*remux|\bremux\b/i.test(low)) releaseTag = 'BluRay Remux';
    else if (/uhd\s*blu[\s-]?ray|4k\s*blu[\s-]?ray/i.test(low)) releaseTag = 'UHD Blu-ray';
    else if (/blu[\s-]?ray|bdrip|bdremux/i.test(low)) releaseTag = 'Blu-ray';
    else if (/web[\s-]?dl/i.test(low)) releaseTag = 'WEB-DL';
    else if (/web[\s-]?rip/i.test(low)) releaseTag = 'WEBRip';

    if (/dolby\s*vision|\bdovi\b|\bdv\b/i.test(low)) hdr = 'DV';
    else if (/hdr10\+|\bhdr10\b|\bhdr\b/i.test(low)) hdr = 'HDR';

    return {
      raw: norm.raw,
      label: norm.label,
      bucket: norm.bucket,
      rank: norm.rank,
      releaseTag: releaseTag,
      hdr: hdr,
      isVerified4K: norm.bucket === '2160p'
    };
  }

  function pushUniqueVariant(arr, seen, val) {
    var cleaned = BB.Utils.trim(val);
    if (!cleaned || cleaned.length < 2) return;
    var key = BB.Utils.normalizeTitle(cleaned);
    if (!key || seen[key]) return;
    seen[key] = true;
    arr.push(cleaned);
  }

  function buildTitleVariants(card, query) {
    var c = card || {};
    var q = query || {};
    var out = [];
    var seen = {};

    pushUniqueVariant(out, seen, q.title || c.title || c.name || '');
    pushUniqueVariant(out, seen, q.originalTitle || c.original_title || c.original_name || '');

    var altSources = [];
    if (Array.isArray(c.alternative_titles)) altSources = altSources.concat(c.alternative_titles);
    if (c.alternative_titles && Array.isArray(c.alternative_titles.titles)) altSources = altSources.concat(c.alternative_titles.titles);
    if (c.alternative_titles && Array.isArray(c.alternative_titles.results)) altSources = altSources.concat(c.alternative_titles.results);
    if (Array.isArray(c.alt_titles)) altSources = altSources.concat(c.alt_titles);

    for (var i = 0; i < altSources.length && out.length < 6; i++) {
      var entry = altSources[i];
      if (typeof entry === 'string') pushUniqueVariant(out, seen, entry);
      else if (entry && (entry.title || entry.name)) pushUniqueVariant(out, seen, entry.title || entry.name);
    }

    var baseLen = out.length;
    for (var j = 0; j < baseLen && out.length < 6; j++) {
      var colonIdx = out[j].indexOf(':');
      if (colonIdx > 2) pushUniqueVariant(out, seen, out[j].slice(0, colonIdx));
      if (out[j].indexOf('ё') !== -1 || out[j].indexOf('Ё') !== -1) {
        pushUniqueVariant(out, seen, out[j].replace(/ё/g, 'е').replace(/Ё/g, 'Е'));
      }
    }

    return out;
  }

  BB.Utils.normalizeQuality = normalizeQuality;
  BB.Utils.normalizeSeasonNumber = normalizeSeasonNumber;
  BB.Utils.normalizeEpisodeNumber = normalizeEpisodeNumber;
  BB.Utils.parseReleaseMetadata = parseReleaseMetadata;
  BB.Utils.buildTitleVariants = buildTitleVariants;
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/core/storage.js ====================

/*
 * BLUE-BUTTON NEXT v8.0.0 — Storage & EventBus
 * Strict ES5. Safe wrapper around Lampa.Storage with memory fallback.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};
  var memStore = {};

  function fullKey(key) {
    return BB.STORAGE_PREFIX + key;
  }

  var Storage = {
    get: function (key, fallback) {
      var fk = fullKey(key);
      if (root.Lampa && root.Lampa.Storage && typeof root.Lampa.Storage.get === 'function') {
        try {
          var v = root.Lampa.Storage.get(fk, fallback);
          return v === undefined || v === null || v === '' ? fallback : v;
        } catch (e) {}
      }
      return Object.prototype.hasOwnProperty.call(memStore, fk) ? memStore[fk] : fallback;
    },
    set: function (key, value) {
      var fk = fullKey(key);
      memStore[fk] = value;
      if (root.Lampa && root.Lampa.Storage && typeof root.Lampa.Storage.set === 'function') {
        try { root.Lampa.Storage.set(fk, value); } catch (e) {}
      }
    },
    getEnabledMap: function () {
      var saved = this.get('enabled_sources', null);
      var base = {};
      var k;
      for (k in BB.DEFAULTS.enabledSources) {
        if (Object.prototype.hasOwnProperty.call(BB.DEFAULTS.enabledSources, k)) {
          base[k] = BB.DEFAULTS.enabledSources[k];
        }
      }
      if (saved && typeof saved === 'object') {
        for (k in saved) {
          if (Object.prototype.hasOwnProperty.call(saved, k)) {
            base[k] = !!saved[k];
          }
        }
      }
      return base;
    },
    isSourceEnabled: function (sourceId) {
      var map = this.getEnabledMap();
      if (Object.prototype.hasOwnProperty.call(map, sourceId)) return !!map[sourceId];
      return true;
    },
    setSourceEnabled: function (sourceId, enabled) {
      var map = this.getEnabledMap();
      map[sourceId] = !!enabled;
      this.set('enabled_sources', map);
    }
  };

  function createEventBus() {
    var listeners = {};
    return {
      on: function (event, fn) {
        if (typeof fn !== 'function') return;
        listeners[event] = listeners[event] || [];
        listeners[event].push(fn);
      },
      off: function (event, fn) {
        if (!listeners[event]) return;
        if (!fn) { listeners[event] = []; return; }
        var next = [];
        for (var i = 0; i < listeners[event].length; i++) {
          if (listeners[event][i] !== fn) next.push(listeners[event][i]);
        }
        listeners[event] = next;
      },
      emit: function (event, payload) {
        var list = listeners[event];
        if (!list || !list.length) return;
        var copy = list.slice();
        for (var i = 0; i < copy.length; i++) {
          try { copy[i](payload); } catch (e) {}
        }
      }
    };
  }

  BB.Storage = Storage;
  BB.createEventBus = createEventBus;
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/core/i18n.js ====================

/*
 * BLUE-BUTTON NEXT 2.6.2 — Full Bilingual i18n (Russian / Ukrainian) & Token Masking
 * Strict ES5. Includes Hybrid Source Management, Installed Plugins Catalog & Manual Source strings.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var DICT = {
    ru: {
      movie: 'Фильм',
      tv: 'Сериал',
      loader_searching: 'Поиск источников',
      loader_checked_prefix: 'Проверено',
      loader_checked_of: 'из',
      loader_checked_suffix: 'источников',
      episodes_short: 'серий',
      seasons_short: 'сез.',
      sources_short: 'ист.',
      variants_title: 'Варианты воспроизведения',
      loader_found: 'Найдено вариантов',
      stat_movies: 'Найдено фильмов',
      stat_series: 'Найдено сериалов',
      stat_variants: 'Вариантов',
      stat_sources_ok: 'Источников с результатами',
      from_cache: '(из кэша)',
      btn_back: '← Назад',
      btn_quality: 'Качество',
      btn_voice: 'Озвучка',
      btn_season: 'Сезон',
      btn_episode: 'Серия',
      btn_sources: 'Источники',
      btn_choose_source: 'Выбрать источник',
      choose_source_title: 'Выбрать источник',
      series_folders_title: 'Папки источников',
      series_open_folder: 'Открыть папку источника',
      series_open_season: 'Открыть сезон',
      series_open_episode: 'Качество и озвучка',
      no_sources_for_season: 'Для выбранного сезона нет источников с доступными сериями.',
      btn_source_one: 'Источник',
      btn_retry: 'Повторить',
      btn_diag: 'Диагностика',
      btn_plugins: 'Плагины',
      btn_settings: 'Настройки',
      all_qualities: 'Все качества',
      q_below_480: 'Ниже 480p',
      q_unknown: 'Неизвестно',
      all_voices: 'Все озвучки',
      all_seasons: 'Все сезоны',
      all_episodes: 'Все серии',
      all_sources: 'Все',
      season_n: 'Сезон',
      episode_n: 'Серия',
      empty_results: 'По выбранным фильтрам варианты не найдены. Нажмите «Повторить».',
      launching: 'Запуск',
      play_error: 'Ошибка воспроизведения',
      cache_cleared: 'Кэш поиска очищен',
      settings_title: 'Настройки BLUE-BUTTON',
      sec_lang: 'Язык интерфейса',
      sec_network: 'Сеть и прокси',
      sec_info: 'Информация',
      sec_source_mgmt: 'Управление источниками',
      mode_installed: 'Только установленные плагины',
      mode_builtin: 'Только встроенные',
      mode_hybrid: 'Все источники вместе (рекомендуется)',
      btn_add_source: 'Добавить источник',
      btn_enable: 'Включить',
      btn_disable: 'Отключить',
      btn_details: 'Подробнее',
      btn_auth_set: 'Авторизация',
      btn_auth_remove: 'Удалить токен',
      manual_sources_title: 'Добавленные вручную источники',
      installed_catalog_title: 'Каталог установленных плагинов Lampa',
      builtin_catalog_title: 'Встроенные источники BLUE-BUTTON NEXT',
      lang_ru: 'Русский',
      lang_uk: 'Українська',
      proxy_mode_label: 'Режим прокси',
      proxy_off: 'Выключен (прямое подключение)',
      proxy_custom: 'Пользовательский CORS-прокси',
      proxy_url_label: 'URL прокси',
      proxy_not_set: 'Не задан',
      token_label: 'Личный токен (Filmix / Z01)',
      token_masked_empty: 'Не задан',
      btn_test_conn: 'Проверить подключение',
      conn_testing: 'Проверка подключения...',
      conn_ok: 'Подключено',
      conn_fail: 'Ошибка подключения',
      conn_cors: 'Блок CORS / Mixed Content',
      conn_timeout: 'Таймаут подключения',
      conn_idle: 'Не проверялось',
      info_version: 'Версия',
      info_adapters: 'Активные адаптеры',
      info_status: 'Статус сети',
      info_about: 'Разработка: ANDRPROD • BLUE-BUTTON NEXT — агрегатор онлайн-источников для Lampa.',
      plugins_title: 'Управление источниками и плагинами',
      plugins_empty: 'Сторонние плагины через API Lampa не обнаружены.',
      btn_check: 'Проверить',
      btn_connect: 'Включить',
      btn_remove_conn: 'Отключить',
      sources_title: 'Управление источниками',
      state_on: 'ВКЛ',
      state_off: 'ВЫКЛ',
      compat_LEVEL_A: 'Уровень A — Совместим',
      compat_LEVEL_B: 'Уровень B — Потенциально совместим',
      compat_LEVEL_C: 'Уровень C — Несовместим',
      btn_scan_plugins: 'Сканировать установленные плагины',
      btn_rescan_plugins: 'Повторить сканирование',
      btn_verify_compat: 'Проверить совместимость',
      mode_all_avail: 'Все источники вместе (рекомендуется)',
      compat_COMPATIBLE: 'Совместим',
      compat_ALREADY_INTEGRATED: 'Уже встроен',
      compat_NEEDS_ADAPTER: 'Требуется адаптер',
      compat_NEEDS_ANALYSIS: 'Требуется адаптер',
      compat_INCOMPATIBLE: 'Несовместим',
      compat_CHECKING: 'Проверяется',
      btn_show_now: 'Показать найденное',
      note_partial: 'Источников с неполной выдачей (лимит времени): {n}. Нажмите «Повторить» для новой полной проверки.',
      note_desktop_cors: 'Lampa Desktop: {n} источн. заблокированы CORS. В настройках приложения отключите «Web Security» или задайте CORS-прокси в BLUE-BUTTON NEXT.',
      st_PARTIAL: 'Частично',
      st_SKIPPED: 'не участвует',
      note_mode_installed: 'Режим «Установленные плагины Lampa»: ищут только источники, найденные в ваших установленных плагинах ({n}). Встроенные источники BLUE-BUTTON NEXT выключены этим режимом — для полного поиска выберите «Все источники вместе» в Настройках.',
      note_mode_builtin: 'Режим «Встроенные источники»: ваши установленные плагины Lampa в поиске не участвуют.',
      st_SUCCESS: 'OK',
      st_EMPTY: '0',
      st_HTTP_ERROR: 'HTTP',
      st_NETWORK_ERROR: 'Сеть',
      st_CORS_ERROR: 'CORS',
      st_TIMEOUT: 'Таймаут',
      st_PARSE_ERROR: 'Парсинг',
      st_AUTH_REQUIRED: 'Токен',
      st_DISABLED: 'Выкл',
      st_LOADING: '...',
      st_QUEUED: '...'
    },
    uk: {
      movie: 'Фільм',
      tv: 'Серіал',
      loader_searching: 'Пошук джерел',
      loader_checked_prefix: 'Перевірено',
      loader_checked_of: 'із',
      loader_checked_suffix: 'джерел',
      episodes_short: 'серій',
      seasons_short: 'сез.',
      sources_short: 'джер.',
      variants_title: 'Варіанти відтворення',
      loader_found: 'Знайдено варіантів',
      stat_movies: 'Знайдено фільмів',
      stat_series: 'Знайдено серіалів',
      stat_variants: 'Варіантів',
      stat_sources_ok: 'Джерел із результатами',
      from_cache: '(із кешу)',
      btn_back: '← Назад',
      btn_quality: 'Якість',
      btn_voice: 'Озвучення',
      btn_season: 'Сезон',
      btn_episode: 'Серія',
      btn_sources: 'Джерела',
      btn_choose_source: 'Вибрати джерело',
      choose_source_title: 'Вибрати джерело',
      series_folders_title: 'Папки джерел',
      series_open_folder: 'Відкрити папку джерела',
      series_open_season: 'Відкрити сезон',
      series_open_episode: 'Якість та озвучення',
      no_sources_for_season: 'Для вибраного сезону немає джерел із доступними серіями.',
      btn_source_one: 'Джерело',
      btn_retry: 'Повторити',
      btn_diag: 'Діагностика',
      btn_plugins: 'Плагіни',
      btn_settings: 'Налаштування',
      all_qualities: 'Усі якості',
      q_below_480: 'Нижче 480p',
      q_unknown: 'Невідомо',
      all_voices: 'Усі озвучення',
      all_seasons: 'Усі сезони',
      all_episodes: 'Усі серії',
      all_sources: 'Усі',
      season_n: 'Сезон',
      episode_n: 'Серія',
      empty_results: 'За вибраними фільтрами варіанти не знайдено. Натисніть «Повторити».',
      launching: 'Запуск',
      play_error: 'Помилка відтворення',
      cache_cleared: 'Кеш пошуку очищено',
      settings_title: 'Налаштування BLUE-BUTTON',
      sec_lang: 'Мова інтерфейсу',
      sec_network: 'Мережа та проксі',
      sec_info: 'Інформація',
      sec_source_mgmt: 'Керування джерелами',
      mode_installed: 'Лише встановлені плагіни',
      mode_builtin: 'Лише вбудовані',
      mode_hybrid: 'Усі джерела разом (рекомендовано)',
      btn_add_source: 'Додати джерело',
      btn_enable: 'Увімкнути',
      btn_disable: 'Вимкнути',
      btn_details: 'Детальніше',
      btn_auth_set: 'Авторизація',
      btn_auth_remove: 'Видалити токен',
      manual_sources_title: 'Додані вручну джерела',
      installed_catalog_title: 'Каталог встановлених плагінів Lampa',
      builtin_catalog_title: 'Вбудовані джерела BLUE-BUTTON NEXT',
      lang_ru: 'Русский',
      lang_uk: 'Українська',
      proxy_mode_label: 'Режим проксі',
      proxy_off: 'Вимкнено (пряме підключення)',
      proxy_custom: 'Власний CORS-проксі',
      proxy_url_label: 'URL проксі',
      proxy_not_set: 'Не задано',
      token_label: 'Особистий токен (Filmix / Z01)',
      token_masked_empty: 'Не задано',
      btn_test_conn: 'Перевірити підключення',
      conn_testing: 'Перевірка підключення...',
      conn_ok: 'Підключено',
      conn_fail: 'Помилка підключення',
      conn_cors: 'Блок CORS / Mixed Content',
      conn_timeout: 'Таймаут підключення',
      conn_idle: 'Не перевірялось',
      info_version: 'Версія',
      info_adapters: 'Активні адаптери',
      info_status: 'Статус мережі',
      info_about: 'Розробка: ANDRPROD • BLUE-BUTTON NEXT — агрегатор онлайн-джерел для Lampa.',
      plugins_title: 'Керування джерелами та плагінами',
      plugins_empty: 'Сторонні плагіни через API Lampa не виявлено.',
      btn_check: 'Перевірити',
      btn_connect: 'Увімкнути',
      btn_remove_conn: 'Вимкнути',
      sources_title: 'Керування джерелами',
      state_on: 'УВІМК',
      state_off: 'ВИМК',
      compat_LEVEL_A: 'Рівень A — Сумісний',
      compat_LEVEL_B: 'Рівень B — Потенційно сумісний',
      compat_LEVEL_C: 'Рівень C — Несумісний',
      btn_scan_plugins: 'Сканувати встановлені плагіни',
      btn_rescan_plugins: 'Повторити сканування',
      btn_verify_compat: 'Перевірити сумісність',
      mode_all_avail: 'Усі джерела разом (рекомендовано)',
      compat_COMPATIBLE: 'Сумісний',
      compat_ALREADY_INTEGRATED: 'Вже вбудовано',
      compat_NEEDS_ADAPTER: 'Потрібен адаптер',
      compat_NEEDS_ANALYSIS: 'Потрібен адаптер',
      compat_INCOMPATIBLE: 'Несумісний',
      compat_CHECKING: 'Перевіряється',
      btn_show_now: 'Показати знайдене',
      note_partial: 'Джерел із неповною видачею (ліміт часу): {n}. Натисніть «Повторити» для нової повної перевірки.',
      note_desktop_cors: 'Lampa Desktop: {n} джерел заблоковано CORS. У налаштуваннях застосунку вимкніть «Web Security» або задайте CORS-проксі в BLUE-BUTTON NEXT.',
      st_PARTIAL: 'Частково',
      st_SKIPPED: 'не бере участі',
      note_mode_installed: 'Режим «Встановлені плагіни Lampa»: шукають лише джерела зі встановлених плагінів ({n}). Вбудовані джерела BLUE-BUTTON NEXT вимкнені цим режимом — для повного пошуку оберіть «Усі джерела разом» у Налаштуваннях.',
      note_mode_builtin: 'Режим «Вбудовані джерела»: ваші встановлені плагіни Lampa в пошуку не беруть участі.',
      st_SUCCESS: 'OK',
      st_EMPTY: '0',
      st_HTTP_ERROR: 'HTTP',
      st_NETWORK_ERROR: 'Мережа',
      st_CORS_ERROR: 'CORS',
      st_TIMEOUT: 'Таймаут',
      st_PARSE_ERROR: 'Парсинг',
      st_AUTH_REQUIRED: 'Токен',
      st_DISABLED: 'Вимк',
      st_LOADING: '...',
      st_QUEUED: '...'
    }
  };

  function getLang() {
    var saved = BB.Utils.trim(BB.Storage.get('ui_lang', ''));
    if (saved === 'uk' || saved === 'ru') return saved;
    try {
      if (root.Lampa && root.Lampa.Storage && typeof root.Lampa.Storage.get === 'function') {
        var lampaLang = String(root.Lampa.Storage.get('language', 'ru') || 'ru').toLowerCase();
        if (lampaLang === 'uk' || lampaLang === 'ua') return 'uk';
      }
    } catch (e) {}
    return 'ru';
  }

  function setLang(lang) {
    var normalized = (String(lang || '').toLowerCase() === 'uk' || String(lang || '').toLowerCase() === 'ua') ? 'uk' : 'ru';
    BB.Storage.set('ui_lang', normalized);
    return normalized;
  }

  function t(key) {
    var lang = getLang();
    var table = DICT[lang] || DICT.ru;
    if (Object.prototype.hasOwnProperty.call(table, key)) return table[key];
    if (Object.prototype.hasOwnProperty.call(DICT.ru, key)) return DICT.ru[key];
    return key;
  }

  function maskToken(token) {
    var s = BB.Utils.trim(token || '');
    if (!s) return t('token_masked_empty');
    if (s.length <= 4) return '••••';
    return '••••••' + s.slice(-4);
  }

  BB.I18n = {
    getLang: getLang,
    setLang: setLang,
    t: t,
    maskToken: maskToken,
    DICT: DICT
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/core/cache_manager.js ====================

/*
 * BLUE-BUTTON NEXT v9.0.0 — Persistent Search Cache Manager
 * Strict ES5. Caches verified search results in Lampa.Storage keyed by:
 *   TMDB ID + mediaType (movie/tv) + season + episode (fallback: normalized title + year).
 * Enforces explicit TTL (default 20 min) so temporary video links are never treated as permanent.
 * Includes LRU cap (25 entries), manual refresh bypass, and full clear.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var CACHE_STORAGE_KEY = 'search_cache_v9';
  var MAX_ENTRIES = 25;

  function buildKey(query) {
    if (!query) return '';
    var idPart = query.tmdbId ? ('tmdb_' + query.tmdbId) : ('title_' + BB.Utils.normalizeTitle(query.title || query.originalTitle) + '_' + (query.year || ''));
    var typePart = query.isSerial ? 'tv' : 'movie';
    var sPart = query.isSerial && query.season ? ('s' + query.season) : 's0';
    var ePart = query.isSerial && query.episode ? ('e' + query.episode) : 'e0';
    return [idPart, typePart, sPart, ePart].join('|');
  }

  function loadStore() {
    var raw = BB.Storage.get(CACHE_STORAGE_KEY, null);
    if (!raw || typeof raw !== 'object') return {};
    return raw;
  }

  function saveStore(store) {
    // Enforce LRU cap so Lampa.Storage never bloats
    var keys = Object.keys(store);
    if (keys.length > MAX_ENTRIES) {
      keys.sort(function (a, b) {
        return Number((store[a] && store[a].savedAt) || 0) - Number((store[b] && store[b].savedAt) || 0);
      });
      var toDrop = keys.length - MAX_ENTRIES;
      for (var i = 0; i < toDrop; i++) {
        delete store[keys[i]];
      }
    }
    BB.Storage.set(CACHE_STORAGE_KEY, store);
  }

  // 2.5.0: opt-in under a new key. The old 'cache_enabled' key defaulted to ON, which made the
  // blue button show stale results instantly instead of running a real search.
  function isEnabled() {
    var v = BB.Storage.get('search_cache_on', BB.DEFAULTS.cacheEnabled);
    return v === true || v === 'true';
  }

  function getTtlMs() {
    var v = Number(BB.Storage.get('cache_ttl_ms', BB.DEFAULTS.cacheTtlMs));
    if (isNaN(v) || v < 60000) return BB.DEFAULTS.cacheTtlMs;
    return Math.min(v, 6 * 60 * 60 * 1000); // Hard cap: max 6 hours for temporary links
  }

  function get(query) {
    if (!isEnabled()) return null;
    var key = buildKey(query);
    if (!key) return null;
    var store = loadStore();
    var entry = store[key];
    if (!entry || !entry.savedAt || !Array.isArray(entry.items)) return null;
    var age = Date.now() - Number(entry.savedAt);
    if (age > (entry.ttlMs || getTtlMs())) {
      delete store[key];
      saveStore(store);
      return null;
    }
    return {
      key: key,
      items: entry.items,
      statuses: entry.statuses || {},
      savedAt: entry.savedAt,
      ageMs: age
    };
  }

  function set(query, items, statuses) {
    if (!isEnabled()) return;
    if (!Array.isArray(items) || !items.length) return; // Never cache empty failures
    var key = buildKey(query);
    if (!key) return;
    var store = loadStore();
    // Strip heavy HTTP trace logs before persisting to keep storage lean
    var leanStatuses = {};
    if (statuses && typeof statuses === 'object') {
      for (var k in statuses) {
        if (!Object.prototype.hasOwnProperty.call(statuses, k)) continue;
        var st = statuses[k];
        leanStatuses[k] = {
          id: st.id,
          name: st.name,
          group: st.group,
          state: st.state,
          count: st.count || 0,
          cardsFound: st.cardsFound || 0,
          streamsFound: st.streamsFound || 0,
          latencyMs: st.latencyMs || 0,
          error: st.error || null
        };
      }
    }
    store[key] = {
      savedAt: Date.now(),
      ttlMs: getTtlMs(),
      // 2.5.0: never truncate (2.4.0 kept only the first 120 items -> lost variants on reopen)
      items: items.slice(),
      statuses: leanStatuses
    };
    saveStore(store);
  }

  function remove(query) {
    var key = buildKey(query);
    if (!key) return;
    var store = loadStore();
    if (store[key]) {
      delete store[key];
      saveStore(store);
    }
  }

  function clear() {
    BB.Storage.set(CACHE_STORAGE_KEY, {});
  }

  function getCount() {
    return Object.keys(loadStore()).length;
  }

  BB.CacheManager = {
    buildKey: buildKey,
    get: get,
    set: set,
    remove: remove,
    clear: clear,
    getCount: getCount,
    isEnabled: isEnabled
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/core/http_client.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Unified Diagnostic HTTP Client
 * Strict ES5. Primary transport: Lampa.Reguest.silent (matching real Lampa plugins),
 * with child CancelToken aborting, late-response suppression, secret redaction,
 * and rich per-request diagnostics (URL, transport, status, duration, CORS, snippet, parseError).
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function CancelToken(parent) {
    this.cancelled = false;
    this._cbs = [];
    var self = this;
    if (parent && typeof parent.onCancel === 'function') {
      if (parent.cancelled) {
        this.cancelled = true;
      } else {
        parent.onCancel(function () {
          self.cancel();
        });
      }
    }
  }
  CancelToken.prototype.cancel = function () {
    if (this.cancelled) return;
    this.cancelled = true;
    var cbs = this._cbs.slice();
    this._cbs = [];
    for (var i = 0; i < cbs.length; i++) {
      try { cbs[i](); } catch (e) {}
    }
  };
  // Returns an unsubscribe function (2.5.0: finished requests detach their callbacks, so a
  // long series search no longer accumulates hundreds of dead abort handlers on the session token).
  CancelToken.prototype.onCancel = function (fn) {
    var self = this;
    if (this.cancelled) {
      try { fn(); } catch (e) {}
      return function () {};
    }
    if (typeof fn !== 'function') return function () {};
    this._cbs.push(fn);
    return function () {
      for (var i = 0; i < self._cbs.length; i++) {
        if (self._cbs[i] === fn) { self._cbs.splice(i, 1); break; }
      }
    };
  };
  CancelToken.prototype.createChild = function () {
    return new CancelToken(this);
  };

  function hasHeaders(h) {
    if (!h || typeof h !== 'object') return false;
    for (var k in h) {
      if (Object.prototype.hasOwnProperty.call(h, k) && h[k] !== undefined && h[k] !== '') return true;
    }
    return false;
  }

  function applyOptionalCorsProxy(url, useProxy) {
    if (!useProxy) return url;
    // 2.6.2: CORS proxy provided by a plugin the user installed (ofresh UAKino worker)
    if (BB.InstalledSources && typeof BB.InstalledSources.uaProxyUrl === 'function' &&
        BB.Storage.get('proxy_mode', BB.DEFAULTS.proxyMode) !== 'custom') {
      var inst = BB.InstalledSources.uaProxyUrl(url);
      if (inst) return inst;
    }
    var mode = BB.Storage.get('proxy_mode', BB.DEFAULTS.proxyMode);
    if (mode !== 'custom') return url;
    var proxy = BB.Utils.trim(BB.Storage.get('cors_proxy', BB.DEFAULTS.corsProxy));
    if (!proxy) return url;
    // Already routed through a proxy (e.g. the FX route https://cors.jacred.stream/http://...)
    if (/^https?:\/\/[^?#]*\/https?:\/\//i.test(url)) return url;
    if (proxy.charAt(proxy.length - 1) !== '/' && proxy.indexOf('?') === -1) proxy += '/';
    return proxy + url;
  }

  function isCrossOriginUrl(url) {
    try {
      if (!root.location || !root.location.origin || root.location.origin === 'null') return false;
      var m = /^(https?:\/\/[^\/?#]+)/i.exec(String(url || ''));
      if (!m) return false;
      return m[1].toLowerCase() !== String(root.location.origin).toLowerCase();
    } catch (e) {
      return false;
    }
  }

  function classifyNetworkError(err, text, url) {
    var status = (err && (err.status || err.statusCode)) || 0;
    var readyState = err && typeof err.readyState === 'number' ? err.readyState : -1;
    var statusText = err && err.statusText ? String(err.statusText) : '';
    var respText = text || (err && err.responseText ? String(err.responseText) : '');
    var rawMsg = '';
    if (typeof err === 'string') rawMsg = err;
    else if (err && err.message) rawMsg = String(err.message);
    else if (statusText) rawMsg = statusText;
    else if (respText) rawMsg = respText.slice(0, 140);

    var safeMsg = BB.Utils.sanitizeText(rawMsg);
    var snippet = BB.Utils.safeSnippet(respText || rawMsg, 180);

    if (BB.Utils.isCloudflareOrCaptcha(respText || rawMsg, status)) {
      return {
        code: BB.STATUS.HTTP_ERROR,
        subcode: 'cloudflare_captcha',
        status: status || 403,
        corsError: false,
        snippet: snippet,
        message: 'Cloudflare/CAPTCHA защита (HTTP ' + (status || 403) + ')'
      };
    }
    if (status === 401 || status === 402) {
      return {
        code: BB.STATUS.AUTH_REQUIRED,
        subcode: 'http_' + status,
        status: status,
        corsError: false,
        snippet: snippet,
        message: 'Требуется авторизация (HTTP ' + status + ')'
      };
    }
    if (status === 403) {
      return {
        code: BB.STATUS.HTTP_ERROR,
        subcode: 'http_403',
        status: 403,
        corsError: false,
        snippet: snippet,
        message: 'Доступ запрещён (HTTP 403)'
      };
    }
    if (status === 404) {
      return {
        code: BB.STATUS.HTTP_ERROR,
        subcode: 'http_404',
        status: 404,
        corsError: false,
        snippet: snippet,
        message: 'Ресурс не найден (HTTP 404)'
      };
    }
    if (status === 429) {
      return {
        code: BB.STATUS.HTTP_ERROR,
        subcode: 'rate_limited',
        status: 429,
        corsError: false,
        snippet: snippet,
        message: 'Превышен лимит запросов (HTTP 429)'
      };
    }
    if (status >= 500) {
      return {
        code: BB.STATUS.HTTP_ERROR,
        subcode: 'http_' + status,
        status: status,
        corsError: false,
        snippet: snippet,
        message: 'Ошибка сервера (HTTP ' + status + ')'
      };
    }
    if (status === 0 && /timeout|abort/i.test(safeMsg)) {
      return {
        code: BB.STATUS.TIMEOUT,
        subcode: 'timeout',
        status: 0,
        corsError: false,
        snippet: snippet,
        message: 'Таймаут запроса'
      };
    }
    if (status === 0) {
      var mixed = BB.Utils.isHttpsContext() && /^http:\/\//i.test(String(url || ''));
      if (mixed) {
        return {
          code: BB.STATUS.CORS_ERROR,
          subcode: 'mixed_content',
          status: 0,
          corsError: true,
          snippet: snippet,
          message: 'Блокировка Mixed Content (HTTP-запрос из HTTPS Lampa)'
        };
      }
      var likelyCors = /cors|cross-origin|blocked/i.test(safeMsg) ||
        (isCrossOriginUrl(url) && (readyState === 0 || readyState === 4 || !safeMsg || safeMsg === 'error'));
      if (likelyCors) {
        return {
          code: BB.STATUS.CORS_ERROR,
          subcode: 'cors_blocked',
          status: 0,
          corsError: true,
          snippet: snippet,
          message: 'CORS или сетевой блок браузера (HTTP 0)'
        };
      }
      return {
        code: BB.STATUS.NETWORK_ERROR,
        subcode: 'network_zero',
        status: 0,
        corsError: false,
        snippet: snippet,
        message: safeMsg || 'Сетевая ошибка (HTTP 0)'
      };
    }
    return {
      code: BB.STATUS.HTTP_ERROR,
      subcode: 'http_' + status,
      status: status,
      corsError: false,
      snippet: snippet,
      message: safeMsg || ('HTTP ошибка ' + status)
    };
  }

  function recordTrace(tracer, entry) {
    if (tracer && typeof tracer.addHttp === 'function') {
      tracer.addHttp(entry);
    }
  }

  function request(opts, onSuccess, onError) {
    var url = applyOptionalCorsProxy(opts.url, opts.useProxy);
    var safeUrl = BB.Utils.sanitizeUrl(url);
    var timeoutMs = Math.max(800, Number(opts.timeout || BB.Storage.get('timeout_ms', BB.DEFAULTS.timeoutMs)) || 12000);
    var dataType = opts.dataType || 'text';
    var headers = opts.headers || null;
    var postData = opts.postData || null;
    var methodLabel = postData ? 'POST' : 'GET';
    var preferredTransport = opts.transport || 'silent';
    var token = opts.cancelToken || null;
    var tracer = opts.tracer || null;
    var stage = opts.stage || 'http';
    var startedAt = Date.now();
    var done = false;
    var timer = null;
    var net = null;
    var xhrRef = null;
    var usedTransport = 'none';
    var unsubscribeCancel = null;

    function detach() {
      if (timer) clearTimeout(timer);
      if (unsubscribeCancel) { try { unsubscribeCancel(); } catch (eU) {} unsubscribeCancel = null; }
    }

    function emitOk(data, statusNum) {
      if (done) return;
      done = true;
      detach();
      var elapsed = Date.now() - startedAt;

      if (dataType === 'text' && typeof data === 'string' && BB.Utils.isCloudflareOrCaptcha(data, statusNum || 200)) {
        var cfErr = {
          code: BB.STATUS.HTTP_ERROR,
          subcode: 'cloudflare_captcha',
          status: statusNum || 200,
          corsError: false,
          url: safeUrl,
          transport: usedTransport,
          durationMs: elapsed,
          snippet: BB.Utils.safeSnippet(data, 180),
          message: 'Возвращена страница Cloudflare/CAPTCHA'
        };
        recordTrace(tracer, {
          stage: stage,
          url: safeUrl,
          method: methodLabel,
          transport: usedTransport,
          status: cfErr.status,
          durationMs: elapsed,
          corsError: false,
          state: BB.STATUS.HTTP_ERROR,
          snippet: cfErr.snippet,
          parseError: '',
          error: cfErr.message
        });
        onError(cfErr);
        return;
      }

      recordTrace(tracer, {
        stage: stage,
        url: safeUrl,
        method: methodLabel,
        transport: usedTransport,
        status: statusNum || 200,
        durationMs: elapsed,
        corsError: false,
        state: BB.STATUS.SUCCESS,
        snippet: BB.Utils.safeSnippet(data, 160),
        parseError: '',
        error: ''
      });
      onSuccess(data, {
        url: safeUrl,
        transport: usedTransport,
        status: statusNum || 200,
        durationMs: elapsed
      });
    }

    function emitErr(errObj) {
      if (done) return;
      done = true;
      detach();
      var elapsed = Date.now() - startedAt;
      var enriched = {
        code: errObj.code || BB.STATUS.HTTP_ERROR,
        subcode: errObj.subcode || '',
        status: errObj.status || 0,
        corsError: !!errObj.corsError,
        url: safeUrl,
        transport: usedTransport,
        durationMs: elapsed,
        snippet: errObj.snippet || '',
        parseError: errObj.parseError || '',
        message: errObj.message || 'HTTP request failed'
      };
      recordTrace(tracer, {
        stage: stage,
        url: safeUrl,
        method: methodLabel,
        transport: usedTransport,
        status: enriched.status,
        durationMs: elapsed,
        corsError: enriched.corsError,
        state: enriched.code,
        snippet: enriched.snippet,
        parseError: enriched.parseError,
        error: enriched.message
      });
      onError(enriched);
    }

    function abortActive() {
      if (net && typeof net.clear === 'function') {
        try { net.clear(); } catch (e) {}
      }
      if (xhrRef && typeof xhrRef.abort === 'function') {
        try { xhrRef.abort(); } catch (e2) {}
      }
    }

    if (token && token.cancelled) {
      emitErr({ code: BB.STATUS.TIMEOUT, subcode: 'cancelled', status: 0, message: 'Запрос отменён' });
      return;
    }

    timer = setTimeout(function () {
      abortActive();
      emitErr({
        code: BB.STATUS.TIMEOUT,
        subcode: 'timeout',
        status: 0,
        corsError: false,
        message: 'Превышен таймаут ' + timeoutMs + ' мс'
      });
    }, timeoutMs);

    if (token) {
      unsubscribeCancel = token.onCancel(function () {
        abortActive();
        emitErr({
          code: BB.STATUS.TIMEOUT,
          subcode: 'cancelled',
          status: 0,
          corsError: false,
          message: 'Запрос отменён по лимиту времени адаптера'
        });
      });
    }

    // Primary transport: Lampa.Reguest (silent preferred, matching real Lampa plugins)
    if (root.Lampa && typeof root.Lampa.Reguest === 'function') {
      try {
        net = new root.Lampa.Reguest();
        if (typeof net.timeout === 'function') net.timeout(timeoutMs);
        var reqOpts = { dataType: dataType };
        if (hasHeaders(headers)) reqOpts.headers = headers;

        var fnName = 'silent';
        if (preferredTransport === 'native' && typeof net.native === 'function') {
          fnName = 'native';
        } else if (typeof net.silent === 'function') {
          fnName = 'silent';
        } else if (typeof net.native === 'function') {
          fnName = 'native';
        }
        usedTransport = 'Lampa.Reguest.' + fnName;

        net[fnName](
          url,
          function (res) { emitOk(res, 200); },
          function (err) {
            emitErr(classifyNetworkError(err, '', url));
          },
          postData,
          reqOpts
        );
        return;
      } catch (eReg) {
        emitErr({
          code: BB.STATUS.NETWORK_ERROR,
          subcode: 'reguest_exception',
          status: 0,
          message: BB.Utils.sanitizeText(String(eReg && eReg.message || eReg))
        });
        return;
      }
    }

    // Fallback: XMLHttpRequest (non-Lampa environments)
    if (typeof XMLHttpRequest !== 'undefined') {
      try {
        usedTransport = 'XMLHttpRequest';
        xhrRef = new XMLHttpRequest();
        xhrRef.open(methodLabel, url, true);
        xhrRef.timeout = timeoutMs;
        if (hasHeaders(headers)) {
          for (var h in headers) {
            if (Object.prototype.hasOwnProperty.call(headers, h)) {
              try { xhrRef.setRequestHeader(h, headers[h]); } catch (eH) {}
            }
          }
        }
        if (postData && (!headers || !headers['Content-Type'])) {
          try { xhrRef.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded'); } catch (eC) {}
        }
        xhrRef.onload = function () {
          if (xhrRef.status >= 200 && xhrRef.status < 300) {
            if (dataType === 'json') {
              try { emitOk(JSON.parse(xhrRef.responseText), xhrRef.status); }
              catch (eJ) {
                emitErr({
                  code: BB.STATUS.PARSE_ERROR,
                  subcode: 'invalid_json',
                  status: xhrRef.status,
                  snippet: BB.Utils.safeSnippet(xhrRef.responseText, 180),
                  parseError: String(eJ && eJ.message || eJ),
                  message: 'Ошибка разбора JSON: ' + String(eJ && eJ.message || eJ)
                });
              }
            } else {
              emitOk(xhrRef.responseText, xhrRef.status);
            }
          } else {
            emitErr(classifyNetworkError({ status: xhrRef.status, responseText: xhrRef.responseText }, xhrRef.responseText, url));
          }
        };
        xhrRef.onerror = function () { emitErr(classifyNetworkError({ status: 0, readyState: xhrRef.readyState }, '', url)); };
        xhrRef.ontimeout = function () { emitErr({ code: BB.STATUS.TIMEOUT, subcode: 'xhr_timeout', status: 0, message: 'Таймаут XHR' }); };
        xhrRef.send(postData || null);
        return;
      } catch (eXhr) {
        emitErr({
          code: BB.STATUS.NETWORK_ERROR,
          subcode: 'xhr_exception',
          status: 0,
          message: BB.Utils.sanitizeText(String(eXhr && eXhr.message || eXhr))
        });
        return;
      }
    }

    emitErr({ code: BB.STATUS.NETWORK_ERROR, subcode: 'no_transport', status: 0, message: 'HTTP транспорт недоступен' });
  }

  BB.Http = {
    CancelToken: CancelToken,
    request: request,
    getJSON: function (url, opts, onOk, onErr) {
      var o = opts ? BB.Utils.trim && {} : {};
      var k;
      if (opts) {
        for (k in opts) {
          if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
        }
      }
      o.url = url;
      o.dataType = 'json';
      request(o, function (res, meta) {
        if (typeof res === 'string') {
          try {
            res = JSON.parse(res);
          } catch (e) {
            var parseErr = {
              code: BB.STATUS.PARSE_ERROR,
              subcode: 'invalid_json',
              status: (meta && meta.status) || 200,
              url: (meta && meta.url) || BB.Utils.sanitizeUrl(url),
              transport: (meta && meta.transport) || 'unknown',
              durationMs: (meta && meta.durationMs) || 0,
              snippet: BB.Utils.safeSnippet(res, 180),
              parseError: String(e && e.message || e),
              message: 'Ответ не является валидным JSON'
            };
            recordTrace(o.tracer, {
              stage: o.stage || 'parse',
              url: parseErr.url,
              method: 'GET',
              transport: parseErr.transport,
              status: parseErr.status,
              durationMs: parseErr.durationMs,
              corsError: false,
              state: BB.STATUS.PARSE_ERROR,
              snippet: parseErr.snippet,
              parseError: parseErr.parseError,
              error: parseErr.message
            });
            onErr(parseErr);
            return;
          }
        }
        onOk(res, meta);
      }, onErr);
    },
    getText: function (url, opts, onOk, onErr) {
      var o = {};
      var k;
      if (opts) {
        for (k in opts) {
          if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
        }
      }
      o.url = url;
      o.dataType = 'text';
      request(o, onOk, onErr);
    },
    postText: function (url, postData, opts, onOk, onErr) {
      var o = {};
      var k;
      if (opts) {
        for (k in opts) {
          if (Object.prototype.hasOwnProperty.call(opts, k)) o[k] = opts[k];
        }
      }
      o.url = url;
      o.postData = postData;
      o.dataType = 'text';
      request(o, onOk, onErr);
    }
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/core/lampac_client.js ====================
/*
 * BLUE-BUTTON NEXT 2.5.0 — Lampac Protocol Client (complete crawl, partial-safe)
 * Strict ES5.
 *
 * Why the result count was unstable in 2.4.0 (e.g. "Odyssey": 102 vs 151 variants):
 *  - every balancer got at most 6.5 s and every followed link 4 s, while real Lampac servers
 *    (official online.js: BALANCER_TIMEOUT = 60000) often answer slower -> random balancers lost;
 *  - a soft deadline returned "whatever arrived" and the outer adapter timeout DISCARDED
 *    everything collected so far (finishAdapter(..., [])) -> count depended on network luck;
 *  - for movies only 2 links were followed, the `voice` list of a balancer response was ignored
 *    (only the active voice was collected) and only one hop was made for series
 *    (voice -> season -> episodes needs up to 3).
 *
 * 2.5.0 behaviour:
 *  - all balancers from /lite/events are queried (concurrency-limited), each with a 20 s budget;
 *  - voice / season / page links are crawled breadth-first up to depth 3 with a visited set
 *    (no duplicate requests, no loops) and a per-balancer safety cap (80 links);
 *  - "similar" answers (several candidate titles) follow ONLY the best title/year match, so
 *    wrong films are never mixed in;
 *  - every parsed page is pushed to ctx.onPartial immediately, so if the source budget ends the
 *    search engine still keeps everything already received and marks the source PARTIAL;
 *  - copyright stubs ("Заблокировано правообладателем", abuse_*.mp4) are dropped;
 *  - method="call" entries that already carry `stream`/`quality` are playable without a resolve.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var STUB_RE = /заблокирован[оа]?\s+правообладател|blocked\s+by\s+(?:the\s+)?(?:right|copyright)|\/abuse_\d+\.mp4/i;

  function limits() {
    return BB.LAMPAC_LIMITS || {
      balancerTimeoutMs: 20000, hopTimeoutMs: 15000, maxHopDepth: 3,
      maxLinksPerBalancer: 80, hopConcurrency: 4, balancerConcurrency: 6
    };
  }

  function normalizeHost(host) {
    var h = BB.Utils.trim(host);
    if (!h) return '';
    if (h.charAt(h.length - 1) === '/') h = h.slice(0, -1);
    return h;
  }

  function orderServersForContext(servers) {
    var list = Array.isArray(servers) ? servers.slice() : [];
    if (!BB.Utils.isHttpsContext()) return list;
    var httpsList = [];
    var httpList = [];
    for (var i = 0; i < list.length; i++) {
      if (/^https:\/\//i.test(list[i])) httpsList.push(list[i]);
      else httpList.push(list[i]);
    }
    return httpsList.length ? httpsList.concat(httpList) : list;
  }

  function buildMediaParams(query, extra) {
    var p = {
      id: query.tmdbId || '',
      imdb_id: query.imdbId || '',
      kinopoisk_id: query.kinopoiskId || '',
      title: query.title || '',
      original_title: query.originalTitle || query.title || '',
      year: query.year || '',
      serial: query.isSerial ? 1 : 0,
      source: 'tmdb',
      rjson: 'true'
    };
    if (query.isSerial && query.season) p.s = query.season;
    if (extra) {
      var k;
      for (k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k) && extra[k] !== undefined && extra[k] !== '') {
          p[k] = extra[k];
        }
      }
    }
    return p;
  }

  function parseHtmlVideosItems(html) {
    var items = [];
    var str = String(html || '');
    var re = /data-json\s*=\s*(['"])([\s\S]*?)\1/gi;
    var m, raw, obj;
    while ((m = re.exec(str)) !== null) {
      raw = BB.Utils.decodeEntities(m[2]);
      try {
        obj = JSON.parse(raw);
        if (obj && typeof obj === 'object') items.push(obj);
      } catch (e) {}
    }
    return items;
  }

  function extractQualitiesFromLampacItem(item) {
    var qMap = {};
    if (item && item.quality && typeof item.quality === 'object') {
      var k, u, lbl;
      for (k in item.quality) {
        if (!Object.prototype.hasOwnProperty.call(item.quality, k)) continue;
        u = BB.Utils.decodeLampacRelayLink(item.quality[k]);
        if (BB.Utils.isDirectPlayableUrl(u) && !STUB_RE.test(u)) {
          lbl = BB.Utils.parseQualityLabel(k).label;
          qMap[lbl !== 'Unknown' ? lbl : k] = u;
        }
      }
    }
    return qMap;
  }

  function extractSubtitles(item) {
    var subs = [];
    if (item && Array.isArray(item.subtitles)) {
      for (var i = 0; i < item.subtitles.length; i++) {
        var s = item.subtitles[i];
        if (s && s.url) {
          subs.push({ label: s.label || s.lang || 'Sub ' + (i + 1), url: String(s.url) });
        }
      }
    }
    return subs;
  }

  function resolveRelativeUrl(u, host) {
    var s = BB.Utils.trim(u);
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (s.indexOf('//') === 0) return BB.Utils.preferredProtocol() + s;
    return host + (s.charAt(0) === '/' ? '' : '/') + s;
  }

  function canonicalLink(u) {
    return String(u || '').replace(/^https?:\/\//i, '').replace(/[?&]rjson=true/i, '').replace(/#.*$/, '');
  }

  function isStubEntry(item) {
    var text = [item.translate || '', item.voice_name || '', item.title || '', item.url || ''].join(' ');
    return STUB_RE.test(text);
  }

  function itemSeasonEpisode(item, meta) {
    if (!meta.query.isSerial) return { season: null, episode: null };
    var rawSVal = item.s !== undefined && item.s !== null && item.s !== '' ? item.s : (item.season !== undefined && item.season !== null && item.season !== '' ? item.season : null);
    var rawEVal = item.e !== undefined && item.e !== null && item.e !== '' ? item.e : (item.episode !== undefined && item.episode !== null && item.episode !== '' ? item.episode : null);
    var normS = BB.Utils.normalizeSeasonNumber(rawSVal, item.season_name || item.title || '');
    var normE = BB.Utils.normalizeEpisodeNumber(rawEVal, item.title || '');
    return {
      season: (normS !== null && !isNaN(normS) && normS > 0) ? normS : (meta.seasonHint || meta.query.season || null),
      episode: (normE !== null && !isNaN(normE) && normE > 0) ? normE : null
    };
  }

  function baseResult(item, meta, voice, se) {
    return {
      sourceId: meta.sourceId,
      sourceName: meta.sourceName + (meta.balancerName ? ' [' + meta.balancerName + ']' : ''),
      sourceGroup: meta.sourceGroup || 'lampac',
      title: item.title || meta.query.title,
      originalTitle: meta.query.originalTitle,
      year: meta.query.year,
      mediaType: meta.query.isSerial ? 'tv' : 'movie',
      season: se.season,
      episode: se.episode,
      voice: voice || meta.voiceHint || meta.balancerName || 'Default',
      language: BB.Utils.detectLanguageFromText(voice + ' ' + (meta.balancerName || ''), 'ru'),
      subtitles: extractSubtitles(item)
    };
  }

  /*
   * Converts one Lampac page into { results, links, cardsCount }.
   * links: [{ url, kind: 'voice'|'season'|'similar'|'link', title, year, voice, season }]
   */
  function convertLampacEntries(entries, meta, extraLinks) {
    var results = [];
    var links = [];
    var cardsCount = 0;
    var i, item, method, url, qMap, best, voice, qInfo, se, r;

    for (i = 0; i < entries.length; i++) {
      item = entries[i];
      if (!item || typeof item !== 'object') continue;
      if (isStubEntry(item)) continue;
      method = String(item.method || (item.url && BB.Utils.isDirectPlayableUrl(item.url) ? 'play' : '')).toLowerCase();
      voice = BB.Utils.trim(item.translate || item.voice || item.voice_name || '');
      if (!voice && method !== 'link') voice = BB.Utils.trim(meta.voiceHint || '');
      se = itemSeasonEpisode(item, meta);

      if (method === 'play' || (method === 'call' && (item.stream || item.quality))) {
        qMap = extractQualitiesFromLampacItem(item);
        url = BB.Utils.decodeLampacRelayLink(method === 'call' ? (item.stream || '') : (item.url || ''));
        if (!BB.Utils.isDirectPlayableUrl(url) || STUB_RE.test(url)) {
          url = BB.Utils.pickBestQualityFromMap(qMap).url;
        }
        if (BB.Utils.isDirectPlayableUrl(url)) {
          best = BB.Utils.pickBestQualityFromMap(qMap);
          qInfo = best.rank > 0 ? best : BB.Utils.parseQualityLabel(item.maxquality || item.quality || '');
          r = baseResult(item, meta, voice, se);
          r.quality = qInfo.label;
          r.qualityRank = qInfo.rank;
          r.format = BB.Utils.detectStreamFormat(url, item.hls_manifest_timeout ? 'hls' : '');
          r.url = url;
          r.qualities = qMap;
          r.headers = item.headers || {};
          r.playableVerified = true;
          if (method === 'call' && item.url) {
            r.resolveUrl = resolveRelativeUrl(item.url, meta.host || '');
            r.resolveType = 'lampac_call';
          }
          results.push(r);
          continue;
        }
        if (method === 'play') continue;
      }

      if (method === 'call' && item.url) {
        qInfo = BB.Utils.parseQualityLabel(item.maxquality || item.quality || '');
        r = baseResult(item, meta, voice, se);
        r.quality = qInfo.label;
        r.qualityRank = qInfo.rank;
        r.format = 'hls';
        r.url = '';
        r.resolveUrl = resolveRelativeUrl(item.url, meta.host || '');
        r.resolveType = 'lampac_call';
        r.qualities = {};
        r.headers = meta.headers || {};
        r.playableVerified = false;
        results.push(r);
      } else if (method === 'link' && item.url) {
        cardsCount++;
        links.push({
          url: resolveRelativeUrl(item.url, meta.host || ''),
          kind: meta.pageType === 'similar' ? 'similar' : (meta.pageType === 'season' ? 'season' : 'link'),
          title: item.title || item.name || '',
          year: item.year || '',
          details: item.details || '',
          voice: voice,
          season: BB.Utils.normalizeSeasonNumber(item.id !== undefined ? item.id : (item.s !== undefined ? item.s : null), item.title || item.name || '')
        });
      }
    }

    if (Array.isArray(extraLinks)) {
      for (i = 0; i < extraLinks.length; i++) links.push(extraLinks[i]);
    }

    return { results: results, links: links, cardsCount: cardsCount + results.length };
  }

  // Non-active voice buttons of a Lampac page ({ voice: [{method:'link', url, name, active}] })
  function extractVoiceLinks(raw, meta) {
    var out = [];
    if (!raw || !Array.isArray(raw.voice)) return out;
    for (var i = 0; i < raw.voice.length; i++) {
      var v = raw.voice[i];
      if (!v || !v.url || v.active === true) continue;
      if (String(v.method || 'link').toLowerCase() !== 'link') continue;
      if (isStubEntry(v)) continue;
      out.push({
        url: resolveRelativeUrl(v.url, meta.host || ''),
        kind: 'voice',
        title: v.name || v.title || '',
        voice: BB.Utils.trim(v.name || v.title || ''),
        season: meta.seasonHint || null
      });
    }
    return out;
  }

  function activeVoiceName(raw) {
    if (!raw || !Array.isArray(raw.voice)) return '';
    for (var i = 0; i < raw.voice.length; i++) {
      if (raw.voice[i] && raw.voice[i].active === true) return BB.Utils.trim(raw.voice[i].name || raw.voice[i].title || '');
    }
    return '';
  }

  function parseLampacResponse(raw, meta) {
    var entries = [];
    var metaFlags = { accsdb: false, rch: false, parseError: '', msg: '' };
    var pageMeta = {};
    var k;
    for (k in meta) {
      if (Object.prototype.hasOwnProperty.call(meta, k)) pageMeta[k] = meta[k];
    }
    var voiceLinks = [];

    if (raw && typeof raw === 'object') {
      if (raw.accsdb) {
        metaFlags.accsdb = true;
        metaFlags.msg = BB.Utils.stripTags(raw.msg || 'Требуется авторизация на сервере');
      }
      if (raw.rch) {
        metaFlags.rch = true;
        metaFlags.msg = 'Сервер требует RCH (клиентский запрос из браузера Lampa)';
      }
      pageMeta.pageType = String(raw.type || '').toLowerCase();
      var activeVoice = activeVoiceName(raw);
      if (activeVoice) pageMeta.voiceHint = activeVoice;
      voiceLinks = extractVoiceLinks(raw, pageMeta);
      if (Array.isArray(raw.data)) entries = raw.data;
      else if (Array.isArray(raw.results)) entries = raw.results;
      else if (Array.isArray(raw)) entries = raw;
      else if (Array.isArray(raw.voice) && !voiceLinks.length) entries = raw.voice;
      else if (raw.url && (raw.method === 'play' || BB.Utils.isDirectPlayableUrl(raw.url))) entries = [raw];
    } else if (typeof raw === 'string') {
      var trimmed = BB.Utils.trim(raw);
      if (trimmed.indexOf('{') === 0 || trimmed.indexOf('[') === 0) {
        try {
          return parseLampacResponse(JSON.parse(trimmed), meta);
        } catch (e) {
          metaFlags.parseError = String(e && e.message || e);
        }
      }
      entries = parseHtmlVideosItems(trimmed);
    }

    var converted = convertLampacEntries(entries, pageMeta, voiceLinks);
    // Backward-compatible alias used by older diagnostics/tests
    converted.pendingLinks = converted.links;
    converted.pageType = pageMeta.pageType || '';
    converted.accsdb = metaFlags.accsdb;
    converted.rch = metaFlags.rch;
    converted.parseError = metaFlags.parseError;
    converted.msg = metaFlags.msg;
    return converted;
  }

  function resolveCallUrl(resolveUrl, headers, cancelToken, onOk, onErr, tracer) {
    BB.Http.getJSON(resolveUrl, {
      headers: headers || null,
      cancelToken: cancelToken,
      tracer: tracer,
      timeout: 20000,
      stage: '4_extract_stream'
    }, function (res) {
      if (!res || typeof res !== 'object') {
        onErr({ code: BB.STATUS.EMPTY, message: 'Пустой ответ при разрешении method=call' });
        return;
      }
      var qMap = extractQualitiesFromLampacItem(res);
      var url = BB.Utils.decodeLampacRelayLink(res.url || res.stream || '');
      if (!BB.Utils.isDirectPlayableUrl(url)) {
        url = BB.Utils.pickBestQualityFromMap(qMap).url;
      }
      if (!BB.Utils.isDirectPlayableUrl(url)) {
        onErr({ code: BB.STATUS.PARSE_ERROR, message: 'Разрешённый URL не является прямым видеопотоком' });
        return;
      }
      onOk({
        url: url,
        qualities: qMap,
        subtitles: extractSubtitles(res),
        headers: res.headers || headers || {},
        format: BB.Utils.detectStreamFormat(url)
      });
    }, onErr);
  }

  // Picks the single best candidate of a "similar" page (never follows every candidate).
  function pickBestSimilar(links, query) {
    var best = null;
    var bestScore = -1;
    for (var i = 0; i < links.length; i++) {
      var l = links[i];
      var sc = Math.max(
        BB.Utils.scoreTitleMatch(l.title, query.title),
        BB.Utils.scoreTitleMatch(l.title, query.originalTitle)
      );
      var yearText = String(l.year || '') + ' ' + String(l.details || '') + ' ' + String(l.title || '');
      if (query.year && yearText.indexOf(String(query.year)) !== -1) sc += 25;
      if (sc > bestScore) { bestScore = sc; best = l; }
    }
    return bestScore >= 40 ? best : null;
  }

  // Simple concurrency-limited task runner
  function runQueue(tasks, concurrency, onAllDone) {
    var idx = 0;
    var active = 0;
    var finished = 0;
    if (!tasks.length) { onAllDone(); return; }
    function next() {
      while (active < concurrency && idx < tasks.length) {
        (function (task) {
          active++;
          task(function () {
            active--;
            finished++;
            if (finished >= tasks.length) onAllDone();
            else next();
          });
        })(tasks[idx++]);
      }
    }
    next();
  }

  function searchLampacHost(cfg, query, ctx, onDone) {
    var L = limits();
    var servers = orderServersForContext(Array.isArray(cfg.servers) && cfg.servers.length ? cfg.servers : [cfg.host]);
    var serverIdx = 0;
    var lastError = null;
    var startedAt = Date.now();
    var totalBudget = Math.max(3000, Number(cfg.timeout || ctx.timeoutMs || 30000));
    var tracer = ctx.tracer || null;
    var reported = false;

    function remainingMs() {
      return Math.max(0, totalBudget - (Date.now() - startedAt));
    }

    function report(res) {
      if (reported) return;
      reported = true;
      onDone(res);
    }

    function emitPartial(items) {
      if (items && items.length && typeof ctx.onPartial === 'function') {
        try { ctx.onPartial(items); } catch (e) {}
      }
    }

    function pageMeta(bal, host, headers, extra) {
      var m = {
        sourceId: cfg.sourceId,
        sourceName: cfg.sourceName,
        sourceGroup: cfg.sourceGroup || 'lampac',
        balancerName: bal.name,
        host: host,
        headers: headers,
        query: query
      };
      if (extra) {
        for (var k in extra) {
          if (Object.prototype.hasOwnProperty.call(extra, k)) m[k] = extra[k];
        }
      }
      return m;
    }

    // Crawls one balancer completely: first page + voice/season/page links (BFS, depth <= 3)
    function crawlBalancer(bal, host, baseParams, headers, balDone) {
      var balStart = Date.now();
      var fullBalUrl = BB.Utils.appendQueryParams(bal.url, baseParams);
      var collected = [];
      var visited = {};
      var linksFetched = 0;
      var linksFailed = 0;
      var cardsTotal = 0;
      var truncated = false;
      var balState = null;
      var balError = '';
      var firstMeta = null;

      visited[canonicalLink(fullBalUrl)] = true;

      function finishBal() {
        var state = balState || (collected.length ? BB.STATUS.SUCCESS : BB.STATUS.EMPTY);
        balDone(collected, {
          name: bal.name,
          url: firstMeta ? firstMeta.url : BB.Utils.sanitizeUrl(fullBalUrl),
          transport: firstMeta ? firstMeta.transport : 'unknown',
          status: firstMeta ? firstMeta.status : 0,
          durationMs: Date.now() - balStart,
          cardsCount: cardsTotal,
          linksCount: collected.length,
          linksFollowed: linksFetched,
          linksFailed: linksFailed,
          truncated: truncated,
          state: state,
          error: balError
        });
      }

      function take(parsed) {
        cardsTotal += parsed.cardsCount || 0;
        for (var r = 0; r < parsed.results.length; r++) collected.push(parsed.results[r]);
        emitPartial(parsed.results);
      }

      function selectLinks(parsed, depth) {
        var links = parsed.links || [];
        if (!links.length || depth >= L.maxHopDepth) return [];
        if (parsed.pageType === 'similar') {
          var bestSim = pickBestSimilar(links, query);
          return bestSim ? [bestSim] : [];
        }
        var out = [];
        for (var i = 0; i < links.length; i++) {
          var key = canonicalLink(links[i].url);
          if (!links[i].url || visited[key]) continue;
          if (linksFetched + out.length >= L.maxLinksPerBalancer) { truncated = true; break; }
          visited[key] = true;
          out.push(links[i]);
        }
        return out;
      }

      // Single BFS work-queue per balancer: never more than L.hopConcurrency requests in flight.
      var queue = [];
      var inFlight = 0;
      var crawlDone = null;

      function enqueue(links, depth) {
        for (var i = 0; i < links.length; i++) queue.push({ link: links[i], depth: depth });
      }

      function pump() {
        while (inFlight < L.hopConcurrency && queue.length) {
          startHop(queue.shift());
        }
        if (!inFlight && !queue.length && crawlDone) {
          var cb = crawlDone;
          crawlDone = null;
          cb();
        }
      }

      function startHop(job) {
        var lnk = job.link;
        var rem = remainingMs();
        if (rem < 1200 || reported || (ctx.cancelToken && ctx.cancelToken.cancelled)) {
          truncated = true;
          return;
        }
        inFlight++;
        linksFetched++;
        BB.Http.getText(BB.Utils.appendQueryParams(lnk.url, { rjson: 'true' }), {
          headers: headers,
          cancelToken: ctx.cancelToken,
          timeout: Math.min(L.hopTimeoutMs, Math.max(1200, rem - 300)),
          tracer: tracer,
          stage: '3_follow_link:' + bal.name
        }, function (hopRaw) {
          var hopParsed = parseLampacResponse(hopRaw, pageMeta(bal, host, headers, {
            voiceHint: lnk.kind === 'voice' ? lnk.voice : '',
            seasonHint: lnk.season || null
          }));
          take(hopParsed);
          enqueue(selectLinks(hopParsed, job.depth + 1), job.depth + 1);
          inFlight--;
          pump();
        }, function () {
          linksFailed++;
          inFlight--;
          pump();
        });
      }

      function crawlFrom(links, done) {
        crawlDone = done;
        enqueue(links, 1);
        pump();
      }

      var firstTimeout = Math.min(L.balancerTimeoutMs, Math.max(1500, remainingMs() - 400));
      if (remainingMs() < 1500) {
        balState = BB.STATUS.TIMEOUT;
        balError = 'Недостаточно оставшегося времени бюджета';
        finishBal();
        return;
      }

      BB.Http.getText(fullBalUrl, {
        headers: headers,
        cancelToken: ctx.cancelToken,
        timeout: firstTimeout,
        tracer: tracer,
        stage: '2_fetch_balancer:' + bal.name
      }, function (raw, meta) {
        firstMeta = meta;
        var parsed = parseLampacResponse(raw, pageMeta(bal, host, headers));
        if (parsed.accsdb) {
          balState = BB.STATUS.AUTH_REQUIRED;
          balError = parsed.msg || 'Требуется авторизация (accsdb)';
          finishBal();
          return;
        }
        if (parsed.parseError && !parsed.results.length && !parsed.links.length) {
          balState = BB.STATUS.PARSE_ERROR;
          balError = 'Ошибка парсинга: ' + parsed.parseError;
          finishBal();
          return;
        }
        if (parsed.rch && !parsed.results.length) balError = parsed.msg;
        take(parsed);
        var nextLinks = selectLinks(parsed, 0);
        if (!nextLinks.length) { finishBal(); return; }
        crawlFrom(nextLinks, finishBal);
      }, function (err) {
        balState = err.code || BB.STATUS.HTTP_ERROR;
        balError = err.message || 'Balancer request failed';
        firstMeta = { url: err.url || BB.Utils.sanitizeUrl(fullBalUrl), transport: err.transport || 'unknown', status: err.status || 0 };
        finishBal();
      });
    }

    function matchesAllow(key) {
      if (!cfg.allowBalancers || !cfg.allowBalancers.length) return true;
      for (var i = 0; i < cfg.allowBalancers.length; i++) {
        var a = cfg.allowBalancers[i];
        if (key === a || key.indexOf(a) === 0) return true;
      }
      return false;
    }

    function tryServer() {
      if (ctx.cancelToken && ctx.cancelToken.cancelled) {
        report({ items: [], loadComplete: false, error: { code: BB.STATUS.TIMEOUT, message: 'Запрос отменён' } });
        return;
      }
      var rem = remainingMs();
      if (serverIdx >= servers.length || rem < 1200) {
        report({
          items: [],
          loadComplete: false,
          error: lastError || { code: BB.STATUS.TIMEOUT, message: 'Серверы не ответили в пределах лимита времени' }
        });
        return;
      }
      var host = normalizeHost(servers[serverIdx++]);
      var headers = cfg.headers || null;
      var baseParams = buildMediaParams(query, cfg.extraParams || {});
      var evParams = {};
      for (var k in baseParams) {
        if (Object.prototype.hasOwnProperty.call(baseParams, k)) evParams[k] = baseParams[k];
      }
      evParams.life = 'false';
      var eventsUrl = host + (cfg.eventsPath || '/lite/events') + '?' + BB.Utils.buildQuery(evParams);
      var isLast = serverIdx >= servers.length;
      var probeTimeout = isLast ? Math.max(1500, rem - 500) : Math.min(10000, Math.max(2500, rem - 500));

      BB.Http.getJSON(eventsUrl, {
        headers: headers,
        cancelToken: ctx.cancelToken,
        timeout: probeTimeout,
        tracer: tracer,
        stage: '1_search_events'
      }, function (evRes) {
        if (evRes && evRes.accsdb) {
          report({
            items: [],
            loadComplete: true,
            error: { code: BB.STATUS.AUTH_REQUIRED, message: BB.Utils.stripTags(evRes.msg || 'Сервер требует авторизацию (accsdb)') }
          });
          return;
        }

        var balancers = [];
        if (Array.isArray(evRes)) balancers = evRes;
        else if (evRes && Array.isArray(evRes.online)) balancers = evRes.online;
        else if (evRes && Array.isArray(evRes.data)) balancers = evRes.data;

        var selected = [];
        var hidden = 0;
        var notAllowed = 0;
        var maxBal = cfg.maxBalancers || 40;
        for (var i = 0; i < balancers.length; i++) {
          var b = balancers[i];
          if (!b || !b.url) continue;
          if (b.show === false) { hidden++; continue; }
          var key = String(b.balanser || b.name || '').toLowerCase();
          if (!matchesAllow(key)) { notAllowed++; continue; }
          selected.push({ name: BB.Utils.trim(b.name || b.balanser || 'Balancer'), key: key, url: resolveRelativeUrl(b.url, host) });
          if (selected.length >= maxBal) break;
        }

        if (tracer) {
          tracer.setStage('1_search_card', selected.length ? 'OK' : 'EMPTY',
            'Балансеров: ' + selected.length + ' (скрыто сервером: ' + hidden + ', вне списка: ' + notAllowed + ')');
        }
        if (!selected.length) {
          report({ items: [], loadComplete: true, pagesFetched: 1, error: null });
          return;
        }

        var allItems = [];
        var totalCards = 0;
        var balancersDone = 0;
        var incomplete = 0;
        var softTimer = setTimeout(function () {
          // Budget over: return everything collected; unfinished balancers are counted as incomplete
          completeAll(true);
        }, Math.max(1500, remainingMs() - 200));

        function completeAll(byDeadline) {
          if (reported) return;
          clearTimeout(softTimer);
          var complete = !byDeadline && incomplete === 0 && balancersDone >= selected.length;
          if (tracer) {
            tracer.setCounts(totalCards, allItems.length);
            tracer.setStage('4_extract_stream', allItems.length ? 'OK' : 'EMPTY',
              'Потоков: ' + allItems.length + ' · балансеров: ' + balancersDone + '/' + selected.length + (complete ? '' : ' (не полностью)'));
          }
          report({
            items: allItems,
            pagesFetched: balancersDone,
            loadComplete: complete,
            error: complete ? null : { code: BB.STATUS.TIMEOUT, message: 'Лимит времени: опрошено ' + balancersDone + ' из ' + selected.length + ' балансеров' }
          });
        }

        var tasks = [];
        for (var t = 0; t < selected.length; t++) {
          (function (bal) {
            tasks.push(function (taskDone) {
              if (reported) { taskDone(); return; }
              crawlBalancer(bal, host, baseParams, headers, function (items, diagInfo) {
                if (tracer && typeof tracer.addProvider === 'function') tracer.addProvider(diagInfo);
                totalCards += (diagInfo && diagInfo.cardsCount) || 0;
                if (diagInfo && (diagInfo.truncated || diagInfo.state === BB.STATUS.TIMEOUT)) incomplete++;
                for (var r = 0; r < items.length; r++) allItems.push(items[r]);
                balancersDone++;
                taskDone();
              });
            });
          })(selected[t]);
        }
        runQueue(tasks, L.balancerConcurrency, function () { completeAll(false); });
      }, function (err) {
        lastError = err;
        if (serverIdx < servers.length && remainingMs() >= 1400) tryServer();
        else report({ items: [], loadComplete: false, error: lastError });
      });
    }

    tryServer();
  }

  BB.LampacClient = {
    buildMediaParams: buildMediaParams,
    parseHtmlVideosItems: parseHtmlVideosItems,
    parseLampacResponse: parseLampacResponse,
    resolveCallUrl: resolveCallUrl,
    pickBestSimilar: pickBestSimilar,
    runQueue: runQueue,
    isStubEntry: isStubEntry,
    searchLampacHost: searchLampacHost
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/engine/adapter_api.js ====================

/*
 * BLUE-BUTTON NEXT 2.3.0 FULL — Unified 8-Method Adapter Contract & Per-Source Local Auth Store
 * Strict ES5.
 * Internal adapter contract:
 *   initialize(), searchMovie(), searchSeries(), getSeasons(), getEpisodes(),
 *   getStreams() (alias getStream), getQuality(), getStatus().
 * Also supports registering separate compatibility adapters for Level B sources without modifying originals.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var AUTH_PREFIX = 'src_auth_v1_';
  var compatAdapters = {};

  function sanitizeSourceKey(sourceId) {
    return String(sourceId || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 48);
  }

  function setCredentials(sourceId, creds) {
    var key = sanitizeSourceKey(sourceId);
    if (!key) return { ok: false, message: 'Некорректный ID источника' };
    var token = BB.Utils.trim(typeof creds === 'string' ? creds : (creds && creds.token) || '');
    var login = BB.Utils.trim((creds && creds.login) || '');
    if (!token && !login) {
      removeCredentials(sourceId);
      return { ok: true, message: 'Авторизация удалена' };
    }
    BB.Storage.set(AUTH_PREFIX + key, {
      enabled: true,
      token: token,
      login: login,
      updatedAt: new Date().toISOString()
    });
    return { ok: true, message: 'Локальные данные авторизации сохранены' };
  }

  function getCredentials(sourceId) {
    var key = sanitizeSourceKey(sourceId);
    if (!key) return null;
    var rec = BB.Storage.get(AUTH_PREFIX + key, null);
    if (!rec || typeof rec !== 'object' || rec.enabled === false) return null;
    if (!rec.token && !rec.login) return null;
    return { token: rec.token || '', login: rec.login || '', enabled: true };
  }

  function hasCredentials(sourceId) { return !!getCredentials(sourceId); }

  function getMaskedInfo(sourceId) {
    var rec = getCredentials(sourceId);
    if (!rec) return BB.I18n ? BB.I18n.t('token_masked_empty') : 'Не задан';
    var masked = BB.I18n ? BB.I18n.maskToken(rec.token || rec.login) : '••••';
    return rec.login && rec.token ? (rec.login.slice(0, 2) + '••• / ' + masked) : masked;
  }

  function removeCredentials(sourceId) {
    var key = sanitizeSourceKey(sourceId);
    if (!key) return false;
    BB.Storage.set(AUTH_PREFIX + key, { enabled: false, token: '', login: '', removedAt: new Date().toISOString() });
    return true;
  }

  function invokeUnifiedMethod(fn, arg1, arg2, done) {
    var finished = false;
    function finish(res, err) {
      if (finished) return;
      finished = true;
      if (err) {
        done({ items: [], error: { code: BB.STATUS.HTTP_ERROR, message: String(err && err.message || err) } });
        return;
      }
      var items = Array.isArray(res) ? res : (res && Array.isArray(res.items) ? res.items : []);
      var error = (res && !Array.isArray(res) && res.error) ? res.error : null;
      var out = { items: items, error: error };
      if (res && !Array.isArray(res)) {
        if (res.hasMore !== undefined) out.hasMore = res.hasMore;
        if (res.nextPage !== undefined) out.nextPage = res.nextPage;
        if (res.pagesFetched !== undefined) out.pagesFetched = res.pagesFetched;
        if (res.loadComplete !== undefined) out.loadComplete = res.loadComplete;
      }
      done(out);
    }
    try {
      var ret = fn(arg1, arg2, finish);
      if (ret && typeof ret.then === 'function') {
        ret.then(function (r) { finish(r, null); }, function (e) { finish(null, e); });
      } else if (Array.isArray(ret) || (ret && typeof ret === 'object' && Array.isArray(ret.items))) {
        finish(ret, null);
      }
    } catch (ex) {
      finish(null, ex);
    }
  }

  function extractRealQualities(itemsOrItem) {
    var list = Array.isArray(itemsOrItem) ? itemsOrItem : (itemsOrItem ? [itemsOrItem] : []);
    var seen = {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it) continue;
      var norm = BB.Utils && BB.Utils.normalizeQuality
        ? BB.Utils.normalizeQuality(it.quality || it.rawQuality || '')
        : { label: it.quality || 'Unknown', bucket: 'unknown' };
      if (norm.bucket !== 'unknown' && !seen[norm.label]) {
        seen[norm.label] = true;
        out.push(norm.label);
      }
    }
    return out;
  }

  function wrapAdapter(raw) {
    if (!raw || !raw.id) return null;
    var hasLegacySearch = typeof raw.search === 'function';
    var hasSearchMovie = typeof raw.searchMovie === 'function';
    var hasSearchSeries = typeof raw.searchSeries === 'function';
    if (!hasLegacySearch && !hasSearchMovie && !hasSearchSeries) return null;

    var state = {
      initialized: false,
      lastCheckedAt: raw.lastCheckedAt || null,
      lastState: 'READY',
      lastError: null
    };

    var resolveStreamImpl = function (item, ctx, onOk, onErr) {
      var scopedCtx = ctx || {};
      scopedCtx.auth = getCredentials(wrapped.id);
      if (typeof raw.getStreams === 'function') {
        try { raw.getStreams(item, scopedCtx, onOk, onErr); } catch (e0) { onErr({ code: BB.STATUS.PARSE_ERROR, message: String(e0 && e0.message || e0) }); }
        return;
      }
      if (typeof raw.getStream === 'function') {
        try { raw.getStream(item, scopedCtx, onOk, onErr); } catch (e1) { onErr({ code: BB.STATUS.PARSE_ERROR, message: String(e1 && e1.message || e1) }); }
        return;
      }
      if (typeof raw.resolvePlayable === 'function') {
        try { raw.resolvePlayable(item, scopedCtx, onOk, onErr); } catch (e2) { onErr({ code: BB.STATUS.PARSE_ERROR, message: String(e2 && e2.message || e2) }); }
        return;
      }
      if (item && item.url && BB.Utils.isDirectPlayableUrl(item.url)) {
        onOk({ url: item.url, qualities: item.qualities || {}, subtitles: item.subtitles || [], headers: item.headers || {}, format: item.format || 'hls' });
        return;
      }
      onErr({ code: BB.STATUS.EMPTY, message: 'Прямая ссылка воспроизведения отсутствует' });
    };

    var wrapped = {
      id: String(raw.id),
      name: String(raw.name || raw.id),
      version: String(raw.version || ''),
      origin: raw.origin || (raw.isCustomConnection ? 'installed' : 'builtin'),
      group: raw.group || 'online',
      protocol: raw.protocol || 'http',
      priority: typeof raw.priority === 'number' ? raw.priority : 50,
      enabledByDefault: raw.enabledByDefault !== false,
      authRequired: !!raw.authRequired,
      authNote: raw.authNote || '',
      supportsMovies: raw.supportsMovies !== false && (hasLegacySearch || hasSearchMovie),
      supportsSeries: raw.supportsSeries !== false && (hasLegacySearch || hasSearchSeries),
      supportsSeasons: raw.supportsSeasons !== false && (hasLegacySearch || hasSearchSeries || typeof raw.getSeasons === 'function'),
      supportsEpisodes: raw.supportsEpisodes !== false && (hasLegacySearch || hasSearchSeries || typeof raw.getEpisodes === 'function'),
      supportsPlayback: raw.supportsPlayback !== false,
      animeOnly: !!raw.animeOnly,
      isCustomConnection: !!raw.isCustomConnection || raw.origin === 'installed' || raw.origin === 'manual',
      attribution: raw.attribution || '',
      manualUrl: raw.manualUrl || '',
      initialize: function (config) {
        if (state.initialized) return { ok: true };
        try {
          if (typeof raw.initialize === 'function') raw.initialize(config || {});
          state.initialized = true;
          state.lastState = 'READY';
          return { ok: true };
        } catch (e) {
          state.lastState = 'ERROR';
          state.lastError = String(e && e.message || e);
          return { ok: false, error: state.lastError };
        }
      },
      searchMovie: function (query, ctx, done) {
        if (!state.initialized) wrapped.initialize();
        var scopedCtx = ctx || {};
        scopedCtx.auth = getCredentials(wrapped.id);
        if (hasSearchMovie) {
          invokeUnifiedMethod(function (q, c, cb) { return raw.searchMovie(q, c, cb); }, query, scopedCtx, done);
        } else if (hasLegacySearch) {
          invokeUnifiedMethod(function (q, c, cb) { return raw.search(q, c, cb); }, query, scopedCtx, done);
        } else {
          done({ items: [], error: null });
        }
      },
      searchSeries: function (query, ctx, done) {
        if (!state.initialized) wrapped.initialize();
        var scopedCtx = ctx || {};
        scopedCtx.auth = getCredentials(wrapped.id);
        if (hasSearchSeries) {
          invokeUnifiedMethod(function (q, c, cb) { return raw.searchSeries(q, c, cb); }, query, scopedCtx, done);
        } else if (hasLegacySearch) {
          invokeUnifiedMethod(function (q, c, cb) { return raw.search(q, c, cb); }, query, scopedCtx, done);
        } else {
          done({ items: [], error: null });
        }
      },
      getSeasons: function (query, ctx, done) {
        if (typeof raw.getSeasons === 'function') {
          invokeUnifiedMethod(function (q, c, cb) { return raw.getSeasons(q, c, cb); }, query, ctx || {}, done);
          return;
        }
        wrapped.searchSeries(query, ctx, function (res) {
          var items = (res && res.items) || [];
          var norm = BB.ResultNormalizer ? BB.ResultNormalizer.normalizeBatch(items, wrapped, query) : items;
          var seasons = BB.UI && BB.UI.getSeasonsForSource ? BB.UI.getSeasonsForSource(norm, wrapped.id) : [];
          done({ seasons: seasons, items: norm, error: res && res.error || null });
        });
      },
      getEpisodes: function (query, seasonNum, ctx, done) {
        if (typeof raw.getEpisodes === 'function') {
          invokeUnifiedMethod(function (q, c, cb) { return raw.getEpisodes(q, seasonNum, c, cb); }, query, ctx || {}, done);
          return;
        }
        wrapped.searchSeries(query, ctx, function (res) {
          var items = (res && res.items) || [];
          var norm = BB.ResultNormalizer ? BB.ResultNormalizer.normalizeBatch(items, wrapped, query) : items;
          var episodes = BB.UI && BB.UI.getEpisodesForSourceSeason ? BB.UI.getEpisodesForSourceSeason(norm, wrapped.id, seasonNum) : [];
          done({ episodes: episodes, items: norm, error: res && res.error || null });
        });
      },
      getStreams: resolveStreamImpl,
      getStream: resolveStreamImpl,
      getQuality: function (itemsOrItem) {
        if (typeof raw.getQuality === 'function') {
          try { return raw.getQuality(itemsOrItem); } catch (e) {}
        }
        return extractRealQualities(itemsOrItem);
      },
      getStatus: function () {
        if (typeof raw.getStatus === 'function') {
          try { return raw.getStatus(); } catch (e) {}
        }
        return {
          id: wrapped.id,
          name: wrapped.name,
          origin: wrapped.origin,
          initialized: state.initialized,
          state: state.lastState,
          authRequired: wrapped.authRequired,
          hasLocalAuth: hasCredentials(wrapped.id),
          lastCheckedAt: state.lastCheckedAt,
          lastError: state.lastError
        };
      },
      search: function (query, ctx, done) {
        if (query && query.isSerial) wrapped.searchSeries(query, ctx, done);
        else wrapped.searchMovie(query, ctx, done);
      },
      resolvePlayable: (typeof raw.resolvePlayable === 'function' || typeof raw.getStream === 'function' || typeof raw.getStreams === 'function')
        ? resolveStreamImpl
        : null
    };

    return wrapped;
  }

  function registerCompatAdapter(pluginId, adapterDef) {
    if (!pluginId || !adapterDef) return { ok: false, message: 'Некорректные параметры адаптера совместимости' };
    adapterDef.id = adapterDef.id || ('compat_' + sanitizeSourceKey(pluginId));
    adapterDef.origin = adapterDef.origin || 'installed';
    adapterDef.isCustomConnection = true;
    var wrapped = wrapAdapter(adapterDef);
    if (!wrapped) return { ok: false, message: 'Адаптер не реализует методы поиска' };
    compatAdapters[pluginId] = wrapped;
    if (BB.SourceManager) {
      BB.SourceManager.register(wrapped);
      BB.SourceManager.setEnabled(wrapped.id, true);
    }
    return { ok: true, adapterId: wrapped.id, message: 'Адаптер совместимости зарегистрирован (' + wrapped.id + ')' };
  }

  BB.SourceAuth = {
    setCredentials: setCredentials,
    getCredentials: getCredentials,
    hasCredentials: hasCredentials,
    getMaskedInfo: getMaskedInfo,
    removeCredentials: removeCredentials
  };

  BB.AdapterAPI = {
    API_VERSION: '2.3',
    REQUIRED_METHODS: ['initialize', 'searchMovie', 'searchSeries', 'getSeasons', 'getEpisodes', 'getStreams', 'getQuality', 'getStatus'],
    wrapAdapter: wrapAdapter,
    extractRealQualities: extractRealQualities,
    registerCompatAdapter: registerCompatAdapter,
    getCompatAdapter: function (pluginId) { return compatAdapters[pluginId] || null; }
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/engine/result_normalizer.js ====================

/*
 * BLUE-BUTTON NEXT 2.1.3 FULL — Result Normalizer (Strict Quality, Season, Episode & EpisodeTitle Normalization)
 * Strict ES5. Enforces unified result schema, strips Lumio VIP / Premium promo entries,
 * normalizes quality ONLY from explicit quality metadata (never from filename/URL or series title),
 * preserves per-source episodeTitle, and preserves movie type.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var PROMO_VIP_RE = /lumio\s*vip|купить\s*vip|оформить\s*(?:vip|премиум|подписк)|premium\s*(?:доступ|подписк)|vip\s*доступ|подписка\s*vip|только\s*для\s*vip|перейти\s*на\s*vip/i;

  function isPromoOrVipStub(raw) {
    if (!raw || typeof raw !== 'object') return true;
    if (raw.vip === true || raw.locked === true || raw.isPromo === true) return true;
    var text = [raw.title || '', raw.voice || '', raw.sourceName || ''].join(' ');
    if (PROMO_VIP_RE.test(text)) return true;
    return false;
  }

  function extractEpisodeTitle(raw, query) {
    var explicit = BB.Utils.trim(raw.episodeTitle || raw.episode_title || raw.episodeName || raw.episode_name || '');
    if (explicit) return explicit;
    var rawTitle = BB.Utils.trim(raw.title || '');
    if (!rawTitle) return '';
    var qTitle = BB.Utils.normalizeTitle((query && query.title) || '');
    var qOrig = BB.Utils.normalizeTitle((query && query.originalTitle) || '');
    var normRaw = BB.Utils.normalizeTitle(rawTitle);
    if (!normRaw || normRaw === qTitle || normRaw === qOrig) return '';
    // Strip leading "S01E01 — " or "Серия 1 — " if the source embedded episode title inside title
    var cleaned = rawTitle
      .replace(/^\s*(?:s\d{1,3}\s*e\d{1,4}|(?:серия|серія|episode|ep\.?)\s*\d{1,4})\s*[-–—:|.]\s*/i, '')
      .replace(/^\s*\d{1,4}\s*(?:серия|серія)\s*[-–—:|.]\s*/i, '');
    cleaned = BB.Utils.trim(cleaned);
    if (!cleaned || /^(?:s\d{1,3}e\d{1,4}|(?:серия|серія|episode|ep\.?)\s*\d{1,4}|\d{1,4}\s*(?:серия|серія))$/i.test(cleaned)) {
      return '';
    }
    return cleaned;
  }

  function normalizeItem(raw, adapterMeta, query) {
    if (!raw || typeof raw !== 'object') return null;
    if (isPromoOrVipStub(raw)) return null;

    var url = BB.Utils.trim(raw.url || '');
    var resolveUrl = BB.Utils.trim(raw.resolveUrl || '');
    var hasDirectStream = BB.Utils.isDirectPlayableUrl(url) || (!!raw.trustedStream && /^https?:\/\//i.test(url));
    var hasDeferredResolve = !hasDirectStream && !!resolveUrl && /^https?:\/\//i.test(resolveUrl) && !!raw.resolveType;

    if (!hasDirectStream && !hasDeferredResolve) return null;

    var qualities = {};
    if (raw.qualities && typeof raw.qualities === 'object') {
      var k;
      for (k in raw.qualities) {
        if (Object.prototype.hasOwnProperty.call(raw.qualities, k) && BB.Utils.isDirectPlayableUrl(raw.qualities[k])) {
          qualities[k] = BB.Utils.trim(raw.qualities[k]);
        }
      }
    }

    // Strict quality detection: ONLY from explicit quality fields or qualities map — NEVER from filename/URL or movie/series title!
    var bestFromMap = BB.Utils.pickBestQualityFromMap(qualities);
    var metaSource = [raw.quality || '', raw.maxquality || '', raw.releaseTag || ''].join(' ');
    var relMeta = BB.Utils.parseReleaseMetadata(metaSource);
    var chosenRawQ = bestFromMap.rank > relMeta.rank ? bestFromMap.label : (raw.quality || raw.maxquality || relMeta.label);
    var normQ = BB.Utils.normalizeQuality(chosenRawQ);
    var qualityLabel = normQ.label;
    var qualityBucket = normQ.bucket;
    var qualityRank = normQ.rank;
    if (!hasDirectStream && bestFromMap.url) {
      url = bestFromMap.url;
      hasDirectStream = true;
    }

    var isMovieQuery = query && query.isSerial === false;
    var rawSeasonVal = (raw.season !== undefined && raw.season !== null && raw.season !== '')
      ? raw.season
      : (raw.s !== undefined && raw.s !== null && raw.s !== '' ? raw.s : null);
    var rawEpisodeVal = (raw.episode !== undefined && raw.episode !== null && raw.episode !== '')
      ? raw.episode
      : (raw.e !== undefined && raw.e !== null && raw.e !== '' ? raw.e : null);

    var season = null;
    var episode = null;
    if (!isMovieQuery && raw.mediaType !== 'movie') {
      var seasonFallback = [raw.seasonName || '', raw.season_name || '', raw.title || ''].join(' ');
      var epFallback = [raw.episodeName || '', raw.episode_name || '', raw.title || ''].join(' ');
      season = BB.Utils.normalizeSeasonNumber
        ? BB.Utils.normalizeSeasonNumber(rawSeasonVal, seasonFallback)
        : (rawSeasonVal !== null ? Number(rawSeasonVal) : null);
      episode = BB.Utils.normalizeEpisodeNumber
        ? BB.Utils.normalizeEpisodeNumber(rawEpisodeVal, epFallback)
        : (rawEpisodeVal !== null ? Number(rawEpisodeVal) : null);
      if (isNaN(season) || season <= 0) season = null;
      if (isNaN(episode) || episode <= 0) episode = null;
    }

    var mediaType;
    if (isMovieQuery && raw.mediaType !== 'tv') {
      mediaType = 'movie';
      season = null;
      episode = null;
    } else if (raw.mediaType === 'movie') {
      mediaType = 'movie';
      season = null;
      episode = null;
    } else if (raw.mediaType === 'tv' || (query && query.isSerial) || season !== null || episode !== null) {
      mediaType = 'tv';
    } else {
      mediaType = 'movie';
    }

    var episodeTitle = (mediaType === 'tv') ? extractEpisodeTitle(raw, query) : '';

    var sourceId = raw.sourceId || (adapterMeta && adapterMeta.id) || 'unknown';
    var sourceName = raw.sourceName || (adapterMeta && adapterMeta.name) || sourceId;
    var voice = BB.Utils.trim(raw.voice || 'Default');
    var language = BB.Utils.trim(raw.language || BB.Utils.detectLanguageFromText(voice + ' ' + sourceName, 'ru'));
    var format = hasDirectStream ? BB.Utils.detectStreamFormat(url, raw.format) : (raw.format || 'hls');

    var subtitles = [];
    if (Array.isArray(raw.subtitles)) {
      for (var i = 0; i < raw.subtitles.length; i++) {
        var s = raw.subtitles[i];
        if (s && s.url && /^https?:\/\//i.test(String(s.url))) {
          subtitles.push({ label: BB.Utils.trim(s.label || ('Sub ' + (i + 1))), url: String(s.url) });
        }
      }
    }

    var idSeed = [sourceId, season || 0, episode || 0, voice.toLowerCase(), qualityLabel, url || resolveUrl].join('|');

    return {
      id: raw.id || idSeed,
      sourceId: sourceId,
      sourceName: sourceName,
      sourceGroup: raw.sourceGroup || (adapterMeta && adapterMeta.group) || 'online',
      sourcePriority: Number(raw.sourcePriority || (adapterMeta && adapterMeta.priority) || 50),
      title: BB.Utils.trim(raw.title || ''),
      episodeTitle: episodeTitle,
      originalTitle: BB.Utils.trim(raw.originalTitle || ''),
      year: BB.Utils.trim(raw.year || ''),
      mediaType: mediaType,
      season: season,
      episode: episode,
      voice: voice,
      language: language,
      quality: qualityLabel,
      qualityBucket: qualityBucket,
      rawQuality: BB.Utils.trim(raw.quality || raw.maxquality || ''),
      qualityRank: qualityRank,
      releaseTag: raw.releaseTag || relMeta.releaseTag || '',
      hdr: raw.hdr || relMeta.hdr || '',
      isVerified4K: qualityRank >= 2160 && (hasDirectStream || hasDeferredResolve),
      format: format,
      url: hasDirectStream ? url : '',
      resolveUrl: (hasDeferredResolve || (resolveUrl && raw.resolveType)) ? resolveUrl : '',
      resolveType: (hasDeferredResolve || (resolveUrl && raw.resolveType)) ? raw.resolveType : '',
      resolveParams: raw.resolveParams || null,
      qualities: qualities,
      subtitles: subtitles,
      headers: raw.headers && typeof raw.headers === 'object' ? raw.headers : {},
      mediaId: String((query && query.tmdbId) || raw.mediaId || ""),
      rawProviderData: {
        id: raw.id || "",
        title: raw.title || "",
        season: raw.season !== undefined ? raw.season : null,
        episode: raw.episode !== undefined ? raw.episode : null,
        voice: raw.voice || "",
        quality: raw.quality || raw.maxquality || "",
        sourceName: raw.sourceName || ""
      },
      playableVerified: hasDirectStream,
      trustedStream: !!raw.trustedStream,
      latencyMs: Number(raw.latencyMs || 0)
    };
  }

  function normalizeBatch(items, adapterMeta, query) {
    var out = [];
    if (!Array.isArray(items)) return out;
    for (var i = 0; i < items.length; i++) {
      var norm = normalizeItem(items[i], adapterMeta, query);
      if (norm) out.push(norm);
    }
    return out;
  }

  BB.ResultNormalizer = {
    isPromoOrVipStub: isPromoOrVipStub,
    normalizeItem: normalizeItem,
    normalizeBatch: normalizeBatch
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/engine/deduplication.js ====================

/*
 * BLUE-BUTTON NEXT v8.0.0 — Deduplication Engine
 * Strict ES5. Removes duplicate stream entries while merging complementary qualities and subtitles.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function canonicalizeUrl(url) {
    if (!url) return '';
    return String(url).replace(/^https?:\/\//i, '').replace(/#.*$/, '').replace(/\/+$/, '');
  }

  function buildKey(item) {
    var mediaKey = canonicalizeUrl(item.url || item.resolveUrl);
    return [
      item.sourceId,
      item.season === null ? '-' : item.season,
      item.episode === null ? '-' : item.episode,
      BB.Utils.normalizeTitle(item.voice),
      mediaKey
    ].join('::');
  }

  function mergeInto(target, incoming) {
    var k, i;
    if (incoming.qualityRank > target.qualityRank) {
      target.quality = incoming.quality;
      target.qualityRank = incoming.qualityRank;
      if (incoming.playableVerified && incoming.url) {
        target.url = incoming.url;
        target.playableVerified = true;
        target.format = incoming.format;
      }
    }
    if (incoming.qualities) {
      for (k in incoming.qualities) {
        if (Object.prototype.hasOwnProperty.call(incoming.qualities, k) && !target.qualities[k]) {
          target.qualities[k] = incoming.qualities[k];
        }
      }
    }
    if (incoming.subtitles && incoming.subtitles.length) {
      var seenSub = {};
      for (i = 0; i < target.subtitles.length; i++) seenSub[target.subtitles[i].url] = true;
      for (i = 0; i < incoming.subtitles.length; i++) {
        if (!seenSub[incoming.subtitles[i].url]) {
          target.subtitles.push(incoming.subtitles[i]);
          seenSub[incoming.subtitles[i].url] = true;
        }
      }
    }
  }

  function deduplicate(items) {
    if (!Array.isArray(items) || !items.length) return [];
    var byKey = {};
    var byStreamUrl = {};
    var out = [];
    var i, item, key, urlKey, existing;

    for (i = 0; i < items.length; i++) {
      item = items[i];
      if (!item) continue;
      key = buildKey(item);
      // 2.7.1: the same stream URL from two sources (built-in + Online Mod) is one variant.
      // Items without a URL (plugin rows played by the plugin itself) are never merged by URL.
      urlKey = item.url ? canonicalizeUrl(item.url) : '';

      existing = byKey[key] || (urlKey ? byStreamUrl[urlKey] : null);
      if (existing) {
        mergeInto(existing, item);
      } else {
        byKey[key] = item;
        if (urlKey) byStreamUrl[urlKey] = item;
        out.push(item);
      }
    }
    return out;
  }

  BB.Deduplication = {
    deduplicate: deduplicate,
    canonicalizeUrl: canonicalizeUrl
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/engine/quality_sorter.js ====================

/*
 * BLUE-BUTTON NEXT v9.0.0 — Smart 4K & Quality Sorter
 * Strict ES5. Sorts by:
 *   1. Verified direct playable stream > deferred resolver
 *   2. Explicit verified quality rank (2160p/4K > 1440p > 1080p > 720p > 480p > 360p > Unknown)
 *   3. Release quality bonus (UHD Blu-ray / BluRay Remux > WEB-DL > HDR/DV)
 *   4. Preferred language & dubbing match
 *   5. Preferred stream format (HLS > MP4 > DASH)
 *   6. Source priority & lower latency
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function parseLangPrefs(langPrefStr) {
    var raw = String(langPrefStr || BB.Storage.get('lang_pref', BB.DEFAULTS.langPref) || 'uk,ru,en');
    var parts = raw.split(',');
    var out = [];
    for (var i = 0; i < parts.length; i++) {
      var p = BB.Utils.trim(parts[i]).toLowerCase();
      if (p) out.push(p);
    }
    return out;
  }

  function langScore(lang, prefs) {
    var l = String(lang || '').toLowerCase();
    var idx = prefs.indexOf(l);
    if (idx === -1) return 0;
    return (prefs.length - idx) * 10;
  }

  function releaseScore(item) {
    var score = 0;
    var tag = String(item.releaseTag || '').toLowerCase();
    if (tag.indexOf('remux') !== -1) score += 6;
    else if (tag.indexOf('uhd blu-ray') !== -1 || tag.indexOf('blu-ray') !== -1) score += 5;
    else if (tag.indexOf('web-dl') !== -1) score += 3;
    if (item.hdr) score += 2;
    return score;
  }

  function voiceBonus(voice) {
    var v = String(voice || '').toLowerCase();
    if (/дубляж|дублированный|профессиональный|lostfilm|hdrezka|red head|цікава|незупиняй|dniprofilm|anilibria/i.test(v)) return 5;
    if (/многоголосый|mvo|багатоголосий/i.test(v)) return 3;
    if (/субтитры|sub|одноголосый|avo/i.test(v)) return 1;
    return 2;
  }

  function formatScore(format, prefer) {
    var f = String(format || '').toLowerCase();
    var p = String(prefer || 'hls').toLowerCase();
    if (f === p) return 3;
    if (f === 'hls') return 2;
    if (f === 'mp4') return 1;
    return 0;
  }

  function sortResults(items, options) {
    if (!Array.isArray(items) || items.length <= 1) return items ? items.slice() : [];
    var opts = options || {};
    var prefs = parseLangPrefs(opts.langPref);
    var preferFormat = opts.preferFormat || BB.Storage.get('prefer_format', BB.DEFAULTS.preferFormat) || 'hls';

    return items.slice().sort(function (a, b) {
      var pa = a.playableVerified ? 1 : 0;
      var pb = b.playableVerified ? 1 : 0;
      if (pa !== pb) return pb - pa;

      var qa = Number(a.qualityRank || 0);
      var qb = Number(b.qualityRank || 0);
      if (qa !== qb) return qb - qa;

      var ra = releaseScore(a);
      var rb = releaseScore(b);
      if (ra !== rb) return rb - ra;

      var la = langScore(a.language, prefs);
      var lb = langScore(b.language, prefs);
      if (la !== lb) return lb - la;

      var va = voiceBonus(a.voice);
      var vb = voiceBonus(b.voice);
      if (va !== vb) return vb - va;

      var fa = formatScore(a.format, preferFormat);
      var fb = formatScore(b.format, preferFormat);
      if (fa !== fb) return fb - fa;

      var spa = Number(a.sourcePriority || 50);
      var spb = Number(b.sourcePriority || 50);
      if (spa !== spb) return spb - spa;

      return Number(a.latencyMs || 0) - Number(b.latencyMs || 0);
    });
  }

  BB.QualitySorter = {
    sortResults: sortResults,
    parseLangPrefs: parseLangPrefs
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/engine/source_manager.js ====================

/*
 * BLUE-BUTTON NEXT 2.2.0 FULL — Hybrid Source Adapter Registry & Manager
 * Strict ES5.
 * Supports 3 Source Modes (default: 'hybrid'):
 *   - 'installed': compatible installed Lampa plugins + manually added adapters
 *   - 'builtin': built-in BLUE-BUTTON NEXT adapters
 *   - 'hybrid': both built-in and installed/manual adapters simultaneously
 * Prevents duplicate registration and wraps all adapters in unified BB.AdapterAPI.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var adapters = {};
  var order = [];

  // 2.8.0: the source mode choice is gone (owner: "убери гибридный режим, непонятно, что он
  // делает"). Every enabled source always searches: built-in, installed plugins and manual ones.
  // A single source is switched off in "Источники"; a stored old 'bb9_source_mode' is ignored.
  function getSourceMode() { return 'hybrid'; }
  function setSourceMode() { return 'hybrid'; }

  function register(adapter) {
    if (!adapter || !adapter.id) return false;
    var wrapped = (BB.AdapterAPI && typeof BB.AdapterAPI.wrapAdapter === 'function')
      ? BB.AdapterAPI.wrapAdapter(adapter)
      : adapter;
    if (!wrapped || typeof wrapped.search !== 'function') return false;
    // Prevent duplicate IDs in order list
    if (!adapters[wrapped.id]) {
      order.push(wrapped.id);
    }
    adapters[wrapped.id] = wrapped;
    return true;
  }

  function unregister(id) {
    if (!adapters[id]) return;
    delete adapters[id];
    var next = [];
    for (var i = 0; i < order.length; i++) {
      if (order[i] !== id) next.push(order[i]);
    }
    order = next;
  }

  function get(id) {
    return adapters[id] || null;
  }

  function list(originFilter) {
    var out = [];
    for (var i = 0; i < order.length; i++) {
      var a = adapters[order[i]];
      if (!a) continue;
      if (originFilter && a.origin !== originFilter) continue;
      out.push(a);
    }
    return out;
  }

  function getEnabledMap() {
    var saved = BB.Storage.get('enabled_sources', null);
    var map = {};
    var def = BB.DEFAULTS.enabledSources || {};
    var i, id;
    for (i = 0; i < order.length; i++) {
      id = order[i];
      if (saved && Object.prototype.hasOwnProperty.call(saved, id)) {
        map[id] = !!saved[id];
      } else if (Object.prototype.hasOwnProperty.call(def, id)) {
        map[id] = !!def[id];
      } else {
        map[id] = adapters[id].enabledByDefault;
      }
    }
    return map;
  }

  function isEnabled(id) {
    var map = getEnabledMap();
    return !!map[id];
  }

  function setEnabled(id, enabled) {
    var map = getEnabledMap();
    map[id] = !!enabled;
    BB.Storage.set('enabled_sources', map);
  }

  // 2.8.1: two plain switches instead of the old 3-way mode (owner: "шукати через вбудовані
  // джерела чи лише через інші"). Both on = everything searches together. Both off makes no
  // sense, so then both count as on.
  // Lampa keeps a trigger as true/false or as the string 'true'/'false'
  function flagOn(key) { var v = BB.Storage.get(key, true); return !(v === false || v === 'false'); }
  function useBuiltin() { return flagOn('use_builtin') || !flagOn('use_installed'); }
  function useInstalled() { return flagOn('use_installed') || !flagOn('use_builtin'); }

  function matchesOrigin(adapter) {
    var origin = adapter.origin || 'builtin';
    if (origin === 'installed') return useInstalled();
    if (origin === 'builtin') return useBuiltin();
    return true; // sources the user added by hand always search
  }

  function getEnabledAdapters(query) {
    var map = getEnabledMap();
    var out = [];
    var isSerial = !!(query && query.isSerial);
    var installedOn = useInstalled();
    for (var i = 0; i < order.length; i++) {
      var a = adapters[order[i]];
      if (!a || !map[a.id]) continue;
      if (!matchesOrigin(a)) continue;
      // 2.6.0: a built-in adapter whose server is already used through the user's installed
      // plugin (with that plugin's own uid/token) is skipped to avoid querying it twice
      // (2.8.1: only while the user's plugins take part in the search)
      if (installedOn && a.origin !== 'installed' && BB.InstalledSources && BB.InstalledSources.isCoveredBuiltin(a.id)) continue;
      if (isSerial && !a.supportsSeries) continue;
      if (!isSerial && !a.supportsMovies) continue;
      out.push(a);
    }
    out.sort(function (a, b) { return b.priority - a.priority; });
    return out;
  }

  BB.SourceManager = {
    getSourceMode: getSourceMode,
    setSourceMode: setSourceMode,
    useBuiltin: useBuiltin,
    useInstalled: useInstalled,
    register: register,
    unregister: unregister,
    get: get,
    list: list,
    isEnabled: isEnabled,
    setEnabled: setEnabled,
    getEnabledMap: getEnabledMap,
    getEnabledAdapters: getEnabledAdapters
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/engine/series_logic_engine.js ====================

/*
 * BLUE-BUTTON NEXT 2.2.1 FULL — Series Logic Engine
 * Strict ES5.
 * Implements the deterministic 8-stage pipeline for TV series:
 *   1. Series identification & metadata validation (TMDB/IMDb/KP IDs, title, originalTitle, year)
 *   2. Ready source discovery & single-launch-per-session guard
 *   3. Complete multi-page / multi-season fetching (never treats page 1 as final if more pages exist)
 *   4. Completeness check & strict true-duplicate removal (preserves all distinct voices & qualities)
 *   5. Strictly isolated per-source folder tree: Source -> Seasons (ASC) -> Episodes (ASC) -> Quality & Voice
 *   6. Per-episode quality isolation (never copies quality from other episodes or seasons)
 *   7. Progressive ready-folder emission only after a source completes loading
 *   8. Strict sessionId isolation on Retry (cancels old session, drops late stale callbacks)
 *   9. Complete per-source series diagnostics (seasonsFound, episodesBySeason, pagesFetched, loadComplete, qualityVariantsFound, errors)
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var seriesSessionSeq = 0;

  function validateId(val) {
    var s = BB.Utils.trim(val == null ? '' : String(val));
    if (!s || s === '0' || s === 'null' || s === 'undefined') return '';
    return s;
  }

  function identifySeries(card, extra) {
    var c = card || {};
    var ex = extra || {};
    var base = BB.SearchEngine ? BB.SearchEngine.buildSearchQuery(c, ex) : {};
    var mediaType = BB.Utils.detectMediaType(c, ex);
    var isSerial = mediaType === 'tv';
    var tmdbId = validateId(c.id || ex.tmdbId || base.tmdbId);
    var imdbId = validateId(c.imdb_id || ex.imdbId || base.imdbId);
    var kinopoiskId = validateId(c.kinopoisk_id || ex.kinopoiskId || base.kinopoiskId);
    var title = BB.Utils.trim(c.title || c.name || ex.title || base.title || '');
    var originalTitle = BB.Utils.trim(c.original_title || c.original_name || ex.originalTitle || base.originalTitle || title);
    var year = BB.Utils.extractYear(c) || BB.Utils.trim(ex.year || base.year || '');
    var expectedSeasons = Number(c.number_of_seasons || (Array.isArray(c.seasons) ? c.seasons.length : 0)) || 0;

    return {
      isSerial: isSerial,
      mediaType: isSerial ? 'tv' : 'movie',
      tmdbId: tmdbId,
      imdbId: imdbId,
      kinopoiskId: kinopoiskId,
      hasValidIdentifiers: !!(tmdbId || imdbId || kinopoiskId || title),
      title: title,
      originalTitle: originalTitle,
      year: year,
      expectedSeasons: expectedSeasons,
      titleVariants: base.titleVariants || (title ? [title] : []),
      rawCard: c
    };
  }

  // Fetches ALL pages for a series adapter (supports res.hasMore / res.nextPage pagination)
  function fetchAllPagesForAdapter(adapter, query, ctx, onDone) {
    var maxPages = 25;
    var allRaw = [];
    var pagesFetched = 0;
    var visitedPages = {};
    var errors = [];
    var errorCodes = [];
    var finished = false;

    function doneOnce(loadComplete) {
      if (finished) return;
      finished = true;
      onDone({
        items: allRaw,
        pagesFetched: pagesFetched,
        loadComplete: !!loadComplete,
        errors: errors,
        errorCodes: errorCodes
      });
    }

    function fetchPage(pageToken) {
      if (finished) return;
      if (ctx.cancelToken && ctx.cancelToken.cancelled) {
        errors.push('Сессия отменена');
        doneOnce(false);
        return;
      }
      var pageKey = String(pageToken || 1);
      if (visitedPages[pageKey] || pagesFetched >= maxPages) {
        doneOnce(true);
        return;
      }
      visitedPages[pageKey] = true;

      var pageQuery = {};
      for (var k in query) {
        if (Object.prototype.hasOwnProperty.call(query, k)) pageQuery[k] = query[k];
      }
      pageQuery.page = pageToken || 1;

      var fn = typeof adapter.searchSeries === 'function' ? adapter.searchSeries : adapter.search;
      try {
        fn.call(adapter, pageQuery, ctx, function (res) {
          if (finished) return;
          if (ctx.cancelToken && ctx.cancelToken.cancelled) {
            doneOnce(false);
            return;
          }
          var stepPages = (res && typeof res.pagesFetched === 'number' && res.pagesFetched > 0) ? res.pagesFetched : 1;
          pagesFetched += stepPages;

          var items = (res && Array.isArray(res.items)) ? res.items : (Array.isArray(res) ? res : []);
          for (var i = 0; i < items.length; i++) allRaw.push(items[i]);

          if (res && res.error) {
            errors.push(String(res.error.message || res.error.code || res.error));
            if (res.error.code) errorCodes.push(String(res.error.code));
          }

          var hasMore = !!(res && (res.hasMore === true || (res.nextPage !== undefined && res.nextPage !== null && res.nextPage !== '')));
          if (hasMore && pagesFetched < maxPages) {
            var nextTok = (res.nextPage !== undefined && res.nextPage !== null && res.nextPage !== '') ? res.nextPage : (pagesFetched + 1);
            if (!visitedPages[String(nextTok)]) {
              fetchPage(nextTok);
              return;
            }
          }
          var completeFlag = !(res && res.loadComplete === false);
          doneOnce(completeFlag);
        });
      } catch (ex) {
        errors.push('Исключение адаптера: ' + String(ex && ex.message || ex));
        doneOnce(false);
      }
    }

    fetchPage(1);
  }

  // Strictly builds an isolated folder for ONE sourceId after completeness verification.
  // Never merges across sources, never invents missing seasons/episodes/qualities,
  // removes only true duplicates while keeping all distinct voices & quality variants.
  function verifyAndBuildSourceFolder(adapter, rawItems, query, fetchStats) {
    var norm = BB.ResultNormalizer ? BB.ResultNormalizer.normalizeBatch(rawItems || [], adapter, query) : (rawItems || []);
    var sourceId = adapter.id;
    var sourceName = adapter.name || sourceId;
    var dot = (BB.UI && BB.UI.SOURCE_COLORS && BB.UI.SOURCE_COLORS[sourceId] && BB.UI.SOURCE_COLORS[sourceId].dot) || '#3b82f6';
    var displayName = (BB.UI && BB.UI.SOURCE_COLORS && BB.UI.SOURCE_COLORS[sourceId] && BB.UI.SOURCE_COLORS[sourceId].short) || sourceName;

    var seasonsMap = {};
    var seasonNums = [];
    var uniqueItems = [];
    var totalEpisodes = 0;
    var totalQualityVariants = 0;

    for (var i = 0; i < norm.length; i++) {
      var it = norm[i];
      if (!it || it.mediaType !== 'tv') continue;
      // Enforce strict source isolation
      it.sourceId = sourceId;
      var sNum = BB.Utils.normalizeSeasonNumber ? BB.Utils.normalizeSeasonNumber(it.season, it.title) : Number(it.season);
      var eNum = BB.Utils.normalizeEpisodeNumber ? BB.Utils.normalizeEpisodeNumber(it.episode, it.title) : Number(it.episode);
      if (!sNum || sNum <= 0 || !eNum || eNum <= 0) continue;
      it.season = sNum;
      it.episode = eNum;

      if (!seasonsMap[sNum]) {
        seasonsMap[sNum] = {
          season: sNum,
          sourceId: sourceId,
          sourceName: displayName,
          episodesMap: {},
          episodeNums: [],
          episodeCount: 0,
          variantCount: 0
        };
        seasonNums.push(sNum);
      }

      var sNode = seasonsMap[sNum];
      if (!sNode.episodesMap[eNum]) {
        sNode.episodesMap[eNum] = {
          season: sNum,
          episode: eNum,
          seLabel: BB.UI && BB.UI.formatSE ? BB.UI.formatSE(sNum, eNum) : ('S' + sNum + 'E' + eNum),
          episodeTitle: BB.Utils.trim(it.episodeTitle || ''),
          sourceId: sourceId,
          sourceName: displayName,
          bestItem: it,
          variantKeys: {},
          variants: [],
          availableQualitiesMap: {},
          availableQualities: []
        };
        sNode.episodeNums.push(eNum);
        sNode.episodeCount++;
        totalEpisodes++;
      }

      var epNode = sNode.episodesMap[eNum];
      if (!epNode.episodeTitle && it.episodeTitle) {
        epNode.episodeTitle = BB.Utils.trim(it.episodeTitle);
      }

      // True-duplicate key: keeps distinct voices and distinct qualities separate!
      var canonUrl = BB.Deduplication && BB.Deduplication.canonicalizeUrl
        ? BB.Deduplication.canonicalizeUrl(it.url || it.resolveUrl || '')
        : String(it.url || it.resolveUrl || '');
      var dupKey = [
        sourceId,
        sNum,
        eNum,
        String(it.voice || 'Default').toLowerCase(),
        String(it.qualityBucket || it.quality || 'unknown'),
        canonUrl
      ].join('|');

      if (!epNode.variantKeys[dupKey]) {
        epNode.variantKeys[dupKey] = true;
        epNode.variants.push(it);
        uniqueItems.push(it);
        sNode.variantCount++;
        totalQualityVariants++;

        // Per-episode quality isolation (never copied from other episodes/seasons)
        var qBucket = it.qualityBucket || 'unknown';
        if (!epNode.availableQualitiesMap[qBucket]) {
          epNode.availableQualitiesMap[qBucket] = true;
          epNode.availableQualities.push(it.quality || 'Unknown');
        }
        if (Number(it.qualityRank || 0) > Number(epNode.bestItem.qualityRank || 0)) {
          epNode.bestItem = it;
        }
      }
    }

    seasonNums.sort(function (a, b) { return a - b; });
    var seasonsOut = [];
    var episodesBySeason = {};
    for (var k = 0; k < seasonNums.length; k++) {
      var sn = seasonsMap[seasonNums[k]];
      sn.episodeNums.sort(function (a, b) { return a - b; });
      var epsOut = [];
      for (var eIdx = 0; eIdx < sn.episodeNums.length; eIdx++) {
        var en = sn.episodesMap[sn.episodeNums[eIdx]];
        en.variants.sort(function (a, b) {
          var qa = Number(a.qualityRank || 0), qb = Number(b.qualityRank || 0);
          if (qb !== qa) return qb - qa;
          return String(a.voice || '').localeCompare(String(b.voice || ''));
        });
        epsOut.push({
          season: en.season,
          episode: en.episode,
          seLabel: en.seLabel,
          episodeTitle: en.episodeTitle,
          sourceId: en.sourceId,
          sourceName: en.sourceName,
          bestItem: en.bestItem,
          availableQualities: en.availableQualities.slice(),
          variants: en.variants
        });
      }
      episodesBySeason[String(sn.season)] = sn.episodeCount;
      seasonsOut.push({
        season: sn.season,
        sourceId: sn.sourceId,
        sourceName: sn.sourceName,
        episodeCount: sn.episodeCount,
        variantCount: sn.variantCount,
        episodes: epsOut
      });
    }

    var diag = {
      sourceId: sourceId,
      sourceName: displayName,
      origin: adapter.origin || 'builtin',
      seasonsFound: seasonsOut.length,
      episodesBySeason: episodesBySeason,
      totalEpisodes: totalEpisodes,
      pagesFetched: (fetchStats && fetchStats.pagesFetched) || 0,
      loadComplete: !!(fetchStats && fetchStats.loadComplete),
      qualityVariantsFound: totalQualityVariants,
      errors: (fetchStats && Array.isArray(fetchStats.errors)) ? fetchStats.errors.slice() : []
    };

    var folder = (seasonsOut.length > 0 && totalEpisodes > 0) ? {
      sourceId: sourceId,
      name: displayName,
      fullName: sourceName,
      dot: dot,
      seasonCount: seasonsOut.length,
      episodeCount: totalEpisodes,
      variantCount: totalQualityVariants,
      loadComplete: diag.loadComplete,
      pagesFetched: diag.pagesFetched,
      seasons: seasonsOut
    } : null;

    return {
      folder: folder,
      items: uniqueItems,
      diagnostics: diag
    };
  }

  function formatEpisodesBySeason(map) {
    if (!map) return '-';
    var keys = Object.keys(map).sort(function (a, b) { return Number(a) - Number(b); });
    if (!keys.length) return '0';
    var parts = [];
    for (var i = 0; i < keys.length; i++) {
      parts.push('S' + keys[i] + ':' + map[keys[i]]);
    }
    return parts.join(', ');
  }

  BB.SeriesLogicEngine = {
    identifySeries: identifySeries,
    fetchAllPagesForAdapter: fetchAllPagesForAdapter,
    verifyAndBuildSourceFolder: verifyAndBuildSourceFolder,
    formatEpisodesBySeason: formatEpisodesBySeason,
    nextSessionId: function () { return 'bb_ser_' + Date.now() + '_' + (++seriesSessionSeq); }
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/engine/search_engine.js ====================

/*
 * BLUE-BUTTON NEXT v9.0.0 — Smart Search Engine (Parallel + 4K Priority + Per-Source Timeouts + Cache)
 * Strict ES5.
 * Improvements in v9.0.0:
 *  - Individual per-source timeouts (BB.SOURCE_TIMEOUTS) instead of one-size-fits-all.
 *  - 4K-capable sources launch first in parallel queue while all other resolutions continue seamlessly.
 *  - Persistent local cache integration (TMDB + type + season + episode, explicit TTL, forceRefresh bypass).
 *  - In-flight duplicate search protection.
 *  - Alternative title variants (RU, original, alt_titles, spelling variants) passed in query.titleVariants.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var inFlightByKey = {};
  var sessionSeq = 0;

  function buildSearchQuery(card, extra) {
    var c = card || {};
    var ex = extra || {};
    var mediaType = BB.Utils.detectMediaType(c, ex);
    var isSerial = mediaType === 'tv';
    var title = BB.Utils.trim(c.title || c.name || ex.title || '');
    var originalTitle = BB.Utils.trim(c.original_title || c.original_name || ex.originalTitle || title);
    var year = BB.Utils.extractYear(c) || BB.Utils.trim(ex.year || '');
    var q = {
      tmdbId: c.id ? String(c.id) : String(ex.tmdbId || ''),
      imdbId: BB.Utils.trim(c.imdb_id || ex.imdbId || ''),
      kinopoiskId: BB.Utils.trim(c.kinopoisk_id || ex.kinopoiskId || ''),
      title: title,
      originalTitle: originalTitle,
      year: year,
      mediaType: mediaType,
      isSerial: isSerial,
      season: isSerial && ex.season !== undefined && ex.season !== null && ex.season !== 'all' ? Number(ex.season) : null,
      episode: isSerial && ex.episode !== undefined && ex.episode !== null ? Number(ex.episode) : null,
      rawCard: c
    };
    q.titleVariants = BB.Utils.buildTitleVariants ? BB.Utils.buildTitleVariants(c, q) : [title];
    return q;
  }

  function createAdapterTracer(adapterId) {
    var httpLog = [];
    var providers = [];
    var stages = {
      '1_search_card': { status: 'PENDING', detail: '' },
      '2_fetch_page': { status: 'PENDING', detail: '' },
      '3_extract_variants': { status: 'PENDING', detail: '' },
      '4_extract_stream': { status: 'PENDING', detail: '' },
      '5_normalize': { status: 'PENDING', detail: '' },
      '6_player': { status: 'NOT_STARTED', detail: '' }
    };
    var cardsFound = 0;
    var streamsFound = 0;

    return {
      adapterId: adapterId,
      addHttp: function (entry) { if (httpLog.length < 25) httpLog.push(entry); },
      addProvider: function (prov) { if (prov) providers.push(prov); },
      setStage: function (stageKey, status, detail) {
        if (!stages[stageKey]) stages[stageKey] = {};
        stages[stageKey].status = status;
        stages[stageKey].detail = detail || '';
      },
      setCounts: function (cards, streams) {
        if (typeof cards === 'number' && cards > cardsFound) cardsFound = cards;
        if (typeof streams === 'number' && streams > streamsFound) streamsFound = streams;
      },
      snapshot: function () {
        var lastHttp = httpLog.length ? httpLog[httpLog.length - 1] : null;
        return {
          httpLog: httpLog.slice(),
          lastHttp: lastHttp,
          providers: providers.slice(),
          stages: stages,
          cardsFound: cardsFound,
          streamsFound: streamsFound
        };
      }
    };
  }

  function mapErrorToCanonicalState(err, traceSnap) {
    if (!err) return BB.STATUS.EMPTY;
    var code = String(err.code || '').toUpperCase();
    if (BB.STATUS[code]) return BB.STATUS[code];
    if (code === 'AUTH_OR_FORBIDDEN') return BB.STATUS.AUTH_REQUIRED;
    if (code === 'BLOCKED_CAPTCHA' || code === 'NOT_FOUND' || code === 'RATE_LIMITED') return BB.STATUS.HTTP_ERROR;
    if (code === 'CORS_OR_NETWORK') return err.corsError ? BB.STATUS.CORS_ERROR : BB.STATUS.NETWORK_ERROR;
    if (code === 'MISSING_ID' || code === 'MISSING_KP_ID') return BB.STATUS.EMPTY;
    if (traceSnap && traceSnap.lastHttp && BB.STATUS[traceSnap.lastHttp.state]) {
      return traceSnap.lastHttp.state;
    }
    return BB.STATUS.HTTP_ERROR;
  }

  function resolveAdapterTimeout(adapterId, globalTimeoutMs) {
    var base = Number(globalTimeoutMs || BB.Storage.get('timeout_ms', BB.DEFAULTS.timeoutMs)) || BB.DEFAULTS.timeoutMs;
    var perSource = BB.SOURCE_TIMEOUTS && BB.SOURCE_TIMEOUTS[adapterId];
    if (!perSource && /^harv_/.test(String(adapterId))) perSource = BB.SOURCE_TIMEOUTS.harvest || 40000;
    // 2.8.3: no source may run past the whole-search limit (12 s)
    var cap = Math.max(2000, (BB.SEARCH_HARD_LIMIT_MS || 60000) - 500);
    if (!perSource) return Math.min(base, cap);
    // Scale proportionally if user changed global timeout, keeping per-source differentiation
    if (base !== BB.DEFAULTS.timeoutMs) {
      return Math.min(cap, Math.max(2000, Math.min(base, perSource)));
    }
    return Math.min(cap, perSource);
  }

  function createSession(card, options) {
    var opts = options || {};
    var query = buildSearchQuery(card, opts);
    if (query.isSerial && BB.SeriesLogicEngine) {
      query = BB.SeriesLogicEngine.identifySeries(card, opts);
    }
    var sessionId = (query.isSerial && BB.SeriesLogicEngine) ? BB.SeriesLogicEngine.nextSessionId() : ('bb_' + Date.now() + '_' + (++sessionSeq));
    var launchedInSession = {};
    var cacheKey = BB.CacheManager ? BB.CacheManager.buildKey(query) : '';
    var bus = BB.createEventBus();
    var cancelToken = new BB.Http.CancelToken();
    var allRawItems = [];
    var sortedItems = [];
    var statuses = {};
    var startedAt = Date.now();
    var finished = false;
    var fromCache = false;
    var hardTimer = null;

    // 2.7.1: variants an installed plugin has already shown (ctx.onPartial) are listed at once
    // for films; they are replaced by the final list when that plugin finishes.
    var liveByAdapter = {};
    function recompute() {
      var pool = allRawItems;
      for (var la in liveByAdapter) {
        if (Object.prototype.hasOwnProperty.call(liveByAdapter, la) && liveByAdapter[la].length) pool = pool.concat(liveByAdapter[la]);
      }
      var deduped = BB.Deduplication.deduplicate(pool);
      sortedItems = BB.QualitySorter.sortResults(deduped, opts);
      return sortedItems;
    }

    // 2.6.0: before listing sources wait (max 8 s) for the scan of plugins installed in Lampa,
    // so their servers take part in the very first search.
    function start() {
      if (BB.InstalledSources && !BB.InstalledSources.isReady() && BB.Storage.get('installed_auto', true) !== false) {
        bus.emit('search:discovery', { query: query });
        BB.InstalledSources.whenReady(2000, function () { // 2.8.3: 8 -> 2 s (the scan is normally done at start)
          if (!cancelToken.cancelled) startNow();
        });
        return;
      }
      startNow();
    }

    function startNow() {
      // 2.7.0: hidden windows of the previous search are closed, installed video plugins re-listed
      if (BB.PluginHarvest) {
        try { BB.PluginHarvest.destroyAll(); BB.PluginHarvest.refreshAdapters(); } catch (eH) {}
      }
      // 1. Return valid cached results immediately unless forceRefresh is set
      if (!opts.forceRefresh && BB.CacheManager) {
        var cached = BB.CacheManager.get(query);
        // 2.7.1: rows of installed plugins live in hidden windows closed above -> not reusable
        var cachedHasHarvest = false;
        if (cached && cached.items) {
          for (var ch = 0; ch < cached.items.length; ch++) if (cached.items[ch] && cached.items[ch].resolveType === 'plugin_harvest') { cachedHasHarvest = true; break; }
        }
        if (cached && cached.items && cached.items.length && !cachedHasHarvest) {
          fromCache = true;
          allRawItems = cached.items.slice();
          statuses = cached.statuses || {};
          sortedItems = recompute();
          finished = true;
          bus.emit('cache:hit', { query: query, items: sortedItems, statuses: statuses, ageMs: cached.ageMs });
          bus.emit('search:complete', {
            query: query,
            items: sortedItems,
            statuses: statuses,
            fromCache: true,
            elapsedMs: Date.now() - startedAt
          });
          return;
        }
      }

      // 2. Duplicate in-flight guard: cancel previous session for same card if restarted
      if (cacheKey && inFlightByKey[cacheKey]) {
        try { inFlightByKey[cacheKey].cancel(); } catch (e) {}
      }
      if (cacheKey) inFlightByKey[cacheKey] = cancelToken;

      var allRegistered = BB.SourceManager.list();
      var enabled = BB.SourceManager.getEnabledAdapters(query);

      // Prioritize 4K-capable sources first in queue while still running all enabled sources
      enabled.sort(function (a, b) {
        // 2.8.0: installed plugins (hidden windows, the slowest) start first
        var ah = /^harv_/.test(String(a.id)) ? 1 : 0;
        var bh = /^harv_/.test(String(b.id)) ? 1 : 0;
        if (bh !== ah) return bh - ah;
        var a4k = (BB.FOUR_K_CAPABLE && BB.FOUR_K_CAPABLE[a.id]) ? 1 : 0;
        var b4k = (BB.FOUR_K_CAPABLE && BB.FOUR_K_CAPABLE[b.id]) ? 1 : 0;
        if (b4k !== a4k) return b4k - a4k;
        return (b.priority || 0) - (a.priority || 0);
      });

      var i;
      var participating = {};
      for (i = 0; i < enabled.length; i++) participating[enabled[i].id] = true;
      var modeNow = 'hybrid';
      for (i = 0; i < allRegistered.length; i++) {
        var reg = allRegistered[i];
        var isOn = BB.SourceManager.isEnabled(reg.id);
        // 2.6.1: enabled sources that do NOT take part in this search (other source mode, no
        // series support, server already used via an installed plugin) are SKIPPED, not QUEUED.
        // 2.6.0 kept them QUEUED forever, so the loader showed "Проверено 1 из 21".
        var skipReason = '';
        if (isOn && !participating[reg.id]) {
          if ((reg.origin || 'builtin') === 'builtin' && !BB.SourceManager.useBuiltin()) skipReason = 'Не участвует: встроенные источники выключены в настройках';
          else if (reg.origin === 'installed' && !BB.SourceManager.useInstalled()) skipReason = 'Не участвует: ваши плагины Lampa выключены в настройках';
          else if (query.isSerial && !reg.supportsSeries) skipReason = 'Не поддерживает сериалы';
          else if (!query.isSerial && !reg.supportsMovies) skipReason = 'Не поддерживает фильмы';
          else skipReason = 'Не участвует: этот сервер уже опрашивается через установленный плагин';
        }
        statuses[reg.id] = {
          id: reg.id,
          name: reg.name,
          group: reg.group,
          origin: reg.origin || 'builtin',
          state: !isOn ? BB.STATUS.DISABLED : (skipReason ? BB.STATUS.SKIPPED : 'QUEUED'),
          count: 0,
          cardsFound: 0,
          streamsFound: 0,
          latencyMs: 0,
          error: !isOn ? (reg.authRequired ? 'Отключён (требуется личный токен/сервер)' : 'Отключён пользователем') : (skipReason || null),
          trace: null
        };
      }

      bus.emit('search:start', { query: query, totalSources: enabled.length, statuses: statuses, mode: modeNow });

      if (!enabled.length) {
        finished = true;
        if (cacheKey && inFlightByKey[cacheKey] === cancelToken) delete inFlightByKey[cacheKey];
        bus.emit('search:complete', { query: query, items: [], statuses: statuses, elapsedMs: Date.now() - startedAt });
        return;
      }

      // 2.8.0: an old stored 'max_concurrency' (6) must not slow the search down again
      var maxConc = Math.max(BB.DEFAULTS.maxConcurrency, Number(opts.maxConcurrency || BB.Storage.get('max_concurrency', 0)) || 0);
      var globalTimeoutMs = Math.max(2000, Number(opts.timeoutMs || BB.Storage.get('timeout_ms', BB.DEFAULTS.timeoutMs)) || 11000);
      var queueIdx = 0;
      var active = 0;
      var completed = 0;
      var adapterFlushers = {};

      function launchNext() {
        while (!cancelToken.cancelled && active < maxConc && queueIdx < enabled.length) {
          runAdapter(enabled[queueIdx++]);
        }
      }

      function finishAdapter(adapter, t0, items, err, tracer, seriesStats) {
        delete liveByAdapter[adapter.id];
        var latency = Date.now() - t0;
        var rawItems = Array.isArray(items) ? items : [];
        var norm;
        var sDiag = null;
        if (query.isSerial && BB.SeriesLogicEngine) {
          var built = BB.SeriesLogicEngine.verifyAndBuildSourceFolder(adapter, rawItems, query, seriesStats || { pagesFetched: 1, loadComplete: !err, errors: err ? [String(err.message || err)] : [] });
          norm = built.items;
          sDiag = built.diagnostics;
        } else {
          norm = BB.ResultNormalizer.normalizeBatch(rawItems, adapter, query);
        }
        if (tracer) {
          tracer.setCounts(undefined, rawItems.length);
          tracer.setStage('5_normalize', norm.length ? 'OK' : (rawItems.length ? 'REJECTED' : 'EMPTY'),
            'Валидных потоков: ' + norm.length + ' из ' + rawItems.length);
        }
        var snap = tracer ? tracer.snapshot() : null;

        for (var k = 0; k < norm.length; k++) {
          norm[k].latencyMs = latency;
          allRawItems.push(norm[k]);
        }

        var isPartial = !!(seriesStats && seriesStats.partial) || !!(err && err.partial);
        var state;
        if (norm.length > 0) state = isPartial ? BB.STATUS.PARTIAL : BB.STATUS.SUCCESS;
        else if (err) state = mapErrorToCanonicalState(err, snap);
        else state = BB.STATUS.EMPTY;

        if (cancelToken.cancelled) return;
        var reqCount = (snap && snap.httpLog) ? snap.httpLog.length : 0;
        var sSeen = {}, eSeen = {}, sCount = 0, eCount = 0;
        for (var m = 0; m < norm.length; m++) {
          if (norm[m].season && !sSeen[norm[m].season]) { sSeen[norm[m].season] = true; sCount++; }
          if (norm[m].season && norm[m].episode) {
            var ek = norm[m].season + ":" + norm[m].episode;
            if (!eSeen[ek]) { eSeen[ek] = true; eCount++; }
          }
        }
        statuses[adapter.id] = {
          sessionId: sessionId,
          id: adapter.id,
          origin: adapter.origin || "builtin",
          name: adapter.name,
          group: adapter.group,
          started: true,
          requestsSent: reqCount,
          rawResults: rawItems.length,
          seasonsFound: sDiag ? sDiag.seasonsFound : sCount,
          episodesFound: sDiag ? sDiag.totalEpisodes : eCount,
          episodesBySeason: sDiag ? sDiag.episodesBySeason : {},
          pagesFetched: sDiag ? sDiag.pagesFetched : 1,
          loadComplete: isPartial ? false : (sDiag ? sDiag.loadComplete : !err),
          partial: isPartial,
          qualityVariantsFound: sDiag ? sDiag.qualityVariantsFound : norm.length,
          seriesErrors: sDiag ? sDiag.errors : (err ? [String(err.message || err)] : []),
          playableLinks: norm.length,
          playbackVerified: null,
          finishedAt: Date.now(),
          state: state,
          count: norm.length,
          cardsFound: snap ? snap.cardsFound : 0,
          streamsFound: norm.length,
          latencyMs: latency,
          // 2.8.0: servers put the account e-mail into errors ("Ваш ID: name@mail ...") -> masked
          error: err ? String(err.message || err).replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '***@***') : null,
          trace: snap
        };

        var current = recompute();
        bus.emit('source:done', {
          adapterId: adapter.id,
          status: statuses[adapter.id],
          addedCount: norm.length,
          items: current
        });

        active--;
        completed++;
        bus.emit('search:progress', { completed: completed, total: enabled.length, items: current.length });
        if (completed >= enabled.length) completeSession();
        else launchNext();
      }

      function completeSession() {
        if (finished || cancelToken.cancelled) return;
        finished = true;
        if (hardTimer) clearTimeout(hardTimer);
        if (cacheKey && inFlightByKey[cacheKey] === cancelToken) delete inFlightByKey[cacheKey];
        var current = recompute();
        var anyPartial = false;
        for (var sk in statuses) {
          if (Object.prototype.hasOwnProperty.call(statuses, sk) && statuses[sk] && statuses[sk].partial) anyPartial = true;
        }
        // Never cache an incomplete search: a later open would otherwise show a truncated list
        if (!anyPartial && BB.CacheManager && current.length > 0) {
          BB.CacheManager.set(query, current, statuses);
        }
        bus.emit('search:complete', {
          query: query,
          items: current,
          statuses: statuses,
          fromCache: false,
          partial: anyPartial,
          elapsedMs: Date.now() - startedAt
        });
      }

      // Session hard ceiling: flush every still-running source with what it has collected
      hardTimer = setTimeout(function () {
        for (var fid in adapterFlushers) {
          if (Object.prototype.hasOwnProperty.call(adapterFlushers, fid)) {
            try { adapterFlushers[fid]('Общий лимит поиска (' + BB.SEARCH_HARD_LIMIT_MS + ' мс)'); } catch (eF) {}
          }
        }
      }, BB.SEARCH_HARD_LIMIT_MS || 60000);

      function runAdapter(adapter) {
        // Guard: never launch the same source twice within one session
        if (launchedInSession[adapter.id]) {
          completed++;
          if (completed >= enabled.length) completeSession();
          return;
        }
        launchedInSession[adapter.id] = true;
        active++;
        var t0 = Date.now();
        var settled = false;
        var adapterToken = cancelToken.createChild();
        var tracer = createAdapterTracer(adapter.id);
        var adapterTimeout = opts.timeoutMs
          ? Math.min(Number(opts.timeoutMs), resolveAdapterTimeout(adapter.id, opts.timeoutMs))
          : resolveAdapterTimeout(adapter.id, globalTimeoutMs);
        // 2.7.1: a series opens other seasons/voices of the installed plugin -> longer budget
        if (query.isSerial && /^harv_/.test(String(adapter.id)) && !opts.timeoutMs && BB.SOURCE_TIMEOUTS.harvestSeries) {
          adapterTimeout = Math.min(Math.max(adapterTimeout, BB.SOURCE_TIMEOUTS.harvestSeries), (BB.SEARCH_HARD_LIMIT_MS || 60000) - 500);
        }

        statuses[adapter.id].state = 'LOADING';
        bus.emit('source:start', { adapterId: adapter.id, status: statuses[adapter.id] });

        // Everything an adapter has already parsed is collected here (ctx.onPartial). When the
        // source budget runs out we keep these items instead of throwing them away (2.4.0 bug:
        // finishAdapter(adapter, t0, [], TIMEOUT) discarded every collected variant).
        var partialItems = [];
        var partialSeen = {};
        function addPartial(items) {
          if (settled || !Array.isArray(items)) return;
          for (var p = 0; p < items.length; p++) {
            var it = items[p];
            if (!it) continue;
            var pk = [it.season, it.episode, it.voice, it.url || it.resolveUrl || ''].join('|');
            if (partialSeen[pk]) continue;
            partialSeen[pk] = true;
            partialItems.push(it);
          }
          // 2.8.0: every source (not only installed plugins) shows what it has already found
          if (!query.isSerial && !cancelToken.cancelled) {
            liveByAdapter[adapter.id] = BB.ResultNormalizer.normalizeBatch(partialItems, adapter, query);
            var liveNow = recompute();
            bus.emit('source:partial', { adapterId: adapter.id, items: liveNow });
          }
        }

        function flushPartial(reason) {
          if (settled) return;
          settled = true;
          clearTimeout(adapterTimer);
          delete adapterFlushers[adapter.id];
          adapterToken.cancel();
          finishAdapter(adapter, t0, partialItems.slice(), {
            code: BB.STATUS.TIMEOUT,
            partial: true,
            message: reason + ' — сохранено полученных вариантов: ' + partialItems.length
          }, tracer, query.isSerial ? { pagesFetched: 0, loadComplete: false, partial: true, errors: [reason] } : null);
        }

        var adapterTimer = setTimeout(function () {
          flushPartial('Лимит времени источника (' + adapterTimeout + ' мс)');
        }, adapterTimeout);
        adapterFlushers[adapter.id] = flushPartial;

        var ctx = {
          cancelToken: adapterToken,
          timeoutMs: Math.max(2000, adapterTimeout - 500),
          tracer: tracer,
          onPartial: addPartial
        };

        try {
          if (query.isSerial && BB.SeriesLogicEngine) {
            BB.SeriesLogicEngine.fetchAllPagesForAdapter(adapter, query, ctx, function (fetchRes) {
              if (settled) return;
              settled = true;
              clearTimeout(adapterTimer);
              delete adapterFlushers[adapter.id];
              var fItems = (fetchRes && Array.isArray(fetchRes.items)) ? fetchRes.items : [];
              var fErr = (fetchRes && fetchRes.errors && fetchRes.errors.length && !fItems.length)
                ? { code: (fetchRes.errorCodes && fetchRes.errorCodes[0]) || BB.STATUS.HTTP_ERROR, message: fetchRes.errors[0] }
                : null;
              if (fetchRes && fetchRes.loadComplete === false && fItems.length) fetchRes.partial = true;
              finishAdapter(adapter, t0, fItems, fErr, tracer, fetchRes);
            });
          } else {
            adapter.search(query, ctx, function (res) {
              if (settled) return;
              settled = true;
              clearTimeout(adapterTimer);
              delete adapterFlushers[adapter.id];
              var items = res && Array.isArray(res.items) ? res.items : (Array.isArray(res) ? res : []);
              var err = res && res.error ? res.error : null;
              if (res && res.loadComplete === false && items.length) {
                err = err || { code: BB.STATUS.TIMEOUT, message: 'Источник вернул неполную выдачу' };
                err.partial = true;
              }
              finishAdapter(adapter, t0, items, err, tracer);
            });
          }
        } catch (ex) {
          if (settled) return;
          settled = true;
          clearTimeout(adapterTimer);
          adapterToken.cancel();
          finishAdapter(adapter, t0, [], {
            code: BB.STATUS.PARSE_ERROR,
            message: 'Исключение адаптера: ' + String(ex && ex.message || ex)
          }, tracer);
        }
      }

      launchNext();
    }

    return {
      sessionId: sessionId,
      query: query,
      bus: bus,
      start: start,
      cancel: function () {
        if (hardTimer) { clearTimeout(hardTimer); hardTimer = null; }
        cancelToken.cancel();
        if (cacheKey && inFlightByKey[cacheKey] === cancelToken) delete inFlightByKey[cacheKey];
      },
      getItems: function () { return sortedItems.slice(); },
      getStatuses: function () { return statuses; },
      isFinished: function () { return finished; },
      isFromCache: function () { return fromCache; }
    };
  }

  BB.SearchEngine = {
    buildSearchQuery: buildSearchQuery,
    createAdapterTracer: createAdapterTracer,
    resolveAdapterTimeout: resolveAdapterTimeout,
    createSession: createSession
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/engine/player_manager.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Lampa Player Manager (Stage 5 & Stage 6 Diagnostics)
 * Strict ES5. Resolves deferred stream URLs when needed, verifies stream validity,
 * records Stage 6 player handoff diagnostics, and launches Lampa.Player.play / playlist.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function buildPlayPayload(item, query) {
    var titleParts = [];
    if (item.title) titleParts.push(item.title);
    else if (query && query.title) titleParts.push(query.title);
    if (item.mediaType === 'tv' && item.season !== null && item.episode !== null) {
      titleParts.push('S' + item.season + 'E' + item.episode);
    }
    if (item.voice) titleParts.push('[' + item.voice + ']');

    var payload = {
      url: item.url,
      title: titleParts.join(' '),
      quality: item.qualities && Object.keys(item.qualities).length ? item.qualities : undefined,
      subtitles: item.subtitles && item.subtitles.length ? item.subtitles : undefined,
      headers: item.headers && Object.keys(item.headers).length ? item.headers : undefined
    };

    if (query && query.rawCard && root.Lampa && root.Lampa.Timeline && typeof root.Lampa.Timeline.view === 'function') {
      try {
        var hash = [query.tmdbId || query.title, item.season || 0, item.episode || 0].join('_');
        payload.timeline = root.Lampa.Timeline.view(hash);
      } catch (e) {}
    }

    return payload;
  }

  function resolveItem(item, cancelToken, onOk, onErr) {
    if (!item) {
      onErr({ code: BB.STATUS.EMPTY, message: 'Элемент не выбран' });
      return;
    }
    if (item.playableVerified && (BB.Utils.isDirectPlayableUrl(item.url) || (item.trustedStream && /^https?:\/\//i.test(String(item.url || ''))))) {
      onOk(item);
      return;
    }

    if (item.resolveType === 'lampac_call' && item.resolveUrl) {
      BB.LampacClient.resolveCallUrl(item.resolveUrl, item.headers, cancelToken, function (resolved) {
        item.url = resolved.url;
        item.qualities = resolved.qualities || item.qualities;
        item.subtitles = resolved.subtitles && resolved.subtitles.length ? resolved.subtitles : item.subtitles;
        item.headers = resolved.headers || item.headers;
        item.format = resolved.format || item.format;
        item.playableVerified = true;
        onOk(item);
      }, onErr);
      return;
    }

    var adapter = BB.SourceManager.get(item.sourceId);
    if (adapter && typeof adapter.resolvePlayable === 'function') {
      adapter.resolvePlayable(item, { cancelToken: cancelToken }, function (resolved) {
        // trustedStream: the adapter got the URL from the source's own player API (e.g. UAKino
        // returns extension-less HLS manifests), so the generic URL heuristic is not applied.
        var okUrl = resolved && (BB.Utils.isDirectPlayableUrl(resolved.url) ||
          (resolved.trustedStream && /^https?:\/\//i.test(String(resolved.url || ''))));
        if (!okUrl) {
          onErr({ code: BB.STATUS.PARSE_ERROR, message: 'Адаптер не вернул прямой видеопоток' });
          return;
        }
        item.url = resolved.url;
        if (resolved.qualities) item.qualities = resolved.qualities;
        if (resolved.subtitles) item.subtitles = resolved.subtitles;
        if (resolved.headers) item.headers = resolved.headers;
        if (resolved.voice) item.voice = resolved.voice;
        if (resolved.quality) {
          var rq = BB.Utils.normalizeQuality(resolved.quality);
          item.quality = rq.label; item.qualityRank = rq.rank; item.qualityBucket = rq.bucket;
        }
        item.format = resolved.format || BB.Utils.detectStreamFormat(resolved.url, resolved.format);
        item.playableVerified = true;
        onOk(item);
      }, onErr);
      return;
    }

    onErr({ code: BB.STATUS.PARSE_ERROR, message: 'У элемента нет прямой видеоссылки и резолвера' });
  }

  function play(item, allItems, query, onComplete, onError) {
    // 2.7.0: a row collected from an installed plugin is played by that plugin itself
    if (item && item.resolveType === 'plugin_harvest' && !item.url && BB.PluginHarvest) {
      BB.PluginHarvest.play(item, function () {
        if (BB.Diagnostics && typeof BB.Diagnostics.recordPlayerEvent === 'function') {
          BB.Diagnostics.recordPlayerEvent(item, true, 'Запущено плагином ' + item.sourceName);
        }
        if (typeof onComplete === 'function') onComplete(item);
      }, function (err) {
        if (BB.Diagnostics && typeof BB.Diagnostics.recordPlayerEvent === 'function') {
          BB.Diagnostics.recordPlayerEvent(item, false, err && err.message);
        }
        if (typeof onError === 'function') onError(err);
      });
      return;
    }
    var token = new BB.Http.CancelToken();
    resolveItem(item, token, function (readyItem) {
      if (!root.Lampa || !root.Lampa.Player || typeof root.Lampa.Player.play !== 'function') {
        var noPlayerErr = { code: 'no_lampa_player', message: 'Lampa.Player.play недоступен' };
        if (BB.Diagnostics && typeof BB.Diagnostics.recordPlayerEvent === 'function') {
          BB.Diagnostics.recordPlayerEvent(readyItem, false, noPlayerErr.message);
        }
        if (typeof onError === 'function') onError(noPlayerErr);
        return;
      }

      var payload = buildPlayPayload(readyItem, query);
      var playlist = [];

      if (readyItem.mediaType === 'tv' && Array.isArray(allItems) && allItems.length > 1) {
        for (var i = 0; i < allItems.length; i++) {
          var sib = allItems[i];
          if (sib.sourceId === readyItem.sourceId &&
              sib.season === readyItem.season &&
              sib.voice === readyItem.voice &&
              sib.playableVerified && sib.url) {
            playlist.push(buildPlayPayload(sib, query));
          }
        }
      }

      try {
        root.Lampa.Player.play(payload);
        if (playlist.length > 1 && typeof root.Lampa.Player.playlist === 'function') {
          root.Lampa.Player.playlist(playlist);
        }
        if (BB.Diagnostics && typeof BB.Diagnostics.recordPlayerEvent === 'function') {
          BB.Diagnostics.recordPlayerEvent(readyItem, true, 'Передано в Lampa.Player (' + readyItem.format + ', ' + readyItem.quality + ')');
        }
        if (typeof onComplete === 'function') onComplete({ payload: payload, playlist: playlist });
      } catch (e) {
        var pErr = { code: 'player_error', message: String(e && e.message || e) };
        if (BB.Diagnostics && typeof BB.Diagnostics.recordPlayerEvent === 'function') {
          BB.Diagnostics.recordPlayerEvent(readyItem, false, pErr.message);
        }
        if (typeof onError === 'function') onError(pErr);
      }
    }, function (err) {
      if (BB.Diagnostics && typeof BB.Diagnostics.recordPlayerEvent === 'function') {
        BB.Diagnostics.recordPlayerEvent(item, false, (err && err.message) || 'Resolve error');
      }
      if (typeof onError === 'function') onError(err);
    });
  }

  BB.PlayerManager = {
    buildPlayPayload: buildPlayPayload,
    resolveItem: resolveItem,
    play: play
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/lumio.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: Lumio Free (All 12 Free Providers with Per-Provider Diagnostics)
 * Derived from public Lampac API in beta.mitsu.tv/plugins/lumio.js (NEXUS_HOST = https://beta.mitsu.tv/api).
 * Stripped of VIP telemetry, Telegram viewing history, and paid VIP resolvers.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var FREE_PROVIDERS = [
    'zetflix', 'veoveo', 'phantom', 'cdnvideohub',
    'kinotochka', 'filmix', 'vkmovie', 'uafilm',
    'hdvb', 'rutube', 'aniliberty', 'animevost'
  ];

  function search(query, ctx, done) {
    BB.LampacClient.searchLampacHost({
      sourceId: 'lumio',
      sourceName: 'Lumio Free',
      sourceGroup: 'lampac',
      host: 'https://beta.mitsu.tv',
      eventsPath: '/api/lite/events',
      allowBalancers: FREE_PROVIDERS,
      maxBalancers: FREE_PROVIDERS.length,
      timeout: ctx.timeoutMs
    }, query, ctx, done);
  }

  BB.SourceManager.register({
    id: 'lumio',
    name: 'Lumio Free (12 провайдеров)',
    group: 'lampac',
    protocol: 'lampac_api',
    priority: 88,
    enabledByDefault: true,
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from Lumio (beta.mitsu.tv), free tier only, telemetry removed',
    search: search
  });

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.lumio = {
    FREE_PROVIDERS: FREE_PROVIDERS
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/onlinemod_rezka.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: Online_Mod HDrezka (Standalone Direct HTML + AJAX)
 * Fixes in v8.1.0:
 *  - Preserves exact underlying HTTP/CORS/timeout error instead of hiding behind generic all_hosts_failed.
 *  - Supports GET search + POST /index.php?do=search fallback + originalTitle fallback.
 *  - Tracks all 6 diagnostic stages (cards -> page -> translators -> streams).
 *  - Bounded sub-timeouts so AJAX calls never exceed adapter budget.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var HOSTS = ['https://kvk.zone', 'https://rezka.ag'];

  function parseSearchCards(html, host) {
    var out = [];
    var re = /<div[^>]+class="[^"]*b-content__inline_item[^"]*"[^>]*data-id="(\d+)"[^>]*data-url="([^"]+)"[\s\S]*?<a[^>]*>([^<]+)<\/a>[\s\S]*?<div>([^<]*)<\/div>/gi;
    var m;
    while ((m = re.exec(String(html || ''))) !== null) {
      var url = m[2];
      if (url.indexOf('http') !== 0) url = host + (url.charAt(0) === '/' ? '' : '/') + url;
      out.push({
        id: m[1],
        url: url,
        title: BB.Utils.stripTags(m[3]),
        info: BB.Utils.stripTags(m[4])
      });
    }
    return out;
  }

  function parseTranslators(html) {
    var list = [];
    var re = /<li[^>]+class="[^"]*b-translator__item[^"]*"[^>]*data-translator_id="(\d+)"[^>]*>([\s\S]*?)<\/li>/gi;
    var m;
    while ((m = re.exec(String(html || ''))) !== null) {
      list.push({ id: m[1], name: BB.Utils.stripTags(m[2]) || 'Default' });
    }
    if (!list.length) {
      var single = /initCDN(?:Movies|Series)Events\(\s*\d+\s*,\s*(\d+)/.exec(String(html || ''));
      if (single) list.push({ id: single[1], name: 'Default' });
    }
    return list;
  }

  // Parses HDrezka episode list HTML (page markup or ajax action=get_episodes "episodes" field)
  function parseEpisodeList(html) {
    var out = [];
    var seen = {};
    var re = /<li[^>]+class="[^"]*b-simple_episode__item[^"]*"[^>]*>/gi;
    var m, tag, sM, eM, key;
    while ((m = re.exec(String(html || ''))) !== null) {
      tag = m[0];
      sM = /data-season_id="(\d+)"/i.exec(tag);
      eM = /data-episode_id="(\d+)"/i.exec(tag);
      if (!sM || !eM) continue;
      key = sM[1] + ':' + eM[1];
      if (seen[key]) continue;
      seen[key] = true;
      out.push({ season: Number(sM[1]), episode: Number(eM[1]) });
    }
    return out;
  }

  function parseDefaultSeriesTranslator(html) {
    var m = /initCDNSeriesEvents\(\s*(\d+)\s*,\s*(\d+)/.exec(String(html || ''));
    return m ? { id: m[1], translatorId: m[2] } : null;
  }

  function parseSubtitlesField(raw) {
    var subs = [];
    var s = BB.Utils.trim(raw);
    if (!s || s === 'false') return subs;
    var parts = s.split(',');
    for (var i = 0; i < parts.length; i++) {
      var m = /^\s*\[([^\]]+)\]\s*(https?:\/\/\S+)/i.exec(parts[i]);
      if (m) subs.push({ label: BB.Utils.trim(m[1]), url: m[2] });
    }
    return subs;
  }

  function parseStreamPayload(rawStreams, rawSubs, meta) {
    var decoded = BB.Utils.decodeRezkaStreams(rawStreams);
    var qMap = BB.Utils.parseQualitiesString(decoded);
    var best = BB.Utils.pickBestQualityFromMap(qMap);
    if (!best.url) return null;
    return {
      sourceId: 'onlinemod_rezka',
      sourceName: 'HDrezka (Direct)',
      sourceGroup: 'direct',
      title: meta.title,
      originalTitle: meta.originalTitle,
      year: meta.year,
      mediaType: meta.isSerial ? 'tv' : 'movie',
      season: meta.isSerial ? meta.season : null,
      episode: meta.isSerial ? meta.episode : null,
      voice: meta.voice || 'Default',
      language: BB.Utils.detectLanguageFromText(meta.voice, 'ru'),
      quality: best.label,
      qualityRank: best.rank,
      format: BB.Utils.detectStreamFormat(best.url),
      url: best.url,
      qualities: qMap,
      subtitles: parseSubtitlesField(rawSubs),
      headers: { Referer: meta.host + '/' },
      playableVerified: true
    };
  }

  function parsePageDirectInit(html, host, query) {
    var items = [];
    var m = /initCDNMoviesEvents\(\s*(\d+)\s*,\s*(\d+)[\s\S]*?streams["']?\s*:\s*["']([^"']+)["'](?:[\s\S]*?subtitle["']?\s*:\s*["']([^"']*)["'])?/.exec(String(html || ''));
    if (m) {
      var item = parseStreamPayload(m[3], m[4] || '', {
        title: query.title,
        originalTitle: query.originalTitle,
        year: query.year,
        isSerial: false,
        season: null,
        episode: null,
        voice: 'Default',
        host: host
      });
      if (item) items.push(item);
    }
    return items;
  }

  function search(query, ctx, done) {
    var terms = [];
    if (query.title) terms.push(query.title);
    if (query.originalTitle && query.originalTitle !== query.title) terms.push(query.originalTitle);
    if (!terms.length) {
      done({ items: [], error: null });
      return;
    }

    var hostIdx = 0;
    var lastErr = null;
    var tracer = ctx.tracer || null;
    var startedAt = Date.now();
    var totalBudget = Number(ctx.timeoutMs || 12000);
    function remMs() { return Math.max(1200, totalBudget - (Date.now() - startedAt) - 400); }

    function processCards(cards, host) {
      if (tracer) {
        tracer.setCounts(cards.length, 0);
        tracer.setStage('1_search_card', 'OK', 'Найдено карточек: ' + cards.length);
      }
      var bestCard = cards[0];
      var bestScore = -1;
      for (var i = 0; i < cards.length; i++) {
        var sc = Math.max(
          BB.Utils.scoreTitleMatch(cards[i].title, query.title),
          BB.Utils.scoreTitleMatch(cards[i].title, query.originalTitle)
        );
        if (query.year && cards[i].info.indexOf(query.year) !== -1) sc += 25;
        if (sc > bestScore) { bestScore = sc; bestCard = cards[i]; }
      }

      BB.Http.getText(bestCard.url, {
        cancelToken: ctx.cancelToken,
        timeout: Math.min(4500, remMs()),
        useProxy: true,
        tracer: tracer,
        stage: '2_fetch_page'
      }, function (pageHtml) {
        if (tracer) tracer.setStage('2_fetch_page', 'OK', 'Страница #' + bestCard.id);
        var directItems = parsePageDirectInit(pageHtml, host, query);
        var translators = parseTranslators(pageHtml);
        if (tracer) tracer.setStage('3_extract_variants', translators.length ? 'OK' : (directItems.length ? 'OK' : 'EMPTY'), 'Озвучек: ' + translators.length);
        if (!translators.length) {
          if (tracer) tracer.setStage('4_extract_stream', directItems.length ? 'OK' : 'EMPTY', 'Потоков: ' + directItems.length);
          done({ items: directItems, error: null });
          return;
        }

        var results = directItems.slice();
        var ajaxUrl = host + '/ajax/get_cdn_series/';
        var tasks = [];

        if (query.isSerial) {
          // Series: list every episode of every translator (action=get_episodes). Stream links
          // are requested only when an episode is started (resolvePlayable -> action=get_stream).
          var defTr = parseDefaultSeriesTranslator(pageHtml);
          var pageEpisodes = parseEpisodeList(pageHtml);
          var trList = translators.slice(0, 20);
          for (var t = 0; t < trList.length; t++) {
            (function (tr) {
              tasks.push(function (taskDone) {
                if (defTr && defTr.translatorId === tr.id && pageEpisodes.length) {
                  pushEpisodes(tr, pageEpisodes);
                  taskDone();
                  return;
                }
                BB.Http.postText(ajaxUrl + '?t=' + Date.now(), BB.Utils.buildQuery({ id: bestCard.id, translator_id: tr.id, action: 'get_episodes' }), {
                  cancelToken: ctx.cancelToken,
                  timeout: Math.min(8000, remMs()),
                  useProxy: true,
                  headers: { 'X-Requested-With': 'XMLHttpRequest' },
                  tracer: tracer,
                  stage: '3_extract_variants'
                }, function (respText) {
                  try {
                    var json = JSON.parse(respText);
                    if (json && json.success) pushEpisodes(tr, parseEpisodeList(json.episodes || ''));
                  } catch (eJ) {}
                  taskDone();
                }, function () { taskDone(); });
              });
            })(trList[t]);
          }
        } else {
          for (var t2 = 0; t2 < translators.length; t2++) {
            (function (tr) {
              tasks.push(function (taskDone) {
                BB.Http.postText(ajaxUrl + '?t=' + Date.now(), BB.Utils.buildQuery({ id: bestCard.id, translator_id: tr.id, action: 'get_movie' }), {
                  cancelToken: ctx.cancelToken,
                  timeout: Math.min(8000, remMs()),
                  useProxy: true,
                  headers: { 'X-Requested-With': 'XMLHttpRequest' },
                  tracer: tracer,
                  stage: '4_extract_stream'
                }, function (respText) {
                  try {
                    var json = JSON.parse(respText);
                    if (json && json.success && json.url) {
                      var parsed = parseStreamPayload(json.url, json.subtitle || '', {
                        title: query.title, originalTitle: query.originalTitle, year: query.year,
                        isSerial: false, season: null, episode: null, voice: tr.name, host: host
                      });
                      if (parsed) {
                        results.push(parsed);
                        if (typeof ctx.onPartial === 'function') ctx.onPartial([parsed]);
                      }
                    }
                  } catch (eJ2) {}
                  taskDone();
                }, function () { taskDone(); });
              });
            })(translators[t2]);
          }
        }

        function pushEpisodes(tr, eps) {
          var batch = [];
          for (var e = 0; e < eps.length; e++) {
            if (query.season && Number(query.season) !== eps[e].season) continue;
            if (query.episode && Number(query.episode) !== eps[e].episode) continue;
            batch.push({
              sourceId: 'onlinemod_rezka',
              sourceName: 'HDrezka (Direct)',
              sourceGroup: 'direct',
              title: query.title,
              originalTitle: query.originalTitle,
              year: query.year,
              mediaType: 'tv',
              season: eps[e].season,
              episode: eps[e].episode,
              voice: tr.name || 'Default',
              language: BB.Utils.detectLanguageFromText(tr.name, 'ru'),
              quality: 'Unknown',
              qualityRank: 0,
              format: 'hls',
              url: '',
              resolveUrl: ajaxUrl,
              resolveType: 'rezka_stream',
              resolveParams: { host: host, id: bestCard.id, translator_id: tr.id, season: eps[e].season, episode: eps[e].episode },
              subtitles: [],
              headers: { Referer: host + '/' },
              playableVerified: false
            });
          }
          for (var bI = 0; bI < batch.length; bI++) results.push(batch[bI]);
          if (batch.length && typeof ctx.onPartial === 'function') ctx.onPartial(batch);
        }

        BB.LampacClient.runQueue(tasks, 3, function () {
          if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'EMPTY', 'Вариантов: ' + results.length + ' · озвучек: ' + translators.length);
          done({ items: results, error: null });
        });
      }, function (err) {
        if (tracer) tracer.setStage('2_fetch_page', err.code || 'ERROR', err.message);
        done({ items: [], error: err });
      });
    }

    function searchHostTerm(host, termIdx) {
      var searchUrl = host + '/search/?do=search&subaction=search&q=' + encodeURIComponent(terms[termIdx]);
      BB.Http.getText(searchUrl, {
        cancelToken: ctx.cancelToken,
        timeout: Math.min(4200, remMs()),
        useProxy: true,
        tracer: tracer,
        stage: '1_search_card'
      }, function (html) {
        var cards = parseSearchCards(html, host);
        if (cards.length) {
          processCards(cards, host);
          return;
        }
        if (termIdx + 1 < terms.length) {
          searchHostTerm(host, termIdx + 1);
          return;
        }
        if (tracer) tracer.setStage('1_search_card', 'EMPTY', 'Карточек: 0');
        done({ items: [], error: null });
      }, function (err) {
        lastErr = err;
        tryHost();
      });
    }

    function tryHost() {
      if (hostIdx >= HOSTS.length || (Date.now() - startedAt) > totalBudget - 1200) {
        if (tracer) {
          tracer.setStage('1_search_card', (lastErr && lastErr.code) || BB.STATUS.HTTP_ERROR,
            (lastErr && lastErr.message) || 'Зеркала HDrezka недоступны');
        }
        done({
          items: [],
          error: lastErr || { code: BB.STATUS.HTTP_ERROR, message: 'Зеркала HDrezka недоступны' }
        });
        return;
      }
      searchHostTerm(HOSTS[hostIdx++], 0);
    }

    tryHost();
  }

  BB.SourceManager.register({
    id: 'onlinemod_rezka',
    name: 'HDrezka (Online_Mod)',
    group: 'direct',
    protocol: 'direct_html_ajax',
    priority: 85,
    enabledByDefault: true,
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from Online_Mod (nb557)',
    search: search,
    resolvePlayable: function (item, ctx, onOk, onErr) {
      var rp = item && item.resolveParams;
      if (!item || item.resolveType !== 'rezka_stream' || !rp) {
        onErr({ code: BB.STATUS.EMPTY, message: 'Нет параметров серии HDrezka' });
        return;
      }
      var body = BB.Utils.buildQuery({ id: rp.id, translator_id: rp.translator_id, season: rp.season, episode: rp.episode, action: 'get_stream' });
      BB.Http.postText(rp.host + '/ajax/get_cdn_series/?t=' + Date.now(), body, {
        cancelToken: ctx && ctx.cancelToken, timeout: 15000, useProxy: true,
        headers: { 'X-Requested-With': 'XMLHttpRequest' }
      }, function (respText) {
        var json = null;
        try { json = JSON.parse(respText); } catch (e) {}
        if (!json || !json.success || !json.url) { onErr({ code: BB.STATUS.EMPTY, message: 'HDrezka не вернула поток серии' }); return; }
        var parsed = parseStreamPayload(json.url, json.subtitle || '', {
          title: item.title, originalTitle: item.originalTitle, year: item.year, isSerial: true,
          season: rp.season, episode: rp.episode, voice: item.voice, host: rp.host
        });
        if (!parsed) { onErr({ code: BB.STATUS.PARSE_ERROR, message: 'Не удалось декодировать поток HDrezka' }); return; }
        onOk({ url: parsed.url, qualities: parsed.qualities, subtitles: parsed.subtitles, headers: parsed.headers, format: parsed.format, quality: parsed.quality });
      }, onErr);
    }
  });

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.onlinemod_rezka = {
    parseSearchCards: parseSearchCards,
    parseTranslators: parseTranslators,
    parseEpisodeList: parseEpisodeList,
    parseStreamPayload: parseStreamPayload
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/onlinemod_collaps.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: Online_Mod Collaps (HLS/DASH Direct Embed Parser)
 * Fixes in v8.1.0:
 *  - Tries IMDb ID and falls back to Kinopoisk ID if IMDb returns empty or 404.
 *  - Preserves exact underlying HTTP/CORS/parse error instead of generic all_hosts_failed.
 *  - Tracks 6 pipeline stages and strictly respects episode filter for series.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var EMBED_BASES = [
    'https://api.nextembed.ws/embed/',
    'https://api.kinogram.best/embed/'
  ];

  function extractMakePlayerConfig(html) {
    var str = String(html || '');
    var idx = str.indexOf('makePlayer(');
    if (idx === -1) return null;
    var start = str.indexOf('{', idx);
    if (start === -1) return null;

    var depth = 0;
    var inStr = false;
    var quote = '';
    var i, ch;
    for (i = start; i < str.length; i++) {
      ch = str.charAt(i);
      if (inStr) {
        if (ch === '\\') { i++; continue; }
        if (ch === quote) inStr = false;
        continue;
      }
      if (ch === '"' || ch === "'") { inStr = true; quote = ch; continue; }
      if (ch === '{') depth++;
      else if (ch === '}') {
        depth--;
        if (depth === 0) {
          var block = str.slice(start, i + 1);
          try { return JSON.parse(block); } catch (e) {
            return extractLoosePlayerFields(block);
          }
        }
      }
    }
    return null;
  }

  function extractLoosePlayerFields(block) {
    var hlsM = /hls\s*:\s*['"](https?:\/\/[^'"]+)['"]/i.exec(block);
    var dashM = /dash\s*:\s*['"](https?:\/\/[^'"]+)['"]/i.exec(block);
    var qualityM = /qualityByWidth\s*:\s*\{([^}]+)\}/i.exec(block);
    var voiceM = /names\s*:\s*\[([^\]]+)\]/i.exec(block);
    var out = { source: {} };
    if (hlsM) out.source.hls = hlsM[1];
    if (dashM) out.source.dash = dashM[1];
    if (voiceM) {
      out.source.audio = {
        names: voiceM[1].replace(/['"]/g, '').split(',').map(function (s) { return BB.Utils.trim(s); })
      };
    }
    if (qualityM) out.qualityByWidth = qualityM[1];
    return (out.source.hls || out.source.dash) ? out : null;
  }

  function parseCollapsEmbed(html, query, hostRef) {
    var cfg = extractMakePlayerConfig(html);
    if (!cfg) return [];
    var items = [];
    var subs = [];
    if (cfg.source && Array.isArray(cfg.source.cc)) {
      for (var c = 0; c < cfg.source.cc.length; c++) {
        if (cfg.source.cc[c] && cfg.source.cc[c].url) {
          subs.push({ label: cfg.source.cc[c].name || 'Sub', url: cfg.source.cc[c].url });
        }
      }
    }

    if (cfg.source && (cfg.source.hls || cfg.source.dash) && !query.isSerial) {
      var voice = (cfg.source.audio && Array.isArray(cfg.source.audio.names) && cfg.source.audio.names.length)
        ? cfg.source.audio.names.join(', ')
        : 'Collaps';
      var qLabel = '1080p';
      var qRank = 1080;
      if (cfg.qualityByWidth && typeof cfg.qualityByWidth === 'object') {
        var maxQ = BB.Utils.parseQualityLabel(JSON.stringify(cfg.qualityByWidth));
        if (maxQ.rank > 0) { qLabel = maxQ.label; qRank = maxQ.rank; }
      }
      if (cfg.source.hls && BB.Utils.isDirectPlayableUrl(cfg.source.hls)) {
        items.push({
          sourceId: 'onlinemod_collaps',
          sourceName: 'Collaps (HLS)',
          sourceGroup: 'direct',
          title: query.title,
          originalTitle: query.originalTitle,
          year: query.year,
          mediaType: 'movie',
          season: null,
          episode: null,
          voice: voice,
          language: BB.Utils.detectLanguageFromText(voice, 'ru'),
          quality: qLabel,
          qualityRank: qRank,
          format: 'hls',
          url: cfg.source.hls,
          subtitles: subs,
          headers: { Referer: hostRef },
          playableVerified: true
        });
      }
      if (cfg.source.dash && BB.Utils.isDirectPlayableUrl(cfg.source.dash)) {
        items.push({
          sourceId: 'onlinemod_collaps',
          sourceName: 'Collaps (DASH)',
          sourceGroup: 'direct',
          title: query.title,
          originalTitle: query.originalTitle,
          year: query.year,
          mediaType: 'movie',
          season: null,
          episode: null,
          voice: voice,
          language: BB.Utils.detectLanguageFromText(voice, 'ru'),
          quality: qLabel,
          qualityRank: qRank,
          format: 'dash',
          url: cfg.source.dash,
          subtitles: subs,
          headers: { Referer: hostRef },
          playableVerified: true
        });
      }
    }

    if (cfg.playlist && Array.isArray(cfg.playlist.seasons)) {
      var seasons = cfg.playlist.seasons;
      for (var s = 0; s < seasons.length; s++) {
        var sea = seasons[s];
        var sNum = Number(sea.season || (s + 1));
        if (query.isSerial && query.season && Number(query.season) !== sNum) continue;
        var eps = Array.isArray(sea.episodes) ? sea.episodes : [];
        for (var e = 0; e < eps.length; e++) {
          var ep = eps[e];
          var epNum = Number(ep.episode || (e + 1));
          if (query.isSerial && query.episode && Number(query.episode) !== epNum) continue;
          var epUrl = ep.hls || ep.dash || '';
          if (!BB.Utils.isDirectPlayableUrl(epUrl)) continue;
          var epVoice = (ep.audio && Array.isArray(ep.audio.names) && ep.audio.names.length)
            ? ep.audio.names.join(', ')
            : 'Collaps';
          items.push({
            sourceId: 'onlinemod_collaps',
            sourceName: 'Collaps (Series)',
            sourceGroup: 'direct',
            title: ep.title || query.title,
            originalTitle: query.originalTitle,
            year: query.year,
            mediaType: 'tv',
            season: sNum,
            episode: epNum,
            voice: epVoice,
            language: BB.Utils.detectLanguageFromText(epVoice, 'ru'),
            quality: '1080p',
            qualityRank: 1080,
            format: BB.Utils.detectStreamFormat(epUrl),
            url: epUrl,
            subtitles: Array.isArray(ep.cc) ? ep.cc.map(function (x) { return { label: x.name || 'Sub', url: x.url }; }) : [],
            headers: { Referer: hostRef },
            playableVerified: true
          });
        }
      }
    }

    return items;
  }

  function search(query, ctx, done) {
    var paths = [];
    if (query.imdbId) paths.push('imdb/' + encodeURIComponent(query.imdbId));
    if (query.kinopoiskId) paths.push('kp/' + encodeURIComponent(query.kinopoiskId));
    if (!paths.length) {
      done({ items: [], error: null });
      return;
    }

    var attempts = [];
    for (var b = 0; b < EMBED_BASES.length; b++) {
      for (var p = 0; p < paths.length; p++) {
        attempts.push({ base: EMBED_BASES[b], url: EMBED_BASES[b] + paths[p] });
      }
    }

    var idx = 0;
    var lastErr = null;
    var saw200Empty = false;
    var tracer = ctx.tracer || null;
    var startedAt = Date.now();
    var totalBudget = Number(ctx.timeoutMs || 12000);

    function tryNext() {
      var rem = totalBudget - (Date.now() - startedAt);
      if (idx >= attempts.length || rem < 1200) {
        if (saw200Empty) {
          if (tracer) tracer.setStage('4_extract_stream', 'EMPTY', 'Потоков: 0');
          done({ items: [], error: null });
        } else {
          done({ items: [], error: lastErr || { code: BB.STATUS.HTTP_ERROR, message: 'Collaps embed недоступен' } });
        }
        return;
      }
      var cur = attempts[idx++];
      BB.Http.getText(cur.url, {
        cancelToken: ctx.cancelToken,
        timeout: Math.min(4000, Math.max(1200, rem - 300)),
        useProxy: true,
        tracer: tracer,
        stage: '2_fetch_page'
      }, function (html) {
        var items = parseCollapsEmbed(html, query, cur.base);
        if (items.length) {
          if (tracer) {
            tracer.setCounts(1, items.length);
            tracer.setStage('1_search_card', 'OK', 'ID найден');
            tracer.setStage('2_fetch_page', 'OK', 'Embed загружен');
            tracer.setStage('3_extract_variants', 'OK', 'makePlayer');
            tracer.setStage('4_extract_stream', 'OK', 'Потоков: ' + items.length);
          }
          done({ items: items, error: null });
        } else {
          saw200Empty = true;
          tryNext();
        }
      }, function (err) {
        if (err && err.status === 404) saw200Empty = true;
        else lastErr = err;
        tryNext();
      });
    }

    tryNext();
  }

  BB.SourceManager.register({
    id: 'onlinemod_collaps',
    name: 'Collaps (Online_Mod)',
    group: 'direct',
    protocol: 'direct_embed_json',
    priority: 82,
    enabledByDefault: true,
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from Online_Mod (nb557)',
    search: search
  });

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.onlinemod_collaps = {
    extractMakePlayerConfig: extractMakePlayerConfig,
    parseCollapsEmbed: parseCollapsEmbed
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/onlinemod_cdnvideohub.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: Online_Mod CDNVideoHub (Public JSON API)
 * Fixes in v8.1.0:
 *  - Bounded sub-timeouts + soft-deadline partial flush (never exceeds 12000ms timeout when 1 vkId hangs).
 *  - Strict movie vs series preservation and episode filtering.
 *  - Full 6-stage diagnostic tracing.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var API_BASE = 'https://plapi.cdnvideohub.com/api/v1/player/sv/';

  function extractVideoQualities(videoJson) {
    var qMap = {};
    if (!videoJson || !videoJson.sources) return qMap;
    var s = videoJson.sources;
    if (s.hlsUrl && BB.Utils.isDirectPlayableUrl(s.hlsUrl)) qMap['1080p'] = s.hlsUrl;
    if (s.mpeg4kUrl && BB.Utils.isDirectPlayableUrl(s.mpeg4kUrl)) qMap['2160p'] = s.mpeg4kUrl;
    if (s.mpeg2kUrl && BB.Utils.isDirectPlayableUrl(s.mpeg2kUrl)) qMap['1440p'] = s.mpeg2kUrl;
    if (s.mpegFullHdUrl && BB.Utils.isDirectPlayableUrl(s.mpegFullHdUrl)) qMap['1080p'] = s.mpegFullHdUrl;
    if (s.mpegHighUrl && BB.Utils.isDirectPlayableUrl(s.mpegHighUrl)) qMap['720p'] = s.mpegHighUrl;
    if (s.mpegMediumUrl && BB.Utils.isDirectPlayableUrl(s.mpegMediumUrl)) qMap['480p'] = s.mpegMediumUrl;
    if (s.mpegLowUrl && BB.Utils.isDirectPlayableUrl(s.mpegLowUrl)) qMap['360p'] = s.mpegLowUrl;
    return qMap;
  }

  function search(query, ctx, done) {
    if (!query.kinopoiskId) {
      done({ items: [], error: null });
      return;
    }

    var tracer = ctx.tracer || null;
    var startedAt = Date.now();
    var totalBudget = Number(ctx.timeoutMs || 12000);
    function remMs() { return Math.max(1000, totalBudget - (Date.now() - startedAt) - 500); }

    var url = API_BASE + 'playlist?pub=12&aggr=kp&id=' + encodeURIComponent(query.kinopoiskId);
    BB.Http.getJSON(url, {
      cancelToken: ctx.cancelToken,
      timeout: Math.min(4500, remMs()),
      useProxy: true,
      tracer: tracer,
      stage: '1_search_card'
    }, function (pl) {
      var list = (pl && Array.isArray(pl.items)) ? pl.items : [];
      if (tracer) {
        tracer.setCounts(list.length, 0);
        tracer.setStage('1_search_card', list.length ? 'OK' : 'EMPTY', 'Элементов плейлиста: ' + list.length);
      }
      if (!list.length) {
        done({ items: [], error: null });
        return;
      }

      var filtered = [];
      for (var i = 0; i < list.length; i++) {
        var row = list[i];
        if (query.isSerial && query.season && row.season && Number(row.season) !== Number(query.season)) continue;
        if (query.isSerial && query.episode && row.episode && Number(row.episode) !== Number(query.episode)) continue;
        // 2.5.0: no more "first 4 rows only" cap — every playlist row is a real variant
        if (row.vkId) filtered.push(row);
      }

      if (tracer) tracer.setStage('3_extract_variants', filtered.length ? 'OK' : 'EMPTY', 'Выбрано vkId: ' + filtered.length);
      if (!filtered.length) {
        done({ items: [], error: null });
        return;
      }

      function rowToItem(entry) {
        var voice = entry.voiceStudio || entry.voiceType || 'CDNVideoHub';
        return {
          sourceId: 'onlinemod_cdnvideohub',
          sourceName: 'CDNVideoHub',
          sourceGroup: 'direct',
          title: entry.name || query.title,
          originalTitle: query.originalTitle,
          year: query.year,
          mediaType: query.isSerial ? 'tv' : 'movie',
          season: query.isSerial && entry.season ? Number(entry.season) : null,
          episode: query.isSerial && entry.episode ? Number(entry.episode) : null,
          voice: voice,
          language: BB.Utils.detectLanguageFromText(voice, 'ru'),
          subtitles: [],
          headers: {}
        };
      }

      // Series: one playlist row per episode/voice (often hundreds). Streams are resolved when the
      // user starts an episode (resolvePlayable) instead of firing hundreds of requests now.
      if (query.isSerial) {
        var deferred = [];
        for (var d = 0; d < filtered.length; d++) {
          var it = rowToItem(filtered[d]);
          it.quality = 'Unknown';
          it.qualityRank = 0;
          it.format = 'hls';
          it.url = '';
          it.resolveUrl = API_BASE + 'video/' + encodeURIComponent(filtered[d].vkId);
          it.resolveType = 'cdnvideohub_video';
          it.playableVerified = false;
          deferred.push(it);
        }
        if (tracer) tracer.setStage('4_extract_stream', 'OK', 'Серий (ссылка при запуске): ' + deferred.length);
        done({ items: deferred, error: null });
        return;
      }

      var results = [];
      var tasks = [];
      for (var j = 0; j < filtered.length; j++) {
        (function (entry) {
          tasks.push(function (taskDone) {
            BB.Http.getJSON(API_BASE + 'video/' + encodeURIComponent(entry.vkId), {
              cancelToken: ctx.cancelToken,
              timeout: Math.min(8000, remMs()),
              useProxy: true,
              tracer: tracer,
              stage: '4_extract_stream'
            }, function (vJson) {
              var qMap = extractVideoQualities(vJson);
              var best = BB.Utils.pickBestQualityFromMap(qMap);
              if (best.url) {
                var item = rowToItem(entry);
                item.quality = best.label;
                item.qualityRank = best.rank;
                item.format = BB.Utils.detectStreamFormat(best.url);
                item.url = best.url;
                item.qualities = qMap;
                item.playableVerified = true;
                results.push(item);
                if (typeof ctx.onPartial === 'function') ctx.onPartial([item]);
              }
              taskDone();
            }, function () { taskDone(); });
          });
        })(filtered[j]);
      }
      BB.LampacClient.runQueue(tasks, 4, function () {
        if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'EMPTY', 'Потоков: ' + results.length + ' из ' + filtered.length);
        done({ items: results, error: null });
      });
    }, function (err) {
      if (tracer) tracer.setStage('1_search_card', err.code || 'ERROR', err.message);
      done({ items: [], error: err });
    });
  }

  BB.SourceManager.register({
    id: 'onlinemod_cdnvideohub',
    name: 'CDNVideoHub (Online_Mod)',
    group: 'direct',
    protocol: 'public_json_api',
    priority: 80,
    enabledByDefault: true,
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from Online_Mod (nb557)',
    search: search,
    resolvePlayable: function (item, ctx, onOk, onErr) {
      if (!item || item.resolveType !== 'cdnvideohub_video' || !item.resolveUrl) {
        onErr({ code: BB.STATUS.EMPTY, message: 'Нет данных для получения потока CDNVideoHub' });
        return;
      }
      BB.Http.getJSON(item.resolveUrl, { cancelToken: ctx && ctx.cancelToken, timeout: 15000, useProxy: true }, function (vJson) {
        var qMap = extractVideoQualities(vJson);
        var best = BB.Utils.pickBestQualityFromMap(qMap);
        if (!best.url) { onErr({ code: BB.STATUS.EMPTY, message: 'CDNVideoHub не вернул поток для серии' }); return; }
        onOk({ url: best.url, qualities: qMap, format: BB.Utils.detectStreamFormat(best.url), quality: best.label });
      }, onErr);
    }
  });

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.onlinemod_cdnvideohub = {
    extractVideoQualities: extractVideoQualities
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/onlinemod_anilibria.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: Online_Mod AniLibria v1 API (Public JSON)
 * Fixes in v8.1.0:
 *  - Mirror failover (api.anilibria.app + api.aniliberty.top).
 *  - RU + originalTitle search fallback, strict episode filtering, 6-stage diagnostics.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var API_BASES = [
    'https://api.anilibria.app/api/v1/',
    'https://api.aniliberty.top/api/v1/'
  ];

  function parseReleaseEpisodes(release, query) {
    var items = [];
    if (!release || !Array.isArray(release.episodes)) return items;
    var rTitle = (release.name && (release.name.main || release.name.english)) || query.title;
    var isSeriesRelease = release.episodes.length > 1 || !!query.isSerial;
    for (var i = 0; i < release.episodes.length; i++) {
      var ep = release.episodes[i];
      var epNum = Number(ep.ordinal || (i + 1));
      if (query.isSerial && query.episode && Number(query.episode) !== epNum) continue;
      var qMap = {};
      if (ep.hls_1080 && BB.Utils.isDirectPlayableUrl(ep.hls_1080)) qMap['1080p'] = ep.hls_1080;
      if (ep.hls_720 && BB.Utils.isDirectPlayableUrl(ep.hls_720)) qMap['720p'] = ep.hls_720;
      if (ep.hls_480 && BB.Utils.isDirectPlayableUrl(ep.hls_480)) qMap['480p'] = ep.hls_480;
      var best = BB.Utils.pickBestQualityFromMap(qMap);
      if (!best.url) continue;
      items.push({
        sourceId: 'onlinemod_anilibria',
        sourceName: 'AniLibria',
        sourceGroup: 'direct',
        title: ep.name ? (rTitle + ' — ' + ep.name) : rTitle,
        originalTitle: (release.name && release.name.english) || query.originalTitle,
        year: release.year ? String(release.year) : query.year,
        mediaType: isSeriesRelease ? 'tv' : 'movie',
        season: isSeriesRelease ? 1 : null,
        episode: isSeriesRelease ? epNum : null,
        voice: 'AniLibria',
        language: 'ru',
        quality: best.label,
        qualityRank: best.rank,
        format: 'hls',
        url: best.url,
        qualities: qMap,
        subtitles: [],
        headers: {},
        playableVerified: true
      });
    }
    return items;
  }

  function search(query, ctx, done) {
    var terms = [];
    if (query.title) terms.push(query.title);
    if (query.originalTitle && query.originalTitle !== query.title) terms.push(query.originalTitle);
    if (!terms.length) {
      done({ items: [], error: null });
      return;
    }

    var baseIdx = 0;
    var lastErr = null;
    var tracer = ctx.tracer || null;
    var startedAt = Date.now();
    var totalBudget = Number(ctx.timeoutMs || 12000);
    function remMs() { return Math.max(1200, totalBudget - (Date.now() - startedAt) - 400); }

    function searchOnBase(base, termIdx) {
      var searchUrl = base + 'app/search/releases?query=' + encodeURIComponent(terms[termIdx]);
      BB.Http.getJSON(searchUrl, {
        cancelToken: ctx.cancelToken,
        timeout: Math.min(4500, remMs()),
        tracer: tracer,
        stage: '1_search_card'
      }, function (list) {
        if (!Array.isArray(list) || !list.length) {
          if (termIdx + 1 < terms.length) {
            searchOnBase(base, termIdx + 1);
            return;
          }
          if (tracer) tracer.setStage('1_search_card', 'EMPTY', 'Релизов: 0');
          done({ items: [], error: null });
          return;
        }
        if (tracer) {
          tracer.setCounts(list.length, 0);
          tracer.setStage('1_search_card', 'OK', 'Найдено релизов: ' + list.length);
        }

        var best = list[0];
        var bestScore = -1;
        for (var i = 0; i < list.length; i++) {
          var r = list[i];
          var mainT = (r.name && r.name.main) || '';
          var engT = (r.name && r.name.english) || '';
          var titleSc = Math.max(
            BB.Utils.scoreTitleMatch(mainT, query.title),
            BB.Utils.scoreTitleMatch(engT, query.originalTitle)
          );
          // 2.6.3: title must match on its own; year only breaks ties and rejects far-off releases
          if (titleSc < 60) continue;
          var sc = titleSc;
          if (query.year && r.year) {
            var dy = Math.abs(Number(r.year) - Number(query.year));
            if (dy === 0) sc += 20;
            else if (dy > 1) continue;
          }
          if (sc > bestScore) { bestScore = sc; best = r; }
        }

        if (bestScore < 60) {
          if (tracer) tracer.setStage('1_search_card', 'EMPTY', 'Нет совпадения по названию');
          done({ items: [], error: null });
          return;
        }

        var relUrl = base + 'anime/releases/' + encodeURIComponent(best.id);
        BB.Http.getJSON(relUrl, {
          cancelToken: ctx.cancelToken,
          timeout: Math.min(4500, remMs()),
          tracer: tracer,
          stage: '2_fetch_page'
        }, function (release) {
          var items = parseReleaseEpisodes(release, query);
          if (tracer) {
            tracer.setStage('2_fetch_page', 'OK', 'Релиз #' + best.id);
            tracer.setStage('4_extract_stream', items.length ? 'OK' : 'EMPTY', 'Потоков: ' + items.length);
          }
          done({ items: items, error: null });
        }, function (err) {
          if (tracer) tracer.setStage('2_fetch_page', err.code || 'ERROR', err.message);
          done({ items: [], error: err });
        });
      }, function (err) {
        lastErr = err;
        tryBase();
      });
    }

    function tryBase() {
      if (baseIdx >= API_BASES.length) {
        done({ items: [], error: lastErr || { code: BB.STATUS.HTTP_ERROR, message: 'AniLibria API недоступен' } });
        return;
      }
      searchOnBase(API_BASES[baseIdx++], 0);
    }

    tryBase();
  }

  BB.SourceManager.register({
    id: 'onlinemod_anilibria',
    name: 'AniLibria (Online_Mod)',
    group: 'direct',
    protocol: 'public_json_api',
    priority: 78,
    enabledByDefault: true,
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    animeOnly: true,
    attribution: 'Protocol adapted from Online_Mod (nb557) & AniLibria API v1',
    search: search
  });

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.onlinemod_anilibria = {
    parseReleaseEpisodes: parseReleaseEpisodes
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/fx_filmix.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: FX / Filmix API v2 (Standalone)
 * Derived from protocol in lampaplugins/fx.js and nb557/online_mod (filmix).
 * Fixes in v8.1.0:
 *  - HTTPS-first mirrors (fixes Mixed Content block in HTTPS Lampa) + HTTP fallback on HTTP pages.
 *  - Official device query params matching fx.js (app_lang, user_dev_apk=2.2.13, persistent user_dev_id).
 *  - RU + originalTitle search fallback.
 *  - Preserves exact HTTP/CORS/timeout error instead of hiding behind generic all_hosts_failed.
 *  - 6-stage diagnostic tracking.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  // 2.5.0: the original FX plugin (lampaplugins.github.io/store/fx.js) never calls Filmix
  // directly from the page: it goes through the CORS proxy https://cors.jacred.stream/ to
  // http://filmixapp.vip/api/v2/. Direct hosts stay first (they work on Android, where Lampa
  // requests are native), the FX proxy route is the fallback for browsers / Lampa Desktop with
  // webSecurity (CORS) enabled.
  var FX_PROXY_ROUTE = 'https://cors.jacred.stream/http://filmixapp.vip/api/v2/';

  function getApiHosts() {
    var httpsHosts = [
      'https://filmixapp.vip/api/v2/',
      'https://filmixapp.cyou/api/v2/'
    ];
    var list = BB.Utils.isHttpsContext() ? httpsHosts : httpsHosts.concat([
      'http://filmixapp.vip/api/v2/',
      'http://filmixapp.cyou/api/v2/'
    ]);
    if (BB.Storage.get('fx_use_proxy', true) !== false) list = list.concat([FX_PROXY_ROUTE]);
    return list;
  }

  function getOrCreateDeviceId() {
    var uid = BB.Utils.trim(BB.Storage.get('fx_dev_id', ''));
    if (!uid) {
      var chars = '0123456789abcdef';
      for (var i = 0; i < 16; i++) {
        uid += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      BB.Storage.set('fx_dev_id', uid);
    }
    return uid;
  }

  function buildAuthSuffix() {
    var token = BB.Utils.trim(BB.Storage.get('fx_token', BB.DEFAULTS.fxToken));
    var params = {
      app_lang: 'ru_RU',
      user_dev_apk: '2.2.13',
      user_dev_id: getOrCreateDeviceId(),
      user_dev_name: 'Xiaomi 24069PC21G',
      user_dev_os: '12',
      user_dev_vendor: 'Xiaomi'
    };
    if (token) params.user_dev_token = token;
    return BB.Utils.buildQuery(params);
  }

  // Expands Filmix link templates:
  //   series:  ".../file_%s.mp4" + qualities [1080,720]            -> one URL per quality
  //   movies:  ".../file_[480,720,1080,].mp4" (bracket list, fx.js parseLinkQualities)
  function expandFilmixTemplate(urlTemplate, qualitiesArr) {
    var qMap = {};
    var u = BB.Utils.trim(urlTemplate);
    if (!u) return qMap;
    var i, q, expanded;
    var bracket = /_\[([\d,\s]*)\]\.(mp4|m3u8)/i.exec(u);
    if (bracket) {
      var parts = bracket[1].split(',');
      for (i = 0; i < parts.length; i++) {
        q = parseInt(BB.Utils.trim(parts[i]), 10);
        if (!q || q <= 0) continue;
        expanded = u.replace(bracket[0], '_' + q + '.' + bracket[2]);
        if (BB.Utils.isDirectPlayableUrl(expanded)) qMap[BB.Utils.parseQualityLabel(q + 'p').label] = expanded;
      }
      return qMap;
    }
    if (u.indexOf('%s') !== -1 && Array.isArray(qualitiesArr)) {
      for (i = 0; i < qualitiesArr.length; i++) {
        q = String(qualitiesArr[i]);
        expanded = u.replace('%s', q);
        if (BB.Utils.isDirectPlayableUrl(expanded)) {
          qMap[BB.Utils.parseQualityLabel(q + 'p').label] = expanded;
        }
      }
    } else if (BB.Utils.isDirectPlayableUrl(u)) {
      var parsed = BB.Utils.parseQualityLabel(u);
      qMap[parsed.label !== 'Unknown' ? parsed.label : '720p'] = u;
    }
    return qMap;
  }

  function parsePostPlayerLinks(post, query) {
    var items = [];
    if (!post || !post.player_links) return items;
    var pl = post.player_links;

    if (Array.isArray(pl.movie) && !query.isSerial) {
      for (var i = 0; i < pl.movie.length; i++) {
        var mv = pl.movie[i];
        var qMap = expandFilmixTemplate(mv.link, Array.isArray(mv.qualities) && mv.qualities.length ? mv.qualities : [1080, 720, 480]);
        var best = BB.Utils.pickBestQualityFromMap(qMap);
        if (!best.url) continue;
        var voice = BB.Utils.trim(mv.translation || 'Filmix');
        items.push({
          sourceId: 'fx_filmix',
          sourceName: 'FX / Filmix',
          sourceGroup: 'direct',
          title: post.title || query.title,
          originalTitle: post.original_name || query.originalTitle,
          year: post.year ? String(post.year) : query.year,
          mediaType: 'movie',
          season: null,
          episode: null,
          voice: voice,
          language: BB.Utils.detectLanguageFromText(voice, 'ru'),
          quality: best.label,
          qualityRank: best.rank,
          format: BB.Utils.detectStreamFormat(best.url),
          url: best.url,
          qualities: qMap,
          subtitles: [],
          headers: {},
          playableVerified: true
        });
      }
    }

    if (pl.playlist && typeof pl.playlist === 'object') {
      var sKey, vKey, eKey;
      for (sKey in pl.playlist) {
        if (!Object.prototype.hasOwnProperty.call(pl.playlist, sKey)) continue;
        var sNum = Number(sKey);
        if (query.isSerial && query.season && !isNaN(sNum) && Number(query.season) !== sNum) continue;
        var voicesObj = pl.playlist[sKey];
        if (!voicesObj || typeof voicesObj !== 'object') continue;
        for (vKey in voicesObj) {
          if (!Object.prototype.hasOwnProperty.call(voicesObj, vKey)) continue;
          var epsObj = voicesObj[vKey];
          if (!epsObj || typeof epsObj !== 'object') continue;
          for (eKey in epsObj) {
            if (!Object.prototype.hasOwnProperty.call(epsObj, eKey)) continue;
            var epNum = Number(eKey) || 1;
            if (query.isSerial && query.episode && Number(query.episode) !== epNum) continue;
            var epData = epsObj[eKey];
            if (!epData || !epData.link) continue;
            var eqMap = expandFilmixTemplate(epData.link, epData.qualities || [1080, 720, 480]);
            var eBest = BB.Utils.pickBestQualityFromMap(eqMap);
            if (!eBest.url) continue;
            items.push({
              sourceId: 'fx_filmix',
              sourceName: 'FX / Filmix',
              sourceGroup: 'direct',
              title: post.title || query.title,
              originalTitle: post.original_name || query.originalTitle,
              year: post.year ? String(post.year) : query.year,
              mediaType: 'tv',
              season: isNaN(sNum) ? 1 : sNum,
              episode: epNum,
              voice: vKey,
              language: BB.Utils.detectLanguageFromText(vKey, 'ru'),
              quality: eBest.label,
              qualityRank: eBest.rank,
              format: BB.Utils.detectStreamFormat(eBest.url),
              url: eBest.url,
              qualities: eqMap,
              subtitles: [],
              headers: {},
              playableVerified: true
            });
          }
        }
      }
    }

    return items;
  }

  function search(query, ctx, done) {
    var stories = [];
    if (query.title) stories.push(query.title);
    if (query.originalTitle && query.originalTitle !== query.title) stories.push(query.originalTitle);
    if (!stories.length) {
      done({ items: [], error: null });
      return;
    }

    var hosts = getApiHosts();
    var hostIdx = 0;
    var lastErr = null;
    var tracer = ctx.tracer || null;
    var startedAt = Date.now();
    var totalBudget = Number(ctx.timeoutMs || 12000);

    function remMs() { return Math.max(1200, totalBudget - (Date.now() - startedAt) - 400); }

    function searchOnHost(host, storyIdx) {
      var auth = buildAuthSuffix();
      var searchUrl = host + 'search?story=' + encodeURIComponent(stories[storyIdx]) + '&' + auth;

      BB.Http.getJSON(searchUrl, {
        cancelToken: ctx.cancelToken,
        timeout: Math.min(9000, remMs()),
        useProxy: true,
        tracer: tracer,
        stage: '1_search_card'
      }, function (list) {
        if (!Array.isArray(list) || !list.length) {
          if (storyIdx + 1 < stories.length) {
            searchOnHost(host, storyIdx + 1);
            return;
          }
          if (tracer) tracer.setStage('1_search_card', 'EMPTY', 'Карточек: 0');
          done({ items: [], error: null });
          return;
        }
        if (tracer) {
          tracer.setCounts(list.length, 0);
          tracer.setStage('1_search_card', 'OK', 'Найдено карточек: ' + list.length);
        }

        var best = list[0];
        var bestScore = -1;
        for (var i = 0; i < list.length; i++) {
          var item = list[i];
          var sc = Math.max(
            BB.Utils.scoreTitleMatch(item.title, query.title),
            BB.Utils.scoreTitleMatch(item.original_name, query.originalTitle)
          );
          if (query.year && String(item.year) === String(query.year)) sc += 25;
          if (sc > bestScore) { bestScore = sc; best = item; }
        }

        var postUrl = host + 'post/' + encodeURIComponent(best.id) + '?' + auth;
        BB.Http.getJSON(postUrl, {
          cancelToken: ctx.cancelToken,
          timeout: Math.min(10000, remMs()),
          useProxy: true,
          tracer: tracer,
          stage: '2_fetch_page'
        }, function (post) {
          if (tracer) tracer.setStage('2_fetch_page', 'OK', 'Post #' + best.id);
          var parsed = parsePostPlayerLinks(post, query);
          if (tracer) {
            tracer.setStage('3_extract_variants', parsed.length ? 'OK' : 'EMPTY', 'Вариантов: ' + parsed.length);
            tracer.setStage('4_extract_stream', parsed.length ? 'OK' : 'EMPTY', 'Ссылок: ' + parsed.length);
          }
          done({ items: parsed, error: null });
        }, function (err) {
          if (tracer) tracer.setStage('2_fetch_page', err.code || 'ERROR', err.message);
          done({ items: [], error: err });
        });
      }, function (err) {
        lastErr = err;
        tryHost();
      });
    }

    function tryHost() {
      if (hostIdx >= hosts.length || (Date.now() - startedAt) > totalBudget - 1200) {
        if (tracer) {
          tracer.setStage('1_search_card', (lastErr && lastErr.code) || BB.STATUS.HTTP_ERROR,
            (lastErr && lastErr.message) || 'Зеркала Filmix API недоступны');
        }
        done({
          items: [],
          error: lastErr || { code: BB.STATUS.HTTP_ERROR, message: 'Зеркала Filmix API недоступны' }
        });
        return;
      }
      searchOnHost(hosts[hostIdx++], 0);
    }

    tryHost();
  }

  BB.SourceManager.register({
    id: 'fx_filmix',
    name: 'FX / Filmix (API v2)',
    group: 'direct',
    protocol: 'filmix_api_v2',
    priority: 83,
    enabledByDefault: true,
    authRequired: false,
    authNote: 'Бесплатно до 720p; для 1080p/4K можно указать личный токен Filmix PRO в настройках.',
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from FX (lampaplugins) & Online_Mod (nb557)',
    search: search
  });

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.fx_filmix = {
    expandFilmixTemplate: expandFilmixTemplate,
    parsePostPlayerLinks: parsePostPlayerLinks
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/uafresh.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter Pack: UAFresh Standalone Engine (7 UA Sites)
 * Completely standalone ES5 DLE search (GET + POST fallback) + iframe Ashdi/Tortuga/Zetvideo/HDVB + PlayerJS (#2) parser.
 * Fixes in v8.1.0:
 *  - Uses Lampa.Reguest.silent without forced preflight headers on GET.
 *  - Supports DLE POST fallback (/index.php?do=search) when GET returns 0 cards or 405.
 *  - Tries both query.title and query.originalTitle.
 *  - Full 6-stage diagnostic tracking (cardsFound, iframesFound, streamsFound) and exact HTTP/CORS error reporting.
 *  - Soft-deadline flush on iframe requests so slow player hosts never cause timeout loss.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var SITES = [
    { id: 'uafresh_uaserials', name: 'UAFresh: UASerials', domain: 'https://uaserials.my', animeOnly: false },
    { id: 'uafresh_uaflix',    name: 'UAFresh: UAFlix',    domain: 'https://uafix.net',    animeOnly: false, linkRe: /^\/(?!page\/|tags\/|xfsearch\/|user\/|index)[a-z-]+\/[a-z0-9-]+\/$/i },
    { id: 'uafresh_eneyida',   name: 'UAFresh: Eneyida',   domain: 'https://eneyida.tv',   animeOnly: false },
    { id: 'uafresh_uafilm',    name: 'UAFresh: UAFilm',    domain: 'https://klonua.com',   animeOnly: false },
    { id: 'uafresh_kinotron',  name: 'UAFresh: Kinotron',  domain: 'https://kinotron.tv',  animeOnly: false },
    { id: 'uafresh_anitube',   name: 'UAFresh: AniTube',   domain: 'https://anitube.in.ua', animeOnly: true },
    { id: 'uafresh_animeua',   name: 'UAFresh: AnimeUA',   domain: 'https://animeua.club', animeOnly: true },
    { id: 'uafresh_uakino',    name: 'UAKino.ax',          domain: 'https://uakino.ax',    animeOnly: false }
  ];

  var NEWS_RE = /\/(\d+)-[^\/?#]*\.html$/i;
  var PLAYER_HOST_RE = /(?:^|\.)(?:ashdi\.vip|tortuga\.[a-z]+|zetvideo\.net|[^.]*hdvb[^.]*\.[a-z]+|uakino\.[a-z]+|moonanime\.[a-z]+)$/i;

  function parseDleSearchResults(html, site) {
    var out = [];
    var seen = {};
    var re = /<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    var m, href, path, title;
    while ((m = re.exec(String(html || ''))) !== null) {
      href = BB.Utils.trim(m[1]);
      if (!href || href.indexOf('#') === 0 || href.indexOf('javascript:') === 0) continue;
      if (href.indexOf('http') === 0) {
        if (href.indexOf(site.domain) !== 0) continue;
        path = href.slice(site.domain.length);
      } else {
        path = href.charAt(0) === '/' ? href : ('/' + href);
        href = site.domain + path;
      }
      var valid = site.linkRe ? site.linkRe.test(path) : NEWS_RE.test(path);
      if (!valid || seen[href]) continue;
      title = BB.Utils.stripTags(m[2]);
      if (!title || title.length < 2) continue;
      seen[href] = true;
      var idM = NEWS_RE.exec(path);
      out.push({ id: idM ? idM[1] : '', url: href, title: title });
    }
    return out;
  }

  function extractPlayerIframes(html) {
    var iframes = [];
    var re = /<iframe[^>]+(?:src|data-src)=["']([^"']+)["']/gi;
    var m, src, hostM;
    while ((m = re.exec(String(html || ''))) !== null) {
      src = BB.Utils.trim(m[1]);
      if (src.indexOf('//') === 0) src = 'https:' + src;
      if (src.indexOf('http') !== 0) continue;
      hostM = /^https?:\/\/([^\/:?#]+)/i.exec(src);
      if (hostM && PLAYER_HOST_RE.test(hostM[1])) {
        if (iframes.indexOf(src) === -1) iframes.push(src);
      }
    }
    return iframes;
  }

  function flattenPlayerjsTree(node, ctxMeta, out, seasonCtx, voiceCtx) {
    if (!node) return;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) {
        flattenPlayerjsTree(node[i], ctxMeta, out, seasonCtx, voiceCtx);
      }
      return;
    }
    if (typeof node !== 'object') return;

    var title = BB.Utils.trim(node.title || '');
    var curSeason = seasonCtx;
    var curVoice = voiceCtx;

    if (Array.isArray(node.folder)) {
      var sM = /(\d+)\s*(?:сезон|season)/i.exec(title);
      if (sM) curSeason = Number(sM[1]);
      else if (title && !/сер[иі]я|episode/i.test(title)) curVoice = title;
      flattenPlayerjsTree(node.folder, ctxMeta, out, curSeason, curVoice);
      return;
    }

    if (node.file) {
      var decodedFile = BB.Utils.decodePlayerjs(node.file);
      var qMap = BB.Utils.parseQualitiesString(decodedFile);
      var best = BB.Utils.pickBestQualityFromMap(qMap);
      var directUrl = best.url || (BB.Utils.isDirectPlayableUrl(decodedFile) ? decodedFile : '');
      if (!directUrl) return;

      var epM = /(\d+)/.exec(title);
      var epNum = ctxMeta.isSerial ? (epM ? Number(epM[1]) : (out.length + 1)) : null;
      var sNum = ctxMeta.isSerial ? (curSeason || ctxMeta.query.season || 1) : null;
      if (ctxMeta.isSerial && ctxMeta.query.season && sNum !== Number(ctxMeta.query.season)) return;
      if (ctxMeta.isSerial && ctxMeta.query.episode && epNum !== Number(ctxMeta.query.episode)) return;

      var qInfo = best.rank > 0 ? best : BB.Utils.parseQualityLabel(directUrl);
      out.push({
        sourceId: ctxMeta.site.id,
        sourceName: ctxMeta.site.name,
        sourceGroup: 'uafresh',
        title: ctxMeta.query.title,
        originalTitle: ctxMeta.query.originalTitle,
        year: ctxMeta.query.year,
        mediaType: ctxMeta.isSerial ? 'tv' : 'movie',
        season: sNum,
        episode: epNum,
        voice: curVoice || 'Українська',
        language: 'uk',
        quality: qInfo.label,
        qualityRank: qInfo.rank,
        format: BB.Utils.detectStreamFormat(directUrl),
        url: directUrl,
        qualities: qMap,
        subtitles: [],
        headers: { Referer: ctxMeta.referer || (ctxMeta.site.domain + '/') },
        playableVerified: true
      });
    }
  }

  function parsePlayerjsHtml(html, site, query, referer) {
    var out = [];
    var str = String(html || '');
    var fileM = /file\s*:\s*(['"])([\s\S]*?)\1/i.exec(str);
    if (!fileM) return out;
    var rawFile = BB.Utils.decodePlayerjs(fileM[2]);
    if (!rawFile) return out;

    if (rawFile.charAt(0) === '[' || rawFile.charAt(0) === '{') {
      try {
        var tree = JSON.parse(rawFile);
        flattenPlayerjsTree(tree, { site: site, query: query, isSerial: query.isSerial, referer: referer }, out, null, '');
        return out;
      } catch (e) {}
    }

    var qMap = BB.Utils.parseQualitiesString(rawFile);
    var best = BB.Utils.pickBestQualityFromMap(qMap);
    var directUrl = best.url || (BB.Utils.isDirectPlayableUrl(rawFile) ? rawFile : '');
    if (directUrl) {
      out.push({
        sourceId: site.id,
        sourceName: site.name,
        sourceGroup: 'uafresh',
        title: query.title,
        originalTitle: query.originalTitle,
        year: query.year,
        mediaType: query.isSerial ? 'tv' : 'movie',
        season: query.isSerial ? (query.season || 1) : null,
        episode: query.isSerial ? (query.episode || 1) : null,
        voice: 'Українська',
        language: 'uk',
        quality: best.rank > 0 ? best.label : BB.Utils.parseQualityLabel(directUrl).label,
        qualityRank: best.rank > 0 ? best.rank : BB.Utils.parseQualityLabel(directUrl).rank,
        format: BB.Utils.detectStreamFormat(directUrl),
        url: directUrl,
        qualities: qMap,
        subtitles: [],
        headers: { Referer: referer || (site.domain + '/') },
        playableVerified: true
      });
    }
    return out;
  }

  function makeSiteSearch(site) {
    return function (query, ctx, done) {
      var stories = [];
      if (query.title) stories.push(query.title);
      if (query.originalTitle && query.originalTitle !== query.title) stories.push(query.originalTitle);
      if (!stories.length) {
        done({ items: [], error: null });
        return;
      }

      var tracer = ctx.tracer || null;
      var startedAt = Date.now();
      var totalBudget = Number(ctx.timeoutMs || 12000);
      function remMs() { return Math.max(1200, totalBudget - (Date.now() - startedAt) - 400); }

      function openBestCard(cards) {
        if (tracer) {
          tracer.setCounts(cards.length, 0);
          tracer.setStage('1_search_card', 'OK', 'Найдено карточек: ' + cards.length);
        }
        var best = cards[0];
        var bestScore = -1;
        for (var i = 0; i < cards.length; i++) {
          var sc = Math.max(
            BB.Utils.scoreTitleMatch(cards[i].title, query.title),
            BB.Utils.scoreTitleMatch(cards[i].title, query.originalTitle)
          );
          if (sc > bestScore) { bestScore = sc; best = cards[i]; }
        }
        // 2.6.3: no card with a real title match -> nothing (was: always opened the first card)
        if (bestScore < 60) {
          if (tracer) tracer.setStage('1_search_card', 'EMPTY', 'Нет совпадения по названию');
          done({ items: [], error: null });
          return;
        }

        BB.Http.getText(best.url, {
          cancelToken: ctx.cancelToken,
          timeout: Math.min(8000, remMs()),
          useProxy: true,
          tracer: tracer,
          stage: '2_fetch_page'
        }, function (pageHtml) {
          if (tracer) tracer.setStage('2_fetch_page', 'OK', 'Страница загружена');
          var iframes = extractPlayerIframes(pageHtml);
          var inlineItems = parsePlayerjsHtml(pageHtml, site, query, best.url);
          if (tracer) {
            tracer.setStage('3_extract_variants', (iframes.length || inlineItems.length) ? 'OK' : 'EMPTY',
              'Плееров: ' + iframes.length + ', встроенных: ' + inlineItems.length);
          }
          if (!iframes.length) {
            if (tracer) tracer.setStage('4_extract_stream', inlineItems.length ? 'OK' : 'EMPTY', 'Потоков: ' + inlineItems.length);
            done({ items: inlineItems, error: null });
            return;
          }

          var maxIf = Math.min(iframes.length, 8); // 2.5.0: was 3 (extra players = extra voices)
          var pending = maxIf;
          var results = inlineItems.slice();
          var settled = false;
          var softTimer = setTimeout(function () {
            if (settled) return;
            settled = true;
            if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'TIMEOUT', 'Потоков: ' + results.length);
            done({ items: results, error: null });
          }, Math.max(1500, remMs() - 300));

          for (var j = 0; j < maxIf; j++) {
            (function (ifUrl) {
              BB.Http.getText(ifUrl, {
                cancelToken: ctx.cancelToken,
                timeout: Math.min(8000, remMs()),
                useProxy: true,
                tracer: tracer,
                stage: '4_extract_stream'
              }, function (ifHtml) {
                var parsed = parsePlayerjsHtml(ifHtml, site, query, ifUrl);
                for (var k = 0; k < parsed.length; k++) results.push(parsed[k]);
                pending--;
                if (pending <= 0 && !settled) {
                  settled = true;
                  clearTimeout(softTimer);
                  if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'EMPTY', 'Потоков: ' + results.length);
                  done({ items: results, error: null });
                }
              }, function () {
                pending--;
                if (pending <= 0 && !settled) {
                  settled = true;
                  clearTimeout(softTimer);
                  if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'EMPTY', 'Потоков: ' + results.length);
                  done({ items: results, error: null });
                }
              });
            })(iframes[j]);
          }
        }, function (err) {
          if (tracer) tracer.setStage('2_fetch_page', err.code || 'ERROR', err.message);
          done({ items: [], error: err });
        });
      }

      function tryStory(sIdx, usePost) {
        var story = stories[sIdx];
        if (!usePost) {
          var searchUrl = site.domain + '/index.php?do=search&subaction=search&story=' + encodeURIComponent(story);
          BB.Http.getText(searchUrl, {
            cancelToken: ctx.cancelToken,
            timeout: Math.min(4000, remMs()),
            useProxy: true,
            tracer: tracer,
            stage: '1_search_card'
          }, function (html) {
            var cards = parseDleSearchResults(html, site);
            if (cards.length) {
              openBestCard(cards);
            } else if ((Date.now() - startedAt) < totalBudget - 3000) {
              tryStory(sIdx, true);
            } else if (sIdx + 1 < stories.length) {
              tryStory(sIdx + 1, false);
            } else {
              if (tracer) tracer.setStage('1_search_card', 'EMPTY', 'Карточек: 0');
              done({ items: [], error: null });
            }
          }, function (err) {
            // If CORS/network error, POST to same domain will also fail — report exact error immediately
            if (err && (err.code === BB.STATUS.CORS_ERROR || err.code === BB.STATUS.TIMEOUT)) {
              if (tracer) tracer.setStage('1_search_card', err.code, err.message);
              done({ items: [], error: err });
              return;
            }
            if ((Date.now() - startedAt) < totalBudget - 3000) {
              tryStory(sIdx, true);
            } else {
              if (tracer) tracer.setStage('1_search_card', err.code || 'ERROR', err.message);
              done({ items: [], error: err });
            }
          });
        } else {
          var postUrl = site.domain + '/index.php?do=search';
          var body = 'do=search&subaction=search&story=' + encodeURIComponent(story);
          BB.Http.postText(postUrl, body, {
            cancelToken: ctx.cancelToken,
            timeout: Math.min(3500, remMs()),
            useProxy: true,
            tracer: tracer,
            stage: '1_search_card_post'
          }, function (html) {
            var cards = parseDleSearchResults(html, site);
            if (cards.length) {
              openBestCard(cards);
            } else if (sIdx + 1 < stories.length && (Date.now() - startedAt) < totalBudget - 2500) {
              tryStory(sIdx + 1, false);
            } else {
              if (tracer) tracer.setStage('1_search_card', 'EMPTY', 'Карточек: 0');
              done({ items: [], error: null });
            }
          }, function (err) {
            if (tracer) tracer.setStage('1_search_card', err.code || 'ERROR', err.message);
            done({ items: [], error: err });
          });
        }
      }

      tryStory(0, false);
    };
  }

  for (var i = 0; i < SITES.length; i++) {
    var st = SITES[i];
    BB.SourceManager.register({
      id: st.id,
      name: st.name,
      group: 'uafresh',
      protocol: 'dle_playerjs',
      priority: st.animeOnly ? 68 : 76,
      enabledByDefault: true,
      authRequired: false,
      supportsMovies: true,
      supportsSeries: true,
      animeOnly: st.animeOnly,
      attribution: 'Standalone DLE/PlayerJS engine derived from UAFresh / UAKinoLib protocol',
      search: makeSiteSearch(st)
    });
  }

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.uafresh = {
    SITES: SITES,
    parseDleSearchResults: parseDleSearchResults,
    extractPlayerIframes: extractPlayerIframes,
    parsePlayerjsHtml: parsePlayerjsHtml
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/smotret24.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: Smotret24 (Clean Lampac Protocol)
 * Fixes: HTTPS-first ordering on HTTPS Lampa, full media params & method=link support via LampacClient.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function search(query, ctx, done) {
    BB.LampacClient.searchLampacHost({
      sourceId: 'smotret24',
      sourceName: 'Smotret24',
      sourceGroup: 'lampac',
      servers: ['https://smotret24.com', 'http://smotret24.com'],
      eventsPath: '/lite/events',
      maxBalancers: 8,
      timeout: ctx.timeoutMs
    }, query, ctx, done);
  }

  BB.SourceManager.register({
    id: 'smotret24',
    name: 'Smotret24',
    group: 'lampac',
    protocol: 'lampac_api',
    priority: 79,
    enabledByDefault: true,
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from smotret24.com/online.js, marketing/telemetry removed',
    search: search
  });
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/z01.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: Z01 (Multi-Server Lampac Pool)
 * Fixes: HTTPS-first servers (prevents Mixed Content on HTTPS Lampa), bounded probe timeouts,
 * full media params & method=link support via LampacClient.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var FREE_SERVERS = [
    'https://z01.online',
    'https://s1.z01.online',
    'https://s2.z01.online',
    'http://s1.z01.online',
    'http://s2.z01.online',
    'http://z01.online'
  ];

  var PREM_SERVERS = [
    'https://prem.z01.online',
    'https://cf.z01.online',
    'http://prem.z01.online'
  ];

  function search(query, ctx, done) {
    var premKey = BB.Utils.trim(BB.Storage.get('z01_prem_key', BB.DEFAULTS.z01PremKey));
    var servers = premKey ? PREM_SERVERS.concat(FREE_SERVERS) : FREE_SERVERS;
    var headers = premKey ? { 'X-Zprem-Key': premKey } : null;

    BB.LampacClient.searchLampacHost({
      sourceId: 'z01',
      sourceName: 'Z01',
      sourceGroup: 'lampac',
      servers: servers,
      headers: headers,
      eventsPath: '/lite/events',
      maxBalancers: 8,
      timeout: ctx.timeoutMs
    }, query, ctx, done);
  }

  BB.SourceManager.register({
    id: 'z01',
    name: 'Z01 Online',
    group: 'lampac',
    protocol: 'lampac_api',
    priority: 77,
    enabledByDefault: true,
    authRequired: false,
    authNote: 'Бесплатный пул серверов; опционально можно указать личный ключ X-Zprem-Key.',
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from z01.online/online.js, VAST ads & popups removed',
    search: search
  });
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/wtch.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: WTCH (Clean Lampac Protocol)
 * Fixes: HTTPS-first ordering, full media params & method=link support via LampacClient.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function search(query, ctx, done) {
    BB.LampacClient.searchLampacHost({
      sourceId: 'wtch',
      sourceName: 'WTCH',
      sourceGroup: 'lampac',
      servers: ['https://wtch.ch', 'http://wtch.ch'],
      eventsPath: '/lite/events',
      maxBalancers: 8,
      timeout: ctx.timeoutMs
    }, query, ctx, done);
  }

  BB.SourceManager.register({
    id: 'wtch',
    name: 'WTCH',
    group: 'lampac',
    protocol: 'lampac_api',
    priority: 75,
    enabledByDefault: true,
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from wtch.ch/online.js, marketing/telemetry removed',
    search: search
  });
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/skaz.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: Skaz.tv (Multi-Server Lampac Pool + relayLink.fv)
 * Fixes in v8.1.0:
 *  - HTTPS CF mirrors first on HTTPS Lampa (prevents Mixed Content & sequential 7-mirror timeout > 12000ms).
 *  - Bounded per-server probe timeouts in LampacClient (max 3200ms per mirror).
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function getServers() {
    if (BB.Utils.isHttpsContext()) {
      return [
        'https://onlinecf3.skaz.tv',
        'https://onlinecf4.skaz.tv',
        'https://online3.skaz.tv',
        'https://online4.skaz.tv'
      ];
    }
    return [
      'http://online3.skaz.tv',
      'http://online4.skaz.tv',
      'http://onlinecf3.skaz.tv',
      'http://online2.skaz.tv'
    ];
  }

  function search(query, ctx, done) {
    BB.LampacClient.searchLampacHost({
      sourceId: 'skaz',
      sourceName: 'Skaz.tv',
      sourceGroup: 'lampac',
      servers: getServers(),
      eventsPath: '/lite/events',
      maxBalancers: 6,
      timeout: ctx.timeoutMs
    }, query, ctx, done);
  }

  BB.SourceManager.register({
    id: 'skaz',
    name: 'Skaz.tv',
    group: 'lampac',
    protocol: 'lampac_api',
    priority: 74,
    enabledByDefault: false,
    authRequired: true,
    authNote: 'С ноября 2026 сервер Skaz отвечает accsdb («Войдите в аккаунт Настройки - Синхронизация»): без аккаунта Skaz источник пустой.',
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from skaz.tv/onlines.js',
    search: search
  });
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/arkmv.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Adapter: ARKMV (Clean Lampac Protocol)
 * Derived from arkmv.ru/vod.js (default host http://hdpoisk.ru:2053 / https://hdpoisk.ru:2053).
 * Stripped of Yandex Metrika tracking.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function search(query, ctx, done) {
    var servers = BB.Utils.isHttpsContext()
      ? ['https://hdpoisk.ru:2053', 'http://hdpoisk.ru:2053']
      : ['http://hdpoisk.ru:2053', 'https://hdpoisk.ru:2053'];
    BB.LampacClient.searchLampacHost({
      sourceId: 'arkmv',
      sourceName: 'ARKMV',
      sourceGroup: 'lampac',
      servers: servers,
      eventsPath: '/lite/events',
      maxBalancers: 6,
      timeout: ctx.timeoutMs
    }, query, ctx, done);
  }

  BB.SourceManager.register({
    id: 'arkmv',
    name: 'ARKMV (VOD)',
    group: 'lampac',
    protocol: 'lampac_api',
    priority: 72,
    enabledByDefault: false, // server unreachable in the 2026-11-29 probe
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from arkmv.ru/vod.js, Yandex Metrika removed',
    search: search
  });
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/auth_optional.js ====================

/*
 * BLUE-BUTTON NEXT v8.1.0 — Disabled-by-Default Auth / Custom Host Adapters
 * Strict ES5. Never embeds third-party private tokens, cookies, or obfuscated keys.
 * Uses canonical AUTH_REQUIRED status when token/host is absent.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  BB.SourceManager.register({
    id: 'showwwy',
    name: 'Showwwy (требуется токен)',
    group: 'auth_required',
    protocol: 'lampac_auth',
    priority: 70,
    enabledByDefault: false,
    authRequired: true,
    authNote: 'Требуется личный токен авторизации @showybot (bb8_showy_token). Введите токен в настройках и включите источник.',
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from showwwy.com/online.js, marketing/payment runtime removed',
    search: function (query, ctx, done) {
      var token = BB.Utils.trim(BB.Storage.get('showy_token', BB.DEFAULTS.showyToken));
      if (!token) {
        done({ items: [], error: { code: BB.STATUS.AUTH_REQUIRED, message: 'Требуется личный токен @showybot в настройках' } });
        return;
      }
      BB.LampacClient.searchLampacHost({
        sourceId: 'showwwy',
        sourceName: 'Showwwy',
        sourceGroup: 'auth_required',
        servers: ['https://showy.online', 'http://showy.online'],
        extraParams: { token: token },
        eventsPath: '/lite/events',
        maxBalancers: 6,
        timeout: ctx.timeoutMs
      }, query, ctx, done);
    }
  });

  BB.SourceManager.register({
    id: 'lvid',
    name: 'L-VID / Alcopac (требуется токен)',
    group: 'auth_required',
    protocol: 'lampac_auth',
    priority: 69,
    enabledByDefault: false,
    authRequired: true,
    authNote: 'Требуется личный токен авторизации @go_lampa_testbot (bb8_lvid_token). Введите токен в настройках и включите источник.',
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Protocol adapted from beta.l-vid.online/online.js',
    search: function (query, ctx, done) {
      var token = BB.Utils.trim(BB.Storage.get('lvid_token', BB.DEFAULTS.lvidToken));
      if (!token) {
        done({ items: [], error: { code: BB.STATUS.AUTH_REQUIRED, message: 'Требуется личный токен @go_lampa_testbot в настройках' } });
        return;
      }
      BB.LampacClient.searchLampacHost({
        sourceId: 'lvid',
        sourceName: 'L-VID',
        sourceGroup: 'auth_required',
        servers: ['https://beta.l-vid.online'],
        extraParams: { token: token },
        eventsPath: '/lite/events',
        maxBalancers: 6,
        timeout: ctx.timeoutMs
      }, query, ctx, done);
    }
  });

  BB.SourceManager.register({
    id: 'bwa_custom',
    name: 'BWA / Свой Lampac-сервер',
    group: 'auth_required',
    protocol: 'lampac_custom',
    priority: 68,
    enabledByDefault: false,
    authRequired: true,
    authNote: 'Клиент для СВОЕГО Lampac/BWA-совместимого сервера (стандартный /lite/events). Публичный BWA (bwa.ad/rc = app.bwa.ad/online.js) не подключается: это обфусцированный скрипт с подписанными запросами без открытого API. Укажите URL своего сервера в настройках и включите источник.',
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Standard Lampac/BWA protocol client for user-configured server',
    search: function (query, ctx, done) {
      var host = BB.Utils.trim(BB.Storage.get('custom_bwa_host', BB.DEFAULTS.customBwaHost));
      if (!host || !/^https?:\/\//i.test(host)) {
        done({ items: [], error: { code: BB.STATUS.AUTH_REQUIRED, message: 'URL своего BWA/Lampac сервера не задан в настройках' } });
        return;
      }
      BB.LampacClient.searchLampacHost({
        sourceId: 'bwa_custom',
        sourceName: 'BWA / Custom',
        sourceGroup: 'lampac',
        servers: [host],
        eventsPath: '/lite/events',
        maxBalancers: 6,
        timeout: ctx.timeoutMs
      }, query, ctx, done);
    }
  });
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/adapters/new_sources_2_5.js ====================
/*
 * BLUE-BUTTON NEXT 2.5.0 — New sources: UAKino API, GPBX (Lampac), Luma Vision (Lampac)
 * Strict ES5.
 *
 * What was actually found at the six addresses from the brief (checked 2026-11-29):
 *  - https://uakino.ax/lampa.js   -> UAKino's own Lampa plugin. Public JSON API (no auth for
 *      search/playback): GET /hls/api/lampa/find?tmdb&imdb&type&year&title&orig -> {found, movie_id}
 *      GET /hls/api/play?movie&s&hevc[&voice&season&episode] -> {manifest_abs, voices[], episodes[], subs[]}
 *      Verified live: Inception -> 3 voices, Game of Thrones -> 8 seasons / 245 episode-voice rows.
 *      => full adapter `uakino_api` below.
 *  - https://gpbx.me/w            -> Lampac-based client (Defined.localhost = https://gpbx.me/).
 *      /lite/events answers {accsdb:true} for unregistered uid ("добавьте uid ... gpbx.me/admin"),
 *      i.e. it only works for a uid that the GPBX owner has registered.
 *      => adapter `gpbx` (Lampac protocol), disabled until the user enters THEIR uid.
 *  - https://lumavision.online/p  -> loader; registers the device (POST /api/device/register) and
 *      then loads Lampac 1.9.2 online.js from https://lumavision.online/online/js/<token>.
 *      /lite/events without a registered token answers accsdb ("устройство отключено").
 *      => adapter `lumavision` (Lampac protocol), disabled until the user enters THEIR token.
 *      We deliberately do NOT auto-register devices on their service on the user's behalf.
 *  - http://bwa.ad/rc and https://app.bwa.ad/online.js -> the SAME obfuscated 794 KB script
 *      (no redirect; identical code). Encrypted string table, signed requests (SHA-256 "s"
 *      parameter, x-kit-key / x-kit-acc headers), VAST ads and telemetry. No documented API.
 *      => NOT integrated (would require reverse engineering the signature). The existing
 *      `bwa_custom` adapter still works with any user-owned Lampac/BWA-compatible server URL.
 *  - https://lampaplugins.github.io/store/fx.js -> Filmix API v2 client, already covered by
 *      `fx_filmix`; 2.5.0 adds fx.js's CORS-proxy route and bracket quality templates there.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  // -------------------------------------------------------------------------------------------
  // UAKino API
  // -------------------------------------------------------------------------------------------
  var UAK_API = 'https://uakino.ax';

  function uakSid() {
    var sid = BB.Utils.trim(BB.Storage.get('uakino_api_sid', ''));
    if (!sid) {
      sid = 'lp' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      BB.Storage.set('uakino_api_sid', sid);
    }
    return sid;
  }

  function uakAbs(u) {
    var s = BB.Utils.trim(u || '');
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (s.indexOf('//') === 0) return 'https:' + s;
    return UAK_API + (s.charAt(0) === '/' ? '' : '/') + s;
  }

  function uakManifest(res) {
    if (!res) return '';
    if (/^https?:\/\//i.test(String(res.manifest || ''))) return String(res.manifest);
    return uakAbs(res.manifest_abs || res.manifest || '');
  }

  function uakSubs(res) {
    var out = [];
    var list = (res && Array.isArray(res.subs)) ? res.subs : [];
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].url) out.push({ label: list[i].label || ('Sub ' + (i + 1)), url: uakAbs(list[i].url) });
    }
    return out;
  }

  // Highest RESOLUTION width in an HLS master playlist -> quality label (1920x800 is 1080p)
  function qualityFromMaster(text) {
    var re = /RESOLUTION=(\d+)x(\d+)/gi;
    var m, w = 0;
    while ((m = re.exec(String(text || ''))) !== null) w = Math.max(w, Number(m[1]));
    if (!w) return '';
    if (w >= 3500) return '2160p';
    if (w >= 2400) return '1440p';
    if (w >= 1800) return '1080p';
    if (w >= 1200) return '720p';
    if (w >= 800) return '480p';
    return '360p';
  }

  function uakPlayUrl(movieId, voice, season, episode, q) {
    var p = { movie: movieId, s: uakSid(), hevc: 0 };
    if (voice) p.voice = voice;
    if (season) p.season = season;
    if (episode) p.episode = episode;
    if (q) p.q = q;
    return UAK_API + '/hls/api/play?' + BB.Utils.buildQuery(p);
  }

  function uakBaseItem(query, voice) {
    return {
      sourceId: 'uakino_api',
      sourceName: 'UAKino',
      sourceGroup: 'direct',
      title: query.title,
      originalTitle: query.originalTitle,
      year: query.year,
      mediaType: query.isSerial ? 'tv' : 'movie',
      voice: voice || 'Українська',
      language: 'uk',
      headers: {}
    };
  }

  function uakSearch(query, ctx, done) {
    var tracer = ctx.tracer || null;
    var startedAt = Date.now();
    var budget = Number(ctx.timeoutMs || 25000);
    function remMs() { return Math.max(1500, budget - (Date.now() - startedAt) - 400); }

    var findUrl = UAK_API + '/hls/api/lampa/find?' + BB.Utils.buildQuery({
      tmdb: query.tmdbId || '',
      imdb: query.imdbId || '',
      type: query.isSerial ? 'tv' : 'movie',
      year: query.year || '',
      title: query.title || '',
      orig: query.originalTitle || ''
    });

    BB.Http.getJSON(findUrl, { cancelToken: ctx.cancelToken, timeout: Math.min(10000, remMs()), tracer: tracer, stage: '1_search_card' }, function (f) {
      if (!f || !f.found || !f.movie_id) {
        if (tracer) tracer.setStage('1_search_card', 'EMPTY', 'UAKino: не найдено');
        done({ items: [], error: null });
        return;
      }
      if (tracer) {
        tracer.setCounts(1, 0);
        tracer.setStage('1_search_card', 'OK', 'movie_id ' + f.movie_id);
      }
      var movieId = f.movie_id;

      BB.Http.getJSON(uakPlayUrl(movieId), { cancelToken: ctx.cancelToken, timeout: Math.min(12000, remMs()), tracer: tracer, stage: '2_fetch_page' }, function (p) {
        var voices = (p && Array.isArray(p.voices)) ? p.voices.slice() : [];
        var episodes = (p && Array.isArray(p.episodes)) ? p.episodes : [];
        var k4 = (p && Array.isArray(p.k4_voices)) ? p.k4_voices : [];
        var items = [];
        var e, it;

        if (query.isSerial || (p && p.is_series)) {
          // One deferred item per (season, episode, voice) row; manifest is requested on play
          // because UAKino links expire (expires_in) and there can be hundreds of rows.
          var seen = {};
          for (e = 0; e < episodes.length; e++) {
            var row = episodes[e];
            if (!row || !row.season || !row.episode) continue;
            if (query.season && Number(query.season) !== Number(row.season)) continue;
            if (query.episode && Number(query.episode) !== Number(row.episode)) continue;
            var key = row.season + ':' + row.episode + ':' + row.voice;
            if (seen[key]) continue;
            seen[key] = true;
            it = uakBaseItem(query, row.voice);
            it.mediaType = 'tv';
            it.season = Number(row.season);
            it.episode = Number(row.episode);
            it.episodeTitle = row.title && !/^серія\s*\d+$/i.test(row.title) ? row.title : '';
            it.quality = 'Unknown';
            it.qualityRank = 0;
            it.format = 'hls';
            it.url = '';
            it.resolveUrl = uakPlayUrl(movieId, row.voice, row.season, row.episode);
            it.resolveType = 'uakino_play';
            it.resolveParams = { movie: movieId, voice: row.voice, season: Number(row.season), episode: Number(row.episode) };
            it.playableVerified = false;
            items.push(it);
          }
          if (tracer) {
            tracer.setCounts(1, items.length);
            tracer.setStage('3_extract_variants', items.length ? 'OK' : 'EMPTY', 'Озвучек: ' + voices.length + ' · строк серий: ' + items.length);
          }
          done({ items: items, error: null });
          return;
        }

        // Movie: resolve every voice now (a handful of requests) so the list shows real quality.
        if (!voices.length && p && p.current && p.current.voice) voices = [p.current.voice];
        var tasks = [];
        var currentVoice = p && p.current ? p.current.voice : '';
        for (var v = 0; v < voices.length; v++) {
          (function (voice, preloaded) {
            tasks.push(function (taskDone) {
              function withPlay(res) {
                var man = uakManifest(res);
                if (!man) { taskDone(); return; }
                var actualVoice = (res.current && res.current.voice) || voice;
                function push(q) {
                  var item = uakBaseItem(query, actualVoice);
                  var nq = BB.Utils.normalizeQuality(q || '');
                  item.quality = nq.label;
                  item.qualityRank = nq.rank;
                  item.format = 'hls';
                  item.url = man;
                  item.trustedStream = true;
                  item.subtitles = uakSubs(res);
                  item.resolveUrl = uakPlayUrl(movieId, actualVoice);
                  item.resolveType = 'uakino_play';
                  item.resolveParams = { movie: movieId, voice: actualVoice };
                  item.playableVerified = true;
                  items.push(item);
                  if (typeof ctx.onPartial === 'function') ctx.onPartial([item]);
                  taskDone();
                }
                BB.Http.getText(man, { cancelToken: ctx.cancelToken, timeout: Math.min(6000, remMs()), stage: '4_extract_stream' },
                  function (txt) { push(qualityFromMaster(txt)); },
                  function () { push(''); });
              }
              if (preloaded) { withPlay(preloaded); return; }
              BB.Http.getJSON(uakPlayUrl(movieId, voice), { cancelToken: ctx.cancelToken, timeout: Math.min(10000, remMs()), tracer: tracer, stage: '4_extract_stream' },
                withPlay, function () { taskDone(); });
            });
          })(voices[v], voices[v] === currentVoice ? p : null);
        }
        // UAKino's own 4K variants (q=2160) for voices listed in k4_voices
        for (var k = 0; k < k4.length; k++) {
          (function (voice) {
            it = uakBaseItem(query, voice);
            it.quality = '2160p';
            it.qualityRank = 2160;
            it.format = 'hls';
            it.url = '';
            it.resolveUrl = uakPlayUrl(movieId, voice, null, null, '2160');
            it.resolveType = 'uakino_play';
            it.resolveParams = { movie: movieId, voice: voice, q: '2160' };
            it.playableVerified = false;
            items.push(it);
          })(k4[k]);
        }
        BB.LampacClient.runQueue(tasks, 3, function () {
          if (tracer) tracer.setStage('4_extract_stream', items.length ? 'OK' : 'EMPTY', 'Озвучек: ' + voices.length + ' · вариантов: ' + items.length);
          done({ items: items, error: null });
        });
      }, function (err) {
        done({ items: [], error: err });
      });
    }, function (err) {
      if (tracer) tracer.setStage('1_search_card', err.code || 'ERROR', err.message);
      done({ items: [], error: err });
    });
  }

  function uakResolve(item, ctx, onOk, onErr) {
    var rp = item && item.resolveParams;
    if (!item || item.resolveType !== 'uakino_play' || !rp) {
      onErr({ code: BB.STATUS.EMPTY, message: 'Нет параметров UAKino' });
      return;
    }
    BB.Http.getJSON(uakPlayUrl(rp.movie, rp.voice, rp.season, rp.episode, rp.q), { cancelToken: ctx && ctx.cancelToken, timeout: 15000 }, function (res) {
      var man = uakManifest(res);
      if (!man) { onErr({ code: BB.STATUS.EMPTY, message: 'UAKino не вернул поток' }); return; }
      var cur = (res && res.current) || {};
      if (rp.season && (Number(cur.season) !== Number(rp.season) || Number(cur.episode) !== Number(rp.episode))) {
        onErr({ code: BB.STATUS.EMPTY, message: 'UAKino вернул другую серию (S' + cur.season + 'E' + cur.episode + ')' });
        return;
      }
      // UAKino may substitute another voice when the requested one is missing: report the real one
      onOk({ url: man, format: 'hls', trustedStream: true, subtitles: uakSubs(res), voice: cur.voice || rp.voice });
    }, onErr);
  }

  BB.SourceManager.register({
    id: 'uakino_api',
    name: 'UAKino (официальный API)',
    group: 'direct',
    protocol: 'uakino_hls_api',
    priority: 81,
    enabledByDefault: true,
    authRequired: false,
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Public API used by uakino.ax/lampa.js (find + play)',
    search: uakSearch,
    resolvePlayable: uakResolve
  });

  // -------------------------------------------------------------------------------------------
  // GPBX and Luma Vision — Lampac servers that require a registered user id
  // -------------------------------------------------------------------------------------------
  function lampacWithUid(cfg) {
    return function (query, ctx, done) {
      var uid = BB.Utils.trim(BB.Storage.get(cfg.uidKey, ''));
      if (!uid) {
        done({ items: [], error: { code: BB.STATUS.AUTH_REQUIRED, message: cfg.missingMsg } });
        return;
      }
      var extra = { uid: uid };
      if (cfg.emailKey) {
        var email = BB.Utils.trim(BB.Storage.get(cfg.emailKey, ''));
        if (email) extra.account_email = email;
      }
      BB.LampacClient.searchLampacHost({
        sourceId: cfg.id,
        sourceName: cfg.name,
        sourceGroup: 'lampac',
        servers: cfg.servers,
        extraParams: extra,
        eventsPath: '/lite/events',
        timeout: ctx.timeoutMs
      }, query, ctx, done);
    };
  }

  BB.SourceManager.register({
    id: 'gpbx',
    name: 'GPBX (нужен ваш uid)',
    group: 'auth_required',
    protocol: 'lampac_auth',
    priority: 73,
    enabledByDefault: false,
    authRequired: true,
    authNote: 'Lampac-сервер gpbx.me. Работает только с uid, зарегистрированным владельцем GPBX (иначе сервер отвечает accsdb). Укажите uid в настройках и включите источник.',
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Lampac protocol of gpbx.me/w',
    search: lampacWithUid({
      id: 'gpbx', name: 'GPBX', servers: ['https://gpbx.me'], uidKey: 'gpbx_uid', emailKey: 'gpbx_email',
      missingMsg: 'GPBX: укажите свой uid в настройках BLUE-BUTTON NEXT'
    })
  });

  BB.SourceManager.register({
    id: 'lumavision',
    name: 'Luma Vision (нужен ваш токен)',
    group: 'auth_required',
    protocol: 'lampac_auth',
    priority: 73,
    enabledByDefault: false,
    authRequired: true,
    authNote: 'Lampac-сервер lumavision.online. Нужен токен устройства, выданный плагином Luma Vision (lumavision.online/p). Укажите его в настройках и включите источник.',
    supportsMovies: true,
    supportsSeries: true,
    attribution: 'Lampac protocol of lumavision.online',
    search: lampacWithUid({
      id: 'lumavision', name: 'Luma Vision', servers: ['https://lumavision.online'], uidKey: 'luma_token',
      missingMsg: 'Luma Vision: укажите токен устройства в настройках BLUE-BUTTON NEXT'
    })
  });

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.uakino_api = {
    qualityFromMaster: qualityFromMaster,
    uakPlayUrl: uakPlayUrl,
    resolve: uakResolve
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/discovery/plugin_discovery.js ====================

/*
 * BLUE-BUTTON NEXT 2.3.0 FULL — Universal Lampa Source Scanner (3-Level Compatibility A / B / C)
 * Strict ES5.
 * Safely inspects ALL available Lampa mechanisms WITHOUT executing arbitrary code of unknown plugins,
 * WITHOUT reading other plugins' tokens/cookies, and WITHOUT disabling Lampa protections:
 *   1. Lampa.Component registry (safe read-only inspection)
 *   2. Lampa.Manifest.plugins (registered extensions)
 *   3. Lampa.Plugins.get() / Lampa.Storage.get('plugins') (installed plugin scripts)
 *   4. Lampa.Listener registered handlers (read-only metadata inspection if exposed)
 *   5. Global objects & public provider interfaces (scans explicit registries + safe non-native globals for real online-video functions)
 *
 * Classifies EVERY discovered extension into 3 strict levels:
 *   - LEVEL_A (Уровень A — Совместим): verified public callable JS interface -> direct connection
 *   - LEVEL_B (Уровень B — Потенциально совместим): online-video plugin/component detected without direct public contract -> requires/uses a separate compatibility adapter
 *   - LEVEL_C (Уровень C — Несовместим): non-video extension, auth/closed server, or unsafe/unusable -> exact reason shown
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var KNOWN_COMPAT_BUILTINS = [
    { re: /lumio|nexusonline|mitsu\.tv/i, builtinId: 'lumio', label: 'Lumio Free' },
    { re: /online_mod|nb557|hdrezka|rezka/i, builtinId: 'onlinemod_rezka', label: 'Online_Mod / HDRezka' },
    { re: /filmix|online_fxapi|\bfx\.js/i, builtinId: 'fx_filmix', label: 'FX / Filmix' },
    { re: /uafresh|uakinolib|uaserials|uaflix|eneyida/i, builtinId: 'uafresh_uaserials', label: 'UAFresh (7 UA сайтов)' },
    { re: /smotret24/i, builtinId: 'smotret24', label: 'Smotret24' },
    { re: /z01\.online|\bz01\b/i, builtinId: 'z01', label: 'Z01 Online' },
    { re: /wtch\.ch|\bwtch\b/i, builtinId: 'wtch', label: 'WTCH' },
    { re: /skaz\.tv|\bskaz\b/i, builtinId: 'skaz', label: 'Skaz.tv' },
    { re: /arkmv|hdpoisk/i, builtinId: 'arkmv', label: 'ARKMV' },
    { re: /showwwy|showy/i, builtinId: 'showwwy', label: 'Showwwy (auth)' },
    { re: /l-vid|alcopac|alpac/i, builtinId: 'lvid', label: 'L-VID / Alcopac (auth)' },
    { re: /app\.bwa|\bbwa\b/i, builtinId: 'bwa_custom', label: 'BWA / Custom Lampac' },
    { re: /uakino/i, builtinId: 'uakino_api', label: 'UAKino (API)' },
    { re: /gpbx|gpbay/i, builtinId: 'gpbx', label: 'GPBX (uid)' },
    { re: /lumavision|luma\s*vision|lumier/i, builtinId: 'lumavision', label: 'Luma Vision (token)' }
  ];

  var VIDEO_HINTS = /online|vod|stream|video|movie|serial|kinopoisk|filmix|rezka|lampac|lumio|balanser|bwa|smotret|z01|wtch|modss|anime|kinopub|cinema|player/i;
  var NON_VIDEO_HINTS = /theme|color|skin|interface|menu|tmdb[\s_-]?proxy|shots|rating|trailer|subs|subtitle|clock|screensaver|cub[\s_-]?fix|tracks|logo|font/i;
  var AUTH_CLOSED_HINTS = /showy|showwwy|l-vid|alcopac|alpac|kinopub|vip[\s_-]?only|private[\s_-]?server|token[\s_-]?required|closed[\s_-]?auth/i;
  var SELF_HINTS = /blue[\s_-]*button|bb8|bb9/i;
  var NATIVE_SKIP = /^(?:window|self|global|globalThis|document|location|navigator|history|screen|console|Math|JSON|Object|Array|String|Number|Boolean|Function|RegExp|Date|Error|Promise|Map|Set|Symbol|Intl|Reflect|Proxy|Buffer|process|Lampa|jQuery|\$|BB8|BlueButtonNextV9|localStorage|sessionStorage|performance|crypto|indexedDB|caches|frames|top|parent|opener)$/i;

  var lastScan = [];
  var verificationById = {};

  function matchKnownBuiltin(text) {
    var s = String(text || '');
    for (var i = 0; i < KNOWN_COMPAT_BUILTINS.length; i++) {
      if (KNOWN_COMPAT_BUILTINS[i].re.test(s)) return KNOWN_COMPAT_BUILTINS[i];
    }
    return null;
  }

  function makeSafeId(seed) {
    return 'ext_' + String(seed || 'plugin').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
  }

  // Strictly read-only inspection of callable methods — NEVER executes unknown plugin code!
  function inspectPublicApi(obj) {
    if (!obj || typeof obj !== 'object') return null;
    var methods = [];
    var searchFn = null;
    var resolveFn = null;

    var hasSearchMovie = typeof obj.searchMovie === 'function';
    var hasSearchSeries = typeof obj.searchSeries === 'function';
    var hasGetSeasons = typeof obj.getSeasons === 'function';
    var hasGetEpisodes = typeof obj.getEpisodes === 'function';
    var hasGetStreams = typeof obj.getStreams === 'function';
    var hasGetStream = typeof obj.getStream === 'function';
    var hasGetQuality = typeof obj.getQuality === 'function';
    var hasSearch = typeof obj.search === 'function';
    var hasFindStreams = typeof obj.findStreams === 'function';
    var hasResolve = typeof obj.resolve === 'function';
    var hasResolvePlayable = typeof obj.resolvePlayable === 'function';

    if (hasSearchMovie) { methods.push('searchMovie'); searchFn = 'searchMovie'; }
    if (hasSearchSeries) { methods.push('searchSeries'); if (!searchFn) searchFn = 'searchSeries'; }
    if (hasGetSeasons) methods.push('getSeasons');
    if (hasGetEpisodes) methods.push('getEpisodes');
    if (hasGetStreams) { methods.push('getStreams'); resolveFn = 'getStreams'; if (!searchFn) searchFn = 'getStreams'; }
    if (hasGetStream) { methods.push('getStream'); if (!resolveFn) resolveFn = 'getStream'; }
    if (hasGetQuality) methods.push('getQuality');
    if (hasSearch) { methods.push('search'); if (!searchFn) searchFn = 'search'; }
    if (hasFindStreams) { methods.push('findStreams'); if (!searchFn) searchFn = 'findStreams'; }
    if (hasResolve) { methods.push('resolve'); if (!resolveFn) resolveFn = 'resolve'; }
    if (hasResolvePlayable) { methods.push('resolvePlayable'); if (!resolveFn) resolveFn = 'resolvePlayable'; }

    if (!searchFn) return null;

    return {
      methods: methods,
      searchMethod: searchFn,
      resolveMethod: resolveFn || '',
      capabilities: {
        hasSearch: true,
        movies: obj.supportsMovies !== false && (hasSearchMovie || hasSearch || hasGetStreams || hasFindStreams),
        series: obj.supportsSeries !== false && (hasSearchSeries || hasSearch || hasGetStreams || hasFindStreams),
        seasons: hasGetSeasons || (obj.supportsSeries !== false && (hasSearchSeries || hasSearch || hasGetStreams)),
        episodes: hasGetEpisodes || (obj.supportsSeries !== false && (hasSearchSeries || hasSearch || hasGetStreams)),
        voices: obj.supportsVoices !== false,
        quality: hasGetQuality || obj.supportsQuality !== false,
        playback: hasGetStreams || hasGetStream || hasResolve || hasResolvePlayable || obj.supportsPlayback !== false,
        externallyCallable: true
      }
    };
  }

  function scan() {
    var nowIso = new Date().toISOString();
    var found = [];
    var byId = {};

    function upsert(entry) {
      if (!entry || !entry.id) return;
      if (SELF_HINTS.test(entry.name + ' ' + entry.id + ' ' + (entry.url || ''))) return;
      if (byId[entry.id]) {
        var cur = byId[entry.id];
        if (!cur.url && entry.url) cur.url = entry.url;
        if (!cur.version && entry.version) cur.version = entry.version;
        cur.lastCheckedAt = nowIso;
        if (entry.apiRef && !cur.apiRef) {
          cur.methods = entry.methods;
          cur.apiRef = entry.apiRef;
          cur.searchMethod = entry.searchMethod;
          cur.resolveMethod = entry.resolveMethod;
          cur.capabilities = entry.capabilities;
          cur.level = entry.level;
          cur.compatibility = entry.compatibility;
          cur.compatibilityReason = entry.compatibilityReason;
        }
        return;
      }
      entry.lastCheckedAt = nowIso;
      entry.verification = verificationById[entry.id] || null;
      byId[entry.id] = entry;
      found.push(entry);
    }

    // Mechanism 1: Lampa.Manifest.plugins (registered extensions)
    if (root.Lampa && root.Lampa.Manifest && Array.isArray(root.Lampa.Manifest.plugins)) {
      var mList = root.Lampa.Manifest.plugins;
      for (var i = 0; i < mList.length; i++) {
        var mp = mList[i];
        if (!mp) continue;
        var mName = BB.Utils.trim(mp.name || mp.component || ('Plugin #' + (i + 1)));
        var mComp = BB.Utils.trim(mp.component || '');
        var combined = mName + ' ' + mComp + ' ' + (mp.description || '') + ' ' + (mp.type || '');
        var bi = matchKnownBuiltin(combined);
        var isAuthClosed = AUTH_CLOSED_HINTS.test(combined);
        var isNonVideo = (mp.type && mp.type !== 'video' && !VIDEO_HINTS.test(combined)) || NON_VIDEO_HINTS.test(combined);
        var isOnline = !isNonVideo && (mp.type === 'video' || VIDEO_HINTS.test(combined));
        var apiObj = (mComp && root[mComp] && typeof root[mComp] === 'object') ? root[mComp] : null;
        var apiInfo = inspectPublicApi(apiObj);

        var level, compat, reason, caps;
        if (apiInfo) {
          level = 'LEVEL_A';
          compat = 'LEVEL_A';
          reason = 'Уровень A (Совместим): обнаружен публичный JS-интерфейс (' + apiInfo.methods.join(', ') + '), готов к прямому подключению.';
          caps = apiInfo.capabilities;
        } else if (isAuthClosed) {
          level = 'LEVEL_C';
          compat = 'LEVEL_C';
          reason = 'Уровень C (Несовместим): источник защищён закрытой авторизацией/приватным сервером и не предоставляет публичного интерфейса.';
          caps = { hasSearch: false, movies: false, series: false, seasons: false, episodes: false, voices: false, quality: false, playback: false, externallyCallable: false };
        } else if (isOnline) {
          level = 'LEVEL_B';
          compat = 'LEVEL_B';
          reason = bi
            ? ('Уровень B (Потенциально совместим): закрытый UI-компонент Lampa; доступен отдельный встроенный адаптер совместимости («' + bi.label + '»).')
            : ('Уровень B (Потенциально совместим): обнаружен онлайн-компонент Lampa (' + (mComp || 'UI') + ') без публичного JS-контракта — требуется отдельный адаптер совместимости.');
          caps = { hasSearch: false, movies: !!bi, series: !!bi, seasons: !!bi, episodes: !!bi, voices: !!bi, quality: !!bi, playback: !!bi, externallyCallable: false };
        } else {
          level = 'LEVEL_C';
          compat = 'LEVEL_C';
          reason = 'Уровень C (Несовместим): расширение не относится к онлайн-видео и не содержит функций поиска потоков.';
          caps = { hasSearch: false, movies: false, series: false, seasons: false, episodes: false, voices: false, quality: false, playback: false, externallyCallable: false };
        }

        upsert({
          id: makeSafeId(mComp || mName),
          name: mName,
          component: mComp,
          sourceType: 'manifest_component',
          url: '',
          version: String(mp.version || ''),
          detectionSource: 'Lampa.Manifest',
          isOnlineVideo: isOnline || !!apiInfo,
          methods: apiInfo ? apiInfo.methods : (mComp ? ['Lampa.Component:' + mComp] : []),
          capabilities: caps,
          authRequired: isAuthClosed || /token|auth|vip/i.test(combined),
          builtinCompatId: bi ? bi.builtinId : null,
          level: level,
          compatibility: compat,
          compatibilityReason: reason,
          apiRef: apiInfo ? apiObj : null,
          searchMethod: apiInfo ? apiInfo.searchMethod : '',
          resolveMethod: apiInfo ? apiInfo.resolveMethod : ''
        });
      }
    }

    // Mechanism 2: Lampa.Plugins.get() or Lampa.Storage.get('plugins')
    var installed = [];
    try {
      if (root.Lampa && root.Lampa.Plugins && typeof root.Lampa.Plugins.get === 'function') {
        installed = root.Lampa.Plugins.get() || [];
      } else if (root.Lampa && root.Lampa.Storage && typeof root.Lampa.Storage.get === 'function') {
        installed = root.Lampa.Storage.get('plugins', []) || [];
      }
    } catch (ePl) {}

    if (Array.isArray(installed)) {
      for (var j = 0; j < installed.length; j++) {
        var ip = installed[j];
        if (!ip) continue;
        var pUrl = BB.Utils.trim(typeof ip === 'string' ? ip : (ip.url || ''));
        var pName = BB.Utils.trim((typeof ip === 'object' && ip.name) || pUrl.replace(/^https?:\/\//i, '') || ('Installed #' + (j + 1)));
        var comb2 = pName + ' ' + pUrl;
        var bi2 = matchKnownBuiltin(comb2);
        var isAuth2 = AUTH_CLOSED_HINTS.test(comb2);
        var isVid2 = VIDEO_HINTS.test(comb2) && !NON_VIDEO_HINTS.test(comb2);
        var lvl2 = isAuth2 ? 'LEVEL_C' : (isVid2 ? 'LEVEL_B' : 'LEVEL_C');
        var reason2 = isAuth2
          ? 'Уровень C (Несовместим): требуется закрытая авторизация или приватный сервер без публичного API.'
          : (isVid2
              ? (bi2
                  ? ('Уровень B (Потенциально совместим): установленный скрипт; поддерживается через отдельный встроенный адаптер («' + bi2.label + '»).')
                  : 'Уровень B (Потенциально совместим): скрипт онлайн-видео без публичного JS-контракта — требуется отдельный адаптер.')
              : 'Уровень C (Несовместим): скрипт не относится к онлайн-видео и не предоставляет API поиска.');

        upsert({
          id: makeSafeId(pName || pUrl),
          name: pName,
          component: '',
          sourceType: 'installed_script',
          url: BB.Utils.sanitizeUrl(pUrl),
          version: (typeof ip === 'object' && ip.version) ? String(ip.version) : '',
          detectionSource: 'Lampa.Plugins',
          isOnlineVideo: isVid2 || !!bi2,
          methods: ['RemoteScript'],
          capabilities: { hasSearch: false, movies: !!bi2, series: !!bi2, seasons: !!bi2, episodes: !!bi2, voices: !!bi2, quality: !!bi2, playback: !!bi2, externallyCallable: false },
          authRequired: isAuth2 || /token|auth|vip/i.test(comb2),
          builtinCompatId: bi2 ? bi2.builtinId : null,
          level: lvl2,
          compatibility: lvl2,
          compatibilityReason: reason2,
          apiRef: null,
          searchMethod: '',
          resolveMethod: ''
        });
      }
    }

    // Mechanism 3: Lampa.Component registry (safe read-only inspection if exposed)
    try {
      if (root.Lampa && root.Lampa.Component && typeof root.Lampa.Component.all === 'function') {
        var comps = root.Lampa.Component.all() || {};
        for (var ck in comps) {
          if (!Object.prototype.hasOwnProperty.call(comps, ck)) continue;
          if (!VIDEO_HINTS.test(ck) || SELF_HINTS.test(ck)) continue;
          var cBi = matchKnownBuiltin(ck);
          upsert({
            id: makeSafeId('comp_' + ck),
            name: ck,
            component: ck,
            sourceType: 'lampa_component',
            url: '',
            version: '',
            detectionSource: 'Lampa.Component',
            isOnlineVideo: true,
            methods: ['Lampa.Component:' + ck],
            capabilities: { hasSearch: false, movies: !!cBi, series: !!cBi, seasons: !!cBi, episodes: !!cBi, voices: !!cBi, quality: !!cBi, playback: !!cBi, externallyCallable: false },
            authRequired: AUTH_CLOSED_HINTS.test(ck),
            builtinCompatId: cBi ? cBi.builtinId : null,
            level: AUTH_CLOSED_HINTS.test(ck) ? 'LEVEL_C' : 'LEVEL_B',
            compatibility: AUTH_CLOSED_HINTS.test(ck) ? 'LEVEL_C' : 'LEVEL_B',
            compatibilityReason: 'Уровень B (Потенциально совместим): компонент зарегистрирован в Lampa.Component, прямой вызов без UI-обёртки недоступен.',
            apiRef: null,
            searchMethod: '',
            resolveMethod: ''
          });
        }
      }
    } catch (eComp) {}

    // Mechanism 4: Public global provider registries + safe non-native global function discovery
    var globalCandidates = [];
    var registries = [root.BB_EXTERNAL_SOURCES, root.BlueButtonAdapters];
    for (var r = 0; r < registries.length; r++) {
      var regObj = registries[r];
      if (regObj && typeof regObj === 'object') {
        for (var ek in regObj) {
          if (Object.prototype.hasOwnProperty.call(regObj, ek)) {
            globalCandidates.push({ key: ek, obj: regObj[ek], src: 'Public Registry' });
          }
        }
      }
    }

    try {
      var allKeys = Object.keys(root);
      for (var g = 0; g < allKeys.length; g++) {
        var gk = allKeys[g];
        if (NATIVE_SKIP.test(gk) || SELF_HINTS.test(gk)) continue;
        var val = null;
        try { val = root[gk]; } catch (eGet) { continue; }
        if (!val || typeof val !== 'object') continue;
        // Look for actual online-video search/stream functions on any safe global object
        if (typeof val.searchMovie === 'function' || typeof val.searchSeries === 'function' ||
            typeof val.getStreams === 'function' || typeof val.findStreams === 'function' ||
            (/^(?:lampa_?online_|online_?source_|bb_?provider_|stream_?provider_)/i.test(gk) && typeof val.search === 'function')) {
          globalCandidates.push({ key: gk, obj: val, src: 'Global Public API' });
        }
      }
    } catch (eG) {}

    for (var c = 0; c < globalCandidates.length; c++) {
      var cand = globalCandidates[c];
      var info = inspectPublicApi(cand.obj);
      if (!info) continue;
      var cName = BB.Utils.trim((cand.obj && cand.obj.name) || cand.key);
      var isAuth3 = !!(cand.obj && cand.obj.authRequired);
      upsert({
        id: makeSafeId(cand.key),
        name: cName,
        component: cand.key,
        sourceType: 'public_api',
        url: '',
        version: String((cand.obj && cand.obj.version) || ''),
        detectionSource: cand.src,
        isOnlineVideo: true,
        methods: info.methods,
        capabilities: info.capabilities,
        authRequired: isAuth3,
        builtinCompatId: null,
        level: 'LEVEL_A',
        compatibility: 'LEVEL_A',
        compatibilityReason: 'Уровень A (Совместим): найдены публичные методы (' + info.methods.join(', ') + '), готов к прямому безопасному вызову.',
        apiRef: cand.obj,
        searchMethod: info.searchMethod,
        resolveMethod: info.resolveMethod || ''
      });
    }

    lastScan = found;
    return found.slice();
  }

  function recordVerification(pluginId, verResult) {
    verificationById[pluginId] = verResult;
    for (var i = 0; i < lastScan.length; i++) {
      if (lastScan[i].id === pluginId) {
        lastScan[i].verification = verResult;
        lastScan[i].lastCheckedAt = new Date().toISOString();
        break;
      }
    }
  }

  function getSummaryReport() {
    var total = lastScan.length;
    var onlineVideo = 0;
    var levelA = 0, levelB = 0, levelC = 0;
    var passedSearch = 0, gotEpisodes = 0, gotLinks = 0;

    for (var i = 0; i < lastScan.length; i++) {
      var p = lastScan[i];
      if (p.isOnlineVideo) onlineVideo++;
      if (p.level === 'LEVEL_A') levelA++;
      else if (p.level === 'LEVEL_B') levelB++;
      else levelC++;

      var v = p.verification || verificationById[p.id];
      if (v) {
        if (v.passedSearch) passedSearch++;
        if (v.episodesFound > 0) gotEpisodes++;
        if (v.playableLinksFound > 0) gotLinks++;
      }
    }

    return {
      totalDetected: total,
      onlineVideoCount: onlineVideo,
      levelACount: levelA,
      levelBCount: levelB,
      levelCCount: levelC,
      passedSearchTest: passedSearch,
      receivedEpisodes: gotEpisodes,
      receivedPlayableLinks: gotLinks
    };
  }

  function checkPlugin(pluginId) {
    var nowIso = new Date().toISOString();
    for (var i = 0; i < lastScan.length; i++) {
      var p = lastScan[i];
      if (p.id !== pluginId) continue;
      p.lastCheckedAt = nowIso;
      if (p.level === 'LEVEL_A' && p.apiRef && typeof p.apiRef[p.searchMethod] === 'function') {
        return { ok: true, status: 'LEVEL_A', lastCheckedAt: nowIso, capabilities: p.capabilities, message: p.compatibilityReason };
      }
      if (p.level === 'LEVEL_B') {
        return { ok: false, status: 'LEVEL_B', lastCheckedAt: nowIso, capabilities: p.capabilities, message: p.compatibilityReason };
      }
      return { ok: false, status: 'LEVEL_C', lastCheckedAt: nowIso, capabilities: p.capabilities, message: p.compatibilityReason };
    }
    return { ok: false, status: 'NOT_FOUND', lastCheckedAt: nowIso, message: 'Плагин не найден. Выполните сканирование.' };
  }

  function getDetails(pluginId) {
    for (var i = 0; i < lastScan.length; i++) {
      if (lastScan[i].id === pluginId) return lastScan[i];
    }
    return null;
  }

  BB.PluginDiscovery = {
    scan: scan,
    checkPlugin: checkPlugin,
    recordVerification: recordVerification,
    getSummaryReport: getSummaryReport,
    getDetails: getDetails,
    getLastScan: function () { return lastScan.slice(); }
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/discovery/plugin_connector.js ====================

/*
 * BLUE-BUTTON NEXT 2.3.0 FULL — Safe Level-A Plugin Connector
 * Strict ES5. Connects ONLY verified Level A (directly compatible) installed Lampa plugins via BB.AdapterAPI.
 * Prevents duplicate adapter registration, never executes unknown code, never mutates originals.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var STORAGE_KEY = 'connected_ext_plugins_v9';
  var connectedMap = {};

  function loadSavedList() {
    var raw = BB.Storage.get(STORAGE_KEY, []);
    return Array.isArray(raw) ? raw : [];
  }

  function saveSavedList(ids) {
    BB.Storage.set(STORAGE_KEY, ids);
  }

  function isConnected(pluginId) { return !!connectedMap[pluginId]; }

  function isEnabled(pluginId) {
    var rec = connectedMap[pluginId];
    return !!(rec && BB.SourceManager.isEnabled(rec.adapterId));
  }

  function connect(pluginId) {
    if (!BB.PluginDiscovery) return { ok: false, message: 'Модуль обнаружения недоступен' };
    var check = BB.PluginDiscovery.checkPlugin(pluginId);
    if (!check.ok) return check;
    if (connectedMap[pluginId]) {
      BB.SourceManager.setEnabled(connectedMap[pluginId].adapterId, true);
      return { ok: true, adapterId: connectedMap[pluginId].adapterId, message: 'Источник уже подключён и включён' };
    }

    var target = BB.PluginDiscovery.getDetails(pluginId);
    if (!target || !target.apiRef) return { ok: false, message: 'Интерфейс плагина недоступен' };

    var adapterId = 'dyn_' + target.id;
    if (BB.SourceManager.get(adapterId)) {
      BB.SourceManager.setEnabled(adapterId, true);
      connectedMap[pluginId] = { pluginId: pluginId, adapterId: adapterId, name: target.name };
      return { ok: true, adapterId: adapterId, message: 'Источник «' + target.name + '» уже зарегистрирован и включён.' };
    }

    var apiObj = target.apiRef;
    var searchFn = target.searchMethod;
    var resolveFn = target.resolveMethod;
    var caps = target.capabilities || {};

    var rawAdapter = {
      id: adapterId,
      name: target.name,
      version: target.version || '',
      origin: 'installed',
      group: 'installed',
      protocol: 'lampa_plugin_api',
      priority: 74,
      enabledByDefault: true,
      authRequired: !!target.authRequired,
      supportsMovies: caps.movies !== false,
      supportsSeries: caps.series !== false,
      supportsSeasons: caps.seasons !== false,
      supportsEpisodes: caps.episodes !== false,
      supportsPlayback: caps.playback !== false,
      isCustomConnection: true,
      lastCheckedAt: target.lastCheckedAt || new Date().toISOString(),
      attribution: 'Connected Level-A installed Lampa plugin: ' + target.name,
      initialize: typeof apiObj.initialize === 'function' ? function (cfg) { return apiObj.initialize(cfg); } : undefined,
      searchMovie: typeof apiObj.searchMovie === 'function' ? function (q, ctx, done) { return apiObj.searchMovie(q, ctx, done); } : undefined,
      searchSeries: typeof apiObj.searchSeries === 'function' ? function (q, ctx, done) { return apiObj.searchSeries(q, ctx, done); } : undefined,
      getSeasons: typeof apiObj.getSeasons === 'function' ? function (q, ctx, done) { return apiObj.getSeasons(q, ctx, done); } : undefined,
      getEpisodes: typeof apiObj.getEpisodes === 'function' ? function (q, s, ctx, done) { return apiObj.getEpisodes(q, s, ctx, done); } : undefined,
      getStreams: resolveFn ? function (item, ctx, onOk, onErr) {
        try { apiObj[resolveFn](item, onOk, onErr); } catch (e) { onErr({ code: BB.STATUS.PARSE_ERROR, message: String(e && e.message || e) }); }
      } : undefined,
      getQuality: typeof apiObj.getQuality === 'function' ? function (items) { return apiObj.getQuality(items); } : undefined,
      search: function (query, ctx, done) {
        try {
          var called = false;
          var finish = function (res) {
            if (called) return;
            called = true;
            var arr = Array.isArray(res) ? res : (res && Array.isArray(res.items) ? res.items : []);
            done({ items: arr, error: (res && res.error) || null });
          };
          var ret = apiObj[searchFn](query, finish);
          if (ret && typeof ret.then === 'function') {
            ret.then(function (r) { finish(r); }, function (e) {
              if (!called) {
                called = true;
                done({ items: [], error: { code: BB.STATUS.HTTP_ERROR, message: String(e && e.message || e) } });
              }
            });
          } else if (Array.isArray(ret)) {
            finish(ret);
          }
        } catch (ex) {
          done({ items: [], error: { code: BB.STATUS.PARSE_ERROR, message: String(ex && ex.message || ex) } });
        }
      }
    };

    BB.SourceManager.register(rawAdapter);
    BB.SourceManager.setEnabled(adapterId, true);
    connectedMap[pluginId] = { pluginId: pluginId, adapterId: adapterId, name: target.name };

    var saved = loadSavedList();
    if (saved.indexOf(pluginId) === -1) {
      saved.push(pluginId);
      saveSavedList(saved);
    }

    return { ok: true, adapterId: adapterId, message: 'Плагин «' + target.name + '» (Уровень A) успешно подключён.' };
  }

  function disconnect(pluginId) {
    var rec = connectedMap[pluginId];
    if (!rec) return { ok: false, message: 'Подключение не найдено' };
    BB.SourceManager.setEnabled(rec.adapterId, false);
    return { ok: true, message: 'Источник «' + rec.name + '» отключён.' };
  }

  function remove(pluginId) {
    var rec = connectedMap[pluginId];
    if (rec) {
      BB.SourceManager.setEnabled(rec.adapterId, false);
      if (typeof BB.SourceManager.unregister === 'function') BB.SourceManager.unregister(rec.adapterId);
      delete connectedMap[pluginId];
    }
    var saved = loadSavedList();
    var next = [];
    for (var i = 0; i < saved.length; i++) {
      if (saved[i] !== pluginId) next.push(saved[i]);
    }
    saveSavedList(next);
    return { ok: true, message: 'Подключение удалено (оригинальный плагин не затронут).' };
  }

  function restoreSaved() {
    if (!BB.PluginDiscovery) return 0;
    var saved = loadSavedList();
    if (!saved.length) return 0;
    BB.PluginDiscovery.scan();
    var restored = 0;
    for (var i = 0; i < saved.length; i++) {
      var res = connect(saved[i]);
      if (res && res.ok) restored++;
    }
    return restored;
  }

  BB.PluginConnector = {
    connect: connect,
    disconnect: disconnect,
    remove: remove,
    isConnected: isConnected,
    isEnabled: isEnabled,
    restoreSaved: restoreSaved,
    listConnected: function () {
      var out = [];
      for (var k in connectedMap) {
        if (Object.prototype.hasOwnProperty.call(connectedMap, k)) out.push(connectedMap[k]);
      }
      return out;
    }
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/discovery/installed_sources.js ====================
/*
 * BLUE-BUTTON NEXT 2.6.0 — Automatic use of online plugins the user already installed in Lampa
 * Strict ES5.
 *
 * Research summary (lampa-source @5012c2a, real plugin scripts fetched 2026-11-29):
 *  - Installed plugins: Lampa.Storage 'plugins' [{url,status}] + Lampa.Plugins.loaded()/awaits()
 *    (core/plugins.js). Video plugins announce themselves in Lampa.Manifest.plugins
 *    ({type:'video', name, component, onContextLauch}) and register a component
 *    (Lampa.Component.add/get, core/component.js).
 *  - A registered component can be constructed (Lampa.Component.get(name)), but it exposes NO
 *    data-returning search API: results only go to its own DOM and to Lampa.Player.play, its
 *    methods depend on UI objects (filter, Lampa.Loading, Controller), and every Lampac clone
 *    registers the SAME component name ('lampac'), so later plugins overwrite earlier ones.
 *    Driving foreign components headlessly would also trigger their ads/telemetry/activity pushes.
 *  - What IS shared: almost every online plugin is a client of a Lampac server
 *    (GPBX, Luma Vision, Z01, Smotret24, WTCH, Skaz, Showy, Lumio...). Their scripts contain the
 *    server address (Defined.localhost / hostkey / NEXUS_HOST) and often a server-issued token
 *    (`var token = '...'`), and they identify the device with Lampa.Storage 'lampac_unic_id'
 *    / 'account_email' / 'kit_aesgcmkey'. With these, BLUE-BUTTON NEXT talks to the SAME server
 *    with its own complete Lampac crawler (core/lampac_client.js) and gets the real results.
 *
 * Therefore this module:
 *  1. lists installed plugin scripts (read-only),
 *  2. downloads each script as TEXT and analyses it statically — the code is NEVER executed,
 *  3. classifies it: Lampac family / known family mapped to a built-in adapter / obfuscated /
 *     unknown,
 *  4. registers one adapter per discovered Lampac server (origin 'installed'), passing the
 *     plugin's own credentials ONLY to that plugin's own server(s),
 *  5. hides built-in adapters that would query the same server twice.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  // The analyzer version is part of the cache key: improved analysis re-runs on every device
  var CACHE_KEY = 'installed_sources_v3';
  var CACHE_TTL_MS = 6 * 60 * 60 * 1000;
  var SELF_RE = /blue[\s_-]*button|bb8|knopka/i;
  var IGNORE_HOST_RE = /(?:^|\.)(?:github\.com|githubusercontent\.com|t\.me|telegram\.(?:org|me)|google(?:tagmanager|-analytics)?\.com|mc\.yandex\.ru|webvisor\.org|qrserver\.com|w3\.org|themoviedb\.org|tmdb\.org|imdb\.com|kinopoisk\.ru|cub\.(?:red|watch|best|black)|jsdelivr\.net|unpkg\.com|cloudflare\.com)$/i;

  // Hosts already covered by built-in adapters: an installed plugin of the same server replaces
  // the built-in one for the search (it carries the user's own uid/token), never both.
  var BUILTIN_HOSTS = [
    { id: 'lumio', re: /(?:^|\.)mitsu\.tv$/i },
    { id: 'smotret24', re: /(?:^|\.)smotret24\.com$/i },
    { id: 'z01', re: /(?:^|\.)z01\.online$/i },
    { id: 'wtch', re: /(?:^|\.)wtch\.ch$/i },
    { id: 'skaz', re: /(?:^|\.)skaz\.tv$/i },
    { id: 'arkmv', re: /(?:^|\.)hdpoisk\.ru$/i },
    { id: 'showwwy', re: /(?:^|\.)showy\.(?:online|pro)$|showypro\.com$/i },
    { id: 'lvid', re: /(?:^|\.)l-vid\.online$/i },
    { id: 'gpbx', re: /(?:^|\.)gpbx\.me$/i },
    { id: 'lumavision', re: /(?:^|\.)lumavision\.online$/i }
  ];

  // Non-Lampac families recognised by signature -> built-in adapters that implement the protocol
  var KNOWN_FAMILIES = [
    { id: 'fx', name: 'FX / Filmix', test: function (t, c) { return c.indexOf('online_fxapi') !== -1 || /filmixapp\.vip\/api\/v2/.test(t); }, builtins: ['fx_filmix'] },
    { id: 'uakino', name: 'UAKino', test: function (t, c) { return c.indexOf('uakino_series') !== -1 || /\/hls\/api\/lampa\/find/.test(t); }, builtins: ['uakino_api'] },
    { id: 'ofresh_uakino', name: 'UAKino / UAFresh (ofresh)', test: function (t) { return /uakino_torrents_plugin|BUILT_IN_SERVER\s*=\s*['"]https?:\/\/[^'"]+workers\.dev/.test(t) && /\/proxy\?url=/.test(t); },
      builtins: ['uafresh_uaserials', 'uafresh_uaflix', 'uafresh_eneyida', 'uafresh_uafilm', 'uafresh_kinotron', 'uafresh_anitube', 'uafresh_animeua'] },
    { id: 'online_mod', name: 'Online_Mod', test: function (t, c) { return c.indexOf('online_mod') !== -1; }, builtins: ['onlinemod_rezka', 'onlinemod_collaps', 'onlinemod_cdnvideohub', 'onlinemod_anilibria'] }
  ];

  var state = {
    running: false,
    ready: false,
    scannedAt: 0,
    entries: [],          // analysis descriptors (no code)
    registered: {},       // adapterId -> descriptor
    covered: {},          // builtinId -> installed adapterId
    waiters: []
  };

  function hostOf(url) {
    var m = /^https?:\/\/([^\/:?#]+)/i.exec(String(url || ''));
    return m ? m[1].toLowerCase() : '';
  }

  function domainOf(host) {
    var p = String(host || '').split('.');
    if (/^\d+$/.test(p[p.length - 1])) return host; // IP address
    return p.slice(-2).join('.');
  }

  function baseOf(url) {
    var m = /^(https?:\/\/[^\/?#]+)(\/[^?#]*)?/i.exec(String(url || ''));
    if (!m) return '';
    var path = (m[2] || '').replace(/\/+$/, '');
    // keep a path prefix such as https://beta.mitsu.tv/api
    return m[1] + path;
  }

  function validHttpHost(url) {
    var h = hostOf(url);
    if (!h || h.indexOf('.') === -1 || /\{|\}/.test(url)) return false;
    return !IGNORE_HOST_RE.test(h);
  }

  function safeId(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
  }

  // ---------------------------------------------------------------- collection (read-only)
  function collectScripts() {
    var urls = [];
    var seen = {};
    function add(u, from) {
      var s = BB.Utils.trim(typeof u === 'string' ? u : (u && u.url) || '');
      if (!s || !/^(?:https?:)?\/\//i.test(s)) return;
      if (s.indexOf('//') === 0) s = BB.Utils.preferredProtocol() + s;
      if (typeof u === 'object' && u && u.status === 0) return; // disabled by the user
      var key = s.replace(/[?#].*$/, '');
      if (seen[key] || SELF_RE.test(s)) return;
      seen[key] = true;
      urls.push({ url: s, from: from });
    }
    var L = root.Lampa || {};
    try { var st = L.Storage && L.Storage.get('plugins', '[]'); if (typeof st === 'string') st = JSON.parse(st); if (Array.isArray(st)) for (var i = 0; i < st.length; i++) add(st[i], 'Lampa.Storage plugins'); } catch (e1) {}
    try { if (L.Plugins && typeof L.Plugins.loaded === 'function') { var ld = L.Plugins.loaded() || []; for (var j = 0; j < ld.length; j++) add(ld[j], 'Lampa.Plugins.loaded'); } } catch (e2) {}
    try { if (L.Plugins && typeof L.Plugins.awaits === 'function') { var aw = L.Plugins.awaits() || []; for (var k = 0; k < aw.length; k++) add(aw[k], 'Lampa.Plugins.awaits'); } } catch (e3) {}
    // Scripts injected by loader plugins (e.g. Luma Vision loads /online/js/<token> with
    // Lampa.Utils.putScriptAsync) are not in the plugin list, only in the DOM.
    try {
      if (typeof document !== 'undefined' && document.querySelectorAll) {
        var own = (root.location && root.location.host) || '';
        var tags = document.querySelectorAll('script[src]');
        for (var d = 0; d < tags.length; d++) {
          var src = tags[d].src || tags[d].getAttribute('src') || '';
          if (!src || (own && hostOf(src) === own.toLowerCase()) || /\/vender\/|app\.min\.js|webOSTV|nws-client|\/lampa\/[^/]*\.js/i.test(src)) continue;
          add(src, 'DOM <script>');
        }
      }
    } catch (e4) {}
    return urls;
  }

  function manifestVideoPlugins() {
    var out = [];
    try {
      var list = (root.Lampa && root.Lampa.Manifest && root.Lampa.Manifest.plugins) || [];
      for (var i = 0; i < list.length; i++) {
        var p = list[i];
        if (p && p.type === 'video' && p.component !== BB.COMPONENT_ID) out.push({ name: p.name || p.component, component: p.component || '' });
      }
    } catch (e) {}
    return out;
  }

  // ---------------------------------------------------------------- static analysis (no eval)
  function firstMatch(re, text) {
    var m = re.exec(text);
    return m ? m[1] : '';
  }

  function allMatches(re, text, group) {
    var out = [];
    var m;
    re.lastIndex = 0;
    while ((m = re.exec(text)) !== null) {
      out.push(m[group || 1]);
      if (out.length > 200) break;
    }
    return out;
  }

  function analyzeScript(url, text) {
    var t = String(text || '');
    var comps = allMatches(/Component\.add\(\s*['"]([^'"]+)['"]/g, t);
    var compsJoined = comps.join(' ');
    var d = {
      url: BB.Utils.sanitizeUrl(url),
      name: firstMatch(/type\s*:\s*['"]video['"][\s\S]{0,160}?name\s*:\s*['"]([^'"]{1,60})['"]/, t) || hostOf(url),
      components: comps,
      size: t.length,
      family: 'unknown',
      supported: false,
      reason: '',
      servers: [],
      credentials: { token: '', uidKeys: [], kit: false, email: false },
      builtins: []
    };

    if ((t.match(/_0x[0-9a-f]{4,}/g) || []).length > 50) {
      d.family = 'obfuscated';
      d.reason = 'Код обфусцирован (зашифрованная таблица строк): протокол нельзя определить без обратной разработки';
      return d;
    }
    if (SELF_RE.test(t.slice(0, 2000)) && /BB8/.test(t)) {
      d.family = 'self';
      d.reason = 'Это BLUE-BUTTON NEXT';
      return d;
    }

    for (var f = 0; f < KNOWN_FAMILIES.length; f++) {
      if (KNOWN_FAMILIES[f].test(t, compsJoined)) {
        d.family = KNOWN_FAMILIES[f].id;
        d.name = d.name || KNOWN_FAMILIES[f].name;
        d.builtins = KNOWN_FAMILIES[f].builtins.slice();
        d.supported = true;
        d.reason = 'Известный протокол — используются встроенные адаптеры: ' + d.builtins.join(', ');
        if (d.family === 'ofresh_uakino') {
          var ws = firstMatch(/BUILT_IN_SERVER\s*=\s*['"](https?:\/\/[^'"\s]+)['"]/, t);
          if (ws && validHttpHost(ws)) {
            d.proxyBase = baseOf(ws);
            d.reason += ' · CORS-прокси плагина: ' + d.proxyBase + ' (для украинских сайтов в Lampa Desktop/браузере)';
          }
        }
        return d;
      }
    }

    if (/lite\/events/.test(t)) {
      d.family = 'lampac';
      var primary = [];
      var lits = []
        .concat(allMatches(/localhost\s*:\s*['"](https?:\/\/[^'"\s]+)['"]/g, t))
        .concat(allMatches(/hostkey\s*=\s*['"](https?:\/\/[^'"\s]+)['"]/g, t))
        .concat(allMatches(/(?:NEXUS_HOST|LAMPAC_HOST|API_HOST|lampac_host)\s*=\s*['"](https?:\/\/[^'"\s]+)['"]/g, t))
        .concat(allMatches(/['"](https?:\/\/[^'"\s]+?)\/?['"]\s*\+\s*['"]\/?lite\/events/g, t));
      // variable + 'lite/events' or  localhost: someVar + '/'  -> resolve the variable's literal
      var vars = allMatches(/([A-Za-z_$][\w$.]*)\s*\+\s*['"]\/?lite\/events/g, t)
        .concat(allMatches(/localhost\s*:\s*([A-Za-z_$][\w$]*)\s*\+/g, t));
      for (var v = 0; v < vars.length; v++) {
        var vn = vars[v].split('.').pop();
        if (!vn || vn === 'localhost') continue;
        var lit = firstMatch(new RegExp('(?:var|let|const|[,;{\\s])\\s*' + vn.replace(/\$/g, '\\$') + '\\s*=\\s*[\'"](https?:\\/\\/[^\'"\\s]+)[\'"]'), t);
        if (lit) lits.push(lit);
      }
      // Base64-hidden server URLs (e.g. FilmUA: server_url = atob('aHR0cHM6Ly9raW5vaHViLnVr') =
      // https://kinohub.uk replaces Defined.localhost at runtime) — they go FIRST
      var b64 = allMatches(/atob\(\s*['"]([A-Za-z0-9+\/=]{8,})['"]\s*\)/g, t);
      for (var bq = b64.length - 1; bq >= 0; bq--) {
        var dec = '';
        try { dec = BB.Utils.safeAtob(b64[bq]); } catch (eB) { dec = ''; }
        if (/^https?:\/\/[a-z0-9.-]+(?::\d+)?\/?$/i.test(dec)) lits.unshift(dec);
      }
      for (var p = 0; p < lits.length; p++) {
        if (validHttpHost(lits[p])) {
          var b = baseOf(lits[p]);
          if (primary.indexOf(b) === -1) primary.push(b);
        }
      }
      // mirrors: other literal hosts of the SAME domain as a primary host or as a declared *Host var
      var domains = {};
      for (var q = 0; q < primary.length; q++) domains[domainOf(hostOf(primary[q]))] = true;
      var bareHosts = allMatches(/[A-Za-z_$]*[Hh]ost\w*\s*=\s*['"]([a-z0-9.-]+\.[a-z]{2,})['"]/g, t);
      for (var bh = 0; bh < bareHosts.length; bh++) domains[domainOf(bareHosts[bh])] = true;
      var literals = allMatches(/['"](https?:\/\/[a-z0-9.-]+(?::\d+)?)\/?['"]/gi, t);
      for (var li = 0; li < literals.length; li++) {
        var lb = baseOf(literals[li]);
        if (validHttpHost(lb) && domains[domainOf(hostOf(lb))] && primary.indexOf(lb) === -1) primary.push(lb);
        if (primary.length >= 8) break;
      }
      // Many forks compute the host from document.currentScript.src (Showy) or serve their
      // online.js from the Lampac server itself: the script's own origin is the last candidate.
      // Every candidate is validated at search time by a real /lite/events answer.
      var ownOrigin = /^(https?:\/\/[^\/?#]+)/i.exec(String(url || ''));
      if (ownOrigin && validHttpHost(ownOrigin[1]) && primary.indexOf(ownOrigin[1]) === -1) primary.push(ownOrigin[1]);
      d.servers = primary;

      var tok = firstMatch(/var\s+token\s*=\s*['"]([^'"{}]{3,200})['"]/, t);
      if (tok) d.credentials.token = tok;
      var keys = allMatches(/Storage\.get\(\s*['"]([a-z0-9_]*unic_id)['"]/g, t);
      var uniq = [];
      for (var kk = 0; kk < keys.length; kk++) if (uniq.indexOf(keys[kk]) === -1) uniq.push(keys[kk]);
      // plugin-specific key first (e.g. gpbay_lampac_unic_id), generic lampac_unic_id last
      uniq.sort(function (a, b2) { return (a === 'lampac_unic_id' ? 1 : 0) - (b2 === 'lampac_unic_id' ? 1 : 0); });
      d.credentials.uidKeys = uniq;
      d.credentials.email = /Storage\.get\(\s*['"]account_email['"]/.test(t);
      d.credentials.kit = /X-Kit-AesGcm/.test(t);

      if (!d.servers.length) {
        d.reason = 'Протокол Lampac найден, но адрес сервера вычисляется во время работы плагина и в тексте скрипта не указан';
        return d;
      }
      var cover = [];
      for (var s = 0; s < d.servers.length; s++) {
        for (var bi = 0; bi < BUILTIN_HOSTS.length; bi++) {
          if (BUILTIN_HOSTS[bi].re.test(hostOf(d.servers[s])) && cover.indexOf(BUILTIN_HOSTS[bi].id) === -1) cover.push(BUILTIN_HOSTS[bi].id);
        }
      }
      d.builtins = cover;
      d.supported = true;
      d.reason = 'Сервер Lampac: ' + d.servers.join(', ') + (d.credentials.token ? ' · токен плагина найден' : '');
      return d;
    }

    var looksVideo = /type\s*:\s*['"]video['"]/.test(t) || /Player\.play\s*\(/.test(t);
    var isLoader = /putScript|createElement\(\s*['"]script['"]\s*\)/.test(t);
    if (!looksVideo && !isLoader) {
      d.family = 'not_video';
      d.reason = 'Не онлайн-источник (нет видеоплагина и запуска плеера): тема, интерфейс, фильтр и т.п.';
      return d;
    }
    d.reason = isLoader
      ? 'Загрузчик: сам источником не является, анализируются подгружаемые им скрипты'
      : 'Протокол не распознан (нет /lite/events и известных API) — нужен отдельный адаптер';
    return d;
  }

  // ---------------------------------------------------------------- credentials (own server only)
  function credentialsFor(d) {
    var extra = {};
    var headers = null;
    var useIds = BB.Storage.get('installed_use_ids', true) !== false;
    if (!useIds) return { extra: extra, headers: headers, used: [] };
    var used = [];
    var L = root.Lampa || {};
    function sget(k) { try { return L.Storage ? BB.Utils.trim(L.Storage.get(k, '') || '') : ''; } catch (e) { return ''; } }
    if (d.credentials.token) { extra.token = d.credentials.token; used.push('token'); }
    for (var i = 0; i < d.credentials.uidKeys.length; i++) {
      var uid = sget(d.credentials.uidKeys[i]);
      if (uid) { extra.uid = uid; used.push('uid(' + d.credentials.uidKeys[i] + ')'); break; }
    }
    if (d.credentials.email) {
      var em = sget('account_email');
      if (em) { extra.account_email = em; used.push('account_email'); }
    }
    if (d.credentials.kit) {
      var kit = sget('kit_aesgcmkey');
      if (kit) { headers = { 'X-Kit-AesGcm': kit }; used.push('X-Kit-AesGcm'); }
    }
    return { extra: extra, headers: headers, used: used };
  }

  // ---------------------------------------------------------------- adapters
  function registerLampacAdapter(d) {
    var id = 'inst_' + safeId(hostOf(d.servers[0]));
    if (state.registered[id]) {
      // same server from two scripts: keep the first, merge mirrors
      var ex = state.registered[id];
      for (var m = 0; m < d.servers.length; m++) if (ex.servers.indexOf(d.servers[m]) === -1) ex.servers.push(d.servers[m]);
      return id;
    }
    state.registered[id] = d;
    d.adapterId = id;
    BB.SourceManager.register({
      id: id,
      name: d.name + ' (установлен)',
      origin: 'installed',
      group: 'installed',
      protocol: 'lampac_installed',
      priority: 78,
      enabledByDefault: true,
      authRequired: false,
      supportsMovies: true,
      supportsSeries: true,
      isCustomConnection: true,
      attribution: 'Auto-detected installed plugin ' + d.url + ' (static analysis, code not executed)',
      search: function (query, ctx, done) {
        var cred = credentialsFor(d);
        BB.LampacClient.searchLampacHost({
          sourceId: id,
          sourceName: d.name,
          sourceGroup: 'installed',
          servers: d.servers.slice(),
          extraParams: cred.extra,
          headers: cred.headers,
          eventsPath: '/lite/events',
          timeout: ctx.timeoutMs
        }, query, ctx, done);
      }
    });
    for (var b = 0; b < d.builtins.length; b++) state.covered[d.builtins[b]] = id;
    return id;
  }

  function applyKnownFamily(d) {
    // The user installed this plugin: make sure the built-in adapters for its protocol are on
    var turnedOn = [];
    for (var i = 0; i < d.builtins.length; i++) {
      var bid = d.builtins[i];
      if (BB.SourceManager.get(bid) && !BB.SourceManager.isEnabled(bid) && BB.Storage.get('installed_autoenable_' + bid, '') !== 'done') {
        BB.SourceManager.setEnabled(bid, true);
        BB.Storage.set('installed_autoenable_' + bid, 'done'); // only once: the user may switch it off later
        turnedOn.push(bid);
      }
    }
    d.turnedOn = turnedOn;
  }

  // ---------------------------------------------------------------- scan
  function loadCache() {
    var c = BB.Storage.get(CACHE_KEY, null);
    return (c && typeof c === 'object' && c.byUrl) ? c : { byUrl: {} };
  }

  function scan(force, onDone) {
    if (state.running) { if (onDone) state.waiters.push(onDone); return; }
    state.running = true;
    if (onDone) state.waiters.push(onDone);
    var scripts = collectScripts();
    var cache = loadCache();
    var now = Date.now();
    var entries = [];
    var tasks = [];

    for (var i = 0; i < scripts.length; i++) {
      (function (sc) {
        tasks.push(function (taskDone) {
          var key = sc.url.replace(/[?#].*$/, '');
          var cached = cache.byUrl[key];
          if (!force && cached && cached.d && now - cached.at < CACHE_TTL_MS) {
            cached.d.from = sc.from;
            entries.push(cached.d);
            taskDone();
            return;
          }
          // Lampa.Reguest (native on Android) — the text is only analysed, never executed
          BB.Http.getText(sc.url, { timeout: 12000, stage: 'installed_scan' }, function (text) {
            var d = analyzeScript(sc.url, text);
            d.from = sc.from;
            entries.push(d);
            cache.byUrl[key] = { at: Date.now(), d: d };
            taskDone();
          }, function (err) {
            entries.push({ url: BB.Utils.sanitizeUrl(sc.url), from: sc.from, name: hostOf(sc.url), family: 'unavailable', supported: false,
              reason: 'Скрипт не скачался для анализа: ' + ((err && err.message) || 'ошибка сети'), servers: [], builtins: [], components: [], credentials: { uidKeys: [] } });
            taskDone();
          });
        });
      })(scripts[i]);
    }

    BB.LampacClient.runQueue(tasks, 3, function () {
      state.covered = {};
      state.uaProxy = '';
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].proxyBase) state.uaProxy = entries[e].proxyBase;
        var d = entries[e];
        if (!d.supported) continue;
        if (d.family === 'lampac') registerLampacAdapter(d);
        else applyKnownFamily(d);
      }
      try { BB.Storage.set(CACHE_KEY, cache); } catch (eS) {}
      state.entries = entries;
      state.scannedAt = Date.now();
      state.running = false;
      state.ready = true;
      var ws = state.waiters;
      state.waiters = [];
      for (var w = 0; w < ws.length; w++) { try { ws[w](entries); } catch (eW) {} }
    });
  }

  // Calls back when a scan finished (or after maxWaitMs, whatever comes first)
  function whenReady(maxWaitMs, cb) {
    if (state.ready && !state.running) { cb(); return; }
    var called = false;
    function once() { if (!called) { called = true; cb(); } }
    state.waiters.push(once);
    if (!state.running) scan(false);
    setTimeout(once, Math.max(0, Number(maxWaitMs) || 0));
  }

  function isCoveredBuiltin(builtinId) {
    var instId = state.covered[builtinId];
    return !!(instId && BB.SourceManager.get(instId) && BB.SourceManager.isEnabled(instId));
  }

  function report() {
    return {
      scannedAt: state.scannedAt,
      manifestVideo: manifestVideoPlugins(),
      entries: state.entries.slice(),
      covered: state.covered
    };
  }

  // Hosts the ofresh worker proxies (it answers 403 "host is not allowed" for anything else)
  var UA_PROXY_HOSTS = /(?:^|\.)(?:uaserials\.my|uafix\.net|eneyida\.tv|klonua\.com|kinotron\.tv|anitube\.in\.ua|animeua\.club|uakino\.(?:best|ax)|ashdi\.vip)$/i;

  // Lampa on Android does requests natively (no CORS); elsewhere (Desktop/web) the UA sites need it
  function uaProxyUrl(url) {
    if (!state.uaProxy || BB.Storage.get('installed_use_proxy', true) === false) return '';
    try { if (root.Lampa && root.Lampa.Platform && root.Lampa.Platform.is('android')) return ''; } catch (e) {}
    if (!UA_PROXY_HOSTS.test(hostOf(url))) return '';
    return state.uaProxy + '/proxy?url=' + encodeURIComponent(url);
  }

  BB.InstalledSources = {
    uaProxyUrl: uaProxyUrl,
    collectScripts: collectScripts,
    analyzeScript: analyzeScript,
    credentialsFor: credentialsFor,
    scan: scan,
    whenReady: whenReady,
    isCoveredBuiltin: isCoveredBuiltin,
    isReady: function () { return state.ready; },
    report: report,
    _state: state
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/discovery/plugin_harvest.js ====================
/*
 * BLUE-BUTTON NEXT 2.8.0 — Harvest results of installed online plugins into the common list
 * Strict ES5.
 *
 * Approved by the owner on 2026-11-29 ("собрать их результаты в общий список"): the code of
 * installed video plugins is RUN (Lampa already runs it when the plugin is enabled), but in a
 * hidden window that is never shown and never takes the remote/keyboard.
 *
 * Facts this module relies on (checked in Lampa Desktop 1.8.0 / lampa.mx 3.4.8, 2026-11-29):
 *  - Online Mod (nb557, component 'online_mod') reads the balancer in its constructor from
 *    Storage.get('online_mod_balanser') / Storage.cache('online_mod_last_balanser')[movie.id]
 *    and searches in create(). 2.7.0 switched balancers with filter.onSelect('sort') — the first
 *    search was still running in the same window, so its rows leaked into the other balancer
 *    (AniLibria window showed CDNVideoHub rows). 2.7.1 builds each balancer window with that
 *    balancer already chosen (Storage reads patched only while the constructor runs).
 *  - Lampac clones (FilmUA 'lampackinohub', Cinema 'cinema_online') read the balancer later,
 *    asynchronously, from Storage.cache('online_last_balanser')[movie.id] and then write
 *    Storage.set('active_balanser', name). Both plugins share these keys, so their windows are
 *    started one by one through a global gate: preset key -> create -> wait for active_balanser.
 *  - Lampac rows: .online-prestige--full (title, __info, __quality); .online-prestige-watched is
 *    the "history" row, not a variant. Errors: .online-empty__title / __time (accsdb message).
 *  - UAFresh (UAKino ofresh, component 'uakino_online') has no Manifest entry: it adds a button
 *    to the card and pushes {url:'', title:'UAFresh', component:'uakino_online', movie, page:1}.
 *    Rows: .uakino-online__item (__title, __info), data in $(row).data('item').
 *  - 'blacklist_add' (content_hiding_context) is type 'video' with onContextLauch that toggles
 *    the card in the blacklist: it is NOT a source and must never be called.
 *  - ZORIO (IPTV catalog) and KinoBaza (catalog/trailers) have no onContextLauch: not sources.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var EXCLUDE_NAME_RE = /iptv|спорт|sport|torrent|торрент|трейлер|trailer|youtube|community|watch\s*together|радио|radio|blue[\s_-]*button|blacklist|content_hiding|hide|скры|прихов|lumio|nexusonline|sisi|xsena|adult|18\+|porn|xxx/i;
  var RESTORE_KEY_RE = /balanser|balancer|_choice|choice_|_filter$|last_bls|clarification_search/i;
  var MAX_EXTRA_BALANCERS = 8;      // other balancers of one plugin (Online Mod style)
  var MAX_EXTRA_LAMPAC = 4;         // Lampac windows start one by one, keep it short
  var MAX_WINDOWS_PER_PLUGIN = 24;  // all windows of one plugin in one search
  var MAX_SEASONS = 12;
  var MAX_VOICES = 6;
  var CONCURRENCY = 4;              // hidden windows of one plugin open at the same time
  var QUIET_MS = 1100;              // 2.8.0: 1800 -> 1100 (rows of a settled window are read sooner)
  var MIN_EMPTY_MS = 9000;          // "nothing found" only after this long without an error text
  var FOLDER_FOLLOW_MAX = 2;
  var LAMPAC_GATE_MS = 4000;        // 2.8.3: 8 -> 4 s, the whole search now has 12 s

  // Plugins that open from a card button instead of the Manifest (facts: see header)
  var BUTTON_PLUGINS = [
    { component: 'uakino_online', name: 'UAFresh (UAKino)', params: function (movie) {
      return { url: '', title: 'UAFresh', component: 'uakino_online', movie: movie, page: 1 };
    } }
  ];

  var state = {
    seq: 0,
    winSeq: 0,
    rows: {},          // hid -> { el, win }
    instances: [],     // live hidden windows (kept for playback until the next search)
    pluginIds: {},     // adapterId -> plugin descriptor
    searching: 0,
    guard: null,       // Storage.set wrapper { orig, wrapper, before }
    setHooks: [],
    restoreTimer: null,
    notyOrig: null,
    notyWrapper: null,
    gate: { busy: false, queue: [] },
    gen: 0,
    lampacOrig: null,  // raw 'online_last_balanser' before the first Lampac window
    lampacForce: null, // { movieId, bal } while one Lampac window starts
    summary: {},       // pluginId -> { name, items, windows, notes: [] }
    skipped: [],
    log: []
  };

  function L() { return root.Lampa || {}; }
  function jq() { return root.jQuery || root.$; }
  function now() { return Date.now(); }

  function log(msg) {
    state.log.push(new Date().toISOString().substr(11, 8) + ' ' + msg);
    if (state.log.length > 160) state.log.shift();
  }

  function safeId(s) {
    var id = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').substr(0, 40);
    if (id.length >= 3) return id;
    var h = 0, str = String(s || '');
    for (var i = 0; i < str.length; i++) { h = ((h << 5) - h + str.charCodeAt(i)) | 0; }
    return (id ? id + '_' : 'p') + (h >>> 0).toString(36);
  }

  function getCtor(name) {
    var Lm = L();
    try { return Lm.Component && Lm.Component.get ? Lm.Component.get(name) : null; } catch (e) { return null; }
  }

  // Lampac family: balancer is read asynchronously from shared Storage keys (see header)
  function isLampacCtor(Ctor) {
    if (typeof Ctor !== 'function') return false;
    var src = '';
    try { src = Function.prototype.toString.call(Ctor); } catch (e) { return false; }
    return src.indexOf('requestParams') !== -1 && src.indexOf('getChoice') !== -1 && src.indexOf('active_balanser') !== -1;
  }

  // ------------------------------------------------------------------ plugin list
  function listVideoPlugins() {
    var out = [];
    var skipped = [];
    var mp = L().Manifest && L().Manifest.plugins;
    var arr = mp ? (Array.isArray(mp) ? mp : (typeof mp === 'object' ? objValues(mp) : [mp])) : [];
    var seen = {};
    var seenComp = {};
    for (var i = 0; i < arr.length; i++) {
      var p = arr[i];
      if (!p || p.type !== 'video') continue;
      var name = String(p.name || p.component || 'plugin').replace(/<[^>]*>/g, '');
      var clean = name.replace(/\s+-\s+[\d.]+$/, '').trim() || name;
      if (p.component && p.component === BB.COMPONENT_ID) continue;
      var both = name + ' ' + String(p.component || '');
      if (EXCLUDE_NAME_RE.test(both)) {
        var why = /lumio|nexusonline/i.test(both) ? 'выключен владельцем (не трогаем)'
          : /blacklist|content_hiding|hide|скры|прихов/i.test(both) ? 'не источник: скрывает карточки, вызов изменил бы чёрный список'
          : /sisi|xsena|adult|18\+|porn|xxx/i.test(both) ? 'взрослый контент — не ищем'
          : 'не источник фильмов (IPTV/спорт/трейлеры/сообщество)';
        skipped.push(clean + ': ' + why);
        continue;
      }
      if (typeof p.onContextLauch !== 'function') {
        skipped.push(clean + ': нет поиска по карточке (каталог/IPTV)');
        continue;
      }
      // a source must have a registered component; otherwise onContextLauch may do anything
      if (!p.component || typeof getCtor(p.component) !== 'function') {
        skipped.push(clean + ': компонент ' + (p.component || '?') + ' не зарегистрирован');
        continue;
      }
      var dedupKey = String(p.component || '') + '|' + clean;
      if (seen[dedupKey]) continue;
      seen[dedupKey] = true;
      seenComp[p.component] = true;
      var id = 'harv_' + safeId(p.component || name);
      if (seen[id]) id += '_' + i;
      seen[id] = true;
      out.push({ id: id, name: clean, entry: p, kind: 'manifest' });
    }
    for (var b = 0; b < BUTTON_PLUGINS.length; b++) {
      var bp = BUTTON_PLUGINS[b];
      if (seenComp[bp.component] || typeof getCtor(bp.component) !== 'function') continue;
      out.push({ id: 'harv_' + safeId(bp.component), name: bp.name, entry: { component: bp.component }, kind: 'button', buildParams: bp.params });
    }
    state.skipped = skipped;
    return out;
  }

  function objValues(o) { var r = []; for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) r.push(o[k]); return r; }

  // 2.8.1: also off when "Ваши плагины Lampa" is switched off in the settings
  function isEnabled() { return BB.Storage.get('harvest_on', true) !== false && !(BB.SourceManager && BB.SourceManager.useInstalled && !BB.SourceManager.useInstalled()); }

  // ------------------------------------------------------------------ guarded calls
  function withPatches(patches, fn) {
    var saved = [];
    var i;
    for (i = 0; i < patches.length; i++) {
      var p = patches[i];
      if (!p.obj) continue;
      saved.push({ obj: p.obj, key: p.key, val: p.obj[p.key] });
      try { p.obj[p.key] = p.fn; } catch (e) {}
    }
    try { return fn(); }
    finally {
      for (i = saved.length - 1; i >= 0; i--) {
        try { saved[i].obj[saved[i].key] = saved[i].val; } catch (e2) {}
      }
    }
  }

  function noop() {}

  function controllerPatches(fakeActive) {
    var Lm = L();
    var list = [];
    if (Lm.Controller) {
      list.push({ obj: Lm.Controller, key: 'add', fn: noop });
      list.push({ obj: Lm.Controller, key: 'toggle', fn: noop });
      list.push({ obj: Lm.Controller, key: 'enable', fn: noop });
      list.push({ obj: Lm.Controller, key: 'collectionSet', fn: noop });
      list.push({ obj: Lm.Controller, key: 'collectionFocus', fn: noop });
    }
    if (Lm.Background) list.push({ obj: Lm.Background, key: 'immediately', fn: noop }, { obj: Lm.Background, key: 'change', fn: noop });
    if (Lm.Activity) {
      list.push({ obj: Lm.Activity, key: 'replace', fn: noop });
      list.push({ obj: Lm.Activity, key: 'push', fn: noop });
      if (fakeActive) list.push({ obj: Lm.Activity, key: 'active', fn: function () { return fakeActive; } });
    }
    if (Lm.Select) list.push({ obj: Lm.Select, key: 'show', fn: noop });
    if (Lm.Modal) list.push({ obj: Lm.Modal, key: 'open', fn: noop });
    return list;
  }

  // Storage reads of the balancer while a constructor runs (Online Mod style)
  function balancerPatches(bal) {
    var S = L().Storage;
    if (!S || !bal) return [];
    var oGet = S.get, oField = S.field, oCache = S.cache;
    var isBalKey = function (n) { n = String(n || ''); return /(^|_)balanser$/.test(n) && !/active|last/.test(n) && !/^bb\d*_/.test(n); };
    var list = [];
    if (typeof oGet === 'function') list.push({ obj: S, key: 'get', fn: function (n) { if (isBalKey(n)) return bal; return oGet.apply(S, arguments); } });
    if (typeof oField === 'function') list.push({ obj: S, key: 'field', fn: function (n) { if (/save_last_balanser/.test(String(n))) return false; if (isBalKey(n)) return bal; return oField.apply(S, arguments); } });
    if (typeof oCache === 'function') list.push({ obj: S, key: 'cache', fn: function (n) { if (/last_balanser/.test(String(n))) return {}; return oCache.apply(S, arguments); } });
    return list;
  }

  // ------------------------------------------------------------------ storage guard
  // Keys the hidden windows change are put back when a search ends, again 1.5 s after any late
  // write while BLUE-BUTTON is on screen, and finally when the windows are destroyed.
  function ensureGuard() {
    if (state.guard) return;
    var S = L().Storage;
    if (!S || typeof S.set !== 'function') return;
    var g = { orig: S.set, before: {}, wrapper: null };
    g.wrapper = function (name, value) {
      var key = String(name);
      var tracked = RESTORE_KEY_RE.test(key) && !/^bb\d*_/.test(key);
      try {
        if (tracked && !Object.prototype.hasOwnProperty.call(g.before, key) && (state.searching > 0 || state.instances.length)) {
          g.before[key] = root.localStorage ? root.localStorage.getItem(key) : null;
        }
      } catch (e) {}
      var r = g.orig.apply(this, arguments);
      for (var h = 0; h < state.setHooks.length; h++) { try { state.setHooks[h](key, value); } catch (eH) {} }
      if (tracked && state.searching === 0 && state.instances.length && bbOnScreen()) scheduleRestore();
      return r;
    };
    S.set = g.wrapper;
    // reads of the Lampac balancer key while a Lampac window starts (see forcedLastBalanser)
    g.origCache = S.cache;
    g.origGet = S.get;
    if (typeof g.origCache === 'function') {
      g.cacheWrapper = function (name) {
        var r = g.origCache.apply(this, arguments);
        return (state.lampacForce && String(name) === 'online_last_balanser') ? forcedLastBalanser(r) : r;
      };
      S.cache = g.cacheWrapper;
    }
    if (typeof g.origGet === 'function') {
      g.getWrapper = function (name) {
        var r = g.origGet.apply(this, arguments);
        return (state.lampacForce && String(name) === 'online_last_balanser') ? forcedLastBalanser(r) : r;
      };
      S.get = g.getWrapper;
    }
    state.guard = g;
  }

  function bbOnScreen() {
    try { var a = L().Activity.active(); return !!(a && a.component === BB.COMPONENT_ID); } catch (e) { return false; }
  }

  function scheduleRestore() {
    clearTimeout(state.restoreTimer);
    state.restoreTimer = setTimeout(restoreStorage, 1500);
  }

  function restoreStorage() {
    var g = state.guard;
    if (!g) return;
    var S = L().Storage;
    for (var k in g.before) {
      if (!Object.prototype.hasOwnProperty.call(g.before, k)) continue;
      try {
        var cur = root.localStorage ? root.localStorage.getItem(k) : null;
        if (cur === g.before[k]) continue;
        if (g.before[k] === null) { if (root.localStorage) root.localStorage.removeItem(k); }
        else {
          var v = g.before[k];
          try { v = JSON.parse(v); } catch (eP) {}
          g.orig.call(S, k, v, true);
        }
      } catch (e2) {}
    }
  }

  function dropGuard() {
    clearTimeout(state.restoreTimer);
    restoreStorage();
    var g = state.guard;
    state.guard = null;
    state.lampacOrig = null;
    state.lampacForce = null;
    var S = L().Storage;
    if (g && S && S.set === g.wrapper) S.set = g.orig;
    if (g && S && g.cacheWrapper && S.cache === g.cacheWrapper) S.cache = g.origCache;
    if (g && S && g.getWrapper && S.get === g.getWrapper) S.get = g.origGet;
  }

  // Noty toasts from hidden windows are collected, not shown
  function beginNotyGuard() {
    var N = L().Noty;
    if (!N || state.notyOrig) return;
    state.notyOrig = N.show;
    state.notyWrapper = function (msg) {
      if (state.searching > 0) { log('Noty: ' + String(msg).replace(/<[^>]*>/g, '').substr(0, 140)); return; }
      return state.notyOrig.apply(this, arguments);
    };
    N.show = state.notyWrapper;
    // Lampac calls setTimeout(Lampa.Select.close, 10) after a filter choice; with no Select open
    // Lampa throws "Cannot read properties of undefined (reading 'onBack')" (seen live). While
    // hidden windows search, close() runs only when a Select is really open.
    var Sel = L().Select;
    if (Sel && typeof Sel.close === 'function' && !state.selCloseOrig) {
      state.selCloseOrig = Sel.close;
      state.selCloseWrapper = function () {
        var open = root.document && root.document.body && /selectbox--open/.test(root.document.body.className || '');
        if (!open && state.searching > 0) return;
        return state.selCloseOrig.apply(this, arguments);
      };
      Sel.close = state.selCloseWrapper;
    }
  }
  function endNotyGuard() {
    var N = L().Noty;
    if (N && state.notyOrig && state.searching === 0) {
      if (N.show === state.notyWrapper) N.show = state.notyOrig;
      state.notyOrig = null;
      state.notyWrapper = null;
    }
    var Sel = L().Select;
    if (state.searching === 0 && state.selCloseOrig) {
      // late setTimeout(Select.close) calls of the last windows still land in the wrapper
      var orig = state.selCloseOrig, wrap = state.selCloseWrapper;
      state.selCloseOrig = null;
      state.selCloseWrapper = null;
      setTimeout(function () { if (Sel && Sel.close === wrap) Sel.close = orig; }, 200);
    }
  }

  // ------------------------------------------------------------------ activity params
  function launchParams(plugin, movie) {
    if (plugin.kind === 'button') return [plugin.buildParams(movie)];
    var Lm = L();
    var pushes = [];
    var selects = [];
    var capture = function (params) { if (params && params.component) pushes.push(params); };
    var patches = controllerPatches(null);
    patches.push({ obj: Lm.Activity, key: 'push', fn: capture });
    patches.push({ obj: Lm.Activity, key: 'replace', fn: capture });
    if (Lm.Select) patches.push({ obj: Lm.Select, key: 'show', fn: function (p) { selects.push(p); } });
    try {
      withPatches(patches, function () { plugin.entry.onContextLauch(movie); });
    } catch (e) {
      log(plugin.name + ': onContextLauch error ' + (e && e.message));
    }
    if (!pushes.length && selects.length && selects[0] && Array.isArray(selects[0].items) && typeof selects[0].onSelect === 'function') {
      var items = selects[0].items;
      for (var i = 0; i < items.length && pushes.length < 4; i++) {
        if (!items[i] || items[i].separator) continue;
        try { withPatches(patches, function () { selects[0].onSelect(items[i]); }); } catch (e3) {}
      }
    }
    return pushes;
  }

  // ------------------------------------------------------------------ hidden window
  function makeFakeActivity(win) {
    var $ = jq();
    var slide = $ ? $('<div class="activity"><div class="activity__body"></div></div>') : null;
    return {
      loader: function (status) { win.loading = !!status; win.lastChange = now(); },
      toggle: noop,
      render: function (js) { return js && slide ? slide[0] : slide; },
      refresh: noop,
      canRefresh: function () { return false; },
      needRefresh: noop,
      is_started: false,
      is_stopped: false,
      component: null
    };
  }

  function createWindow(params, opts) {
    var Lm = L();
    var o = opts || {};
    var Ctor = getCtor(params.component);
    if (typeof Ctor !== 'function') return null;
    var win = { id: ++state.winSeq, params: params, loading: true, lastChange: now(), startedAt: now(), comp: null, filter: null, sort: [], filterItems: null, dead: false, balancerKey: o.balancer || '', balancerTitle: o.balancerTitle || '' };
    var activity = makeFakeActivity(win);
    win.activity = activity;
    var fakeActive = { activity: activity, component: params.component, card: params.movie };

    var FilterOrig = Lm.Filter;
    var patches = controllerPatches(fakeActive).concat(balancerPatches(o.preBalancer));
    if (typeof FilterOrig === 'function') {
      patches.push({ obj: Lm, key: 'Filter', fn: function (obj) {
        var f = new FilterOrig(obj);
        if (!win.filter) {
          win.filter = f;
          var origSet = f.set;
          f.set = function (type, items) {
            if (type === 'sort' && Array.isArray(items)) win.sort = items.slice();
            if (type === 'filter' && Array.isArray(items)) win.filterItems = items.slice();
            win.lastChange = now();
            return origSet.apply(this, arguments);
          };
        }
        return f;
      } });
    }

    try {
      withPatches(patches, function () {
        var comp = new Ctor(params);
        comp.activity = activity;
        activity.component = comp;
        win.comp = comp;
        comp.create();
        try { win.root = jq()(comp.render(true)); } catch (eR) { win.root = null; }
        if (typeof comp.initialize === 'function') comp.initialize();
      });
    } catch (e) {
      log(params.component + ': create error ' + (e && e.message));
      return null;
    }
    state.instances.push(win);
    return win;
  }

  function destroyWindow(win) {
    if (!win || win.dead) return;
    win.dead = true;
    try {
      withPatches(controllerPatches(null), function () { if (win.comp && typeof win.comp.destroy === 'function') win.comp.destroy(); });
    } catch (e) {}
  }

  function destroyAll() {
    for (var i = 0; i < state.instances.length; i++) destroyWindow(state.instances[i]);
    state.instances = [];
    state.rows = {};
    state.gen++;       // queued Lampac starts of the old search give up (their tasks still end)
    state.setHooks = [];
    if (state.searching === 0) dropGuard();
    else restoreStorage();
  }

  // ------------------------------------------------------------------ Lampac gate
  function gateRun(fn) {
    state.gate.queue.push(fn);
    gateNext();
  }
  function gateNext() {
    var g = state.gate;
    if (g.busy || !g.queue.length) return;
    g.busy = true;
    var fn = g.queue.shift();
    var released = false;
    try {
      fn(function () { if (released) return; released = true; g.busy = false; setTimeout(gateNext, 0); });
    } catch (e) { if (!released) { released = true; g.busy = false; setTimeout(gateNext, 0); } }
  }

  // While one Lampac window starts, reads of 'online_last_balanser' see the balancer chosen for
  // it (or the user's own value for the default window). Nothing is written to Storage: running
  // Lampac windows rewrite this key from saveChoice() -> updateBalanser(), so a written preset
  // was overwritten before the next window read it (seen live 2026-11-29).
  function snapshotLampac() {
    if (state.lampacOrig !== null) return;
    try { state.lampacOrig = root.localStorage ? (root.localStorage.getItem('online_last_balanser') || '') : ''; } catch (e) { state.lampacOrig = ''; }
  }

  function forcedLastBalanser(result) {
    var f = state.lampacForce;
    if (!f || f.movieId === undefined || f.movieId === null) return result;
    var copy = {};
    var k;
    if (result && typeof result === 'object') for (k in result) if (Object.prototype.hasOwnProperty.call(result, k)) copy[k] = result[k];
    if (f.bal) copy[f.movieId] = f.bal;
    else {
      var orig = {};
      try { orig = JSON.parse(state.lampacOrig || '{}') || {}; } catch (e) { orig = {}; }
      if (Object.prototype.hasOwnProperty.call(orig, f.movieId)) copy[f.movieId] = orig[f.movieId];
      else delete copy[f.movieId];
    }
    return copy;
  }

  // Opens a window with the balancer chosen. cb(win|null) right after it is created.
  function openWindow(params, lampac, bal, cb) {
    var gen = state.gen;
    if (!lampac) {
      cb(createWindow(params, { preBalancer: bal ? bal.source : '', balancer: bal ? bal.source : '', balancerTitle: bal ? (bal.title || bal.source) : '' }));
      return;
    }
    gateRun(function (release) {
      if (gen !== state.gen) { release(); cb(null); return; }
      state.lampacForce = { movieId: params.movie && params.movie.id, bal: bal ? bal.source : '' };
      var free = function () { state.lampacForce = null; release(); };
      var w = createWindow(params, { balancer: bal ? bal.source : '' });
      if (!w) { free(); cb(null); return; }
      // The next preset may only be written after THIS window has read its balancer: Lampac
      // marks it in its own sort list (selected: e == balanser) right after startSource.
      var t0 = now();
      var poll = setInterval(function () {
        var sel = sortSelected(w);
        if (sel || w.dead || emptyReason(w) || now() - t0 > LAMPAC_GATE_MS || gen !== state.gen) {
          clearInterval(poll);
          if (sel) w.balancerKey = sel.source;
          free();
        }
      }, 200);
      cb(w);
    });
  }

  // ------------------------------------------------------------------ reading rows
  function textOf($el, sel) {
    var f = $el.find(sel).first();
    if (!f.length) return '';
    var c = f.clone();
    c.find('.time-line-details, .time-line, svg, style').remove();
    return String(c.text() || '').replace(/\s+/g, ' ').trim();
  }

  var QUALITY_RE = /\b(2160|1440|1080|720|576|480|360)\s*[pр]?\b|\b4k\b|\buhd\b/i;
  var QUALITY_RE_G = /\b(2160|1440|1080|720|576|480|360)\s*[pр]?\b|\b4k\b|\buhd\b/gi;
  // no \b here: in JS \b does not see Cyrillic letters as word characters
  var VIEWED_RE = /\s*\/?\s*(?:просмотрено|переглянуто|viewed|watched)(?![а-яёa-z]).*$/i;
  var ERROR_ROW_RE = /заблокирован|правообладател|недоступн|не\s*найден|ничего\s*не\s*найдено|нічого\s*не\s*знайдено|ошибка|помилка|blocked|unavailable|not\s*found/i;
  var AUTH_RE = /аккаунт|акаунт|увійдіть|войдите|авториз|вход|увійти|login|sign\s*in|реєстрац|регистрац|підписк|подписк/i;
  var SKIP_ROW_SEL = '.explorer__files-head, .explorer__left, .explorer-card, .filter, .torrent-filter, .head, .menu, .empty, .online-empty, .online-prestige-watched, .simple-button, [class*="__filter"], [class*="__tabs"], [class*="__login"], [class*="__actions"], [class*="__empty"]';

  function rowRoot(win) {
    var $ = jq();
    if (!$ || !win.comp) return null;
    var $r;
    try { $r = $(win.comp.render(true)); } catch (e) { $r = win.root; }
    if (!$r) return null;
    var body = $r.find('.explorer__files-body');
    return body.length ? body : $r;
  }

  function maxQuality(text) {
    var best = 0, m;
    QUALITY_RE_G.lastIndex = 0;
    while ((m = QUALITY_RE_G.exec(String(text || ''))) !== null) {
      var n = /4k|uhd/i.test(m[0]) ? 2160 : Number(m[1]);
      if (n > best) best = n;
    }
    return best ? best + 'p' : '';
  }

  function readRows(win) {
    var $r = rowRoot(win);
    if (!$r) return [];
    var $ = jq();
    var out = [];
    $r.find('.selector').each(function () {
      var el = this;
      var $el = $(el);
      if ($el.closest(SKIP_ROW_SEL).length) return;
      var json = null;
      var dj = $el.attr('data-json');
      if (dj) { try { json = JSON.parse(dj); } catch (e) { json = null; } }
      var item = null;
      try { item = $el.data('item'); } catch (eD) { item = null; }
      if (item && typeof item === 'object' && !json) json = { s: item.season, e: item.episode, title: item.title };
      var title = textOf($el, '[class*="__title"]') || (json && json.title) || String($el.text() || '').replace(/\s+/g, ' ').trim();
      if (!title) return;
      var qText = textOf($el, '[class*="quality"]').replace(VIEWED_RE, '');
      var info = textOf($el, '[class*="__info"]');
      var isFolder = !!(json && (json.method === 'link' || json.similar)) ||
        $el.find('svg[viewBox="0 0 128 112"]').length > 0 || /folder/i.test(el.className || '');
      var prestige = /online-prestige/.test(el.className || '');
      // Lampac series rows: <div class="online-prestige__episode-number">01</div> (seen live)
      var epNum = parseInt(textOf($el, '[class*="episode-number"]'), 10) || 0;
      out.push({ el: el, json: json, title: title, qText: qText, info: info, epNum: epNum, folder: isFolder, prestige: prestige, error: !isFolder && ERROR_ROW_RE.test(title) });
    });
    return out;
  }

  // Explicit "nothing / error / login" text in the window, '' while it is still loading
  function emptyReason(win) {
    var $r = rowRoot(win);
    if (!$r) return '';
    var parts = [];
    $r.find('.online-empty__title, .online-empty__time, .empty__title, .empty__descr, [class*="__empty"]').each(function () {
      var t = String(jq()(this).text() || '').replace(/\s+/g, ' ').trim();
      if (t && parts.indexOf(t) === -1) parts.push(t);
    });
    // Lampac's own countdown ("Источник будет переключен автоматически через 4 секунд.") never
    // runs in a hidden window (it checks Activity.active()), so it is not shown as a reason
    var text = parts.join(' — ').replace(/\s*—?\s*Источник будет переключен[^.]*\.?/i, '').replace(/\s*—?\s*Джерело буде[^.]*\.?/i, '').trim();
    if (!text && $r.find('.broadcast__scan').length) return '';
    return text.substr(0, 200);
  }

  function selectedOf(group) {
    if (!group || !Array.isArray(group.items)) return null;
    for (var i = 0; i < group.items.length; i++) if (group.items[i] && group.items[i].selected) return group.items[i];
    return null;
  }

  function filterGroup(win, stype) {
    var f = win.filterItems || [];
    for (var i = 0; i < f.length; i++) if (f[i] && f[i].stype === stype && Array.isArray(f[i].items)) return f[i];
    return null;
  }

  function sortSelected(win) {
    var sort = win.sort || [];
    for (var s = 0; s < sort.length; s++) if (sort[s] && sort[s].selected && sort[s].source) return sort[s];
    return null;
  }

  function cleanBalancerTitle(t) {
    return String(t || '').replace(/\s*~.*$/, '').replace(/\s+-\s+\d{3,4}p$/i, '').replace(/\s+-\s+4k$/i, '').trim();
  }

  // The balancer the window really shows (its own sort list) wins over the one we asked for
  function filterTitle(win, stype) {
    var sel = selectedOf(filterGroup(win, stype));
    return sel ? String(sel.title || '').replace(/\s+/g, ' ').trim() : '';
  }

  function balancerTitleOf(win) {
    var sel = sortSelected(win);
    if (sel) return cleanBalancerTitle(sel.title || sel.source);
    return cleanBalancerTitle(win.balancerTitle);
  }

  function cleanVoice(s) {
    return String(s || '').replace(VIEWED_RE, '').replace(/\bid:\s*\d+/gi, '').replace(QUALITY_RE_G, '').replace(/\s*~\s*/g, ' ')
      .replace(/\b(?:hdr|sdr|hevc|h\.?265|h\.?264|avc|web-?dl|bdrip|ts|camrip|\d+(?:[.,]\d+)?\s*(?:gb|гб|mb|мб))(?![a-zа-яё0-9])/gi, '')
      .replace(/^[\s\/|•·●,-]+|[\s\/|•·●,-]+$/g, '').replace(/\s{2,}/g, ' ').trim();
  }

  // Per-component facts (see header): UAFresh rows carry the film title, the voice is on its
  // own "Озвучка: <name>" button.
  var ROW_HINTS = {
    uakino_online: { titleIsVoice: false, voiceFromWindow: true, voiceButtonSel: '.uakino-online__filter', voiceButtonRe: /^\s*Озвучка:?\s*/i }
  };

  function windowVoice(win, hint) {
    var $r = rowRoot(win);
    if (!$r || !hint.voiceButtonSel) return '';
    var v = '';
    $r.find(hint.voiceButtonSel).each(function () {
      var t = String(jq()(this).text() || '').replace(/\s+/g, ' ').trim();
      if (!v && hint.voiceButtonRe.test(t)) v = t.replace(hint.voiceButtonRe, '').trim();
    });
    return v;
  }

  function isFilmTitle(t, query) {
    var n = BB.Utils.normalizeTitle(String(t || '').replace(/\(?\b(19|20)\d{2}\b\)?/g, ''));
    if (!n) return true;
    var list = [query.title, query.originalTitle].concat(query.titleVariants || []);
    for (var i = 0; i < list.length; i++) if (list[i] && BB.Utils.normalizeTitle(list[i]) === n) return true;
    return false;
  }

  function parseRow(row, win, plugin, query) {
    var json = row.json || {};
    var quality = maxQuality([row.qText, row.prestige ? '' : row.info, json.maxquality || ''].join(' ')) || maxQuality(row.title);
    if (!quality && json.quality && typeof json.quality === 'object') {
      var best = 0;
      for (var qk in json.quality) if (Object.prototype.hasOwnProperty.call(json.quality, qk)) { var n = parseInt(qk, 10); if (n > best) best = n; }
      if (best) quality = best + 'p';
    }

    var isSerial = !!query.isSerial;
    var hint = ROW_HINTS[win.params && win.params.component] || {};
    var voice = json.translate || json.voice_name || '';
    if (!voice && hint.voiceFromWindow) voice = windowVoice(win, hint);
    // Series: the voice chosen in the plugin's own filter applies to every episode row
    if (!voice && isSerial) voice = win.voice || filterTitle(win, 'voice');
    // Movie rows of Online Mod / Lampac: the row title IS the translation ("Многоголосый",
    // "Дубляж [Rus, 4K, SDR]" seen live), unless it is just the film title or a bare quality
    if (!voice && !isSerial && hint.titleIsVoice !== false && row.title && !isFilmTitle(row.title, query) && !/^\s*(?:\d{3,4}\s*p|4k|uhd)\s*$/i.test(row.title)) {
      voice = String(row.title).replace(VIEWED_RE, '').replace(/\bid:\s*\d+/gi, '').trim();
    }
    if (!voice) {
      var parts = String(row.qText + (row.prestige ? '' : ' / ' + row.info)).split(/\s*[\/|•·●]\s*/);
      var vs = [];
      for (var i = 0; i < parts.length; i++) {
        var pt = cleanVoice(parts[i]);
        if (pt && pt.length > 1 && !/^\d+$/.test(pt) && !/^(?:серия|серія|сезон|episode|season|s\d+|e\d+)(?![a-zа-яё])/i.test(pt) && !/\b(19|20)\d{2}\b/.test(pt) && vs.indexOf(pt) === -1) vs.push(pt);
      }
      voice = vs.join(', ');
    }
    if (!voice && win.voice) voice = win.voice;

    var season = null, episode = null;
    if (isSerial) {
      season = Number(json.s || json.season || 0) || null;
      episode = Number(json.e || json.episode || 0) || row.epNum || null;
      var t = row.title + ' ' + row.info + ' ' + row.qText;
      if (!episode) { var em = /(?:серия|серія|episode|эпизод|епізод|ep\.?)\s*(\d{1,4})|(\d{1,4})\s*(?:серия|серія|эпизод|епізод)|\bs\d{1,3}\s*[\/:]?\s*e\s*(\d{1,4})/i.exec(t); if (em) episode = Number(em[1] || em[2] || em[3]); }
      if (!season) { var sm = /(?:сезон|season)\s*(\d{1,3})|(\d{1,3})\s*сезон|\bs(\d{1,3})\s*[\/:]?\s*e\s*\d/i.exec(t); if (sm) season = Number(sm[1] || sm[2] || sm[3]); }
      if (!season) { var fs = /(\d{1,3})/.exec(filterTitle(win, 'season')); season = win.season || (fs ? Number(fs[1]) : 0) || Number(query.season || 0) || 1; }
    }

    var bal = balancerTitleOf(win);
    var hid = 'h' + (++state.seq);
    state.rows[hid] = { el: row.el, win: win };
    var item = {
      sourceId: plugin.id,
      sourceName: plugin.name + (bal ? ' [' + bal + ']' : ''),
      sourceGroup: 'installed',
      title: isSerial ? row.title : (query.title || row.title),
      mediaType: isSerial ? 'tv' : 'movie',
      season: season,
      episode: episode,
      voice: voice || 'Default',
      quality: quality || 'Unknown',
      format: 'hls',
      resolveUrl: 'https://plugin-harvest.invalid/' + hid,
      resolveType: 'plugin_harvest',
      resolveParams: { hid: hid },
      harvested: true
    };
    if (json.method === 'play' && json.url && /^https?:\/\//i.test(json.url) && !json.stream && !json.headers) {
      item.url = json.url;
      item.trustedStream = true;
      if (json.quality && typeof json.quality === 'object') item.qualities = json.quality;
    }
    return item;
  }

  // Folder rows look like "Начало 2010 / Inception" or "Начало 2018 / Origin / Сезонов: 1" (Online Mod, seen live)
  var SERIES_MARK_RE = /сезон|сезонів|эпизод|епізод|season|episodes/i;
  function folderScore(row, query) {
    var full = [row.title, row.qText, row.info].join(' / ');
    if (query.isSerial) {
      var want = Number(query.season || 1);
      var sm = /^(?:сезон|season)\s*(\d{1,3})$|^(\d{1,3})\s*сезон/i.exec(row.title);
      if (sm) return Number(sm[1] || sm[2]) === want ? 100 : 0;
    } else if (SERIES_MARK_RE.test(full)) {
      return 0;
    }
    var bonus = 0;
    var years = full.match(/\b(19\d{2}|20\d{2})\b/g);
    if (query.year && years && years.length) {
      var ok = false;
      for (var y = 0; y < years.length; y++) if (Math.abs(Number(years[y]) - Number(query.year)) <= 1) ok = true;
      if (!ok) return 0;
      bonus = 30;
    }
    var names = full.split(/\s*\/\s*/);
    var best = 0;
    for (var i = 0; i < names.length; i++) {
      var n = names[i].replace(/\(?\b(19|20)\d{2}\b\)?/g, '').trim();
      if (!n) continue;
      best = Math.max(best, BB.Utils.scoreTitleMatch(n, query.title), BB.Utils.scoreTitleMatch(n, query.originalTitle || ''));
    }
    return best >= 60 ? best + bonus : 0;
  }

  var EPISODE_ROW_RE = /^\s*s\d{1,3}\s*[\/:e]|(?:серия|серія|episode|эпизод|епізод)\s*\d/i;

  function press(el) {
    try {
      var ev = root.document.createEvent('Event');
      ev.initEvent('hover:enter', false, true);
      el.dispatchEvent(ev);
      return true;
    } catch (e) { return false; }
  }

  // Wait until the window settles: rows stable for QUIET_MS (or an explicit empty/error text),
  // folders followed. onSort(win) is called once when the balancer list is known.
  function watchWindow(win, plugin, query, ctx, deadline, hooks, onDone) {
    var follows = 0;
    var lastCount = -1;
    var stableSince = now();
    var finished = false;
    var sortSeen = false;
    var timer = null;

    function finish(reason) {
      if (finished) return;
      finished = true;
      clearInterval(timer);
      var rows = win.dead ? [] : readRows(win);
      var items = [];
      var errors = [];
      for (var i = 0; i < rows.length; i++) {
        if (rows[i].folder) continue;
        if (rows[i].error) { errors.push(rows[i].title); continue; }
        if (!query.isSerial && EPISODE_ROW_RE.test(rows[i].title)) continue; // a series opened for a film = wrong match
        items.push(parseRow(rows[i], win, plugin, query));
      }
      var why = items.length ? '' : (errors.length ? errors[0] : (win.dead ? '' : emptyReason(win)));
      if (!items.length && !why && reason === 'лимит времени') why = 'не ответил до конца лимита времени';
      if (!items.length && !why && reason === 'пусто') why = rows.length ? 'показал только похожие названия, этого фильма среди них нет' : 'нет строк';
      var label = plugin.name + (balancerTitleOf(win) ? ' [' + balancerTitleOf(win) + ']' : '') + (win.season && query.isSerial ? ' s' + win.season : '') + (win.voice ? ' {' + win.voice + '}' : '');
      log(label + ': ' + items.length + ' вариантов (' + reason + (why ? ': ' + why : '') + ')');
      onDone(items, why, label);
    }

    function tick() {
      if (win.dead) { finish('окно закрыто'); return; }
      if (ctx.cancelToken && ctx.cancelToken.cancelled) { finish('отменено'); return; }
      if (!sortSeen && win.sort && win.sort.length && hooks.onSort) { sortSeen = true; try { hooks.onSort(win); } catch (eS) {} }
      if (now() > deadline) { finish('лимит времени'); return; }
      var rows = readRows(win);
      if (rows.length !== lastCount) { lastCount = rows.length; stableSince = now(); return; }
      var quiet = now() - Math.max(stableSince, win.lastChange) >= QUIET_MS;
      if (!quiet || win.loading) return;
      var playable = 0, folders = [];
      for (var i = 0; i < rows.length; i++) { if (rows[i].folder) folders.push(rows[i]); else if (!rows[i].error) playable++; }
      if (!playable && folders.length && follows < FOLDER_FOLLOW_MAX) {
        var best = null, bestSc = -1;
        for (var f = 0; f < folders.length; f++) { var sc = folderScore(folders[f], query); if (sc > bestSc) { bestSc = sc; best = folders[f]; } }
        if (best && bestSc >= 60) {
          follows++;
          if (query.isSerial) { var smm = /(\d{1,3})/.exec(best.title); if (smm && /сезон|season/i.test(best.title)) win.season = Number(smm[1]); }
          win.lastChange = now();
          lastCount = -1;
          withPatches(controllerPatches(null), function () { press(best.el); });
          return;
        }
      }
      if (playable) { finish('готово'); return; }
      var why = emptyReason(win);
      if (why || rows.length) { finish('пусто'); return; }
      if (now() - win.startedAt >= MIN_EMPTY_MS) finish('пусто');
    }

    timer = setInterval(tick, 250);
  }

  // Small task pool: tasks can be added while it runs
  function makePool(limit, onIdle) {
    var p = { active: 0, queue: [], closed: false };
    function next() {
      while (p.active < limit && p.queue.length) {
        var fn = p.queue.shift();
        p.active++;
        (function (task) {
          var called = false;
          var done = function () { if (called) return; called = true; p.active--; next(); };
          try { task(done); } catch (e) { done(); }
        })(fn);
      }
      if (!p.active && !p.queue.length && !p.closed) { p.closed = true; onIdle(); }
    }
    p.add = function (fn) { if (p.closed) return false; p.queue.push(fn); return true; };
    p.run = function () { setTimeout(next, 0); };
    p.kick = next;
    return p;
  }

  // ------------------------------------------------------------------ search
  function searchPlugin(plugin, query, ctx, done) {
    var movie = query.rawCard;
    if (!movie || !movie.id) { done({ items: [], error: { code: BB.STATUS.EMPTY, message: 'Нет карточки фильма' } }); return; }
    var deadline = now() + Math.max(4000, Number(ctx.timeoutMs || 30000) - 1500);
    state.searching++;
    snapshotLampac();
    ensureGuard();
    beginNotyGuard();
    var all = [];
    var reasons = [];
    var windows = 0;
    var perBalancer = {};
    var ended = false;
    var sum = state.summary[plugin.id] = { name: plugin.name, items: 0, windows: 0, notes: [] };

    function end() {
      if (ended) return;
      ended = true;
      state.searching = Math.max(0, state.searching - 1);
      if (state.searching === 0) { restoreStorage(); endNotyGuard(); }
      sum.items = all.length;
      sum.windows = windows;
      var err = null;
      if (!all.length) {
        var text = reasons.join(' | ');
        if (AUTH_RE.test(text)) err = { code: BB.STATUS.AUTH_REQUIRED, message: 'Нужен вход в аккаунт ' + plugin.name + (text ? ' (' + text.substr(0, 120) + ')' : '') };
        else err = { code: BB.STATUS.EMPTY, message: text ? ('Плагин ничего не нашёл: ' + text.substr(0, 160)) : 'Плагин ничего не нашёл' };
        sum.notes.push(err.message);
      }
      done({ items: all, error: err });
    }

    function collect(items, why, label) {
      // rows are never merged by their text: rows without a URL are different videos even when
      // they look the same (VK Видео in Cinema lists several "Начало (2010)" uploads)
      var fresh = [];
      for (var i = 0; i < items.length; i++) {
        var it = items[i];
        all.push(it);
        fresh.push(it);
        perBalancer[it.sourceName] = (perBalancer[it.sourceName] || 0) + 1;
      }
      if (!items.length && why) { reasons.push(label + ': ' + why); sum.notes.push(label + ' — ' + why); }
      if (fresh.length && typeof ctx.onPartial === 'function') { try { ctx.onPartial(fresh); } catch (e) {} }
    }

    var pushes = launchParams(plugin, movie);
    if (!pushes.length) {
      reasons.push('плагин не открыл окно для этой карточки');
      end();
      return;
    }

    var pool = makePool(CONCURRENCY, end);
    var spawnedBal = {};
    var shownBal = {};

    function budgetLeft() { return windows < MAX_WINDOWS_PER_PLUGIN && now() < deadline - 3000 && !(ctx.cancelToken && ctx.cancelToken.cancelled); }

    // one task = one hidden window; sel = { stype, index, title } for season/voice windows
    function addWindowTask(params, lampac, bal, sel, isRoot) {
      if (!budgetLeft()) return;
      windows++;
      pool.add(function (taskDone) {
        if (!budgetLeft() && !isRoot) { taskDone(); return; }
        openWindow(params, lampac, bal, function (w) {
          if (!w) { log(plugin.name + ': компонент ' + params.component + ' не создан'); taskDone(); return; }
          var start = function () {
            watchWindow(w, plugin, query, ctx, deadline, {
              onSort: function (win) { if (isRoot && !bal) spawnBalancers(params, lampac, win); }
            }, function (items, why, label) {
              // a Lampac window may still end up on a balancer another window already showed
              var actual = sortSelected(w);
              var key = (actual ? actual.source : (w.balancerKey || 'default')) + (sel ? '|' + sel.stype + ':' + sel.index : '');
              if (shownBal[key]) {
                log(label + ': дубль балансера ' + key + ', строки не добавлены');
                items = [];
                why = '';
              }
              shownBal[key] = true;
              collect(items, why, label);
              if (query.isSerial && !sel && !w.dead) spawnFilters(params, lampac, bal, w);
              taskDone();
            });
          };
          if (!sel) { start(); return; }
          // season/voice window: wait for the plugin's own filter, then choose like the user would
          var waited = 0;
          var poll = setInterval(function () {
            waited += 300;
            var grp = filterGroup(w, sel.stype);
            if (grp && grp.items.length > sel.index && w.filter && typeof w.filter.onSelect === 'function') {
              clearInterval(poll);
              if (sel.stype === 'season') { var sn = /(\d{1,3})/.exec(String(sel.title)); w.season = sn ? Number(sn[1]) : (sel.index + 1); }
              if (sel.stype === 'voice') w.voice = String(sel.title || '').replace(/\s+/g, ' ').trim();
              w.lastChange = now();
              try { withPatches(controllerPatches(null), function () { w.filter.onSelect('filter', grp, grp.items[sel.index]); }); } catch (eF) { log(plugin.name + ': filter error ' + (eF && eF.message)); }
              start();
              return;
            }
            if (waited > 15000 || w.dead || now() > deadline) { clearInterval(poll); taskDone(); }
          }, 300);
        });
      });
      pool.kick();
    }

    function spawnBalancers(params, lampac, win) {
      var sort = win.sort || [];
      var limit = lampac ? MAX_EXTRA_LAMPAC : MAX_EXTRA_BALANCERS;
      var count = 0;
      if (!win.balancerKey) for (var s0 = 0; s0 < sort.length; s0++) if (sort[s0] && sort[s0].selected) win.balancerKey = sort[s0].source;
      spawnedBal[win.balancerKey || '?'] = true;
      for (var b = 0; b < sort.length && count < limit; b++) {
        var bal = sort[b];
        if (!bal || bal.selected || bal.ghost || !bal.source || spawnedBal[bal.source]) continue;
        spawnedBal[bal.source] = true;
        count++;
        addWindowTask(params, lampac, { source: bal.source, title: String(bal.title || bal.source).replace(/\s*~.*$/, '').trim() }, null, false);
      }
    }

    // Series: other seasons (current voice) and other voices (current season) of this balancer
    function spawnFilters(params, lampac, bal, win) {
      var balObj = bal || (win.balancerKey ? { source: win.balancerKey, title: balancerTitleOf(win) } : null);
      var types = [['season', MAX_SEASONS], ['voice', MAX_VOICES]];
      for (var t = 0; t < types.length; t++) {
        var grp = filterGroup(win, types[t][0]);
        if (!grp || grp.items.length < 2) continue;
        var sel = selectedOf(grp);
        if (types[t][0] === 'season' && sel) { var sn = /(\d{1,3})/.exec(String(sel.title)); if (sn && !win.season) win.season = Number(sn[1]); }
        var made = 0;
        for (var j = 0; j < grp.items.length && made < types[t][1]; j++) {
          var it = grp.items[j];
          if (!it || it.selected) continue;
          made++;
          addWindowTask(params, lampac, balObj, { stype: types[t][0], index: j, title: it.title }, false);
        }
      }
    }

    for (var p = 0; p < pushes.length; p++) {
      var params = pushes[p];
      var lampac = isLampacCtor(getCtor(params.component));
      addWindowTask(params, lampac, null, null, true);
    }
    pool.run();
  }

  // ------------------------------------------------------------------ registration
  function refreshAdapters() {
    if (!BB.SourceManager || !isEnabled()) return [];
    var list = listVideoPlugins();
    for (var i = 0; i < list.length; i++) {
      (function (plugin) {
        state.pluginIds[plugin.id] = plugin;
        if (BB.SourceManager.get(plugin.id)) return;
        BB.SourceManager.register({
          id: plugin.id,
          name: plugin.name + ' (плагин)',
          origin: 'installed',
          group: 'installed',
          protocol: 'plugin_harvest',
          priority: 70,
          enabledByDefault: true,
          authRequired: false,
          supportsMovies: true,
          supportsSeries: true,
          isCustomConnection: true,
          attribution: 'Installed Lampa plugin "' + plugin.name + '": results collected from its own hidden window',
          search: function (query, ctx, done) {
            var live = state.pluginIds[plugin.id];
            searchPlugin(live || plugin, query, ctx, done);
          }
        });
      })(list[i]);
    }
    return list;
  }

  // Play a harvested row: press the hidden row, the plugin starts Lampa.Player itself
  function play(item, onOk, onErr) {
    var hid = item && item.resolveParams && item.resolveParams.hid;
    var row = hid && state.rows[hid];
    if (!row || !row.el || (row.win && row.win.dead)) {
      onErr({ code: BB.STATUS.EMPTY, message: 'Окно плагина уже закрыто — нажмите «Повторить»' });
      return;
    }
    var P = L().Player;
    var started = false;
    var origPlay = P && P.play;
    var t = null;
    if (P && typeof origPlay === 'function') {
      P.play = function () {
        started = true;
        P.play = origPlay;
        clearTimeout(t);
        var r = origPlay.apply(this, arguments);
        onOk();
        return r;
      };
    }
    var waited = 0;
    function check() {
      waited += 5000;
      if (started) return;
      var asking = root.document && root.document.body && /selectbox--open/.test(root.document.body.className || '');
      if (asking && waited < 180000) { t = setTimeout(check, 5000); return; }
      if (waited < 25000) { t = setTimeout(check, 5000); return; }
      if (P && P.play !== origPlay) P.play = origPlay;
      onErr({ code: BB.STATUS.TIMEOUT, message: 'Плагин не запустил плеер' });
    }
    t = setTimeout(check, 5000);
    if (!press(row.el)) {
      clearTimeout(t);
      if (P) P.play = origPlay;
      onErr({ code: BB.STATUS.PARSE_ERROR, message: 'Не удалось нажать строку плагина' });
    }
  }

  function report() {
    var list = listVideoPlugins();
    var per = [];
    for (var k in state.summary) {
      if (!Object.prototype.hasOwnProperty.call(state.summary, k)) continue;
      var s = state.summary[k];
      per.push(s.name + ': ' + s.items + ' вариантов, окон ' + s.windows + (s.notes.length ? ' | ' + s.notes.slice(0, 6).join(' | ') : ''));
    }
    return {
      enabled: isEnabled(),
      plugins: list.map(function (p) { return p.name + ' [' + (p.entry.component || '?') + ']'; }),
      skipped: state.skipped.slice(),
      perPlugin: per,
      live: state.instances.length,
      log: state.log.slice(-60)
    };
  }

  BB.PluginHarvest = {
    listVideoPlugins: listVideoPlugins,
    refreshAdapters: refreshAdapters,
    searchPlugin: searchPlugin,
    play: play,
    destroyAll: destroyAll,
    isEnabled: isEnabled,
    report: report,
    _folderScore: folderScore,
    _parseRow: parseRow,
    _maxQuality: maxQuality,
    _cleanVoice: cleanVoice,
    _isLampacCtor: isLampacCtor,
    _internals: { ensureGuard: ensureGuard, restoreStorage: restoreStorage, dropGuard: dropGuard, snapshotLampac: snapshotLampac, isFilmTitle: isFilmTitle, makePool: makePool },
    _state: state
  };
})(typeof window !== 'undefined' ? window : global);

// ==================== MODULE: src/discovery/manual_sources.js ====================

/*
 * BLUE-BUTTON NEXT 2.2.0 FULL — Manual External Source Loader & 7-Step Verifier
 * Strict ES5.
 * Validates user-supplied JS adapter modules before registration:
 *   Step 1: URL validation (HTTPS/HTTP, no javascript:/data:, no DRM/CAPTCHA/paywall bypass)
 *   Step 2: File availability check (HTTP fetch or supplied module source)
 *   Step 3: Syntax & safety check (blocks eval, document.cookie, localStorage, Lampa.Storage writes, DRM/CAPTCHA bypass)
 *   Step 4: Isolated sandbox instantiation & BB.AdapterAPI compatibility check
 *   Step 5: Dry-run search execution with timeout
 *   Step 6: Returned data schema & playable stream verification
 *   Step 7: Registration in BB.SourceManager (origin='manual') & local persistence ONLY if Steps 1-6 pass
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var STORAGE_KEY = 'manual_sources_v22';
  var FORBIDDEN_PATTERNS = [
    { re: /\beval\s*\(/i, reason: 'Запрещённый вызов eval()' },
    { re: /document\.cookie/i, reason: 'Запрещённый доступ к document.cookie' },
    { re: /\blocalStorage\b/i, reason: 'Запрещённый прямой доступ к localStorage' },
    { re: /Lampa\.Storage\.set/i, reason: 'Запрещённая запись в Lampa.Storage' },
    { re: /widevine|fairplay|playready|drm[\s_-]?bypass|decrypt[\s_-]?drm/i, reason: 'Обход DRM не поддерживается' },
    { re: /captcha[\s_-]?bypass|2captcha|anticaptcha|solve[\s_-]?captcha/i, reason: 'Обход CAPTCHA не поддерживается' },
    { re: /paywall[\s_-]?bypass|crack[\s_-]?vip|free[\s_-]?vip/i, reason: 'Обход платной авторизации не поддерживается' }
  ];

  var registeredManual = {};

  function loadSaved() {
    var raw = BB.Storage.get(STORAGE_KEY, []);
    return Array.isArray(raw) ? raw : [];
  }

  function saveList(list) {
    BB.Storage.set(STORAGE_KEY, list);
  }

  function makeManualId(name, url) {
    var base = String(name || url || 'manual').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 32);
    return 'man_' + (base || ('src_' + Date.now()));
  }

  function validateUrl(url) {
    var u = BB.Utils.trim(url || '');
    if (!u) return { ok: false, error: 'Не указан URL адаптера' };
    if (/^(?:javascript|data|file|vbscript):/i.test(u)) return { ok: false, error: 'Недопустимая схема URL' };
    if (!/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(u)) return { ok: false, error: 'URL должен начинаться с https:// или http://' };
    if (BB.Utils.isHttpsContext() && /^http:\/\//i.test(u)) {
      return { ok: false, error: 'На HTTPS-странице Lampa требуется HTTPS-ссылка адаптера' };
    }
    for (var i = 0; i < FORBIDDEN_PATTERNS.length; i++) {
      if (FORBIDDEN_PATTERNS[i].re.test(u)) return { ok: false, error: FORBIDDEN_PATTERNS[i].reason };
    }
    return { ok: true, url: u };
  }

  function checkSafetyAndSyntax(codeStr) {
    var src = String(codeStr || '');
    if (!BB.Utils.trim(src)) return { ok: false, error: 'Файл адаптера пуст' };
    if (src.length > 262144) return { ok: false, error: 'Размер файла адаптера превышает безопасный лимит (256 КБ)' };
    for (var i = 0; i < FORBIDDEN_PATTERNS.length; i++) {
      if (FORBIDDEN_PATTERNS[i].re.test(src)) {
        return { ok: false, error: 'Проверка безопасности не пройдена: ' + FORBIDDEN_PATTERNS[i].reason };
      }
    }
    try {
      // Compile-only check inside strict isolated factory wrapper (does not run code yet)
      var factory = new Function('BB_SANDBOX', '"use strict";\n' + src + '\nreturn (typeof createAdapter === "function") ? createAdapter(BB_SANDBOX) : (typeof module !== "undefined" && module && module.exports ? module.exports : null);');
      return { ok: true, factory: factory };
    } catch (e) {
      return { ok: false, error: 'Синтаксическая ошибка JS: ' + String(e && e.message || e) };
    }
  }

  function instantiateInSandbox(factory, spec) {
    var safeSandbox = {
      API_VERSION: BB.AdapterAPI ? BB.AdapterAPI.API_VERSION : '2.2',
      config: (spec && spec.config && typeof spec.config === 'object') ? spec.config : {},
      httpGetJSON: function (url, onOk, onErr) {
        if (!/^https?:\/\//i.test(String(url || ''))) {
          if (onErr) onErr({ code: BB.STATUS.HTTP_ERROR, message: 'Invalid URL' });
          return;
        }
        BB.Http.getJSON(url, { timeout: 6000 }, onOk, onErr);
      },
      httpGetText: function (url, onOk, onErr) {
        if (!/^https?:\/\//i.test(String(url || ''))) {
          if (onErr) onErr({ code: BB.STATUS.HTTP_ERROR, message: 'Invalid URL' });
          return;
        }
        BB.Http.getText(url, { timeout: 6000 }, onOk, onErr);
      }
    };
    try {
      var adapterObj = factory(safeSandbox);
      if (!adapterObj || typeof adapterObj !== 'object') {
        return { ok: false, error: 'Модуль не вернул объект адаптера (требуется функция createAdapter(sandbox))' };
      }
      var hasApi = typeof adapterObj.search === 'function' ||
        typeof adapterObj.searchMovie === 'function' ||
        typeof adapterObj.searchSeries === 'function';
      if (!hasApi) {
        return { ok: false, error: 'Адаптер несовместим с API BLUE-BUTTON NEXT (нет search/searchMovie/searchSeries)' };
      }
      return { ok: true, adapterObj: adapterObj };
    } catch (ex) {
      return { ok: false, error: 'Ошибка инициализации адаптера: ' + String(ex && ex.message || ex) };
    }
  }

  function addAndVerify(spec, onDone) {
    var report = {
      ok: false,
      steps: {
        '1_url': { ok: false, detail: '' },
        '2_fetch': { ok: false, detail: '' },
        '3_syntax_safety': { ok: false, detail: '' },
        '4_api_compat': { ok: false, detail: '' },
        '5_search_test': { ok: false, detail: '' },
        '6_schema_check': { ok: false, detail: '' },
        '7_registered': { ok: false, detail: '' }
      },
      adapterId: '',
      message: ''
    };

    var name = BB.Utils.trim((spec && spec.name) || '');
    var url = BB.Utils.trim((spec && spec.url) || '');
    if (!name) {
      report.message = 'Укажите название источника';
      onDone(report);
      return;
    }

    // Step 1: URL check
    var uCheck = validateUrl(url);
    if (!uCheck.ok) {
      report.steps['1_url'] = { ok: false, detail: uCheck.error };
      report.message = uCheck.error;
      onDone(report);
      return;
    }
    report.steps['1_url'] = { ok: true, detail: 'URL корректен' };

    function proceedWithCode(codeStr) {
      report.steps['2_fetch'] = { ok: true, detail: 'Файл получен (' + String(codeStr || '').length + ' байт)' };

      // Step 3: Syntax & safety
      var syn = checkSafetyAndSyntax(codeStr);
      if (!syn.ok) {
        report.steps['3_syntax_safety'] = { ok: false, detail: syn.error };
        report.message = syn.error;
        onDone(report);
        return;
      }
      report.steps['3_syntax_safety'] = { ok: true, detail: 'Синтаксис ES5 и проверка безопасности пройдены' };

      // Step 4: Isolated sandbox instantiation & API compatibility
      var inst = instantiateInSandbox(syn.factory, spec);
      if (!inst.ok) {
        report.steps['4_api_compat'] = { ok: false, detail: inst.error };
        report.message = inst.error;
        onDone(report);
        return;
      }
      report.steps['4_api_compat'] = { ok: true, detail: 'Совместим с единым API адаптеров BLUE-BUTTON NEXT' };

      var adapterId = makeManualId(name, url);
      var rawObj = inst.adapterObj;
      rawObj.id = adapterId;
      rawObj.name = name;
      rawObj.origin = 'manual';
      rawObj.group = 'manual';
      rawObj.protocol = 'manual_js_adapter';
      rawObj.manualUrl = BB.Utils.sanitizeUrl(url);
      rawObj.isCustomConnection = true;
      rawObj.lastCheckedAt = new Date().toISOString();

      var wrapped = BB.AdapterAPI.wrapAdapter(rawObj);
      if (!wrapped) {
        report.steps['4_api_compat'] = { ok: false, detail: 'Не удалось обернуть адаптер в AdapterAPI' };
        report.message = 'Ошибка обёртки адаптера';
        onDone(report);
        return;
      }

      // Step 5: Dry-run search test
      var testQuery = BB.SearchEngine.buildSearchQuery({ id: 550, title: 'Fight Club', release_date: '1999-10-15' });
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        report.steps['5_search_test'] = { ok: false, detail: 'Таймаут тестового поиска (5000 мс)' };
        report.message = 'Адаптер не ответил на тестовый поиск';
        onDone(report);
      }, 5000);

      wrapped.search(testQuery, { timeoutMs: 4500 }, function (res) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);

        if (res && res.error && (!res.items || !res.items.length)) {
          report.steps['5_search_test'] = { ok: false, detail: 'Ошибка поиска: ' + (res.error.message || res.error.code) };
          report.message = 'Тестовый поиск завершился с ошибкой';
          onDone(report);
          return;
        }
        var rawItems = (res && Array.isArray(res.items)) ? res.items : [];
        report.steps['5_search_test'] = { ok: true, detail: 'Поиск выполнен (получено записей: ' + rawItems.length + ')' };

        // Step 6: Validate normalized data structure
        var norm = BB.ResultNormalizer.normalizeBatch(rawItems, wrapped, testQuery);
        if (rawItems.length > 0 && norm.length === 0) {
          report.steps['6_schema_check'] = { ok: false, detail: 'Данные не прошли проверку схемы (нет валидных URL воспроизведения)' };
          report.message = 'Некорректная структура данных адаптера';
          onDone(report);
          return;
        }
        report.steps['6_schema_check'] = { ok: true, detail: 'Структура данных валидна (валидных потоков: ' + norm.length + ')' };

        // Step 7: Register & persist ONLY after all checks passed!
        BB.SourceManager.register(wrapped);
        BB.SourceManager.setEnabled(adapterId, true);
        registeredManual[adapterId] = {
          id: adapterId,
          name: name,
          url: BB.Utils.sanitizeUrl(url),
          config: (spec && spec.config) || {},
          addedAt: new Date().toISOString(),
          lastCheckedAt: new Date().toISOString()
        };

        var saved = loadSaved();
        var exists = false;
        for (var i = 0; i < saved.length; i++) {
          if (saved[i].id === adapterId) { saved[i] = registeredManual[adapterId]; exists = true; break; }
        }
        if (!exists) saved.push(registeredManual[adapterId]);
        saveList(saved);

        report.steps['7_registered'] = { ok: true, detail: 'Источник зарегистрирован и включён (' + adapterId + ')' };
        report.ok = true;
        report.adapterId = adapterId;
        report.message = 'Источник «' + name + '» прошёл все 7 проверок и добавлен.';
        onDone(report);
      });
    }

    // Step 2: Fetch file (or use supplied sourceCode for verified offline test)
    if (spec && typeof spec.sourceCode === 'string') {
      proceedWithCode(spec.sourceCode);
      return;
    }

    BB.Http.getText(url, { timeout: 6000 }, function (text) {
      proceedWithCode(text);
    }, function (err) {
      var errMsg = 'Файл недоступен: ' + ((err && err.message) || 'ошибка сети');
      report.steps['2_fetch'] = { ok: false, detail: errMsg };
      report.message = errMsg;
      onDone(report);
    });
  }

  function removeManualSource(adapterId) {
    if (BB.SourceManager.get(adapterId)) {
      BB.SourceManager.setEnabled(adapterId, false);
      BB.SourceManager.unregister(adapterId);
    }
    delete registeredManual[adapterId];
    var saved = loadSaved();
    var next = [];
    for (var i = 0; i < saved.length; i++) {
      if (saved[i].id !== adapterId) next.push(saved[i]);
    }
    saveList(next);
    return { ok: true, message: 'Ручной источник удалён' };
  }

  function listManualSources() {
    var saved = loadSaved();
    return saved.slice();
  }

  BB.ManualSources = {
    validateUrl: validateUrl,
    checkSafetyAndSyntax: checkSafetyAndSyntax,
    addAndVerify: addAndVerify,
    removeManualSource: removeManualSource,
    listManualSources: listManualSources
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/discovery/source_verifier.js ====================

/*
 * BLUE-BUTTON NEXT 2.3.0 FULL — Queued Real Source Compatibility Verifier
 * Strict ES5.
 * Runs separate real verification tests per adapter using a concurrency-limited queue (maxConcurrency = 2)
 * and per-source timeouts so heavy checks never flood Lampa or servers:
 *   1. initialize()
 *   2. searchMovie()
 *   3. searchSeries()
 *   4. getSeasons()
 *   5. getEpisodes()
 *   6. getQuality()
 *   7. getStreams() (verifies real playable link)
 * Explicitly distinguishes: HTTP OK vs. found results vs. seasons/episodes vs. real playable stream link.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  function verifySingleAdapter(adapter, options, onDone) {
    var opts = options || {};
    var timeoutMs = Math.max(1500, Number(opts.timeoutMs || 5000));
    var t0 = Date.now();
    var settled = false;

    var report = {
      adapterId: adapter.id,
      name: adapter.name,
      origin: adapter.origin || 'builtin',
      testedAt: new Date().toISOString(),
      durationMs: 0,
      initOk: false,
      httpOk: false,
      passedSearch: false,
      movieResults: 0,
      seriesResults: 0,
      seasonsFound: 0,
      episodesFound: 0,
      qualitiesFound: [],
      playableLinksFound: 0,
      verifiedPlayable: false,
      errors: []
    };

    var timer = setTimeout(function () {
      if (settled) return;
      settled = true;
      report.durationMs = Date.now() - t0;
      report.errors.push('Таймаут проверки (' + timeoutMs + ' мс)');
      onDone(report);
    }, timeoutMs);

    function finish() {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      report.durationMs = Date.now() - t0;
      onDone(report);
    }

    // 1. Initialization test
    var initRes = adapter.initialize ? adapter.initialize() : { ok: true };
    report.initOk = !!(initRes && initRes.ok !== false);
    if (!report.initOk) {
      report.errors.push('Ошибка инициализации: ' + (initRes && initRes.error || 'unknown'));
      finish();
      return;
    }

    var testMovie = BB.SearchEngine.buildSearchQuery({ id: 27205, imdb_id: 'tt1375666', title: 'Начало', original_title: 'Inception', release_date: '2010-07-16' });
    var testSeries = BB.SearchEngine.buildSearchQuery({ id: 1622, imdb_id: 'tt0460681', name: 'Сверхъестественное', original_name: 'Supernatural', first_air_date: '2005-09-13', number_of_seasons: 15 });

    // 2. Movie search test
    function runMovieTest(next) {
      if (!adapter.supportsMovies) { next(); return; }
      adapter.searchMovie(testMovie, { timeoutMs: Math.floor(timeoutMs / 2) }, function (res) {
        if (settled) return;
        if (res && res.error && (!res.items || !res.items.length)) {
          report.errors.push('Фильм: ' + (res.error.message || res.error.code));
        } else {
          report.httpOk = true;
        }
        var items = (res && Array.isArray(res.items)) ? res.items : [];
        var norm = BB.ResultNormalizer.normalizeBatch(items, adapter, testMovie);
        report.movieResults = norm.length;
        if (norm.length > 0) {
          report.passedSearch = true;
          var qM = adapter.getQuality ? adapter.getQuality(norm) : [];
          for (var i = 0; i < qM.length; i++) {
            if (report.qualitiesFound.indexOf(qM[i]) === -1) report.qualitiesFound.push(qM[i]);
          }
          for (var j = 0; j < norm.length; j++) {
            if (norm[j].playableVerified || norm[j].resolveUrl) report.playableLinksFound++;
          }
        }
        next(norm[0] || null);
      });
    }

    // 3-6. Series + Seasons + Episodes + Quality test
    function runSeriesTest(firstMovieItem, next) {
      if (!adapter.supportsSeries) { next(firstMovieItem); return; }
      adapter.searchSeries(testSeries, { timeoutMs: Math.floor(timeoutMs / 2) }, function (res) {
        if (settled) return;
        if (res && res.error && (!res.items || !res.items.length)) {
          report.errors.push('Сериал: ' + (res.error.message || res.error.code));
        } else {
          report.httpOk = true;
        }
        var items = (res && Array.isArray(res.items)) ? res.items : [];
        var norm = BB.ResultNormalizer.normalizeBatch(items, adapter, testSeries);
        report.seriesResults = norm.length;
        if (norm.length > 0) {
          report.passedSearch = true;
          var seasons = BB.UI && BB.UI.getSeasonsForSource ? BB.UI.getSeasonsForSource(norm, adapter.id) : [];
          report.seasonsFound = seasons.length;
          var epTotal = 0;
          for (var s = 0; s < seasons.length; s++) epTotal += seasons[s].episodeCount;
          report.episodesFound = epTotal;

          var qS = adapter.getQuality ? adapter.getQuality(norm) : [];
          for (var qi = 0; qi < qS.length; qi++) {
            if (report.qualitiesFound.indexOf(qS[qi]) === -1) report.qualitiesFound.push(qS[qi]);
          }
          for (var k = 0; k < norm.length; k++) {
            if (norm[k].playableVerified || norm[k].resolveUrl) report.playableLinksFound++;
          }
        }
        next(firstMovieItem || norm[0] || null);
      });
    }

    // 7. Stream link verification test
    function runStreamTest(sampleItem) {
      if (!sampleItem) { finish(); return; }
      if (typeof adapter.getStreams === 'function') {
        adapter.getStreams(sampleItem, { timeoutMs: 2500 }, function (streamObj) {
          if (settled) return;
          if (streamObj && streamObj.url && BB.Utils.isDirectPlayableUrl(streamObj.url)) {
            report.verifiedPlayable = true;
          }
          finish();
        }, function (err) {
          if (settled) return;
          report.errors.push('Поток: ' + (err && err.message || 'недоступен'));
          finish();
        });
      } else {
        report.verifiedPlayable = !!(sampleItem.url && BB.Utils.isDirectPlayableUrl(sampleItem.url));
        finish();
      }
    }

    runMovieTest(function (sampleM) {
      runSeriesTest(sampleM, function (sampleItem) {
        runStreamTest(sampleItem);
      });
    });
  }

  // Concurrency-limited verification queue (maxConcurrency = 2 by default)
  function verifyQueue(adapters, options, onProgress, onComplete) {
    var list = Array.isArray(adapters) ? adapters.slice() : [];
    var opts = options || {};
    var maxConc = Math.max(1, Math.min(3, Number(opts.maxConcurrency || 2)));
    var results = [];
    var idx = 0;
    var active = 0;
    var doneCount = 0;

    if (!list.length) {
      if (typeof onComplete === 'function') onComplete([]);
      return;
    }

    function launchNext() {
      while (active < maxConc && idx < list.length) {
        (function (ad) {
          active++;
          verifySingleAdapter(ad, opts, function (rep) {
            results.push(rep);
            // Sync verification back into PluginDiscovery if linked to a discovered plugin
            if (BB.PluginDiscovery && ad.id.indexOf('dyn_') === 0) {
              BB.PluginDiscovery.recordVerification(ad.id.slice(4), rep);
            }
            if (typeof onProgress === 'function') onProgress(rep, results.length, list.length);
            active--;
            doneCount++;
            if (doneCount >= list.length) {
              if (typeof onComplete === 'function') onComplete(results);
            } else {
              launchNext();
            }
          });
        })(list[idx++]);
      }
    }

    launchNext();
  }

  BB.SourceVerifier = {
    verifySingleAdapter: verifySingleAdapter,
    verifyQueue: verifyQueue
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/diagnostics/diagnostics.js ====================

/*
 * BLUE-BUTTON NEXT 2.2.0 FULL — Deep Sanitized Hybrid Diagnostics Module
 * Strict ES5.
 * Reports:
 *   1. Current Source Mode (hybrid / builtin / installed) & Discovered Lampa Plugins catalog
 *   2. Per-source breakdown explicitly distinguishing:
 *      - Plugin detected & interface compatibility
 *      - Search started
 *      - HTTP response OK vs. found results vs. seasons vs. episodes vs. playable links vs. verified playback
 *      - Elapsed time & errors
 * Never logs tokens, credentials, cookies, or secrets.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var lastReport = null;
  var lastPlayerEvent = null;

  function recordSession(session) {
    if (!session) return;
    lastReport = {
      timestamp: new Date().toISOString(),
      version: BB.VERSION,
      sourceMode: BB.SourceManager && BB.SourceManager.getSourceMode ? BB.SourceManager.getSourceMode() : 'hybrid',
      query: session.query,
      statuses: session.getStatuses(),
      totalItems: session.getItems().length
    };
  }

  function recordPlayerEvent(item, ok, detail) {
    lastPlayerEvent = {
      timestamp: new Date().toISOString(),
      sourceId: item && item.sourceId ? item.sourceId : '-',
      sourceName: item && item.sourceName ? item.sourceName : '-',
      url: item && item.url ? BB.Utils.sanitizeUrl(item.url) : '-',
      status: ok ? 'OK' : 'ERROR',
      detail: BB.Utils.sanitizeText(detail || '')
    };
    if (lastReport && lastReport.statuses && item && lastReport.statuses[item.sourceId]) {
      var st = lastReport.statuses[item.sourceId];
      st.playbackVerified = !!ok;
      if (st.trace && st.trace.stages) {
        st.trace.stages['6_player'] = { status: ok ? 'OK' : 'ERROR', detail: lastPlayerEvent.detail };
      }
    }
  }

  function formatStages(stages) {
    if (!stages) return '';
    var keys = ['1_search_card', '2_fetch_page', '3_extract_variants', '4_extract_stream', '5_normalize', '6_player'];
    var parts = [];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var s = stages[k];
      if (!s) continue;
      parts.push(k + '=' + s.status + (s.detail ? '(' + s.detail + ')' : ''));
    }
    return parts.join(' -> ');
  }

  function buildTextReport() {
    var lines = [];
    var mode = BB.SourceManager && BB.SourceManager.getSourceMode ? BB.SourceManager.getSourceMode() : 'hybrid';
    lines.push('============================================================');
    lines.push('BLUE-BUTTON NEXT v' + BB.VERSION + ' — HYBRID DIAGNOSTIC REPORT');
    lines.push('Generated: ' + new Date().toISOString());
    lines.push('Source Mode: ' + mode.toUpperCase() + ' | Secrets Redaction: ENABLED');
    lines.push('Page Protocol: ' + BB.Utils.preferredProtocol());
    var platformName = '-';
    try {
      if (root.Lampa && root.Lampa.Storage) platformName = String(root.Lampa.Storage.get('platform', '') || '-');
    } catch (eP) {}
    lines.push('Platform: ' + platformName + ' | UA: ' + BB.Utils.safeSnippet((root.navigator && root.navigator.userAgent) || '-', 120));
    lines.push('============================================================');
    lines.push('');

    // Section 1: Discovered Lampa Plugins
    if (BB.PluginDiscovery) {
      var discovered = BB.PluginDiscovery.getLastScan();
      lines.push('--- DISCOVERED LAMPA PLUGINS (' + discovered.length + ') ---');
      if (!discovered.length) {
        lines.push('No external Lampa plugins detected during last scan.');
      } else {
        for (var d = 0; d < discovered.length; d++) {
          var dp = discovered[d];
          var caps = dp.capabilities || {};
          lines.push('[' + dp.id + '] ' + dp.name + (dp.version ? (' v' + dp.version) : '') +
            ' | detected=YES | compat=' + dp.compatibility +
            ' | movies=' + (caps.movies ? 'YES' : 'NO') +
            ' | series=' + (caps.series ? 'YES' : 'NO') +
            ' | seasons=' + (caps.seasons ? 'YES' : 'NO') +
            ' | episodes=' + (caps.episodes ? 'YES' : 'NO') +
            ' | play=' + (caps.playback ? 'YES' : 'NO') +
            ' | auth=' + (dp.authRequired ? 'YES' : 'NO') +
            ' | reason=' + BB.Utils.sanitizeText(dp.compatibilityReason || '-'));
        }
      }
      lines.push('');
    }

    if (BB.InstalledSources) {
      var ir = BB.InstalledSources.report();
      lines.push('--- INSTALLED LAMPA ONLINE PLUGINS (auto, static analysis) ---');
      lines.push('Manifest video plugins: ' + (ir.manifestVideo.map(function (m) { return m.name + '[' + m.component + ']'; }).join(', ') || '-'));
      if (!ir.entries.length) lines.push('No installed plugin scripts analysed yet.');
      for (var ie = 0; ie < ir.entries.length; ie++) {
        var en = ir.entries[ie];
        lines.push('[' + (en.adapterId || '-') + '] ' + en.name + ' | family=' + en.family + ' | supported=' + (en.supported ? 'YES' : 'NO') +
          ' | servers=' + ((en.servers || []).join(' ') || '-') + ' | builtins=' + ((en.builtins || []).join(',') || '-') +
          ' | creds=' + (en.credentials ? ((en.credentials.token ? 'token ' : '') + ((en.credentials.uidKeys || []).join('/') || '')) : '-') +
          ' | src=' + BB.Utils.sanitizeUrl(en.url || '') + ' | ' + BB.Utils.sanitizeText(en.reason || ''));
      }
      lines.push('');
    }

    if (BB.PluginHarvest) {
      var hr = BB.PluginHarvest.report();
      lines.push('--- HARVEST OF INSTALLED VIDEO PLUGINS (hidden windows, 2.7.1) ---');
      lines.push('Enabled: ' + (hr.enabled ? 'YES' : 'NO') + ' | live windows: ' + hr.live);
      lines.push('Plugins: ' + (hr.plugins.join(', ') || '-'));
      for (var hp = 0; hp < (hr.perPlugin || []).length; hp++) lines.push('  = ' + BB.Utils.sanitizeText(hr.perPlugin[hp]));
      for (var hs = 0; hs < (hr.skipped || []).length; hs++) lines.push('  - пропущен: ' + BB.Utils.sanitizeText(hr.skipped[hs]));
      for (var hl = 0; hl < hr.log.length; hl++) lines.push('  ' + BB.Utils.sanitizeText(hr.log[hl]));
      lines.push('');
    }

    var adapters = BB.SourceManager.list();
    var enabledCount = 0;
    var i;
    for (i = 0; i < adapters.length; i++) {
      if (BB.SourceManager.isEnabled(adapters[i].id)) enabledCount++;
    }
    lines.push('Registered Adapters: ' + adapters.length + ' (Enabled: ' + enabledCount + ')');
    lines.push('Settings: mode=' + mode +
      ' | timeout=' + BB.Storage.get('timeout_ms', BB.DEFAULTS.timeoutMs) + 'ms' +
      ' | lang=' + BB.Storage.get('lang_pref', BB.DEFAULTS.langPref) +
      ' | corsProxy=' + (BB.Storage.get('cors_proxy', '') ? 'CONFIGURED' : 'OFF'));
    lines.push('');

    if (lastReport) {
      lines.push('--- LAST SEARCH SESSION ---');
      lines.push('Time: ' + lastReport.timestamp);
      lines.push('Query: ' + (lastReport.query.title || '-') +
        ' (' + (lastReport.query.year || '-') + ')' +
        ' | type=' + (lastReport.query.isSerial ? 'tv' : 'movie') +
        ' | tmdb=' + (lastReport.query.tmdbId || '-'));
      lines.push('Total Unique Playable Results: ' + lastReport.totalItems);
      lines.push('');
      lines.push('--- PER-SOURCE DIAGNOSTICS (HTTP vs RESULTS vs LINKS vs PLAYBACK) ---');

      for (i = 0; i < adapters.length; i++) {
        var a = adapters[i];
        var st = lastReport.statuses && lastReport.statuses[a.id];
        if (!st) {
          lines.push('[' + a.id + '] ' + a.name + ' (' + (a.origin || 'builtin') + ') -> NOT_RUN');
          continue;
        }
        var httpOk = (st.trace && st.trace.lastHttp && st.trace.lastHttp.status >= 200 && st.trace.lastHttp.status < 400) || st.state === BB.STATUS.SUCCESS;
        lines.push('[' + a.id + '] ' + a.name + ' (' + (a.origin || 'builtin') + ')' +
          ' -> started=' + (st.started ? 'YES' : 'NO') +
          ' | state=' + st.state +
          ' | httpOK=' + (httpOk ? 'YES' : 'NO') +
          ' | results=' + (st.rawResults || 0) +
          ' | seasons=' + (st.seasonsFound || 0) +
          (st.episodesBySeason && Object.keys(st.episodesBySeason).length && BB.SeriesLogicEngine ? (' (' + BB.SeriesLogicEngine.formatEpisodesBySeason(st.episodesBySeason) + ')') : '') +
          ' | episodes=' + (st.episodesFound || 0) +
          ' | pages=' + (st.pagesFetched || 0) +
          ' | complete=' + (st.loadComplete === false ? 'NO' : 'YES') +
          ' | partial=' + (st.partial ? 'YES' : 'NO') +
          ' | qualityVars=' + (st.qualityVariantsFound || st.count || 0) +
          ' | links=' + (st.count || 0) +
          ' | playback=' + (st.playbackVerified === true ? 'VERIFIED' : (st.playbackVerified === false ? 'FAILED' : 'NOT_TESTED')) +
          ' | time=' + (st.latencyMs || 0) + 'ms' +
          (st.error ? (' | err=' + BB.Utils.sanitizeText(st.error)) : ''));

        if (st.trace && st.trace.stages) {
          lines.push('    stages: ' + formatStages(st.trace.stages));
        }
        if (st.trace && Array.isArray(st.trace.providers) && st.trace.providers.length) {
          for (var pv = 0; pv < st.trace.providers.length; pv++) {
            var pr = st.trace.providers[pv] || {};
            lines.push('    balancer ' + (pr.name || '?') + ': state=' + (pr.state || '-') +
              ' links=' + (pr.linksCount || 0) + ' followed=' + (pr.linksFollowed || 0) +
              ' failed=' + (pr.linksFailed || 0) + (pr.truncated ? ' TRUNCATED' : '') +
              ' time=' + (pr.durationMs || 0) + 'ms' + (pr.error ? ' err=' + BB.Utils.sanitizeText(pr.error) : ''));
          }
        }
      }

      if (lastPlayerEvent) {
        lines.push('');
        lines.push('--- STAGE 6: LAST PLAYER HANDOFF ---');
        lines.push('Time: ' + lastPlayerEvent.timestamp +
          ' | source=' + lastPlayerEvent.sourceName +
          ' | status=' + lastPlayerEvent.status +
          ' | detail=' + lastPlayerEvent.detail +
          ' | url=' + lastPlayerEvent.url);
      }
    } else {
      lines.push('No search session executed yet. Open a movie/series card and press BLUE-BUTTON NEXT.');
    }

    return lines.join('\n');
  }

  function openModal() {
    if (!root.Lampa || !root.Lampa.Modal || !root.$) return;
    var text = buildTextReport();
    var html = root.$(
      '<div class="bb8-diag-wrap" style="padding:10px;">' +
        '<div style="margin-bottom:10px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;">' +
          '<button type="button" class="bb8-diag-refresh selector" style="padding:8px 14px;background:#2563eb;color:#fff;border:none;border-radius:6px;cursor:pointer;">Обновить диагностику</button>' +
          '<button type="button" class="bb8-diag-copy selector" style="padding:8px 14px;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:6px;cursor:pointer;">Копировать отчёт</button>' +
          '<span class="bb8-diag-hint" style="font-size:0.9em;opacity:0.8;">Токены и секреты скрыты.</span>' +
        '</div>' +
        '<textarea class="bb8-diag-area" readonly="readonly" style="width:100%;height:58vh;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:12px;font-family:monospace;font-size:12.5px;line-height:1.45;user-select:text;-webkit-user-select:text;overflow:auto;resize:vertical;"></textarea>' +
      '</div>'
    );
    var area = html.find('.bb8-diag-area');
    area.val(text);

    html.find('.bb8-diag-refresh').on('click hover:enter', function () {
      area.val(buildTextReport());
    });
    // Lampa's keypad calls preventDefault() on every key except Enter, so Ctrl+A / Ctrl+C do not
    // work inside Lampa: copy programmatically instead.
    html.find('.bb8-diag-copy').on('click hover:enter', function () {
      var ok = false;
      var text = String(area.val() || '');
      try {
        if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
          root.navigator.clipboard.writeText(text);
          ok = true;
        }
      } catch (e1) {}
      if (!ok) {
        try {
          var el = area[0];
          el.removeAttribute('readonly');
          el.focus();
          el.select();
          ok = root.document.execCommand('copy');
          el.setAttribute('readonly', 'readonly');
        } catch (e2) {}
      }
      html.find('.bb8-diag-hint').text(ok ? 'Отчёт скопирован в буфер обмена.' : 'Не удалось скопировать автоматически.');
      if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(ok ? 'Отчёт диагностики скопирован' : 'Не удалось скопировать');
    });

    root.Lampa.Modal.open({
      title: 'BLUE-BUTTON NEXT v' + BB.VERSION + ' — Подробная диагностика',
      html: html,
      size: 'large',
      onBack: function () {
        root.Lampa.Modal.close();
        if (root.Lampa.Controller) root.Lampa.Controller.toggle('content');
      }
    });
  }

  BB.Diagnostics = {
    recordSession: recordSession,
    recordPlayerEvent: recordPlayerEvent,
    buildTextReport: buildTextReport,
    openModal: openModal,
    getLastReport: function () { return lastReport; }
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/ui/logo_asset.js ====================

/*
 * BLUE-BUTTON NEXT v9.0.1 — Embedded Transparent ANDRPROD Logo Asset
 * Strict ES5. Offline data URI derived verbatim from user-provided ANDRPROD logo.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};
  BB.ASSETS = BB.ASSETS || {};
  BB.ASSETS.ANDRPROD_LOGO = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQQAAAApCAMAAADkk6dkAAAA/1BMVEWjoqOdnJ6ampubm5wlJCZkZGRYWFnW1tdmZmbOzs9ubm7IyMjR0tQqKiq9vcEzMzN8fYLztvNzc5xaKVlvkZGAfoG+v8C/wMHuq6vAvr46QjoA//99fYB5hXl+gICAfn60arSMjH++vsC+wcHAv8A+PD04OEZAPkBVVSp/f4F/gYGAgH6AgH+ZzMz/f//AwL/AwL79/P0AAADp6Or+/v7X19jHx8i4t7h+fX2pqamoqKinpqdVVVXGxsd2d3e+vr4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB5wJYZAAAAQHRSTlOfYyXZH2Ek3pqp2nAKVfOWVQkXGhRwndsE6R4B1RpzdgMgZ22e7RKLBoCAsdAFAqzb/gD8Avn48gUE8dILiy4F3X1JHwAAC9hJREFUeNrdWmnb2yoOZTM4TvK2vevcfZ19DRhM7MT5//9qBLZB2HFu73wcnjZtggHp6EhIYKL/P1rbhk/PTowxEb5ff8dgsv7BX9upXcs1nv2q9XVp0HOdRqYfVtOuW+vR7NcPLWrXK+rbDPR+CwGIxY6HgzLQlDrQEX7zW+mX6dvfAOE3If891vkNc7T+f+vT7a34+gAIDuqCmjlUr0V93PZBaDWllMR2Z+h3Nv1ICdW34ufvKf2hqqofKKNFqyqJVPHwZBXa56Hn86lfikmbVn+g06rHL2AFEnpDH4yCvmt4Nk7512pqUq4wajW7m8uqmbucfUQzQvghNVigWs2wAYEss1iql8eumi6/OqqTeUG1eW0gIS3FMNZxEhaLzP4A0wamlg98ScBcN7DjcaOB5aHvCn3UbPq6gQidjQHSqUs5+aJAUBQJn3q6oRI6K7IBIbHK1hiEZQnDZYLQa2mTaFRdNs24oMofAl/J5VmzoM31CQixb6jCEhsQJlsQPUsH1qZqBtiqO/DpoBap4kNYSiRaV4vkL2TlXAg1nh7C87hay/S8cGnSyu2oKQGFPRBguqpctBwLEjzTIEontJgwIMZYgADCYdwXgCOMHibovggxUcunopm+Wui0BuFQyCcTCHmerkoM0eItg6B21ITnr3LHoEFTEGWv09S6FW5n4Fcy8PkUMAAaGCIn/dkk3CwOCR4hup2l65lOpMSA4YfIQgWvsShgg+SPPMkr+GXP2BRErcxut9TVjrUDCrsggBytD44aPEFREIYeDwra4X4MjCCAjLnQoAPfnyKqQsqIcChsiLRFopgmbz5peif2CD8Ze5col8uwD0JAaFeDaKQRVIX/gdY4KKkAw3sLXSagsD8Fj7ETg+BbVtjLVFnbrqTR4hBDklbvgxA8Yl9PWGbf2iDlvgZgpMlqNOQJJdUCNSCcqIu6rUy7ptoKhHYdpvvcV7hVd16iRZKw0/c0sdnsV8OtzpE1NGvREyQ7bRf7EGBOHFIg60JDA8FIdN4EtpskUECPgQvwbxJNbWRzwdAFCNJseOyfgRBY1JZZRQbBNDW0b7krJkpMMA3kO3VVN3lGde7TxDAUups8uE4gNOeYK6GBJNqY6Dk4XpS6Q1J1D6QwkR8QMC6KJdFsFK3htlQFg5C3qgRW3iW7tTs+SuogJvC4UYkar0Vql1edWuaGPXPM8LKTkP2BPLjvIIIUMTh+lhJZFZQAFCBHu/yS3MFMU4BoBlPBE5yQL6GlWyzjzgsVumcceQ5CxyboRJNRcM2XSavryT8esOH0mdYcBcJHW3Rykr3mdJOheuK4z8rJdjEIjJB1T/k6CWxg4BDmckAg+CmTrhAKsMlkEE45Z+mbzS7ZbYOS2AHBsbCBfwqa5KVMJvE8JXIlU2WvukXU21u2/7AemDdjogLpYzQ/jNpTKsdAhvYBD1KwwEHHRW4JhP9cwxye6Qx7iNoEFeQpiJLkwaDrj09BiJvLKxBCdlHlUbzf18VUaWwv9DfRM+8fAwKH4C+i2Het/3XzIpTTofDz4FWgAzhEFTaPY2LCTFKms3vCBkFyGZL2R0N0j3K2YLVt5gk9DIHQb0GAdJk/A+F6ekBDeZxFTBAtezxOqIQZsjvIFkYyZJBOARHoFBsZlX7aJg2wohpjHnqIudY9g+AnEDxCEtyMPEmUoPz6OzLNKm1GYQGVPkMGwS4g4FSwR0yYqxbkWof1pvzrZRsYNwNNbywLY6HnQShTS1S3jJEpKrJgh8MvywA1MwE+67y8JMkbcqLkgMiL0goyfwyCcUWucszecdyAcEM5b4q1hkwHDgp7VgJhiH1H1IlAiH333Nf1RrUs5EOaKZLIE1DwDMKzUJejboAZZAMCQ3n825hAQMnOHWeaXPiCCWgLHzRmwhYEaMn+rt/N2mCTur9Iuff7eK8AewM5k1SunOOuifoLBISDbpRRCccEgtfnnL1RsmTM3iCf/qeuDaolMQi8wdnCSyZ8JAhc7oNghv2c11XcNtDNQ0r4PSuKE+srcwQiKsgqMghGzTEhkHQLAs6YDw/YKXLYgm1AIBAGFFJMRV+BgGdx3YvCIpcgT44Uft1N+0VvG9CzhhDovqZFOqyYsBAQiBMAAskg/JSYUG1A8K1MQHb1lJchtjLNsnPf8u5y6TPRnoDgW7TSHgiuflHmmUHuMcFwIYEJZ9uJyAaKigJjFIVwRDV5k7WzJJlKXWcQ8LFdV00gfMiJkunCoWQ/5EQnpMgZBDeivPXiXoGA8qHL23MQTF+LFuWH6zOwUe+A4BoIyxw+3wYQznzR0lQahf/ArvEGAaHuZAMgJNGSO2Dm9/Pu0Pr9ajNQAYMAUZc/K3nJGoRbzsNhpScgGNtzmFvsnH8BBpV+Vgcb2/E6RHgCNOq5/tlAZgMJ8oRCLBSdPLuLkdUgGufocRMYEfMNn0C4tmwfg0A8TR1SUVf9x4BwKg4s+80ea6Be1PqT51lIeJBDKpxByANtdQYa+E/0+zeiOWywxnR6Ps+eGrAX6GpZDf22+9N9zYQWiQZVFXlyovSECtQiFXHSmdNmDEI46X7gM9JcO5hcXFqoPmQIUp9mYMxMaNcNFIopJJppkoOqeOTV6lvfCxJBsHUbDg8WDECEJti9JhA8CTpPeMTaoTi+dVPaDImAeQUCkK0EwQtuNyCgjLE9hWIN29c1z/ZYF0+9MRN6PkDjhPytihsZtg/nOEOJRSxx1fsGckYT6vfP1WXB4L1+14HXsKqqwRuQaNdYXBVHcf1UQJ1eHY1NwbAAob3hAnE5XrvnTTSwazxinIYcTLszVgbmuoYToEQ6cZMCXfih4Dr82eHjRQ8DpeOikQEE2CzD/UOkkq31OSCtxkp8aw4+n/dM5wkU31fZqZT27afqNQiQ6trC44sCcQ1CRw7harScIGep7loVyhR7tp3u/trTfHJeHF7JRpUn4R6oIKtz3O3cH89aUsKBRZWuo+schDg7g4/X+nAPp9bXOIwUAcxYY+cW/DIJzqsShFCAlGHBvkh9IcxLYvAea5Ay3iNnc8w/vPffPLsX7K5FngYBA4rBjgsxRkG75t1yGzKfHFEtGljg9Eo023sfmND6fPXGCWr/yJoTV4Ig2pVDGP9iJUAbgSDxHgu16Am5qGPa712OfgUBuS/Ptm56DLkdsSoK37w7C1HVvIuLWanfKSXa9lVp0tF4xoi3C1tjATJtTb8CAf5WPUbB3l6sBK5fgKDzyWrMQn42L0DI548j2NjhK4kQFiikGpA62hAPHIfWLwSGyNDbeDW9X5q4eFhKcPw1nQiBfWqnduyycGsQNCq3p+1uN7hafmsREzoZClmLK/LjR4EAfUVAHqbg+L6RunqzLuCAskbIXASPKf8+CAGDePniUWUNWyrDp88k+8kGBPgkFseEHRCMhZyHlSDA2Bor83EgqJChoMPB6cgb5K8lJHMBhQjDEgPPmodr0DJ7L62z3G0TtD9C/MIiXLGtcdp8m7tlZsoeCAYW8vHqGFs+XJJiZbI/rkGAL8kQ/Kb9AwdkE+JJSDOqEXYrZTEK/N13DZ/U2QHBuJ7Ob2oQLU1xFV60wWxAAKDmC8ofNUX+8myl8D4Fnd7DyEzoRdwWsTI1nn0XBMg/vL9KlKfZaGkgiLoDL51VCwa2qcd6uXN+CoJ1PRmXt1XIjSx3LWZiD6YCNet8FoEQVEuXYi7ec6xI0IWTvrAQAsH005tW2bsNijhPQTAJBMiUtcz3FfNrAkJfD+rIBP0ybu7qjdeEifQqSrsSzQTJeLjK/7CcWkrex9Z13SDXrzpJ3vVdvDzsOvdVvAscvkYOK4Zp8NAPmnRxki585/0wEALJ//wqHaQCoSM+PdENnGnoVi0MFOs3rAQJozred8tAOsTUGv7weTL4e7r/m/6kx/C+07kmx0fEK03RxSmGqfHwWpTELy2Rz+TI2CglW15vKNpthN6iyVLEUY4wOKS6cuqHb7GJ8hU0MT32ySiTmrc05yfTIsuoFQpCfjeOt9QHXIjzTx+zNSA2nBib1JanVpeUlmyE5T2WTDP0Atp/AQdkGALO3AbZAAAAAElFTkSuQmCC';
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/ui/ui.js ====================

/*
 * BLUE-BUTTON NEXT 2.0 FULL — Cinema Backdrop, Classic bb5 UI, Strict Series S/E Filtering,
 * Full RU/UK Localization & Premium Settings/Proxy/Info Modal.
 * Strict ES5.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var QUALITY_OPTIONS = ['all', '2160p', '1440p', '1080p', '720p', '480p', 'below_480', 'unknown'];

  var SOURCE_COLORS = {
    all:                   { short: 'Все',         dot: '#3b82f6' },
    lumio:                 { short: 'Lumio Free',  dot: '#6366f1' },
    onlinemod_rezka:       { short: 'HDrezka',     dot: '#f59e0b' },
    onlinemod_collaps:     { short: 'Collaps',     dot: '#06b6d4' },
    onlinemod_cdnvideohub: { short: 'CDNVideoHub', dot: '#10b981' },
    onlinemod_anilibria:   { short: 'AniLibria',   dot: '#ec4899' },
    fx_filmix:             { short: 'Filmix',      dot: '#8b5cf6' },
    uafresh_uaserials:     { short: 'UASerials',   dot: '#0ea5e9' },
    uafresh_uaflix:        { short: 'UAFlix',      dot: '#38bdf8' },
    uafresh_eneyida:       { short: 'Eneyida',     dot: '#eab308' },
    uafresh_uafilm:        { short: 'UAFilm',      dot: '#14b8a6' },
    uafresh_kinotron:      { short: 'Kinotron',    dot: '#f97316' },
    uafresh_anitube:       { short: 'AniTube',     dot: '#fb7185' },
    uafresh_animeua:       { short: 'AnimeUA',     dot: '#a855f7' },
    uafresh_uakino:        { short: 'UAKino.ax',   dot: '#38bdf8' },
    smotret24:             { short: 'Smotret24',   dot: '#f43f5e' },
    z01:                   { short: 'Z01 Online',  dot: '#22c55e' },
    wtch:                  { short: 'WTCH',        dot: '#3b82f6' },
    skaz:                  { short: 'Skaz.tv',     dot: '#c084fc' },
    arkmv:                 { short: 'ARKMV',       dot: '#fbbf24' },
    showwwy:               { short: 'Showwwy',     dot: '#64748b' },
    lvid:                  { short: 'L-VID',       dot: '#475569' },
    bwa_custom:            { short: 'BWA',         dot: '#0284c7' },
    uakino_api:            { short: 'UAKino',      dot: '#facc15' },
    gpbx:                  { short: 'GPBX',        dot: '#94a3b8' },
    lumavision:            { short: 'Luma Vision', dot: '#a78bfa' }
  };

  function tr(key) {
    return BB.I18n ? BB.I18n.t(key) : key;
  }

  function pad2(n) {
    var num = Number(n);
    if (isNaN(num) || num < 0) return '00';
    return num < 10 ? ('0' + num) : String(num);
  }

  function formatSE(season, episode) {
    return 'S' + pad2(season || 1) + 'E' + pad2(episode || 1);
  }

  function getSourceMeta(id, fallbackName) {
    if (SOURCE_COLORS[id]) return SOURCE_COLORS[id];
    // 2.7.1: installed plugins (harv_*) and other registered adapters show their own name, not the id
    if (!fallbackName && BB.SourceManager && typeof BB.SourceManager.get === 'function') {
      try {
        var reg = BB.SourceManager.get(id);
        if (reg && reg.name) fallbackName = String(reg.name).replace(/\s*\(плагин\)\s*$/, '');
      } catch (e) {}
    }
    return { short: fallbackName || id, dot: /^harv_/.test(String(id)) ? '#a855f7' : '#3b82f6' };
  }

  function resolveImageUrl(card, size) {
    if (!card) return '';
    var path = card.backdrop_path || card.poster_path || '';
    if (!path) return '';
    if (/^https?:\/\//i.test(path)) return path;
    var sz = size || 'w500';
    if (root.Lampa && root.Lampa.TMDB && typeof root.Lampa.TMDB.image === 'function') {
      try { return root.Lampa.TMDB.image('t/p/' + sz + path); } catch (e) {}
    }
    return 'https://image.tmdb.org/t/p/' + sz + (path.charAt(0) === '/' ? path : ('/' + path));
  }

  // 2.5.0: Element.scrollIntoView() is NOT used any more. On TV and in Lampa Desktop (Electron,
  // Platform.screen('tv') === true) Lampa.Scroll moves content with translate3d; scrollIntoView
  // additionally scrolled the overflow:hidden container natively, the two offsets added up and
  // the focused card ended up off-screen ("прокрутка не работает"). Vertical position is now
  // handled only by Lampa.Scroll.update(); horizontal drawers are adjusted via scrollLeft.
  function ensureHorizontalVisible(el) {
    try {
      var dom = el && el[0] ? el[0] : el;
      if (!dom || !dom.parentNode) return;
      var box = dom.parentNode;
      if (box.scrollWidth <= box.clientWidth + 1) return;
      var left = dom.offsetLeft - box.offsetLeft;
      var right = left + dom.offsetWidth;
      var pad = 24;
      if (left - pad < box.scrollLeft) box.scrollLeft = Math.max(0, left - pad);
      else if (right + pad > box.scrollLeft + box.clientWidth) box.scrollLeft = right + pad - box.clientWidth;
    } catch (e) {}
  }

  // Backward-compatible name (used by older code paths / tests)
  function scrollIntoViewSafe(el) { ensureHorizontalVisible(el); }

  var ENTER_CODES = { 13: true, 29443: true, 117: true, 65385: true };
  function isEnterKeyCode(kc) { return !!ENTER_CODES[kc]; }

  // Secret TV-remote sequence detector for hidden diagnostics:
  //   Back -> Back -> Up -> Down -> Left -> Right -> OK
  // Rules (2.5.0):
  //  - a single Back is delayed by doubleBackMs and then performs the normal Back;
  //  - Back+Back with no Up within armWaitMs performs the normal Back (double Back never "hangs");
  //  - while armed, arrows are consumed (no accidental navigation) and must follow the exact order;
  //  - a wrong key right after Back+Back performs the normal Back; a wrong key later just resets;
  //  - the whole sequence must be finished within expireMs of the last correct key.
  function createSecretComboDetector(onUnlock, onNormalBack, opts) {
    var o = opts || {};
    var seq = ['back', 'back', 'up', 'down', 'left', 'right', 'ok'];
    var doubleBackMs = Number(o.doubleBackMs || 450);
    var armWaitMs = Number(o.armWaitMs || 1500);
    var expireMs = Number(o.expireMs || 4000);
    var idx = 0;
    var backTimer = null;
    var stepTimer = null;

    function clearTimers() {
      if (backTimer) { clearTimeout(backTimer); backTimer = null; }
      if (stepTimer) { clearTimeout(stepTimer); stepTimer = null; }
    }

    function reset() {
      clearTimers();
      idx = 0;
    }

    function normalBack() {
      reset();
      if (typeof onNormalBack === 'function') onNormalBack();
    }

    function armStep(ms, exitOnTimeout) {
      if (stepTimer) clearTimeout(stepTimer);
      stepTimer = setTimeout(function () {
        stepTimer = null;
        if (exitOnTimeout) normalBack();
        else idx = 0;
      }, ms);
    }

    function push(action) {
      var key = String(action || '').toLowerCase();
      if (key === 'back') {
        if (idx === 0) {
          idx = 1;
          backTimer = setTimeout(function () { backTimer = null; normalBack(); }, doubleBackMs);
          return { matched: false, armed: false, pendingBack: true, consumed: true };
        }
        if (idx === 1) {
          if (backTimer) { clearTimeout(backTimer); backTimer = null; }
          idx = 2;
          armStep(armWaitMs, true);
          return { matched: false, armed: true, pendingBack: false, consumed: true };
        }
        normalBack();
        return { matched: false, armed: false, pendingBack: false, consumed: true };
      }

      if (idx < 2) return { matched: false, armed: false, pendingBack: idx === 1, consumed: false };

      if (key === seq[idx]) {
        idx++;
        if (idx >= seq.length) {
          reset();
          if (typeof onUnlock === 'function') onUnlock();
          return { matched: true, armed: false, pendingBack: false, consumed: true };
        }
        armStep(expireMs, false);
        return { matched: false, armed: true, pendingBack: false, consumed: true };
      }

      if (idx === 2) {
        normalBack();
        return { matched: false, armed: false, pendingBack: false, consumed: true };
      }
      reset();
      return { matched: false, armed: false, pendingBack: false, consumed: false };
    }

    return {
      push: push,
      reset: reset,
      destroy: clearTimers,
      isAwaitingOk: function () { return idx === seq.length - 1; },
      isArmed: function () { return idx >= 2; },
      isPendingBack: function () { return idx === 1; }
    };
  }

  // Pure helper exposed for unit testing: strictly filters items by source, season, episode, quality, voice
  // and sorts episodes numerically (season ASC, episode ASC, then qualityRank DESC)
  function filterAndSortItems(allItems, filter, isSerial) {
    var list = Array.isArray(allItems) ? allItems : [];
    var f = filter || {};
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it) continue;
      if (f.sourceId && f.sourceId !== 'all' && it.sourceId !== f.sourceId) continue;
      if (isSerial) {
        if (f.season && f.season !== 'all' && resolveItemSeason(it) !== Number(f.season)) continue;
        if (f.episode && f.episode !== 'all' && resolveItemEpisode(it) !== Number(f.episode)) continue;
      }
      if (f.quality && f.quality !== 'all') {
        var targetBucket = f.quality === '4K' ? '2160p'
          : (f.quality === '2K' ? '1440p'
          : (f.quality === 'below_480' || f.quality === 'unknown' ? f.quality : BB.Utils.normalizeQuality(f.quality).bucket));
        var itemBucket = it.qualityBucket || BB.Utils.normalizeQuality(it.quality || it.rawQuality || '').bucket;
        if (itemBucket !== targetBucket) continue;
      }
      if (f.voice && f.voice !== 'all' && (it.voice || 'Default') !== f.voice) continue;
      out.push(it);
    }
    if (isSerial) {
      out.sort(function (a, b) {
        var sa = Number(a.season || 0), sb = Number(b.season || 0);
        if (sa !== sb) return sa - sb;
        var ea = Number(a.episode || 0), eb = Number(b.episode || 0);
        if (ea !== eb) return ea - eb;
        return Number(b.qualityRank || 0) - Number(a.qualityRank || 0);
      });
    }
    return out;
  }

  // Pure helper exposed for unit testing: collects voices STRICTLY for the active season & episode!
  function getVoicesForCurrentSelection(allItems, filter, isSerial) {
    var scoped = filterAndSortItems(allItems, {
      sourceId: filter && filter.sourceId || 'all',
      season: filter && filter.season || 'all',
      episode: filter && filter.episode || 'all',
      quality: 'all',
      voice: 'all'
    }, isSerial);
    var seen = {};
    var voices = ['all'];
    for (var i = 0; i < scoped.length; i++) {
      var v = scoped[i].voice || 'Default';
      if (!seen[v]) { seen[v] = true; voices.push(v); }
    }
    return voices;
  }


  function resolveItemSeason(it) {
    if (!it) return null;
    if (BB.Utils && typeof BB.Utils.normalizeSeasonNumber === 'function') {
      return BB.Utils.normalizeSeasonNumber(it.season, it.seasonName || it.title || '');
    }
    var n = Number(it.season);
    return (!isNaN(n) && n >= 1 && n <= 200) ? Math.floor(n) : null;
  }

  function resolveItemEpisode(it) {
    if (!it) return null;
    if (BB.Utils && typeof BB.Utils.normalizeEpisodeNumber === 'function') {
      return BB.Utils.normalizeEpisodeNumber(it.episode, it.episodeName || it.title || '');
    }
    var n = Number(it.episode);
    return (!isNaN(n) && n >= 1 && n <= 9999) ? Math.floor(n) : null;
  }

  // Strictly normalizes, deduplicates across all sources, and sorts seasons numerically ascending (1, 2, 3, ...).
  // Never fabricates seasons absent from source data and never drops unique episodes or voices.
  function getNormalizedSeasons(allItems) {
    var list = Array.isArray(allItems) ? allItems : [];
    var bySeason = {};
    var seasonNums = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it || it.mediaType !== 'tv') continue;
      var sNum = resolveItemSeason(it);
      if (sNum === null) continue;
      if (!bySeason[sNum]) {
        bySeason[sNum] = {
          season: sNum,
          sourceSet: {},
          sourceCount: 0,
          episodeSet: {},
          episodeCount: 0,
          variantCount: 0
        };
        seasonNums.push(sNum);
      }
      var entry = bySeason[sNum];
      entry.variantCount++;
      var sid = it.sourceId || 'unknown';
      if (!entry.sourceSet[sid]) {
        entry.sourceSet[sid] = true;
        entry.sourceCount++;
      }
      var eNum = resolveItemEpisode(it);
      if (eNum !== null && !entry.episodeSet[eNum]) {
        entry.episodeSet[eNum] = true;
        entry.episodeCount++;
      }
    }
    seasonNums.sort(function (a, b) { return a - b; });
    var out = [];
    for (var k = 0; k < seasonNums.length; k++) {
      var info = bySeason[seasonNums[k]];
      out.push({
        season: info.season,
        sourceCount: info.sourceCount,
        episodeCount: info.episodeCount,
        variantCount: info.variantCount
      });
    }
    return out;
  }

  // Groups parent adapters that have >=1 episode for the selected season (1 entry per parent sourceId).
  // Never shows sources with 0 episodes for the selected season and never substitutes episodes from another season.
  function buildSeriesSourceTiles(allItems, seasonNum) {
    var list = Array.isArray(allItems) ? allItems : [];
    var targetSeason = (seasonNum && seasonNum !== 'all')
      ? (BB.Utils && BB.Utils.normalizeSeasonNumber ? BB.Utils.normalizeSeasonNumber(seasonNum) : Number(seasonNum))
      : null;
    var bySrc = {};
    var order = [];
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it || it.mediaType !== 'tv') continue;
      var sNum = resolveItemSeason(it);
      if (targetSeason !== null && sNum !== targetSeason) continue;
      var eNum = resolveItemEpisode(it);
      if (eNum === null) continue;
      var sid = it.sourceId || 'unknown';
      if (!bySrc[sid]) {
        var ad = BB.SourceManager && BB.SourceManager.get(sid);
        var meta = getSourceMeta(sid, ad ? ad.name : it.sourceName);
        var displayName = meta.short || (ad ? ad.name : (it.sourceName || sid));
        bySrc[sid] = {
          sourceId: sid,
          name: displayName,
          fullName: ad ? ad.name : (it.sourceName || displayName),
          dot: meta.dot,
          episodeSet: {},
          episodeCount: 0,
          variantCount: 0
        };
        order.push(sid);
      }
      bySrc[sid].variantCount++;
      var epKey = String(eNum);
      if (!bySrc[sid].episodeSet[epKey]) {
        bySrc[sid].episodeSet[epKey] = true;
        bySrc[sid].episodeCount++;
      }
    }
    var out = [];
    for (var k = 0; k < order.length; k++) {
      if (bySrc[order[k]].episodeCount > 0) out.push(bySrc[order[k]]);
    }
    out.sort(function (a, b) {
      if (b.episodeCount !== a.episodeCount) return b.episodeCount - a.episodeCount;
      return b.variantCount - a.variantCount;
    });
    return out;
  }

  // Groups all variants (voices & qualities) of each episode STRICTLY for a single selected source & season.
  // Never mixes episodes from different sources or substitutes another season.
  function groupEpisodesForSource(allItems, seasonNum, sourceId, filter) {
    if (!sourceId || sourceId === 'all') return [];
    var targetSeason = (seasonNum && seasonNum !== 'all')
      ? (BB.Utils && BB.Utils.normalizeSeasonNumber ? BB.Utils.normalizeSeasonNumber(seasonNum) : Number(seasonNum))
      : null;
    if (targetSeason === null) return [];

    var scoped = filterAndSortItems(allItems, {
      sourceId: sourceId,
      season: targetSeason,
      episode: (filter && filter.episode) || 'all',
      quality: (filter && filter.quality) || 'all',
      voice: (filter && filter.voice) || 'all'
    }, true);
    var map = {};
    var groups = [];
    for (var i = 0; i < scoped.length; i++) {
      var it = scoped[i];
      var sNum = resolveItemSeason(it);
      var eNum = resolveItemEpisode(it);
      if (sNum !== targetSeason || eNum === null) continue;
      var key = sNum + ':' + eNum;
      if (!map[key]) {
        map[key] = {
          season: sNum,
          episode: eNum,
          seLabel: formatSE(sNum, eNum),
          sourceId: it.sourceId,
          sourceName: it.sourceName,
          bestItem: it,
          variants: []
        };
        groups.push(map[key]);
      }
      map[key].variants.push(it);
      if (Number(it.qualityRank || 0) > Number(map[key].bestItem.qualityRank || 0)) {
        map[key].bestItem = it;
      }
    }
    groups.sort(function (a, b) {
      if (a.season !== b.season) return a.season - b.season;
      return a.episode - b.episode;
    });
    return groups;
  }

  function getDistinctSortedNumbers(items, field, filterSeason, filterSourceId) {
    var list = Array.isArray(items) ? items : [];
    var seen = {};
    var nums = [];
    var targetSeason = (filterSeason && filterSeason !== 'all')
      ? (BB.Utils && BB.Utils.normalizeSeasonNumber ? BB.Utils.normalizeSeasonNumber(filterSeason) : Number(filterSeason))
      : null;
    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it) continue;
      if (filterSourceId && filterSourceId !== 'all' && it.sourceId !== filterSourceId) continue;
      if (targetSeason !== null && resolveItemSeason(it) !== targetSeason) continue;
      var n = (field === 'season') ? resolveItemSeason(it) : ((field === 'episode') ? resolveItemEpisode(it) : Number(it[field]));
      if (n !== null && !isNaN(n) && n > 0 && !seen[n]) {
        seen[n] = true;
        nums.push(n);
      }
    }
    nums.sort(function (a, b) { return a - b; });
    return nums;
  }

  // Strictly isolated per-source series tree:
  // sourceId -> seasons (ASC) -> episodes (ASC, with source episodeTitle) -> variants (voice & real quality)
  // NEVER merges seasons or episodes across different sources.
  function buildSeriesSourceTree(allItems) {
    var list = Array.isArray(allItems) ? allItems : [];
    var bySrc = {};
    var srcOrder = [];

    for (var i = 0; i < list.length; i++) {
      var it = list[i];
      if (!it || it.mediaType !== 'tv') continue;
      var sNum = resolveItemSeason(it);
      var eNum = resolveItemEpisode(it);
      if (sNum === null || eNum === null) continue;

      var sid = it.sourceId || 'unknown';
      if (!bySrc[sid]) {
        var ad = BB.SourceManager && BB.SourceManager.get(sid);
        var meta = getSourceMeta(sid, ad ? ad.name : it.sourceName);
        bySrc[sid] = {
          sourceId: sid,
          name: meta.short || (ad ? ad.name : (it.sourceName || sid)),
          fullName: ad ? ad.name : (it.sourceName || sid),
          dot: meta.dot,
          seasonsMap: {},
          seasonNums: [],
          seasonCount: 0,
          episodeCount: 0,
          variantCount: 0
        };
        srcOrder.push(sid);
      }

      var srcNode = bySrc[sid];
      if (!srcNode.seasonsMap[sNum]) {
        srcNode.seasonsMap[sNum] = {
          season: sNum,
          sourceId: sid,
          sourceName: srcNode.name,
          episodesMap: {},
          episodeNums: [],
          episodeCount: 0,
          variantCount: 0
        };
        srcNode.seasonNums.push(sNum);
      }

      var seasonNode = srcNode.seasonsMap[sNum];
      if (!seasonNode.episodesMap[eNum]) {
        seasonNode.episodesMap[eNum] = {
          season: sNum,
          episode: eNum,
          seLabel: formatSE(sNum, eNum),
          episodeTitle: BB.Utils.trim(it.episodeTitle || ''),
          sourceId: sid,
          sourceName: srcNode.name,
          bestItem: it,
          variantKeys: {},
          variants: []
        };
        seasonNode.episodeNums.push(eNum);
        seasonNode.episodeCount++;
        srcNode.episodeCount++;
      }

      var epNode = seasonNode.episodesMap[eNum];
      if (!epNode.episodeTitle && it.episodeTitle) {
        epNode.episodeTitle = BB.Utils.trim(it.episodeTitle);
      }

      var vKey = [
        String(it.voice || 'Default').toLowerCase(),
        String(it.qualityBucket || it.quality || 'unknown'),
        String(it.url || it.resolveUrl || it.id || '')
      ].join('|');
      if (!epNode.variantKeys[vKey]) {
        epNode.variantKeys[vKey] = true;
        epNode.variants.push(it);
        seasonNode.variantCount++;
        srcNode.variantCount++;
        if (Number(it.qualityRank || 0) > Number(epNode.bestItem.qualityRank || 0)) {
          epNode.bestItem = it;
        }
      }
    }

    var folders = [];
    var byId = {};
    for (var sIdx = 0; sIdx < srcOrder.length; sIdx++) {
      var sn = bySrc[srcOrder[sIdx]];
      sn.seasonNums.sort(function (a, b) { return a - b; });
      var seasonsOut = [];
      for (var k = 0; k < sn.seasonNums.length; k++) {
        var sObj = sn.seasonsMap[sn.seasonNums[k]];
        sObj.episodeNums.sort(function (a, b) { return a - b; });
        var epsOut = [];
        for (var eIdx = 0; eIdx < sObj.episodeNums.length; eIdx++) {
          var eObj = sObj.episodesMap[sObj.episodeNums[eIdx]];
          eObj.variants.sort(function (a, b) {
            var qa = Number(a.qualityRank || 0), qb = Number(b.qualityRank || 0);
            if (qb !== qa) return qb - qa;
            return String(a.voice || '').localeCompare(String(b.voice || ''));
          });
          epsOut.push({
            season: eObj.season,
            episode: eObj.episode,
            seLabel: eObj.seLabel,
            episodeTitle: eObj.episodeTitle,
            sourceId: eObj.sourceId,
            sourceName: eObj.sourceName,
            bestItem: eObj.bestItem,
            variants: eObj.variants
          });
        }
        seasonsOut.push({
          season: sObj.season,
          sourceId: sObj.sourceId,
          sourceName: sObj.sourceName,
          episodeCount: sObj.episodeCount,
          variantCount: sObj.variantCount,
          episodes: epsOut
        });
      }
      var folderObj = {
        sourceId: sn.sourceId,
        name: sn.name,
        fullName: sn.fullName,
        dot: sn.dot,
        seasonCount: seasonsOut.length,
        episodeCount: sn.episodeCount,
        variantCount: sn.variantCount,
        seasons: seasonsOut
      };
      if (folderObj.seasonCount > 0 && folderObj.episodeCount > 0) {
        folders.push(folderObj);
        byId[folderObj.sourceId] = folderObj;
      }
    }

    folders.sort(function (a, b) {
      if (b.episodeCount !== a.episodeCount) return b.episodeCount - a.episodeCount;
      if (b.seasonCount !== a.seasonCount) return b.seasonCount - a.seasonCount;
      return b.variantCount - a.variantCount;
    });

    return { list: folders, byId: byId };
  }

  function getSeriesSourceFolders(allItems) {
    return buildSeriesSourceTree(allItems).list;
  }

  function getSeasonsForSource(allItems, sourceId) {
    if (!sourceId) return [];
    var tree = buildSeriesSourceTree(allItems);
    var folder = tree.byId[sourceId];
    return folder ? folder.seasons : [];
  }

  function getEpisodesForSourceSeason(allItems, sourceId, seasonNum) {
    var seasons = getSeasonsForSource(allItems, sourceId);
    var targetS = Number(seasonNum);
    for (var i = 0; i < seasons.length; i++) {
      if (seasons[i].season === targetS) return seasons[i].episodes;
    }
    return [];
  }

  function getVariantsForSourceEpisode(allItems, sourceId, seasonNum, episodeNum, filter) {
    var eps = getEpisodesForSourceSeason(allItems, sourceId, seasonNum);
    var targetE = Number(episodeNum);
    var rawVars = [];
    for (var i = 0; i < eps.length; i++) {
      if (eps[i].episode === targetE) { rawVars = eps[i].variants; break; }
    }
    if (!filter) return rawVars.slice();
    var out = [];
    for (var j = 0; j < rawVars.length; j++) {
      var v = rawVars[j];
      if (filter.quality && filter.quality !== 'all') {
        var targetBucket = filter.quality === '4K' ? '2160p'
          : (filter.quality === '2K' ? '1440p'
          : (filter.quality === 'below_480' || filter.quality === 'unknown' ? filter.quality : BB.Utils.normalizeQuality(filter.quality).bucket));
        var itemBucket = v.qualityBucket || BB.Utils.normalizeQuality(v.quality || v.rawQuality || '').bucket;
        if (itemBucket !== targetBucket) continue;
      }
      if (filter.voice && filter.voice !== 'all' && (v.voice || 'Default') !== filter.voice) continue;
      out.push(v);
    }
    return out;
  }

  function injectStyles() {
    if (typeof document === 'undefined') return;
    var legacyIds = ['bb5-css', 'bb5-classic-css', 'bb5-cinema-css', 'bb8-styles', 'bb81-styles', 'bb811-tile-styles', 'bb9-minimal-styles', 'bb9-splash-styles', 'bb20-cinema-css'];
    for (var i = 0; i < legacyIds.length; i++) {
      var oldEl = document.getElementById(legacyIds[i]);
      if (oldEl && oldEl.parentNode) oldEl.parentNode.removeChild(oldEl);
    }
    if (document.getElementById('bb28-css')) return;

    // 2.8.0 design: one calm dark surface, compact rows instead of big identical poster cards,
    // poster + live search status in the header, filter chips, clear focus for the TV remote.
    var css = [
      '.bb5-shell{position:relative;min-height:100vh;overflow:hidden;background:#0a0d14;color:#eef1f6}',
      '.bb5-backdrop{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:#0a0d14}',
      '.bb5-backdrop__img{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;filter:blur(28px) brightness(.32) saturate(1.2);opacity:0;transition:opacity .4s ease}',
      '.bb5-backdrop__img--ready{opacity:1}',
      '.bb5-backdrop__vignette{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,13,20,.35) 0%,rgba(10,13,20,.86) 42%,#0a0d14 100%)}',

      // loader (only until the first variants arrive)
      '.bb5-loader{position:relative;z-index:2;min-height:80vh;display:flex;align-items:center;justify-content:center;padding:2em;transition:opacity .2s ease}',
      '.bb5-loader--fade{opacity:0;pointer-events:none}',
      '.bb5-loader__box{width:34em;max-width:90vw;text-align:center}',
      '.bb5-loader__logo{height:2.2em;width:auto;max-width:60vw;object-fit:contain;filter:drop-shadow(0 0 10px rgba(59,130,246,.6));animation:bb5Pulse 2.2s ease-in-out infinite}',
      '.bb5-loader__sub{margin-top:.5em;font-size:.72em;font-weight:800;letter-spacing:.22em;color:#7aa7ff;text-transform:uppercase}',
      '.bb5-loader__movie{margin-top:.9em;font-size:1.7em;font-weight:800;color:#fff;line-height:1.2}',
      '.bb5-loader__track{position:relative;height:.36em;border-radius:1em;background:rgba(255,255,255,.1);overflow:hidden;margin:1.3em 0 .8em}',
      '.bb5-loader__bar{position:absolute;top:0;left:0;height:100%;width:4%;border-radius:1em;background:linear-gradient(90deg,#3b82f6,#60a5fa);transition:width .35s ease}',
      '.bb5-loader__shine{position:absolute;top:0;height:100%;width:30%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:bb5Slide 1.3s ease-in-out infinite}',
      '.bb5-loader__stat{font-size:.95em;color:#c7cfdc}',
      '.bb5-loader__stat b{color:#fff;font-weight:800}',
      '.bb5-loader__list{margin-top:1.1em;display:flex;flex-wrap:wrap;justify-content:center;gap:.35em}',
      '.bb5-loader__src{padding:.2em .6em;border-radius:2em;background:rgba(255,255,255,.06);font-size:.74em;color:#9aa6b8;white-space:nowrap}',
      '.bb5-loader__src--ok{background:rgba(34,197,94,.16);color:#bbf7d0}',
      '.bb5-loader__src--run{background:rgba(59,130,246,.18);color:#bfdbfe}',
      '.bb5-loader__src--err{opacity:.45}',
      '.bb5-loader__src--part{background:rgba(245,158,11,.16);color:#fde68a}',
      '.bb5-loader__actions{margin-top:1.2em;display:flex;gap:.6em;justify-content:center}',

      // page + header
      '.bb5-page{position:relative;z-index:2;padding:1.5em 2.4em 3em;animation:bb5Fade .25s ease}',
      '.bb5-hero{display:flex;align-items:flex-end;gap:1.4em;margin-bottom:1.1em}',
      '.bb5-hero__poster{flex:0 0 6.2em;width:6.2em;height:9.3em;border-radius:.7em;overflow:hidden;background:rgba(255,255,255,.06);box-shadow:0 .8em 2em rgba(0,0,0,.55)}',
      '.bb5-hero__poster img{width:100%;height:100%;object-fit:cover;display:block}',
      '.bb5-hero__info{min-width:0;flex:1 1 auto}',
      '.bb5-hero__brand{font-size:.7em;font-weight:800;letter-spacing:.2em;color:#7aa7ff;text-transform:uppercase}',
      '.bb5-hero__brand span{opacity:.55;margin-left:.4em}',
      '.bb5-hero__title{margin-top:.2em;font-size:2.1em;font-weight:800;line-height:1.1;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.bb5-hero__meta{margin-top:.45em;display:flex;flex-wrap:wrap;gap:.45em;font-size:.86em}',
      '.bb5-hero__meta span{padding:.15em .6em;border-radius:.4em;background:rgba(255,255,255,.08);color:#c7cfdc}',
      '.bb5-status{margin-top:.75em;font-size:.88em;color:#aeb8c8;display:flex;align-items:center;gap:.55em;flex-wrap:wrap}',
      '.bb5-status b{color:#fff;font-weight:800}',
      '.bb5-status__dot{width:.55em;height:.55em;border-radius:50%;background:#22c55e;flex:0 0 auto}',
      '.bb5-status__dot--run{background:#60a5fa;animation:bb5Blink 1s ease-in-out infinite}',
      '.bb5-status__track{flex:0 0 10em;height:.25em;border-radius:1em;background:rgba(255,255,255,.1);overflow:hidden}',
      '.bb5-status__bar{height:100%;border-radius:1em;background:#3b82f6;transition:width .35s ease}',
      '.bb5-notes:empty{display:none}',
      '.bb5-note{margin:0 0 .7em;padding:.5em .85em;border-radius:.6em;background:rgba(245,158,11,.1);color:#fcd9a0;font-size:.8em}',

      // toolbar chips
      '.bb5-bar{display:flex;flex-wrap:wrap;gap:.5em;margin:0 0 1em;align-items:center}',
      '.bb5-chip,.bb5-btn{display:inline-flex;align-items:center;gap:.45em;padding:.5em 1em;border-radius:2em;background:rgba(255,255,255,.08);color:#e6eaf1;font-weight:600;font-size:.9em;cursor:pointer;white-space:nowrap;transition:transform .12s ease,background .12s ease}',
      '.bb5-chip svg{width:1.05em;height:1.05em;flex:0 0 auto}',
      '.bb5-chip__k{opacity:.65;font-weight:600}',
      '.bb5-chip__v{font-weight:800}',
      '.bb5-chip--on{background:rgba(59,130,246,.22);color:#dbe7ff}',
      '.bb5-chip--accent,.bb5-btn--primary{background:#2563eb;color:#fff}',
      '.bb5-btn--active{background:rgba(255,255,255,.9);color:#0b1020}',
      '.bb5-chip.focus,.bb5-chip:hover,.bb5-btn.focus,.bb5-btn:hover{background:#fff;color:#0b1020;transform:scale(1.04)}',
      '.bb5-chip.focus .bb5-chip__k,.bb5-chip:hover .bb5-chip__k{opacity:.7}',
      '.bb5-crumb{padding:.5em .95em;border-radius:2em;background:rgba(59,130,246,.14);color:#bcd3ff;font-size:.86em;font-weight:700;white-space:nowrap}',

      // list of variants
      '.bb5-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.45em .6em}',
      '@media(max-width:1100px){.bb5-grid{grid-template-columns:1fr}}',
      '.bb5-grid>.bb5-sec,.bb5-grid>.bb5-tiles,.bb5-grid>.bb5-empty{grid-column:1/-1}',
      '.bb5-sec{display:flex;align-items:center;gap:.6em;margin:.9em 0 .25em;font-size:.82em;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#8d9ab0}',
      '.bb5-sec:first-child{margin-top:0}',
      '.bb5-sec b{padding:.05em .5em;border-radius:1em;background:rgba(255,255,255,.08);color:#c7cfdc}',
      '.bb5-row{display:flex;align-items:center;gap:.9em;padding:.6em .9em;border-radius:.8em;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.05);cursor:pointer;transition:transform .12s ease,background .12s ease}',
      '.bb5-row.focus,.bb5-row:hover{background:#fff;color:#0b1020;border-color:#fff;transform:scale(1.01);box-shadow:0 .6em 1.6em rgba(0,0,0,.45)}',
      '.bb5-q{flex:0 0 3.6em;text-align:center;padding:.38em 0;border-radius:.5em;font-size:.82em;font-weight:900;letter-spacing:.02em;background:rgba(148,163,184,.2);color:#e2e8f0}',
      '.bb5-q--4k{background:linear-gradient(135deg,#7c3aed,#2563eb);color:#fff}',
      '.bb5-q--2k{background:#4f46e5;color:#fff}',
      '.bb5-q--fhd{background:#2563eb;color:#fff}',
      '.bb5-q--hd{background:#0e7490;color:#fff}',
      '.bb5-q--sd{background:#a16207;color:#fff}',
      '.bb5-row__body{min-width:0;flex:1 1 auto}',
      '.bb5-row__title{font-size:1.02em;font-weight:700;line-height:1.25;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.bb5-row__sub{margin-top:.2em;font-size:.8em;opacity:.68;display:flex;align-items:center;gap:.4em;white-space:nowrap;overflow:hidden}',
      '.bb5-dot{width:.5em;height:.5em;border-radius:50%;flex:0 0 auto}',
      '.bb5-row__tags{display:flex;gap:.35em;flex:0 0 auto}',
      '.bb5-tag{padding:.18em .5em;border-radius:.35em;background:rgba(255,255,255,.08);font-size:.72em;font-weight:800;opacity:.85}',
      '.bb5-row.focus .bb5-tag,.bb5-row:hover .bb5-tag{background:rgba(11,16,32,.08)}',
      '.bb5-row__go{flex:0 0 auto;width:2.1em;height:2.1em;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.06);opacity:.55}',
      '.bb5-row__go svg{width:.95em;height:.95em}',
      '.bb5-row.focus .bb5-row__go,.bb5-row:hover .bb5-row__go{background:#2563eb;color:#fff;opacity:1}',
      '.bb5-ico{flex:0 0 2.4em;width:2.4em;height:2.4em;border-radius:.6em;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.07)}',
      '.bb5-ico svg{width:1.2em;height:1.2em}',
      '.bb5-ep{flex:0 0 3.6em;text-align:center;font-size:.9em;font-weight:900;opacity:.9}',

      // 2.8.1: source tiles (films) — a row above the list, as before 2.8.0
      '.bb5-src-drawer{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:.55em;padding:.2em .15em .8em;margin:-.2em 0 .6em;scrollbar-width:none}',
      '.bb5-src-drawer::-webkit-scrollbar{display:none}',
      '.bb5-src-tile{flex:0 0 auto;display:inline-flex;align-items:center;gap:.6em;padding:.55em .9em;border-radius:.75em;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08);color:#e6eaf1;font-size:.88em;font-weight:700;cursor:pointer;white-space:nowrap;transition:transform .12s ease,background .12s ease}',
      '.bb5-src-tile__ico{width:1.7em;height:1.7em;border-radius:.45em;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.07)}',
      '.bb5-src-tile__ico svg{width:1em;height:1em}',
      '.bb5-src-tile--active{background:#2563eb;border-color:#60a5fa;color:#fff}',
      '.bb5-src-tile--wait{opacity:.55}',
      '.bb5-src-tile.focus,.bb5-src-tile:hover{background:#fff;color:#0b1020;border-color:#fff;transform:scale(1.05)}',
      '.bb5-src-tile .bb5-src-cnt{background:rgba(0,0,0,.28)}',
      '.bb5-src-tile.focus .bb5-src-cnt,.bb5-src-tile:hover .bb5-src-cnt{background:rgba(11,16,32,.1)}',

      // 2.8.1: series source folders as tiles with a coloured folder icon, as before 2.8.0
      '.bb5-folders{display:grid;grid-template-columns:repeat(auto-fill,minmax(15em,1fr));gap:.8em}',
      '.bb5-grid>.bb5-folders{grid-column:1/-1}',
      '.bb5-folder{display:flex;flex-direction:column;justify-content:space-between;min-height:7.6em;padding:1em 1.1em;border-radius:.9em;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);cursor:pointer;transition:transform .14s ease,background .14s ease}',
      '.bb5-folder.focus,.bb5-folder:hover{background:#fff;color:#0b1020;border-color:#fff;transform:scale(1.04);box-shadow:0 .8em 2em rgba(0,0,0,.5)}',
      '.bb5-folder__top{display:flex;align-items:center;justify-content:space-between;gap:.6em}',
      '.bb5-folder__icon{width:2.4em;height:2.4em;border-radius:.6em;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.08)}',
      '.bb5-folder__icon svg{width:1.35em;height:1.35em}',
      '.bb5-folder__title{margin-top:.75em;font-size:1.08em;font-weight:800;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.bb5-folder__meta{margin-top:.3em;font-size:.82em;opacity:.7;font-weight:600}',

      // 2.8.2: the poster cards of 2.7.x are back (owner: "плиточки старі віднови"), 4 per row
      '.bb5-cards{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.15em;margin:.1em 0 .4em}',
      '@media(max-width:1280px){.bb5-cards{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '@media(max-width:860px){.bb5-cards{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '@media(max-width:540px){.bb5-cards{grid-template-columns:1fr}}',
      '.bb5-card{border-radius:.9em;overflow:hidden;background:rgba(15,23,42,.72);border:1px solid rgba(255,255,255,.12);cursor:pointer;transition:transform .16s ease,border-color .16s ease}',
      '.bb5-card.focus,.bb5-card:hover{transform:scale(1.028);border-color:#fff;box-shadow:0 12px 28px rgba(0,0,0,.55),0 0 0 .18em rgba(96,165,250,.9);background:rgba(30,41,59,.88)}',
      '.bb5-card__poster{position:relative;width:100%;padding-top:56.25%;background:linear-gradient(135deg,#18233a 0%,#0f172a 100%);overflow:hidden}',
      '.bb5-card__img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;opacity:.88}',
      '.bb5-card__shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,12,22,.12) 0%,rgba(8,12,22,.72) 100%)}',
      '.bb5-card__play{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:3.2em;height:3.2em;border-radius:50%;background:rgba(15,23,42,.72);border:2px solid rgba(255,255,255,.88);color:#fff;display:flex;align-items:center;justify-content:center;transition:transform .16s ease,background .16s ease}',
      '.bb5-card__play svg{width:1.4em;height:1.4em;margin-left:.15em}',
      '.bb5-card.focus .bb5-card__play,.bb5-card:hover .bb5-card__play{background:#2563eb;border-color:#fff;transform:translate(-50%,-50%) scale(1.1)}',
      '.bb5-card__epnum{position:absolute;top:.55em;left:.65em;padding:.18em .55em;border-radius:.4em;background:rgba(0,0,0,.74);font-size:.82em;font-weight:800;color:#fff}',
      '.bb5-card__qbadge{position:absolute;top:.55em;right:.65em;padding:.2em .55em;border-radius:.4em;background:rgba(16,185,129,.92);color:#042f2e;font-size:.8em;font-weight:800}',
      '.bb5-card__qbadge--4k{background:rgba(37,99,235,.95);color:#fff}',
      '.bb5-card__qbadge--hd{background:rgba(14,165,233,.92);color:#082f49}',
      '.bb5-card__qbadge--sd{background:rgba(245,158,11,.92);color:#451a03}',
      '.bb5-card__srcbadge{position:absolute;bottom:.55em;right:.65em;padding:.2em .6em;border-radius:.4em;background:rgba(15,23,42,.85);border:1px solid rgba(255,255,255,.18);font-size:.76em;font-weight:600;color:#e2e8f0}',
      '.bb5-card__body{padding:.78em .9em .88em}',
      '.bb5-card__title{font-size:1.02em;font-weight:700;line-height:1.28;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.bb5-card__sub{margin-top:.32em;font-size:.84em;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.bb5-card__src{margin-top:.24em;font-size:.78em;opacity:.68;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',

      // season tiles
      '.bb5-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.5em,1fr));gap:.6em}',
      '.bb5-tile{padding:.9em 1em;border-radius:.8em;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.06);cursor:pointer;transition:transform .12s ease,background .12s ease}',
      '.bb5-tile.focus,.bb5-tile:hover{background:#fff;color:#0b1020;transform:scale(1.04)}',
      '.bb5-tile__t{font-size:1.05em;font-weight:800}',
      '.bb5-tile__s{margin-top:.25em;font-size:.8em;opacity:.65}',
      '.bb5-empty{padding:1.6em;border-radius:.8em;background:rgba(255,255,255,.04);text-align:center;color:#aeb8c8}',

      // modals (settings, sources, plugins)
      '.bb5-set-wrap{padding:.4em;display:flex;flex-direction:column;gap:.8em}',
      '.bb5-set-card{padding:1em 1.1em;border-radius:.9em;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.07)}',
      '.bb5-set-head{font-size:.8em;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#7aa7ff;margin-bottom:.7em}',
      '.bb5-set-row{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5em;padding:.45em 0;border-bottom:1px solid rgba(255,255,255,.06);font-size:.9em}',
      '.bb5-set-row:last-child{border-bottom:none}',
      '.bb5-set-val{color:#fff;font-weight:700}',
      '.bb5-set-note{margin-top:.5em;font-size:.8em;opacity:.65;line-height:1.4}',
      '.bb5-var-row{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:.75em 1em;border-radius:.75em;background:rgba(255,255,255,.05);cursor:pointer}',
      '.bb5-var-row.focus,.bb5-var-row:hover{background:#fff;color:#0b1020}',
      '.bb5-var-row__main{min-width:0;flex:1 1 auto}',
      '.bb5-var-row__top{font-size:1em;font-weight:700;display:flex;flex-wrap:wrap;gap:.5em;align-items:center}',
      '.bb5-var-row__sub{margin-top:.2em;font-size:.8em;opacity:.7}',
      '.bb5-var-list{display:flex;flex-direction:column;gap:.45em}',
      '.bb5-src-dot{width:.55em;height:.55em;border-radius:50%;flex:0 0 auto;display:inline-block}',
      '.bb5-src-cnt{padding:.1em .45em;border-radius:.45em;background:rgba(0,0,0,.3);font-size:.86em;font-weight:800}',

      // the button on the film card
      '.button--bb3{background:rgba(37,99,235,.3)!important}',
      '.button--bb3.focus,.button--bb3:hover{background:#2563eb!important;color:#fff!important}',

      '@keyframes bb5Fade{from{opacity:0;transform:translateY(.3em)}to{opacity:1;transform:none}}',
      '@keyframes bb5Slide{0%{left:-30%}100%{left:100%}}',
      '@keyframes bb5Pulse{0%,100%{opacity:.9}50%{opacity:1}}',
      '@keyframes bb5Blink{0%,100%{opacity:1}50%{opacity:.35}}'
    ];

    var st = document.createElement('style');
    st.id = 'bb28-css';
    st.textContent = css.join('\n');
    document.head.appendChild(st);
  }

  function isDesktopApp() {
    try {
      if (root.Lampa && root.Lampa.Platform && typeof root.Lampa.Platform.is === 'function') {
        return root.Lampa.Platform.is('electron') || root.Lampa.Platform.is('nw');
      }
    } catch (e) {}
    return /electron/i.test(String((root.navigator && root.navigator.userAgent) || ''));
  }

  function qualityBadgeClass(rank) {
    if (rank >= 2160) return 'bb5-card__qbadge bb5-card__qbadge--4k';
    if (rank >= 1080) return 'bb5-card__qbadge';
    if (rank >= 720) return 'bb5-card__qbadge bb5-card__qbadge--hd';
    return 'bb5-card__qbadge bb5-card__qbadge--sd';
  }

  function testNetworkConnection(onResult) {
    var t0 = Date.now();
    var proxyMode = BB.Storage.get('proxy_mode', BB.DEFAULTS.proxyMode);
    var useProxy = proxyMode === 'custom' && !!BB.Utils.trim(BB.Storage.get('cors_proxy', ''));
    var probeUrl = 'https://beta.mitsu.tv/api/lite/events?life=false&id=27205&title=Inception&year=2010&serial=0';

    BB.Http.getJSON(probeUrl, { timeout: 6000, useProxy: useProxy }, function () {
      var ms = Date.now() - t0;
      onResult({ ok: true, status: tr('conn_ok') + ' (HTTP 200, ' + ms + ' ms)' });
    }, function (err) {
      var msg = tr('conn_fail');
      if (err && err.code === BB.STATUS.CORS_ERROR) msg = tr('conn_cors');
      else if (err && err.code === BB.STATUS.TIMEOUT) msg = tr('conn_timeout');
      else if (err && err.status) msg = tr('conn_fail') + ' (HTTP ' + err.status + ')';
      onResult({ ok: false, status: msg });
    });
  }

  function AggregatorComponent(object) {
    var $ = root.$;
    var scroll = new root.Lampa.Scroll({ mask: true, over: true });
    var shellEl = $('<div class="bb5-shell"></div>');
    var backdropEl = $('<div class="bb5-backdrop"></div>');
    var loaderEl = $('<div class="bb5-loader"></div>');
    var pageEl = $('<div class="bb5-page" style="display:none;"></div>');

    var headEl = $('<div class="bb5-head"></div>');
    var statusEl = $('<div class="bb5-status"></div>');
    var barEl = $('<div class="bb5-bar"></div>');
    var srcDrawerEl = $('<div class="bb5-src-drawer" style="display:none;"></div>');
    var gridEl = $('<div class="bb5-grid"></div>');

    var seriesSrcRowEl = $('<div class="bb5-src-drawer" style="display:none;"></div>');
    var notesEl = $('<div class="bb5-notes"></div>');
    pageEl
      .append(headEl)
      .append(statusEl)
      .append(notesEl)
      .append(barEl)
      .append(srcDrawerEl)
      .append(seriesSrcRowEl)
      .append(gridEl);

    shellEl.append(backdropEl).append(loaderEl).append(pageEl);

    var card = (object && object.movie) || {};
    var backdropHigh = resolveImageUrl(card, 'w780');
    var cardThumbUrl = resolveImageUrl(card, 'w500');
    var session = null;
    var sourcesDrawerOpen = false;
    var activeFilter = { sourceId: 'all', season: 'all', episode: 'all', quality: 'all', voice: 'all' };
    var seriesNav = { level: 'sources', sourceId: null, season: null, episode: null };
    var resultsRevealed = false;
    var loaderFocusDone = false;
    var activeSessionId = '';
    var destroyed = false;
    // 2.8.0: automatic reveal + live list
    var revealTimer = null;
    var lastRenderedCount = 0;   // variants in the list as it is drawn now
    var searchStartedAt = 0;
    var searchFinishedAt = 0;

    function initBackdrop() {
      backdropEl.empty();
      if (backdropHigh) {
        var img = $('<img class="bb5-backdrop__img" decoding="async" loading="eager" alt=""/>');
        img.on('load', function () { img.addClass('bb5-backdrop__img--ready'); });
        img.attr('src', backdropHigh);
        if (img[0] && img[0].complete) img.addClass('bb5-backdrop__img--ready');
        backdropEl.append(img);
      }
      backdropEl.append('<div class="bb5-backdrop__vignette"></div>');
    }

    var secretCombo = createSecretComboDetector(
      function () {
        if (BB.Diagnostics && typeof BB.Diagnostics.openModal === 'function') {
          BB.Diagnostics.openModal();
        }
      },
      function () {
        if (destroyed) return;
        if (session) session.cancel();
        if (root.Lampa && root.Lampa.Activity) root.Lampa.Activity.backward();
      }
    );

    // OK/Enter handling for the secret combination.
    // Lampa fires Controller.enter() on KEYUP and only when the keyup event is not
    // defaultPrevented (core/keypad.js). 2.4.0 listened to keydown, so after the combination the
    // following keyup still "pressed" the focused button (e.g. Retry). Now the keyup itself is
    // captured on window (runs before Lampa's bubbling window listener) and cancelled.
    var suppressEnterUntil = 0;

    function onGlobalKeyUp(ev) {
      if (destroyed || !ev) return;
      var kc = ev.keyCode || ev.which;
      if (!isEnterKeyCode(kc)) return;
      if (secretCombo.isAwaitingOk()) {
        var r = secretCombo.push('ok');
        if (r && r.matched) {
          suppressEnterUntil = Date.now() + 600;
          if (typeof ev.preventDefault === 'function') ev.preventDefault();
          if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
          else if (typeof ev.stopPropagation === 'function') ev.stopPropagation();
        }
      } else if (secretCombo.isArmed()) {
        secretCombo.reset();
      }
    }

    function onGlobalKeyDown(ev) {
      // While OK is awaited, stop Lampa's long-press timer from treating it as "long enter"
      if (destroyed || !ev || !secretCombo.isAwaitingOk()) return;
      var kc = ev.keyCode || ev.which;
      if (isEnterKeyCode(kc) && typeof ev.preventDefault === 'function') ev.preventDefault();
    }

    function bindTvFocus(el) {
      if (!el || typeof el.on !== 'function' || el.data('bb5-focus-bound')) return el;
      el.data('bb5-focus-bound', true);
      el.on('hover:focus', function () {
        rememberFocus();
        try {
          if (scroll && typeof scroll.update === 'function') scroll.update(el, true);
        } catch (e) {}
        ensureHorizontalVisible(el);
      });
      return el;
    }

    function wrapAction(fn) {
      return function () {
        if (Date.now() < suppressEnterUntil) return;
        if (secretCombo.isAwaitingOk()) {
          // Mouse click / touch (no keyup) completing the combination
          var r = secretCombo.push('ok');
          if (r && r.matched) return;
        }
        return fn.apply(this, arguments);
      };
    }

    // Index of the focused .selector inside this component (used to restore focus after a re-render)
    var lastFocusIndex = 0;
    function rememberFocus() {
      try {
        var all = scroll.render().find('.selector');
        var idx = all.index(scroll.render().find('.selector.focus').first());
        if (idx >= 0) lastFocusIndex = idx;
      } catch (e) {}
    }

    // focusFirst=true  -> focus the first element (new screen / new level)
    // focusFirst=false -> keep the user's position: the element with the same index after a
    //                     re-render (2.4.0 only called collectionSet, leaving focus on a removed
    //                     element, so the remote "stopped working" after changing a filter)
    function syncController(focusFirst) {
      try {
        if (!root.Lampa || !root.Lampa.Controller || typeof root.Lampa.Controller.collectionSet !== 'function') return;
        if (typeof root.Lampa.Controller.enabled === 'function') {
          var en = root.Lampa.Controller.enabled();
          if (en && en.name && en.name !== 'content') {
            // Only one case is taken over: Lampa.Select calls onSelect AFTER it closed itself and
            // does not return control to the caller. Menu/head/modal/an OPEN select keep the remote.
            if (en.name !== 'select') return;
            var selectOpen = !!(root.$ && root.$('body').hasClass('selectbox--open'));
            if (selectOpen) return;
            if (!scroll.render().closest('body').length) return; // our activity is not on screen
            root.Lampa.Controller.toggle('content');
          }
        }
        root.Lampa.Controller.collectionSet(scroll.render());
        if (typeof root.Lampa.Controller.collectionFocus !== 'function') return;
        var all = scroll.render().find('.selector');
        if (!all.length) return;
        var target = focusFirst ? all[0] : (all[Math.min(lastFocusIndex, all.length - 1)] || all[0]);
        root.Lampa.Controller.collectionFocus(target, scroll.render());
      } catch (e) {}
    }

    function loaderSourceClass(state) {
      if (state === BB.STATUS.SUCCESS) return 'bb5-loader__src bb5-loader__src--ok';
      if (state === BB.STATUS.PARTIAL) return 'bb5-loader__src bb5-loader__src--part';
      if (state === 'LOADING') return 'bb5-loader__src bb5-loader__src--run';
      if (state === 'QUEUED') return 'bb5-loader__src';
      return 'bb5-loader__src bb5-loader__src--err';
    }

    // Counts of the current search: sources taking part, finished, with results
    function searchProgress() {
      var statuses = session ? session.getStatuses() : {};
      var total = 0, done = 0, withItems = 0;
      for (var k in statuses) {
        if (!Object.prototype.hasOwnProperty.call(statuses, k)) continue;
        var st = statuses[k];
        if (!st || st.state === BB.STATUS.DISABLED || st.state === BB.STATUS.SKIPPED) continue;
        total++;
        if (st.state !== 'LOADING' && st.state !== 'QUEUED') done++;
        if (st.count > 0) withItems++;
      }
      return { total: total, done: done, withItems: withItems, items: session ? session.getItems().length : 0, statuses: statuses };
    }

    function ui(ru, uk) { return BB.I18n && BB.I18n.getLang && BB.I18n.getLang() === 'uk' ? uk : ru; }

    // Shown only until the first variants arrive (2.8.0: the list then opens by itself)
    function renderLoader() {
      if (destroyed) return;
      var title = BB.Utils.escapeHtml(card.title || card.name || '');
      var year = BB.Utils.extractYear(card);
      var logoSrc = (BB.ASSETS && BB.ASSETS.ANDRPROD_LOGO) || '';
      var pr = searchProgress();
      var chips = '';
      for (var k in pr.statuses) {
        if (!Object.prototype.hasOwnProperty.call(pr.statuses, k)) continue;
        var st = pr.statuses[k];
        if (!st || st.state === BB.STATUS.DISABLED || st.state === BB.STATUS.SKIPPED) continue;
        var meta = getSourceMeta(st.id, st.name);
        var stTxt = (st.state === BB.STATUS.SUCCESS || st.state === BB.STATUS.PARTIAL) ? String(st.count || 0) : (st.state === 'LOADING' || st.state === 'QUEUED' ? '…' : '—');
        chips += '<span class="' + loaderSourceClass(st.state) + '">' + BB.Utils.escapeHtml(meta.short) + ' ' + BB.Utils.escapeHtml(stTxt) + '</span>';
      }
      var pct = pr.total ? Math.max(4, Math.round(pr.done * 100 / pr.total)) : 4;
      var statHtml = BB.Utils.escapeHtml(ui('Проверено', 'Перевірено')) + ' <b>' + pr.done + '</b> ' + BB.Utils.escapeHtml(ui('из', 'з')) + ' <b>' + pr.total + '</b> · ' +
        BB.Utils.escapeHtml(ui('найдено', 'знайдено')) + ' <b>' + pr.items + '</b>';

      // Skeleton is built once per search; later calls only update text, so the remote focus on
      // the "show now" button is never destroyed by a re-render.
      if (!loaderEl.find('.bb5-loader__box').length) {
        loaderEl.removeClass('bb5-loader--fade').show().html(
          '<div class="bb5-loader__box">' +
            (logoSrc ? '<img class="bb5-loader__logo" src="' + logoSrc + '" alt="ANDRPROD"/>' : '') +
            '<div class="bb5-loader__sub">BLUE-BUTTON NEXT</div>' +
            '<div class="bb5-loader__movie">' + title + (year ? ' (' + year + ')' : '') + '</div>' +
            '<div class="bb5-loader__track"><div class="bb5-loader__bar"></div><div class="bb5-loader__shine"></div></div>' +
            '<div class="bb5-loader__stat"></div>' +
            '<div class="bb5-loader__list"></div>' +
            '<div class="bb5-loader__actions"></div>' +
          '</div>'
        );
      }
      loaderEl.removeClass('bb5-loader--fade').show();
      loaderEl.find('.bb5-loader__bar').css('width', pct + '%');
      loaderEl.find('.bb5-loader__stat').html(statHtml);
      loaderEl.find('.bb5-loader__list').html(chips);
      pageEl.hide();

      var actions = loaderEl.find('.bb5-loader__actions');
      var showNow = actions.find('.bb5-show-now');
      if (pr.items > 0) {
        if (!showNow.length) {
          showNow = $('<div class="bb5-btn bb5-btn--primary selector bb5-show-now"></div>');
          bindTvFocus(showNow);
          showNow.on('hover:enter click', wrapAction(function () { revealResults(true); }));
          actions.append(showNow);
          if (!loaderFocusDone) {
            loaderFocusDone = true;
            syncController(true);
          }
        }
        showNow.text(tr('btn_show_now') + ' (' + pr.items + ')');
      }
    }


    function openEpisodeVariantsModal(epGroup, allSourceItems) {
      if (!epGroup || !epGroup.variants || !epGroup.variants.length) return;
      if (epGroup.variants.length === 1 || !root.Lampa || !root.Lampa.Modal) {
        var single = epGroup.variants[0];
        if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(tr('launching') + ': ' + single.sourceName + ' (' + single.quality + ')');
        BB.PlayerManager.play(single, allSourceItems, session.query, function () {}, function (err) {
          if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(tr('play_error') + ': ' + (err && err.message || 'unknown'));
        });
        return;
      }
      var wrap = $('<div class="bb5-set-wrap"></div>');
      for (var i = 0; i < epGroup.variants.length; i++) {
        (function (vItem) {
          var row = $(
            '<div class="bb5-var-row selector">' +
              '<div class="bb5-var-row__main">' +
                '<div class="bb5-var-row__top">' + BB.Utils.escapeHtml((vItem.voice || 'Default') + ' · ' + vItem.quality) + '</div>' +
                '<div class="bb5-var-row__sub">' + BB.Utils.escapeHtml(vItem.sourceName + ' · ' + (vItem.format || 'hls').toUpperCase() + ' · ' + (vItem.language || 'ru').toUpperCase()) + '</div>' +
              '</div>' +
              '<span class="bb5-btn bb5-btn--primary">' + BB.Utils.escapeHtml(vItem.quality) + '</span>' +
            '</div>'
          );
          row.on('hover:enter click', function () {
            root.Lampa.Modal.close();
            if (root.Lampa.Noty) root.Lampa.Noty.show(tr('launching') + ': ' + vItem.sourceName + ' (' + vItem.quality + ')');
            BB.PlayerManager.play(vItem, allSourceItems, session.query, function () {}, function (err) {
              if (root.Lampa.Noty) root.Lampa.Noty.show(tr('play_error') + ': ' + (err && err.message || 'unknown'));
            });
          });
          wrap.append(row);
        })(epGroup.variants[i]);
      }
      root.Lampa.Modal.open({
        title: epGroup.seLabel + ' — ' + tr('variants_title'),
        html: wrap,
        size: 'medium',
        onBack: function () {
          root.Lampa.Modal.close();
          if (root.Lampa.Controller) root.Lampa.Controller.toggle('content');
        }
      });
    }

    function stepBackSeries() {
      if (seriesNav.level === 'variants') {
        seriesNav.level = 'episodes';
        seriesNav.episode = null;
        activeFilter.quality = 'all';
        activeFilter.voice = 'all';
        renderAllVisible();
        syncController(true);
        return true;
      }
      if (seriesNav.level === 'episodes') {
        seriesNav.level = 'seasons';
        seriesNav.season = null;
        seriesNav.episode = null;
        renderAllVisible();
        syncController(true);
        return true;
      }
      if (seriesNav.level === 'seasons') {
        seriesNav.level = 'sources';
        seriesNav.sourceId = null;
        seriesNav.season = null;
        seriesNav.episode = null;
        renderAllVisible();
        syncController(true);
        return true;
      }
      return false;
    }

    function renderSeriesSourceRow() {
      // Series now uses dedicated 4-level isolated source folder navigation in gridEl
      seriesSrcRowEl.hide().empty();
    }

    function renderAllVisible() {
      rememberFocus();
      lastRenderedCount = session ? session.getItems().length : 0; // the whole list is drawn now
      renderHead();
      renderSeriesSourceRow();
      renderStatus();
      renderBar();
      renderSourcesDrawer();
      renderGrid();
      pageEl.find('.selector').each(function () { bindTvFocus($(this)); });
    }

    function revealResults(instant) {
      if (destroyed || resultsRevealed) return;
      resultsRevealed = true;
      clearTimeout(revealTimer);
      renderAllVisible();
      lastRenderedCount = session ? session.getItems().length : 0;

      if (instant) {
        loaderEl.hide().empty();
        pageEl.show();
        syncController(true);
        return;
      }
      loaderEl.addClass('bb5-loader--fade');
      setTimeout(function () {
        if (destroyed) return;
        loaderEl.hide().empty();
        pageEl.show();
        syncController(true);
      }, 200);
    }

    function posterUrl() {
      var path = card.poster_path || card.img || '';
      if (!path) return '';
      if (/^https?:\/\//i.test(path)) return path;
      if (root.Lampa && root.Lampa.TMDB && typeof root.Lampa.TMDB.image === 'function') {
        try { return root.Lampa.TMDB.image('t/p/w300' + path); } catch (e) {}
      }
      return 'https://image.tmdb.org/t/p/w300' + (path.charAt(0) === '/' ? path : '/' + path);
    }

    function renderHead() {
      var title = BB.Utils.escapeHtml(card.title || card.name || 'BLUE-BUTTON NEXT');
      var year = BB.Utils.extractYear(card);
      var isSerial = session ? session.query.isSerial : (BB.Utils.detectMediaType(card) === 'tv');
      var poster = posterUrl();
      var rating = Number(card.vote_average || 0);
      var meta = '';
      if (year) meta += '<span>' + BB.Utils.escapeHtml(String(year)) + '</span>';
      meta += '<span>' + BB.Utils.escapeHtml(isSerial ? tr('tv') : tr('movie')) + '</span>';
      if (rating > 0) meta += '<span>★ ' + rating.toFixed(1) + '</span>';
      if (isSerial && card.number_of_seasons) meta += '<span>' + BB.Utils.escapeHtml(card.number_of_seasons + ' ' + tr('seasons_short')) + '</span>';

      headEl.attr('class', 'bb5-hero').html(
        (poster ? '<div class="bb5-hero__poster"><img src="' + BB.Utils.escapeHtml(poster) + '" alt="" decoding="async"/></div>' : '') +
        '<div class="bb5-hero__info">' +
          '<div class="bb5-hero__brand">BLUE-BUTTON NEXT<span>' + BB.Utils.escapeHtml(BB.VERSION) + '</span></div>' +
          '<div class="bb5-hero__title">' + title + '</div>' +
          '<div class="bb5-hero__meta">' + meta + '</div>' +
        '</div>'
      );
      headEl.find('.bb5-hero__info').append(statusEl);
    }

    function plural(n, one, few, many) {
      var a = Math.abs(n) % 100, b = a % 10;
      if (a > 10 && a < 20) return many;
      if (b > 1 && b < 5) return few;
      if (b === 1) return one;
      return many;
    }

    function renderStatus() {
      var pr = searchProgress();
      var running = !!(session && !session.isFinished());
      var isSerial = !!(session && session.query.isSerial);
      var shown = isSerial ? pr.items : filterAndSortItems(session ? session.getItems() : [], activeFilter, false).length;
      var html;
      if (running) {
        var pct = pr.total ? Math.round(pr.done * 100 / pr.total) : 0;
        html = '<span class="bb5-status__dot bb5-status__dot--run"></span>' +
          '<span>' + BB.Utils.escapeHtml(ui('Ищем', 'Шукаємо')) + ' · <b>' + pr.done + '</b> ' + BB.Utils.escapeHtml(ui('из', 'з')) + ' <b>' + pr.total + '</b> ' + BB.Utils.escapeHtml(ui('источников', 'джерел')) +
          ' · ' + BB.Utils.escapeHtml(ui('найдено', 'знайдено')) + ' <b>' + pr.items + '</b></span>' +
          '<span class="bb5-status__track"><span class="bb5-status__bar" style="display:block;width:' + pct + '%"></span></span>';
      } else {
        var secs = searchStartedAt ? Math.max(1, Math.round(((searchFinishedAt || Date.now()) - searchStartedAt) / 1000)) : 0;
        html = '<span class="bb5-status__dot"></span>' +
          '<span><b>' + pr.items + '</b> ' + BB.Utils.escapeHtml(plural(pr.items, ui('вариант', 'варіант'), ui('варианта', 'варіанти'), ui('вариантов', 'варіантів'))) +
          ' · <b>' + pr.withItems + '</b> ' + BB.Utils.escapeHtml(plural(pr.withItems, ui('источник', 'джерело'), ui('источника', 'джерела'), ui('источников', 'джерел'))) +
          (secs && !(session && session.isFromCache()) ? ' · ' + secs + ' ' + BB.Utils.escapeHtml(ui('с', 'с')) : '') +
          (session && session.isFromCache() ? ' · ' + BB.Utils.escapeHtml(tr('from_cache')) : '') + '</span>';
      }
      if (!isSerial && shown !== pr.items) html += '<span>· ' + BB.Utils.escapeHtml(ui('показано', 'показано')) + ' <b>' + shown + '</b></span>';
      statusEl.html(html);

      var notes = '';
      var partialCount = 0, corsCount = 0;
      for (var ks in pr.statuses) {
        if (!Object.prototype.hasOwnProperty.call(pr.statuses, ks) || !pr.statuses[ks]) continue;
        if (pr.statuses[ks].partial) partialCount++;
        if (pr.statuses[ks].state === BB.STATUS.CORS_ERROR) corsCount++;
      }
      if (!running && partialCount) notes += '<div class="bb5-note">' + BB.Utils.escapeHtml(tr('note_partial').replace('{n}', partialCount)) + '</div>';
      if (corsCount && isDesktopApp()) notes += '<div class="bb5-note">' + BB.Utils.escapeHtml(tr('note_desktop_cors').replace('{n}', corsCount)) + '</div>';
      notesEl.html(notes);
    }


    function openSeasonSelector() {
      var items = session ? session.getItems() : [];
      var seasons = getNormalizedSeasons(items);
      var opts = [];
      for (var i = 0; i < seasons.length; i++) {
        var sInfo = seasons[i];
        var metaSuffix = sInfo.episodeCount > 0
          ? (' (' + sInfo.sourceCount + ' ' + tr('sources_short') + ' · ' + sInfo.episodeCount + ' ' + tr('episodes_short') + ')')
          : '';
        opts.push({
          title: tr('season_n') + ' ' + sInfo.season + metaSuffix,
          value: sInfo.season,
          selected: Number(activeFilter.season) === sInfo.season
        });
      }
      if (!opts.length || !root.Lampa || !root.Lampa.Select) return;
      root.Lampa.Select.show({
        title: tr('btn_season'),
        items: opts,
        onSelect: function (a) {
          activeFilter.season = a.value;
          activeFilter.episode = 'all';
          activeFilter.voice = 'all';
          var seasonTiles = buildSeriesSourceTiles(items, activeFilter.season);
          var keepSrc = false;
          for (var t = 0; t < seasonTiles.length; t++) {
            if (seasonTiles[t].sourceId === activeFilter.sourceId) { keepSrc = true; break; }
          }
          if (!keepSrc) activeFilter.sourceId = seasonTiles.length ? seasonTiles[0].sourceId : '';
          renderAllVisible();
          syncController(false);
        },
        onBack: function () { if (root.Lampa.Controller) root.Lampa.Controller.toggle('content'); }
      });
    }

    function openSeriesSourceSelector() {
      var items = session ? session.getItems() : [];
      var tiles = buildSeriesSourceTiles(items, activeFilter.season);
      if (!tiles.length) {
        if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(tr('no_sources_for_season'));
        return;
      }
      var opts = [];
      for (var i = 0; i < tiles.length; i++) {
        var tInfo = tiles[i];
        opts.push({
          title: tInfo.name + ' — ' + tInfo.episodeCount + ' ' + tr('episodes_short'),
          value: tInfo.sourceId,
          selected: activeFilter.sourceId === tInfo.sourceId
        });
      }
      if (!root.Lampa || !root.Lampa.Select) return;
      var modalTitle = tr('choose_source_title') + (activeFilter.season !== 'all' ? (' · ' + tr('season_n') + ' ' + activeFilter.season) : '');
      root.Lampa.Select.show({
        title: modalTitle,
        items: opts,
        onSelect: function (a) {
          activeFilter.sourceId = a.value;
          activeFilter.episode = 'all';
          activeFilter.voice = 'all';
          renderAllVisible();
          syncController(false);
        },
        onBack: function () { if (root.Lampa.Controller) root.Lampa.Controller.toggle('content'); }
      });
    }

    function openEpisodeSelector() {
      var items = session ? session.getItems() : [];
      var episodes = getDistinctSortedNumbers(items, 'episode', activeFilter.season, activeFilter.sourceId);
      var opts = [{ title: tr('all_episodes'), value: 'all', selected: activeFilter.episode === 'all' }];
      for (var i = 0; i < episodes.length; i++) {
        var epLabel = activeFilter.season !== 'all'
          ? (formatSE(activeFilter.season, episodes[i]) + ' — ' + tr('episode_n') + ' ' + episodes[i])
          : (tr('episode_n') + ' ' + episodes[i]);
        opts.push({ title: epLabel, value: episodes[i], selected: Number(activeFilter.episode) === episodes[i] });
      }
      if (!root.Lampa || !root.Lampa.Select) return;
      root.Lampa.Select.show({
        title: tr('btn_episode'),
        items: opts,
        onSelect: function (a) {
          activeFilter.episode = a.value;
          activeFilter.voice = 'all'; // Reset voice so voices match ONLY this episode!
          renderAllVisible();
          syncController(false);
        },
        onBack: function () { if (root.Lampa.Controller) root.Lampa.Controller.toggle('content'); }
      });
    }

    function openQualitySelector() {
      var list = [];
      function qualityLabelForOption(q) {
        if (q === 'all') return tr('all_qualities');
        if (q === '2160p') return '4K (2160p)';
        if (q === '1440p') return '2K (1440p)';
        if (q === '1080p') return '1080p (Full HD)';
        if (q === '720p') return '720p (HD)';
        if (q === '480p') return '480p (SD)';
        if (q === 'below_480') return tr('q_below_480');
        if (q === 'unknown') return tr('q_unknown');
        return q;
      }
      var isSerial = !!(session && session.query.isSerial);
      var allowedBuckets = null;
      if (isSerial && seriesNav.level === 'variants') {
        allowedBuckets = { all: true };
        var epVars = getVariantsForSourceEpisode(session ? session.getItems() : [], seriesNav.sourceId, seriesNav.season, seriesNav.episode, null);
        for (var vi = 0; vi < epVars.length; vi++) {
          var b = epVars[vi].qualityBucket || BB.Utils.normalizeQuality(epVars[vi].quality || epVars[vi].rawQuality || '').bucket;
          allowedBuckets[b] = true;
        }
      }
      for (var i = 0; i < QUALITY_OPTIONS.length; i++) {
        var q = QUALITY_OPTIONS[i];
        if (allowedBuckets && !allowedBuckets[q]) continue;
        list.push({ title: qualityLabelForOption(q), value: q, selected: activeFilter.quality === q });
      }
      if (!root.Lampa || !root.Lampa.Select) return;
      root.Lampa.Select.show({
        title: tr('btn_quality'),
        items: list,
        onSelect: function (a) {
          activeFilter.quality = a.value;
          renderAllVisible();
          syncController(false);
        },
        onBack: function () { if (root.Lampa.Controller) root.Lampa.Controller.toggle('content'); }
      });
    }

    function openVoiceSelector() {
      var isSerial = !!(session && session.query.isSerial);
      var voices;
      if (isSerial && seriesNav.level === 'variants') {
        var epVars = getVariantsForSourceEpisode(session ? session.getItems() : [], seriesNav.sourceId, seriesNav.season, seriesNav.episode, null);
        var seenV = {};
        voices = ['all'];
        for (var vi = 0; vi < epVars.length; vi++) {
          var vName = epVars[vi].voice || 'Default';
          if (!seenV[vName]) { seenV[vName] = true; voices.push(vName); }
        }
      } else {
        voices = getVoicesForCurrentSelection(session ? session.getItems() : [], activeFilter, isSerial);
      }
      var list = [];
      for (var j = 0; j < voices.length; j++) {
        list.push({ title: voices[j] === 'all' ? tr('all_voices') : voices[j], value: voices[j], selected: activeFilter.voice === voices[j] });
      }
      if (!root.Lampa || !root.Lampa.Select) return;
      root.Lampa.Select.show({
        title: tr('btn_voice'),
        items: list,
        onSelect: function (a) {
          activeFilter.voice = a.value;
          renderAllVisible();
          syncController(false);
        },
        onBack: function () { if (root.Lampa.Controller) root.Lampa.Controller.toggle('content'); }
      });
    }

    // ---------------------------------------------------------------- 2.8.0 toolbar + list
    var ICON = {
      play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
      next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
      back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>',
      retry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
      gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
      folder: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>',
      plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>'
    };

    function qInfo(item) {
      var r = Number(item && item.qualityRank || 0);
      if (!r && item && item.quality) { var m = /(\d{3,4})/.exec(String(item.quality)); if (m) r = Number(m[1]); else if (/4k|uhd/i.test(item.quality)) r = 2160; }
      if (r >= 2160) return { key: '4k', cls: 'bb5-q bb5-q--4k', txt: '4K', sec: '4K · 2160p', order: 6 };
      if (r >= 1440) return { key: '2k', cls: 'bb5-q bb5-q--2k', txt: '2K', sec: '2K · 1440p', order: 5 };
      if (r >= 1080) return { key: 'fhd', cls: 'bb5-q bb5-q--fhd', txt: '1080', sec: 'Full HD · 1080p', order: 4 };
      if (r >= 720) return { key: 'hd', cls: 'bb5-q bb5-q--hd', txt: '720', sec: 'HD · 720p', order: 3 };
      if (r > 0) return { key: 'sd', cls: 'bb5-q bb5-q--sd', txt: String(r), sec: 'SD · ' + r + 'p', order: 2 };
      return { key: 'unk', cls: 'bb5-q', txt: '?', sec: ui('Качество не указано', 'Якість не вказана'), order: 1 };
    }

    function voiceText(item) {
      var v = String(item && item.voice || '').trim();
      return (!v || v === 'Default') ? ui('Озвучка не указана', 'Озвучення не вказане') : v;
    }

    function sourceText(name) {
      // "Онлайн Мод [Filmix]" -> "Онлайн Мод · Filmix"
      return String(name || '').replace(/\s*\(плагин\)\s*/g, ' ').replace(/\s*\[([^\]]+)\]\s*$/, ' · $1').replace(/\s{2,}/g, ' ').trim();
    }

    function playItem(item, list) {
      if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(tr('launching') + ': ' + sourceText(item.sourceName) + ' (' + qInfo(item).txt + ')');
      BB.PlayerManager.play(item, list, session.query, function () {}, function (err) {
        if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(tr('play_error') + ': ' + (err && err.message || 'unknown'));
      });
    }

    // One variant: [quality] voice / source · balancer · format  [lang] (▶)
    function variantRow(item, list, leftHtml) {
      var q = qInfo(item);
      var lang = String(item.language || '').toUpperCase();
      var row = $(
        '<div class="bb5-row selector">' +
          (leftHtml || '<div class="' + q.cls + '">' + BB.Utils.escapeHtml(q.txt) + '</div>') +
          '<div class="bb5-row__body">' +
            '<div class="bb5-row__title"></div>' +
            '<div class="bb5-row__sub"><span class="bb5-dot" style="background:' + getSourceMeta(item.sourceId).dot + '"></span><span class="bb5-row__src"></span></div>' +
          '</div>' +
          '<div class="bb5-row__tags">' +
            (leftHtml ? '<span class="bb5-tag">' + BB.Utils.escapeHtml(q.txt) + '</span>' : '') +
            (lang ? '<span class="bb5-tag">' + BB.Utils.escapeHtml(lang) + '</span>' : '') +
          '</div>' +
          '<div class="bb5-row__go">' + ICON.play + '</div>' +
        '</div>'
      );
      row.find('.bb5-row__title').text(voiceText(item));
      row.find('.bb5-row__src').text(sourceText(item.sourceName) + ' · ' + String(item.format || 'hls').toUpperCase() + (item.releaseTag ? ' · ' + item.releaseTag : ''));
      bindTvFocus(row);
      row.on('hover:enter click', wrapAction(function () { playItem(item, list); }));
      return row;
    }

    // 2.8.2: poster card of 2.7.x — picture of the film, ▶, quality badge, source badge,
    // then title / voice · format / source · quality · language
    function cardBadgeClass(q) {
      if (q.key === '4k') return 'bb5-card__qbadge bb5-card__qbadge--4k';
      if (q.key === '2k' || q.key === 'fhd') return 'bb5-card__qbadge';
      if (q.key === 'hd') return 'bb5-card__qbadge bb5-card__qbadge--hd';
      return 'bb5-card__qbadge bb5-card__qbadge--sd';
    }

    function posterCard(item, list, opts) {
      var o = opts || {};
      var q = qInfo(item);
      var qText = q.key === 'unk' ? tr('q_unknown') : (item.quality && item.quality !== 'Unknown' ? item.quality : q.txt);
      var lang = String(item.language || 'ru').toUpperCase();
      var el = $(
        '<div class="bb5-card selector">' +
          '<div class="bb5-card__poster">' +
            (cardThumbUrl ? '<img class="bb5-card__img" loading="lazy" decoding="async" src="' + BB.Utils.escapeHtml(cardThumbUrl) + '" alt=""/>' : '') +
            '<div class="bb5-card__shade"></div>' +
            '<div class="bb5-card__play">' + ICON.play + '</div>' +
            (o.epLabel ? '<div class="bb5-card__epnum"></div>' : '') +
            '<div class="' + cardBadgeClass(q) + '"></div>' +
            '<div class="bb5-card__srcbadge"></div>' +
          '</div>' +
          '<div class="bb5-card__body">' +
            '<div class="bb5-card__title"></div>' +
            '<div class="bb5-card__sub"></div>' +
            '<div class="bb5-card__src"></div>' +
          '</div>' +
        '</div>'
      );
      if (o.epLabel) el.find('.bb5-card__epnum').text(o.epLabel);
      el.find('.bb5-card__qbadge').text(qText);
      el.find('.bb5-card__srcbadge').text(sourceText(item.sourceName));
      el.find('.bb5-card__title').text(o.title || card.title || card.name || item.title || '');
      el.find('.bb5-card__sub').text(o.sub || (voiceText(item) + ' · ' + String(item.format || 'hls').toUpperCase()));
      el.find('.bb5-card__src').text(o.src || (sourceText(item.sourceName) + ' · ' + qText + ' · ' + lang));
      bindTvFocus(el);
      el.on('hover:enter click', wrapAction(o.onEnter || function () { playItem(item, list); }));
      return el;
    }

    function navRow(iconHtml, color, title, sub, onEnter) {
      var row = $(
        '<div class="bb5-row selector">' +
          '<div class="bb5-ico" style="color:' + color + '">' + iconHtml + '</div>' +
          '<div class="bb5-row__body"><div class="bb5-row__title"></div><div class="bb5-row__sub"></div></div>' +
          '<div class="bb5-row__go">' + ICON.next + '</div>' +
        '</div>'
      );
      row.find('.bb5-row__title').text(title);
      row.find('.bb5-row__sub').text(sub);
      bindTvFocus(row);
      row.on('hover:enter click', wrapAction(onEnter));
      return row;
    }

    function chip(key, value, on, onEnter, iconHtml, extraCls) {
      var el = $('<div class="bb5-chip selector' + (on ? ' bb5-chip--on' : '') + (extraCls ? ' ' + extraCls : '') + '"></div>');
      if (iconHtml) el.append(iconHtml);
      if (key) el.append($('<span class="bb5-chip__k"></span>').text(key));
      if (value) el.append($('<span class="bb5-chip__v"></span>').text(value));
      bindTvFocus(el);
      el.on('hover:enter click', wrapAction(onEnter));
      return el;
    }

    function qualityValue() {
      var q = activeFilter.quality;
      if (q === 'all') return ui('все', 'усі');
      if (q === 'below_480') return tr('q_below_480');
      if (q === 'unknown') return tr('q_unknown');
      if (q === '2160p') return '4K';
      if (q === '1440p') return '2K';
      return q;
    }

    function openSourceSelector() {
      if (!session || !root.Lampa || !root.Lampa.Select) return;
      var statuses = session.getStatuses();
      var list = [];
      for (var k in statuses) {
        if (!Object.prototype.hasOwnProperty.call(statuses, k)) continue;
        var st = statuses[k];
        if (st && st.count > 0) list.push(st);
      }
      list.sort(function (a, b) { return b.count - a.count; });
      var items = [{ title: ui('Все источники', 'Усі джерела') + ' (' + session.getItems().length + ')', value: 'all', selected: activeFilter.sourceId === 'all' }];
      for (var i = 0; i < list.length; i++) {
        items.push({ title: sourceText(getSourceMeta(list[i].id, list[i].name).short) + ' (' + list[i].count + ')', value: list[i].id, selected: activeFilter.sourceId === list[i].id });
      }
      root.Lampa.Select.show({
        title: ui('Источник', 'Джерело'),
        items: items,
        onSelect: function (a) {
          activeFilter.sourceId = a.value;
          renderAllVisible();
          syncController(false);
        },
        onBack: function () { if (root.Lampa.Controller) root.Lampa.Controller.toggle('content'); }
      });
    }

    function renderBar() {
      barEl.empty();
      var isSerial = !!(session && session.query.isSerial);

      if (isSerial && seriesNav.level !== 'sources') {
        barEl.append(chip('', ui('Назад', 'Назад'), false, function () { stepBackSeries(); }, ICON.back));
        var crumb = [sourceText(getSourceMeta(seriesNav.sourceId).short)];
        if (seriesNav.season !== null) crumb.push(tr('season_n') + ' ' + seriesNav.season);
        if (seriesNav.episode !== null) crumb.push(tr('episode_n') + ' ' + seriesNav.episode);
        barEl.append($('<span class="bb5-crumb"></span>').text(crumb.join(' › ')));
      }

      if (!isSerial || seriesNav.level === 'variants') {
        barEl.append(chip(ui('Качество', 'Якість'), qualityValue(), activeFilter.quality !== 'all', openQualitySelector));
        barEl.append(chip(ui('Озвучка', 'Озвучення'), activeFilter.voice === 'all' ? ui('все', 'усі') : activeFilter.voice.slice(0, 22), activeFilter.voice !== 'all', openVoiceSelector));
      }
      // 2.8.1: the source is chosen with the tiles row under this bar

      // variants found after the list was drawn (the list is not redrawn under the user's focus)
      var fresh = resultsRevealed && session ? session.getItems().length - lastRenderedCount : 0;
      if (fresh > 0) {
        barEl.append(chip('', ui('Новые', 'Нові') + ' +' + fresh, false, function () {
          renderAllVisible();
          syncController(true);
        }, ICON.plus, 'bb5-chip--accent'));
      }

      barEl.append(chip('', ui('Повторить', 'Повторити'), false, function () { startSearch(true); }, ICON.retry));
      barEl.append(chip('', ui('Настройки', 'Налаштування'), false, function () {
        openSettingsModal(function () {
          renderAllVisible();
          syncController(false);
        });
      }, ICON.gear));
    }

    // 2.8.1: source tiles are back (owner: "верни ці плитки"): a row above the film list —
    // "Все" + every source with results (and the ones still searching), a tile filters the list.
    function srcTile(id, name, count, color, active, waiting, onEnter) {
      var t = $(
        '<div class="bb5-src-tile selector' + (active ? ' bb5-src-tile--active' : '') + (waiting ? ' bb5-src-tile--wait' : '') + '">' +
          '<span class="bb5-src-tile__ico" style="color:' + color + '">' + ICON.folder + '</span>' +
          '<span class="bb5-src-tile__n"></span>' +
          '<span class="bb5-src-cnt"></span>' +
        '</div>'
      );
      t.find('.bb5-src-tile__n').text(name);
      t.find('.bb5-src-cnt').text(waiting ? '…' : String(count));
      bindTvFocus(t);
      t.on('hover:enter click', wrapAction(onEnter));
      return t;
    }

    function renderSourcesDrawer() {
      sourcesDrawerOpen = false;
      if (!session || (session.query && session.query.isSerial)) { srcDrawerEl.hide().empty(); return; }
      var statuses = session.getStatuses();
      var list = [];
      for (var k in statuses) {
        if (!Object.prototype.hasOwnProperty.call(statuses, k)) continue;
        var st = statuses[k];
        if (!st) continue;
        var waiting = st.state === 'LOADING' || st.state === 'QUEUED';
        if (st.count > 0 || waiting) list.push({ st: st, waiting: waiting });
      }
      if (!list.length) { srcDrawerEl.hide().empty(); return; }
      list.sort(function (a, b) {
        if (a.waiting !== b.waiting) return a.waiting ? 1 : -1;
        return (b.st.count || 0) - (a.st.count || 0);
      });
      srcDrawerEl.show().empty();
      srcDrawerEl.append(srcTile('all', ui('Все', 'Усі'), session.getItems().length, '#60a5fa', activeFilter.sourceId === 'all', false, function () {
        activeFilter.sourceId = 'all';
        renderAllVisible();
        syncController(false);
      }));
      for (var i = 0; i < list.length; i++) {
        (function (entry) {
          var st = entry.st;
          var meta = getSourceMeta(st.id, st.name);
          srcDrawerEl.append(srcTile(st.id, sourceText(meta.short), st.count || 0, meta.dot, activeFilter.sourceId === st.id, entry.waiting, function () {
            if (entry.waiting && !st.count) return;
            activeFilter.sourceId = activeFilter.sourceId === st.id ? 'all' : st.id;
            renderAllVisible();
            syncController(false);
          }));
        })(list[i]);
      }
    }

    function emptyBlock() {
      return $('<div class="bb5-empty"></div>').text(session && session.isFinished() ? tr('empty_results') : ui('Ищем варианты…', 'Шукаємо варіанти…'));
    }

    function renderGrid() {
      gridEl.empty();
      var isSerial = !!(session && session.query.isSerial);
      var allItems = session ? session.getItems() : [];
      lastRenderedCount = allItems.length;

      if (isSerial) {
        // 1. one folder per source
        if (seriesNav.level === 'sources') {
          var folders = getSeriesSourceFolders(allItems);
          if (!folders.length) { gridEl.append(emptyBlock()); return; }
          // 2.8.1: folder tiles with the source's coloured icon, as before 2.8.0
          var fWrap = $('<div class="bb5-folders"></div>');
          for (var fi = 0; fi < folders.length; fi++) {
            (function (folder) {
              var fEl = $(
                '<div class="bb5-folder selector">' +
                  '<div class="bb5-folder__top">' +
                    '<div class="bb5-folder__icon" style="color:' + folder.dot + '">' + ICON.folder + '</div>' +
                    '<span class="bb5-src-dot" style="background:' + folder.dot + '"></span>' +
                  '</div>' +
                  '<div class="bb5-folder__title"></div>' +
                  '<div class="bb5-folder__meta"></div>' +
                '</div>'
              );
              fEl.find('.bb5-folder__title').text(sourceText(folder.name));
              fEl.find('.bb5-folder__meta').text(folder.seasonCount + ' ' + tr('seasons_short') + ' · ' + folder.episodeCount + ' ' + tr('episodes_short'));
              bindTvFocus(fEl);
              fEl.on('hover:enter click', wrapAction(function () {
                seriesNav.level = 'seasons';
                seriesNav.sourceId = folder.sourceId;
                seriesNav.season = null;
                seriesNav.episode = null;
                renderAllVisible();
                syncController(true);
              }));
              fWrap.append(fEl);
            })(folders[fi]);
          }
          gridEl.append(fWrap);
          return;
        }

        // 2. seasons of the chosen source
        if (seriesNav.level === 'seasons') {
          var seasons = getSeasonsForSource(allItems, seriesNav.sourceId);
          if (!seasons.length) { gridEl.append(emptyBlock()); return; }
          var tiles = $('<div class="bb5-tiles"></div>');
          for (var si = 0; si < seasons.length; si++) {
            (function (sNode) {
              var t = $('<div class="bb5-tile selector"><div class="bb5-tile__t"></div><div class="bb5-tile__s"></div></div>');
              t.find('.bb5-tile__t').text(tr('season_n') + ' ' + sNode.season);
              t.find('.bb5-tile__s').text(sNode.episodeCount + ' ' + tr('episodes_short'));
              bindTvFocus(t);
              t.on('hover:enter click', wrapAction(function () {
                seriesNav.level = 'episodes';
                seriesNav.season = sNode.season;
                seriesNav.episode = null;
                renderAllVisible();
                syncController(true);
              }));
              tiles.append(t);
            })(seasons[si]);
          }
          gridEl.append(tiles);
          return;
        }

        // 3. episodes of the chosen source & season
        if (seriesNav.level === 'episodes') {
          var eps = getEpisodesForSourceSeason(allItems, seriesNav.sourceId, seriesNav.season);
          if (!eps.length) { gridEl.append(emptyBlock()); return; }
          // 2.8.2: episodes as the poster cards of 2.7.x
          var epCards = $('<div class="bb5-cards"></div>');
          for (var ei = 0; ei < eps.length; ei++) {
            (function (ep) {
              var best = ep.bestItem;
              var vCount = ep.variants.length;
              // "Ведьмак (1 серия)" only repeats the number -> not shown
              var epName = String(ep.episodeTitle || '').trim();
              if (/(?:сери[яи]|серія|episode|епізод|эпизод)\s*\d|\d+\s*(?:сери[яи]|серія)/i.test(epName)) epName = '';
              epCards.append(posterCard(best, ep.variants, {
                epLabel: ep.seLabel || ('E' + ep.episode),
                title: tr('episode_n') + ' ' + ep.episode + (epName ? ' — ' + epName : ''),
                sub: vCount > 1
                  ? (vCount + ' ' + plural(vCount, ui('вариант', 'варіант'), ui('варианта', 'варіанти'), ui('вариантов', 'варіантів')) + ' · ' + voiceText(best))
                  : (voiceText(best) + ' · ' + String(best.format || 'hls').toUpperCase()),
                onEnter: function () {
                  if (vCount === 1) { playItem(best, ep.variants); return; }
                  seriesNav.level = 'variants';
                  seriesNav.episode = ep.episode;
                  activeFilter.quality = 'all';
                  activeFilter.voice = 'all';
                  renderAllVisible();
                  syncController(true);
                }
              }));
            })(eps[ei]);
          }
          gridEl.append(epCards);
          return;
        }

        // 4. variants of one episode
        var variants = getVariantsForSourceEpisode(allItems, seriesNav.sourceId, seriesNav.season, seriesNav.episode, activeFilter);
        if (!variants.length) { gridEl.append(emptyBlock()); return; }
        for (var vi = 0; vi < variants.length; vi++) gridEl.append(variantRow(variants[vi], variants));
        return;
      }

      // Films: variants grouped by quality (best first), the sorter's order kept inside a group
      var filtered = filterAndSortItems(allItems, activeFilter, false);
      if (!filtered.length) { gridEl.append(emptyBlock()); return; }
      var groups = {}, order = [];
      for (var j = 0; j < filtered.length; j++) {
        var qi = qInfo(filtered[j]);
        if (!groups[qi.key]) { groups[qi.key] = { info: qi, items: [] }; order.push(qi.key); }
        groups[qi.key].items.push(filtered[j]);
      }
      order.sort(function (a, b) { return groups[b].info.order - groups[a].info.order; });
      for (var g = 0; g < order.length; g++) {
        var grp = groups[order[g]];
        if (order.length > 1) gridEl.append($('<div class="bb5-sec"></div>').append($('<span></span>').text(grp.info.sec)).append($('<b></b>').text(String(grp.items.length))));
        var cardsEl = $('<div class="bb5-cards"></div>');
        for (var gi = 0; gi < grp.items.length; gi++) cardsEl.append(posterCard(grp.items[gi], filtered));
        gridEl.append(cardsEl);
      }
    }


    // Keep the remote on the same element after part of the screen was redrawn
    function keepFocus(el) {
      try {
        var C = root.Lampa && root.Lampa.Controller;
        if (!C || typeof C.enabled !== 'function' || C.enabled().name !== 'content') return;
        C.collectionSet(scroll.render());
        if (el && root.document.body.contains(el)) C.collectionFocus(el, scroll.render());
      } catch (e) {}
    }

    // 2.8.0: new variants while the list is open. The part under the user's focus is not moved:
    //  - focus deeper in the list -> only the status and the "Новые +N" chip change;
    //  - focus on the toolbar     -> the list and status are redrawn, the chip keeps focus;
    //  - focus on the first rows  -> the list is redrawn, focus stays at the same position.
    function refreshLive() {
      if (destroyed || !resultsRevealed) return;
      var f = scroll.render().find('.selector.focus')[0];
      var inGrid = !!(f && $.contains(gridEl[0], f));
      var inBar = !!(f && $.contains(barEl[0], f));
      var inTiles = !!(f && $.contains(srcDrawerEl[0], f));
      var gIdx = inGrid ? gridEl.find('.selector').index(f) : -1;
      if (inGrid && gIdx > 1) {
        renderStatus();
        renderBar();
        renderSourcesDrawer();
        keepFocus(f);
        return;
      }
      renderStatus();
      renderGrid();
      if (!inBar) renderBar();
      if (!inTiles) renderSourcesDrawer();
      if (inGrid) {
        var rows = gridEl.find('.selector');
        keepFocus(rows[Math.min(gIdx, rows.length - 1)] || null);
      } else {
        keepFocus(f);
      }
    }

    // ТЗ п.2 / 2.8.0: the button always starts a real search. The list opens by itself as soon as
    // there is something to show (REVEAL_MIN_ITEMS, or REVEAL_AFTER_MS after the first variant)
    // and keeps filling up. Retry cancels the old session and starts a new one (cache bypassed).
    function startSearch(forceRefresh) {
      if (session) session.cancel();
      clearTimeout(revealTimer);
      revealTimer = null;
      resultsRevealed = false;
      loaderFocusDone = false;
      loaderEl.empty();
      pageEl.hide();
      sourcesDrawerOpen = false;
      lastRenderedCount = 0;
      searchStartedAt = Date.now();
      searchFinishedAt = 0;
      seriesNav = { level: 'sources', sourceId: null, season: null, episode: null };
      activeFilter = { sourceId: 'all', season: 'all', episode: 'all', quality: 'all', voice: 'all' };
      var curSession = BB.SearchEngine.createSession(card, { forceRefresh: !!forceRefresh });
      session = curSession;
      activeSessionId = curSession.sessionId;

      function isCurrent() { return !destroyed && activeSessionId === curSession.sessionId; }

      function maybeReveal() {
        if (resultsRevealed || !isCurrent() || !BB.AUTO_REVEAL) return; // 2.8.3: only on demand
        var n = curSession.getItems().length;
        if (n >= (BB.REVEAL_MIN_ITEMS || 12)) { revealResults(false); return; }
        if (n > 0 && !revealTimer) {
          revealTimer = setTimeout(function () {
            revealTimer = null;
            if (isCurrent() && !resultsRevealed) revealResults(false);
          }, BB.REVEAL_AFTER_MS || 2500);
        }
      }

      var liveTimer = null;
      function onProgress() {
        if (!isCurrent()) return;
        if (!resultsRevealed) { renderLoader(); maybeReveal(); return; }
        if (liveTimer) return;
        liveTimer = setTimeout(function () {
          liveTimer = null;
          if (isCurrent()) refreshLive();
        }, 1200);
      }

      curSession.bus.on('cache:hit', function () {
        if (!isCurrent()) return;
        if (BB.Diagnostics) BB.Diagnostics.recordSession(curSession);
        revealResults(true);
      });
      curSession.bus.on('source:start', function () {
        if (!isCurrent()) return;
        if (!resultsRevealed) renderLoader();
      });
      curSession.bus.on('source:partial', onProgress);
      curSession.bus.on('source:done', function () {
        if (!isCurrent()) return;
        if (BB.Diagnostics) BB.Diagnostics.recordSession(curSession);
        onProgress();
      });
      curSession.bus.on('search:complete', function (ev) {
        if (!isCurrent()) return;
        searchFinishedAt = Date.now();
        clearTimeout(liveTimer);
        liveTimer = null;
        if (BB.Diagnostics) BB.Diagnostics.recordSession(curSession);
        if (!resultsRevealed) revealResults(!!(ev && ev.fromCache));
        else refreshLive();
      });

      renderLoader();
      curSession.start();
    }


    this.create = function () {
      injectStyles();
      initBackdrop();
      scroll.render().addClass('layer--wheight');
      scroll.append(shellEl);
      startSearch(false);
      return scroll.render();
    };

    this.start = function () {
      if (!session) startSearch(false);
      if (typeof root.addEventListener === 'function') {
        try { root.removeEventListener('keydown', onGlobalKeyDown, true); } catch (e0) {}
        try { root.removeEventListener('keyup', onGlobalKeyUp, true); } catch (e0b) {}
        try { root.addEventListener('keydown', onGlobalKeyDown, true); } catch (e1) {}
        try { root.addEventListener('keyup', onGlobalKeyUp, true); } catch (e1b) {}
      }
      root.Lampa.Controller.add('content', {
        toggle: function () {
          // 2.8.0: other plugins call Controller.toggle('content') at any time (seen live:
          // source_sort.js does it each time a filter appears, also in our hidden windows).
          // The element the user is on keeps the focus instead of jumping back to the first one.
          var cur = scroll.render().find('.selector.focus')[0];
          root.Lampa.Controller.collectionSet(scroll.render());
          root.Lampa.Controller.collectionFocus(cur || false, scroll.render());
        },
        left: function () {
          if (secretCombo.push('left').consumed) return;
          if (root.Navigator && root.Navigator.canmove('left')) root.Navigator.move('left');
          else root.Lampa.Controller.toggle('menu');
        },
        right: function () {
          if (secretCombo.push('right').consumed) return;
          if (root.Navigator && root.Navigator.canmove('right')) root.Navigator.move('right');
        },
        up: function () {
          if (secretCombo.push('up').consumed) return;
          if (root.Navigator && root.Navigator.canmove('up')) root.Navigator.move('up');
          else root.Lampa.Controller.toggle('head');
        },
        down: function () {
          if (secretCombo.push('down').consumed) return;
          if (root.Navigator && root.Navigator.canmove('down')) root.Navigator.move('down');
        },
        back: function () {
          // Inner levels go back immediately; the combination is only read on the top level
          if (!secretCombo.isArmed() && !secretCombo.isPendingBack()) {
            if (resultsRevealed && session && session.query && session.query.isSerial && stepBackSeries()) return;
            if (resultsRevealed && sourcesDrawerOpen) {
              sourcesDrawerOpen = false;
              renderBar();
              renderSourcesDrawer();
              syncController(false);
              return;
            }
          }
          secretCombo.push('back');
        }
      });
      root.Lampa.Controller.toggle('content');
    };

    // When another activity (player, card) is on top the listeners must not react to its keys
    this.pause = function () {
      secretCombo.reset();
      if (typeof root.removeEventListener === 'function') {
        try { root.removeEventListener('keydown', onGlobalKeyDown, true); } catch (e) {}
        try { root.removeEventListener('keyup', onGlobalKeyUp, true); } catch (e2) {}
      }
    };
    this.stop = function () {};
    this.render = function () { return scroll.render(); };
    this.destroy = function () {
      if (BB.PluginHarvest) { try { BB.PluginHarvest.destroyAll(); } catch (eHD) {} }
      destroyed = true;
      secretCombo.destroy();
      if (typeof root.removeEventListener === 'function') {
        try { root.removeEventListener('keydown', onGlobalKeyDown, true); } catch (e) {}
        try { root.removeEventListener('keyup', onGlobalKeyUp, true); } catch (e2) {}
      }
      if (session) session.cancel();
      scroll.destroy();
    };
  }

  // 2.8.0: short settings window on the BLUE-BUTTON screen: language, sources, network, about.
  // The source mode cards are gone (every enabled source always searches).
  function openSettingsModal(onClose) {
    if (!root.Lampa || !root.Lampa.Modal || !root.$) return;
    var $ = root.$;
    var wrap = $('<div class="bb5-set-wrap"></div>');
    var connStatusText = tr('conn_idle');
    function ui(ru, uk) { return BB.I18n.getLang() === 'uk' ? uk : ru; }

    function card(head) {
      var c = $('<div class="bb5-set-card"><div class="bb5-set-head"></div></div>');
      c.find('.bb5-set-head').text(head);
      return c;
    }
    function btn(text, primary, onEnter) {
      var b = $('<div class="bb5-btn selector' + (primary ? ' bb5-btn--primary' : '') + '"></div>').text(text);
      b.on('hover:enter click', onEnter);
      return b;
    }
    function row(k, v, cls) {
      var r = $('<div class="bb5-set-row"><span></span><span class="bb5-set-val"></span></div>');
      r.find('span').first().text(k);
      r.find('.bb5-set-val').text(v);
      if (cls) r.find('.bb5-set-val').addClass(cls);
      return r;
    }
    function goto(fn) { return function () { root.Lampa.Modal.close(); fn(); }; }

    function redraw() {
      wrap.empty();
      var curLang = BB.I18n.getLang();
      var adapters = BB.SourceManager.list();
      var on = 0, installed = 0;
      for (var i = 0; i < adapters.length; i++) {
        if (!BB.SourceManager.isEnabled(adapters[i].id)) continue;
        on++;
        if (adapters[i].origin === 'installed') installed++;
      }

      var lang = card(tr('sec_lang'));
      lang.append($('<div class="bb5-bar" style="margin:0"></div>')
        .append(btn('Русский', curLang === 'ru', function () { BB.I18n.setLang('ru'); refresh(); }))
        .append(btn('Українська', curLang === 'uk', function () { BB.I18n.setLang('uk'); refresh(); })));
      wrap.append(lang);

      // 2.8.1: where to search — two switches (both on = everything together)
      var src = card(ui('Где искать', 'Де шукати'));
      function switchRow(key, title, sub) {
        var r = $('<div class="bb5-var-row selector"><div class="bb5-var-row__main"><div class="bb5-var-row__top"></div><div class="bb5-var-row__sub"></div></div><span class="bb5-btn bb5-toggle-state"></span></div>');
        r.find('.bb5-var-row__top').text(title);
        r.find('.bb5-var-row__sub').text(sub);
        var badge = r.find('.bb5-toggle-state');
        function isOn(k) { var v = BB.Storage.get(k, true); return !(v === false || v === 'false'); }
        function paint() { var v = isOn(key); badge.text(v ? tr('state_on') : tr('state_off')).toggleClass('bb5-btn--primary', v); }
        paint();
        r.on('hover:enter click', function () {
          var other = key === 'use_builtin' ? 'use_installed' : 'use_builtin';
          var next = !isOn(key);
          // never both off: switching one off turns the other one on
          if (!next && !isOn(other)) BB.Storage.set(other, true);
          BB.Storage.set(key, next);
          refresh();
        });
        return r;
      }
      src.append($('<div class="bb5-var-list"></div>')
        .append(switchRow('use_builtin', ui('Встроенные источники BLUE-BUTTON', 'Вбудовані джерела BLUE-BUTTON'), ui('Lumio, Smotret24, WTCH, Z01, UAKino и др.', 'Lumio, Smotret24, WTCH, Z01, UAKino та ін.')))
        .append(switchRow('use_installed', ui('Ваши плагины Lampa', 'Ваші плагіни Lampa') + ' (' + installed + ')', ui('Онлайн Мод, FilmUA, Cinema, UAFresh и др.', 'Онлайн Мод, FilmUA, Cinema, UAFresh та ін.'))));
      src.append(row(ui('Включено источников', 'Увімкнено джерел'), on + ' / ' + adapters.length));
      src.append($('<div class="bb5-bar" style="margin:.7em 0 0"></div>')
        .append(btn(ui('Включить / выключить', 'Увімкнути / вимкнути'), true, goto(function () { openSourcesToggleModal(); })))
        .append(btn(ui('Ваши плагины Lampa', 'Ваші плагіни Lampa'), false, goto(function () { openPluginsModal(); })))
        .append(btn(ui('Добавить свой', 'Додати свій'), false, goto(function () { openAddManualSourceModal(); }))));
      src.append($('<div class="bb5-set-note"></div>').text(ui(
        'Оба включены — ищут все вместе. Отдельный источник выключается кнопкой «Включить / выключить».',
        'Обидва увімкнені — шукають усі разом. Окреме джерело вимикається кнопкою «Увімкнути / вимкнути».')));
      wrap.append(src);

      var proxyMode = BB.Storage.get('proxy_mode', BB.DEFAULTS.proxyMode);
      var proxyUrl = BB.Utils.trim(BB.Storage.get('cors_proxy', ''));
      var net = card(tr('sec_network'));
      net.append(row(tr('proxy_mode_label'), proxyMode === 'custom' ? (proxyUrl || tr('proxy_not_set')) : tr('proxy_off')));
      net.append(row(ui('Проверка', 'Перевірка'), connStatusText, 'bb5-conn-status'));
      net.append($('<div class="bb5-bar" style="margin:.7em 0 0"></div>')
        .append(btn(tr('btn_test_conn'), true, function () {
          connStatusText = tr('conn_testing');
          net.find('.bb5-conn-status').text(connStatusText);
          testNetworkConnection(function (res) {
            connStatusText = res.status;
            net.find('.bb5-conn-status').text(connStatusText);
          });
        }))
        .append(btn(proxyMode === 'custom' ? ui('Выключить прокси', 'Вимкнути проксі') : ui('Включить прокси', 'Увімкнути проксі'), false, function () {
          BB.Storage.set('proxy_mode', proxyMode === 'custom' ? 'off' : 'custom');
          refresh();
        })));
      wrap.append(net);

      var about = card(tr('sec_info'));
      about.append(row(tr('info_version'), 'BLUE-BUTTON NEXT ' + BB.VERSION));
      about.append($('<div class="bb5-set-note"></div>').text(ui(
        'Токены, личные серверы и прочие параметры — в настройках Lampa → BLUE-BUTTON NEXT.',
        'Токени, особисті сервери та інші параметри — у налаштуваннях Lampa → BLUE-BUTTON NEXT.')));
      wrap.append(about);
    }

    // after a redraw the new .selector elements must be re-registered in Lampa.Modal
    function refresh() {
      redraw();
      if (root.Lampa.Modal && typeof root.Lampa.Modal.update === 'function') root.Lampa.Modal.update(wrap);
      else if (root.Lampa.Controller) {
        root.Lampa.Controller.collectionSet(wrap);
        root.Lampa.Controller.collectionFocus(false, wrap);
      }
    }

    redraw();
    root.Lampa.Modal.open({
      title: tr('settings_title'),
      html: wrap,
      size: 'medium',
      onBack: function () {
        root.Lampa.Modal.close();
        if (root.Lampa.Controller) root.Lampa.Controller.toggle('content');
        if (typeof onClose === 'function') onClose();
      }
    });
  }


  function openAddManualSourceModal() {
    if (!root.Lampa || !root.Lampa.Modal || !root.$ || !BB.ManualSources) return;
    var $ = root.$;
    var wrap = $('<div class="bb5-set-wrap"></div>');
    var manValues = { name: '', url: '', cfg: '' };
    var form = $(
      '<div class="bb5-set-card">' +
        '<div class="bb5-set-head">' + BB.Utils.escapeHtml(tr('btn_add_source')) + '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;">' +
          '<div class="bb5-var-row selector bb5-man-name-row"><span>Название источника</span><span class="bb5-set-val bb5-man-name-val">Не задано</span></div>' +
          '<div class="bb5-var-row selector bb5-man-url-row"><span>URL адаптера (HTTPS)</span><span class="bb5-set-val bb5-man-url-val">Не задано</span></div>' +
          '<div class="bb5-var-row selector bb5-man-cfg-row"><span>JSON конфигурации</span><span class="bb5-set-val bb5-man-cfg-val">{}</span></div>' +
          '<div class="bb5-man-status" style="font-size:.86em;color:#93c5fd;min-height:1.4em;"></div>' +
          '<div class="bb5-bar" style="margin:2px 0 0;">' +
            '<div class="bb5-btn bb5-btn--primary selector bb5-man-submit">' + BB.Utils.escapeHtml(tr('btn_check') + ' & ' + tr('btn_add_source')) + '</div>' +
          '</div>' +
        '</div>' +
      '</div>'
    );
    wrap.append(form);

    function editField(title, key, valSel) {
      if (root.Lampa && root.Lampa.Input && typeof root.Lampa.Input.edit === 'function') {
        root.Lampa.Input.edit({ title: title, value: manValues[key], free: true, nosave: true }, function (v) {
          manValues[key] = BB.Utils.trim(v || '');
          form.find(valSel).text(manValues[key] || (key === 'cfg' ? '{}' : 'Не задано'));
        });
      } else if (typeof root.prompt === 'function') {
        var pv = root.prompt(title, manValues[key]);
        if (pv !== null) {
          manValues[key] = BB.Utils.trim(pv);
          form.find(valSel).text(manValues[key] || (key === 'cfg' ? '{}' : 'Не задано'));
        }
      }
    }

    form.find('.bb5-man-name-row').on('hover:enter click', function () { editField('Название источника', 'name', '.bb5-man-name-val'); });
    form.find('.bb5-man-url-row').on('hover:enter click', function () { editField('HTTPS URL JS-адаптера', 'url', '.bb5-man-url-val'); });
    form.find('.bb5-man-cfg-row').on('hover:enter click', function () { editField('JSON конфигурации (опционально)', 'cfg', '.bb5-man-cfg-val'); });

    form.find('.bb5-man-submit').on('hover:enter click', function () {
      var cfgObj = {};
      if (manValues.cfg) {
        try { cfgObj = JSON.parse(manValues.cfg); } catch (e) {
          form.find('.bb5-man-status').text('Ошибка JSON конфигурации: ' + e.message);
          return;
        }
      }
      form.find('.bb5-man-status').text('Выполняется 7-этапная проверка адаптера...');
      BB.ManualSources.addAndVerify({ name: manValues.name, url: manValues.url, config: cfgObj }, function (rep) {
        form.find('.bb5-man-status').text(rep.message || (rep.ok ? 'Добавлено' : 'Отклонено'));
        if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(rep.message);
      });
    });

    root.Lampa.Modal.open({
      title: tr('btn_add_source'),
      html: wrap,
      size: 'medium',
      onBack: function () {
        root.Lampa.Modal.close();
        if (root.Lampa.Controller) root.Lampa.Controller.toggle('content');
      }
    });
  }

  function openPluginDetailsModal(pl) {
    if (!root.Lampa || !root.Lampa.Modal || !root.$ || !pl) return;
    var $ = root.$;
    var caps = pl.capabilities || {};
    var wrap = $("<div class=\"bb5-set-wrap\"></div>");
    wrap.append($(
      "<div class=\"bb5-set-card\">" +
        "<div class=\"bb5-set-head\">" + BB.Utils.escapeHtml(pl.name + (pl.version ? (" v" + pl.version) : "")) + "</div>" +
        "<div class=\"bb5-set-row\"><span>Статус</span><span class=\"bb5-set-val\">" + BB.Utils.escapeHtml(tr("compat_" + pl.compatibility)) + "</span></div>" +
        "<div class=\"bb5-set-row\"><span>Источник обнаружения</span><span class=\"bb5-set-val\">" + BB.Utils.escapeHtml(pl.detectionSource || "-") + "</span></div>" +
        "<div class=\"bb5-set-row\"><span>Фильмы / Сериалы</span><span class=\"bb5-set-val\">" + (caps.movies ? "Да" : "Нет") + " / " + (caps.series ? "Да" : "Нет") + "</span></div>" +
        "<div class=\"bb5-set-row\"><span>Сезоны / Серии / Плеер</span><span class=\"bb5-set-val\">" + (caps.seasons ? "Да" : "Нет") + " / " + (caps.episodes ? "Да" : "Нет") + " / " + (caps.playback ? "Да" : "Нет") + "</span></div>" +
        "<div class=\"bb5-set-row\"><span>Авторизация</span><span class=\"bb5-set-val\">" + (pl.authRequired ? "Требуется" : "Не требуется") + "</span></div>" +
        "<div class=\"bb5-set-row\"><span>Последняя проверка</span><span class=\"bb5-set-val\">" + BB.Utils.escapeHtml(pl.lastCheckedAt || "-") + "</span></div>" +
        "<div class=\"bb5-set-row\"><span>Найденные функции</span><span class=\"bb5-set-val\">" + BB.Utils.escapeHtml((pl.methods || []).join(", ") || "-") + "</span></div>" + (pl.verification ? ("<div class=\"bb5-set-row\"><span>Реальная проверка</span><span class=\"bb5-set-val\">HTTP:" + (pl.verification.httpOk ? "OK" : "ERR") + " · Поиск:" + (pl.verification.passedSearch ? "OK" : "0") + " · Серии:" + (pl.verification.episodesFound || 0) + " · Ссылки:" + (pl.verification.playableLinksFound || 0) + "</span></div>") : "") + "<div style=\"margin-top:8px;font-size:.86em;color:#cbd5e1;\">" + BB.Utils.escapeHtml(pl.compatibilityReason || "") + "</div>" +
      "</div>"
    ));
    root.Lampa.Modal.open({
      title: pl.name,
      html: wrap,
      size: "medium",
      onBack: function () {
        root.Lampa.Modal.close();
        openPluginsModal();
      }
    });
  }

  function openPluginsModal() {
    if (!root.Lampa || !root.Lampa.Modal || !root.$ || !BB.PluginDiscovery) return;
    var $ = root.$;
    var list = BB.PluginDiscovery.scan();
    var wrap = $("<div class=\"bb5-set-wrap\"></div>");

    // Top Mode Switcher + 5 Scanner Action Buttons + Live Scanner Summary Report

    var rep = BB.PluginDiscovery.getSummaryReport ? BB.PluginDiscovery.getSummaryReport() : null;
    var topCard = $(
      "<div class=\"bb5-set-card\">" +
        "<div class=\"bb5-set-head\">" + BB.Utils.escapeHtml(tr("sec_source_mgmt")) + "</div>" +

        "<div class=\"bb5-bar bb5-scan-bar\" style=\"margin:0 0 8px;\"></div>" +
        (rep ? (
          "<div class=\"bb5-set-row\"><span>Всего плагинов / Онлайн-видео</span><span class=\"bb5-set-val\">" + rep.totalDetected + " / " + rep.onlineVideoCount + "</span></div>" +
          "<div class=\"bb5-set-row\"><span>Уровень A (Совместимы) / B (Адаптер) / C (Несовм.)</span><span class=\"bb5-set-val\">" + rep.levelACount + " / " + rep.levelBCount + " / " + rep.levelCCount + "</span></div>" +
          "<div class=\"bb5-set-row\"><span>Прошли тест поиска / Серии / Ссылки</span><span class=\"bb5-set-val\">" + rep.passedSearchTest + " / " + rep.receivedEpisodes + " / " + rep.receivedPlayableLinks + "</span></div>"
        ) : "") +
      "</div>"
    );
    // 2.8.0: no source mode switch any more — every enabled source always searches
    var sBar = topCard.find(".bb5-scan-bar");
    var bScan = $("<div class=\"bb5-btn bb5-btn--primary selector\"></div>").text(tr("btn_rescan_plugins"));
    bScan.on("hover:enter click", function () {
      BB.PluginDiscovery.scan();
      root.Lampa.Modal.close();
      openPluginsModal();
    });
    var bVerify = $("<div class=\"bb5-btn selector\"></div>").text(tr("btn_verify_compat"));
    bVerify.on("hover:enter click", function () {
      if (!BB.SourceVerifier) return;
      var toVerify = BB.SourceManager.list().filter(function (a) { return BB.SourceManager.isEnabled(a.id); });
      if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show("Запущена очередь проверки (" + toVerify.length + " ист.)...");
      BB.SourceVerifier.verifyQueue(toVerify, { maxConcurrency: 2, timeoutMs: 4500 }, null, function (results) {
        var okCnt = results.filter(function (r) { return r.verifiedPlayable; }).length;
        if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show("Проверка завершена: рабочих потоков " + okCnt + " из " + results.length);
      });
    });
    var bAdd = $("<div class=\"bb5-btn selector\"></div>").text("+ " + tr("btn_add_source"));
    bAdd.on("hover:enter click", function () {
      root.Lampa.Modal.close();
      openAddManualSourceModal();
    });
    var bManage = $("<div class=\"bb5-btn selector\"></div>").text(tr("sources_title"));
    bManage.on("hover:enter click", function () {
      root.Lampa.Modal.close();
      openSourcesToggleModal();
    });
    sBar.append(bScan).append(bVerify).append(bAdd).append(bManage);
    wrap.append(topCard);

    // 2.6.0: plugins installed in Lampa that BLUE-BUTTON NEXT uses automatically
    if (BB.InstalledSources) {
      var ir = BB.InstalledSources.report();
      var FAMILY = { ofresh_uakino: 'UAKino / UAFresh (ofresh)', not_video: 'Не онлайн-источник', lampac: 'Lampac-сервер', fx: 'FX / Filmix', uakino: 'UAKino', online_mod: 'Online_Mod', obfuscated: 'Обфусцирован', unknown: 'Неизвестный протокол', unavailable: 'Не скачался', self: 'BLUE-BUTTON NEXT' };
      var instCard = $(
        "<div class=\"bb5-set-card\">" +
          "<div class=\"bb5-set-head\">Установленные онлайн-плагины Lampa (автоподключение)</div>" +
          "<div class=\"bb5-var-row__sub\" style=\"margin-bottom:8px;\">Скрипты анализируются как текст и не выполняются. Используется только сервер самого плагина и его собственные uid/токен." +
          (ir.scannedAt ? (" Последняя проверка: " + new Date(ir.scannedAt).toLocaleTimeString()) : " Проверка ещё не выполнялась.") + "</div>" +
          "<div class=\"bb5-bar bb5-inst-bar\" style=\"margin:0 0 8px;\"></div>" +
        "</div>"
      );
      var bRescan = $("<div class=\"bb5-btn bb5-btn--primary selector\"></div>").text('Пересканировать установленные');
      bRescan.on('hover:enter click', function () {
        if (root.Lampa.Noty) root.Lampa.Noty.show('Анализ установленных плагинов...');
        BB.InstalledSources.scan(true, function () {
          root.Lampa.Modal.close();
          openPluginsModal();
        });
      });
      instCard.find('.bb5-inst-bar').append(bRescan);
      var shown = [];
      var notVideo = 0;
      for (var iv = 0; iv < ir.entries.length; iv++) {
        if (ir.entries[iv].family === 'not_video' || ir.entries[iv].family === 'self') notVideo++;
        else shown.push(ir.entries[iv]);
      }
      // supported first
      shown.sort(function (a, b) { return (b.supported ? 1 : 0) - (a.supported ? 1 : 0); });
      var supCount = 0;
      for (var sc = 0; sc < shown.length; sc++) if (shown[sc].supported) supCount++;
      instCard.append($("<div class=\"bb5-set-row\"></div>").html('<span>Проанализировано скриптов / онлайн-плагинов / используется</span><span class="bb5-set-val">' + ir.entries.length + ' / ' + shown.length + ' / ' + supCount + '</span>'));
      if (notVideo) instCard.append($("<div class=\"bb5-var-row__sub\"></div>").text('Прочие расширения (не онлайн-источники, скрыты): ' + notVideo));
      if (!shown.length) {
        instCard.append($("<div class=\"bb5-var-row__sub\"></div>").text('Онлайн-плагины в списке расширений Lampa не найдены.'));
      }
      for (var ie = 0; ie < shown.length; ie++) {
        var en = shown[ie];
        var statusTxt = en.supported
          ? (en.family === 'lampac' ? ('Подключён · ' + (en.adapterId || '')) : 'Используются встроенные адаптеры')
          : 'Не поддерживается';
        var rowI = $(
          "<div class=\"bb5-var-row selector\" style=\"flex-direction:column;align-items:stretch;gap:4px;margin-top:6px;\">" +
            "<div class=\"bb5-var-row__top\"><span>" + BB.Utils.escapeHtml(en.name || en.url) + "</span><span class=\"bb5-stat-pill\"><b>" + BB.Utils.escapeHtml(statusTxt) + "</b></span></div>" +
            "<div class=\"bb5-var-row__sub\">" + BB.Utils.escapeHtml((FAMILY[en.family] || en.family) + ' · ' + (en.reason || '')) + "</div>" +
            "<div class=\"bb5-var-row__sub\" style=\"opacity:.6;\">" + BB.Utils.escapeHtml(en.url || '') + "</div>" +
          "</div>"
        );
        instCard.append(rowI);
      }
      wrap.append(instCard);
    }

    if (!list.length) {
      wrap.append($("<div class=\"bb5-empty\"></div>").text(tr("plugins_empty")));
    } else {
      for (var i = 0; i < list.length; i++) {
        (function (pl) {
          var connected = BB.PluginConnector && BB.PluginConnector.isConnected(pl.id);
          var enabled = BB.PluginConnector && BB.PluginConnector.isEnabled(pl.id);
          var caps = pl.capabilities || {};
          var capStr = "Фильмы:" + (caps.movies ? "✓" : "—") +
            " · Сериалы:" + (caps.series ? "✓" : "—") +
            " · Сезоны:" + (caps.seasons ? "✓" : "—") +
            " · Серии:" + (caps.episodes ? "✓" : "—") +
            " · Плеер:" + (caps.playback ? "✓" : "—") +
            " · Авторизация:" + (pl.authRequired ? "Да" : "Нет");
          var row = $(
            "<div class=\"bb5-var-row\" style=\"flex-direction:column;align-items:stretch;gap:6px;\">" +
              "<div class=\"bb5-var-row__top\">" +
                "<span>" + BB.Utils.escapeHtml(pl.name + (pl.version ? (" v" + pl.version) : "")) + "</span>" +
                "<span class=\"bb5-stat-pill\"><b>" + BB.Utils.escapeHtml(tr("compat_" + pl.compatibility)) + "</b></span>" +
              "</div>" +
              "<div class=\"bb5-var-row__sub\">" + BB.Utils.escapeHtml(capStr) + "</div>" +
              "<div class=\"bb5-var-row__sub\" style=\"opacity:.65;\">" + BB.Utils.escapeHtml((pl.compatibilityReason || "") + (pl.lastCheckedAt ? (" · " + pl.lastCheckedAt.slice(11, 19)) : "")) + "</div>" +
              "<div class=\"bb5-bar\" style=\"margin:2px 0 0;\"></div>" +
            "</div>"
          );
          var bar = row.find(".bb5-bar");

          var bCheck = $("<div class=\"bb5-btn selector\"></div>").text(tr("btn_check"));
          bCheck.on("hover:enter click", function () {
            var res = BB.PluginDiscovery.checkPlugin(pl.id);
            if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(res.message);
          });
          bar.append(bCheck);

          if ((pl.level === "LEVEL_A" || pl.compatibility === "COMPATIBLE") && BB.PluginConnector) {
            var bToggle = $("<div class=\"bb5-btn bb5-btn--primary selector\"></div>").text(connected && enabled ? tr("btn_disable") : tr("btn_enable"));
            bToggle.on("hover:enter click", function () {
              var r = (connected && enabled) ? BB.PluginConnector.disconnect(pl.id) : BB.PluginConnector.connect(pl.id);
              if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(r.message);
              root.Lampa.Modal.close();
              openPluginsModal();
            });
            bar.append(bToggle);
          }

          var bDet = $("<div class=\"bb5-btn selector\"></div>").text(tr("btn_details"));
          bDet.on("hover:enter click", function () {
            root.Lampa.Modal.close();
            openPluginDetailsModal(pl);
          });
          bar.append(bDet);

          wrap.append(row);
        })(list[i]);
      }
    }

    root.Lampa.Modal.open({
      title: tr("plugins_title"),
      html: wrap,
      size: "large",
      onBack: function () {
        root.Lampa.Modal.close();
        if (root.Lampa.Controller) root.Lampa.Controller.toggle("content");
      }
    });
  }

  // 2.8.0: sources grouped as the user sees them; readable names instead of protocol ids
  function openSourcesToggleModal(onClose) {
    if (!root.Lampa || !root.Lampa.Modal || !root.$) return;
    var $ = root.$;
    function ui(ru, uk) { return BB.I18n.getLang() === 'uk' ? uk : ru; }
    var wrap = $('<div class="bb5-set-wrap"></div>');
    var adapters = BB.SourceManager.list();
    var groups = [
      { key: 'installed', title: ui('Ваши плагины Lampa', 'Ваші плагіни Lampa'), items: [] },
      { key: 'builtin', title: ui('Встроенные источники', 'Вбудовані джерела'), items: [] },
      { key: 'manual', title: ui('Добавленные вами', 'Додані вами'), items: [] }
    ];
    for (var i = 0; i < adapters.length; i++) {
      var o = adapters[i].origin === 'installed' ? 0 : (adapters[i].origin === 'manual' ? 2 : 1);
      groups[o].items.push(adapters[i]);
    }

    // one plugin can be here twice: its server (asked directly) and the plugin itself (hidden window)
    function niceName(ad) {
      var n = String(ad.name || ad.id).replace(/\s*\((?:плагин|установлен)\)\s*$/i, '').trim();
      if (ad.origin === 'installed' && ad.protocol !== 'plugin_harvest') n += ' — ' + ui('сервер', 'сервер');
      return n;
    }
    function subText(ad) {
      if (ad.protocol === 'plugin_harvest') return ui('Ищет сам плагин, результаты — в общем списке', 'Шукає сам плагін, результати — у спільному списку');
      if (ad.origin === 'installed') return ui('Сервер вашего плагина', 'Сервер вашого плагіна');
      if (ad.authRequired) return ad.authNote || ui('Нужен личный токен (настройки Lampa)', 'Потрібен особистий токен (налаштування Lampa)');
      return ad.authNote || '';
    }

    for (var g = 0; g < groups.length; g++) {
      if (!groups[g].items.length) continue;
      var cardEl = $('<div class="bb5-set-card"><div class="bb5-set-head"></div><div class="bb5-var-list"></div></div>');
      cardEl.find('.bb5-set-head').text(groups[g].title);
      var listEl = cardEl.find('.bb5-var-list');
      for (var k = 0; k < groups[g].items.length; k++) {
        (function (ad) {
          var enabled = BB.SourceManager.isEnabled(ad.id);
          var row = $(
            '<div class="bb5-var-row selector">' +
              '<div class="bb5-var-row__main"><div class="bb5-var-row__top"></div><div class="bb5-var-row__sub"></div></div>' +
              '<span class="bb5-btn bb5-toggle-state"></span>' +
            '</div>'
          );
          row.find('.bb5-var-row__top').text(niceName(ad));
          var sub = subText(ad);
          if (sub) row.find('.bb5-var-row__sub').text(sub); else row.find('.bb5-var-row__sub').remove();
          var badge = row.find('.bb5-toggle-state');
          function paint(on) { badge.text(on ? tr('state_on') : tr('state_off')).toggleClass('bb5-btn--primary', on); }
          paint(enabled);
          row.on('hover:enter click', function () {
            var next = !BB.SourceManager.isEnabled(ad.id);
            BB.SourceManager.setEnabled(ad.id, next);
            paint(next);
          });
          listEl.append(row);
        })(groups[g].items[k]);
      }
      wrap.append(cardEl);
    }

    root.Lampa.Modal.open({
      title: tr('sources_title'),
      html: wrap,
      size: 'medium',
      onBack: function () {
        root.Lampa.Modal.close();
        if (root.Lampa.Controller) root.Lampa.Controller.toggle('content');
        if (typeof onClose === 'function') onClose();
      }
    });
  }

  // 2.8.0: Lampa settings -> BLUE-BUTTON NEXT, split into sections. Removed: the source mode
  // (always all sources), two technical switches (kept on by default), the duplicate button.
  function registerSettings() {
    if (!root.Lampa || !root.Lampa.SettingsApi) return;
    var api = root.Lampa.SettingsApi;
    var compId = BB.PLUGIN_ID + '_settings';
    var P = BB.STORAGE_PREFIX;
    function ui(ru, uk) { return BB.I18n.getLang() === 'uk' ? uk : ru; }
    function title(text) { api.addParam({ component: compId, param: { name: P + 'ttl_' + String(Math.random()).slice(2, 8), type: 'title' }, field: { name: text } }); }
    // placeholder: without it Lampa shows "undefined" in an empty field (seen live 2026-11-30)
    function input(name, label, desc) { api.addParam({ component: compId, param: { name: P + name, type: 'input', values: '', default: '', placeholder: ui('не задано', 'не задано') }, field: { name: label, description: desc } }); }

    api.addComponent({
      component: compId,
      name: 'BLUE-BUTTON NEXT',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/></svg>'
    });

    title(ui('Основное', 'Основне'));
    api.addParam({
      component: compId,
      param: { name: P + 'ui_lang', type: 'select', values: { ru: 'Русский', uk: 'Українська' }, default: 'ru' },
      field: { name: tr('sec_lang'), description: ui('Язык экрана BLUE-BUTTON', 'Мова екрана BLUE-BUTTON') }
    });
    api.addParam({
      component: compId,
      param: { name: P + 'lang_pref', type: 'select', values: { 'uk,ru,en': 'Українська → Русский → EN', 'ru,uk,en': 'Русский → Українська → EN', 'en,uk,ru': 'English → UK → RU' }, default: 'uk,ru,en' },
      field: { name: ui('Какую озвучку показывать первой', 'Яке озвучення показувати першим'), description: ui('Порядок в списке вариантов', 'Порядок у списку варіантів') }
    });

    title(ui('Источники', 'Джерела'));
    api.addParam({
      component: compId,
      param: { type: 'button' },
      field: { name: ui('Включить / выключить источники', 'Увімкнути / вимкнути джерела'), description: ui('Поиск всегда идёт по всем включённым сразу', 'Пошук завжди йде всіма увімкненими одразу') },
      onChange: function () { openSourcesToggleModal(); }
    });
    // 2.8.1: where to search — two switches (both on = all together)
    api.addParam({
      component: compId,
      param: { name: P + 'use_builtin', type: 'trigger', default: true },
      field: { name: ui('Встроенные источники BLUE-BUTTON', 'Вбудовані джерела BLUE-BUTTON'), description: ui('Lumio, Smotret24, WTCH, Z01, UAKino и др.', 'Lumio, Smotret24, WTCH, Z01, UAKino та ін.') }
    });
    api.addParam({
      component: compId,
      param: { name: P + 'use_installed', type: 'trigger', default: true },
      field: { name: ui('Ваши плагины Lampa', 'Ваші плагіни Lampa'), description: ui('Онлайн Мод, FilmUA, Cinema, UAFresh и др. Если выключить оба переключателя — ищут все.', 'Онлайн Мод, FilmUA, Cinema, UAFresh та ін. Якщо вимкнути обидва перемикачі — шукають усі.') }
    });

    title(ui('Сеть', 'Мережа'));
    api.addParam({
      component: compId,
      param: { name: P + 'proxy_mode', type: 'select', values: { off: tr('proxy_off'), custom: tr('proxy_custom') }, default: 'off' },
      field: { name: tr('proxy_mode_label'), description: ui('Нужен, только если источники не открываются', 'Потрібен, лише якщо джерела не відкриваються') }
    });
    input('cors_proxy', tr('proxy_url_label'), 'https://…');

    title(ui('Личные токены и серверы — по желанию', 'Особисті токени та сервери — за бажанням'));
    input('fx_token', 'Filmix (FX): ' + ui('токен', 'токен'), ui('Хранится только на этом устройстве', 'Зберігається лише на цьому пристрої'));
    input('z01_prem_key', 'Z01: ' + ui('личный ключ', 'особистий ключ'), 'X-Zprem-Key');
    input('showy_token', 'Showwwy: ' + ui('токен', 'токен'), '@showybot');
    input('lvid_token', 'L-VID: ' + ui('токен', 'токен'), '@go_lampa_testbot');
    input('gpbx_uid', 'GPBX: uid', ui('Без него GPBX не работает', 'Без нього GPBX не працює'));
    input('gpbx_email', 'GPBX: e-mail', ui('Необязательно', 'Необов\'язково'));
    input('luma_token', 'Luma Vision: ' + ui('токен устройства', 'токен пристрою'), 'lumavision.online/p');
    input('custom_bwa_host', ui('Свой Lampac / BWA сервер', 'Свій Lampac / BWA сервер'), 'https://my-lampac.example');

    title(ui('Дополнительно', 'Додатково'));
    api.addParam({
      component: compId,
      param: { name: P + 'search_cache_on', type: 'trigger', default: false },
      field: { name: ui('Запоминать результаты на 20 минут', 'Запам\'ятовувати результати на 20 хвилин'), description: ui('Повторное открытие покажет прошлый список сразу. «Повторить» всё равно ищет заново.', 'Повторне відкриття покаже минулий список одразу. «Повторити» все одно шукає заново.') }
    });

    // Diagnostics stays hidden: the TV-remote combination on the BLUE-BUTTON screen opens it.
  }


  var cardButtonHooked = false;
  function attachCardButton() {
    if (cardButtonHooked) return;
    if (!root.Lampa || !root.Lampa.Listener || !root.$) return;
    cardButtonHooked = true;
    injectStyles();

    root.Lampa.Listener.follow('full', function (e) {
      if (!e || (e.type !== 'complite' && e.type !== 'complete')) return;
      try {
        var render = e.object && e.object.activity && e.object.activity.render();
        if (!render || !render.find) return;
        if (render.find('.button--bb3').length) return;

        injectStyles();
        var movie = (e.data && e.data.movie) || (e.object && e.object.card) || {};
        var btn = root.$(
          '<div class="full-start__button selector button--bb3">' +
            '<svg viewBox="0 0 24 24" fill="none">' +
              '<circle cx="12" cy="12" r="10" fill="#2563eb"/>' +
              '<polygon points="10 8 16 12 10 16 10 8" fill="#fff"/>' +
            '</svg>' +
            '<span>BLUE-BUTTON NEXT</span>' +
          '</div>'
        );

        btn.on('hover:enter click', function () {
          root.Lampa.Activity.push({
            url: '',
            title: movie.title || movie.name || 'BLUE-BUTTON NEXT',
            component: BB.COMPONENT_ID,
            movie: movie,
            page: 1
          });
        });

        var container = render.find('.full-start-new__buttons').first();
        if (!container || !container.length) container = render.find('.full-start__buttons').first();
        if (container && container.length) {
          container.prepend(btn);
        } else {
          var anchor = render.find('.view--online, .button--play').first();
          if (anchor && anchor.length && typeof anchor.after === 'function') {
            anchor.after(btn);
          }
        }
      } catch (errBtn) {}
    });
  }

  BB.UI = {
    QUALITY_OPTIONS: QUALITY_OPTIONS,
    SOURCE_COLORS: SOURCE_COLORS,
    formatSE: formatSE,
    createSecretComboDetector: createSecretComboDetector,
    filterAndSortItems: filterAndSortItems,
    getVoicesForCurrentSelection: getVoicesForCurrentSelection,
    getDistinctSortedNumbers: getDistinctSortedNumbers,
    getNormalizedSeasons: getNormalizedSeasons,
    buildSeriesSourceTree: buildSeriesSourceTree,
    getSeriesSourceFolders: getSeriesSourceFolders,
    getSeasonsForSource: getSeasonsForSource,
    getEpisodesForSourceSeason: getEpisodesForSourceSeason,
    getVariantsForSourceEpisode: getVariantsForSourceEpisode,
    buildSeriesSourceTiles: buildSeriesSourceTiles,
    groupEpisodesForSource: groupEpisodesForSource,
    testNetworkConnection: testNetworkConnection,
    AggregatorComponent: AggregatorComponent,
    openSettingsModal: openSettingsModal,
    openSourcesToggleModal: openSourcesToggleModal,
    openPluginsModal: openPluginsModal,
    openAddManualSourceModal: openAddManualSourceModal,
    registerSettings: registerSettings,
    attachCardButton: attachCardButton
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/index.js ====================

/*
 * BLUE-BUTTON NEXT 2.3.0 FULL — Resilient Bootstrap & Public Entry Point
 * Strict ES5.
 * Recovery guarantees for the primary blue button (.button--bb3):
 *   - Per-step isolated try/catch blocks so a SettingsApi or Manifest quirk NEVER blocks Component.add or attachCardButton.
 *   - Per-step idempotency flags instead of a fragile shared BB._bootstrapped flag.
 *   - Handles boot before appready, after appready, late script injection, and upgrades over older versions.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var bootState = {
    restored: false,
    component: false,
    manifest: false,
    settings: false,
    button: false
  };

  function bootstrap() {
    if (!root.Lampa) return;

    if (!bootState.restored) {
      bootState.restored = true;
      if (BB.PluginConnector && typeof BB.PluginConnector.restoreSaved === 'function') {
        try { BB.PluginConnector.restoreSaved(); } catch (e0) {}
      }
    }

    if (!bootState.component && root.Lampa.Component && typeof root.Lampa.Component.add === 'function') {
      try {
        root.Lampa.Component.add(BB.COMPONENT_ID, BB.UI.AggregatorComponent);
        bootState.component = true;
      } catch (e1) {}
    }

    if (!bootState.button && BB.UI && typeof BB.UI.attachCardButton === 'function') {
      try {
        BB.UI.attachCardButton();
        bootState.button = true;
      } catch (e2) {}
    }

    if (!bootState.manifest && root.Lampa.Manifest) {
      try {
        root.Lampa.Manifest.plugins = root.Lampa.Manifest.plugins || [];
        var alreadyInManifest = false;
        for (var i = 0; i < root.Lampa.Manifest.plugins.length; i++) {
          var p = root.Lampa.Manifest.plugins[i];
          if (p && p.component === BB.COMPONENT_ID) {
            p.version = BB.VERSION + ' ' + BB.EDITION;
            alreadyInManifest = true;
            break;
          }
        }
        if (!alreadyInManifest) {
          root.Lampa.Manifest.plugins.push({
            type: 'video',
            version: BB.VERSION + ' ' + BB.EDITION,
            name: 'BLUE-BUTTON NEXT',
            description: 'Универсальный агрегатор онлайн-источников v' + BB.VERSION + ' (' + BB.EDITION + ') — Universal Source Scanner, Series Logic Engine, Smart 4K Search.',
            component: BB.COMPONENT_ID
          });
        }
        bootState.manifest = true;
      } catch (e3) {}
    }

    // 2.6.0: analyse plugins installed in Lampa a few seconds after start (they load async)
    if (!bootState.installedScan && BB.InstalledSources && BB.Storage.get('installed_auto', true) !== false) {
      bootState.installedScan = true;
      setTimeout(function () {
        try { BB.InstalledSources.scan(false); } catch (eScan) {}
      }, 4000);
    }

    if (!bootState.settings && BB.UI && typeof BB.UI.registerSettings === 'function') {
      try {
        BB.UI.registerSettings();
        bootState.settings = true;
      } catch (e4) {}
    }
  }

  BB.bootstrap = bootstrap;
  BB.getBootState = function () {
    return {
      restored: bootState.restored,
      component: bootState.component,
      manifest: bootState.manifest,
      settings: bootState.settings,
      button: bootState.button
    };
  };
  root.BlueButtonNextV9 = BB;

  if (root.Lampa) {
    if (root.appready) {
      bootstrap();
    } else if (root.Lampa.Listener && typeof root.Lampa.Listener.follow === 'function') {
      root.Lampa.Listener.follow('app', function (e) {
        if (e && e.type === 'ready') bootstrap();
      });
      // Safe fallback in case Lampa fired app:ready before this script loaded
      setTimeout(function () {
        if (!bootState.button) bootstrap();
      }, 1200);
    } else {
      bootstrap();
    }
  }
})(typeof window !== 'undefined' ? window : global);


})();
