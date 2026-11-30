/* FairPrice Wiki — store
 * 모든 사용자 데이터는 localStorage. 백엔드로 옮길 때 이 어댑터만 교체하면 된다.
 * 서버 스키마: POST /reports {cityId,itemId,price,tag,ts} · GET /reports?city=...
 */
(function () {
  const K_REPORTS = "fpw.reports.v1";
  const K_PREFS = "fpw.prefs.v1";

  const read = (k, d) => {
    try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }
    catch (e) { return d; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { return false; }
  };

  const FPStore = {
    /* ---- reports ---- */
    reports() { return read(K_REPORTS, []); },

    byItem(itemId) { return this.reports().filter(r => r.itemId === itemId); },

    add(rep) {
      const all = this.reports();
      const row = {
        id: "r" + Date.now() + Math.random().toString(36).slice(2, 6),
        cityId: rep.cityId, itemId: rep.itemId, price: Number(rep.price),
        tag: rep.tag, ts: rep.ts || new Date().toISOString()
      };
      all.unshift(row);
      write(K_REPORTS, all.slice(0, 2000));
      return row;
    },

    /* 평균 = 최근 6건 가중 없음. 표본 2건 미만이면 avg는 null */
    stats(itemId) {
      const rows = this.byItem(itemId);
      if (!rows.length) return { n: 0, avg: null, last: null };
      const sum = rows.reduce((a, r) => a + r.price, 0);
      return { n: rows.length, avg: Math.round(sum / rows.length), last: rows[0] };
    },

    /* ---- prefs ---- */
    prefs() { return read(K_PREFS, {}); },
    setPref(k, v) { const p = this.prefs(); p[k] = v; write(K_PREFS, p); return p; }
  };

  window.FPStore = FPStore;
})();
