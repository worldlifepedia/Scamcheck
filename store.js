/* ScamCheck v2 — local storage: settings, reports, offline packs */
(function () {
  const K = "sc_v2_";
  const read = (k, d) => { try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  const write = (k, v) => { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) { } };

  window.FPStore = {
    prefs() { return read("prefs", {}); },
    setPref(k, v) { const p = read("prefs", {}); p[k] = v; write("prefs", p); },
    lang() { return read("prefs", {}).lang || null; },
    home() { return read("prefs", {}).home || null; },
    reports(itemId) { const all = read("reports", {}); return all[itemId] || []; },
    allReports() { return read("reports", {}); },
    addReport(itemId, r) {
      const all = read("reports", {}); const list = all[itemId] || [];
      if (!r.id) r.id = "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      if (!r.status) r.status = "verified";
      if (r.flags == null) r.flags = 0;
      list.unshift(r); all[itemId] = list.slice(0, 40); write("reports", all);
    },
    flagReport(itemId, rid) {
      const all = read("reports", {}); const list = all[itemId] || [];
      const r = list.find(x => x.id === rid); if (!r) return 0;
      r.flags = (r.flags || 0) + 1;
      if (r.flags >= 3) r.status = "flagged";
      write("reports", all); return r.flags;
    },
    myItems(city) { return read("myitems", {})[city] || []; },
    addMyItem(city, it) { const all = read("myitems", {}); all[city] = (all[city] || []).concat([it]); write("myitems", all); },
    pack(slug) { return read("pack_" + slug, null); },
    setPack(slug, data) { write("pack_" + slug, data); },
    citylist() { return read("citylist", null); },
    setCitylist(d) { write("citylist", d); },
    search() { return read("search", null); },
    setSearch(d) { write("search", d); },
    lastReport() { return read("lastReport", 0); },
    setLastReport(ts) { write("lastReport", ts); },
    fx() { return read("fx", null); },
    setFx(d) { write("fx", d); },
  };
})();
