/* ScamCheck v2 — local storage: settings, reports, offline packs */
(function () {
  const K = "sc_v2_";
  // Safari private mode and a full quota throw on every write. Keep the value in
  // memory for this session so the app still works, and report the failure so the
  // UI can say that offline saving will not survive a reload.
  const mem = {};
  let storageOk = true;
  const read = (k, d) => {
    try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : (k in mem ? mem[k] : d); }
    catch (e) { return k in mem ? mem[k] : d; }
  };
  const write = (k, v) => {
    mem[k] = v;
    try { localStorage.setItem(K + k, JSON.stringify(v)); storageOk = true; return true; }
    catch (e) { storageOk = false; return false; }
  };

  window.FPStore = {
    available() { try { const t = K + "__t"; localStorage.setItem(t, "1"); localStorage.removeItem(t); return true; } catch (e) { return false; } },
    lastWriteOk() { return storageOk; },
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
    setPack(slug, data) { return write("pack_" + slug, data); },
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
