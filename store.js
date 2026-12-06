/* LocalVible — local storage: settings, reports, offline packs */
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

  /* ---------- offline packs: IndexedDB first, localStorage as the floor ----------
     v11.6: 53 packs are ~9.5MB of JSON; localStorage holds about 5MB (2.5M UTF-16
     units), so the last 20 cities silently failed and the memory fallback made the
     sheet report 53/53. Packs now go to IndexedDB (hundreds of MB), localStorage
     keeps small installs working, and `packPersisted` answers only what actually
     survives a reload — that number is the one the offline sheet shows. */
  const persisted = new Set();   // slugs known to be on disk (IDB or localStorage)
  const sizes = {};              // slug → JSON bytes, for the honest size line
  let idbP = null, idbDb = null, idbFailed = false;
  function idbOpen() {
    if (idbDb) return Promise.resolve(idbDb);
    if (idbP) return idbP;
    idbP = new Promise((res, rej) => {
      try {
        if (!window.indexedDB) return rej(new Error("no-idb"));
        const r = indexedDB.open("lv_packs", 1);
        r.onupgradeneeded = () => { try { r.result.createObjectStore("packs"); } catch (e) { } };
        r.onsuccess = () => { idbDb = r.result; res(idbDb); };
        r.onerror = () => { idbFailed = true; rej(r.error || new Error("idb")); };
        r.onblocked = () => { idbFailed = true; rej(new Error("blocked")); };
        setTimeout(() => { if (!idbDb) { idbFailed = true; rej(new Error("idb-timeout")); } }, 2500);
      } catch (e) { idbFailed = true; rej(e); }
    }).catch((e) => { idbFailed = true; throw e; });
    return idbP;
  }
  function idbPut(slug, data) {
    return idbOpen().then((db) => new Promise((res, rej) => {
      try {
        const tx = db.transaction("packs", "readwrite");
        tx.objectStore("packs").put(data, slug);
        tx.oncomplete = () => res(true);
        tx.onerror = () => rej(tx.error || new Error("put"));
        tx.onabort = () => rej(tx.error || new Error("abort"));
      } catch (e) { rej(e); }
    }));
  }
  function idbAll() {
    return idbOpen().then((db) => new Promise((res, rej) => {
      try {
        const out = {};
        const tx = db.transaction("packs", "readonly");
        const cur = tx.objectStore("packs").openCursor();
        cur.onsuccess = (e) => {
          const c = e.target.result;
          if (c) { out[c.key] = c.value; c.continue(); } else res(out);
        };
        cur.onerror = () => rej(cur.error || new Error("cursor"));
      } catch (e) { rej(e); }
    }));
  }
  const hasLocalPack = (slug) => {
    try { return localStorage.getItem(K + "pack_" + slug) != null; } catch (e) { return false; }
  };
  const jsonBytes = (v) => { try { return JSON.stringify(v).length; } catch (e) { return 0; } };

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
    /* The offline sheet must count what survives a reload, not what this tab
       happens to hold in memory. */
    packPersisted(slug) { return persisted.has(slug) || hasLocalPack(slug); },
    packKB() {
      // sizes are measured on demand: stringifying 9.5MB at every boot to print
      // one line in the offline sheet is wasted work
      let n = 0;
      persisted.forEach((slug) => {
        if (sizes[slug] == null) sizes[slug] = jsonBytes(mem["pack_" + slug]);
        n += sizes[slug] || 0;
      });
      return Math.round(n / 1024);
    },
    async setPack(slug, data) {
      mem["pack_" + slug] = data;
      const bytes = jsonBytes(data);
      let ok = false;
      try { localStorage.setItem(K + "pack_" + slug, JSON.stringify(data)); storageOk = true; ok = true; }
      catch (e) { storageOk = false; }
      if (!idbFailed) {
        try { await idbPut(slug, data); ok = true; } catch (e) { /* localStorage may still hold it */ }
      }
      if (ok) { persisted.add(slug); sizes[slug] = bytes; }
      return ok;
    },
    /* Load every city saved in IndexedDB into the session cache once, at boot. */
    async initPacks() {
      try {
        const rows = await idbAll();
        Object.keys(rows).forEach((slug) => {
          if (!(slug in mem)) mem["pack_" + slug] = rows[slug];
          persisted.add(slug);
        });
      } catch (e) { /* private mode / no IDB: localStorage packs still work */ }
      return persisted.size;
    },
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
