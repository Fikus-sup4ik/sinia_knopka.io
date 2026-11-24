/*
 * ============================================================================
 * BLUE-BUTTON NEXT 2.4.0 FULL — HYBRID ADAPTER ENGINE & SEARCH ENGINE 2.0
 * ============================================================================
 * Strict ES5 single-file bundle (39 modules). Zero external dependencies.
 * Features: 5-Priority Hybrid Adapter Engine, Persistent Auto Adapter Factory (version-aware),
 * Live Diagnostic (green ONLY after real verification), Search Engine 2.0, Series Logic Engine,
 * Restored Resilient Blue Button, 21 Built-in Adapters, Classic bb5 Dark/Blue/ANDRPROD UI.
 * ============================================================================
 */
(function () {
  'use strict';
  if (typeof window !== "undefined") {
    if (window.plugin_blue_button_next_2_4_0_full_loaded) return;
    window.plugin_blue_button_next_2_4_0_full_loaded = true;
  }


// ==================== MODULE: src/core/config.js ====================

/*
 * BLUE-BUTTON NEXT 2.4.0 FULL — Core Configuration (Hybrid Adapter Engine + Search Engine 2.0)
 * Strict ES5 module. Zero external plugin dependencies.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  BB.VERSION = '2.4.0';
  BB.EDITION = 'FULL';
  BB.RELEASE_LABEL = 'BLUE-BUTTON NEXT 2.4.0 FULL';
  BB.PLUGIN_ID = 'blue_button_next_v2_full';
  BB.COMPONENT_ID = 'blue_button_next_v2_aggregator';
  BB.STORAGE_PREFIX = 'bb9_';
  BB.BOOT_FLAG = '__bb2_4_0_full_booted__';

  BB.SOURCE_MODES = {
    INSTALLED: 'installed',
    BUILTIN: 'builtin',
    HYBRID: 'hybrid'
  };

  BB.STATUS = {
    SUCCESS: 'SUCCESS',
    EMPTY: 'EMPTY',
    HTTP_ERROR: 'HTTP_ERROR',
    NETWORK_ERROR: 'NETWORK_ERROR',
    CORS_ERROR: 'CORS_ERROR',
    TIMEOUT: 'TIMEOUT',
    PARSE_ERROR: 'PARSE_ERROR',
    AUTH_REQUIRED: 'AUTH_REQUIRED',
    DISABLED: 'DISABLED'
  };

  BB.SOURCE_TIMEOUTS = {
    lumio: 11500,
    onlinemod_cdnvideohub: 7500,
    onlinemod_anilibria: 7000,
    onlinemod_collaps: 8500,
    fx_filmix: 9000,
    onlinemod_rezka: 9500,
    smotret24: 9000,
    z01: 9500,
    wtch: 9000,
    skaz: 9500,
    arkmv: 9000,
    uafresh_uaserials: 9500,
    uafresh_uaflix: 9500,
    uafresh_eneyida: 9500,
    uafresh_uafilm: 9500,
    uafresh_kinotron: 9500,
    uafresh_anitube: 9000,
    uafresh_animeua: 9000,
    showwwy: 9500,
    lvid: 9500,
    bwa_custom: 10000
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
    bwa_custom: true
  };

  BB.DEFAULTS = {
    uiLang: '',
    sourceMode: 'hybrid',
    proxyMode: 'off',
    timeoutMs: 11000,
    maxConcurrency: 4,
    cacheTtlMs: 20 * 60 * 1000,
    cacheEnabled: true,
    langPref: 'uk,ru,en',
    preferFormat: 'hls',
    corsProxy: '',
    fxToken: '',
    z01PremKey: '',
    showyToken: '',
    lvidToken: '',
    customBwaHost: '',
    enabledSources: {
      lumio: true,
      onlinemod_rezka: true,
      onlinemod_collaps: true,
      onlinemod_cdnvideohub: true,
      onlinemod_anilibria: true,
      fx_filmix: true,
      uafresh_uaserials: true,
      uafresh_uaflix: true,
      uafresh_eneyida: true,
      uafresh_uafilm: true,
      uafresh_kinotron: true,
      uafresh_anitube: true,
      uafresh_animeua: true,
      smotret24: true,
      z01: true,
      wtch: true,
      skaz: true,
      arkmv: true,
      showwwy: false,
      lvid: false,
      bwa_custom: false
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
    if (a.indexOf(b) !== -1 || b.indexOf(a) !== -1) return 80;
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
 * BLUE-BUTTON NEXT 2.4.0 FULL — Full Bilingual i18n (Russian / Ukrainian) & Token Masking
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
      empty_results: 'По выбранным фильтрам варианты не найдены. Нажмите «Повторить» или откройте «Диагностика».',
      launching: 'Запуск',
      play_error: 'Ошибка воспроизведения',
      cache_cleared: 'Кэш поиска очищен',
      settings_title: 'Настройки BLUE-BUTTON NEXT 2.4.0 FULL',
      sec_lang: 'Язык интерфейса',
      sec_network: 'Сеть и прокси',
      sec_info: 'Информация',
      sec_source_mgmt: 'Управление источниками',
      mode_installed: 'Установленные плагины Lampa',
      mode_builtin: 'Встроенные источники',
      mode_hybrid: 'Гибридный режим',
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
      info_about: 'Разработка: ANDRPROD • BLUE-BUTTON NEXT 2.4.0 FULL — гибридный агрегатор онлайн-источников для Lampa.',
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
      btn_create_adapters: 'Создать адаптеры',
      btn_update_adapters: 'Обновить адаптеры',
      mode_all_avail: 'Все доступные источники',
      compat_COMPATIBLE: 'Совместим',
      compat_ALREADY_INTEGRATED: 'Уже встроен',
      compat_NEEDS_ADAPTER: 'Требуется адаптер',
      compat_NEEDS_ANALYSIS: 'Требуется адаптер',
      compat_INCOMPATIBLE: 'Несовместим',
      compat_CHECKING: 'Проверяется',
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
      empty_results: 'За вибраними фільтрами варіанти не знайдено. Натисніть «Повторити» або відкрийте «Діагностика».',
      launching: 'Запуск',
      play_error: 'Помилка відтворення',
      cache_cleared: 'Кеш пошуку очищено',
      settings_title: 'Налаштування BLUE-BUTTON NEXT 2.4.0 FULL',
      sec_lang: 'Мова інтерфейсу',
      sec_network: 'Мережа та проксі',
      sec_info: 'Інформація',
      sec_source_mgmt: 'Керування джерелами',
      mode_installed: 'Встановлені плагіни Lampa',
      mode_builtin: 'Вбудовані джерела',
      mode_hybrid: 'Гібридний режим',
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
      info_about: 'Розробка: ANDRPROD • BLUE-BUTTON NEXT 2.4.0 FULL — гібридний агрегатор онлайн-джерел для Lampa.',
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
      btn_create_adapters: 'Створити адаптери',
      btn_update_adapters: 'Оновити адаптери',
      mode_all_avail: 'Усі доступні джерела',
      compat_COMPATIBLE: 'Сумісний',
      compat_ALREADY_INTEGRATED: 'Вже вбудовано',
      compat_NEEDS_ADAPTER: 'Потрібен адаптер',
      compat_NEEDS_ANALYSIS: 'Потрібен адаптер',
      compat_INCOMPATIBLE: 'Несумісний',
      compat_CHECKING: 'Перевіряється',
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

  function isEnabled() {
    var v = BB.Storage.get('cache_enabled', BB.DEFAULTS.cacheEnabled);
    return v !== false && v !== 'false';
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
      items: items.slice(0, 120),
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
  CancelToken.prototype.onCancel = function (fn) {
    if (this.cancelled) {
      try { fn(); } catch (e) {}
    } else if (typeof fn === 'function') {
      this._cbs.push(fn);
    }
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
    var mode = BB.Storage.get('proxy_mode', BB.DEFAULTS.proxyMode);
    if (mode !== 'custom') return url;
    var proxy = BB.Utils.trim(BB.Storage.get('cors_proxy', BB.DEFAULTS.corsProxy));
    if (!proxy) return url;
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

    function emitOk(data, statusNum) {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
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
      if (timer) clearTimeout(timer);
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
      token.onCancel(function () {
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
 * BLUE-BUTTON NEXT v8.1.0 — Unified Clean Lampac Protocol Client
 * Strict ES5.
 * Critical v8.1.0 fixes:
 *  1) Appends full media query params (id, imdb_id, kinopoisk_id, title, original_title, year, serial, source, rjson)
 *     to EVERY balancer URL returned by /lite/events (v8.0.0 omitted them, causing 0 results!).
 *  2) Follows method="link" (search cards / voices / seasons up to 2 hops) to extract real playable streams,
 *     while never counting cards/links as playable streams.
 *  3) Tracks per-provider diagnostics (URL, transport, status, duration, cardsCount, linksCount, state, snippet).
 *  4) Enforces strict per-server & soft-deadline time budgets so slow pools (Skaz.tv) never hang past timeout.
 *  5) Detects accsdb (AUTH_REQUIRED) and rch (browser RCH) responses explicitly.
 *  6) Prevents movies from being converted into series when Lampac returns s=0/e=0.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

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
      var k, u;
      for (k in item.quality) {
        if (!Object.prototype.hasOwnProperty.call(item.quality, k)) continue;
        u = BB.Utils.decodeLampacRelayLink(item.quality[k]);
        if (BB.Utils.isDirectPlayableUrl(u)) {
          qMap[BB.Utils.parseQualityLabel(k).label !== 'Unknown' ? BB.Utils.parseQualityLabel(k).label : k] = u;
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

  function convertLampacEntries(entries, meta) {
    var results = [];
    var pendingLinks = [];
    var cardsCount = 0;
    var i, item, method, url, qMap, best, voice, season, episode, qInfo;
    var isSerial = !!meta.query.isSerial;

    for (i = 0; i < entries.length; i++) {
      item = entries[i];
      if (!item || typeof item !== 'object') continue;
      method = String(item.method || (item.url && BB.Utils.isDirectPlayableUrl(item.url) ? 'play' : '')).toLowerCase();
      voice = BB.Utils.trim(item.translate || item.voice || item.voice_name || item.title || '');

      if (isSerial) {
        var rawSVal = item.s !== undefined && item.s !== null && item.s !== "" ? item.s : (item.season !== undefined && item.season !== null && item.season !== "" ? item.season : null);
        var rawEVal = item.e !== undefined && item.e !== null && item.e !== "" ? item.e : (item.episode !== undefined && item.episode !== null && item.episode !== "" ? item.episode : null);
        var normS = BB.Utils.normalizeSeasonNumber ? BB.Utils.normalizeSeasonNumber(rawSVal, item.season_name || item.title || "") : Number(rawSVal);
        var normE = BB.Utils.normalizeEpisodeNumber ? BB.Utils.normalizeEpisodeNumber(rawEVal, item.title || "") : Number(rawEVal);
        season = (normS !== null && !isNaN(normS) && normS > 0) ? normS : (meta.query.season || null);
        episode = (normE !== null && !isNaN(normE) && normE > 0) ? normE : null;
      } else {
        // Strictly preserve movie type: never turn s=0/e=0 into a series
        season = null;
        episode = null;
      }

      if (method === 'play') {
        qMap = extractQualitiesFromLampacItem(item);
        url = BB.Utils.decodeLampacRelayLink(item.url || '');
        if (!BB.Utils.isDirectPlayableUrl(url)) {
          best = BB.Utils.pickBestQualityFromMap(qMap);
          url = best.url;
        }
        if (!BB.Utils.isDirectPlayableUrl(url)) continue;

        best = BB.Utils.pickBestQualityFromMap(qMap);
        qInfo = best.rank > 0 ? best : BB.Utils.parseQualityLabel(item.maxquality || item.quality || '');
        results.push({
          sourceId: meta.sourceId,
          sourceName: meta.sourceName + (meta.balancerName ? ' [' + meta.balancerName + ']' : ''),
          sourceGroup: meta.sourceGroup || 'lampac',
          title: item.title || meta.query.title,
          originalTitle: meta.query.originalTitle,
          year: meta.query.year,
          mediaType: isSerial ? 'tv' : 'movie',
          season: season,
          episode: episode,
          voice: voice || meta.balancerName || 'Default',
          language: BB.Utils.detectLanguageFromText(voice + ' ' + (meta.balancerName || ''), 'ru'),
          quality: qInfo.label,
          qualityRank: qInfo.rank,
          format: BB.Utils.detectStreamFormat(url, item.hls_manifest_timeout ? 'hls' : ''),
          url: url,
          qualities: qMap,
          subtitles: extractSubtitles(item),
          headers: item.headers || {},
          playableVerified: true
        });
      } else if (method === 'call' && item.url) {
        qInfo = BB.Utils.parseQualityLabel(item.maxquality || item.quality || '');
        results.push({
          sourceId: meta.sourceId,
          sourceName: meta.sourceName + (meta.balancerName ? ' [' + meta.balancerName + ']' : ''),
          sourceGroup: meta.sourceGroup || 'lampac',
          title: item.title || meta.query.title,
          originalTitle: meta.query.originalTitle,
          year: meta.query.year,
          mediaType: isSerial ? 'tv' : 'movie',
          season: season,
          episode: episode,
          voice: voice || meta.balancerName || 'Default',
          language: BB.Utils.detectLanguageFromText(voice + ' ' + (meta.balancerName || ''), 'ru'),
          quality: qInfo.label,
          qualityRank: qInfo.rank,
          format: 'hls',
          url: '',
          resolveUrl: resolveRelativeUrl(item.url, meta.host || ''),
          resolveType: 'lampac_call',
          qualities: {},
          subtitles: extractSubtitles(item),
          headers: meta.headers || {},
          playableVerified: false
        });
      } else if (method === 'link' && item.url) {
        cardsCount++;
        var maxPending = isSerial ? 24 : 3;
        if (pendingLinks.length < maxPending) {
          var rUrl = resolveRelativeUrl(item.url, meta.host || '');
          var dupLink = false;
          for (var pl = 0; pl < pendingLinks.length; pl++) {
            if (pendingLinks[pl].url === rUrl) { dupLink = true; break; }
          }
          if (!dupLink) {
            pendingLinks.push({
              url: rUrl,
              title: item.title || '',
              voice: voice
            });
          }
        }
      }
    }

    return {
      results: results,
      pendingLinks: pendingLinks,
      cardsCount: cardsCount + results.length
    };
  }

  function parseLampacResponse(raw, meta) {
    var entries = [];
    var metaFlags = { accsdb: false, rch: false, parseError: '', msg: '' };

    if (raw && typeof raw === 'object') {
      if (raw.accsdb) {
        metaFlags.accsdb = true;
        metaFlags.msg = BB.Utils.stripTags(raw.msg || 'Требуется авторизация на сервере');
      }
      if (raw.rch) {
        metaFlags.rch = true;
        metaFlags.msg = 'Сервер требует RCH (клиентский запрос из браузера Lampa)';
      }
      if (Array.isArray(raw.data)) entries = raw.data;
      else if (Array.isArray(raw.results)) entries = raw.results;
      else if (Array.isArray(raw.voice)) entries = raw.voice;
      else if (Array.isArray(raw)) entries = raw;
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

    var converted = convertLampacEntries(entries, meta);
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
      stage: '4_extract_stream'
    }, function (res) {
      if (!res || typeof res !== 'object') {
        onErr({ code: BB.STATUS.EMPTY, message: 'Пустой ответ при разрешении method=call' });
        return;
      }
      var qMap = extractQualitiesFromLampacItem(res);
      var url = BB.Utils.decodeLampacRelayLink(res.url || '');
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

  function searchLampacHost(cfg, query, ctx, onDone) {
    var servers = orderServersForContext(Array.isArray(cfg.servers) && cfg.servers.length ? cfg.servers : [cfg.host]);
    var serverIdx = 0;
    var lastError = null;
    var startedAt = Date.now();
    var totalBudget = Math.max(3000, Number(cfg.timeout || ctx.timeoutMs || 12000));
    var tracer = ctx.tracer || null;

    function remainingMs() {
      return Math.max(0, totalBudget - (Date.now() - startedAt));
    }

    function queryBalancerWithLinks(bal, host, baseParams, headers, balDone) {
      var balStart = Date.now();
      var fullBalUrl = BB.Utils.appendQueryParams(bal.url, baseParams);
      var subTimeout = Math.min(Math.max(2000, remainingMs() - 400), 6500);
      if (subTimeout < 1200) {
        balDone([], {
          name: bal.name,
          url: BB.Utils.sanitizeUrl(fullBalUrl),
          transport: 'skipped',
          status: 0,
          durationMs: 0,
          cardsCount: 0,
          linksCount: 0,
          state: BB.STATUS.TIMEOUT,
          error: 'Недостаточно оставшегося времени бюджета'
        });
        return;
      }

      BB.Http.getText(fullBalUrl, {
        headers: headers,
        cancelToken: ctx.cancelToken,
        timeout: subTimeout,
        tracer: tracer,
        stage: '2_fetch_balancer:' + bal.name
      }, function (raw, meta) {
        var parsed = parseLampacResponse(raw, {
          sourceId: cfg.sourceId,
          sourceName: cfg.sourceName,
          sourceGroup: cfg.sourceGroup || 'lampac',
          balancerName: bal.name,
          host: host,
          headers: headers,
          query: query
        });

        if (parsed.accsdb) {
          balDone([], {
            name: bal.name,
            url: meta.url,
            transport: meta.transport,
            status: meta.status,
            durationMs: Date.now() - balStart,
            cardsCount: 0,
            linksCount: 0,
            state: BB.STATUS.AUTH_REQUIRED,
            snippet: BB.Utils.safeSnippet(raw, 140),
            error: parsed.msg || 'Требуется авторизация (accsdb)'
          });
          return;
        }

        if (parsed.parseError && !parsed.results.length && !parsed.pendingLinks.length) {
          balDone([], {
            name: bal.name,
            url: meta.url,
            transport: meta.transport,
            status: meta.status,
            durationMs: Date.now() - balStart,
            cardsCount: 0,
            linksCount: 0,
            state: BB.STATUS.PARSE_ERROR,
            snippet: BB.Utils.safeSnippet(raw, 140),
            error: 'Ошибка парсинга: ' + parsed.parseError
          });
          return;
        }

        // If direct streams found, return immediately
        if (parsed.results.length || !parsed.pendingLinks.length || remainingMs() < 1500) {
          balDone(parsed.results, {
            name: bal.name,
            url: meta.url,
            transport: meta.transport,
            status: meta.status,
            durationMs: Date.now() - balStart,
            cardsCount: parsed.cardsCount,
            linksCount: parsed.results.length,
            state: parsed.results.length ? BB.STATUS.SUCCESS : BB.STATUS.EMPTY,
            snippet: parsed.results.length ? '' : BB.Utils.safeSnippet(raw, 140),
            error: parsed.rch ? parsed.msg : ''
          });
          return;
        }

        // Follow ALL season/page links for series (up to 24), or up to 2 for movies!
        var linksToFollow = parsed.pendingLinks.slice(0, query && query.isSerial ? 24 : 2);
        var hopResults = [];
        var hopPending = linksToFollow.length;
        var hopDoneCount = 0;

        function finishHop() {
          hopDoneCount++;
          if (hopDoneCount >= hopPending) {
            balDone(hopResults, {
              name: bal.name,
              url: meta.url,
              transport: meta.transport,
              status: meta.status,
              durationMs: Date.now() - balStart,
              cardsCount: parsed.cardsCount,
              linksCount: hopResults.length,
              state: hopResults.length ? BB.STATUS.SUCCESS : BB.STATUS.EMPTY,
              snippet: hopResults.length ? '' : BB.Utils.safeSnippet(raw, 120),
              error: ''
            });
          }
        }

        for (var l = 0; l < linksToFollow.length; l++) {
          (function (lnk) {
            var hopUrl = BB.Utils.appendQueryParams(lnk.url, { rjson: 'true' });
            var hopTimeout = Math.min(Math.max(1500, remainingMs() - 300), 4000);
            BB.Http.getText(hopUrl, {
              headers: headers,
              cancelToken: ctx.cancelToken,
              timeout: hopTimeout,
              tracer: tracer,
              stage: '3_follow_link:' + bal.name
            }, function (hopRaw) {
              var hopParsed = parseLampacResponse(hopRaw, {
                sourceId: cfg.sourceId,
                sourceName: cfg.sourceName,
                sourceGroup: cfg.sourceGroup || 'lampac',
                balancerName: bal.name,
                host: host,
                headers: headers,
                query: query
              });
              for (var r = 0; r < hopParsed.results.length; r++) hopResults.push(hopParsed.results[r]);
              finishHop();
            }, function () {
              finishHop();
            });
          })(linksToFollow[l]);
        }
      }, function (err) {
        balDone([], {
          name: bal.name,
          url: err.url || BB.Utils.sanitizeUrl(fullBalUrl),
          transport: err.transport || 'unknown',
          status: err.status || 0,
          durationMs: Date.now() - balStart,
          cardsCount: 0,
          linksCount: 0,
          state: err.code || BB.STATUS.HTTP_ERROR,
          snippet: err.snippet || '',
          error: err.message || 'Balancer request failed'
        });
      });
    }

    function tryServer() {
      if (ctx.cancelToken && ctx.cancelToken.cancelled) {
        onDone({ items: [], error: { code: BB.STATUS.TIMEOUT, message: 'Запрос отменён' } });
        return;
      }
      var rem = remainingMs();
      if (serverIdx >= servers.length || rem < 1200) {
        onDone({
          items: [],
          error: lastError || { code: BB.STATUS.TIMEOUT, message: 'Серверы не ответили в пределах лимита времени' }
        });
        return;
      }
      var host = normalizeHost(servers[serverIdx++]);
      var headers = cfg.headers || null;
      var extra = cfg.extraParams || {};
      var eventsPath = cfg.eventsPath || '/lite/events';
      var baseParams = buildMediaParams(query, extra);
      var evParams = {};
      for (var k in baseParams) {
        if (Object.prototype.hasOwnProperty.call(baseParams, k)) evParams[k] = baseParams[k];
      }
      evParams.life = 'false';
      var eventsUrl = host + eventsPath + '?' + BB.Utils.buildQuery(evParams);
      // Per-server probe budget prevents multi-server pools (like Skaz.tv 7 mirrors) from blowing past 12s
      var isPrimaryServer = (serverIdx === 1);
      var serverProbeTimeout = isPrimaryServer
        ? Math.min(6000, Math.max(2500, rem - 300))
        : Math.min(3200, Math.max(1400, rem - 300));

      BB.Http.getJSON(eventsUrl, {
        headers: headers,
        cancelToken: ctx.cancelToken,
        timeout: serverProbeTimeout,
        tracer: tracer,
        stage: '1_search_events'
      }, function (evRes) {
        if (evRes && evRes.accsdb) {
          onDone({
            items: [],
            error: {
              code: BB.STATUS.AUTH_REQUIRED,
              message: BB.Utils.stripTags(evRes.msg || 'Сервер требует авторизацию (accsdb)')
            }
          });
          return;
        }

        var balancers = [];
        if (Array.isArray(evRes)) {
          balancers = evRes;
        } else if (evRes && Array.isArray(evRes.online)) {
          balancers = evRes.online;
        } else if (evRes && Array.isArray(evRes.data)) {
          balancers = evRes.data;
        }

        var selected = [];
        var i, b, bUrl, bName, low;
        for (i = 0; i < balancers.length; i++) {
          b = balancers[i];
          if (!b || b.show === false || !b.url) continue;
          bUrl = resolveRelativeUrl(b.url, host);
          bName = BB.Utils.trim(b.name || b.balanser || 'Balancer');
          if (cfg.allowBalancers && cfg.allowBalancers.length) {
            low = String(b.balanser || bName).toLowerCase();
            if (cfg.allowBalancers.indexOf(low) === -1) continue;
          }
          selected.push({ name: bName, key: String(b.balanser || bName).toLowerCase(), url: bUrl });
          if (selected.length >= (cfg.maxBalancers || 12)) break;
        }

        if (tracer) {
          tracer.setStage('1_search_card', selected.length ? 'OK' : 'EMPTY', 'Балансеров: ' + selected.length);
        }

        if (!selected.length) {
          onDone({ items: [], error: null });
          return;
        }

        var allItems = [];
        var totalCards = 0;
        var pending = selected.length;
        var finishedAll = false;
        var softTimer = null;

        function completeAll() {
          if (finishedAll) return;
          finishedAll = true;
          if (softTimer) clearTimeout(softTimer);
          if (tracer) {
            tracer.setCounts(totalCards, allItems.length);
            tracer.setStage('4_extract_stream', allItems.length ? 'OK' : 'EMPTY', 'Потоков: ' + allItems.length);
          }
          onDone({ items: allItems, pagesFetched: Math.max(1, selected.length), loadComplete: pending <= 0, error: null });
        }

        // Soft deadline: return already-collected results 600ms before hard timeout
        var softWait = Math.max(1500, remainingMs() - 600);
        softTimer = setTimeout(function () {
          completeAll();
        }, softWait);

        var balQueueIdx = 0;
        var balActive = 0;
        var maxBalConc = 6;
        function launchBalancers() {
          while (!finishedAll && balActive < maxBalConc && balQueueIdx < selected.length) {
            (function (bal) {
              balActive++;
              queryBalancerWithLinks(bal, host, baseParams, headers, function (items, diagInfo) {
                if (tracer && typeof tracer.addProvider === 'function') {
                  tracer.addProvider(diagInfo);
                }
                totalCards += (diagInfo && diagInfo.cardsCount) || 0;
                for (var r = 0; r < items.length; r++) allItems.push(items[r]);
                balActive--;
                pending--;
                if (pending <= 0) completeAll();
                else launchBalancers();
              });
            })(selected[balQueueIdx++]);
          }
        }
        launchBalancers();
      }, function (err) {
        lastError = err;
        if (serverIdx < servers.length && remainingMs() >= 1400) {
          tryServer();
        } else {
          onDone({ items: [], error: lastError });
        }
      });
    }

    tryServer();
  }

  BB.LampacClient = {
    buildMediaParams: buildMediaParams,
    parseHtmlVideosItems: parseHtmlVideosItems,
    parseLampacResponse: parseLampacResponse,
    resolveCallUrl: resolveCallUrl,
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
    var hasDirectStream = BB.Utils.isDirectPlayableUrl(url);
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
      resolveUrl: hasDeferredResolve ? resolveUrl : '',
      resolveType: hasDeferredResolve ? raw.resolveType : '',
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
      urlKey = item.url ? (item.sourceId + '::' + canonicalizeUrl(item.url)) : '';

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

  function getSourceMode() {
    var m = BB.Storage.get('source_mode', BB.DEFAULTS.sourceMode || 'hybrid');
    if (m === 'installed' || m === 'builtin' || m === 'hybrid') return m;
    return 'hybrid';
  }

  function setSourceMode(mode) {
    var valid = (mode === 'installed' || mode === 'builtin' || mode === 'hybrid') ? mode : 'hybrid';
    BB.Storage.set('source_mode', valid);
    return valid;
  }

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

  function matchesMode(adapter, mode) {
    var origin = adapter.origin || 'builtin';
    if (mode === 'builtin') return origin === 'builtin';
    if (mode === 'installed') return origin === 'installed' || origin === 'manual';
    return true; // 'hybrid' runs built-in + installed + manual simultaneously
  }

  function getEnabledAdapters(query) {
    var map = getEnabledMap();
    var mode = getSourceMode();
    var out = [];
    var isSerial = !!(query && query.isSerial);
    for (var i = 0; i < order.length; i++) {
      var a = adapters[order[i]];
      if (!a || !map[a.id]) continue;
      if (!matchesMode(a, mode)) continue;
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
    var finished = false;

    function doneOnce(loadComplete) {
      if (finished) return;
      finished = true;
      onDone({
        items: allRaw,
        pagesFetched: pagesFetched,
        loadComplete: !!loadComplete,
        errors: errors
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
    var base = Number(globalTimeoutMs || BB.Storage.get('timeout_ms', BB.DEFAULTS.timeoutMs)) || 11000;
    var perSource = BB.SOURCE_TIMEOUTS && BB.SOURCE_TIMEOUTS[adapterId];
    if (!perSource) return base;
    // Scale proportionally if user changed global timeout, keeping per-source differentiation
    if (base !== BB.DEFAULTS.timeoutMs) {
      return Math.max(2000, Math.min(base, perSource));
    }
    return perSource;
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

    function recompute() {
      var deduped = BB.Deduplication.deduplicate(allRawItems);
      sortedItems = BB.QualitySorter.sortResults(deduped, opts);
      return sortedItems;
    }

    function start() {
      // 1. Return valid cached results immediately unless forceRefresh is set
      if (!opts.forceRefresh && BB.CacheManager) {
        var cached = BB.CacheManager.get(query);
        if (cached && cached.items && cached.items.length) {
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
        var a4k = (BB.FOUR_K_CAPABLE && BB.FOUR_K_CAPABLE[a.id]) ? 1 : 0;
        var b4k = (BB.FOUR_K_CAPABLE && BB.FOUR_K_CAPABLE[b.id]) ? 1 : 0;
        if (b4k !== a4k) return b4k - a4k;
        return (b.priority || 0) - (a.priority || 0);
      });

      var i;
      for (i = 0; i < allRegistered.length; i++) {
        var reg = allRegistered[i];
        var isOn = BB.SourceManager.isEnabled(reg.id);
        statuses[reg.id] = {
          id: reg.id,
          name: reg.name,
          group: reg.group,
          state: isOn ? 'QUEUED' : BB.STATUS.DISABLED,
          count: 0,
          cardsFound: 0,
          streamsFound: 0,
          latencyMs: 0,
          error: isOn ? null : (reg.authRequired ? 'Отключён (требуется личный токен/сервер)' : 'Отключён пользователем'),
          trace: null
        };
      }

      bus.emit('search:start', { query: query, totalSources: enabled.length, statuses: statuses });

      if (!enabled.length) {
        finished = true;
        if (cacheKey && inFlightByKey[cacheKey] === cancelToken) delete inFlightByKey[cacheKey];
        bus.emit('search:complete', { query: query, items: [], statuses: statuses, elapsedMs: Date.now() - startedAt });
        return;
      }

      var maxConc = Math.max(1, Number(opts.maxConcurrency || BB.Storage.get('max_concurrency', BB.DEFAULTS.maxConcurrency)) || 6);
      var globalTimeoutMs = Math.max(2000, Number(opts.timeoutMs || BB.Storage.get('timeout_ms', BB.DEFAULTS.timeoutMs)) || 11000);
      var queueIdx = 0;
      var active = 0;
      var completed = 0;

      function launchNext() {
        while (!cancelToken.cancelled && active < maxConc && queueIdx < enabled.length) {
          runAdapter(enabled[queueIdx++]);
        }
      }

      function finishAdapter(adapter, t0, items, err, tracer, seriesStats) {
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

        var state;
        if (norm.length > 0) state = BB.STATUS.SUCCESS;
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
          loadComplete: sDiag ? sDiag.loadComplete : !err,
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
          error: err ? (err.message || String(err)) : null,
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
        if (completed >= enabled.length || cancelToken.cancelled) {
          if (!finished) {
            finished = true;
            if (cacheKey && inFlightByKey[cacheKey] === cancelToken) delete inFlightByKey[cacheKey];
            if (!cancelToken.cancelled && BB.CacheManager && current.length > 0) {
              BB.CacheManager.set(query, current, statuses);
            }
            bus.emit('search:complete', {
              query: query,
              items: current,
              statuses: statuses,
              fromCache: false,
              elapsedMs: Date.now() - startedAt
            });
          }
        } else {
          launchNext();
        }
      }

      function runAdapter(adapter) {
        // Guard: never launch the same source twice within one session
        if (launchedInSession[adapter.id]) {
          completed++;
          if (completed >= enabled.length && !finished) {
            finished = true;
            bus.emit("search:complete", { query: query, items: sortedItems.slice(), statuses: statuses, fromCache: false, elapsedMs: Date.now() - startedAt });
          }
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

        statuses[adapter.id].state = 'LOADING';
        bus.emit('source:start', { adapterId: adapter.id, status: statuses[adapter.id] });

        var adapterTimer = setTimeout(function () {
          if (settled) return;
          settled = true;
          adapterToken.cancel();
          finishAdapter(adapter, t0, [], {
            code: BB.STATUS.TIMEOUT,
            message: 'Таймаут источника (' + adapterTimeout + ' мс) — зависшие запросы отменены'
          }, tracer);
        }, adapterTimeout);

        var ctx = {
          cancelToken: adapterToken,
          timeoutMs: adapterTimeout,
          tracer: tracer
        };

        try {
          if (query.isSerial && BB.SeriesLogicEngine) {
            BB.SeriesLogicEngine.fetchAllPagesForAdapter(adapter, query, ctx, function (fetchRes) {
              if (settled) return;
              settled = true;
              clearTimeout(adapterTimer);
              var fItems = (fetchRes && Array.isArray(fetchRes.items)) ? fetchRes.items : [];
              var fErr = (fetchRes && fetchRes.errors && fetchRes.errors.length && !fItems.length)
                ? { code: BB.STATUS.HTTP_ERROR, message: fetchRes.errors[0] }
                : null;
              finishAdapter(adapter, t0, fItems, fErr, tracer, fetchRes);
            });
          } else {
            adapter.search(query, ctx, function (res) {
              if (settled) return;
              settled = true;
              clearTimeout(adapterTimer);
              var items = res && Array.isArray(res.items) ? res.items : (Array.isArray(res) ? res : []);
              var err = res && res.error ? res.error : null;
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
    if (item.playableVerified && BB.Utils.isDirectPlayableUrl(item.url)) {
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
        if (!resolved || !BB.Utils.isDirectPlayableUrl(resolved.url)) {
          onErr({ code: BB.STATUS.PARSE_ERROR, message: 'Адаптер не вернул прямой видеопоток' });
          return;
        }
        item.url = resolved.url;
        if (resolved.qualities) item.qualities = resolved.qualities;
        if (resolved.subtitles) item.subtitles = resolved.subtitles;
        if (resolved.headers) item.headers = resolved.headers;
        item.format = BB.Utils.detectStreamFormat(resolved.url, resolved.format);
        item.playableVerified = true;
        onOk(item);
      }, onErr);
      return;
    }

    onErr({ code: BB.STATUS.PARSE_ERROR, message: 'У элемента нет прямой видеоссылки и резолвера' });
  }

  function play(item, allItems, query, onComplete, onError) {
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

        var maxTr = Math.min(translators.length, 4);
        var pending = maxTr;
        var results = directItems.slice();
        var finished = false;
        var softTimer = setTimeout(function () {
          if (finished) return;
          finished = true;
          if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'TIMEOUT', 'Потоков: ' + results.length);
          done({ items: results, error: null });
        }, Math.max(1500, remMs() - 300));

        for (var t = 0; t < maxTr; t++) {
          (function (tr) {
            var ajaxUrl = host + '/ajax/get_cdn_series/?t=' + Date.now();
            var postBody = query.isSerial
              ? BB.Utils.buildQuery({ id: bestCard.id, translator_id: tr.id, season: query.season || 1, episode: query.episode || 1, action: 'get_stream' })
              : BB.Utils.buildQuery({ id: bestCard.id, translator_id: tr.id, action: 'get_movie' });

            BB.Http.postText(ajaxUrl, postBody, {
              cancelToken: ctx.cancelToken,
              timeout: Math.min(4000, remMs()),
              useProxy: true,
              headers: { 'X-Requested-With': 'XMLHttpRequest' },
              tracer: tracer,
              stage: '4_extract_stream'
            }, function (respText) {
              try {
                var json = JSON.parse(respText);
                if (json && json.success && json.url) {
                  var parsed = parseStreamPayload(json.url, json.subtitle || '', {
                    title: query.title,
                    originalTitle: query.originalTitle,
                    year: query.year,
                    isSerial: query.isSerial,
                    season: query.isSerial ? (query.season || 1) : null,
                    episode: query.isSerial ? (query.episode || 1) : null,
                    voice: tr.name,
                    host: host
                  });
                  if (parsed) results.push(parsed);
                }
              } catch (e) {}
              pending--;
              if (pending <= 0 && !finished) {
                finished = true;
                clearTimeout(softTimer);
                if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'EMPTY', 'Потоков: ' + results.length);
                done({ items: results, error: null });
              }
            }, function () {
              pending--;
              if (pending <= 0 && !finished) {
                finished = true;
                clearTimeout(softTimer);
                if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'EMPTY', 'Потоков: ' + results.length);
                done({ items: results, error: null });
              }
            });
          })(translators[t]);
        }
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
    search: search
  });

  BB.Adapters = BB.Adapters || {};
  BB.Adapters.onlinemod_rezka = {
    parseSearchCards: parseSearchCards,
    parseTranslators: parseTranslators,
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
        if (row.vkId) filtered.push(row);
        if (filtered.length >= 4) break;
      }

      if (tracer) tracer.setStage('3_extract_variants', filtered.length ? 'OK' : 'EMPTY', 'Выбрано vkId: ' + filtered.length);
      if (!filtered.length) {
        done({ items: [], error: null });
        return;
      }

      var results = [];
      var pending = filtered.length;
      var settled = false;
      var softWait = Math.max(1500, remMs() - 400);
      var softTimer = setTimeout(function () {
        if (settled) return;
        settled = true;
        if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'TIMEOUT', 'Потоков до лимита: ' + results.length);
        done({
          items: results,
          error: results.length ? null : { code: BB.STATUS.TIMEOUT, message: 'CDNVideoHub video/ не успел ответить в лимит времени' }
        });
      }, softWait);

      var subTimeout = Math.min(4000, softWait);
      for (var j = 0; j < filtered.length; j++) {
        (function (entry) {
          var vUrl = API_BASE + 'video/' + encodeURIComponent(entry.vkId);
          BB.Http.getJSON(vUrl, {
            cancelToken: ctx.cancelToken,
            timeout: subTimeout,
            useProxy: true,
            tracer: tracer,
            stage: '4_extract_stream'
          }, function (vJson) {
            if (settled) return;
            var qMap = extractVideoQualities(vJson);
            var best = BB.Utils.pickBestQualityFromMap(qMap);
            if (best.url) {
              var voice = entry.voiceStudio || entry.voiceType || 'CDNVideoHub';
              results.push({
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
            pending--;
            if (pending <= 0 && !settled) {
              settled = true;
              clearTimeout(softTimer);
              if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'EMPTY', 'Потоков: ' + results.length);
              done({ items: results, error: null });
            }
          }, function () {
            if (settled) return;
            pending--;
            if (pending <= 0 && !settled) {
              settled = true;
              clearTimeout(softTimer);
              if (tracer) tracer.setStage('4_extract_stream', results.length ? 'OK' : 'EMPTY', 'Потоков: ' + results.length);
              done({ items: results, error: null });
            }
          });
        })(filtered[j]);
      }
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
    search: search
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
          var sc = Math.max(
            BB.Utils.scoreTitleMatch(mainT, query.title),
            BB.Utils.scoreTitleMatch(engT, query.originalTitle)
          );
          if (query.year && String(r.year) === String(query.year)) sc += 20;
          if (sc > bestScore) { bestScore = sc; best = r; }
        }

        if (bestScore < 35) {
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

  function getApiHosts() {
    var httpsHosts = [
      'https://filmixapp.vip/api/v2/',
      'https://filmixapp.cyou/api/v2/'
    ];
    if (BB.Utils.isHttpsContext()) return httpsHosts;
    return httpsHosts.concat([
      'http://filmixapp.vip/api/v2/',
      'http://filmixapp.cyou/api/v2/'
    ]);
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

  function expandFilmixTemplate(urlTemplate, qualitiesArr) {
    var qMap = {};
    var u = BB.Utils.trim(urlTemplate);
    if (!u) return qMap;
    if (u.indexOf('%s') !== -1 && Array.isArray(qualitiesArr)) {
      for (var i = 0; i < qualitiesArr.length; i++) {
        var q = String(qualitiesArr[i]);
        var expanded = u.replace('%s', q);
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
        var qMap = expandFilmixTemplate(mv.link, [2160, 1440, 1080, 720, 480, 360]);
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
        timeout: Math.min(4500, remMs()),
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
          timeout: Math.min(5000, remMs()),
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
    { id: 'uafresh_animeua',   name: 'UAFresh: AnimeUA',   domain: 'https://animeua.club', animeOnly: true }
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

        BB.Http.getText(best.url, {
          cancelToken: ctx.cancelToken,
          timeout: Math.min(4000, remMs()),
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

          var maxIf = Math.min(iframes.length, 3);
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
                timeout: Math.min(3800, remMs()),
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
    enabledByDefault: true,
    authRequired: false,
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
    enabledByDefault: true,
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
    authNote: 'Оригинальный app.bwa.ad/online.js сильно обфусцирован. Укажите свой URL сервера BWA/Lampac в настройках и включите источник.',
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
    { re: /app\.bwa|\bbwa\b/i, builtinId: 'bwa_custom', label: 'BWA / Custom Lampac' }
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


// ==================== MODULE: src/discovery/auto_adapter_factory.js ====================

/*
 * BLUE-BUTTON NEXT 2.4.0 FULL — Auto Adapter Factory
 * Strict ES5.
 * Creates, persists, updates (on plugin version change), disables, and removes standardized
 * BB.AdapterAPI adapters for compatible installed Lampa plugins.
 *   - Never modifies original plugin code.
 *   - Never extracts private tokens, cookies, or passwords.
 *   - Persists verified adapters in BB.Storage so they survive Lampa restarts.
 *   - Prevents duplicate adapter registration.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var STORAGE_KEY = 'auto_adapters_v24';
  var STATIC_HOSTS_RE = /(^|\.)(raw\.githubusercontent\.com|githubusercontent\.com|github\.com|github\.io|gitlab\.io|jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|pages\.dev|netlify\.app|vercel\.app)$/i;
  var LAMPAC_URL_RE = /(?:\/online(?:\.js|\/js\/)|\/lite(?:\/|$)|:9118(?:\/|$)|(?:^|\.)bwa\.(?:ad|to))/i;

  function loadSavedMap() {
    var raw = BB.Storage.get(STORAGE_KEY, {});
    return (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
  }

  function saveMap(map) {
    BB.Storage.set(STORAGE_KEY, map);
  }

  function extractHostOrigin(url) {
    var m = /^(https?:\/\/[^\/\s?#]+)/i.exec(String(url || ''));
    return m ? m[1] : '';
  }

  function isKnownLampacUrl(url) {
    var u = BB.Utils.trim(url || '');
    if (!/^https?:\/\//i.test(u)) return false;
    var hostM = /^https?:\/\/([^\/:]+)/i.exec(u);
    if (!hostM || STATIC_HOSTS_RE.test(hostM[1])) return false;
    return LAMPAC_URL_RE.test(u);
  }

  function buildPublicApiAdapter(adapterId, plugin) {
    var apiObj = plugin.apiRef;
    var searchFn = plugin.searchMethod;
    var resolveFn = plugin.resolveMethod;
    var caps = plugin.capabilities || {};

    return {
      id: adapterId,
      name: plugin.name,
      version: plugin.version || '1.0',
      origin: 'installed',
      group: 'installed',
      protocol: 'auto_public_api',
      priority: 76,
      enabledByDefault: true,
      authRequired: !!plugin.authRequired,
      supportsMovies: caps.movies !== false,
      supportsSeries: caps.series !== false,
      supportsSeasons: caps.seasons !== false,
      supportsEpisodes: caps.episodes !== false,
      supportsPlayback: caps.playback !== false,
      isCustomConnection: true,
      attribution: 'Auto Adapter Factory (Public API): ' + plugin.name,
      initialize: typeof apiObj.initialize === 'function' ? function (cfg) { return apiObj.initialize(cfg); } : undefined,
      searchMovie: typeof apiObj.searchMovie === 'function' ? function (q, ctx, done) { return apiObj.searchMovie(q, ctx, done); } : undefined,
      searchSeries: typeof apiObj.searchSeries === 'function' ? function (q, ctx, done) { return apiObj.searchSeries(q, ctx, done); } : undefined,
      getSeasons: typeof apiObj.getSeasons === 'function' ? function (q, ctx, done) { return apiObj.getSeasons(q, ctx, done); } : undefined,
      getEpisodes: typeof apiObj.getEpisodes === 'function' ? function (q, s, ctx, done) { return apiObj.getEpisodes(q, s, ctx, done); } : undefined,
      getStreams: resolveFn ? function (item, ctx, onOk, onErr) {
        try { if (resolveFn === "getStreams" || resolveFn === "getStream") apiObj[resolveFn](item, ctx, onOk, onErr); else apiObj[resolveFn](item, onOk, onErr); } catch (e) { onErr({ code: BB.STATUS.PARSE_ERROR, message: String(e && e.message || e) }); }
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
              if (!called) { called = true; done({ items: [], error: { code: BB.STATUS.HTTP_ERROR, message: String(e && e.message || e) } }); }
            });
          } else if (Array.isArray(ret)) {
            finish(ret);
          }
        } catch (ex) {
          done({ items: [], error: { code: BB.STATUS.PARSE_ERROR, message: String(ex && ex.message || ex) } });
        }
      }
    };
  }

  function buildLampacServerAdapter(adapterId, name, version, hostOrigin) {
    return {
      id: adapterId,
      name: name,
      version: version || '1.0',
      origin: 'installed',
      group: 'installed',
      protocol: 'auto_lampac_interface',
      priority: 72,
      enabledByDefault: true,
      authRequired: false,
      supportsMovies: true,
      supportsSeries: true,
      supportsSeasons: true,
      supportsEpisodes: true,
      supportsPlayback: true,
      isCustomConnection: true,
      attribution: 'Auto Adapter Factory (Lampac/BWA Server): ' + hostOrigin,
      search: function (query, ctx, done) {
        if (!BB.LampacClient) {
          done({ items: [], error: { code: BB.STATUS.EMPTY, message: 'LampacClient недоступен' } });
          return;
        }
        BB.LampacClient.searchLampacHost({
          sourceId: adapterId,
          sourceName: name,
          sourceGroup: 'installed',
          host: hostOrigin,
          servers: [hostOrigin],
          timeout: ctx && ctx.timeoutMs ? ctx.timeoutMs : 9000
        }, query, ctx || {}, done);
      }
    };
  }

  function createForPlugin(plugin, strategy) {
    if (!plugin || !plugin.id) return { ok: false, message: 'Некорректный объект плагина' };
    var adapterId = 'auto_' + plugin.id;
    var rawAdapter = null;
    var hostOrigin = '';

    if (strategy === 'PUBLIC_API' || strategy === 'OFFICIAL_PROVIDER') {
      if (!plugin.apiRef || !plugin.searchMethod) {
        return { ok: false, message: 'Публичный интерфейс плагина недоступен' };
      }
      rawAdapter = buildPublicApiAdapter(adapterId, plugin);
    } else if (strategy === 'KNOWN_INTERFACE') {
      hostOrigin = extractHostOrigin(plugin.url);
      if (!hostOrigin || !isKnownLampacUrl(plugin.url)) {
        return { ok: false, message: 'URL не соответствует поддерживаемому интерфейсу Lampac/BWA' };
      }
      rawAdapter = buildLampacServerAdapter(adapterId, plugin.name, plugin.version, hostOrigin);
    } else {
      return { ok: false, message: 'Неподдерживаемая стратегия создания адаптера: ' + strategy };
    }

    var registered = BB.SourceManager.register(rawAdapter);
    if (!registered) return { ok: false, message: 'Не удалось зарегистрировать адаптер' };

    var map = loadSavedMap();
    var prev = map[plugin.id];
    var nowIso = new Date().toISOString();
    var enabled = prev ? (prev.enabled !== false) : true;
    BB.SourceManager.setEnabled(adapterId, enabled);

    map[plugin.id] = {
      pluginId: plugin.id,
      adapterId: adapterId,
      name: plugin.name,
      sourceVersion: String(plugin.version || ''),
      strategy: strategy,
      hostOrigin: hostOrigin,
      url: plugin.url || '',
      enabled: enabled,
      createdAt: prev ? prev.createdAt : nowIso,
      updatedAt: nowIso
    };
    saveMap(map);

    if (BB.Logger) BB.Logger.info('AutoAdapterFactory', 'Created/updated adapter ' + adapterId + ' (' + strategy + ', v' + (plugin.version || '-') + ')');
    return { ok: true, adapterId: adapterId, updated: !!prev, strategy: strategy, message: 'Адаптер «' + plugin.name + '» создан (' + strategy + ').' };
  }

  function updateIfVersionChanged(plugin) {
    if (!plugin || !plugin.id) return { updated: false };
    var map = loadSavedMap();
    var rec = map[plugin.id];
    if (!rec) return { updated: false };
    var newVer = String(plugin.version || '');
    if (rec.sourceVersion === newVer && BB.SourceManager.get(rec.adapterId)) {
      return { updated: false, adapterId: rec.adapterId };
    }
    var res = createForPlugin(plugin, rec.strategy);
    return { updated: !!(res && res.ok), adapterId: rec.adapterId, oldVersion: rec.sourceVersion, newVersion: newVer };
  }

  function setEnabled(pluginId, enabled) {
    var map = loadSavedMap();
    var rec = map[pluginId];
    if (!rec) return { ok: false, message: 'Адаптер не найден' };
    rec.enabled = !!enabled;
    rec.updatedAt = new Date().toISOString();
    saveMap(map);
    if (BB.SourceManager.get(rec.adapterId)) {
      BB.SourceManager.setEnabled(rec.adapterId, rec.enabled);
    }
    return { ok: true, message: 'Адаптер «' + rec.name + '» ' + (rec.enabled ? 'включён' : 'отключён') + '.' };
  }

  function remove(pluginId) {
    var map = loadSavedMap();
    var rec = map[pluginId];
    if (rec) {
      if (BB.SourceManager.get(rec.adapterId)) {
        BB.SourceManager.setEnabled(rec.adapterId, false);
        BB.SourceManager.unregister(rec.adapterId);
      }
      delete map[pluginId];
      saveMap(map);
    }
    return { ok: true, message: 'Адаптер удалён (исходный плагин не затронут).' };
  }

  function listSaved() {
    var map = loadSavedMap();
    var out = [];
    for (var k in map) {
      if (Object.prototype.hasOwnProperty.call(map, k)) out.push(map[k]);
    }
    return out;
  }

  function restoreSaved() {
    var map = loadSavedMap();
    var scanned = BB.PluginDiscovery ? BB.PluginDiscovery.scan() : [];
    var byId = {};
    for (var i = 0; i < scanned.length; i++) byId[scanned[i].id] = scanned[i];

    var restored = 0;
    for (var pid in map) {
      if (!Object.prototype.hasOwnProperty.call(map, pid)) continue;
      var rec = map[pid];
      if (!rec) continue;
      if (rec.strategy === 'KNOWN_INTERFACE' && rec.hostOrigin) {
        var ad = buildLampacServerAdapter(rec.adapterId, rec.name, rec.sourceVersion, rec.hostOrigin);
        if (BB.SourceManager.register(ad)) {
          BB.SourceManager.setEnabled(rec.adapterId, rec.enabled !== false);
          restored++;
        }
      } else if (byId[pid] && byId[pid].apiRef) {
        var r = createForPlugin(byId[pid], rec.strategy);
        if (r && r.ok) {
          BB.SourceManager.setEnabled(rec.adapterId, rec.enabled !== false);
          restored++;
        }
      }
    }
    if (BB.Logger) BB.Logger.info('AutoAdapterFactory', 'Restored ' + restored + ' persisted adapter(s) on boot');
    return restored;
  }

  BB.AutoAdapterFactory = {
    isKnownLampacUrl: isKnownLampacUrl,
    createForPlugin: createForPlugin,
    updateIfVersionChanged: updateIfVersionChanged,
    setEnabled: setEnabled,
    remove: remove,
    listSaved: listSaved,
    restoreSaved: restoreSaved
  };
})(typeof window !== 'undefined' ? window : global);


// ==================== MODULE: src/discovery/hybrid_adapter_engine.js ====================

/*
 * BLUE-BUTTON NEXT 2.4.0 FULL — Hybrid Adapter Engine & Sanitized Ring-Buffer Logger
 * Strict ES5.
 * Implements the 5-priority resolution cascade for every discovered Lampa plugin:
 *   Priority 1 (EXISTING_ADAPTER): existing built-in or saved auto adapter (auto-updates on version change)
 *   Priority 2 (PUBLIC_API): direct connection through verified public JS API
 *   Priority 3 (OFFICIAL_PROVIDER): official Lampa video provider registration interface
 *   Priority 4 (KNOWN_INTERFACE): individual adapter for recognized open Lampac/BWA server URL
 *   Priority 5 (INCOMPATIBLE): detailed report explaining exact incompatibility reason (never forced!)
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  // Lightweight sanitized ring-buffer logger (max 150 entries, never logs tokens/secrets)
  var logEntries = [];
  function pushLog(level, scope, msg) {
    var clean = BB.Utils && BB.Utils.sanitizeText ? BB.Utils.sanitizeText(msg || '') : String(msg || '');
    logEntries.push({
      ts: new Date().toISOString().slice(11, 19),
      level: level,
      scope: scope,
      msg: clean
    });
    if (logEntries.length > 150) logEntries.shift();
  }

  BB.Logger = {
    info: function (scope, msg) { pushLog('INFO', scope, msg); },
    warn: function (scope, msg) { pushLog('WARN', scope, msg); },
    error: function (scope, msg) { pushLog('ERROR', scope, msg); },
    getEntries: function () { return logEntries.slice(); },
    clear: function () { logEntries = []; }
  };

  var lastAnalysis = [];

  function resolvePluginPriority(plugin) {
    // Priority 1: Existing built-in or saved auto adapter
    if (plugin.builtinCompatId && BB.SourceManager.get(plugin.builtinCompatId)) {
      return {
        priority: 1,
        strategy: 'EXISTING_ADAPTER',
        adapterId: plugin.builtinCompatId,
        compatible: true,
        interfaceDetected: true,
        adapterCreated: true,
        reason: 'Приоритет 1: уже поддерживается проверенным встроенным адаптером (' + plugin.builtinCompatId + ').'
      };
    }

    var savedList = BB.AutoAdapterFactory ? BB.AutoAdapterFactory.listSaved() : [];
    for (var i = 0; i < savedList.length; i++) {
      if (savedList[i].pluginId === plugin.id) {
        var upd = BB.AutoAdapterFactory.updateIfVersionChanged(plugin);
        return {
          priority: 1,
          strategy: 'EXISTING_ADAPTER',
          adapterId: savedList[i].adapterId,
          compatible: true,
          interfaceDetected: true,
          adapterCreated: !!BB.SourceManager.get(savedList[i].adapterId),
          versionUpdated: !!(upd && upd.updated),
          reason: upd && upd.updated
            ? ('Приоритет 1: сохранённый адаптер обновлён под версию ' + (plugin.version || '-') + '.')
            : 'Приоритет 1: используется ранее сохранённый проверенный адаптер.'
        };
      }
    }

    // Priority 2: Verified Public JS API
    if (plugin.level === 'LEVEL_A' && plugin.apiRef && plugin.searchMethod) {
      return {
        priority: 2,
        strategy: 'PUBLIC_API',
        adapterId: 'auto_' + plugin.id,
        compatible: true,
        interfaceDetected: true,
        adapterCreated: !!BB.SourceManager.get('auto_' + plugin.id),
        reason: 'Приоритет 2: обнаружен публичный JS API (' + (plugin.methods || []).join(', ') + ').'
      };
    }

    // Priority 3: Official Lampa Video Provider registration with callable methods
    if (plugin.sourceType === 'manifest_component' && plugin.apiRef && plugin.searchMethod) {
      return {
        priority: 3,
        strategy: 'OFFICIAL_PROVIDER',
        adapterId: 'auto_' + plugin.id,
        compatible: true,
        interfaceDetected: true,
        adapterCreated: !!BB.SourceManager.get('auto_' + plugin.id),
        reason: 'Приоритет 3: официальный видеопровайдер Lampa с публичными методами.'
      };
    }

    // Priority 4: Known open Lampac/BWA server interface URL
    if (plugin.url && BB.AutoAdapterFactory && BB.AutoAdapterFactory.isKnownLampacUrl(plugin.url)) {
      return {
        priority: 4,
        strategy: 'KNOWN_INTERFACE',
        adapterId: 'auto_' + plugin.id,
        compatible: true,
        interfaceDetected: true,
        adapterCreated: !!BB.SourceManager.get('auto_' + plugin.id),
        reason: 'Приоритет 4: распознан открытый протокол Lampac/BWA — возможно создание индивидуального адаптера.'
      };
    }

    // Priority 5: Incompatible — detailed explanation, never forced
    return {
      priority: 5,
      strategy: 'INCOMPATIBLE',
      adapterId: '',
      compatible: false,
      interfaceDetected: false,
      adapterCreated: false,
      reason: 'Приоритет 5 (Несовместим): ' + (plugin.compatibilityReason || 'плагин не предоставляет безопасного публичного интерфейса поиска видео.')
    };
  }

  function analyzeAll() {
    var plugins = BB.PluginDiscovery ? BB.PluginDiscovery.scan() : [];
    var report = [];
    for (var i = 0; i < plugins.length; i++) {
      var p = plugins[i];
      var res = resolvePluginPriority(p);
      report.push({
        plugin: p,
        priority: res.priority,
        strategy: res.strategy,
        adapterId: res.adapterId,
        compatible: res.compatible,
        interfaceDetected: res.interfaceDetected,
        adapterCreated: res.adapterCreated,
        versionUpdated: !!res.versionUpdated,
        reason: res.reason
      });
    }
    lastAnalysis = report;
    BB.Logger.info('HybridAdapterEngine', 'Analyzed ' + report.length + ' discovered plugin(s)');
    return report.slice();
  }

  function buildAdaptersForCompatible() {
    var items = analyzeAll();
    var created = [];
    for (var i = 0; i < items.length; i++) {
      var entry = items[i];
      if (!entry.compatible) continue;
      if (entry.strategy === 'PUBLIC_API' || entry.strategy === 'OFFICIAL_PROVIDER' || entry.strategy === 'KNOWN_INTERFACE') {
        if (!BB.SourceManager.get(entry.adapterId)) {
          var r = BB.AutoAdapterFactory.createForPlugin(entry.plugin, entry.strategy);
          if (r && r.ok) {
            entry.adapterCreated = true;
            created.push(r.adapterId);
          }
        }
      }
    }
    return { created: created, totalAnalyzed: items.length };
  }

  function updateAllAdapters() {
    var plugins = BB.PluginDiscovery ? BB.PluginDiscovery.scan() : [];
    var updated = [];
    for (var i = 0; i < plugins.length; i++) {
      var u = BB.AutoAdapterFactory ? BB.AutoAdapterFactory.updateIfVersionChanged(plugins[i]) : { updated: false };
      if (u && u.updated) updated.push(u.adapterId);
    }
    return { updated: updated };
  }

  BB.HybridAdapterEngine = {
    resolvePluginPriority: resolvePluginPriority,
    analyzeAll: analyzeAll,
    buildAdaptersForCompatible: buildAdaptersForCompatible,
    updateAllAdapters: updateAllAdapters,
    getLastAnalysis: function () { return lastAnalysis.slice(); }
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
            if (BB.PluginDiscovery && (ad.id.indexOf('dyn_') === 0 || ad.id.indexOf('auto_') === 0)) {
              BB.PluginDiscovery.recordVerification(ad.id.replace(/^(?:dyn_|auto_)/, ''), rep);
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
    lines.push('============================================================');
    lines.push('');

    // Section 0: Hybrid Adapter Engine Live Diagnostic Matrix (OK ONLY after real verification!)
    if (BB.HybridAdapterEngine) {
      var analysis = BB.HybridAdapterEngine.getLastAnalysis();
      if (!analysis.length) analysis = BB.HybridAdapterEngine.analyzeAll();
      lines.push("--- LIVE DIAGNOSTIC: HYBRID ADAPTER ENGINE (" + analysis.length + " plugins) ---");
      for (var ai = 0; ai < analysis.length; ai++) {
        var an = analysis[ai];
        var pl = an.plugin;
        var livePl = BB.PluginDiscovery && BB.PluginDiscovery.getDetails ? BB.PluginDiscovery.getDetails(pl.id) : null;
        var v = (livePl && livePl.verification) || pl.verification || null;
        var stMovie = v ? (v.movieResults > 0 ? "OK(" + v.movieResults + ")" : "0") : "NOT_TESTED";
        var stSeries = v ? (v.seriesResults > 0 ? "OK(" + v.seriesResults + ")" : "0") : "NOT_TESTED";
        var stSeasons = v ? String(v.seasonsFound || 0) : "NOT_TESTED";
        var stEpisodes = v ? String(v.episodesFound || 0) : "NOT_TESTED";
        var stQuality = v ? (v.qualitiesFound && v.qualitiesFound.length ? v.qualitiesFound.join(",") : "0") : "NOT_TESTED";
        var stLink = v ? (v.verifiedPlayable ? "VERIFIED" : "FAIL") : "NOT_TESTED";
        lines.push("[" + pl.id + "] " + pl.name + (pl.version ? (" v" + pl.version) : "") +
          " | detected=YES | interface=" + (an.interfaceDetected ? "YES" : "NO") +
          " | strategy=P" + an.priority + ":" + an.strategy +
          " | adapter=" + (an.adapterCreated ? ("YES(" + an.adapterId + ")") : "NO") +
          " | movie=" + stMovie + " | series=" + stSeries +
          " | seasons=" + stSeasons + " | episodes=" + stEpisodes +
          " | quality=" + stQuality + " | link=" + stLink +
          (!an.compatible ? (" | reason=" + BB.Utils.sanitizeText(an.reason)) : ""));
      }
      lines.push("");
    }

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
          ' | qualityVars=' + (st.qualityVariantsFound || st.count || 0) +
          ' | links=' + (st.count || 0) +
          ' | playback=' + (st.playbackVerified === true ? 'VERIFIED' : (st.playbackVerified === false ? 'FAILED' : 'NOT_TESTED')) +
          ' | time=' + (st.latencyMs || 0) + 'ms' +
          (st.error ? (' | err=' + BB.Utils.sanitizeText(st.error)) : ''));

        if (st.trace && st.trace.stages) {
          lines.push('    stages: ' + formatStages(st.trace.stages));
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

    if (BB.Logger) {
      var logs = BB.Logger.getEntries();
      if (logs.length) {
        lines.push("");
        lines.push("--- RECENT ENGINE LOGS (" + Math.min(logs.length, 15) + ") ---");
        var startL = Math.max(0, logs.length - 15);
        for (var li = startL; li < logs.length; li++) {
          lines.push("[" + logs[li].ts + "] [" + logs[li].level + "] " + logs[li].scope + ": " + logs[li].msg);
        }
      }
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
          '<span style="font-size:0.9em;opacity:0.8;">Выделите текст (Ctrl+A) и скопируйте (Ctrl+C). Токены и секреты скрыты.</span>' +
        '</div>' +
        '<textarea class="bb8-diag-area" readonly="readonly" style="width:100%;height:58vh;background:#0f172a;color:#e2e8f0;border:1px solid #334155;border-radius:6px;padding:12px;font-family:monospace;font-size:12.5px;line-height:1.45;user-select:text;-webkit-user-select:text;overflow:auto;resize:vertical;"></textarea>' +
      '</div>'
    );
    var area = html.find('.bb8-diag-area');
    area.val(text);

    html.find('.bb8-diag-refresh').on('click hover:enter', function () {
      area.val(buildTextReport());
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
    smotret24:             { short: 'Smotret24',   dot: '#f43f5e' },
    z01:                   { short: 'Z01 Online',  dot: '#22c55e' },
    wtch:                  { short: 'WTCH',        dot: '#3b82f6' },
    skaz:                  { short: 'Skaz.tv',     dot: '#c084fc' },
    arkmv:                 { short: 'ARKMV',       dot: '#fbbf24' },
    showwwy:               { short: 'Showwwy',     dot: '#64748b' },
    lvid:                  { short: 'L-VID',       dot: '#475569' },
    bwa_custom:            { short: 'BWA',         dot: '#0284c7' }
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
    return { short: fallbackName || id, dot: '#3b82f6' };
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

  function scrollIntoViewSafe(el) {
    try {
      var dom = el && el[0] ? el[0] : el;
      if (dom && typeof dom.scrollIntoView === 'function') {
        dom.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }
    } catch (e) {}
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
    var legacyIds = ['bb5-css', 'bb5-classic-css', 'bb5-cinema-css', 'bb8-styles', 'bb81-styles', 'bb811-tile-styles', 'bb9-minimal-styles', 'bb9-splash-styles'];
    for (var i = 0; i < legacyIds.length; i++) {
      var oldEl = document.getElementById(legacyIds[i]);
      if (oldEl && oldEl.parentNode) oldEl.parentNode.removeChild(oldEl);
    }
    if (document.getElementById('bb20-cinema-css')) return;

    var css = [
      '.bb5-shell{position:relative;min-height:100vh;overflow:hidden;background:#070c17;color:#f3f5f9}',
      '.bb5-backdrop{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;background:#070c17}',
      '.bb5-backdrop__img{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;filter:blur(16px) brightness(.34) saturate(1.15);transform:translateZ(0);opacity:0;transition:opacity .35s ease}',
      '.bb5-backdrop__img--ready{opacity:1}',
      '.bb5-backdrop__vignette{position:absolute;inset:0;background:radial-gradient(circle at 50% 25%,rgba(15,23,42,.38) 0%,rgba(7,12,23,.88) 78%,#070c17 100%)}',

      // State 1: Centered cinema search overlay
      '.bb5-loader{position:relative;z-index:2;min-height:84vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:2em;opacity:1;transition:opacity .24s ease}',
      '.bb5-loader--fade{opacity:0;pointer-events:none}',
      '.bb5-loader__logo{height:3.1em;width:auto;max-width:74vw;display:block;object-fit:contain;filter:drop-shadow(0 0 12px rgba(56,189,248,.82)) drop-shadow(0 0 24px rgba(37,99,235,.48));animation:bb5Pulse 2.2s ease-in-out infinite}',
      '.bb5-loader__sub{margin-top:.55em;font-size:.82em;font-weight:800;letter-spacing:.18em;color:#93c5fd;text-transform:uppercase}',
      '.bb5-loader__movie{margin-top:1.1em;font-size:1.65em;font-weight:700;color:#fff;max-width:34em;line-height:1.2}',
      '.bb5-loader__track{position:relative;width:19em;max-width:78vw;height:.32em;border-radius:1em;background:rgba(255,255,255,.14);overflow:hidden;margin:1.25em auto .9em}',
      '.bb5-loader__bar{position:absolute;top:0;left:0;height:100%;width:38%;border-radius:1em;background:linear-gradient(90deg,#2563eb,#60a5fa,#38bdf8);animation:bb5Slide 1.2s ease-in-out infinite}',
      '.bb5-loader__stat{font-size:.92em;color:#cbd5e1;opacity:.88}',
      '.bb5-loader__stat b{color:#60a5fa;font-weight:800}',

      // State 2: Classic bb5 results UI
      '.bb5-page{position:relative;z-index:2;padding:1.4em 2em 3.2em;color:#f3f5f9;animation:bb5Fade .24s ease}',
      '.bb5-head{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:1em;padding-bottom:.9em;border-bottom:1px solid rgba(255,255,255,.1)}',
      '.bb5-head-brand{display:flex;align-items:center;gap:.7em;margin-bottom:.3em}',
      '.bb5-andrprod-logo{height:1.35em;width:auto;display:block;object-fit:contain;filter:drop-shadow(0 0 8px rgba(56,189,248,.78)) drop-shadow(0 0 14px rgba(37,99,235,.42))}',
      '.bb5-brand-sub{font-size:.78em;font-weight:800;letter-spacing:.08em;color:#93c5fd;text-transform:uppercase;opacity:.92}',
      '.bb5-title{font-size:2em;font-weight:700;line-height:1.15;letter-spacing:-.01em}',
      '.bb5-meta{margin-top:.32em;opacity:.76;font-size:.92em}',
      '.bb5-status{margin:.85em 0 .6em;padding:.65em 1.05em;border-radius:.75em;background:rgba(15,23,42,.62);border:1px solid rgba(255,255,255,.11);font-size:.9em;display:flex;flex-wrap:wrap;gap:1.1em;align-items:center}',
      '.bb5-stat-pill{display:inline-flex;align-items:center;gap:.35em;font-weight:600}',
      '.bb5-stat-pill b{color:#60a5fa;font-weight:800}',
      '.bb5-bar{display:flex;flex-wrap:wrap;gap:.55em;margin:.7em 0 1em;align-items:center}',
      '.bb5-btn{padding:.52em 1.05em;border-radius:2em;background:rgba(255,255,255,.11);color:#f3f5f9;font-weight:600;font-size:.9em;cursor:pointer;white-space:nowrap;transition:transform .15s ease,background .15s ease}',
      '.bb5-btn--primary{background:#2563eb;color:#fff}',
      '.bb5-btn--active{background:rgba(255,255,255,.92);color:#0b1020}',
      '.bb5-btn.focus,.bb5-btn:hover{background:#fff;color:#0b1020;transform:scale(1.03);box-shadow:0 0 0 .18em rgba(96,165,250,.85)}',
      '.bb5-btn--primary.focus,.bb5-btn--primary:hover{background:#3b82f6;color:#fff;transform:scale(1.03);box-shadow:0 0 0 .18em rgba(96,165,250,.9)}',

      // Collapsible horizontal sources drawer
      '.bb5-src-drawer{display:flex;flex-wrap:nowrap;overflow-x:auto;gap:.55em;padding:.25em .2em .75em;margin:-.25em 0 .85em;scroll-behavior:smooth;-webkit-overflow-scrolling:touch;scrollbar-width:thin;scrollbar-color:rgba(96,165,250,.35) transparent;animation:bb5Fade .18s ease}',
      '.bb5-src-drawer::-webkit-scrollbar{height:4px}',
      '.bb5-src-drawer::-webkit-scrollbar-thumb{background:rgba(96,165,250,.38);border-radius:2em}',
      '.bb5-src-tile{flex:0 0 auto;display:inline-flex;align-items:center;gap:.55em;padding:.46em .85em;border-radius:.65em;background:rgba(15,23,42,.72);border:1px solid rgba(255,255,255,.14);color:#f3f5f9;font-size:.86em;font-weight:600;cursor:pointer;white-space:nowrap;transition:transform .15s ease,background .15s ease}',
      '.bb5-src-tile--active{background:#2563eb;border-color:rgba(147,197,253,.75);color:#fff}',
      '.bb5-src-tile.focus,.bb5-src-tile:hover{background:#fff;color:#0b1020;transform:scale(1.03);box-shadow:0 0 0 .16em rgba(96,165,250,.88)}',
      '.bb5-src-dot{width:.58em;height:.58em;border-radius:50%;flex:0 0 auto}',
      '.bb5-src-cnt{padding:.1em .45em;border-radius:.45em;background:rgba(0,0,0,.35);font-size:.86em;font-weight:800}',
      '.bb5-src-tile.focus .bb5-src-cnt,.bb5-src-tile:hover .bb5-src-cnt{background:rgba(11,16,32,.14);color:#0b1020}',
      '.bb5-src-st{font-size:.76em;opacity:.75}',

      // Classic 4-column poster cards
      '.bb5-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1.15em;margin-top:.4em}',
      '@media(max-width:1280px){.bb5-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}',
      '@media(max-width:860px){.bb5-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '@media(max-width:540px){.bb5-grid{grid-template-columns:1fr}}',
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

      // Premium Settings Modal cards
      '.bb5-set-wrap{padding:10px;max-height:68vh;overflow:auto;display:flex;flex-direction:column;gap:12px}',
      '.bb5-set-card{padding:14px 16px;border-radius:12px;background:linear-gradient(145deg,rgba(24,33,56,.88),rgba(11,17,32,.95));border:1px solid rgba(96,165,250,.22)}',
      '.bb5-set-head{font-size:1.02em;font-weight:800;color:#93c5fd;margin-bottom:8px;letter-spacing:.03em}',
      '.bb5-set-row{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.07);font-size:.9em}',
      '.bb5-set-row:last-child{border-bottom:none}',
      '.bb5-set-val{color:#e2e8f0;font-weight:600}',
      '.bb5-var-row{display:flex;align-items:center;justify-content:space-between;gap:1em;padding:.9em 1.15em;border-radius:.75em;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.09);cursor:pointer}',
      '.bb5-var-row.focus,.bb5-var-row:hover{background:#fff;color:#0b1020}',
      '.bb5-var-row__main{min-width:0;flex:1 1 auto}',
      '.bb5-var-row__top{font-size:1em;font-weight:700;display:flex;flex-wrap:wrap;gap:.5em;align-items:center}',
      '.bb5-var-row__sub{margin-top:.25em;font-size:.84em;opacity:.76}',
      '.bb5-folder{display:flex;flex-direction:column;justify-content:space-between;min-height:8.4em;padding:1.05em 1.15em;border-radius:.9em;background:rgba(15,23,42,.76);border:1px solid rgba(255,255,255,.13);cursor:pointer;transition:transform .16s ease,border-color .16s ease,background .16s ease}',
      '.bb5-folder.focus,.bb5-folder:hover{transform:scale(1.028);border-color:#fff;box-shadow:0 12px 28px rgba(0,0,0,.55),0 0 0 .18em rgba(96,165,250,.9);background:rgba(30,41,59,.9)}',
      '.bb5-folder__top{display:flex;align-items:center;justify-content:space-between;gap:.6em}',
      '.bb5-folder__icon{width:2.1em;height:2.1em;border-radius:.55em;display:flex;align-items:center;justify-content:center;background:rgba(37,99,235,.22);border:1px solid rgba(96,165,250,.35);flex:0 0 auto}',
      '.bb5-folder__icon svg{width:1.25em;height:1.25em}',
      '.bb5-folder__title{margin-top:.72em;font-size:1.08em;font-weight:700;line-height:1.2;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.bb5-folder__meta{margin-top:.35em;font-size:.84em;color:#93c5fd;font-weight:600}',
      '.bb5-crumb{padding:.44em .9em;border-radius:2em;background:rgba(37,99,235,.22);border:1px solid rgba(96,165,250,.38);color:#bfdbfe;font-size:.86em;font-weight:700;white-space:nowrap}',
      '.bb5-var-list{grid-column:1/-1;display:flex;flex-direction:column;gap:.65em}',
      '.bb5-empty{padding:1.4em;border-radius:.8em;background:rgba(15,23,42,.72);border:1px solid rgba(255,255,255,.1);opacity:.9}',

      '.button--bb3{background:rgba(37,99,235,.32)!important;border:1px solid rgba(59,130,246,.65)!important}',
      '.button--bb3.focus,.button--bb3:hover{background:#2563eb!important;color:#fff!important;box-shadow:0 0 0 .16em rgba(96,165,250,.85)!important}',

      '@keyframes bb5Fade{from{opacity:0}to{opacity:1}}',
      '@keyframes bb5Slide{0%{left:-38%}100%{left:100%}}',
      '@keyframes bb5Pulse{0%,100%{opacity:.92;transform:scale(1)}50%{opacity:1;transform:scale(1.03)}}'
    ];
    var st = document.createElement('style');
    st.id = 'bb20-cinema-css';
    st.textContent = css.join('\n');
    document.head.appendChild(st);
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
    pageEl
      .append(headEl)
      .append(statusEl)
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
    var activeSessionId = '';
    var destroyed = false;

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

    function syncController(focusFirst) {
      try {
        if (root.Lampa && root.Lampa.Controller && typeof root.Lampa.Controller.collectionSet === 'function') {
          root.Lampa.Controller.collectionSet(scroll.render());
          if (focusFirst && typeof root.Lampa.Controller.collectionFocus === 'function') {
            root.Lampa.Controller.collectionFocus(false, scroll.render());
          }
        }
      } catch (e) {}
    }

    function renderLoader() {
      var title = BB.Utils.escapeHtml(card.title || card.name || '');
      var year = BB.Utils.extractYear(card);
      var logoSrc = (BB.ASSETS && BB.ASSETS.ANDRPROD_LOGO) || '';
      var itemsCount = session ? session.getItems().length : 0;
      var statuses = session ? session.getStatuses() : {};
      var totalEnabled = 0;
      var doneCount = 0;
      for (var k in statuses) {
        if (!Object.prototype.hasOwnProperty.call(statuses, k)) continue;
        var st = statuses[k];
        if (!st || st.state === BB.STATUS.DISABLED) continue;
        totalEnabled++;
        if (st.state !== 'LOADING' && st.state !== 'QUEUED') doneCount++;
      }

      loaderEl.removeClass('bb5-loader--fade').show().html(
        (logoSrc ? '<img class="bb5-loader__logo" src="' + logoSrc + '" alt="ANDRPROD"/>' : '<div style="font-size:2em;font-weight:800;color:#fff;">ANDRPROD</div>') +
        '<div class="bb5-loader__sub">BLUE-BUTTON NEXT 2.0</div>' +
        '<div class="bb5-loader__movie">' + title + (year ? ' (' + year + ')' : '') + '</div>' +
        '<div class="bb5-loader__track"><div class="bb5-loader__bar"></div></div>' +
        '<div class="bb5-loader__stat">' + BB.Utils.escapeHtml(tr('loader_checked_prefix')) + ' <b>' + doneCount + '</b> ' + BB.Utils.escapeHtml(tr('loader_checked_of')) + ' <b>' + totalEnabled + '</b> ' + BB.Utils.escapeHtml(tr('loader_checked_suffix')) + ' • ' + BB.Utils.escapeHtml(tr('loader_found')) + ': <b>' + itemsCount + '</b></div>'
      );
      pageEl.hide();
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
      renderHead();
      renderSeriesSourceRow();
      renderStatus();
      renderBar();
      renderSourcesDrawer();
      renderGrid();
    }

    function revealResults(instant) {
      if (destroyed || resultsRevealed) return;
      resultsRevealed = true;
      renderAllVisible();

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
      }, 220);
    }

    function renderHead() {
      var title = BB.Utils.escapeHtml(card.title || card.name || 'BLUE-BUTTON NEXT');
      var year = BB.Utils.extractYear(card);
      var isSerial = session ? session.query.isSerial : (BB.Utils.detectMediaType(card) === 'tv');
      var typeWord = isSerial ? tr('tv') : tr('movie');
      var logoSrc = (BB.ASSETS && BB.ASSETS.ANDRPROD_LOGO) || '';

      headEl.html(
        '<div>' +
          '<div class="bb5-head-brand">' +
            (logoSrc ? '<img class="bb5-andrprod-logo" src="' + logoSrc + '" alt="ANDRPROD"/>' : '<span class="bb5-brand-sub">ANDRPROD</span>') +
            '<span class="bb5-brand-sub">BLUE-BUTTON NEXT 2.0</span>' +
          '</div>' +
          '<div class="bb5-title">' + title + '</div>' +
          '<div class="bb5-meta">' + (year ? (year + ' · ') : '') + BB.Utils.escapeHtml(typeWord) + '</div>' +
        '</div>'
      );
    }

    function renderStatus() {
      var isSerial = !!(session && session.query.isSerial);
      var rawAll = session ? session.getItems() : [];
      var filtered = isSerial
        ? (seriesNav.level === 'variants'
            ? getVariantsForSourceEpisode(rawAll, seriesNav.sourceId, seriesNav.season, seriesNav.episode, activeFilter)
            : (seriesNav.level === 'episodes'
                ? getEpisodesForSourceSeason(rawAll, seriesNav.sourceId, seriesNav.season)
                : (seriesNav.level === 'seasons'
                    ? getSeasonsForSource(rawAll, seriesNav.sourceId)
                    : getSeriesSourceFolders(rawAll))))
        : filterAndSortItems(rawAll, activeFilter, false);
      var statuses = session ? session.getStatuses() : {};
      var okSources = 0;
      for (var k in statuses) {
        if (Object.prototype.hasOwnProperty.call(statuses, k) && statuses[k] && statuses[k].count > 0) okSources++;
      }
      var cacheNote = (session && session.isFromCache())
        ? (' <span class="bb5-stat-pill" style="opacity:.72;">' + BB.Utils.escapeHtml(tr('from_cache')) + '</span>')
        : ((session && !session.isFinished()) ? (' <span class="bb5-stat-pill" style="color:#93c5fd;">' + BB.Utils.escapeHtml(tr('loader_searching')) + '...</span>') : '');
      statusEl.html(
        '<span class="bb5-stat-pill">' + BB.Utils.escapeHtml(isSerial ? tr('stat_series') : tr('stat_movies')) + ': <b>' + (filtered.length ? 1 : 0) + '</b></span>' +
        '<span class="bb5-stat-pill">' + BB.Utils.escapeHtml(tr('stat_variants')) + ': <b>' + filtered.length + '</b></span>' +
        '<span class="bb5-stat-pill">' + BB.Utils.escapeHtml(tr('stat_sources_ok')) + ': <b>' + okSources + '</b></span>' +
        cacheNote
      );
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

    function renderBar() {
      barEl.empty();
      var isSerial = !!(session && session.query.isSerial);

      if (isSerial) {
        if (seriesNav.level !== 'sources') {
          var btnBack = $('<div class="bb5-btn selector"></div>').text(tr('btn_back'));
          btnBack.on('hover:enter click', function () { stepBackSeries(); });
          barEl.append(btnBack);
        }

        var crumbParts = [];
        if (seriesNav.level === 'sources') {
          crumbParts.push(tr('series_folders_title'));
        } else {
          crumbParts.push(getSourceMeta(seriesNav.sourceId).short);
          if (seriesNav.season !== null) crumbParts.push(tr('season_n') + ' ' + seriesNav.season);
          if (seriesNav.episode !== null) crumbParts.push(tr('episode_n') + ' ' + seriesNav.episode);
        }
        barEl.append($('<span class="bb5-crumb"></span>').text(crumbParts.join(' → ')));

        if (seriesNav.level === 'variants') {
          var sqDisplay = activeFilter.quality === 'below_480' ? tr('q_below_480')
            : (activeFilter.quality === 'unknown' ? tr('q_unknown')
            : (activeFilter.quality === '2160p' ? '4K'
            : (activeFilter.quality === '1440p' ? '2K' : activeFilter.quality)));
          var sqLabel = activeFilter.quality === 'all' ? tr('btn_quality') : (tr('btn_quality') + ': ' + sqDisplay);
          var btnSQual = $('<div class="bb5-btn selector' + (activeFilter.quality !== 'all' ? ' bb5-btn--active' : '') + '"></div>').text(sqLabel);
          btnSQual.on('hover:enter click', openQualitySelector);
          barEl.append(btnSQual);

          var svLabel = activeFilter.voice === 'all' ? tr('btn_voice') : (tr('btn_voice') + ': ' + activeFilter.voice.slice(0, 18));
          var btnSVoice = $('<div class="bb5-btn selector' + (activeFilter.voice !== 'all' ? ' bb5-btn--active' : '') + '"></div>').text(svLabel);
          btnSVoice.on('hover:enter click', openVoiceSelector);
          barEl.append(btnSVoice);
        }
      } else {
        var qDisplay = activeFilter.quality === 'below_480' ? tr('q_below_480')
          : (activeFilter.quality === 'unknown' ? tr('q_unknown')
          : (activeFilter.quality === '2160p' ? '4K'
          : (activeFilter.quality === '1440p' ? '2K' : activeFilter.quality)));
        var qLabel = activeFilter.quality === 'all' ? tr('btn_quality') : (tr('btn_quality') + ': ' + qDisplay);
        var btnQual = $('<div class="bb5-btn selector' + (activeFilter.quality !== 'all' ? ' bb5-btn--active' : '') + '"></div>').text(qLabel);
        btnQual.on('hover:enter click', openQualitySelector);
        barEl.append(btnQual);

        var vLabel = activeFilter.voice === 'all' ? tr('btn_voice') : (tr('btn_voice') + ': ' + activeFilter.voice.slice(0, 18));
        var btnVoice = $('<div class="bb5-btn selector' + (activeFilter.voice !== 'all' ? ' bb5-btn--active' : '') + '"></div>').text(vLabel);
        btnVoice.on('hover:enter click', openVoiceSelector);
        barEl.append(btnVoice);
      }

      if (!isSerial) {
        var srcLabel = activeFilter.sourceId === 'all'
          ? (tr('btn_sources') + (sourcesDrawerOpen ? ' ▲' : ' ▼'))
          : (tr('btn_source_one') + ': ' + getSourceMeta(activeFilter.sourceId).short + (sourcesDrawerOpen ? ' ▲' : ' ▼'));
        var btnSources = $('<div class="bb5-btn selector' + (sourcesDrawerOpen || activeFilter.sourceId !== 'all' ? ' bb5-btn--active' : '') + '"></div>').text(srcLabel);
        btnSources.on('hover:enter click', function () {
          sourcesDrawerOpen = !sourcesDrawerOpen;
          renderBar();
          renderSourcesDrawer();
          syncController(false);
        });
        barEl.append(btnSources);
      }

      var btnRetry = $('<div class="bb5-btn bb5-btn--primary selector"></div>').text(tr('btn_retry'));
      btnRetry.on('hover:enter click', function () { startSearch(true); });
      barEl.append(btnRetry);

      if (BB.Diagnostics) {
        var btnDiag = $('<div class="bb5-btn selector"></div>').text(tr('btn_diag'));
        btnDiag.on('hover:enter click', function () { BB.Diagnostics.openModal(); });
        barEl.append(btnDiag);
      }

      if (BB.PluginDiscovery) {
        var btnPlugins = $('<div class="bb5-btn selector"></div>').text(tr('btn_plugins'));
        btnPlugins.on('hover:enter click', function () { openPluginsModal(); });
        barEl.append(btnPlugins);
      }

      var btnSettings = $('<div class="bb5-btn selector"></div>').text(tr('btn_settings'));
      btnSettings.on('hover:enter click', function () {
        openSettingsModal(function () {
          renderAllVisible();
          syncController(false);
        });
      });
      barEl.append(btnSettings);
    }

    function renderSourcesDrawer() {
      if (!sourcesDrawerOpen || !session || (session.query && session.query.isSerial)) {
        srcDrawerEl.hide().empty();
        return;
      }
      srcDrawerEl.show().empty();

      var statuses = session.getStatuses();
      var adapters = BB.SourceManager.list();
      var totalCount = session.getItems().length;

      var allTile = $(
        '<div class="bb5-src-tile selector' + (activeFilter.sourceId === 'all' ? ' bb5-src-tile--active' : '') + '">' +
          '<span class="bb5-src-dot" style="background:#3b82f6;"></span>' +
          '<span>' + BB.Utils.escapeHtml(tr('all_sources')) + '</span>' +
          '<span class="bb5-src-cnt">' + totalCount + '</span>' +
        '</div>'
      );
      allTile.on('hover:focus', function () { scrollIntoViewSafe(allTile); });
      allTile.on('hover:enter click', function () {
        activeFilter.sourceId = 'all';
        renderAllVisible();
        syncController(false);
      });
      srcDrawerEl.append(allTile);

      var list = [];
      for (var i = 0; i < adapters.length; i++) {
        var st = statuses[adapters[i].id];
        if (!st || st.state === BB.STATUS.DISABLED) continue;
        list.push({ ad: adapters[i], st: st });
      }
      list.sort(function (a, b) {
        if (b.st.count !== a.st.count) return b.st.count - a.st.count;
        return (b.ad.priority || 0) - (a.ad.priority || 0);
      });

      for (var k = 0; k < list.length; k++) {
        (function (entry) {
          var ad = entry.ad;
          var st = entry.st;
          var meta = getSourceMeta(ad.id, ad.name);
          var isSel = activeFilter.sourceId === ad.id;
          var stLabel = tr('st_' + st.state);
          var stText = st.count > 0 ? '' : ('<span class="bb5-src-st">' + BB.Utils.escapeHtml(stLabel) + '</span>');

          var tile = $(
            '<div class="bb5-src-tile selector' + (isSel ? ' bb5-src-tile--active' : '') + '">' +
              '<span class="bb5-src-dot" style="background:' + meta.dot + ';"></span>' +
              '<span>' + BB.Utils.escapeHtml(meta.short) + '</span>' +
              '<span class="bb5-src-cnt">' + (st.count || 0) + '</span>' +
              stText +
            '</div>'
          );
          tile.on('hover:focus', function () { scrollIntoViewSafe(tile); });
          tile.on('hover:enter click', function () {
            activeFilter.sourceId = (activeFilter.sourceId === ad.id) ? 'all' : ad.id;
            renderAllVisible();
            syncController(false);
          });
          srcDrawerEl.append(tile);
        })(list[k]);
      }
    }

    function renderGrid() {
      gridEl.empty();
      var isSerial = !!(session && session.query.isSerial);
      var filtered = filterAndSortItems(session ? session.getItems() : [], activeFilter, isSerial);

      if (isSerial) {
        var allSeriesItems = session ? session.getItems() : [];
        var folderSvg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z"/></svg>';

        // SCREEN 1: Source Folders (each source is an independent folder)
        if (seriesNav.level === 'sources') {
          var folders = getSeriesSourceFolders(allSeriesItems);
          if (!folders.length) {
            if (session && session.isFinished()) {
              gridEl.append($('<div class="bb5-empty" style="grid-column:1/-1;"></div>').text(tr('empty_results')));
            }
            return;
          }
          for (var fi = 0; fi < folders.length; fi++) {
            (function (folder) {
              var fEl = $(
                '<div class="bb5-folder selector">' +
                  '<div class="bb5-folder__top">' +
                    '<div class="bb5-folder__icon" style="color:' + folder.dot + ';">' + folderSvg + '</div>' +
                    '<span class="bb5-src-dot" style="background:' + folder.dot + ';"></span>' +
                  '</div>' +
                  '<div class="bb5-folder__title">' + BB.Utils.escapeHtml(folder.name) + '</div>' +
                  '<div class="bb5-folder__meta">' + folder.seasonCount + ' ' + BB.Utils.escapeHtml(tr('seasons_short')) + ' · ' + folder.episodeCount + ' ' + BB.Utils.escapeHtml(tr('episodes_short')) + '</div>' +
                '</div>'
              );
              fEl.on('hover:enter click', function () {
                seriesNav.level = 'seasons';
                seriesNav.sourceId = folder.sourceId;
                seriesNav.season = null;
                seriesNav.episode = null;
                renderAllVisible();
                syncController(true);
              });
              gridEl.append(fEl);
            })(folders[fi]);
          }
          return;
        }

        // SCREEN 2: Seasons of ONLY the selected source (strictly sorted ascending)
        if (seriesNav.level === 'seasons') {
          var srcSeasons = getSeasonsForSource(allSeriesItems, seriesNav.sourceId);
          var srcMeta = getSourceMeta(seriesNav.sourceId);
          if (!srcSeasons.length) {
            if (session && session.isFinished()) {
              gridEl.append($('<div class="bb5-empty" style="grid-column:1/-1;"></div>').text(tr('empty_results')));
            }
            return;
          }
          for (var si = 0; si < srcSeasons.length; si++) {
            (function (sNode) {
              var sEl = $(
                '<div class="bb5-folder selector">' +
                  '<div class="bb5-folder__top">' +
                    '<div class="bb5-folder__icon" style="color:' + srcMeta.dot + ';">' + folderSvg + '</div>' +
                    '<span class="bb5-src-cnt">' + BB.Utils.escapeHtml(srcMeta.short) + '</span>' +
                  '</div>' +
                  '<div class="bb5-folder__title">' + BB.Utils.escapeHtml(tr('season_n') + ' ' + sNode.season) + '</div>' +
                  '<div class="bb5-folder__meta">' + sNode.episodeCount + ' ' + BB.Utils.escapeHtml(tr('episodes_short')) + '</div>' +
                '</div>'
              );
              sEl.on('hover:enter click', function () {
                seriesNav.level = 'episodes';
                seriesNav.season = sNode.season;
                seriesNav.episode = null;
                renderAllVisible();
                syncController(true);
              });
              gridEl.append(sEl);
            })(srcSeasons[si]);
          }
          return;
        }

        // SCREEN 3: Episodes of ONLY the selected source & season
        if (seriesNav.level === 'episodes') {
          var epList = getEpisodesForSourceSeason(allSeriesItems, seriesNav.sourceId, seriesNav.season);
          if (!epList.length) {
            if (session && session.isFinished()) {
              gridEl.append($('<div class="bb5-empty" style="grid-column:1/-1;"></div>').text(tr('empty_results')));
            }
            return;
          }
          for (var ei = 0; ei < epList.length; ei++) {
            (function (epNode) {
              var best = epNode.bestItem;
              var vCount = epNode.variants.length;
              var epHeading = tr('episode_n') + ' ' + epNode.episode + (epNode.episodeTitle ? (' — ' + epNode.episodeTitle) : '');
              var qBadgeText = best.quality === 'Unknown' ? tr('q_unknown') : best.quality;
              var subText = vCount > 1
                ? (vCount + ' ' + tr('stat_variants').toLowerCase() + ' · ' + (best.voice || 'Default'))
                : ((best.voice || 'Default') + ' · ' + (best.format || 'hls').toUpperCase());
              var cEl = $(
                '<div class="bb5-card selector">' +
                  '<div class="bb5-card__poster">' +
                    (cardThumbUrl ? '<img class="bb5-card__img" loading="lazy" decoding="async" src="' + BB.Utils.escapeHtml(cardThumbUrl) + '" alt=""/>' : '') +
                    '<div class="bb5-card__shade"></div>' +
                    '<div class="bb5-card__play"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="8 5 19 12 8 19 8 5"/></svg></div>' +
                    '<div class="bb5-card__epnum">' + BB.Utils.escapeHtml(epNode.seLabel) + '</div>' +
                    '<div class="' + qualityBadgeClass(best.qualityRank) + '">' + BB.Utils.escapeHtml(qBadgeText) + '</div>' +
                    '<div class="bb5-card__srcbadge">' + BB.Utils.escapeHtml(epNode.sourceName) + '</div>' +
                  '</div>' +
                  '<div class="bb5-card__body">' +
                    '<div class="bb5-card__title">' + BB.Utils.escapeHtml(epHeading) + '</div>' +
                    '<div class="bb5-card__sub">' + BB.Utils.escapeHtml(subText) + '</div>' +
                    '<div class="bb5-card__src">' + BB.Utils.escapeHtml(epNode.sourceName + ' · ' + qBadgeText) + '</div>' +
                  '</div>' +
                '</div>'
              );
              cEl.on('hover:enter click', function () {
                seriesNav.level = 'variants';
                seriesNav.episode = epNode.episode;
                activeFilter.quality = 'all';
                activeFilter.voice = 'all';
                renderAllVisible();
                syncController(true);
              });
              gridEl.append(cEl);
            })(epList[ei]);
          }
          return;
        }

        // SCREEN 4: Real Quality & Voiceover Variants of ONLY the selected episode & source
        var variants = getVariantsForSourceEpisode(allSeriesItems, seriesNav.sourceId, seriesNav.season, seriesNav.episode, activeFilter);
        if (!variants.length) {
          gridEl.append($('<div class="bb5-empty" style="grid-column:1/-1;"></div>').text(tr('empty_results')));
          return;
        }
        var varListEl = $('<div class="bb5-var-list"></div>');
        for (var vi = 0; vi < variants.length; vi++) {
          (function (vItem) {
            var qLabelText = vItem.quality === 'Unknown' ? tr('q_unknown')
              : (vItem.quality === '2160p' ? '4K (2160p)'
              : (vItem.quality === '1440p' ? '2K (1440p)' : vItem.quality));
            var row = $(
              '<div class="bb5-var-row selector">' +
                '<div class="bb5-var-row__main">' +
                  '<div class="bb5-var-row__top">' + BB.Utils.escapeHtml((vItem.voice || 'Default') + ' · ' + qLabelText) + '</div>' +
                  '<div class="bb5-var-row__sub">' + BB.Utils.escapeHtml(vItem.sourceName + ' · ' + (vItem.format || 'hls').toUpperCase() + ' · ' + (vItem.language || 'ru').toUpperCase()) + '</div>' +
                '</div>' +
                '<span class="bb5-btn bb5-btn--primary">' + BB.Utils.escapeHtml(qLabelText) + '</span>' +
              '</div>'
            );
            row.on('hover:enter click', function () {
              if (root.Lampa && root.Lampa.Noty) {
                root.Lampa.Noty.show(tr('launching') + ': ' + vItem.sourceName + ' (' + qLabelText + ')');
              }
              BB.PlayerManager.play(vItem, variants, session.query, function () {}, function (err) {
                if (root.Lampa && root.Lampa.Noty) {
                  root.Lampa.Noty.show(tr('play_error') + ': ' + (err && err.message || 'unknown'));
                }
              });
            });
            varListEl.append(row);
          })(variants[vi]);
        }
        gridEl.append(varListEl);
        return;
      }

      if (!filtered.length) {
        if (session && session.isFinished()) {
          gridEl.append($('<div class="bb5-empty" style="grid-column:1/-1;"></div>').text(tr('empty_results')));
        }
        return;
      }

      var movieTitle = card.title || card.name || '';
      for (var j = 0; j < filtered.length; j++) {
        (function (item) {
          var hasSE = item.mediaType === 'tv' && (item.season !== null || item.episode !== null);
          var seTag = hasSE ? formatSE(item.season, item.episode) : '';
          var cardTitle = (seTag ? (seTag + ' · ') : '') + (movieTitle || item.title || 'Видео');
          var subLine = (item.voice || 'Default') + ' · ' + (item.format || 'hls').toUpperCase();
          var srcLine = item.sourceName + ' · ' + item.quality + (item.releaseTag ? (' ' + item.releaseTag) : '') + ' · ' + (item.language || 'ru').toUpperCase();

          var cardEl = $(
            '<div class="bb5-card selector">' +
              '<div class="bb5-card__poster">' +
                (cardThumbUrl ? '<img class="bb5-card__img" loading="lazy" decoding="async" src="' + BB.Utils.escapeHtml(cardThumbUrl) + '" alt=""/>' : '') +
                '<div class="bb5-card__shade"></div>' +
                '<div class="bb5-card__play"><svg viewBox="0 0 24 24" fill="currentColor"><polygon points="8 5 19 12 8 19 8 5"/></svg></div>' +
                (seTag ? '<div class="bb5-card__epnum">' + BB.Utils.escapeHtml(seTag) + '</div>' : '') +
                '<div class="' + qualityBadgeClass(item.qualityRank) + '">' + BB.Utils.escapeHtml(item.quality === 'Unknown' ? tr('q_unknown') : item.quality) + '</div>' +
                '<div class="bb5-card__srcbadge">' + BB.Utils.escapeHtml(item.sourceName) + '</div>' +
              '</div>' +
              '<div class="bb5-card__body">' +
                '<div class="bb5-card__title">' + BB.Utils.escapeHtml(cardTitle) + '</div>' +
                '<div class="bb5-card__sub">' + BB.Utils.escapeHtml(subLine) + '</div>' +
                '<div class="bb5-card__src">' + BB.Utils.escapeHtml(srcLine) + '</div>' +
              '</div>' +
            '</div>'
          );

          cardEl.on('hover:enter click', function () {
            if (root.Lampa && root.Lampa.Noty) {
              root.Lampa.Noty.show(tr('launching') + ': ' + item.sourceName + ' (' + item.quality + ')');
            }
            BB.PlayerManager.play(item, filtered, session.query, function () {}, function (err) {
              if (root.Lampa && root.Lampa.Noty) {
                root.Lampa.Noty.show(tr('play_error') + ': ' + (err && err.message || 'unknown'));
              }
            });
          });

          gridEl.append(cardEl);
        })(filtered[j]);
      }
    }

    function startSearch(forceRefresh) {
      if (session) session.cancel();
      resultsRevealed = false;
      sourcesDrawerOpen = false;
      var curSession = BB.SearchEngine.createSession(card, { forceRefresh: !!forceRefresh });
      session = curSession;
      activeSessionId = curSession.sessionId;

      curSession.bus.on('cache:hit', function () {
        if (activeSessionId !== curSession.sessionId) return;
        if (BB.Diagnostics) BB.Diagnostics.recordSession(curSession);
        revealResults(true);
      });
      curSession.bus.on('source:start', function () {
        if (activeSessionId !== curSession.sessionId) return;
        if (!resultsRevealed) renderLoader();
      });
      curSession.bus.on('source:done', function () {
        if (activeSessionId !== curSession.sessionId) return;
        if (BB.Diagnostics) BB.Diagnostics.recordSession(curSession);
        if (!resultsRevealed && curSession.getItems().length > 0) {
          revealResults(false);
        } else if (resultsRevealed) {
          renderAllVisible();
        } else {
          renderLoader();
        }
      });
      curSession.bus.on('search:complete', function (ev) {
        if (activeSessionId !== curSession.sessionId) return;
        if (BB.Diagnostics) BB.Diagnostics.recordSession(curSession);
        if (!resultsRevealed) revealResults(!!(ev && ev.fromCache));
        else renderAllVisible();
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
      root.Lampa.Controller.add('content', {
        toggle: function () {
          root.Lampa.Controller.collectionSet(scroll.render());
          root.Lampa.Controller.collectionFocus(false, scroll.render());
        },
        left: function () {
          if (root.Navigator && root.Navigator.canmove('left')) root.Navigator.move('left');
          else root.Lampa.Controller.toggle('menu');
        },
        right: function () { if (root.Navigator) root.Navigator.move('right'); },
        up: function () {
          if (root.Navigator && root.Navigator.canmove('up')) root.Navigator.move('up');
          else root.Lampa.Controller.toggle('head');
        },
        down: function () { if (root.Navigator) root.Navigator.move('down'); },
        back: function () {
          if (session && session.query && session.query.isSerial && stepBackSeries()) {
            return;
          }
          if (sourcesDrawerOpen) {
            sourcesDrawerOpen = false;
            renderBar();
            renderSourcesDrawer();
            syncController(false);
            return;
          }
          if (session) session.cancel();
          root.Lampa.Activity.backward();
        }
      });
      root.Lampa.Controller.toggle('content');
    };

    this.pause = function () {};
    this.stop = function () {};
    this.render = function () { return scroll.render(); };
    this.destroy = function () {
      destroyed = true;
      if (session) session.cancel();
      scroll.destroy();
    };
  }

  function openSettingsModal(onClose) {
    if (!root.Lampa || !root.Lampa.Modal || !root.$) return;
    var $ = root.$;
    var wrap = $('<div class="bb5-set-wrap"></div>');
    var connStatusText = tr('conn_idle');

    function redraw() {
      wrap.empty();
      var curLang = BB.I18n.getLang();
      var proxyMode = BB.Storage.get('proxy_mode', BB.DEFAULTS.proxyMode);
      var proxyUrl = BB.Utils.trim(BB.Storage.get('cors_proxy', ''));
      var fxToken = BB.Utils.trim(BB.Storage.get('fx_token', ''));
      var adapters = BB.SourceManager.list();
      var enabledNames = [];
      for (var i = 0; i < adapters.length; i++) {
        if (BB.SourceManager.isEnabled(adapters[i].id)) enabledNames.push(adapters[i].name);
      }

      // 1. Language Card
      var langCard = $(
        '<div class="bb5-set-card">' +
          '<div class="bb5-set-head">' + BB.Utils.escapeHtml(tr('sec_lang')) + '</div>' +
          '<div class="bb5-bar" style="margin:0;"></div>' +
        '</div>'
      );
      var langBar = langCard.find('.bb5-bar');
      var btnRu = $('<div class="bb5-btn selector' + (curLang === 'ru' ? ' bb5-btn--primary' : '') + '">Русский</div>');
      btnRu.on('hover:enter click', function () { BB.I18n.setLang('ru'); redraw(); });
      var btnUk = $('<div class="bb5-btn selector' + (curLang === 'uk' ? ' bb5-btn--primary' : '') + '">Українська</div>');
      btnUk.on('hover:enter click', function () { BB.I18n.setLang('uk'); redraw(); });
      langBar.append(btnRu).append(btnUk);
      wrap.append(langCard);

      // 1b. Hybrid Source Management Card (3 modes + Catalog + Add Manual Source)
      var curMode = BB.SourceManager.getSourceMode ? BB.SourceManager.getSourceMode() : "hybrid";
      var modeCard = $(
        "<div class=\"bb5-set-card\">" +
          "<div class=\"bb5-set-head\">" + BB.Utils.escapeHtml(tr("sec_source_mgmt")) + "</div>" +
          "<div class=\"bb5-bar\" style=\"margin:0 0 8px;\"></div>" +
          "<div class=\"bb5-bar bb5-src-actions\" style=\"margin:0;\"></div>" +
        "</div>"
      );
      var mBar = modeCard.find(".bb5-bar").first();
      var modes = [
        { id: "installed", label: tr("mode_installed") },
        { id: "builtin",   label: tr("mode_builtin") },
        { id: "hybrid",    label: tr("mode_hybrid") }
      ];
      for (var mi = 0; mi < modes.length; mi++) {
        (function (mObj) {
          var bm = $("<div class=\"bb5-btn selector" + (curMode === mObj.id ? " bb5-btn--primary" : "") + "\"></div>").text(mObj.label);
          bm.on("hover:enter click", function () {
            if (BB.SourceManager.setSourceMode) BB.SourceManager.setSourceMode(mObj.id);
            redraw();
          });
          mBar.append(bm);
        })(modes[mi]);
      }
      var actBar = modeCard.find(".bb5-src-actions");
      var btnOpenCatalog = $("<div class=\"bb5-btn selector\"></div>").text(tr("installed_catalog_title"));
      btnOpenCatalog.on("hover:enter click", function () {
        root.Lampa.Modal.close();
        openPluginsModal();
      });
      var btnAddManual = $("<div class=\"bb5-btn bb5-btn--primary selector\"></div>").text(tr("btn_add_source"));
      btnAddManual.on("hover:enter click", function () {
        root.Lampa.Modal.close();
        openAddManualSourceModal();
      });
      var btnBuiltinList = $("<div class=\"bb5-btn selector\"></div>").text(tr("builtin_catalog_title"));
      btnBuiltinList.on("hover:enter click", function () {
        root.Lampa.Modal.close();
        openSourcesToggleModal();
      });
      actBar.append(btnOpenCatalog).append(btnAddManual).append(btnBuiltinList);
      wrap.append(modeCard);

      // 2. Network & Proxy Card (masked token, real connection probe)
      var netCard = $(
        '<div class="bb5-set-card">' +
          '<div class="bb5-set-head">' + BB.Utils.escapeHtml(tr('sec_network')) + '</div>' +
          '<div class="bb5-set-row"><span>' + BB.Utils.escapeHtml(tr('proxy_mode_label')) + '</span><span class="bb5-set-val">' + BB.Utils.escapeHtml(proxyMode === 'custom' ? tr('proxy_custom') : tr('proxy_off')) + '</span></div>' +
          '<div class="bb5-set-row"><span>' + BB.Utils.escapeHtml(tr('proxy_url_label')) + '</span><span class="bb5-set-val">' + BB.Utils.escapeHtml(proxyUrl || tr('proxy_not_set')) + '</span></div>' +
          '<div class="bb5-set-row"><span>' + BB.Utils.escapeHtml(tr('token_label')) + '</span><span class="bb5-set-val">' + BB.Utils.escapeHtml(BB.I18n.maskToken(fxToken)) + '</span></div>' +
          '<div class="bb5-set-row"><span>' + BB.Utils.escapeHtml(tr('info_status')) + '</span><span class="bb5-set-val bb5-conn-status">' + BB.Utils.escapeHtml(connStatusText) + '</span></div>' +
          '<div class="bb5-bar" style="margin:8px 0 0;"></div>' +
        '</div>'
      );
      var netBar = netCard.find('.bb5-bar');
      var btnToggleProxy = $('<div class="bb5-btn selector"></div>').text(proxyMode === 'custom' ? tr('proxy_off') : tr('proxy_custom'));
      btnToggleProxy.on('hover:enter click', function () {
        BB.Storage.set('proxy_mode', proxyMode === 'custom' ? 'off' : 'custom');
        redraw();
      });
      var btnProbe = $('<div class="bb5-btn bb5-btn--primary selector"></div>').text(tr('btn_test_conn'));
      btnProbe.on('hover:enter click', function () {
        connStatusText = tr('conn_testing');
        netCard.find('.bb5-conn-status').text(connStatusText);
        testNetworkConnection(function (res) {
          connStatusText = res.status;
          netCard.find('.bb5-conn-status').text(connStatusText);
        });
      });
      netBar.append(btnToggleProxy).append(btnProbe);
      wrap.append(netCard);

      // 3. Information Card
      var infoCard = $(
        '<div class="bb5-set-card">' +
          '<div class="bb5-set-head">' + BB.Utils.escapeHtml(tr('sec_info')) + '</div>' +
          '<div class="bb5-set-row"><span>' + BB.Utils.escapeHtml(tr('info_version')) + '</span><span class="bb5-set-val">' + BB.Utils.escapeHtml(BB.RELEASE_LABEL) + '</span></div>' +
          '<div class="bb5-set-row"><span>' + BB.Utils.escapeHtml(tr('info_adapters')) + '</span><span class="bb5-set-val">' + enabledNames.length + ' / ' + adapters.length + '</span></div>' +
          '<div style="margin-top:6px;font-size:.82em;opacity:.8;line-height:1.4;">' + BB.Utils.escapeHtml(enabledNames.join(', ')) + '</div>' +
          '<div style="margin-top:8px;font-size:.84em;color:#93c5fd;">' + BB.Utils.escapeHtml(tr('info_about')) + '</div>' +
        '</div>'
      );
      wrap.append(infoCard);
    }

    redraw();
    root.Lampa.Modal.open({
      title: tr('settings_title'),
      html: wrap,
      size: 'large',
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
    var wrap = $("<div class=\"bb5-set-wrap\"></div>");
    var form = $(
      "<div class=\"bb5-set-card\">" +
        "<div class=\"bb5-set-head\">" + BB.Utils.escapeHtml(tr("btn_add_source")) + "</div>" +
        "<div style=\"display:flex;flex-direction:column;gap:8px;\">" +
          "<input type=\"text\" class=\"bb5-man-name\" placeholder=\"Название источника (например, MyAdapter)\" style=\"padding:8px 10px;border-radius:6px;border:1px solid rgba(96,165,250,.35);background:#0b1224;color:#f8fafc;\" />" +
          "<input type=\"text\" class=\"bb5-man-url\" placeholder=\"HTTPS URL JS-адаптера (https://.../adapter.js)\" style=\"padding:8px 10px;border-radius:6px;border:1px solid rgba(96,165,250,.35);background:#0b1224;color:#f8fafc;\" />" +
          "<input type=\"text\" class=\"bb5-man-cfg\" placeholder=\"Опционально: JSON конфигурации (например, {\"lang\":\"ru\"})\" style=\"padding:8px 10px;border-radius:6px;border:1px solid rgba(96,165,250,.22);background:#0b1224;color:#f8fafc;\" />" +
          "<div class=\"bb5-man-status\" style=\"font-size:.86em;color:#93c5fd;min-height:1.4em;\"></div>" +
          "<div class=\"bb5-bar\" style=\"margin:2px 0 0;\">" +
            "<div class=\"bb5-btn bb5-btn--primary selector bb5-man-submit\">" + BB.Utils.escapeHtml(tr("btn_check") + " & " + tr("btn_add_source")) + "</div>" +
          "</div>" +
        "</div>" +
      "</div>"
    );
    wrap.append(form);

    form.find(".bb5-man-submit").on("hover:enter click", function () {
      var name = BB.Utils.trim(form.find(".bb5-man-name").val() || "");
      var url = BB.Utils.trim(form.find(".bb5-man-url").val() || "");
      var cfgRaw = BB.Utils.trim(form.find(".bb5-man-cfg").val() || "");
      var cfgObj = {};
      if (cfgRaw) {
        try { cfgObj = JSON.parse(cfgRaw); } catch (e) {
          form.find(".bb5-man-status").text("Ошибка JSON конфигурации: " + e.message);
          return;
        }
      }
      form.find(".bb5-man-status").text("Выполняется 7-этапная проверка адаптера...");
      BB.ManualSources.addAndVerify({ name: name, url: url, config: cfgObj }, function (rep) {
        form.find(".bb5-man-status").text(rep.message || (rep.ok ? "Добавлено" : "Отклонено"));
        if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show(rep.message);
      });
    });

    root.Lampa.Modal.open({
      title: tr("btn_add_source"),
      html: wrap,
      size: "medium",
      onBack: function () {
        root.Lampa.Modal.close();
        if (root.Lampa.Controller) root.Lampa.Controller.toggle("content");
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
    var curMode = BB.SourceManager.getSourceMode ? BB.SourceManager.getSourceMode() : "hybrid";
    var rep = BB.PluginDiscovery.getSummaryReport ? BB.PluginDiscovery.getSummaryReport() : null;
    var topCard = $(
      "<div class=\"bb5-set-card\">" +
        "<div class=\"bb5-set-head\">" + BB.Utils.escapeHtml(tr("sec_source_mgmt")) + "</div>" +
        "<div class=\"bb5-bar bb5-modes-bar\" style=\"margin:0 0 8px;\"></div>" +
        "<div class=\"bb5-bar bb5-scan-bar\" style=\"margin:0 0 8px;\"></div>" +
        (rep ? (
          "<div class=\"bb5-set-row\"><span>Всего плагинов / Онлайн-видео</span><span class=\"bb5-set-val\">" + rep.totalDetected + " / " + rep.onlineVideoCount + "</span></div>" +
          "<div class=\"bb5-set-row\"><span>Уровень A (Совместимы) / B (Адаптер) / C (Несовм.)</span><span class=\"bb5-set-val\">" + rep.levelACount + " / " + rep.levelBCount + " / " + rep.levelCCount + "</span></div>" +
          "<div class=\"bb5-set-row\"><span>Прошли тест поиска / Серии / Ссылки</span><span class=\"bb5-set-val\">" + rep.passedSearchTest + " / " + rep.receivedEpisodes + " / " + rep.receivedPlayableLinks + "</span></div>"
        ) : "") +
      "</div>"
    );
    var mBar = topCard.find(".bb5-modes-bar");
    var mDefs = [
      { id: "installed", label: tr("mode_installed") },
      { id: "builtin",   label: tr("mode_builtin") },
      { id: "hybrid",    label: tr("mode_all_avail") }
    ];
    for (var mi = 0; mi < mDefs.length; mi++) {
      (function (md) {
        var b = $("<div class=\"bb5-btn selector" + (curMode === md.id ? " bb5-btn--primary" : "") + "\"></div>").text(md.label);
        b.on("hover:enter click", function () {
          BB.SourceManager.setSourceMode(md.id);
          root.Lampa.Modal.close();
          openPluginsModal();
        });
        mBar.append(b);
      })(mDefs[mi]);
    }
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
    var bCreateAd = $("<div class=\"bb5-btn selector\"></div>").text(tr("btn_create_adapters"));
    bCreateAd.on("hover:enter click", function () {
      if (!BB.HybridAdapterEngine) return;
      var res = BB.HybridAdapterEngine.buildAdaptersForCompatible();
      if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show("Создано адаптеров: " + res.created.length);
      root.Lampa.Modal.close();
      openPluginsModal();
    });
    var bUpdateAd = $("<div class=\"bb5-btn selector\"></div>").text(tr("btn_update_adapters"));
    bUpdateAd.on("hover:enter click", function () {
      if (!BB.HybridAdapterEngine) return;
      var res = BB.HybridAdapterEngine.updateAllAdapters();
      if (root.Lampa && root.Lampa.Noty) root.Lampa.Noty.show("Обновлено адаптеров: " + res.updated.length);
      root.Lampa.Modal.close();
      openPluginsModal();
    });
    sBar.append(bScan).append(bCreateAd).append(bUpdateAd).append(bVerify).append(bAdd).append(bManage);
    wrap.append(topCard);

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

  function openSourcesToggleModal(onClose) {
    if (!root.Lampa || !root.Lampa.Modal || !root.$) return;
    var $ = root.$;
    var wrap = $('<div class="bb5-set-wrap"></div>');
    var adapters = BB.SourceManager.list();

    for (var i = 0; i < adapters.length; i++) {
      (function (ad) {
        var enabled = BB.SourceManager.isEnabled(ad.id);
        var row = $(
          '<div class="bb5-var-row selector">' +
            '<div class="bb5-var-row__main">' +
              '<div class="bb5-var-row__top">' + BB.Utils.escapeHtml(ad.name) + '</div>' +
              '<div class="bb5-var-row__sub">' + BB.Utils.escapeHtml(ad.protocol + (ad.authNote ? ' · ' + ad.authNote : '')) + '</div>' +
            '</div>' +
            '<span class="bb5-btn ' + (enabled ? 'bb5-btn--primary' : '') + ' bb5-toggle-state">' + (enabled ? tr('state_on') : tr('state_off')) + '</span>' +
          '</div>'
        );
        row.on('hover:enter click', function () {
          var next = !BB.SourceManager.isEnabled(ad.id);
          BB.SourceManager.setEnabled(ad.id, next);
          var badge = row.find('.bb5-toggle-state');
          badge.text(next ? tr('state_on') : tr('state_off'));
          badge.toggleClass('bb5-btn--primary', next);
        });
        wrap.append(row);
      })(adapters[i]);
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

  function registerSettings() {
    if (!root.Lampa || !root.Lampa.SettingsApi) return;
    var api = root.Lampa.SettingsApi;
    var compId = BB.PLUGIN_ID + '_settings';

    api.addComponent({
      component: compId,
      name: BB.RELEASE_LABEL,
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/></svg>'
    });

    api.addParam({
      component: compId,
      param: {
        name: BB.STORAGE_PREFIX + "source_mode",
        type: "select",
        values: { hybrid: tr("mode_hybrid"), installed: tr("mode_installed"), builtin: tr("mode_builtin") },
        default: "hybrid"
      },
      field: { name: tr("sec_source_mgmt"), description: "Гибридный / Установленные плагины / Встроенные" }
    });

    api.addParam({
      component: compId,
      param: { name: BB.STORAGE_PREFIX + "ui_lang", type: "select", values: { ru: "Русский", uk: "Українська" }, default: "ru" },
      field: { name: tr("sec_lang"), description: "Русский / Українська" }
    });

    api.addParam({
      component: compId,
      param: { name: BB.STORAGE_PREFIX + 'lang_pref', type: 'select', values: { 'uk,ru,en': 'Українська → Русский → EN', 'ru,uk,en': 'Русский → Українська → EN', 'en,uk,ru': 'English → UK → RU' }, default: 'uk,ru,en' },
      field: { name: 'Приоритет озвучки / Пріоритет озвучення', description: 'Порядок сортировки потоков по языку' }
    });

    api.addParam({
      component: compId,
      param: { name: BB.STORAGE_PREFIX + 'proxy_mode', type: 'select', values: { off: tr('proxy_off'), custom: tr('proxy_custom') }, default: 'off' },
      field: { name: tr('proxy_mode_label'), description: tr('sec_network') }
    });

    api.addParam({
      component: compId,
      param: { name: BB.STORAGE_PREFIX + 'cors_proxy', type: 'input', values: '', default: '' },
      field: { name: tr('proxy_url_label'), description: 'HTTPS URL' }
    });

    api.addParam({
      component: compId,
      param: { name: BB.STORAGE_PREFIX + 'fx_token', type: 'input', values: '', default: '' },
      field: { name: tr('token_label'), description: 'Хранится локально, скрыт в интерфейсе и логах' }
    });

    api.addParam({
      component: compId,
      param: { name: BB.STORAGE_PREFIX + 'z01_prem_key', type: 'input', values: '', default: '' },
      field: { name: 'Личный ключ Z01 (X-Zprem-Key)', description: 'Опционально' }
    });

    api.addParam({
      component: compId,
      param: { name: BB.STORAGE_PREFIX + 'cache_enabled', type: 'trigger', default: true },
      field: { name: 'Кэш поиска (20 мин)', description: 'Мгновенное открытие последних результатов' }
    });

    api.addParam({
      component: compId,
      param: { type: 'button' },
      field: { name: tr('btn_settings'), description: tr('sec_network') + ' • ' + tr('sec_info') },
      onChange: function () { openSettingsModal(); }
    });

    api.addParam({
      component: compId,
      param: { type: 'button' },
      field: { name: tr('sources_title'), description: '21 встроенный адаптер' },
      onChange: function () { openSourcesToggleModal(); }
    });

    if (BB.Diagnostics) {
      api.addParam({
        component: compId,
        param: { type: 'button' },
        field: { name: tr('btn_diag'), description: 'Полный отчёт по источникам (без секретов)' },
        onChange: function () { BB.Diagnostics.openModal(); }
      });
    }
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
      if (BB.AutoAdapterFactory && typeof BB.AutoAdapterFactory.restoreSaved === 'function') {
        try { BB.AutoAdapterFactory.restoreSaved(); } catch (e0b) {}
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