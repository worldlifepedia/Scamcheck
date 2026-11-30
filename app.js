/* ScamCheck v2.0 — map-first price checker */
(function () {
  "use strict";
  const M = window.FP_META, MAP = window.FP_MAP, S = window.FPStore;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NO_DEC = new Set(["KRW", "JPY", "VND", "IDR", "HUF", "CLP", "PYG"]);
  const CATS = ["taxi", "fruit", "dining", "mart", "gift", "ticket"];
  const CAT_META = {
    taxi: { emoji: "🚕", ic: "taxi" }, fruit: { emoji: "🥭", ic: "fruit" },
    dining: { emoji: "🍜", ic: "food" }, mart: { emoji: "🏪", ic: "water" },
    gift: { emoji: "🎁", ic: "gift" }, ticket: { emoji: "🎟️", ic: "ticket" },
  };
  const FALLBACK_FX = { USD: 1, KRW: 1334.28, EUR: 0.9143, GBP: 0.7634, CAD: 1.4251, AUD: 1.5048, NZD: 1.8301, CHF: 0.8365, SEK: 10.2616, NOK: 9.8007, PLN: 4.0847, CZK: 22.3206, JPY: 159.54, SGD: 1.2907, TWD: 32.965, HKD: 7.8286, THB: 33.921, VND: 25828.8, IDR: 18342, PHP: 63.802, MYR: 4.1222, INR: 93.155, CNY: 6.6639, AED: 3.6725, SAR: 3.75, BRL: 5.5428, MXN: 19.634, TRY: 50.794, HUF: 352.4, EGP: 48.2, MAD: 9.92 };

  const I18N = {
    ko: {
      home: "홈", search: "검색", searchPh: "도시·품목 검색 (예: 방콕 망고)", close: "닫기",
      heroTitle: "부른 값, 정상일까?", heroSub: "지도에서 도시를 고르면 공항 택시부터 바나나 한 송이까지, 2026 정상 시세가 바로 나옵니다.",
      popular: "한국인이 많이 가는 곳", mapHint: "권역을 누르면 확대 · 핀을 누르면 도시 미리보기", allCities: "전체 도시", citiesBy: "도시별 시세", regions: { all: "전체", asia: "아시아", europe: "유럽", mena: "중동", americas: "미주" },
      items: "개 품목", open: "열기", all: "전체", scamOnly: "🚨 바가지·스캠만", nearby: "이 근처 도시", pickCity: "하나를 고르세요", searchIn: "이 도시에서 검색 (예: 망고)",
      fair: "정상", negotiable: "네고 가능", rip: "바가지", fairTop: "정상 상한", caution: "흥정 시작",
      pricePh: "부른 값", verdictIdle: "숫자를 넣으면 바로 판정합니다", payFair: "그대로 내도 됩니다", payNego: "이 정도면 깎아보세요", payRip: "바가지입니다",
      fairRange: "정상 시세", sayIt: "현지어로 이렇게 말하세요", showIt: "상대에게 보여주기", tip: "팁", sources: "출처·기준일",
      reports: "최근 제보", noReports: "아직 제보가 없습니다. 다녀온 값이 있으면 남겨 주세요.", report: "가격 제보", reportShort: "제보",
      reportTitle: "가격 제보", reportPrice: "내가 낸 값", place: "장소 유형", placeName: "세부 장소명 (선택)", unit: "수량·단위", situation: "상황", memo: "한 줄 메모 (선택)",
      memoPh: "예: 카드기 DCC 유도함 / 흥정하니 절반으로 내림", submit: "제보 남기기", saved: "제보를 저장했습니다", needPrice: "금액을 입력하세요",
      newItem: "목록에 없는 품목 제보", newItemName: "품목 이름", newItemCat: "분류", mine: "내 제보",
      places: { airport: "공항", sight: "관광지 앞", street: "야시장·노점", market: "로컬 시장", mart: "마트·편의점", restaurant: "식당·카페" },
      units: ["1개", "1kg", "1인", "편도 1회", "1병", "1시간"], tags: { fair: "🟢 정가", nego: "🟡 흥정 성공", rip: "🔴 바가지", scam: "⚠️ 스캠 주의" },
      tagShort: { fair: "🟢 정가", nego: "🟡 흥정", rip: "🔴 바가지", scam: "⚠️ 스캠" },
      emptyRepTitle: "아직 유저 제보가 없어요", emptyRepSub: "위 시세로 샀다면 첫 현장 기록을 남겨 보세요!", reportNow: "제보하기",
      quickTitle: "이럴 때 바로 켜세요", quickSub: "공항에 내리자마자, 계산대 앞에서, 야시장에서", quickAirport: "공항 택시 바가지", quickAirportSub: "수완나품 → 아속 정상 ฿350–580", quickDcc: "카드 DCC 함정", quickDccSub: "원화 결제 누르면 얼마 손해인지", quickBargain: "야시장 흥정", quickBargainSub: "망고 1kg ฿60–100, 반값 시작",
      dccFairPay: "정상 결제라면", dccExtra: "추가로 내는 돈", dccRateNormal: "정상 환율", dccRipLine: "무조건 현지 통화 버튼을 누르세요",
      dcc: "DCC 계산기", dccSub: "카드 결제창에서 원화로 눌렀을 때 손해를 계산", dccLocal: "결제 금액 (현지 통화)", dccCharged: "카드에 찍힌 금액 (내 통화)",
      dccResult: "결과", dccFee: "초과 수수료", dccGood: "정상 범위", dccOk: "카드 수수료 범위", dccBad: "DCC 수수료 (손해)", dccRip: "바가지 수준", dccTip: "현지 통화로 결제하세요. 단말기의 KRW·USD 버튼을 누르지 않으면 됩니다.",
      dccSteps: "카드사 앱에서 ‘해외 원화결제 차단’을 켜 두면 강제 DCC도 막힙니다.", dccEmpty: "두 금액을 넣으면 초과율이 나옵니다",
      offline: "오프라인 저장", offlineSub: "비행기 모드에서도 이 도시 시세와 문장을 봅니다", offlineBtn: "이 도시 저장", offlineDone: "저장했습니다 · 오프라인에서 열립니다",
      safety: "치안·수법", safetySub: "이 도시에서 실제로 당하는 수법", gear: "여행 준비물", gearSub: "현지에서 많이 챙기는 실전 장비",
      amazonSee: "Amazon에서 보기", coupangSee: "쿠팡에서 보기", aff: "제휴 링크 · 수수료를 받을 수 있습니다. 가격은 판매처에서 확인하세요.",
      official: "공식 예매처", officialSub: "리셀·스킵더라인은 공식이 아닙니다.",
      transfer: "정찰제 공항 픽업", transferSub: "호객·미터기 거부가 걱정되면 미리 고정가로", transferSee: "Klook에서 보기",
      esim: "도착 전 eSIM", esimSub: "공항 와이파이 인증 전에 데이터부터", esimSee: "Airalo에서 보기",
      back: "뒤로", fxLive: "실시간 환율", fxBase: "기준 환율", homeLabel: "내 나라", changeHome: "내 나라·통화", searchCity: "도시·품목 검색",
      noResult: "결과가 없습니다", seeAll: "전체 보기", showLocal: "현지 통화", more: "더 보기", less: "접기", collapse: "접기",
      reportFor: "제보", addNew: "＋ 목록에 없는 품목 제보", recentN: "최근 제보", median: "중앙값", route: "구간", sample: "예시",
      low: "싸다", high: "비싸다", gaugeNote: "정상 범위 안이면 초록", allItems: "전체 품목", dccOpen: "계산하기", viewSheet: "자세히",
    },
    en: {
      home: "Home", search: "Search", searchPh: "Search city or item (e.g. Bangkok mango)", close: "Close",
      heroTitle: "Is that price normal?", heroSub: "Pick a city on the map and see 2026 fair prices — from airport taxis to a bunch of bananas.",
      popular: "Most popular right now", mapHint: "Tap a region to zoom · tap a pin for a preview", allCities: "All cities", citiesBy: "Prices by city", regions: { all: "All", asia: "Asia", europe: "Europe", mena: "Mideast", americas: "Americas" },
      items: "items", open: "Open", all: "All", scamOnly: "🚨 Overcharge only", nearby: "Cities here", pickCity: "pick one", searchIn: "Search in this city (e.g. mango)",
      fair: "Fair", negotiable: "Negotiable", rip: "Overcharged", fairTop: "Fair top", caution: "Bargain line",
      pricePh: "Quoted price", verdictIdle: "Type a price to judge it", payFair: "Pay it — this is normal", payNego: "Counter lower — start at the fair top", payRip: "Overcharged",
      fairRange: "Fair range", sayIt: "Say it in the local language", showIt: "Show this to them", tip: "Tip", sources: "Sources & check date",
      reports: "Recent reports", noReports: "No reports yet. Add what you paid.", report: "Report a price", reportShort: "Report",
      reportTitle: "Report a price", reportPrice: "What you paid", place: "Place type", placeName: "Place name (optional)", unit: "Quantity / unit", situation: "Situation", memo: "One-line note (optional)",
      memoPh: "e.g. pushed DCC on the card machine / halved after bargaining", submit: "Submit report", saved: "Report saved", needPrice: "Enter an amount",
      newItem: "Report an item not listed", newItemName: "Item name", newItemCat: "Category", mine: "My report",
      places: { airport: "Airport", sight: "At a sight", street: "Night market / stall", market: "Local market", mart: "Mart / convenience", restaurant: "Restaurant / cafe" },
      units: ["1 pc", "1 kg", "per person", "one way", "1 bottle", "1 hour"], tags: { fair: "🟢 Fair", nego: "🟡 Bargained down", rip: "🔴 Overcharged", scam: "⚠️ Scam alert" },
      tagShort: { fair: "🟢 Fair", nego: "🟡 Bargained", rip: "🔴 Overcharged", scam: "⚠️ Scam" },
      emptyRepTitle: "No reports from travellers yet", emptyRepSub: "Paid around these prices? Leave the first field note for the next person.", reportNow: "Add a report",
      quickTitle: "Open it when you need it", quickSub: "At the airport curb, at the card machine, in the night market", quickAirport: "Airport taxi scam", quickAirportSub: "Suvarnabhumi → Asok fair ฿350–580", quickDcc: "Card DCC trap", quickDccSub: "What pressing your own currency costs", quickBargain: "Night-market bargain", quickBargainSub: "Mango 1 kg ฿60–100, start lower",
      dccFairPay: "If charged normally", dccExtra: "Extra you pay", dccRateNormal: "Fair rate", dccRipLine: "Always press the local-currency button",
      dcc: "DCC calculator", dccSub: "See what you lose when the card machine charges your home currency", dccLocal: "Local amount", dccCharged: "Amount charged (your currency)",
      dccResult: "Result", dccFee: "Extra fee", dccGood: "Normal", dccOk: "Card fee range", dccBad: "DCC markup (loss)", dccRip: "Overcharged",
      dccTip: "Always pay in the local currency. Do not press the KRW/USD button.", dccSteps: "Turn on ‘block home-currency billing’ in your card app to stop forced DCC.", dccEmpty: "Enter both amounts to see the markup",
      offline: "Save offline", offlineSub: "See this city’s prices and phrases in airplane mode", offlineBtn: "Save this city", offlineDone: "Saved · opens offline",
      safety: "Safety & scams", safetySub: "What actually happens in this city", gear: "Travel gear", gearSub: "What people actually carry here",
      amazonSee: "View on Amazon", coupangSee: "View on Coupang", aff: "Affiliate link · we may earn a commission. Check the price at the seller.",
      official: "Official tickets", officialSub: "Resale and skip-the-line are not official.",
      transfer: "Fixed-price airport pickup", transferSub: "Skip the touts and lock the fare", transferSee: "View on Klook",
      esim: "eSIM before landing", esimSub: "Data before the airport Wi-Fi check", esimSee: "View on Airalo",
      back: "Back", fxLive: "Live FX", fxBase: "Base rate", homeLabel: "My country", changeHome: "Country & currency", searchCity: "Search city or item",
      noResult: "No results", seeAll: "See all", showLocal: "Local currency", more: "More", less: "Less", collapse: "Collapse",
      reportFor: "Report", addNew: "＋ Report an item not listed", recentN: "Recent reports", median: "median", route: "Route", sample: "Example",
      low: "Cheap", high: "Pricey", gaugeNote: "Green is the normal range", allItems: "All items", dccOpen: "Calculate", viewSheet: "Details",
    }
  };
  const t = (k) => I18N[state.lang][k];
  const L = (arr) => (arr && arr[state.lang === "ko" ? 0 : 1]) || (arr && arr[0]) || "";

  const state = {
    lang: "ko", home: "KR", city: null, cat: "all", q: "", scamOnly: false,
    rates: Object.assign({}, FALLBACK_FX), fxLive: false, list: null, packs: {}, search: null,
    collapsed: {}, region: "all", history: [],
  };
  const homeC = () => M.homeCountries.find(h => h.code === state.home) || M.homeCountries[0];
  const rate = (cur) => state.rates[cur] || FALLBACK_FX[cur] || 1;
  const conv = (amt, from, to) => (amt / rate(from)) * rate(to);

  /* ---------- format ---------- */
  function fmtNum(n, cur) {
    const v = Number(n) || 0;
    const dec = NO_DEC.has(cur) ? 0 : (v > 0 && v < 20 && Math.abs(v % 1) > 0.001 ? 2 : 0);
    return v.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function money(n, sym, cur) { return sym + fmtNum(n, cur); }
  function range(it, c) {
    const [a, b] = it.f;
    return a === b ? money(a, c.sym, c.cur) : money(a, c.sym, c.cur) + "–" + fmtNum(b, c.cur);
  }
  function homeAmt(amt, cur) {
    const h = homeC();
    if (h.cur === cur) return "";
    const v = conv(amt, cur, h.cur);
    const dec = NO_DEC.has(h.cur) ? 0 : (v < 10 ? 2 : v < 100 ? 1 : 0);
    return "≈ " + h.sym + v.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { maximumFractionDigits: dec });
  }
  function fmtDate(ts) {
    const d = new Date(ts), now = new Date();
    const days = Math.floor((now - d) / 86400000);
    if (days <= 0) return state.lang === "ko" ? "오늘" : "today";
    if (days === 1) return state.lang === "ko" ? "어제" : "yesterday";
    if (days < 30) return state.lang === "ko" ? days + "일 전" : days + "d ago";
    return d.toISOString().slice(0, 7).replace("-", ".");
  }

  /* ---------- fx ---------- */
  async function loadFx() {
    const c = S.fx();
    if (c && Date.now() - c.ts < 6 * 3600e3) { Object.assign(state.rates, c.rates); state.fxLive = true; }
    try {
      const r = await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" });
      const j = await r.json();
      if (j && j.rates && j.rates.KRW) { Object.assign(state.rates, j.rates); state.fxLive = true; S.setFx({ ts: Date.now(), rates: j.rates }); renderHomeBar(); }
    } catch (e) { }
  }

  /* ---------- boot ---------- */
  async function boot() {
    S.setPref("seen", 1);
    const sl = S.lang();
    state.lang = sl || ((navigator.language || "").toLowerCase().startsWith("ko") ? "ko" : "en");
    state.home = S.home() || (state.lang === "ko" ? "KR" : "US");
    document.documentElement.lang = state.lang;
    syncLangButtons();
    $("#homeFlag").textContent = homeC().flag; $("#homeCur").textContent = homeC().cur;
    loadFx();
    try {
      const r = await fetch("data/citylist.json", { cache: "no-cache" });
      state.list = await r.json(); S.setCitylist(state.list);
    } catch (e) { state.list = S.citylist() || []; }
    renderHome();
    route();
    window.addEventListener("hashchange", route);
    window.addEventListener("online", () => { toast(state.lang === "ko" ? "온라인" : "Online"); });
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => { });
  }

  function syncLangButtons() {
    $$("#langSw button").forEach(b => b.classList.toggle("on", b.dataset.lang === state.lang));
  }

  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const parts = h.split("/").filter(Boolean);
    let langChanged = false;
    if (parts[0] === "ko" || parts[0] === "en") {
      if (state.lang !== parts[0]) { state.lang = parts[0]; S.setPref("lang", parts[0]); document.documentElement.lang = parts[0]; syncLangButtons(); langChanged = true; }
      parts.shift();
    }
    if (parts.length) enterCity(parts[0], true);
    else {
      if (state.city) { state.city = null; showView("home"); }
      if (langChanged) { $("#homeFlag").textContent = homeC().flag; $("#homeCur").textContent = homeC().cur; renderHome(); }
    }
  }

  function go(hash) { location.hash = hash; }

  function showView(v) {
    $("#view-home").hidden = v !== "home";
    $("#view-city").hidden = v !== "city";
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* ---------- home ---------- */
  function renderHome() {
    const lg = state.lang;
    $("#heroTitle").textContent = t("heroTitle");
    $("#mapHint").textContent = t("mapHint"); $("#heroSub").textContent = t("heroSub");
    $("#homeSearchTxt").textContent = t("searchPh");
    $("#quickTitle").textContent = t("popular"); $("#allCitiesBtn").innerHTML = t("allCities") + " " + (state.list ? state.list.length : 28) + '<svg><use href="#i-chev"/></svg>';
    $("#citiesTitle").textContent = t("citiesBy");
    renderRegions(); renderMap(); renderPop(); renderTools(); renderQuickStart(); renderCityGroups(); renderGear($("#homeGear"), null);
    renderHomeBar();
  }

  function renderRegions() {
    const box = $("#mapRegions"); box.innerHTML = "";
    ["all", "asia", "europe", "mena", "americas"].forEach(r => {
      const b = document.createElement("button");
      b.className = "mchip" + (state.region === r ? " on" : "");
      b.textContent = t("regions")[r] || r;
      b.onclick = () => { state.region = r; renderRegions(); renderMap(false, true); };
      box.appendChild(b);
    });
  }

  const proj = (lng, lat) => {
    const W = MAP.w, TOP = MAP.top, BOT = MAP.bot;
    const m = (la) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, la)) * Math.PI) / 180 / 2));
    return { x: ((lng + 180) / 360) * W, y: ((m(TOP) - m(lat)) / (m(TOP) - m(BOT))) * MAP.h };
  };

  let mk = 1, mx = 0, my = 0, mapAnim = 0, mapPts = [];
  // Hand-picked, non-overlapping city labels for the world view (8–10 cities)
  const MAJOR = {
    "new-york": { dx: 0, dy: -13 }, "cancun": { dx: 0, dy: 15 },
    "london": { dx: 0, dy: -15 }, "barcelona": { dx: 0, dy: 17 },
    "dubai": { dx: 10, dy: 4 }, "delhi": { dx: 0, dy: -13 },
    "bangkok": { dx: 0, dy: -13 }, "bali": { dx: 0, dy: 16 }, "tokyo": { dx: -2, dy: -13 },
  };
  // screen text measurement, cached (keeps label layout cheap during pan/zoom)
  const measureText = (() => {
    const cv = document.createElement("canvas"), ctx = cv.getContext("2d"), cache = new Map();
    return (txt, fs) => {
      const key = fs.toFixed(1) + "|" + txt;
      let v = cache.get(key);
      if (v == null) {
        ctx.font = `800 ${fs}px "Noto Sans KR","Noto Sans Thai",system-ui,sans-serif`;
        v = ctx.measureText(txt).width; cache.set(key, v);
      }
      return v;
    };
  })();
  const reduceMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function renderMap(keepView, animate) {
    if (!state.list) return;
    const land = $("#landPath"); if (!land.getAttribute("d")) land.setAttribute("d", MAP.land || "");
    const pins = $("#pins"); pins.innerHTML = "";
    const list = state.list.filter(c => state.region === "all" || c.region === state.region);
    list.forEach(c => {
      const p = proj(c.lng, c.lat);
      const major = MAJOR[c.slug];
      const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
      g.setAttribute("class", "pin"); g.dataset.slug = c.slug;
      g.innerHTML = `<circle class="pin-hit" cx="${p.x}" cy="${p.y}" r="6"/>` +
        `<circle class="pin-halo" cx="${p.x}" cy="${p.y}" r="10" fill="${c.accent}"/>` +
        `<circle class="pin-dot" cx="${p.x}" cy="${p.y}" r="4.4" fill="${c.accent}"/>` +
        `<text class="pin-label${major ? " major" : ""}" data-dx="${major ? major.dx : 0}" data-dy="${major ? major.dy : -13}" text-anchor="middle">${esc(c.name[state.lang === "ko" ? 0 : 1])}</text>`;
      g.addEventListener("click", () => { if (dragMoved) return; onPinTap(c); });
      pins.appendChild(g);
    });
    hideMapPop();
    if (!keepView) fitRegion(list, !!animate); else applyMap();
  }

  function regionTarget(list) {
    const rect = $("#mapWrap").getBoundingClientRect();
    const w = rect.width || 375, h = rect.height || 240;
    const sc = Math.max(w / MAP.w, h / MAP.h);
    const pts = list.map(c => proj(c.lng, c.lat));
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
    const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
    // "All" keeps the whole world in frame — only re-centre it.
    if (state.region === "all" || list.length < 2) return { k: 1, x: MAP.w / 2 - cx, y: MAP.h / 2 - cy };
    const bw = Math.max(maxX - minX, 24), bh = Math.max(maxY - minY, 24);
    const padX = Math.min(64, w * 0.09), padY = Math.min(46, h * 0.12);
    let k = Math.min((w - padX * 2) / (bw * sc), (h - padY * 2) / (bh * sc));
    k = Math.max(1, Math.min(k, 9));
    return { k, x: MAP.w / 2 - cx * k, y: MAP.h / 2 - cy * k };
  }

  function fitRegion(list, animate) {
    if (!list.length) return;
    const from = { k: mk, x: mx, y: my };
    const t = regionTarget(list);
    mk = t.k; mx = t.x; my = t.y; clampMap();
    const to = { k: mk, x: mx, y: my };
    if (animate) animateMapTo(from, to); else applyMap();
  }

  function animateMapTo(from, to) {
    cancelAnimationFrame(mapAnim); mapAnim = 0;
    const still = Math.abs(from.k - to.k) < 0.005 && Math.abs(from.x - to.x) < 1 && Math.abs(from.y - to.y) < 1;
    if (reduceMotion() || still) { applyMap(); return; }
    const dur = 520, t0 = performance.now(), ease = (p) => 1 - Math.pow(1 - p, 3);
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur), e = ease(p);
      mk = from.k + (to.k - from.k) * e;
      mx = from.x + (to.x - from.x) * e;
      my = from.y + (to.y - from.y) * e;
      applyMap();
      mapAnim = p < 1 ? requestAnimationFrame(step) : 0;
    };
    mapAnim = requestAnimationFrame(step);
  }

  function clampMap() {
    mk = Math.max(1, Math.min(mk, 9));
    mx = Math.min(MAP.w * 0.55, Math.max(-MAP.w * (mk - 0.55), mx));
    my = Math.min(MAP.h * 0.55, Math.max(-MAP.h * (mk - 0.55), my));
  }

  function mapGeom() {
    const rect = $("#mapWrap").getBoundingClientRect();
    const sc = Math.max(rect.width / MAP.w, rect.height / MAP.h) || 0.4;
    return { rect, sc, offX: (rect.width - MAP.w * sc) / 2, offY: (rect.height - MAP.h * sc) / 2 };
  }
  const toScreen = (geo, x, y) => ({ x: geo.offX + (x * mk + mx) * geo.sc, y: geo.offY + (y * mk + my) * geo.sc });
  const toUser = (geo, sx, sy) => ({ x: ((sx - geo.offX) / geo.sc - mx) / mk, y: ((sy - geo.offY) / geo.sc - my) / mk });

  function applyMap() {
    $("#mapG").setAttribute("transform", `translate(${mx} ${my}) scale(${mk})`);
    const geo = mapGeom(), rect = geo.rect;
    const s = geo.sc * mk;
    const fs = rect.width >= 900 ? 10.5 : (rect.width < 430 ? 9 : 9.6);   // label size on screen, px
    const showLabels = mk >= 1.4;
    const showMajor = true;   // city names always beat unlabelled dots; the layout hides only true collisions
    const dotR = 4.4 / s, haloR = 10 / s, hitR = 15 / s;

    mapPts = $$("#pins .pin").map(gEl => {
      const dot = gEl.querySelector(".pin-dot");
      const x = +dot.getAttribute("cx"), y = +dot.getAttribute("cy");
      const lab = gEl.querySelector(".pin-label");
      dot.setAttribute("r", dotR); dot.setAttribute("stroke-width", 2 / s);
      gEl.querySelector(".pin-halo").setAttribute("r", haloR);
      gEl.querySelector(".pin-hit").setAttribute("r", hitR);
      const sp = toScreen(geo, x, y);
      return { g: gEl, slug: gEl.dataset.slug, x, y, sx: sp.x, sy: sp.y, label: lab, major: lab.classList.contains("major"), group: null };
    });

    // group pins that sit on top of each other at this zoom — a tap opens a chooser
    const groups = [];
    mapPts.forEach(p => {
      let best = null, bd = 26;
      groups.forEach(gr => { const d = Math.hypot(gr.cx - p.sx, gr.cy - p.sy); if (d < bd) { bd = d; best = gr; } });
      if (!best) { best = { members: [], cx: p.sx, cy: p.sy }; groups.push(best); }
      best.members.push(p);
      best.cx = best.members.reduce((a, m) => a + m.sx, 0) / best.members.length;
      best.cy = best.members.reduce((a, m) => a + m.sy, 0) / best.members.length;
    });
    mapPts.forEach(p => { p.group = groups.find(gr => gr.members.indexOf(p) >= 0); });
    mapPts.forEach(p => p.g.classList.toggle("in-group", p.group.members.length > 1));

    // labels: place each one on the first free spot around its pin (declutter)
    const placed = [];
    const queryW = Math.min(240, rect.width * 0.42);
    const order = mapPts.slice().sort((a, b) => (b.major - a.major) || (a.sx - b.sx));
    order.forEach(p => {
      const lab = p.label;
      const show = p.major ? (showMajor || showLabels) : showLabels;
      let box = null;
      if (show) {
        const txt = lab.textContent;
        let w = measureText(txt, fs) + 3;
        w = Math.min(w, queryW);
        const h = fs + 3;
        const base = [+lab.dataset.dx || 0, +lab.dataset.dy || -13];
        const cands = [base, [0, -13], [0, 15], [0, -24], [0, 26], [0, -35], [0, 37],
          [18, -5], [-18, -5], [18, 10], [-18, 10], [24, -16], [-24, -16]];
        for (const [dx, dy] of cands) {
          const cxp = p.sx + dx, cyp = p.sy + dy;
          const b = { x: cxp - w / 2, y: cyp - h / 2, w, h };
          if (b.x < 2 || b.y < 2 || b.x + b.w > rect.width - 2 || b.y + b.h > rect.height - 2) continue;
          if (placed.some(o => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h)) continue;
          if (mapPts.some(o => o !== p && Math.abs(o.sx - cxp) < w / 2 + 5 && Math.abs(o.sy - cyp) < h / 2 + 5)) continue;
          box = b; break;
        }
      }
      if (box) {
        const u = toUser(geo, box.x + box.w / 2, box.y + box.h / 2 + fs * 0.34);
        lab.setAttribute("x", u.x); lab.setAttribute("y", u.y);
        lab.setAttribute("font-size", (fs / s) + "px");
        lab.setAttribute("stroke-width", (2.6 / s) + "px");
        lab.classList.add("show");
        placed.push(box);
      } else lab.classList.remove("show");
    });
  }

  function placePop(pop, sx, sy) {
    const wrap = $("#mapWrap").getBoundingClientRect();
    const pw = Math.min(300, wrap.width - 24);
    pop.style.width = pw + "px";
    const ph = pop.offsetHeight || 190;
    pop.style.left = Math.max(8, Math.min(wrap.width - pw - 8, sx - pw / 2)) + "px";
    pop.style.top = Math.max(8, Math.min(wrap.height - ph - 8, sy - 12)) + "px";
  }
  function hideMapPop() { const pop = $("#mapPop"); if (pop) { pop.hidden = true; pop.innerHTML = ""; } }

  function onPinTap(c) {
    const p = mapPts.find(x => x.slug === c.slug);
    if (!p) return;
    if (p.group && p.group.members.length > 1) openClusterPop(p.group); else openPop(c, p);
  }

  function openClusterPop(group) {
    const rows = clusterRows(group);
    if (window.innerWidth < 620) { openClusterSheet(rows); return; }
    const pop = $("#mapPop");
    pop.innerHTML = `<button class="pop-x" aria-label="${t("close")}">✕</button>
      <div class="pop-head"><b>${t("nearby")}</b><span class="pop-en">${t("pickCity")}</span></div>
      <div class="pop-list">${rows.map(clusterRow).join("")}</div>`;
    pop.hidden = false;
    pop.querySelector(".pop-x").onclick = hideMapPop;
    pop.querySelectorAll(".pop-city").forEach(b => b.onclick = () => { hideMapPop(); enterCity(b.dataset.slug); });
    placePop(pop, group.cx, group.cy);
  }

  function clusterRows(group) {
    return group.members.map(m => state.list.find(c => c.slug === m.slug)).filter(Boolean)
      .sort((a, b) => (b.count || 0) - (a.count || 0));
  }
  const clusterRow = (c) => `<button class="pop-city" data-slug="${c.slug}">
        <span class="pop-dot" style="background:${c.accent}"></span>
        <span class="pc-n">${esc(c.name[state.lang === "ko" ? 0 : 1])}</span>
        <span class="pc-en">${esc(c.country[state.lang === "ko" ? 0 : 1])} · ${c.count} ${t("items")}</span>
        <svg><use href="#i-chev"/></svg></button>`;

  // On a phone the map is only ~225px tall, so overlapping pins open a bottom sheet instead.
  function openClusterSheet(rows) {
    const body = $("#sheetBody");
    body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#38bdf8"><svg><use href="#i-pin"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${t("nearby")}</h2><p>${t("pickCity")}</p></div><button class="iconbtn" data-close aria-label="${t("close")}"><svg><use href="#i-close"/></svg></button></div>
      <div class="pop-list sheet-cities">${rows.map(clusterRow).join("")}</div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    body.querySelectorAll(".pop-city").forEach(b => b.onclick = () => { closeSheet(); enterCity(b.dataset.slug); });
  }

  function openPop(c, p) {
    const pop = $("#mapPop");
    const top = (c.top || []).slice(0, 3);
    pop.innerHTML = `<button class="pop-x" aria-label="${t("close")}">✕</button>
      <div class="pop-head"><span class="pop-dot" style="background:${c.accent}"></span><b>${esc(c.name[state.lang === "ko" ? 0 : 1])}</b><span class="pop-en">${esc(c.country[state.lang === "ko" ? 0 : 1])} · ${c.count} ${t("items")}</span></div>
      <div class="pop-rows">${top.map(i => `<div class="pop-row"><span>${esc(i.n[state.lang === "ko" ? 0 : 1])}</span><b>${money(i.f[0], c.sym, c.cur)}${i.f[1] !== i.f[0] ? "–" + fmtNum(i.f[1], c.cur) : ""}</b></div>`).join("")}</div>
      <button class="btn-primary pop-go">${esc(c.name[state.lang === "ko" ? 0 : 1])} ${esc(t("open"))} →</button>`;
    pop.hidden = false;
    pop.querySelector(".pop-x").onclick = hideMapPop;
    pop.querySelector(".pop-go").onclick = () => enterCity(c.slug);
    placePop(pop, p.sx, p.sy);
  }

  function renderPop() {
    const box = $("#popChips"); box.innerHTML = "";
    const ids = ["bangkok", "danang", "nhatrang", "fukuoka", "tokyo", "osaka", "taipei", "hanoi", "hochiminh", "singapore"];
    ids.forEach(id => {
      const c = state.list && state.list.find(x => x.slug === id); if (!c) return;
      const b = document.createElement("button");
      b.className = "citychip"; b.style.setProperty("--ac", c.accent);
      b.innerHTML = `<span class="cc-name">${esc(c.name[state.lang === "ko" ? 0 : 1])}</span><span class="cc-n">${c.count}</span>`;
      b.onclick = () => enterCity(c.slug);
      box.appendChild(b);
    });
  }

  function renderTools() {
    const box = $("#toolCards"); box.innerHTML = "";
    const a = document.createElement("button");
    a.className = "tool-card"; a.innerHTML = `<span class="tool-ico">💳</span><b>${t("dcc")}</b><span>${t("dccSub")}</span>`;
    a.onclick = () => openDcc();
    const b = document.createElement("button");
    b.className = "tool-card"; b.innerHTML = `<span class="tool-ico">📶</span><b>${t("offline")}</b><span>${t("offlineSub")}</span>`;
    b.onclick = () => { const c = state.list && state.list[0]; if (c) enterCity(c.slug); };
    box.append(a, b);
  }

  function renderQuickStart() {
    const box = $("#quickStart"); if (!box) return;
    const go = state.lang === "ko" ? "바로 열기" : "Open";
    box.innerHTML = `<div class="qs-head"><h2>${esc(t("quickTitle"))}</h2><p>${esc(t("quickSub"))}</p></div>
      <div class="qs-grid">
        <button class="qs-card" data-qs="airport"><span class="qs-ico">🛬</span><b>${esc(t("quickAirport"))}</b><em>${esc(t("quickAirportSub"))}</em><span class="qs-go">${go} →</span></button>
        <button class="qs-card" data-qs="dcc"><span class="qs-ico">💳</span><b>${esc(t("quickDcc"))}</b><em>${esc(t("quickDccSub"))}</em><span class="qs-go">${go} →</span></button>
        <button class="qs-card" data-qs="bargain"><span class="qs-ico">🍢</span><b>${esc(t("quickBargain"))}</b><em>${esc(t("quickBargainSub"))}</em><span class="qs-go">${go} →</span></button>
      </div>`;
    box.querySelector('[data-qs="airport"]').onclick = () => openCityItem("bangkok", "bkk-airport-asok");
    box.querySelector('[data-qs="dcc"]').onclick = () => openDcc();
    box.querySelector('[data-qs="bargain"]').onclick = () => openCityItem("bangkok", "bkk-mango");
  }

  async function openCityItem(slug, id) {
    try {
      const pack = await loadCity(slug);
      const it = pack.items.find(i => i.id === id);
      if (it) openItem(pack, it);
    } catch (e) {
      toast(state.lang === "ko" ? "도시 정보를 불러오지 못했습니다" : "Could not load the city");
    }
  }

  function openAllCities() {
    if (!state.list) return;
    const order = ["asia", "europe", "mena", "americas"];
    const groups = {};
    state.list.forEach(c => (groups[c.region] = groups[c.region] || []).push(c));
    const body = order.filter(r => groups[r]).map(r => {
      const rows = groups[r].map(c => {
        const top = (c.top && c.top[0]) || null;
        return `<button class="ac-row" data-slug="${c.slug}"><span class="ac-dot" style="background:${c.accent}"></span><span><span class="ac-n">${esc(c.name[state.lang === "ko" ? 0 : 1])}</span> <span class="ac-c">${esc(c.country[state.lang === "ko" ? 0 : 1])} ${c.count}${state.lang === "ko" ? "개" : ""}</span></span><span class="ac-p">${top ? esc(money(top.f[0], c.sym, c.cur)) + (top.f[1] !== top.f[0] ? "–" + fmtNum(top.f[1], c.cur) : "") : ""}</span><svg><use href="#i-chev"/></svg></button>`;
      }).join("");
      return `<div class="ac-reg">${esc(t("regions")[r])}</div><div class="ac-list">${rows}</div>`;
    }).join("");
    $("#sheetBody").innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#0ea5a5"><svg><use href="#i-globe"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${esc(t("allCities"))} ${state.list.length}</h2><p>${esc(t("citiesBy"))}</p></div><button class="iconbtn" data-close><svg><use href="#i-close"/></svg></button></div>${body}`;
    openSheet();
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    $("#sheetBody").querySelectorAll("[data-slug]").forEach(b => b.onclick = () => { closeSheet(); enterCity(b.dataset.slug); });
  }

  function renderCityGroups() {
    const box = $("#cityGroups"); box.innerHTML = "";
    if (!state.list) return;
    const groups = { asia: [], europe: [], mena: [], americas: [] };
    state.list.forEach(c => (groups[c.region] || groups.asia).push(c));
    Object.keys(groups).forEach(r => {
      if (!groups[r].length) return;
      const h = document.createElement("div"); h.className = "grp-head"; h.textContent = t("regions")[r];
      const list = document.createElement("div"); list.className = "city-rows";
      groups[r].forEach(c => {
        const row = document.createElement("button"); row.className = "city-row";
        const top = (c.top && c.top[0]) || null;
        row.innerHTML = `<span class="cr-dot" style="background:${c.accent}"></span><span class="cr-name"><b>${esc(c.name[state.lang === "ko" ? 0 : 1])}</b><em>${esc(c.country[state.lang === "ko" ? 0 : 1])}</em></span><span class="cr-price">${top ? esc(money(top.f[0], c.sym, c.cur)) + (top.f[1] !== top.f[0] ? "–" + fmtNum(top.f[1], c.cur) : "") : ""}<em>${c.count} ${t("items")}</em></span><svg class="cr-chev"><use href="#i-chev"/></svg>`;
        row.onclick = () => enterCity(c.slug);
        list.appendChild(row);
      });
      box.append(h, list);
    });
  }

  /* ---------- gear / affiliate ---------- */
  const AFF = {
    klookJp: "https://klook.tpx.lt/1FhZbdV5", klookSeoul: "https://klook.tpx.lt/1avlmvgp", klookArex: "https://klook.tpx.lt/nbcbqUtZ",
    airalo: "https://airalo.tpx.lt/I7dA5Avp",
    amazon: (asin) => "https://www.amazon.com/dp/" + asin + "?tag=worldlifepedi-20",
  };
  // 쿠팡 파트너스(AF4884356) 상품 단축 링크 · 2026-11-30 실측 가격·평점
  const KR_GEAR = [
    { n: "트래블라이트 해킹방지 복대여권지갑", d: "가방 대신 허리에 — 옷 안에 여권·현금", p: "7,550원", r: "★4.5 (1,136)", img: "img/kr-belt.jpg", u: "https://link.coupang.com/a/i6ibsO2wCq" },
    { n: "지가드 도난방지 강화 폰 스트랩", d: "손목에 걸어 문 닫힐 때 낚아채기 방지", p: "13,800원", r: "★4.8 (2,153)", img: "img/kr-wrist.jpg", u: "https://link.coupang.com/a/i6idn0RyV2" },
    { n: "니즈솔브 잠금 방수 크로스백", d: "잠금 지퍼·앞으로 메는 슬링백", p: "13,890원", r: "★4.5 (2,343)", img: "img/kr-sling.png", u: "https://link.coupang.com/a/i6iia0BsAe" },
  ];
  function gearFor(city) {
    if (!city) return [];
    const ids = (city.safety && city.safety.products) || [];
    return M.products.filter(p => !ids.length || ids.includes(p.id));
  }
  function renderGear(box, city) {
    if (!box) return;
    const kr = state.home === "KR" && state.lang === "ko";
    const products = city ? gearFor(city) : M.products.slice(0, 3);
    const title = city ? t("gear") : (state.lang === "ko" ? "여행 전에 챙기면 좋은 것" : "Worth packing before you go");
    const sub = city ? t("gearSub") : (state.lang === "ko" ? "현지 수법에 맞춘 실전 장비" : "Practical gear for the scams you will meet");
    let cards = "";
    if (kr) {
      cards = KR_GEAR.map(g => `<a class="gear-card" href="${g.u}" target="_blank" rel="sponsored noopener">
        <img class="gear-img" src="${g.img}" alt="${esc(g.n)}" loading="lazy" width="66" height="66">
        <span class="gear-body"><span class="gear-brand">Coupang</span><b>${esc(g.n)}</b><em>${esc(g.d)}</em><span class="gear-meta"><span class="gear-price">${esc(g.p)}</span><span class="gear-rate">${esc(g.r)}</span></span></span>
        <span class="gear-cta coupang">${t("coupangSee")} →</span></a>`).join("");
    } else {
      cards = products.map(p => `<a class="gear-card" href="${AFF.amazon(p.asin)}" target="_blank" rel="sponsored noopener">
        <img class="gear-img" src="img/${p.id}.jpg" alt="${esc(p.name[1])}" loading="lazy" width="66" height="66">
        <span class="gear-body"><span class="gear-brand">Amazon</span><b>${esc(p.name[1])}</b><em>${esc(p.why[1])}</em><span class="gear-price">$${p.price} · ★${p.rating} (${p.reviews.toLocaleString("en-US")})</span></span>
        <span class="gear-cta">${t("amazonSee")} →</span></a>`).join("");
    }
    if (!cards) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<div class="gear-head"><h2>${esc(title)}</h2><p>${esc(sub)}</p></div><div class="gear-list">${cards}</div><p class="aff-note">${t("aff")}</p>`;
  }

  /* ---------- city ---------- */
  async function enterCity(slug, fromRoute) {
    const meta = state.list && state.list.find(c => c.slug === slug);
    if (!meta) return;
    state.city = slug; state.cat = "all"; state.q = ""; state.collapsed = {};
    if (!fromRoute) go("#/" + state.lang + "/" + slug);
    showView("city");
    $("#cityTopName").textContent = meta.name[state.lang === "ko" ? 0 : 1];
    $("#cityName").textContent = meta.name[state.lang === "ko" ? 0 : 1];
    $("#cityEn").textContent = meta.name[state.lang === "ko" ? 1 : 0];
    $("#cityCur").textContent = meta.cur;
    $("#cityWarn").innerHTML = `<svg><use href="#i-alert"/></svg><span>${esc(meta.warn[state.lang === "ko" ? 0 : 1])}</span>`;
    $("#cityHero").style.setProperty("--ac", meta.accent);
    $("#cityBody").innerHTML = `<div class="loading">${state.lang === "ko" ? "불러오는 중…" : "Loading…"}</div>`;
    const pack = await loadCity(slug);
    if (state.city !== slug) return;
    renderCity(pack);
  }

  async function loadCity(slug) {
    if (state.packs[slug]) return state.packs[slug];
    try {
      const r = await fetch("packs/" + slug + ".json", { cache: "no-cache" });
      if (!r.ok) throw new Error("http");
      const d = await r.json(); state.packs[slug] = d; S.setPack(slug, d); return d;
    } catch (e) {
      const c = S.pack(slug);
      if (c) { state.packs[slug] = c; return c; }
      throw e;
    }
  }

  function myItems() { return state.city ? S.myItems(state.city) : []; }

  function renderCity(city) {
    const lg = state.lang;
    $("#cityTopCount").textContent = city.items.length + myItems().length + (state.lang === "ko" ? "개 품목" : " items");
    $("#cityName").textContent = city.name[lg === "ko" ? 0 : 1];
    $("#cityTopName").textContent = city.name[lg === "ko" ? 0 : 1];
    $("#cityEn").textContent = lg === "ko" ? city.name[1] : (city.country ? city.country[1] : "");
    $("#cityWarn").innerHTML = `<svg><use href="#i-alert"/></svg><span>${esc(city.warn[lg === "ko" ? 0 : 1])}</span>`;
    renderChips(city);
    renderBody(city);
    renderHomeBar();
    $("#cityQ").value = state.q;
    $("#cityQ").placeholder = t("searchIn");
  }

  function renderChips(city) {
    const box = $("#catChips"); box.innerHTML = "";
    const add = (id, label, on) => {
      const b = document.createElement("button");
      b.className = "chip" + (on ? " on" : ""); b.dataset.cat = id; b.textContent = label;
      b.onclick = () => {
        if (id === "scam") { state.scamOnly = !state.scamOnly; }
        else { state.cat = id; state.scamOnly = false; }
        renderChips(city); renderBody(city);
      };
      box.appendChild(b);
    };
    add("all", t("all"), state.cat === "all" && !state.scamOnly);
    CATS.forEach(c => {
      const n = city.items.filter(i => i.c === c).length;
      add(c, `${CAT_META[c].emoji} ${catLabel(c)} ${n}`, state.cat === c && !state.scamOnly);
    });
    add("scam", t("scamOnly"), state.scamOnly);
  }
  function catLabel(c) {
    const ko = { taxi: "택시·교통", fruit: "과일·길거리", dining: "식당·카페", mart: "마트·생필품", gift: "특산품·기념품", ticket: "마사지·티켓" };
    const en = { taxi: "Transport", fruit: "Fruit & street", dining: "Dining & drinks", mart: "Mart & basics", gift: "Souvenirs", ticket: "Tickets & services" };
    return (state.lang === "ko" ? ko : en)[c];
  }

  function renderHomeBar() {
    const h = homeC(), c = state.city ? state.cityMeta : null;
    const el = $("#homeBar"); if (!el) return;
    const b = h.base || {};
    const parts = [];
    if (b.coffee) parts.push(`${state.lang === "ko" ? "커피" : "coffee"} ${h.sym}${fmtNum(b.coffee, h.cur)}`);
    if (b.meal) parts.push(`${state.lang === "ko" ? "한 끼" : "meal"} ${h.sym}${fmtNum(b.meal, h.cur)}`);
    if (b.transfer) parts.push(`${state.lang === "ko" ? "공항→시내" : "airport"} ${h.sym}${fmtNum(b.transfer, h.cur)}`);
    el.innerHTML = `<span class="hb-flag">${h.flag}</span><span class="hb-t">${esc(h.short[state.lang === "ko" ? 0 : 1])} ${state.lang === "ko" ? "기준" : "baseline"}</span><span class="hb-v">${parts.join(" · ")}</span><span class="hb-fx">${state.fxLive ? t("fxLive") : t("fxBase")}</span>`;
    el.onclick = openHomeSheet;
  }

  function visibleItems(city) {
    let arr = city.items.slice();
    if (state.q.trim()) {
      const q = state.q.trim().toLowerCase();
      arr = arr.filter(i => (i.n[0] + " " + i.n[1] + " " + i.s[0] + " " + i.s[1] + " " + i.tg[0] + " " + i.tg[1]).toLowerCase().includes(q));
    }
    if (state.scamOnly) arr = arr.filter(i => i.scam);
    arr = arr.concat(myItems().map(m => m.item));
    return arr;
  }

  function renderBody(city) {
    const body = $("#cityBody"); body.innerHTML = "";
    const items = visibleItems(city);
    if (state.q.trim() || state.cat !== "all" || state.scamOnly) {
      const list = document.createElement("div"); list.className = "list";
      items.forEach(it => list.appendChild(rowEl(it, city)));
      body.appendChild(list);
      if (!items.length) body.innerHTML = `<div class="empty">${t("noResult")}</div>`;
      return;
    }
    // All: utility cards + grouped sections
    const utils = document.createElement("div"); utils.className = "utils";
    const dcc = document.createElement("button"); dcc.className = "util";
    dcc.innerHTML = `<span class="util-ico">💳</span><span><b>${t("dcc")}</b><em>${t("dccSub")}</em></span><svg><use href="#i-chev"/></svg>`;
    dcc.onclick = () => openDcc(city);
    const safety = document.createElement("button"); safety.className = "util";
    safety.innerHTML = `<span class="util-ico">🛡️</span><span><b>${t("safety")}</b><em>${city.safety.note[state.lang === "ko" ? 0 : 1]}</em></span><svg><use href="#i-chev"/></svg>`;
    safety.onclick = () => openSafety(city);
    utils.append(dcc, safety);
    body.appendChild(utils);

    CATS.forEach(cat => {
      const arr = city.items.filter(i => i.c === cat);
      const mine = myItems().map(m => m.item).filter(i => i.c === cat);
      if (!arr.length && !mine.length) return;
      const all = arr.concat(mine);
      const sec = document.createElement("section"); sec.className = "sec";
      const collapsed = !!state.collapsed[cat];
      const head = document.createElement("button"); head.className = "sec-head";
      head.innerHTML = `<span class="sec-emoji">${CAT_META[cat].emoji}</span><span class="sec-title">${esc(catLabel(cat))}</span><span class="sec-n">${all.length}</span><svg class="sec-chev${collapsed ? " col" : ""}"><use href="#i-chev"/></svg>`;
      head.onclick = () => { state.collapsed[cat] = !collapsed; renderBody(city); };
      sec.appendChild(head);
      if (!collapsed) {
        const list = document.createElement("div"); list.className = "list";
        all.forEach(it => list.appendChild(rowEl(it, city)));
        sec.appendChild(list);
      }
      body.appendChild(sec);
    });
    const add = document.createElement("button"); add.className = "add-new"; add.textContent = t("addNew");
    add.onclick = () => openReport(city, null);
    body.appendChild(add);
    const gear = document.createElement("div"); gear.className = "gear"; body.appendChild(gear); renderGear(gear, city);
    const foot = document.createElement("p"); foot.className = "city-foot";
    foot.textContent = (state.lang === "ko" ? "가격은 2026년 관측·공식 요금 기준 범위입니다. 판정은 협상의 근거로 쓰세요." : "Ranges come from 2026 observations and official tariffs. Use the verdict as a bargaining reference.");
    body.appendChild(foot);
  }

  function rowEl(it, city) {
    const b = document.createElement("button"); b.className = "row" + (it.mine ? " mine" : "");
    const top = it.top === 1 ? `<span class="row-top">TOP</span>` : "";
    const scam = it.scam ? `<span class="row-scam">⚠</span>` : "";
    b.innerHTML = `<span class="row-ico" style="--ac:${city.accent}"><svg><use href="#i-${it.ic || CAT_META[it.c].ic}"/></svg></span>
      <span class="row-main"><span class="row-name">${esc(L(it.n))}${top}${scam}</span><span class="row-sub">${esc(L(it.s) || catLabel(it.c))}</span><span class="row-tag">${esc(L(it.tg))}</span></span>
      <span class="row-price"><b>${esc(range(it, city))}</b><em>${esc(homeAmt(it.f[0], city.cur))}</em></span>
      <svg class="row-chev"><use href="#i-chev"/></svg>`;
    b.onclick = () => openItem(city, it);
    return b;
  }

  /* ---------- item sheet ---------- */
  function verdictOf(it, v) {
    if (!isFinite(v) || v <= 0) return null;
    if (v <= it.f[1]) return "fair";
    if (v < it.rip) return "nego";
    return "rip";
  }

  function openItem(city, it) {
    const lg = state.lang, sym = city.sym, cur = city.cur;
    const FALLBACK_PH = { taxi: "meter", fruit: "howmuch", dining: "howmuch", mart: "howmuch", gift: "cheap", ticket: "howmuch" };
    const phrases = (it.ph && it.ph.length ? it.ph : [FALLBACK_PH[it.c] || "toomuch"]).map(id => city.phr.find(p => p.id === id)).filter(Boolean);
    if (!phrases.length) phrases.push({ loc: "—", rom: "", ko: "—", en: "—" });
    const reportList = S.reports(it.id);
    const srcs = (it.si != null && city.src[it.si] ? [city.src[it.si]] : city.src.slice(0, 2));
    const esc2 = esc;
    const sheet = $("#sheetBody");
    sheet.innerHTML = `
      <div class="sheet-head">
        <span class="sh-ico" style="--ac:${city.accent}"><svg><use href="#i-${it.ic || CAT_META[it.c].ic}"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${esc2(L(it.n))}</h2><p>${esc2(L(it.s))}</p></div>
        <button class="iconbtn" data-close aria-label="${t("close")}"><svg><use href="#i-close"/></svg></button>
      </div>
      <div class="judge">
        <div class="judge-label"><span>${t("fairRange")}</span><b>${esc(range(it, city))} <em>${esc(homeAmt(it.f[0], cur))}</em></b></div>
        <label class="judge-in"><span>${sym}</span><input id="jIn" type="text" inputmode="decimal" autocomplete="off" placeholder="0"><em>${cur}</em></label>
        <div class="judge-home" id="jHome"></div>
        <div class="gauge" id="gauge">
          <div class="g-track"><i class="z-fair"></i><i class="z-nego"></i><i class="z-rip"></i><b class="g-mark" id="gMark"></b></div>
          <div class="g-labels"><span>0</span><span class="gl-fair">${t("fair")} ${esc(money(it.f[1], sym, cur))}</span><span class="gl-rip">${t("rip")} ${esc(money(it.rip, sym, cur))}</span></div>
        </div>
        <div class="verdict" id="verdict"><span class="v-chip">—</span><span class="v-main">${t("verdictIdle")}</span><span class="v-sub"></span></div>
        <div class="judge-meta">${t("fairTop")} ${esc(money(it.f[1], sym, cur))} · ${t("caution")} ${esc(money(it.cau, sym, cur))} · ${t("rip")} ${esc(money(it.rip, sym, cur))}</div>
        <button class="flash-btn" id="showJudge"><span>📺</span>${state.lang === "ko" ? "기사·상인에게 보여주기" : "Show the driver / vendor"}</button>
      </div>
      ${it.c === "taxi" ? taxiCompare(it, city) : ""}
      <div class="say">
        <div class="say-head"><h3>${t("sayIt")}</h3><span>${state.lang === "ko" ? "카드를 눌러 크게" : "Tap a card to enlarge"}</span></div>
        ${phrases.slice(0, 2).map((p, idx) => `<button class="phrase" data-show="${idx}" aria-label="${esc(lg === "ko" ? p.ko : p.en)}">
          <span class="ph-loc">${esc(p.loc)}</span>
          <span class="ph-rom">${esc(p.rom)}</span>
          <span class="ph-mean">${esc(lg === "ko" ? p.ko : p.en)}</span>
          <span class="ph-open"><svg><use href="#i-chev"/></svg></span>
        </button>`).join("")}
      </div>
      ${it.note ? `<div class="warnline"><b>${t("rip")}</b> ${esc2(L(it.note))}</div>` : ""}
      <div class="tipbox"><span>💡</span><div><b>${t("tip")}</b><p>${esc2(L(it.tp))}</p></div></div>
      ${affFor(city, it)}
      <div class="reports">
        <div class="rep-head"><h3>${t("reports")}</h3><button class="btn-ghost" data-report>${t("reportShort")} +</button></div>
        <div id="repList">${reportRows(reportList, city, it)}</div>
      </div>
      <div class="src"><b>${t("sources")}</b>${srcs.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener">${esc(s.t)} · ${esc(s.d)}</a>`).join("<span> · </span>")}</div>
    `;
    openSheet();
    const input = $("#jIn");
    input.addEventListener("input", () => updateJudge(it, city));
    input.addEventListener("focus", () => setTimeout(() => input.scrollIntoView({ block: "center", behavior: "smooth" }), 250));
    sheet.querySelectorAll("[data-show]").forEach(b => b.onclick = () => showPhrase(phrases[+b.dataset.show], city));
    const sj = $("#showJudge"); if (sj) sj.onclick = () => {
      const v = parseFloat(($("#jIn").value || "").replace(/[^0-9.]/g, ""));
      const kind = verdictOf(it, v);
      if (kind === "fair" || !kind) showPhrase(phrases[0], city);
      else showOffer(city, it.f[1], phrases[0]);
    };
    const rb = sheet.querySelector("[data-report]"); if (rb) rb.onclick = () => openReport(city, it);
    const re = sheet.querySelector("[data-rep-empty]"); if (re) re.onclick = () => openReport(city, it);
    sheet.querySelectorAll("[data-flag]").forEach(b => b.onclick = () => {
      const n = S.flagReport(it.id, b.dataset.flag);
      toast(state.lang === "ko"
        ? (n >= 3 ? "허위 신고 3건 · 집계에서 제외했습니다" : `허위 신고 ${n}/3건 · 3건이 모이면 집계에서 제외됩니다`)
        : (n >= 3 ? "3 flags · excluded from totals" : `${n}/3 flags · excluded at 3`));
      openItem(city, it);
    });
    sheet.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
  }

  function validReports(list, it) { return list.filter(r => isFinite(r.price) && r.price >= it.f[0] * 0.4 && r.price <= it.f[1] * 3.5 && r.status !== "flagged"); }
  function medianOf(arr) { if (!arr.length) return 0; const s = arr.slice().sort((a, b) => a - b); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
  function repBadge(r, it) {
    if (r.price >= it.rip) return `<span class="rep-badge b-high">${state.lang === "ko" ? "바가지 주의" : "Overcharged"}</span>`;
    if (r.price <= it.f[1]) return `<span class="rep-badge b-ok">${state.lang === "ko" ? "시세 일치" : "Matches range"}</span>`;
    return `<span class="rep-badge b-mid">${state.lang === "ko" ? "조금 높음" : "A bit high"}</span>`;
  }
  function reportRows(list, city, it) {
    if (!list.length) return `<div class="rep-empty-card"><span class="re-ico">📝</span><span class="re-txt"><b>${t("emptyRepTitle")}</b><em>${t("emptyRepSub")}</em></span><button class="re-btn" data-rep-empty>${t("reportNow")}</button></div>`;
    const valid = validReports(list, it);
    const med = medianOf(valid.map(r => r.price));
    const excluded = list.length - valid.length;
    const head = valid.length ? `<div class="rep-sum"><b>${t("recentN")} ${valid.length}${state.lang === "ko" ? "건" : ""}</b><span>${t("median")} <b>${money(med, city.sym, city.cur)}</b></span><span class="rep-fixed">${state.lang === "ko" ? "검증 시세는 위 기준 고정" : "Verified range stays fixed above"}</span>${excluded ? `<span class="rep-ex">${state.lang === "ko" ? "검증 대기·제외 " + excluded + "건" : excluded + " unverified excluded"}</span>` : ""}</div>` : `<div class="rep-sum"><span>${state.lang === "ko" ? "아직 검증된 제보가 없습니다 · 첫 제보는 검증 대기로 쌓입니다" : "No verified reports yet · new reports start as unverified"}</span></div>`;
    const rows = list.slice(0, 6).map(r => {
      const ko = state.lang === "ko";
      const verb = r.status === "flagged"
        ? `<span class="rep-flagdone">${ko ? "허위 신고 누적" : "Flagged"}</span>`
        : `<button class="rep-flag" data-flag="${esc(r.id || "")}">${ko ? "허위 신고" : "Report fake"}</button>`;
      const badge = r.status === "unverified"
        ? `<span class="rep-badge b-wait">${ko ? "검증 대기" : "Unverified"}</span>`
        : r.status === "flagged"
          ? `<span class="rep-badge b-high">${ko ? "검증 제외" : "Excluded"}</span>`
          : repBadge(r, it);
      return `<div class="rep-row${r.status === "flagged" ? " flagged" : ""}">
        <div class="rr-top"><b>${money(r.price, city.sym, city.cur)}</b>${badge}<span class="rep-tag t-${r.tag}">${t("tags")[r.tag] || r.tag}</span><span class="rep-date">${fmtDate(r.ts)}</span></div>
        <div class="rr-mid"><span class="rep-place">${esc(t("places")[r.place] || "")}${r.placeName ? " · " + esc(r.placeName) : ""}${r.unit ? " · " + esc(r.unit) : ""}</span>${verb}</div>
        ${r.memo ? `<em class="rep-memo">“${esc(r.memo)}”</em>` : ""}</div>`;
    }).join("");
    return head + rows;
  }

  function updateJudge(it, city) {
    const raw = $("#jIn").value.replace(/[^0-9.]/g, "");
    const v = parseFloat(raw);
    const h = homeC();
    $("#jHome").textContent = isFinite(v) && v > 0 ? (h.cur === city.cur ? "" : "≈ " + h.sym + fmtNum(conv(v, city.cur, h.cur), h.cur)) : "";
    const max = Math.max(it.rip * 1.35, it.f[1] * 2.2, 1);
    const pos = Math.max(0, Math.min(100, (v / max) * 100));
    $("#gMark").style.left = (isFinite(v) && v > 0 ? pos : 0) + "%";
    $("#gMark").classList.toggle("show", isFinite(v) && v > 0);
    const g = $("#gauge");
    if (g) { g.style.setProperty("--pos-fair", (it.f[1] / max) * 100 + "%"); g.style.setProperty("--pos-rip", (it.rip / max) * 100 + "%"); }
    const vd = $("#verdict");
    const kind = verdictOf(it, v);
    vd.className = "verdict" + (kind ? " v-" + kind : "");
    if (!kind) {
      vd.querySelector(".v-chip").textContent = "—";
      vd.querySelector(".v-main").textContent = t("verdictIdle");
      vd.querySelector(".v-sub").textContent = "";
    } else {
      const map = { fair: [t("fair"), "🟢", t("payFair"), ""], nego: [t("negotiable"), "🟡", t("payNego"), money(it.f[1], city.sym, city.cur)], rip: [t("rip"), "🔴", t("payRip"), money(it.f[1], city.sym, city.cur)] };
      const m = map[kind];
      vd.querySelector(".v-chip").textContent = m[0];
      vd.querySelector(".v-main").textContent = m[2];
      vd.querySelector(".v-sub").textContent = kind === "fair" ? "" : (state.lang === "ko" ? "적정 상한 " : "fair top ") + m[3];
    }
  }

  /* ---------- affiliate in sheets ---------- */
  function affFor(city, it) {
    const isAirport = /airport|공항/i.test(it.n[0] + it.n[1] + it.s[0] + it.s[1]) || it.id.includes("airport");
    if (isAirport) {
      if (city.slug === "seoul") return `<a class="ctx-card" href="${AFF.klookArex}" target="_blank" rel="sponsored noopener"><span class="ctx-ico">🚐</span><span><b>${t("transfer")}</b><em>${t("transferSub")}</em></span><span class="ctx-cta">${t("transferSee")} →</span></a>`;
      if (["tokyo", "osaka", "fukuoka"].includes(city.slug)) return `<a class="ctx-card" href="${AFF.klookJp}" target="_blank" rel="sponsored noopener"><span class="ctx-ico">🚄</span><span><b>${state.lang === "ko" ? "공항철도·패스 미리 예약" : "Airport rail & passes"}</b><em>${state.lang === "ko" ? "현장 발권 줄을 건너뛰세요" : "Skip the ticket line"}</em></span><span class="ctx-cta">${t("transferSee")} →</span></a>`;
    }
    if (it.c === "ticket" && it.rip > it.f[1] * 2) {
      const s = it.si != null ? city.src[it.si] : city.src[0];
      return `<a class="ctx-card" href="${esc(s ? s.u : "#")}" target="_blank" rel="noopener"><span class="ctx-ico">🎫</span><span><b>${t("official")}</b><em>${t("officialSub")}</em></span><span class="ctx-cta">${esc(s ? s.t : "")} →</span></a>`;
    }
    if (city.slug === "bangkok" && it.id.includes("sim") || (it.id.includes("sim") && it.c === "mart")) {
      return `<a class="ctx-card" href="${AFF.airalo}" target="_blank" rel="sponsored noopener"><span class="ctx-ico">📱</span><span><b>${t("esim")}</b><em>${t("esimSub")}</em></span><span class="ctx-cta">${t("esimSee")} →</span></a>`;
    }
    return "";
  }

  /* ---------- safety sheet ---------- */
  function openSafety(city) {
    const lg = state.lang;
    const LEVEL_EN = { "양호": "Low risk", "보통": "Moderate", "주의": "Caution", "높음": "High risk" };
    const level = lg === "ko" ? city.safety.level : (LEVEL_EN[city.safety.level] || city.safety.level);
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:${city.accent}"><svg><use href="#i-shield"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${t("safety")} · ${esc(city.name[lg === "ko" ? 0 : 1])}</h2><p>${esc(level)}</p></div><button class="iconbtn" data-close aria-label="${t("close")}"><svg><use href="#i-close"/></svg></button></div>
      <p class="safety-note">${esc(city.safety.note[lg === "ko" ? 0 : 1])}</p>
      <div class="methods">${city.safety.methods.map(m => `<div class="method"><b>${esc(m.t[lg === "ko" ? 0 : 1])}</b><span>${esc(m.h[lg === "ko" ? 0 : 1])}</span><em>→ ${esc(m.f[lg === "ko" ? 0 : 1])}</em></div>`).join("")}</div>
      <div class="gear" id="sheetGear"></div>`;
    openSheet(); renderGear($("#sheetGear"), city);
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
  }

  /* ---------- phrases ---------- */
  function showPhrase(p, city) {
    $("#showInner").innerHTML = `<div class="show-lang">${esc(city.name[state.lang === "ko" ? 0 : 1])}</div>
      <div class="show-loc">${esc(p.loc)}</div>
      <div class="show-rom">${esc(p.rom)}</div>
      <div class="show-mean">${esc(state.lang === "ko" ? p.ko : p.en)}</div>
      <div class="show-foot">${state.lang === "ko" ? "이 화면을 그대로 보여주세요" : "Show this screen as it is"}</div>`;
    $("#showCard").hidden = false;
    document.body.classList.add("locked");
  }

  function showOffer(city, amt, fallback) {
    const o = city.offer;
    const amtTxt = fmtNum(amt, city.cur);
    const loc = o ? o.loc.replace("%s", amtTxt) : (fallback ? fallback.loc : amtTxt);
    const rom = o ? o.rom.replace("%s", amtTxt) : "";
    const mean = state.lang === "ko" ? `${amtTxt} ${city.cur}면 사겠습니다` : `I will pay ${amtTxt} ${city.cur}`;
    $("#showInner").innerHTML = `<div class="show-lang">${esc(city.name[state.lang === "ko" ? 0 : 1])} · ${esc(city.cur)}</div>
      <div class="show-loc">${esc(loc)}</div>
      <div class="show-rom">${esc(rom)}</div>
      <div class="show-mean">${esc(mean)}</div>
      <div class="show-foot">${state.lang === "ko" ? "정상 상한 가격을 크게 보여주세요" : "Show your counter-offer"}</div>`;
    $("#showCard").hidden = false;
    document.body.classList.add("locked");
  }

  function taxiCompare(it, city) {
    if (it.f[0] === it.f[1] && !it.note) return "";
    let tout = it.note ? L(it.note) : money(it.rip, city.sym, city.cur) + "+";
    if (/^[0-9]/.test(tout)) tout = city.sym + tout;
    return `<div class="cmp">
      <div class="cmp-col good"><span>${state.lang === "ko" ? "공식 앱·미터" : "App / meter"}</span><b>${esc(range(it, city))}</b><em>${state.lang === "ko" ? "이 안이면 정상" : "Normal range"}</em></div>
      <div class="cmp-vs">VS</div>
      <div class="cmp-col bad"><span>${state.lang === "ko" ? "호객·정액 요구" : "Tout / flat quote"}</span><b>${esc(tout)}</b><em>${state.lang === "ko" ? "이 값이면 거절" : "Walk away"}</em></div>
    </div>`;
  }
  $("#showClose").onclick = () => { $("#showCard").hidden = true; document.body.classList.remove("locked"); };

  /* ---------- report ---------- */
  function openReport(city, it) {
    const lg = state.lang;
    const isNew = !it;
    const units = t("units");
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:${city.accent}"><svg><use href="#i-${isNew ? "plus" : (it.ic || "food")}"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${t("reportTitle")}</h2><p>${esc(isNew ? t("newItem") : L(it.n))}</p></div><button class="iconbtn" data-close><svg><use href="#i-close"/></svg></button></div>
      ${isNew ? `<label class="fld"><span>${t("newItemName")}</span><input id="rName" type="text" placeholder="${state.lang === "ko" ? "예: 코코넛 아이스크림" : "e.g. coconut ice cream"}"></label>
      <div class="fld"><span>${t("newItemCat")}</span><div class="chips" id="rCat">${CATS.map((c, i) => `<button class="chip${i === 0 ? " on" : ""}" data-cat="${c}">${CAT_META[c].emoji} ${esc(catLabel(c))}</button>`).join("")}</div></div>` : ""}
      <label class="fld"><span>${t("reportPrice")} (${city.cur})</span><div class="price-in"><b>${city.sym}</b><input id="rPrice" type="text" inputmode="decimal" placeholder="0"><em id="rHome"></em></div></label>
      <p class="rep-warn" id="rWarn" hidden></p>
      <div class="fld"><span>${t("place")}</span><div class="chips" id="rPlace">${Object.keys(t("places")).map((p, i) => `<button class="chip${i === 0 ? " on" : ""}" data-place="${p}">${esc(t("places")[p])}</button>`).join("")}</div></div>
      <label class="fld"><span>${t("placeName")}</span><input id="rPlaceName" type="text" placeholder="${state.lang === "ko" ? "예: 아속역 앞" : "e.g. outside Asok station"}"></label>
      <div class="fld"><span>${t("unit")}</span><div class="chips" id="rUnit">${units.map((u, i) => `<button class="chip${i === 0 ? " on" : ""}" data-unit="${esc(u)}">${esc(u)}</button>`).join("")}</div></div>
      <div class="fld"><span>${t("situation")}</span><div class="chips" id="rTag">${["fair", "nego", "rip", "scam"].map((k, i) => `<button class="chip tag-${k}${i === 0 ? " on" : ""}" data-tag="${k}">${t("tagShort")[k]}</button>`).join("")}</div></div>
      <label class="fld"><span>${t("memo")}</span><input id="rMemo" type="text" maxlength="90" placeholder="${t("memoPh")}"></label>
      <p class="rep-guide">${isNew ? "" : (state.lang === "ko" ? `정상 범위 ${range(it, city)} 밖의 값은 집계에서 제외됩니다 · 30초에 1건 · 제보는 위 검증 시세를 덮어쓰지 않습니다.` : `Values outside ${range(it, city)} are excluded · one report per 30 seconds · reports never overwrite the verified range above.`)}</p>
      <button class="btn-primary submit" id="rSubmit">${t("submit")}</button>
      <p class="rep-note">${state.lang === "ko" ? "이 브라우저에만 저장됩니다 · 서버 전송 없음" : "Saved in this browser only · not sent to a server"}</p>`;
    openSheet();
    const sel = { cat: "taxi", place: "airport", unit: units[0], tag: "fair" };
    const pick = (boxId, key, attr) => {
      $("#" + boxId).querySelectorAll(".chip").forEach(b => b.onclick = () => {
        $("#" + boxId).querySelectorAll(".chip").forEach(x => x.classList.remove("on"));
        b.classList.add("on"); sel[key] = b.dataset[attr];
      });
    };
    if (isNew) pick("rCat", "cat", "cat");
    pick("rPlace", "place", "place"); pick("rUnit", "unit", "unit"); pick("rTag", "tag", "tag");
    const price = $("#rPrice");
    const warnBox = $("#rWarn");
    const WARN_TXT = state.lang === "ko"
      ? "⚠️ 시세와 차이가 커서 ‘검증 대기(Unverified)’로만 기록됩니다. 중앙값·공식 시세에는 반영되지 않습니다."
      : "⚠️ Far from the normal range. This is saved as Unverified only and never counted in the median or the official range.";
    const updateWarn = () => {
      if (!warnBox) return;
      const v = parseFloat(price.value.replace(/[^0-9.]/g, ""));
      const off = !isNew && isFinite(v) && v > 0 && (v < it.f[0] * 0.4 || v > it.f[1] * 3.5);
      if (off) { warnBox.textContent = WARN_TXT; warnBox.hidden = false; }
      else { warnBox.hidden = true; }
    };
    price.addEventListener("input", () => {
      const v = parseFloat(price.value.replace(/[^0-9.]/g, ""));
      $("#rHome").textContent = isFinite(v) && v > 0 && homeC().cur !== city.cur ? homeAmt(v, city.cur) : "";
      updateWarn();
    });
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    $("#rSubmit").onclick = () => {
      const v = parseFloat(price.value.replace(/[^0-9.]/g, ""));
      if (!isFinite(v) || v <= 0) { toast(t("needPrice")); price.focus(); return; }
      const now = Date.now();
      if (S.lastReport && now - S.lastReport() < 30000) { toast(state.lang === "ko" ? "30초에 한 건만 제보할 수 있습니다" : "One report per 30 seconds"); return; }
      const unverified = !isNew && (v < it.f[0] * 0.4 || v > it.f[1] * 3.5);
      S.setLastReport(now);
      const rec = { status: unverified ? "unverified" : "verified", flags: 0, price: v, place: sel.place, placeName: $("#rPlaceName").value.trim(), unit: sel.unit, tag: sel.tag, memo: $("#rMemo").value.trim(), ts: Date.now() };
      if (isNew) {
        const name = ($("#rName").value || "").trim() || (state.lang === "ko" ? "내가 제보한 품목" : "My reported item");
        const id = "my-" + Date.now();
        const item = { id, c: sel.cat, ic: CAT_META[sel.cat].ic, n: [name, name], s: [rec.placeName || t("mine"), rec.placeName || t("mine")], f: [v, v], cau: v * 1.3, rip: v * 1.6, tg: [fmtNum(v, city.cur) + " " + city.cur, fmtNum(v, city.cur) + " " + city.cur], tp: [rec.memo || "내 제보", rec.memo || "My report"], mine: 1 };
        S.addReport(id, rec); S.addMyItem(city.slug, { item, rec });
        toast(t("saved")); closeSheet(); renderCity(city); return;
      }
      S.addReport(it.id, rec);
      toast(unverified ? (state.lang === "ko" ? "일반 시세와 차이가 커 ‘검증 대기’로만 기록했습니다" : "Far from the normal range · saved as unverified only") : t("saved"));
      closeSheet(); openItem(city, it);
    };
  }

  /* ---------- DCC ---------- */
  function openDcc(city, homeMode) {
    const fromHome = homeMode !== undefined ? homeMode : !city;
    if (!city) {
      const cached = state.packs["bangkok"];
      if (cached) return openDcc(cached, true);
      return loadCity("bangkok").then(p => openDcc(p, true)).catch(() => openDcc({ cur: "THB", sym: "฿", slug: "bangkok", name: ["방콕", "Bangkok"], phr: [] }, true));
    }
    const c = city;
    const h = homeC();
    const cityOpts = fromHome && state.list ? state.list.map(x => `<option value="${x.slug}"${x.slug === c.slug ? " selected" : ""}>${esc(x.name[state.lang === "ko" ? 0 : 1])} · ${x.cur}</option>`).join("") : "";
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:#f97316"><svg><use href="#i-card"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${t("dcc")}</h2><p>${t("dccSub")}</p></div><button class="iconbtn" data-close aria-label="${t("close")}"><svg><use href="#i-close"/></svg></button></div>
      ${fromHome ? `<label class="fld dcc-city"><span>${state.lang === "ko" ? "결제한 도시" : "City you paid in"}</span><select id="dccCity">${cityOpts}</select></label>` : ""}
      <div class="dcc-grid">
        <label class="fld"><span>${t("dccLocal")} (${c.cur})</span><div class="price-in"><b>${c.sym}</b><input id="dccLocal" type="text" inputmode="decimal" placeholder="0"></div></label>
        <label class="fld"><span>${t("dccCharged")} (${h.cur})</span><div class="price-in"><b>${h.sym}</b><input id="dccCharged" type="text" inputmode="decimal" placeholder="0"></div></label>
      </div>
      <div class="dcc-out" id="dccOut"><span>${t("dccEmpty")}</span></div>
      <div class="dcc-steps">
        <p>${t("dccTip")}</p><p>${t("dccSteps")}</p>
        ${c.phr && c.phr.find(p => p.id === "dcc") ? `<button class="phrase small" id="dccPhrase"><span class="ph-loc">${esc(c.phr.find(p => p.id === "dcc").loc)}</span><span class="ph-rom">${esc(c.phr.find(p => p.id === "dcc").rom)}</span><span class="ph-mean">${esc(state.lang === "ko" ? c.phr.find(p => p.id === "dcc").ko : c.phr.find(p => p.id === "dcc").en)}</span><span class="ph-open"><svg><use href="#i-chev"/></svg></span></button>` : ""}
      </div>`;
    openSheet();
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    if (fromHome) {
      const sel = $("#dccCity");
      if (sel) sel.onchange = () => {
        const nx = state.list.find(x => x.slug === sel.value);
        if (nx) { const pack = state.packs[nx.slug]; if (pack) openDcc(pack, true); else loadCity(nx.slug).then(p => openDcc(p, true)); }
      };
    }
    const dp = $("#dccPhrase"); if (dp) dp.onclick = () => { const p = c.phr.find(x => x.id === "dcc"); if (p) showPhrase(p, c); };
    const calc = () => {
      const lv = parseFloat($("#dccLocal").value.replace(/[^0-9.]/g, ""));
      const cv = parseFloat($("#dccCharged").value.replace(/[^0-9.]/g, ""));
      const out = $("#dccOut");
      if (!isFinite(lv) || lv <= 0 || !isFinite(cv) || cv <= 0) { out.innerHTML = `<span>${t("dccEmpty")}</span>`; return; }
      const fair = conv(lv, c.cur, h.cur);
      const extra = cv - fair;
      const pct = (cv / fair - 1) * 100;
      let kind = "good", label = t("dccGood");
      if (pct > 7) { kind = "rip"; label = t("dccRip"); }
      else if (pct > 3) { kind = "bad"; label = t("dccBad"); }
      else if (pct > 1) { kind = "ok"; label = t("dccOk"); }
      out.className = "dcc-out " + kind;
      const loss = extra > 0 ? `${h.sym}${fmtNum(extra, h.cur)}` : `${h.sym}0`;
      out.innerHTML = `<div class="dcc-big">${pct > 0 ? "+" : ""}${pct.toFixed(1)}%</div><div class="dcc-label">${label}</div>
        <div class="dcc-rows"><span>${t("dccFairPay")}</span><b>${h.sym}${fmtNum(fair, h.cur)}</b></div>
        <div class="dcc-rows"><span>${extra >= 0 ? t("dccExtra") : (state.lang === "ko" ? "정상보다 적음" : "Below fair")}</span><b style="color:${extra > 0 ? "#B91C1C" : "#116B37"}">${extra >= 0 ? "+" : "-"}${h.sym}${fmtNum(Math.abs(extra), h.cur)}</b></div>
        <div class="dcc-rows"><span>${state.lang === "ko" ? "적용 환율" : "Implied rate"}</span><b>1 ${c.cur} = ${fmtNum(cv / lv, h.cur)} ${h.cur}</b></div>
        <div class="dcc-rows"><span>${t("dccRateNormal")}</span><b>1 ${c.cur} = ${fmtNum(fair / lv, h.cur)} ${h.cur}</b></div>
        ${pct > 1 ? `<div class="dcc-warn">${t("dccRipLine")}</div>` : ""}
        <button class="flash-mini" id="dccShow">📺 ${state.lang === "ko" ? "현지 통화로 결제해 주세요 (No DCC)" : "Charge in local currency (No DCC)"}</button>`;
      const db = $("#dccShow"); if (db) db.onclick = () => { const p = (c.phr || []).find(x => x.id === "dcc"); if (p) showPhrase(p, c); };
    };
    $("#dccLocal").addEventListener("input", calc); $("#dccCharged").addEventListener("input", calc);
  }

  /* ---------- home country ---------- */
  function openHomeSheet() {
    const lg = state.lang;
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:#0ea5a5">🌍</span><div class="sh-txt"><h2 id="sheetTitle">${t("changeHome")}</h2><p>${t("homeLabel")}</p></div><button class="iconbtn" data-close><svg><use href="#i-close"/></svg></button></div>
      <input class="sheet-search" id="hq" type="search" placeholder="${state.lang === "ko" ? "나라 검색" : "Search country"}">
      <div class="home-list" id="homeList"></div>`;
    openSheet();
    const list = () => {
      const q = ($("#hq").value || "").toLowerCase();
      $("#homeList").innerHTML = M.homeCountries.filter(h => !q || (h.name[0] + h.name[1] + h.code + h.cur).toLowerCase().includes(q)).map(h =>
        `<button class="home-row${h.code === state.home ? " on" : ""}" data-code="${h.code}"><span>${h.flag}</span><b>${esc(h.name[lg === "ko" ? 0 : 1])}</b><em>${h.cur}</em>${h.code === state.home ? "✓" : ""}</button>`).join("");
      $("#homeList").querySelectorAll("[data-code]").forEach(b => b.onclick = () => {
        state.home = b.dataset.code; S.setPref("home", state.home);
        $("#homeFlag").textContent = homeC().flag; $("#homeCur").textContent = homeC().cur;
        closeSheet(); renderHomeBar(); if (state.city) { const c = state.packs[state.city]; if (c) renderCity(c); } renderHome();
      });
    };
    list(); $("#hq").addEventListener("input", list);
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
  }

  /* ---------- search ---------- */
  async function openSearch() {
    $("#searchWrap").hidden = false; document.body.classList.add("locked");
    const inp = $("#globalQ"); inp.value = ""; inp.focus();
    await ensureSearch();
    renderSearch("");
    inp.oninput = () => renderSearch(inp.value);
  }
  async function ensureSearch() {
    if (state.search) return;
    try {
      const r = await fetch("data/search.json", { cache: "no-cache" });
      state.search = await r.json(); S.setSearch(state.search);
    } catch (e) { state.search = S.search() || []; }
  }
  function renderSearch(q) {
    const box = $("#searchResults");
    q = (q || "").trim().toLowerCase();
    let rows = state.search || [];
    if (q) rows = rows.filter(r => (r.n[0] + " " + r.n[1] + " " + r.s[0] + " " + r.s[1]).toLowerCase().includes(q));
    if (!q) rows = rows.filter(r => ["bangkok", "da-nang", "nha-trang", "tokyo", "osaka", "fukuoka", "taipei"].includes(r.c)).slice(0, 14);
    const seen = new Set(); const out = [];
    for (const r of rows) { const k = r.c + r.i; if (seen.has(k)) continue; seen.add(k); out.push(r); if (out.length >= 40) break; }
    if (!out.length) { box.innerHTML = `<div class="empty">${t("noResult")}</div>`; return; }
    const groups = {};
    out.forEach(r => (groups[r.c] = groups[r.c] || []).push(r));
    box.innerHTML = Object.keys(groups).map(slug => {
      const c = state.list.find(x => x.slug === slug); if (!c) return "";
      return `<div class="sr-group"><div class="sr-city">${esc(c.name[state.lang === "ko" ? 0 : 1])}</div>${groups[slug].map(r =>
        `<button class="sr-row" data-c="${slug}" data-i="${esc(r.i)}"><span>${esc(r.n[state.lang === "ko" ? 0 : 1])}</span><b>${money(r.f[0], c.sym, c.cur)}${r.f[1] !== r.f[0] ? "–" + fmtNum(r.f[1], c.cur) : ""}</b></button>`).join("")}</div>`;
    }).join("");
    box.querySelectorAll("[data-c]").forEach(b => b.onclick = async () => {
      const slug = b.dataset.c, iid = b.dataset.i;
      $("#searchWrap").hidden = true; document.body.classList.remove("locked");
      await enterCity(slug);
      const pack = state.packs[slug];
      if (pack) { const it = pack.items.find(x => x.id === iid); if (it) setTimeout(() => openItem(pack, it), 120); }
    });
  }

  /* ---------- sheets ---------- */
  function openSheet() { $("#sheetWrap").hidden = false; document.body.classList.add("locked"); $("#sheet").scrollTop = 0; }
  function closeSheet() { $("#sheetWrap").hidden = true; document.body.classList.remove("locked"); }
  $$("#sheetWrap [data-close]").forEach(b => b.onclick = closeSheet);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeSheet(); $("#searchWrap").hidden = true; $("#showCard").hidden = true; document.body.classList.remove("locked"); }
  });
  $("#showCard").addEventListener("click", (e) => { if (e.target.id === "showCard") { $("#showCard").hidden = true; document.body.classList.remove("locked"); } });

  let toastT = null;
  function toast(msg) { const el = $("#toast"); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2200); }

  /* ---------- map interactions ---------- */
  let dragMoved = false;
  (function mapEvents() {
    const wrap = $("#mapWrap"), svg = $("#worldmap");
    let dragging = false, captured = false, sx = 0, sy = 0, ox = 0, oy = 0, pinch = null;
    // Capture the pointer only once a drag actually starts — capturing on press makes the
    // browser retarget the click to the <svg>, so pin taps never reach their own handler.
    svg.addEventListener("pointerdown", (e) => {
      cancelAnimationFrame(mapAnim); mapAnim = 0;
      dragging = true; captured = false; dragMoved = false; sx = e.clientX; sy = e.clientY; ox = mx; oy = my;
    });
    svg.addEventListener("click", (e) => { if (!dragMoved && !e.target.closest(".pin")) hideMapPop(); });
    svg.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (!captured) {
        if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) <= 6) return;
        dragMoved = true;
        try { svg.setPointerCapture(e.pointerId); captured = true; } catch (_) { }
      }
      const r = svg.getBoundingClientRect();
      const dx = (e.clientX - sx) / r.width * MAP.w, dy = (e.clientY - sy) / r.height * MAP.h;
      mx = ox + dx; my = oy + dy; clampMap(); applyMap();
    });
    const endDrag = (e) => {
      if (captured && e && e.pointerId != null) { try { svg.releasePointerCapture(e.pointerId); } catch (_) { } }
      dragging = false; captured = false;
    };
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);
    svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.18 : 1 / 1.18);
    }, { passive: false });
    wrap.addEventListener("touchmove", (e) => {
      if (e.touches.length === 2) {
        e.preventDefault();
        const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (pinch) zoomAt((e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2, d / pinch);
        pinch = d;
      }
    }, { passive: false });
    wrap.addEventListener("touchend", () => { pinch = null; });
    function zoomAt(cx, cy, f) {
      const r = svg.getBoundingClientRect();
      const px = (cx - r.left) / r.width * MAP.w, py = (cy - r.top) / r.height * MAP.h;
      const nk = Math.max(1, Math.min(9, mk * f));
      mx = px - (px - mx) * (nk / mk); my = py - (py - my) * (nk / mk); mk = nk;
      clampMap(); applyMap();
    }
    $("#zoomIn").onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.35); };
    $("#zoomOut").onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 1.35); };
    window.addEventListener("resize", () => { if (state.list && !state.city) fitRegion(state.list.filter(c => state.region === "all" || c.region === state.region)); });
  })();

  /* ---------- top bar ---------- */
  $("#brandBtn").onclick = () => { state.city = null; go("#/" + state.lang); showView("home"); renderHome(); };
  $("#homeBtn").onclick = openHomeSheet;
  $$("#langSw button").forEach(b => b.onclick = () => {
    state.lang = b.dataset.lang; S.setPref("lang", state.lang); document.documentElement.lang = state.lang; syncLangButtons();
    $("#homeFlag").textContent = homeC().flag; $("#homeCur").textContent = homeC().cur;
    if (state.city) { const c = state.packs[state.city]; if (c) { renderCity(c); renderHomeBar(); } }
    else renderHome();
    history.replaceState(null, "", "#/" + state.lang + "/" + (state.city || ""));
  });
  $("#homeSearch").onclick = openSearch;
  $("#citySearchBtn").onclick = openSearch;
  $("#allCitiesBtn").onclick = openAllCities;
  $("#cityBack").onclick = () => { state.city = null; go("#/" + state.lang); showView("home"); renderHome(); };
  $("#cityQ").addEventListener("input", (e) => {
    state.q = e.target.value;
    if (state.city && state.packs[state.city]) renderBody(state.packs[state.city]);
  });
  $("#searchWrap").querySelectorAll("[data-close]").forEach(b => b.onclick = () => { $("#searchWrap").hidden = true; document.body.classList.remove("locked"); });

  boot();
})();
