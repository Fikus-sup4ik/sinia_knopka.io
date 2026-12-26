// ==================== MODULE: src/engine/quality_probe.js ====================

/*
 * BLUE-BUTTON NEXT 2.11.1 — quality of variants whose source does not name it. Strict ES5.
 * HDVB, Rutube, VeoVeo, KiNOGRAM, Phantom return no quality field, but their HLS master playlist
 * lists RESOLUTION for every stream (seen live 2026-12-26). Only the playlist text is read, never
 * the video. The link is not kept on the item: such links expire, playback asks for a new one.
 */
(function (root) {
  'use strict';
  var BB = root.BB8 = root.BB8 || {};

  var CONCURRENCY = 4;
  var TIMEOUT_MS = 9000;
  var MAX_ITEMS = 120;
  var MAX_FAILS = 3;     // this many failures in a row = the balancer is down, it is left alone
  var known = {};        // item id -> quality label ('' = could not be found), until Lampa restarts

  // 1920x1038 is 1080p (cut black bars), 1440x1080 is 1080p too (4:3)
  function fromMaster(text) {
    var re = /RESOLUTION=(\d+)x(\d+)/gi, m, best = 0;
    while ((m = re.exec(String(text || ''))) !== null) {
      var w = Number(m[1]), h = Number(m[2]);
      var r = (w >= 3500 || h >= 2000) ? 2160 : (w >= 2400 || h >= 1400) ? 1440 : (w >= 1800 || h >= 1000) ? 1080 :
        (w >= 1200 || h >= 700) ? 720 : (w >= 800 || h >= 460) ? 480 : (w >= 600 || h >= 340) ? 360 : 240;
      if (r > best) best = r;
    }
    return best ? best + 'p' : '';
  }

  // "Z01 [HDVB ~ 1080p]": the server's own mark of the balancer, used only when the stream says nothing
  function fromSourceName(name) {
    var m = /\[[^\]]*?(2160|1440|1080|720|480|360)\s*p[^\]]*\]\s*$/i.exec(String(name || ''));
    return m ? m[1] + 'p' : '';
  }

  function isUnknown(item) { return !!item && !Number(item.qualityRank || 0); }

  function canProbe(item, deep) {
    if (!isUnknown(item) || item.resolveType === 'plugin_harvest') return false;
    if (item.url || item.resolveType === 'lampac_call') return true;
    return !!deep && !!item.resolveType;
  }

  function apply(item, label) {
    var q = BB.Utils.normalizeQuality(label);
    if (!q.rank) return false;
    item.quality = q.label;
    item.qualityRank = q.rank;
    item.qualityBucket = q.bucket;
    item.isVerified4K = q.rank >= 2160;
    return true;
  }

  function fromMap(map) {
    var b = map && typeof map === 'object' ? BB.Utils.pickBestQualityFromMap(map) : null;
    return b && b.rank ? b.label : '';
  }

  function isPlaylist(url, format) {
    if (/\.(?:mp4|mkv|webm|avi|mov)(?:[?#:]|$)/i.test(url)) return false;
    return /m3u8/i.test(url) || String(format || '').toLowerCase() === 'hls';
  }

  function probe(item, token, cb) {
    var ended = false;
    function end(label) { if (ended) return; ended = true; clearTimeout(timer); cb(label || ''); }
    var timer = setTimeout(function () { end(''); }, TIMEOUT_MS + 3000);

    function read(url, headers, format) {
      if (!url || !isPlaylist(url, format)) { end(''); return; }
      BB.Http.getText(url, { cancelToken: token, timeout: TIMEOUT_MS, headers: headers }, function (text) { end(fromMaster(text)); }, function () { end(''); });
    }
    if (item.url) { read(item.url, item.headers, item.format); return; }

    // a copy: resolving must not leave a link that will expire on the item of the list
    var copy = {}, k;
    for (k in item) if (Object.prototype.hasOwnProperty.call(item, k)) copy[k] = item[k];
    BB.PlayerManager.resolveItem(copy, token, function (ready) {
      var q = fromMap(ready.qualities) || (Number(ready.qualityRank || 0) ? ready.quality : '');
      if (q) end(q); else read(ready.url, ready.headers, ready.format);
    }, function () { end(''); });
  }

  // o.deep: also ask sources that give a link only through their own API (one episode's variants).
  // onUpdate(item) is called for every item whose quality was found. Returns { add, stop }.
  function create(onUpdate) {
    var token = new BB.Http.CancelToken();
    var queue = [], waiting = {}, fails = {}, active = 0, total = 0, stopped = false;

    // the list is rebuilt from new copies while the search goes on: every copy gets the answer
    function finish(id, label) {
      var items = waiting[id] || [];
      delete waiting[id];
      known[id] = label;
      for (var i = 0; i < items.length; i++) if (apply(items[i], label)) onUpdate(items[i]);
    }
    function next() {
      while (!stopped && active < CONCURRENCY && queue.length) {
        (function (job) {
          var name = job.item.sourceName || job.item.sourceId;
          if ((fails[name] || 0) >= MAX_FAILS) { finish(job.id, fromSourceName(name)); return; }
          active++;
          probe(job.item, token, function (label) {
            active--;
            if (stopped) return;
            fails[name] = label ? 0 : (fails[name] || 0) + 1;
            finish(job.id, label || fromSourceName(name));
            next();
          });
        })(queue.shift());
      }
    }
    return {
      add: function (items, o) {
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          if (!canProbe(it, o && o.deep)) continue;
          var id = it.id;
          if (known[id] !== undefined) { apply(it, known[id]); continue; }
          if (waiting[id]) { if (waiting[id].indexOf(it) === -1) waiting[id].push(it); continue; }
          if (total >= MAX_ITEMS) continue;
          waiting[id] = [it];
          total++;
          queue.push({ item: it, id: id });
        }
        setTimeout(next, 0);
      },
      stop: function () { stopped = true; queue = []; token.cancel(); }
    };
  }

  BB.QualityProbe = {
    create: create,
    _fromMaster: fromMaster,
    _fromSourceName: fromSourceName,
    _canProbe: canProbe
  };
})(typeof window !== 'undefined' ? window : global);
