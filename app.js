/* FairPrice Wiki — app */
(function () {
  const D = window.FP_DATA, S = window.FPStore;
  const FALLBACK_FX = { USD:1, KRW:1334.28, EUR:0.9143, GBP:0.7634, CAD:1.4251, AUD:1.5048, NZD:1.8301, CHF:0.8365, SEK:10.2616, NOK:9.8007, PLN:4.0847, CZK:22.3206, JPY:159.54, SGD:1.2907, TWD:32.965, HKD:7.8286, THB:33.921, VND:25828.8, IDR:18342, PHP:63.802, MYR:4.1222, INR:93.155, CNY:6.6639, AED:3.6725, SAR:3.75, BRL:5.5428, MXN:19.634, TRY:50.794 };
  const NO_DEC = new Set(["KRW","JPY","IDR","VND","CLP","PYG","HUF"]);
  const $ = (s, r = document) => r.querySelector(s);
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };

  const state = {
    region: "all",
    cityId: "bangkok",
    cat: "all",
    itemId: null,
    home: "KR",
    rates: Object.assign({}, FALLBACK_FX),
    fxLive: false,
    fxTime: null,
    q: ""
  };

  /* ---------- helpers ---------- */
  const city = () => D.cities.find(c => c.id === state.cityId) || D.cities[0];
  const item = (id) => { for (const c of D.cities) { const f = c.items.find(i => i.id === id); if (f) return { city: c, item: f }; } return null; };
  const homeC = () => D.homeCountries.find(h => h.code === state.home) || D.homeCountries[0];
  const rate = (cur) => state.rates[cur] || FALLBACK_FX[cur] || 1;

  function conv(amount, from, to) {
    if (!isFinite(amount)) return 0;
    const usd = amount / rate(from);
    return usd * rate(to);
  }
  function fmt(n, cur) {
    const a = Math.abs(n);
    let d = 0;
    if (!NO_DEC.has(cur)) {
      if (a >= 100) d = 0;
      else if (a >= 10) d = Number.isInteger(n) ? 0 : 1;
      else d = Number.isInteger(n) ? 0 : 2;
    }
    const v = Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
    return v;
  }
  function money(amount, cur) {
    const sym = symbolOf(cur);
    return sym + fmt(amount, cur);
  }
  function symbolOf(cur) {
    const h = D.homeCountries.find(h => h.cur === cur);
    if (h) return h.sym;
    const c = D.cities.find(c => c.cur === cur);
    return c ? c.sym : "";
  }
  function homeLine(amountLocal, curLocal) {
    const h = homeC();
    if (h.cur === curLocal) return "";
    const v = conv(amountLocal, curLocal, h.cur);
    return "≈ " + h.sym + fmt(v, h.cur);
  }
  function homeAmount(amountLocal, curLocal) {
    const h = homeC();
    return conv(amountLocal, curLocal, h.cur);
  }

  /* 내 나라 기준가 대비 배지 — 비교 성립하는 카테고리만 */
  function compareChip(it, c) {
    if (!it.cmp) return "";
    const h = homeC();
    const base = h.base && h.base[it.cmp];
    if (!base) return "";
    if (h.code === "KR" && c.id === "seoul") return "";
    if (h.code === "JP" && (c.id === "tokyo" || c.id === "osaka")) return "";
    const midLocal = (it.fair[0] + it.fair[1]) / 2;
    const midHome = homeAmount(midLocal, c.cur);
    const r = midHome / base;
    if (!isFinite(r) || r <= 0.12 || r >= 9) return "";
    let txt;
    if (Math.abs(r - 1) < 0.13) txt = "비슷";
    else if (r < 1) txt = Math.round((1 - r) * 100) + "% 저렴";
    else txt = (r < 2 ? r.toFixed(1) : Math.round(r)) + "배 비싸";
    return `<span class="cmp">${h.flag} ${h.short}보다 ${txt}</span>`;
  }

  /* ---------- FX ---------- */
  async function loadFx() {
    const cached = S.prefs().fxCache;
    if (cached && Date.now() - cached.ts < 6 * 3600e3) {
      Object.assign(state.rates, cached.rates);
      state.fxLive = true; state.fxTime = new Date(cached.ts);
    }
    try {
      const res = await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" });
      const j = await res.json();
      if (j && j.rates && j.rates.KRW) {
        Object.assign(state.rates, j.rates);
        state.fxLive = true;
        state.fxTime = new Date(j.time_last_update_unix ? j.time_last_update_unix * 1000 : Date.now());
        S.setPref("fxCache", { ts: Date.now(), rates: j.rates });
      }
    } catch (e) {
      if (!state.fxLive) { state.fxLive = false; state.fxTime = null; }
    }
    renderFxLabel();
    renderAll();
  }
  function renderFxLabel() {
    const n = $("#fxLabel");
    if (state.fxLive && state.fxTime) {
      const hh = String(state.fxTime.getHours()).padStart(2, "0");
      const mm = String(state.fxTime.getMinutes()).padStart(2, "0");
      n.textContent = `실시간 ${hh}:${mm}`;
      n.classList.add("live");
    } else {
      n.textContent = "기준일 11.30";
      n.classList.remove("live");
    }
  }

  /* ---------- render: header / cities ---------- */
  function renderHeader() {
    const h = homeC();
    $("#curSymbol").textContent = h.sym;
    $("#curCode").textContent = h.cur;
  }

  function renderCityNav() {
    const nav = $("#cityNav");
    nav.innerHTML = "";

    const tabs = el("div", "tabs");
    [["all","전체"],["asia","아시아"],["europe","유럽"],["americas","미주"],["mena","중동"]].forEach(([k,l]) => {
      const b = el("button", "tab" + (state.region === k ? " on" : ""), l);
      b.onclick = () => { state.region = k; renderCityNav(); };
      tabs.appendChild(b);
    });
    nav.appendChild(tabs);

    const search = el("div", "searchrow");
    search.innerHTML = `<svg class="ic"><use href="#i-shield"/></svg>
      <input id="q" placeholder="도시 · 품목 검색" value="${state.q.replace(/"/g,'&quot;')}" autocomplete="off">`;
    nav.appendChild(search);
    $("#q", search).addEventListener("input", (e) => {
      state.q = e.target.value.trim();
      renderBody();
    });

    const chips = el("div", "chips");
    D.cities.filter(c => state.region === "all" || c.region === state.region).forEach(c => {
      const b = el("button", "chip" + (c.id === state.cityId ? " on" : ""), `<b>${c.name}</b><span>${c.cur}</span>`);
      b.onclick = () => { state.cityId = c.id; state.itemId = null; state.cat = "all"; const j = $("#jInput"); if (j) j.value = ""; renderAll(); };
      chips.appendChild(b);
    });
    nav.appendChild(chips);
  }

  /* ---------- render: city ---------- */
  function renderCity() {
    const c = city();
    document.documentElement.style.setProperty("--accent", c.accent);
    $("#cityName").textContent = c.name;
    $("#cityEn").textContent = c.en;
    $("#cityCur").textContent = c.cur;
    $("#cityWarn").querySelector("span").textContent = c.warn;
  }

  function basisItem() {
    const c = city();
    return c.items.find(i => i.id === state.itemId) || c.items.find(i => i.top === 1) || c.items[0];
  }

  function renderHomeBar() {
    const h = homeC();
    const b = h.base || {};
    const bits = [];
    if (b.coffee) bits.push(`커피 ${h.sym}${fmt(b.coffee, h.cur)}`);
    if (b.meal) bits.push(`한 끼 ${h.sym}${fmt(b.meal, h.cur)}`);
    if (b.taxi) bits.push(`택시 ${h.sym}${fmt(b.taxi, h.cur)}`);
    $("#homeBar").innerHTML = `<b>${h.short} 기준</b><em>${bits.join(" · ")}</em><span class="hb-edit">변경</span>`;
  }

  function renderJudge() {
    const c = city(), it = basisItem();
    $("#basisName").textContent = it.name;
    $("#jCur").textContent = c.sym;
    $("#jUnit").textContent = c.cur;

    const pick = $("#basisPicker");
    pick.innerHTML = "";
    c.items.slice(0, 8).forEach(i => {
      const b = el("button", "jitem" + (i.id === it.id ? " on" : ""), i.name);
      b.onclick = () => { state.itemId = i.id; $("#jInput").value = ""; renderJudge(); updateVerdict(); };
      pick.appendChild(b);
    });

    const max = Math.max(it.rip * 1.6, it.fair[1] * 2.4);
    $("#gLo").textContent = money(0, c.cur);
    $("#gHi").textContent = money(Math.round(max), c.cur);
    const g = $("#gauge");
    g.style.setProperty("--p-good", (it.fair[1] / max * 100) + "%");
    g.style.setProperty("--p-meh", ((it.rip - it.fair[1]) / max * 100) + "%");
    updateVerdict();
  }

  function updateVerdict() {
    const c = city(), it = basisItem();
    const raw = $("#jInput").value.replace(/[^\d.]/g, "");
    const p = parseFloat(raw);
    const max = Math.max(it.rip * 1.6, it.fair[1] * 2.4);
    const v = $("#verdict"), mark = $("#gMark");

    if (!raw || !isFinite(p)) {
      v.className = "verdict v-idle";
      $("#vChip").textContent = "0";
      $("#vMain").textContent = "숫자를 넣어라";
      $("#vSub").textContent = "정상 상한 " + money(it.fair[1], c.cur);
      const h = homeC();
      $("#jHome").textContent = h.cur === c.cur ? " " : "≈ " + h.sym + fmt(0, h.cur);
      mark.style.opacity = 0;
      return;
    }
    mark.style.opacity = 1;
    mark.style.left = Math.min(p / max, 1) * 100 + "%";
    $("#jHome").textContent = homeLine(p, c.cur) || " ";

    let cls, chip, main, sub;
    if (p <= it.fair[1]) {
      cls = "v-good"; chip = "정상"; main = "내도 된다";
      sub = `${money(it.fair[0], c.cur)} ~ ${money(it.fair[1], c.cur)} 구간`;
    } else if (p < it.rip) {
      cls = "v-meh"; chip = "흥정";
      main = money(it.fair[1], c.cur) + "까지";
      sub = "이 가격이면 조금 비싸다";
    } else {
      cls = "v-bad"; chip = "바가지";
      main = money(it.fair[1], c.cur) + " 불러라";
      sub = `${it.ripNote} · 정상가의 ${(p / it.fair[1]).toFixed(1)}배`;
    }
    v.className = "verdict " + cls;
    $("#vChip").textContent = chip;
    $("#vMain").textContent = main;
    $("#vSub").textContent = sub;
  }

  /* ---------- cards ---------- */
  function gaugeMini(it) {
    const max = Math.max(it.rip * 1.6, it.fair[1] * 2.4);
    return `<div class="mini"><i style="width:${it.fair[1] / max * 100}%"></i><u style="width:${Math.max(2,(it.rip - it.fair[1]) / max * 100)}%"></u><s style="width:${Math.max(2,(max - it.rip) / max * 100)}%"></s></div>`;
  }

  function card(it, c) {
    const n = el("button", "card");
    const st = S.stats(it.id);
    n.innerHTML = `
      <span class="c-ico"><svg class="ic"><use href="#i-${it.icon}"/></svg></span>
      <span class="c-main">
        <span class="c-name">${it.name}<em>${it.tag}</em></span>
        <span class="c-sub">${it.sub}${st.n ? ` · 제보 ${st.n}` : ""}</span>
        ${gaugeMini(it)}
      </span>
      <span class="c-price">
        <span class="c-num">${money(it.fair[1], c.cur)}</span>
        <span class="c-hom">${homeLine(it.fair[1], c.cur)}</span>
        ${compareChip(it, c)}
      </span>`;
    n.onclick = () => openDetail(it, c);
    return n;
  }

  function renderTop3() {
    const c = city();
    const box = $("#top3"); box.innerHTML = "";
    const topset = c.items.filter(i => i.top).sort((a, b) => a.top - b.top).slice(0, 3);
    $("#topNote").textContent = `${c.name} 기준`;
    topset.forEach((it, idx) => {
      const row = el("button", "t3");
      row.innerHTML = `<span class="t3-rank">${idx + 1}</span>
        <span class="t3-name">${it.name}</span>
        <span class="t3-num">${money(it.fair[1], c.cur)}</span>
        <span class="t3-tag">${it.tag}</span>`;
      row.onclick = () => openDetail(it, c);
      box.appendChild(row);
    });
  }

  function renderSafety() {
    const c = city();
    const lvl = $("#riskLvl");
    lvl.textContent = c.safety.level;
    lvl.className = "lvl " + (c.safety.tone || "");
    const box = $("#safety");
    box.innerHTML = "";

    const note = el("p", "s-note", c.safety.note);
    box.appendChild(note);

    c.safety.methods.forEach(m => {
      const d = el("div", "s-row");
      d.innerHTML = `<svg class="ic"><use href="#i-alert"/></svg>
        <div><b>${m.t}</b><span>${m.how}</span><em>→ ${m.fix}</em></div>`;
      box.appendChild(d);
    });

    const prods = (c.safety.products || []).map(id => D.products.find(p => p.id === id)).filter(Boolean);
    if (prods.length) {
      const wrap = el("div", "prods");
      prods.forEach(p => {
        const a = el("a", "prod");
        a.href = `https://www.amazon.com/dp/${p.asin}?tag=worldlifepedi-20`;
        a.target = "_blank"; a.rel = "noopener sponsored";
        a.innerHTML = `<span class="p-why">이 수법 막는 템</span>
          <span class="p-name">${p.name}</span>
          <span class="p-meta"><b>$${p.price.toFixed(2)}</b> · ★${p.rating} (${p.reviews.toLocaleString()})</span>
          <span class="p-tags">${p.tags.map(t => `<i>${t}</i>`).join("")}</span>`;
        wrap.appendChild(a);
      });
      box.appendChild(wrap);
    }

    const src = el("p", "s-src");
    src.innerHTML = "출처 " + c.safety.src.map(s => `<a href="${s.u}" target="_blank" rel="noopener">${s.t} ${s.d}</a>`).join(" · ");
    box.appendChild(src);
  }

  function renderList() {
    const c = city();
    const box = $("#itemList"); box.innerHTML = "";
    const items = c.items.filter(i => state.cat === "all" || i.cat === state.cat);
    $("#listNote").textContent = `${items.length}개 품목`;
    items.forEach(it => box.appendChild(card(it, c)));
  }

  function renderCatTabs() {
    const c = city();
    const wrap = el("div", "cattabs");
    const has = k => c.items.some(i => i.cat === k);
    const defs = [["all", "전체"], ["scam", "🚨 바가지"], ["local", "🎁 특산품"], ["basic", "🥤 생활물가"]];
    defs.forEach(([k, l]) => {
      if (k !== "all" && !has(k)) return;
      const b = el("button", "cattab" + (state.cat === k ? " on" : ""), l);
      b.onclick = () => { state.cat = k; renderBody(); };
      wrap.appendChild(b);
    });
    return wrap;
  }

  /* ---------- search results ---------- */
  function renderSearchResults(q) {
    const box = el("section", "block");
    const hits = [];
    D.cities.forEach(c => c.items.forEach(i => {
      if ((c.name + " " + c.en.toLowerCase() + " " + i.name + " " + i.sub + " " + i.tag).toLowerCase().includes(q.toLowerCase())) hits.push({ c, i });
    }));
    box.innerHTML = `<div class="b-head"><h2>“${q}” 검색</h2><span class="b-note">${hits.length}건</span></div>`;
    const list = el("div", "list");
    hits.slice(0, 30).forEach(({ c, i }) => {
      const row = card(i, c);
      const cityTag = el("span", "c-city", c.name);
      row.querySelector(".c-name").prepend(cityTag);
      row.onclick = () => { state.cityId = c.id; state.itemId = i.id; state.q = ""; const j = $("#jInput"); if (j) j.value = ""; renderAll(); openDetail(i, c); };
      list.appendChild(row);
    });
    box.appendChild(list);
    return box;
  }

  function renderBody() {
    const main = $("main");
    const keepHead = $("#cityHead"), keepJudge = $("#judge");
    main.querySelectorAll(".block").forEach(n => n.remove());

    if (state.q) {
      const s = renderSearchResults(state.q); s.classList.add("dyn");
      const anchor = main.querySelector(".block") || $(".aff-note");
      main.insertBefore(s, anchor);
      return;
    }

    const frag = document.createDocumentFragment();
    const topBlock = el("section", "block dyn");
    topBlock.innerHTML = `<div class="b-head"><h2>오늘의 트랩 TOP 3</h2><span class="b-note" id="topNote"></span></div><div class="top3" id="top3"></div>`;
    frag.appendChild(topBlock);

    const safeBlock = el("section", "block dyn");
    safeBlock.innerHTML = `<div class="b-head"><h2><svg class="ic"><use href="#i-shield"/></svg> 치안 · 소매치기</h2><span class="lvl" id="riskLvl"></span></div><div class="safety" id="safety"></div>`;
    frag.appendChild(safeBlock);

    const catBlock = el("section", "block dyn");
    catBlock.innerHTML = `<div class="b-head"><h2>이 도시 가격표</h2><span class="b-note" id="listNote"></span></div><div id="catwrap"></div><div class="list" id="itemList"></div>`;
    frag.appendChild(catBlock);

    main.insertBefore(frag, $(".aff-note"));
    $("#catwrap").appendChild(renderCatTabs());
    renderTop3(); renderSafety(); renderList();
  }

  /* ---------- detail sheet ---------- */
  let lastFocus = null;
  function openDetail(it, c) {
    lastFocus = document.activeElement;
    const st = S.stats(it.id);
    const h = homeC();
    const reps = S.byItem(it.id).slice(0, 6);
    const body = $("#sheetBody");
    body.innerHTML = `
      <div class="d-head">
        <span class="d-ico"><svg class="ic"><use href="#i-${it.icon}"/></svg></span>
        <div><h3 id="sheetTitle">${it.name}</h3><p>${c.name} · ${it.sub}</p></div>
        <span class="d-badge">${it.tag}</span>
      </div>
      <div class="d-price">
        <div class="d-main">${money(it.fair[1], c.cur)}</div>
        <div class="d-alt">정상 상한 · ${homeLine(it.fair[1], c.cur)}</div>
        <div class="d-range">${money(it.fair[0], c.cur)} ~ ${money(it.fair[1], c.cur)}</div>
      </div>
      ${bigGauge(it, c)}
      <div class="d-rip"><b>${it.ripNote}</b><span>${money(it.rip, c.cur)} 넘으면 바가지</span></div>
      <p class="d-tip">${it.tip}</p>
      ${compareChip(it, c) ? `<div class="d-cmp">${compareChip(it, c)}</div>` : ""}
      <div class="d-sec">
        <h4>최근 제보 ${st.n ? `<span>${st.n}건 · 평균 ${money(st.avg, c.cur)}</span>` : ""}</h4>
        <div class="reps">${reps.length ? reps.map(r => repRow(r, c)).join("") : `<p class="empty">아직 없다. 첫 제보를 남겨라.</p>`}</div>
      </div>
      <div class="d-src">기준 ${it.src[0].d} · ${it.src.map(s => `<a href="${s.u}" target="_blank" rel="noopener">${s.t}</a>`).join(" · ")}</div>
      <button class="d-report" id="dReport">내가 낸 가격 제보</button>`;
    $("#dReport").onclick = () => { closeSheet("#sheetWrap"); openReport(it.id); };
    openSheet("#sheetWrap");
  }

  function bigGauge(it, c) {
    const max = Math.max(it.rip * 1.6, it.fair[1] * 2.4);
    return `<div class="bg">
      <div class="bg-track">
        <i style="width:${it.fair[1] / max * 100}%"></i>
        <u style="width:${(it.rip - it.fair[1]) / max * 100}%"></u>
        <s style="width:${(max - it.rip) / max * 100}%"></s>
      </div>
      <div class="bg-labels"><span>${money(it.fair[1], c.cur)}</span><span>${money(it.rip, c.cur)}</span></div>
    </div>`;
  }

  function repRow(r, c) {
    const tag = r.tag === "fair" ? ["good", "정상"] : r.tag === "rip" ? ["bad", "바가지"] : ["meh", "비쌈"];
    return `<div class="rep"><span class="r-dot ${tag[0]}"></span><span class="r-date">${r.ts.slice(5, 10).replace("-", ".")}</span><b>${money(r.price, c.cur)}</b><span class="r-tag">${tag[1]}</span></div>`;
  }

  /* ---------- report sheet ---------- */
  let repItem = null;
  function openReport(itemId) {
    const found = item(itemId);
    if (!found) return;
    repItem = found;
    const c = found.city;
    $("#rCity").textContent = c.name + " · " + found.item.name;
    $("#rCur").textContent = c.sym;
    $("#rInput").value = "";
    $("#rHome").textContent = " ";
    $("#rTags").querySelectorAll(".r-tag").forEach(b => b.classList.remove("on"));
    $("#rSubmit").disabled = true;
    harnessTag = null;
    openSheet("#reportWrap");
  }
  let harnessTag = null;
  $("#rTags").addEventListener("click", (e) => {
    const b = e.target.closest(".r-tag"); if (!b) return;
    $("#rTags").querySelectorAll(".r-tag").forEach(x => x.classList.remove("on"));
    b.classList.add("on");
    harnessTag = b.dataset.tag;
    $("#rSubmit").disabled = !($("#rInput").value.trim());
  });
  $("#rInput").addEventListener("input", () => {
    const c = repItem.city;
    const v = parseFloat($("#rInput").value.replace(/[^\d.]/g, ""));
    $("#rHome").textContent = isFinite(v) ? homeLine(v, c.cur) : " ";
    $("#rSubmit").disabled = !(isFinite(v) && v > 0 && harnessTag);
  });
  $("#rSubmit").addEventListener("click", () => {
    const c = repItem.city;
    const v = parseFloat($("#rInput").value.replace(/[^\d.]/g, ""));
    if (!isFinite(v) || !harnessTag) return;
    S.add({ cityId: c.id, itemId: repItem.item.id, price: v, tag: harnessTag });
    closeSheet("#reportWrap");
    toast("제보 반영됨 · " + money(v, c.cur));
    if (state.cityId === c.id) renderBody();
    if ($("#sheetWrap").hidden === false) openDetail(repItem.item, c);
  });

  /* ---------- home country sheet ---------- */
  function openHome() {
    const grid = $("#curGrid");
    grid.innerHTML = "";
    const inp = el("input", "cur-search"); inp.placeholder = "국가 · 통화 검색";
    grid.parentNode.insertBefore(inp, grid);
    const draw = (q) => {
      grid.innerHTML = "";
      D.homeCountries
        .filter(h => !q || (h.name + h.short + h.cur + h.code).toLowerCase().includes(q.toLowerCase()))
        .forEach(h => {
          const b = el("button", "currow" + (h.code === state.home ? " on" : ""));
          b.innerHTML = `<span class="cf">${h.flag}</span><span class="cn">${h.name}<em>${h.short}</em></span><span class="cc">${h.cur}</span>`;
          b.onclick = () => {
            state.home = h.code; S.setPref("home", h.code);
            renderHeader(); renderAll(); closeSheet("#curWrap");
            setTimeout(() => { const cr = $("#cRate"); if (cr) cr.textContent = ""; }, 0);
          };
          grid.appendChild(b);
        });
    };
    inp.oninput = () => draw(inp.value.trim());
    draw("");
    $("#cRate").textContent = `환율 ${state.fxLive ? "실시간" : "기준일 11.30"} · 1 USD = ${fmt(conv(1,"USD",homeC().cur), homeC().cur)} ${homeC().cur}`;
    openSheet("#curWrap");
  }

  /* ---------- sheets plumbing ---------- */
  function openSheet(sel) {
    const w = $(sel); w.hidden = false;
    requestAnimationFrame(() => w.classList.add("show"));
    document.body.classList.add("lock");
  }
  function closeSheet(sel) {
    const w = $(sel); w.classList.remove("show");
    setTimeout(() => { w.hidden = true; if (document.querySelectorAll(".sheet-wrap:not([hidden])").length === 0) document.body.classList.remove("lock"); }, 220);
  }
  document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", (e) => closeSheet("#" + e.target.closest(".sheet-wrap").id)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") document.querySelectorAll(".sheet-wrap:not([hidden])").forEach(w => closeSheet("#" + w.id)); });

  let toastT;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2200);
  }

  /* ---------- theme ---------- */
  const THEMES = ["auto", "dark", "light"];
  const ICONS = { auto: "◐", dark: "☾", light: "☀" };
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    $("#themeIco").textContent = ICONS[t];
  }

  /* ---------- boot ---------- */
  function renderAll() {
    renderHeader(); renderCityNav(); renderCity(); renderHomeBar(); renderJudge(); renderBody();
  }

  function init() {
    const p = S.prefs();
    if (p.home) state.home = p.home;
    applyTheme(p.theme || "auto");
    $("#themeBtn").onclick = () => {
      const cur = document.documentElement.dataset.theme || "auto";
      const next = THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length];
      applyTheme(next); S.setPref("theme", next);
    };
    $("#curBtn").onclick = openHome;
    $("#homeBar").onclick = openHome;
    $("#jInput").addEventListener("input", updateVerdict);
    $("#jInput").addEventListener("focus", (e) => setTimeout(() => e.target.scrollIntoView({ block: "center", behavior: "smooth" }), 120));
    renderAll();
    renderFxLabel();
    loadFx();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
