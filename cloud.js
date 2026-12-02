/* LocalBible shared-report client (Supabase REST, 의존성 없음)
 *
 * - 사이트는 빌드 없는 바닐라 JS라 supabase-js 를 쓰지 않고 fetch 로 /rest/v1/rpc/* 만 호출한다.
 * - 설정이 비어 있으면(window.SC_CLOUD.url 없음) 조용히 꺼진 채로 동작하고, 앱은 지금처럼 localStorage 만 쓴다.
 * - 네트워크가 없거나 실패하면 큐에 쌓아 두었다가 online 이벤트/다음 방문 때 다시 보낸다.
 *
 * 사용:
 *   <script>window.SC_CLOUD = { url: "https://xxxx.supabase.co", key: "anon-key" };</script>
 *   <script src="cloud.js" defer></script>
 *   FPCloud.submit({ city:"bangkok", item:"bkk-airport-asok", price:420, place:"airport", ... })
 *     .then(r => r.queued ? "오프라인 저장" : r.status)
 */
(function (root) {
  "use strict";

  var CFG = (root.SC_CLOUD || {});
  var QKEY = "sc_v2_queue";
  var CID_KEY = "sc_v2_cid";
  var MAX_QUEUE = 50;
  var TIMEOUT = 9000;

  var store = null;      // {get,set} — 테스트에서 갈아끼울 수 있게 열어 둔다
  var fetchImpl = null;

  function defaultStore() {
    try {
      var ls = root.localStorage;
      if (!ls) return null;
      return {
        get: function (k) { try { return ls.getItem(k); } catch (e) { return null; } },
        set: function (k, v) { try { ls.setItem(k, v); } catch (e) { } }
      };
    } catch (e) { return null; }
  }

  function cfg() {
    var c = root.SC_CLOUD || CFG || {};
    return { url: (c.url || "").replace(/\/+$/, ""), key: c.key || "" };
  }

  function enabled() { var c = cfg(); return !!(c.url && c.key); }

  function ready(opts) {
    if (opts) {
      if (opts.store) store = opts.store;
      if (opts.fetch) fetchImpl = opts.fetch;
    }
    if (!store) store = defaultStore();
    if (!fetchImpl) fetchImpl = root.fetch ? root.fetch.bind(root) : null;
    return enabled() && !!fetchImpl;
  }

  /* 익명 기기 ID — 개인정보 없음. 지우면 새 기기로 취급된다. */
  function cid() {
    if (!store) store = defaultStore();
    if (!store) return "";
    var v = store.get(CID_KEY);
    if (v && /^[A-Za-z0-9_-]{8,64}$/.test(v)) return v;
    var s = "", abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    var buf;
    try {
      buf = new Uint8Array(16);
      (root.crypto || {}).getRandomValues ? root.crypto.getRandomValues(buf) : null;
    } catch (e) { buf = null; }
    for (var i = 0; i < 20; i++) {
      var n = buf && buf[i] != null ? buf[i] : Math.floor(Math.random() * 256);
      s += abc.charAt(n % abc.length);
    }
    v = "d" + s;
    store.set(CID_KEY, v);
    return v;
  }

  function q() {
    if (!store) return [];
    try { return JSON.parse(store.get(QKEY) || "[]") || []; } catch (e) { return []; }
  }
  function qsave(a) { if (store) store.set(QKEY, JSON.stringify(a.slice(-MAX_QUEUE))); }
  function qadd(rec) {
    var a = q();
    a.push({ k: "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), rec: rec, at: Date.now() });
    qsave(a);
  }
  function qdrop(k) { qsave(q().filter(function (x) { return x.k !== k; })); }

  function rpc(name, body) {
    var c = cfg();
    var ctl = null, timer = null;
    try { ctl = new root.AbortController(); } catch (e) { }
    var p = new Promise(function (resolve, reject) {
      if (ctl) timer = setTimeout(function () { try { ctl.abort(); } catch (e) { } }, TIMEOUT);
      var opt = {
        method: "POST",
        headers: {
          "apikey": c.key,
          "Authorization": "Bearer " + c.key,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(body || {})
      };
      if (ctl) opt.signal = ctl.signal;
      fetchImpl(c.url + "/rest/v1/rpc/" + name, opt).then(function (res) {
        return res.text().then(function (t) {
          if (timer) clearTimeout(timer);
          var data = null;
          try { data = t ? JSON.parse(t) : null; } catch (e) { data = null; }
          if (res.ok) return resolve(data);
          var msg = (data && (data.message || data.hint || data.error)) || ("HTTP " + res.status);
          var err = new Error(String(msg));
          err.code = String(msg);
          err.status = res.status;
          reject(err);
        });
      }).catch(function (e) {
        if (timer) clearTimeout(timer);
        var err = new Error("network");
        err.code = "network";
        err.cause = e;
        reject(err);
      });
    });
    return p;
  }

  function get(path) {
    var c = cfg();
    return fetchImpl(c.url + path, {
      headers: { "apikey": c.key, "Authorization": "Bearer " + c.key, "Accept": "application/json" }
    }).then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    });
  }

  var RATE_CODES = { rate_limited_30s: 1, rate_limited_hour: 1, rate_limited_ip: 1 };
  var DROP_CODES = { duplicate: 1 };

  /* 한 건 전송 — 큐 부수효과 없음. flush 와 submit 이 공유한다. */
  function send(rec) {
    if (!ready()) return Promise.resolve({ ok: false, retryable: false, error: "disabled" });
    var body = {
      p_city: rec.city, p_item: rec.item, p_price: rec.price, p_client: rec.client || cid(),
      p_place: rec.place || "other", p_place_name: rec.placeName || null,
      p_unit: rec.unit || null, p_tag: rec.tag || "fair", p_memo: rec.memo || null,
      p_new_name: rec.newName || null, p_new_cat: rec.newCat || null
    };
    if (!body.p_client) return Promise.resolve({ ok: false, retryable: false, error: "no_client" });
    return rpc("submit_report", body).then(function (d) {
      return { ok: true, id: d && d.id, status: d && d.status, raw: d };
    }).catch(function (e) {
      var retry = e.code === "network" || e.status === 0 || e.status === 408 ||
        e.status === 429 || (e.status >= 500 && e.status < 600);
      return { ok: false, retryable: retry, error: e.code || "error", status: e.status };
    });
  }

  function submit(rec) {
    return send(rec).then(function (r) {
      if (r.ok) return { ok: true, queued: false, id: r.id, status: r.status, raw: r.raw };
      if (r.retryable) {
        qadd(rec);
        return { ok: false, queued: true, error: r.error === "disabled" ? "disabled" : "offline" };
      }
      return { ok: false, queued: false, error: r.error, rateLimited: !!RATE_CODES[r.error], drop: !!DROP_CODES[r.error] };
    });
  }

  /* 큐 비우기 — 성공·영구실패는 큐에서 제거, 재시도 가능한 실패면 남겨 두고 중단(중복 생성 없음) */
  function flush() {
    if (!ready()) return Promise.resolve({ sent: 0, left: q().length });
    var items = q();
    if (!items.length) return Promise.resolve({ sent: 0, left: 0 });
    var sent = 0;
    return items.reduce(function (chain, it) {
      return chain.then(function (stop) {
        if (stop) return true;
        return send(it.rec).then(function (r) {
          if (r.ok) { qdrop(it.k); sent++; return false; }
          if (r.retryable) return true;          // 네트워크 실패 → 남기고 중단
          qdrop(it.k);                           // 도배·중복 등 거절된 건 버린다
          return false;
        });
      });
    }, Promise.resolve(false)).then(function () {
      return { sent: sent, left: q().length };
    });
  }

  function stats(city, item) {
    if (!ready()) return Promise.resolve(null);
    return rpc("report_stats", { p_city: city, p_item: item }).catch(function () { return null; });
  }

  function recent(city, item, n) {
    if (!ready()) return Promise.resolve([]);
    var lim = Math.max(1, Math.min(40, n || 20));
    var path = "/rest/v1/reports?city_slug=eq." + encodeURIComponent(city) +
      "&item_id=eq." + encodeURIComponent(item) +
      "&select=id,price,place,place_name,unit,tag,memo,status,flags,created_at" +
      "&order=created_at.desc&limit=" + lim;
    return get(path).catch(function () { return []; });
  }

  function flag(reportId) {
    if (!ready()) return Promise.resolve(null);
    return rpc("flag_report", { p_report: reportId, p_client: cid() }).catch(function (e) {
      return { error: e.code };
    });
  }

  if (root.addEventListener) {
    root.addEventListener("online", function () { setTimeout(function () { flush(); }, 1500); });
  }

  root.FPCloud = {
    init: function (opts) { ready(opts); return enabled(); },
    enabled: enabled,
    cid: cid,
    submit: submit,
    flush: flush,
    stats: stats,
    recent: recent,
    flag: flag,
    _queue: q
  };
})(typeof window !== "undefined" ? window : this);
