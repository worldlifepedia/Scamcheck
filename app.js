/* LocalVible — photo-first travel price checker
   Flow: search / region / city card (photo + 3 labelled prices) → city hero + practical guide
   → sticky search + category tabs (真 filter) → item sheet with instant verdict + local phrase. */
(function () {
  "use strict";
  const M = window.FP_META, MAP = window.FP_MAP, S = window.FPStore;
  // One version string for every place the app shows its own version. It used to
  // drift (settings said v8.2, my trip said v9), so the settings sheet and the trip
  // summary now read this one constant.
  const VER = "12.1";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const NO_DEC = new Set(["KRW", "JPY", "VND", "IDR", "HUF", "CLP", "PYG"]);
  const CATS = ["taxi", "fruit", "dining", "gift", "ticket", "mart"];
  const CAT_META = {
    taxi: { emoji: "🚕", ic: "taxi" }, fruit: { emoji: "🥭", ic: "fruit" },
    dining: { emoji: "🍜", ic: "food" }, gift: { emoji: "🎁", ic: "gift" },
    ticket: { emoji: "🎟️", ic: "ticket" }, mart: { emoji: "🏪", ic: "market" },
  };
  const VENUE = { street: ["길거리·야시장", "Street / night market"], local: ["로컬 식당", "Local eatery"], tourist: ["관광지·쇼핑몰", "Tourist / mall"] };
  // v11.6: MOP and QAR were missing, so `rate()` fell back to 1 and Macau's
  // MOP$33 Big Mac printed as 44,000원. Every currency a city quotes must be here.
  const FALLBACK_FX = { USD: 1, KRW: 1334.28, EUR: 0.9143, GBP: 0.7634, CAD: 1.4251, AUD: 1.5048, NZD: 1.8301, CHF: 0.8365, SEK: 10.2616, NOK: 9.8007, PLN: 4.0847, CZK: 22.3206, JPY: 159.54, SGD: 1.2907, TWD: 32.965, HKD: 7.8286, THB: 33.921, VND: 25828.8, IDR: 18342, PHP: 63.802, MYR: 4.1222, INR: 93.155, CNY: 6.6639, AED: 3.6725, SAR: 3.75, BRL: 5.5428, MXN: 19.634, TRY: 50.794, HUF: 352.4, EGP: 48.2, MAD: 9.92, MOP: 8.03, QAR: 3.64 };

  const I18N = {
    ko: {
      kicker: "2026 여행지 물가 · 바가지 판정",
      heroTitle: "이 가격, 내도 되나?",
      heroSub: "53개 도시 현지 시세 · 지금 현지인은 뭐 할까",
      facts: (n, c) => `${c}개 도시 · ${n.toLocaleString("ko-KR")}개 품목`,
      searchPh: "도시·음식·택시·스팟 검색",
      pickTitle: "어디로 가세요?",
      pickSub: "도시를 고르면 공항 교통·한 끼·빅맥 시세부터 보여드립니다",
      qbSearch: "검색", qbCard: "카드 결제", qbOffline: "오프라인", qbGuide: "가이드", qbScam: "스캠",
      qbCheck: "체크리스트", qbComm: "커뮤니티", qbSet: "설정",
      qbCheckAria: "나라별 준비물 체크리스트 열기", qbCommAria: "도시별 커뮤니티 게시판 열기", qbSetAria: "설정 열기",
      qbSearchAria: "도시·품목 검색 열기", qbCardAria: "카드 결제 계산기 열기", qbOfflineAria: "오프라인 저장 열기",
      qbGuideAria: "이 도시 여행 가이드 열기", qbScamAria: "이 도시 바가지 품목만 보기",
      priceNote: "가격은 2026년 공개 요금표와 현지 물가 자료를 교차한 범위입니다. 판정은 협상의 근거로 쓰세요.",
      baseLine: "기준", baseBigmac: "빅맥", baseMeal: "한 끼", baseAirport: "공항→시내", baseFxLive: "실시간 환율", baseFxBase: "기준 환율",
      hbLive: "실시간", hbEdit: "통화·기준 변경",
      sceneAll: "전체", sceneArrival: "공항 도착 직후", sceneMarket: "시장 흥정", sceneDining: "식당 계산", scenePay: "결제·ATM",
      sceneShort: { arrival: "공항 도착", market: "시장 흥정", dining: "식당 계산", pay: "결제·ATM" },
      catShort: { all: "전체", taxi: "교통", fruit: "과일", dining: "식당", gift: "기념품", ticket: "투어", mart: "마트" },
      ovScenes: "지금 상황", ovScenesSub: "그 순간 필요한 것만", ovCats: "분류 한눈에",
      ovCatsSub: (n) => `${n}개 품목 · 6개 분류`, ovItems: "개", warnMore: "자세히", warnLess: "접기",
      filterClear: "해제", capShort: "상한", scamListBtn: (n) => `바가지 주의 품목 ${n}개`,
      subAll: "전체",
      sceneShowCard: "현장 쇼카드", sceneCardCheck: "DCC 계산기",
      martAll: "전체", martMeat: "정육·수산", martDairy: "유제품·계란", martVeg: "채소·과일",
      martStaple: "쌀·면·빵", martDrink: "음료·간식", martPantry: "조미료·생필",
      taxTitle: "세금·팁 계산기", taxSub: "메뉴판 금액에 ++와 팁을 더한 실제 청구액", taxMenu: "메뉴판 금액",
      taxVat: "부가세", taxSvc: "봉사료", taxTip: "팁", taxTotal: "예상 청구액", taxIncl: "포함",
      taxSplit: "2인 더치페이 기준(1인)",
      taxMath: "암산 팁", taxEmpty: "메뉴판 금액을 넣으면 청구액을 계산합니다", taxPlus: "++ 별도 매장 (봉사료·부가세 추가)",
      chFixedMart: "마트·편의점 정찰", chFixedTicket: "매표소 정찰", chFixedMenu: "메뉴판 정찰",
      chMeter: "미터·흥정", chHaggle: "시장·흥정 가능",
      allCities: "도시 전체",
      mapOpen: "지도", mapClose: "목록",
      mapHint: "도시를 눌러 보기 · 두 손가락으로 확대",
      metricAir: "공항→시내", metricMeal: "한 끼 식사", metricBigmac: "빅맥", metricCoffee: "커피 한 잔",
      metricNote: "정상 범위와 내 통화 환산",
      items: "개 품목", itemsShort: "개",
      regions: { all: "전체", asia: "아시아", europe: "유럽", mena: "중동", americas: "미주·대양주" },
      regionsTop: "인기 12",
      popular: "한국인이 많이 가는 곳",
      tipsTitle: "현지 팁",
      tipsSub: "입국·숙소·유흥·쇼핑·세일까지 한 장에",
      tipsJump: "현지 팁 · 입국 · 숙소 · 쇼핑 한눈에",
      tipEntry: "출발 전 · 입국 필수",
      tipStay: "숙소는 이 동네",
      tipNight: "저녁·야경·유흥",
      tipShop: "쇼핑·아울렛",
      tipSale: "세일 시즌",
      tipPractical: "돈·유심·입장권 실전 팁",
      tipSee: "보기",
      scamHead: "이 도시 주요 스캠",
      scamMore: "더 보기",
      scamLess: "접기",
      scamAll: "전체 수법 보기",
      offlineTitle: "데이터 없이 보기",
      offlineSub: "저장한 도시는 비행기 모드에서도 열립니다",
      offlineCached: "지금 오프라인으로 저장된 도시",
      offlineNone: "아직 저장된 도시가 없습니다",
      offlineSave: (n) => `${n}개 도시 전부 저장`,
      offlineSaving: "저장 중…",
      offlineDone: "수록 완료",
      offlineNeed: "와이파이에서 한 번만 눌러 두세요",
      offlineSize: (n, kb) => `${n}개 도시 · 약 ${(kb >= 1024 ? (kb / 1024).toFixed(1) + "MB" : kb + "KB")}`,
      offStored: (n, total, failed) => failed ? `${n}/${total} 저장됨 (${failed}개 실패)` : `${n}/${total} 저장됨`,
      iconNote: "전용 사진이 없는 품목은 종류 아이콘으로 표시합니다",
      open: "열기", go: "바로 열기",
      cityGuide: "현지 실전 정보",
      gAir: "공항→시내", gTip: "팁·자릿세", gCash: "결제·현금", gFx: "환전", gTrap: "물값·주의",
      all: "전체", scamOnly: "🚨 바가지 주의만",
      searchIn: "이 도시에서 검색 (예: 망고)",
      fair: "정상", negotiable: "깎으면 OK", rip: "바가지",
      negoBand: "흥정·조건 확인",
      judgeCond: "정상 범위는 조건에 따라 달라집니다. 같은 조건인지 먼저 확인하세요.",
      judgeCondBy: {
        taxi: "정상 범위는 거리·차량·톨비·시간대에 따라 달라집니다. 같은 구간·같은 조건인지 먼저 확인하세요.",
        dining: "정상 범위는 1인분 양·노점/식당 여부·곁들임에 따라 달라집니다. 같은 메뉴·같은 양인지 먼저 확인하세요.",
        gift: "정상 범위는 재질·크기·파는 곳(시장/상점)에 따라 달라집니다. 같은 물건인지 먼저 확인하세요.",
        ticket: "정상 범위는 성인/아동·시간대·공식/리셀 여부에 따라 달라집니다. 공식 가격인지 확인하세요.",
        fruit: "정상 범위는 중량·계절·포장 단위에 따라 달라집니다. 1kg·1개 기준인지 확인하세요.",
        mart: "정상 범위는 용량·포장 단위·매장 종류에 따라 달라집니다. 같은 용량인지 확인하세요.",
        transit: "정상 범위는 구간·환승·시간대에 따라 달라집니다. 톨비·차량 요금이 아니라 표 값인지 확인하세요.",
        luggage: "정상 범위는 보관 시간·캐리어 크기·장소에 따라 달라집니다. 시간당인지 하루인지 확인하세요.",
      },
      fairTop: "정상 상한", caution: "흥정 시작", ripShort: "바가지",
      pricePh: "부른 값", verdictIdle: "부른 값을 넣으면 바로 판정해요",
      payFair: "그대로 내도 됩니다", payNego: "정상 상한까지 깎아보세요", payRip: "이 값이면 사지 마세요",
      fairRange: "정상 시세", sayIt: "이렇게 말하세요", showIt: "상대에게 보여주기", receiptCta: "오늘 쓴 돈 남기기 — 영수증 카드",
      sayHint: "카드를 눌러 크게 보여주기",
      showVendor: "기사·상인에게 보여주기",
      tip: "팁", sources: "출처·기준일", whereBuy: "어디서 살까", howRide: "어떻게 탈까",
      reports: "내 가격 메모", noReports: "아직 적어 둔 가격이 없습니다. 이 기기에만 저장됩니다.", report: "가격 메모", reportShort: "메모",
      reportTitle: "가격 제보", reportPrice: "내가 낸 값", place: "장소 유형", placeName: "세부 장소명 (선택)",
      unit: "수량·단위", situation: "상황", memo: "한 줄 메모 (선택)",
      memoPh: "예: 카드 단말기에서 원화 눌렀음 / 흥정하니 절반으로 내림", submit: "제보 남기기",
      saved: "제보를 저장했습니다", needPrice: "금액을 입력하세요", newItem: "목록에 없는 품목 제보",
      newItemName: "품목 이름", newItemCat: "분류", mine: "내 제보",
      places: { airport: "공항", sight: "관광지 앞", street: "야시장·노점", market: "로컬 시장", mart: "마트·편의점", restaurant: "식당·카페" },
      units: ["1개", "1kg", "1인", "편도 1회", "1병", "1시간"],
      tags: { fair: "🟢 정가", nego: "🟡 흥정 성공", rip: "🔴 바가지", scam: "⚠️ 스캠 주의" },
      tagShort: { fair: "🟢 정가", nego: "🟡 흥정", rip: "🔴 바가지", scam: "⚠️ 스캠" },
      emptyRepTitle: "아직 가격 메모가 없어요", emptyRepSub: "이 값에 샀다면 이 기기에만 적어 두세요.", reportNow: "메모 남기기",
      cardTitle: "카드 결제, 현지통화로?",
      cardSub: "카드 단말기에 원화(KRW)로 뜨면 얼마나 더 내는지 3초에 계산",
      cardLocal: "결제 금액 (현지 통화)", cardCharged: "카드에 찍힌 금액 (내 통화)",
      cardFair: "오늘 환율로는", cardExtra: "더 내는 돈", cardRate: "단말기가 쓴 환율", cardRateNormal: "오늘 환율",
      cardGood: "정상 범위", cardOk: "카드 수수료 범위", cardBad: "단말기 수수료 (손해)",cardRip: "바가지 수준",
      cardTip: "카드 단말기에 내 통화 버튼이 보이면 꼭 현지 통화를 누르세요.",
      cardSteps: "카드사 앱에서 ‘해외 원화결제 차단’을 켜 두면 강제로 원화 결제되는 것도 막힙니다.",
      cardEmpty: "현지 통화 금액과 실제 청구 원화를 넣으면 수수료율이 계산됩니다", cardCity: "결제한 도시", cardOpen: "계산하기",
      cardShot: "결제 직후 카드사 앱 알림과 차이가 크면 영수증·단말기 화면을 찍어두세요.",
      offline: "이 도시 저장", offlineDone: "저장했습니다 · 오프라인에서 열립니다", save: "저장",
      safety: "이 도시에서 조심할 것", safetySub: "실제로 많이 당하는 수법과 대처",
      safetyGear: "이 수법엔 이게 도움돼요",
      gear: "함께 챙기면 좋은 것", gearSub: "현지 수법에 맞춘 실전 장비",
      amazonSee: "Amazon에서 보기", coupangSee: "쿠팡에서 보기",
      aff: "제휴 링크 · 수수료를 받을 수 있습니다. 가격은 판매처에서 확인하세요.",
      official: "공식 예매처", officialSub: "리셀·스킵더라인은 공식이 아닙니다.",
      transfer: "정찰제 공항 픽업", transferSub: "호객·미터기 거부가 걱정되면 미리 고정가로", transferSee: "Klook에서 보기",
      esim: "도착 전 eSIM", esimSub: "공항 와이파이 인증 전에 데이터부터", esimSee: "Airalo에서 보기",
      back: "뒤로", fxLive: "실시간 환율", fxBase: "기준 환율", homeLabel: "내 나라", changeHome: "내 나라·통화",
      searchCity: "도시·음식 검색", noResult: "결과가 없습니다", allCitiesTitle: "도시 전체",
      more: "더 보기", reportFor: "제보", recentN: "최근 제보", median: "중앙값",
      low: "싸다", high: "비싸다", gaugeNote: "정상 범위 안이면 초록",
      refMid: "중간값", online: "온라인", cityLoadFail: "도시 정보를 불러오지 못했습니다",
      oneReport: "30초에 한 건만 제보할 수 있습니다", offWarn: "시세와 차이가 커서 ‘검증 대기’로만 기록됩니다. 중앙값·공식 시세에는 반영되지 않습니다.",
      savedUnverified: "시세와 차이가 커 ‘검증 대기’로만 기록했습니다",
      flagMsg: () => "이 기기에 저장된 내 메모입니다",
      verifiedNote: "검증 시세는 위 기준 고정", unverified: "내 메모", excluded: "내 메모", flagged: "내 메모",
      reportFake: "메모 지우기", noVerified: "내 가격 메모는 이 기기에만 저장됩니다 · 공유 DB 연동 예정",
      excludedN: (n) => `검증 대기·제외 ${n}건`, myReport: "내 제보",
      newItemPh: "예: 코코넛 아이스크림", placeNamePh: "예: 아속역 앞",
      guideShow: "자세히", guideHide: "접기",
      guideJump: "여행 가이드 · 준비부터 출국까지",
      guideTitle: "여행 가이드", guideSub: "준비부터 출국까지 한 번에",
      tgPrep: "준비", tgArrive: "도착", tgStay: "숙소", tgEat: "먹거리", tgPhoto: "야경",
      tgPlan: "동선", tgShop: "쇼핑", tgEmergency: "응급", tgDepart: "출국",
      guideNote: "2026년 12월 확인 기준입니다. 규정·요금은 바뀔 수 있으니 출발 전 공식 사이트에서 한 번 더 확인하세요.",
      guideEmpty: "이 갈래에 올린 내용이 아직 없습니다. 위의 다른 갈래를 보세요.",
      fixedBadge: "정찰제 · 게시 가격", fixedNote: "부르는 값이 아니라 게시된 가격입니다. 기준일과 단위를 확인하고, 아래 팁과 문장을 보세요.",
      showTitle: "현장 쇼카드", showSub: "주문·요청·응급 쇼카드",
      showTabOrder: "주문·요청", showTabHelp: "응급·연락", showJump: "현장 쇼카드 · 주문·응급",
      showGroupOrder: "식당·주문", showGroupAsk: "가격·택시·안내",
      orderHint: "카드를 누르면 한 문장씩 크게 열립니다",
      offerTitle: "다시 부를 가격", offerSub: "정상 상한 — 이 가격이면 정상",
      offerBtn: (m) => `${m}에 해 주세요 — 크게 보여주기`,
      dccBig: "원화 말고 현지 통화로 결제해 주세요", dccBigShow: "크게 보여주기",
      emgTitle: "응급 번호", emgHint: "탭하면 바로 걸립니다", consular: "영사콜센터 (24시간)",
      hotelTitle: "내 숙소 메모", hotelPh: "숙소 이름·주소 — 택시·경찰에 보여줄 메모", hotelSave: "저장", hotelSaved: "저장했습니다",
      hotelOffline: "이 기기에만 저장됩니다", showBigHint: "이 화면을 그대로 보여주세요",
      offFail: "이 브라우저 환경(시크릿 모드 등)에서는 오프라인 저장이 제한됩니다. 지금 저장한 도시는 이번 화면에서만 열립니다.",
      copyNum: "복사", copied: "번호를 복사했습니다", copyFail: "번호를 복사하지 못했습니다",
      offSummary: (ok, n) => `${n}개 중 ${ok}개 저장`, offFailList: (n, names) => `${n}개 실패: ${names}`,
      offFailNet: "연결 실패", offFailStore: "저장 공간",
    },
    en: {
      kicker: "2026 travel prices · overcharge check",
      heroTitle: "Are you getting ripped off?",
      heroSub: "Taxis, street food, markets — check real local prices in 3 sec.",
      facts: (n, c) => `${c} cities · ${n.toLocaleString("en-US")} items`,
      searchPh: "Search city, food, taxi, spots",
      pickTitle: "Where to?",
      pickSub: "Pick a city to see airport transfer, one meal and Big Mac prices first",
      qbSearch: "Search", qbCard: "Card", qbOffline: "Offline", qbGuide: "Guide", qbScam: "Scams",
      qbCheck: "Checklist", qbComm: "Community", qbSet: "Settings",
      qbCheckAria: "Open the country packing checklist", qbCommAria: "Open the city community board", qbSetAria: "Open settings",
      qbSearchAria: "Search cities and items", qbCardAria: "Open the card payment calculator", qbOfflineAria: "Open offline saving",
      qbGuideAria: "Open this city travel guide", qbScamAria: "Show only overpriced items in this city",
      priceNote: "Prices come from 2026 public tariffs and local price data, not field surveys. Use the verdict as leverage, not a guarantee.",
      allCities: "All cities",
      mapOpen: "Map", mapClose: "List",
      mapHint: "Tap a city · pinch to zoom",
      metricAir: "Airport → city", metricMeal: "One meal", metricBigmac: "Big Mac", metricCoffee: "Coffee",
      metricNote: "Midpoint of the fair range, in your currency",
      items: "items", itemsShort: "",
      regions: { all: "All", asia: "Asia", europe: "Europe", mena: "Middle East", americas: "Americas · Oceania" },
      regionsTop: "Top 12",
      popular: "Most popular",
      tipsTitle: "Local tips",
      tipsSub: "Entry, stays, nightlife, shopping and sales in one place",
      tipsJump: "Local tips · entry · stays · shopping",
      tipEntry: "Before you fly · entry rules",
      tipStay: "Where to stay",
      tipNight: "Evening, views, nightlife",
      tipShop: "Shopping and outlets",
      tipSale: "Sale seasons",
      tipPractical: "Money, SIM, tickets",
      tipSee: "Open",
      scamHead: "Main scams in this city",
      scamMore: "more",
      scamLess: "Show less",
      scamAll: "All methods and gear",
      offlineTitle: "Use it without data",
      offlineSub: "Saved cities open in airplane mode",
      offlineCached: "Cities saved offline",
      offlineNone: "No city saved yet",
      offlineSave: (n) => `Save all ${n} cities`,
      offlineSaving: "Saving…",
      offlineDone: "Saved",
      offlineNeed: "Tap once on Wi-Fi and you are set",
      offlineSize: (n, kb) => `${n} cities · about ${(kb >= 1024 ? (kb / 1024).toFixed(1) + "MB" : kb + "KB")}`,
      offStored: (n, total, failed) => failed ? `${n}/${total} saved (${failed} failed)` : `${n}/${total} saved`,
      iconNote: "Items without a matching photo show a type icon",
      open: "Open", go: "Open",
      cityGuide: "Practical notes",
      gAir: "Airport → city", gTip: "Tipping", gCash: "Card & cash", gFx: "Money exchange", gTrap: "Water & traps",
      all: "All", scamOnly: "🚨 Overcharge only",
      searchIn: "Search in this city (e.g. mango)",
      fair: "Fair", negotiable: "Bargain", rip: "Overcharged",
      negoBand: "Haggle / check terms",
      judgeCond: "The fair range depends on conditions. Check that the quote is for the same thing.",
      judgeCondBy: {
        taxi: "The fair range depends on distance, vehicle, tolls and time of day. Check it is the same route and conditions.",
        dining: "The fair range depends on portion size, stall vs restaurant, and sides. Check it is the same dish and size.",
        gift: "The fair range depends on material, size and where it is sold (market or shop). Check it is the same item.",
        ticket: "The fair range depends on adult/child, time slot and official vs resold tickets. Check it is the official price.",
        fruit: "The fair range depends on weight, season and pack size. Check it is per kilo or per piece.",
        mart: "The fair range depends on volume, pack size and store type. Check it is the same size.",
        transit: "The range depends on distance, transfers and time of day — check this is a ticket price, not a toll or a car fare.",
        luggage: "The range depends on hours, case size and place — check whether it is per hour or per day.",
      },
      fairTop: "Fair top", caution: "Bargain line", ripShort: "Overcharged",
      pricePh: "Quoted price", verdictIdle: "Type a price to judge it",
      payFair: "Pay it — this is normal", payNego: "Counter down to the fair top", payRip: "Don’t pay this price",
      fairRange: "Fair range", sayIt: "Say it like this", showIt: "Show this to them", receiptCta: "Keep today's spend — receipt card",
      sayHint: "Tap a card to enlarge",
      showVendor: "Show the driver / vendor",
      tip: "Tip", sources: "Sources & check date", whereBuy: "Where to buy", howRide: "How to ride",
      reports: "My price notes", noReports: "No notes yet — they stay on this device.", report: "Add a price note", reportShort: "Note",
      reportTitle: "Report a price", reportPrice: "What you paid", place: "Place type", placeName: "Place name (optional)",
      unit: "Quantity", situation: "Situation", memo: "One-line note (optional)",
      memoPh: "e.g. terminal pushed home currency / halved after bargaining", submit: "Submit report",
      saved: "Report saved", needPrice: "Enter an amount", newItem: "Report an item not listed",
      newItemName: "Item name", newItemCat: "Category", mine: "My report",
      places: { airport: "Airport", sight: "At a sight", street: "Night market / stall", market: "Local market", mart: "Mart / convenience", restaurant: "Restaurant / cafe" },
      units: ["1 pc", "1 kg", "per person", "one way", "1 bottle", "1 hour"],
      tags: { fair: "🟢 Fair", nego: "🟡 Bargained", rip: "🔴 Overcharged", scam: "⚠️ Scam" },
      tagShort: { fair: "🟢 Fair", nego: "🟡 Bargained", rip: "🔴 Overcharged", scam: "⚠️ Scam" },
      emptyRepTitle: "No price notes yet", emptyRepSub: "Paid something here? Note it for yourself.", reportNow: "Add a note",
      cardTitle: "Card payment: local or home?",
      cardSub: "See in three seconds what you lose when the terminal charges your home currency",
      cardLocal: "Local amount", cardCharged: "Charged in your currency",
      cardFair: "At today's rate", cardExtra: "Extra you pay", cardRate: "Terminal's rate", cardRateNormal: "Today's rate",
      cardGood: "Normal", cardOk: "Card fee range", cardBad: "Terminal markup (loss)", cardRip: "Overcharged",
      cardTip: "If the terminal offers to charge your home currency, always press the local currency.",
      cardSteps: "Turn on ‘block home-currency billing’ in your card app to stop forced conversion.",
      cardEmpty: "Enter the local amount and the won your card was charged to see the markup", cardCity: "City you paid in", cardOpen: "Calculate",
      cardShot: "If your card app shows a very different won figure, photograph the receipt and the terminal screen.",
      offline: "Save this city", offlineDone: "Saved · opens offline", save: "Save",
      safety: "What to watch in this city", safetySub: "The scams that actually happen here",
      safetyGear: "Gear that answers this one",
      gear: "Worth packing", gearSub: "Practical gear for the scams you will meet",
      amazonSee: "View on Amazon", coupangSee: "View on Coupang",
      aff: "Affiliate link · we may earn a commission. Check the price at the seller.",
      official: "Official tickets", officialSub: "Resale and skip-the-line are not official.",
      transfer: "Fixed-price airport pickup", transferSub: "Skip the touts and lock the fare", transferSee: "View on Klook",
      esim: "eSIM before landing", esimSub: "Data before the airport Wi-Fi check", esimSee: "View on Airalo",
      back: "Back", fxLive: "Live FX", fxBase: "Base rate", homeLabel: "My country", changeHome: "Country & currency",
      searchCity: "Search city or food", noResult: "No results", allCitiesTitle: "All cities",
      more: "More", reportFor: "Report", recentN: "Recent reports", median: "median",
      low: "Cheap", high: "Pricey", gaugeNote: "Green is the normal range",
      refMid: "Midpoint", online: "Online", cityLoadFail: "Could not load this city",
      oneReport: "One report per 30 seconds", offWarn: "Far from the normal range. Saved as unverified only, never counted in the median.", savedUnverified: "Saved as unverified only",
      flagMsg: () => "Saved on this device",
      verifiedNote: "Verified range stays fixed above", unverified: "Unverified", excluded: "Excluded", flagged: "Flagged",
      reportFake: "Delete note", noVerified: "Notes stay on this device only · shared DB is planned",
      excludedN: (n) => `${n} unverified excluded`, myReport: "My report",
      newItemPh: "e.g. coconut ice cream", placeNamePh: "e.g. outside Asok station",
      guideShow: "More", guideHide: "Less",
      guideJump: "Travel guide · planning to departure",
      guideTitle: "Travel guide", guideSub: "everything from planning to departure",
      tgPrep: "Before", tgArrive: "Arrival", tgStay: "Stay", tgEat: "Eat", tgPhoto: "Night",
      tgPlan: "Route", tgShop: "Shop", tgEmergency: "Help", tgDepart: "Depart",
      guideNote: "Checked December 2026. Rules and fares change — confirm on the official site before you fly.",
      guideEmpty: "Nothing filed under this heading yet — see the other one above.",
      fixedBadge: "Fixed price · as posted", fixedNote: "A posted price, not a quote. Check the unit and the date; use the tip and phrase below.",
      showTitle: "Show cards", showSub: "Ordering, asking, help",
      showTabOrder: "Order & ask", showTabHelp: "Help & contacts", showJump: "Show cards · order & help",
      showGroupOrder: "Restaurant & ordering", showGroupAsk: "Price, taxi, asking",
      orderHint: "Tap a card to open one line full screen",
      offerTitle: "Your counter-offer", offerSub: "Fair top — normal at this price",
      offerBtn: (m) => `Ask ${m} — show it big`,
      dccBig: "Charge me in the local currency, not in won", dccBigShow: "Show it big",
      baseLine: "baseline", baseBigmac: "Big Mac", baseMeal: "meal", baseAirport: "airport", baseFxLive: "live rate", baseFxBase: "ref rate",
      hbLive: "live", hbEdit: "Change",
      sceneAll: "All", sceneArrival: "Just landed", sceneMarket: "Market", sceneDining: "Dining", scenePay: "Card & ATM",
      sceneShort: { arrival: "Just landed", market: "Market", dining: "Dining", pay: "Card & ATM" },
      catShort: { all: "All", taxi: "Transit", fruit: "Fruit", dining: "Food", gift: "Gifts", ticket: "Tours", mart: "Marts" },
      ovScenes: "Right now", ovScenesSub: "Only what this moment needs", ovCats: "Browse by category",
      ovCatsSub: (n) => `${n} items · 6 categories`, ovItems: "", warnMore: "More", warnLess: "Less",
      filterClear: "Clear", capShort: "cap", scamListBtn: (n) => `${n} overcharge alerts`,
      subAll: "All",
      sceneShowCard: "Show card", sceneCardCheck: "DCC check",
      martAll: "All", martMeat: "Meat & fish", martDairy: "Dairy & eggs", martVeg: "Produce",
      martStaple: "Rice, noodles & bread", martDrink: "Drinks & snacks", martPantry: "Pantry & home",
      taxTitle: "Tax & tip calculator", taxSub: "What the menu price becomes with ++ and a tip", taxMenu: "Menu price",
      taxVat: "VAT", taxSvc: "Service", taxTip: "Tip", taxTotal: "Estimated bill", taxIncl: "included",
      taxSplit: "Split 2 ways (per person)",
      taxMath: "Quick maths", taxEmpty: "Enter the menu price to see the bill", taxPlus: "++ venue (service and VAT on top)",
      chFixedMart: "Fixed mart price", chFixedTicket: "Fixed ticket", chFixedMenu: "Fixed menu",
      chMeter: "Meter / haggle", chHaggle: "Market · haggle",
      homeTitle: "My country & currency",
      emgTitle: "Emergency numbers", emgHint: "Tap to call", consular: "Korean consular centre (24h)",
      hotelTitle: "My hotel note", hotelPh: "Hotel name and address — show a driver or the police", hotelSave: "Save", hotelSaved: "Saved",
      hotelOffline: "Stored on this device only", showBigHint: "Show this screen as it is",
      offFail: "This browser (private mode, for example) blocks offline saving. Cities saved now will only open in this session.",
      copyNum: "Copy", copied: "Number copied", copyFail: "Could not copy the number",
      offSummary: (ok, n) => `${ok} of ${n} saved`, offFailList: (n, names) => `${n} failed: ${names}`,
      offFailNet: "no connection", offFailStore: "storage",
    }
  };
  const t = (k) => I18N[state.lang][k];
  // a plain string is possible in old data; never index into it (that returned one letter)
  const L = (arr) => (typeof arr === "string" ? arr : ((arr && arr[state.lang === "ko" ? 0 : 1]) || (arr && arr[0]) || ""));
  // holiday and climate text is {ko,en}, not [ko,en]
  const LB = (o) => (o && typeof o === "object" && !Array.isArray(o)
    ? (o[state.lang === "ko" ? "ko" : "en"] || o.ko || o.en || "") : L(o));
  // A fixed character cut lands inside a word: the home guide showed "…시암·아속
  // 물 회…" and "…수완나품 공항철…". Cut at the last space instead (v11.9 P1).
  const clip = (s, n) => {
    const tx = String(s == null ? "" : s).replace(/\s+/g, " ").trim();
    if (tx.length <= n) return tx;
    const cut = tx.slice(0, n);
    const sp = cut.lastIndexOf(" ");
    return (sp > n * 0.5 ? cut.slice(0, sp) : cut).replace(/[.,;:·\-]$/, "") + "…";
  };

  const state = {
    lang: "ko", home: "KR", city: null, cat: "all", q: "", scamOnly: false,
    rates: Object.assign({}, FALLBACK_FX), fxLive: false, list: null, packs: {}, search: null,
    collapsed: {}, region: "all", mapOpen: false, scamAll: false, guideTab: "prep",
    scene: "all", sub: "all", warnOpen: false,
    chkCountry: null, commCity: null, commCat: "all", finger: null,
    view: "home", tier: "mid", priceTab: "budget", chapter: "arrive", spotAreas: [], spotKinds: [], spotZones: false, calcPeople: 1, calcDays: 3, calcTier: "mid", toolCity: null,
    splitPeople: 2, splitPct: 0, splitAmt: "",
  };
  const homeC = () => M.homeCountries.find(h => h.code === state.home) || M.homeCountries[0];
  const rate = (cur) => state.rates[cur] || FALLBACK_FX[cur] || 1;
  const conv = (amt, from, to) => (amt / rate(from)) * rate(to);

  /* ---------- format ---------- */
  function fmtNum(n, cur) {
    const v = Number(n) || 0;
    const dec = NO_DEC.has(cur) ? 0 : (v > 0 && v < 20 && Math.abs(v % 1) > 0.001 ? 1 : 0);
    return v.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }
  function money(n, sym, cur) { return sym + fmtNum(n, cur); }
  // A Big Mac is a real price, not a reference: 7.95 must not print as 8.0.
  const TWO_DEC = new Set(["USD", "EUR", "GBP", "SGD", "AED", "MXN", "TRY", "HKD", "CNY", "SAR",
    "PLN", "SEK", "NOK", "DKK", "CHF", "AUD", "CAD", "NZD", "BRL", "MYR", "PHP", "MAD", "EGP", "INR", "THB", "TWD"]);
  function moneyExact(n, sym, cur) {
    const v = Number(n) || 0;
    if (TWO_DEC.has(cur) && Math.abs(v % 1) > 0.001) {
      return sym + v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
    }
    return money(v, sym, cur);
  }
  // iOS numeric keyboards give "12,5" in half of Europe and "1,200" means 1200.
  function numVal(raw) {
    let v = String(raw == null ? "" : raw).replace(/[^\d.,]/g, "");
    if (v.includes(",") && v.includes(".")) v = v.replace(/,/g, "");
    else if (v.includes(",")) {
      const parts = v.split(",");
      if (parts.length === 2 && parts[1].length <= 2) v = parts[0] + "." + parts[1];
      else v = v.replace(/,/g, "");
    }
    const dots = v.split(".");
    if (dots.length > 2) v = dots.shift() + "." + dots.join("");
    return parseFloat(v);
  }
  // VND/IDR/HUF/CLP run into the millions; a compact "k" keeps the range from
  // being clipped on a 360px row ("₫50,000–75,..." was the v4.4.6 bug).
  const BIG_CUR = { VND: 1, IDR: 1, HUF: 1, CLP: 1 };
  function shortNum(n, cur) {
    if (!BIG_CUR[cur] || n < 10000) return fmtNum(n, cur);
    const k = Math.round(n / 1000);
    return fmtNum(k, cur) + "k";
  }
  function range(it, c) {
    const [a, b] = it.f.map(Number);
    // v11.6: a free sight is not “¥0 · about ₩1”. A zero lower bound reads as a
    // ceiling, and a fully free row reads free.
    if (!(a > 0)) {
      if (!(b > 0)) return state.lang === "ko" ? "무료 (Free)" : "free";
      return "~" + money(b, c.sym, c.cur);
    }
    if (a === b) return money(a, c.sym, c.cur);
    return c.sym + shortNum(a, c.cur) + "–" + shortNum(b, c.cur);
  }
  // A fare band that starts at 0 is "some hotels are free", not "0원". The airport
  // tile used to print "버스 ¥0" for Shanghai, Milan and LA; a zero lower bound now
  // reads as the ceiling ("~¥24") and a fully free row reads "무료/free".
  function fareRange(f, sym, cur) {
    const a = Number(f && f[0]), b = Number(f && f[1]);
    if (a > 0) return range({ f: [a, b] }, { sym, cur });
    if (b > 0) return (state.lang === "ko" ? "~" : "up to ") + money(b, sym, cur);
    return state.lang === "ko" ? "무료" : "free";
  }
  function fareFrom(f, sym, cur) {
    const a = Number(f && f[0]), b = Number(f && f[1]);
    if (a > 0) return money(a, sym, cur);
    if (b > 0) return "~" + money(b, sym, cur);
    return state.lang === "ko" ? "무료" : "free";
  }
  // A converted amount is a reference, not an invoice. Round it so a city card
  // reads "약 1,800원" instead of "₩1,770" — the exact won digit is calculator noise.
  function ring(v, cur) {
    if (!isFinite(v) || v <= 0) return 0;
    if (NO_DEC.has(cur)) {
      if (v < 1000) return Math.max(1, Math.round(v / 10) * 10);
      if (v < 100000) return Math.round(v / 100) * 100;
      return Math.round(v / 1000) * 1000;
    }
    if (v < 10) return Math.round(v * 10) / 10;
    if (v < 1000) return Math.round(v);
    return Math.round(v / 10) * 10;
  }
  // v is already in the home currency. No "약" — a Big Mac has one price.
  function homePlain(v) {
    if (!(v > 0)) return "";
    const h = homeC();
    const n = ring(v, h.cur);
    const dec = NO_DEC.has(h.cur) ? 0 : (n < 10 ? 1 : 0);
    const txt = n.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return state.lang === "ko" && h.cur === "KRW" ? txt + "원" : h.sym + txt;
  }
  // v is already in the home currency.
  function homeLabel(v) {
    if (!(v > 0)) return "";
    const h = homeC();
    const n = ring(v, h.cur);
    const dec = NO_DEC.has(h.cur) ? 0 : (n < 10 ? 1 : 0);
    const txt = n.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    return state.lang === "ko" && h.cur === "KRW" ? "약 " + txt + "원" : "≈ " + h.sym + txt;
  }
  function homeAmtRange(a, b, fromCur) {
    const h = homeC();
    if (h.cur === fromCur) return "";
    // a free row has no home-currency number to show (v11.5 printed “약 1원”)
    if (!(Number(a) > 0)) {
      if (!(Number(b) > 0)) return "";
      const B = ring(conv(b, fromCur, h.cur), h.cur);
      const txt = B.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { maximumFractionDigits: 0 });
      return state.lang === "ko" && h.cur === "KRW" ? "~" + txt + "원" : "≤ " + h.sym + txt;
    }
    const A = ring(conv(a, fromCur, h.cur), h.cur), B = ring(conv(b, fromCur, h.cur), h.cur);
    const pre = state.lang === "ko" && h.cur === "KRW" ? ["약 ", "원"] : ["≈ " + h.sym, ""];
    const f = (v) => v.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { maximumFractionDigits: NO_DEC.has(h.cur) ? 0 : 1 });
    return A === B ? pre[0] + f(A) + pre[1] : pre[0] + f(A) + "–" + f(B) + pre[1];
  }
  function homeAmt(amt, cur) { return homeAmtRange(amt, amt, cur); }
  // One formatter for every range on screen: the item list, the hood row and the
  // judge sheet used to round/abbreviate differently (2,400 vs 2,300; 3.1만원 vs
  // 31,000원), so the same baht range read differently on two screens.
  function homeRange(it, cur) { return homeRangeShort(it, cur); }
  // v8.3: the row's second price line. "약 149,000–197,000원" ate half the price
  // column on a 375px screen; from 10,000원 it reads as "약 14.9만–19.7만원".
  function homeRangeShort(it, cur) {
    // zero-lower rows follow the same rule as range(): 무료 / ~upper bound
    if (!(Number(it.f[0]) > 0)) return homeAmtRange(it.f[0], it.f[1], cur);
    const h = homeC();
    if (h.cur === cur) return "";
    const A = ring(conv(it.f[0], cur, h.cur), h.cur), B = ring(conv(it.f[1], cur, h.cur), h.cur);
    // v11.8: one rule for the whole list — won with thousands separators. The old
    // switch to "3.1–4.3만원" above 10,000 printed two units in one column.
    if (h.cur === "KRW" && state.lang !== "ko" && A >= 10000 && B >= 10000) {
      const f = (v) => Math.round(v / 1000).toLocaleString("en-US");
      return "≈ ₩" + f(A) + (A === B ? "" : "–" + f(B)) + "k";
    }
    return homeAmtRange(it.f[0], it.f[1], cur);
  }
  function fmtDate(ts) {
    const d = new Date(ts), now = new Date();
    const days = Math.floor((now - d) / 86400000);
    if (days <= 0) return state.lang === "ko" ? "오늘" : "today";
    if (days === 1) return state.lang === "ko" ? "어제" : "yesterday";
    if (days < 30) return state.lang === "ko" ? days + "일 전" : days + "d ago";
    return d.toISOString().slice(0, 7).replace("-", ".");
  }
  const mid = (f) => (f[0] + f[1]) / 2;

  /* ---------- fx ---------- */
  async function loadFx() {
    const c = S.fx();
    if (c && Date.now() - c.ts < 6 * 3600e3) { Object.assign(state.rates, c.rates); state.fxLive = true; }
    try {
      const r = await fetch("https://open.er-api.com/v6/latest/USD", { cache: "no-store" });
      const j = await r.json();
      if (j && j.rates && j.rates.KRW) {
        Object.assign(state.rates, j.rates); state.fxLive = true; S.setFx({ ts: Date.now(), rates: j.rates });
        // The list and the tools sheet were painted with the fallback table; a
        // city whose currency is only in the live table kept the wrong number
        // for the whole session. Repaint whatever is on screen now.
        renderHomeBar(); renderCityPicker(); renderHeroFacts(); renderMapList();
        if (state.view === "map") renderMap();
        else if (state.view === "tools") renderTools();
        else if (state.view === "trip") renderTrip();
        else if (state.view === "home") { paintHomeLocal(); paintHomeVibe(); }
        else if (state.view === "prices" && state.city && state.packs[state.city]) renderPrices(state.packs[state.city]);
        else if (state.view === "hood" && state.city && state.hoodArea && state.packs[state.city]) { const m = state.list.find(c => c.slug === state.city); if (m) renderHood(m, state.packs[state.city], state.hoodArea); }
        else if (state.view === "hub" && state.city) { const m = state.list.find(c => c.slug === state.city); if (m) renderHub(m); }
      }
    } catch (e) { }
  }

  // The home currency follows the language until the traveller picks one in the
  // Change sheet. An English reader used to land on a KR KRW baseline while every
  // page around them quoted dollars.
  function applyLangHome(lang) {
    if (S.prefs().homeSet) return;
    const def = lang === "ko" ? "KR" : "US";
    const saved = S.home();
    // a third currency (EUR, JPY…) can only have been chosen on purpose
    if (saved && saved !== "KR" && saved !== "US" && saved !== def) return;
    state.home = def;
  }

  /* ---------- boot ---------- */
  async function boot() {
    S.setPref("seen", 1);
    const sl = S.lang();
    state.lang = sl || ((navigator.language || "").toLowerCase().startsWith("ko") ? "ko" : "en");
    state.home = S.home() || (state.lang === "ko" ? "KR" : "US");
    applyLangHome(state.lang);
    document.documentElement.lang = state.lang;
    applyTheme(S.prefs().theme === "dark" ? "dark" : "light");
    syncLangButtons();
    syncHomePill();
    loadFx();
    try {
      const r = await fetch("data/citylist.json", { cache: "no-cache" });
      state.list = await r.json(); S.setCitylist(state.list);
    } catch (e) { state.list = S.citylist() || []; }
    await loadV9();
    // offline packs live in IndexedDB now: read them into the session cache before
    // any screen counts what is stored (trip, offline sheet)
    try { if (S.initPacks) await S.initPacks(); } catch (e) { }
    const total = $("#heroTotal"); if (total && state.list) total.textContent = state.list.reduce((a, c) => a + c.count, 0);
    renderHome();
    route();
    window.addEventListener("hashchange", route);
    window.addEventListener("online", () => toast(t("online")));
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").then((reg) => {
        reg.update().catch(() => { });
        // Only an update of an already-controlled page gets the banner; the first
        // install must not pop "a new version is ready".
        const wasControlled = !!navigator.serviceWorker.controller;
        let offered = false;
        navigator.serviceWorker.addEventListener("controllerchange", () => {
          if (!wasControlled || offered) return; offered = true;
          if (!document.querySelector(".update-bar")) {
            const bar = document.createElement("div");
            bar.className = "update-bar";
            bar.innerHTML = `<span>${state.lang === "ko" ? "새 버전이 준비됐어요" : "A new version is ready"}</span><button type="button">${state.lang === "ko" ? "새로고침" : "Refresh"}</button>`;
            bar.querySelector("button").onclick = () => location.reload();
            document.body.appendChild(bar);
          }
        });
      }).catch(() => { });
    }
  }

  function syncLangButtons() {
    $$("#langSw button").forEach(b => b.classList.toggle("on", b.dataset.lang === state.lang));
    renderFoot();
    document.title = state.lang === "ko"
      ? "LocalVible — 혹시 지금 바가지? 2026 해외여행 물가 & 현지 바이블"
      : "LocalVible — The Local Travel Bible: real local prices in three seconds";
  }

  /* ======================================================================
     v9 — one screen, one question: home → city hub → prices · tips · spots,
     plus field tools, my trip and a five-tab bar.
     ====================================================================== */

  /* ---------- derived city layer (data/v9.json, built by build_v9.py) ---------- */
  const V9 = { data: null };
  async function loadV9() {
    if (V9.data) return V9.data;
    try {
      const r = await fetch("data/v9.json", { cache: "no-cache" });
      V9.data = await r.json();
    } catch (e) {
      V9.data = { cities: {}, countries: {}, updated: "" };
    }
    return V9.data;
  }
  const v9City = (slug) => (V9.data && V9.data.cities[slug]) || null;
  function v9HomeEntry() {
    if (!V9.data || !state.list) return null;
    const h = homeC();
    const hit = state.list.find(c => c.country && c.country[1] === h.name[1]);
    return hit ? (V9.data.countries[hit.countrySlug] || null) : null;
  }
  function updatedTxt() {
    const d = (V9.data && V9.data.updated) || "2026-12-01";
    return state.lang === "ko" ? d.replace(/-/g, ".") : d;
  }
  const TIER = { budget: ["알뜰", "Budget"], mid: ["중간", "Mid"], luxury: ["고급", "Luxury"] };
  const TIER_ORDER = ["budget", "mid", "luxury"];
  const BLABEL = {
    street: ["길거리·로컬 3끼", "3 street meals"],
    local: ["로컬 식당 3끼", "3 local meals"],
    good: ["맛집 3끼", "3 good meals"],
    transit: ["대중교통 2회", "2 transit rides"],
    taxi: ["택시 5km 2회", "2 taxi rides (5km)"],
    coffee: ["커피 1잔", "1 coffee"],
    water: ["생수 1병", "1 bottle of water"],
    attraction: ["입장료 1곳", "1 attraction"],
  };
  const BENCH = [
    ["meal_local", "로컬 한 끼", "Local meal"],
    ["meal_good", "맛집 한 끼", "Good meal"],
    ["coffee", "커피", "Coffee"],
    ["water", "생수 500ml", "Water 500ml"],
    ["transit", "대중교통 1회", "Transit ride"],
    ["taxi5", "택시 5km", "Taxi 5km"],
    ["attraction", "관광지 입장료", "Attraction entry"],
  ];
  const ratioTone = (r) => (!isFinite(r) || r <= 0 ? "mid" : r <= 0.85 ? "good" : r >= 1.15 ? "bad" : "mid");
  function ratioTxt(r) {
    const ko = state.lang === "ko";
    if (!isFinite(r) || r <= 0) return "";
    if (r >= 0.85 && r <= 1.15) return ko ? "거의 같아요" : "about the same";
    if (r < 1) return ko ? `약 ${Math.round((1 - r) * 100)}% 싸요` : `about ${Math.round((1 - r) * 100)}% cheaper`;
    return ko ? `약 ${r.toFixed(1)}배 비싸요` : `about ${r.toFixed(1)}x pricier`;
  }
  function baseMoney(v, cur) {
    const h = homeC();
    const n = fmtNum(ring(v, cur), cur);
    return state.lang === "ko" && cur === "KRW" ? n + "원" : h.sym + n;
  }
  function fxLine(cur) {
    const h = homeC();
    if (cur === h.cur) return "";
    // VND/IDR are worth so little per unit that "1 VND = 0원" says nothing;
    // step up to a unit whose home value is readable (1,000 VND = 51원).
    let unit = 1, v = conv(unit, cur, h.cur);
    while (v < 20 && unit < 1e9) { unit *= 10; v = conv(unit, cur, h.cur); }
    v = v < 100 ? Math.round(v * 10) / 10 : Math.round(v);
    return `${fmtNum(unit, cur)} ${cur} = ${fmtNum(v, h.cur)} ${h.cur}`;
  }
  function budgetOf(slug, tier) {
    const v = v9City(slug);
    return v && v.budgets[tier] ? v.budgets[tier] : null;
  }
  function countryToSlug() {
    const h = homeC();
    const hit = state.list && state.list.find(c => c.country && c.country[1] === h.name[1]);
    return hit ? hit.countrySlug : null;
  }

  /* ---------- trip dates & seasonal briefing (v10.5) ----------
     One date range kept on the device. Without it every screen is exactly the
     v10.4 screen; with it, three places open — the home date chip, the third
     line of each city card, and the hub briefing. Dates are judged in each
     city's own timezone, never the phone's, so "today" cannot drift a day. */
  const TRIP_K = "trip";
  const SEASON = { data: null, loading: null };
  const FCACHE = new Map();
  const isoDay = (n) => new Date(n).toISOString().slice(0, 10);
  const dayNum = (iso) => { const p = String(iso).split("-").map(Number); return Date.UTC(p[0], p[1] - 1, p[2]); };
  const addDays = (iso, n) => isoDay(dayNum(iso) + n * 86400000);
  const spanDays = (a, b) => Math.max(0, Math.round((dayNum(b) - dayNum(a)) / 86400000) + 1);
  const validIso = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s || ""));
  const mmdd = (iso) => (validIso(iso) ? iso.slice(5).replace("-", ".") : "");
  function todayIn(tz) {
    try {
      const p = new Intl.DateTimeFormat("en-US", { timeZone: tz || "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
      const g = (k) => (p.find(x => x.type === k) || {}).value;
      return `${g("year")}-${g("month")}-${g("day")}`;
    } catch (e) { return isoDay(Date.now()); }
  }
  function tripGet() {
    try {
      const v = JSON.parse(localStorage.getItem(TRIP_K) || "null");
      if (v && validIso(v.start) && validIso(v.end) && v.start <= v.end) return v;
    } catch (e) { /* storage off */ }
    return null;
  }
  function tripSave(v) {
    try { if (v) localStorage.setItem(TRIP_K, JSON.stringify(v)); else localStorage.removeItem(TRIP_K); } catch (e) { /* private mode */ }
  }
  function tripRangeTxt(t) {
    if (!t) return "";
    const a = mmdd(t.start), b = mmdd(t.end);
    return a.slice(0, 2) === b.slice(0, 2) ? `${a}–${b.slice(3)}` : `${a}–${b}`;
  }
  const tripNow = (cs) => {
    const t = tripGet(); if (!t) return false;
    const today = todayIn((cs && cs.tz) || "Asia/Seoul");
    return t.start <= today && today <= t.end;
  };
  function tripLabel(ko, slug) {
    const t = tripGet(); if (!t) return ko ? "📅 날짜" : "📅 Dates";
    if (tripNow(slug ? seasonCity(slug) : null)) return ko ? "📅 지금 여행 중" : "📅 Travelling now";
    return "📅 " + tripRangeTxt(t);
  }
  async function loadSeason() {
    if (SEASON.data) return SEASON.data;
    if (!SEASON.loading) SEASON.loading = fetch("data/seasonal_alerts.json", { cache: "no-cache" })
      .then(r => r.json()).then(j => { SEASON.data = j; return j; }).catch(() => null);
    return SEASON.loading;
  }
  const seasonCity = (slug) => (SEASON.data && SEASON.data.cities && SEASON.data.cities[slug]) || null;
  function climateOf(cs, start, end) {
    if (!cs || !cs.climate || !cs.climate.months) return null;
    const n = spanDays(start, end); if (!n) return null;
    let lo = 0, hi = 0, rain = 0, got = 0;
    for (let i = 0; i < n; i++) {
      const iso = addDays(start, i), m = +iso.slice(5, 7);
      const row = cs.climate.months[m - 1]; if (!row) continue;
      const len = new Date(Date.UTC(+iso.slice(0, 4), m, 0)).getUTCDate();
      lo += row.lo; hi += row.hi; rain += (row.rain_days || 0) / len; got++;
    }
    if (!got) return null;
    return { lo: Math.round(lo / got), hi: Math.round(hi / got), rain: Math.round(rain), days: n };
  }
  // A holiday is in the window if one of its real dates falls inside it, if one
  // of its spans overlaps, or — for fixed annual holidays without a listed date —
  // if its month is in the window. Lunar items are never guessed.
  function holidayHits(cs, start, end) {
    if (!cs || !cs.holidays) return [];
    const months = new Set(), years = new Set();
    const n = Math.min(spanDays(start, end), 62);
    for (let i = 0; i < n; i++) { const iso = addDays(start, i); months.add(+iso.slice(5, 7)); years.add(iso.slice(0, 4)); }
    const out = [];
    cs.holidays.forEach(h => {
      let date = null, ok = false;
      (h.dates || []).forEach(d => { if (!ok && d >= start && d <= end) { ok = true; date = d; } });
      (h.spans || []).forEach(sp => { if (!ok && sp.start <= end && sp.end >= start) { ok = true; date = sp.start < start ? start : sp.start; } });
      // A month-only fallback is for holidays whose dated list has no entry in
      // this year; otherwise a Dec 5 holiday would show up in a Dec 24 window.
      const datedThisYear = (h.dates || []).some(d => years.has(String(d).slice(0, 4)));
      if (!ok && !datedThisYear && h.month && months.has(h.month) && (h.recurring === "fixed" || h.recurring === "annual")) ok = true;
      if (ok) out.push({ h, date });
    });
    return out.sort((a, b) => String(a.date || "9999").localeCompare(String(b.date || "9999")));
  }
  function patternHits(cs, iso) {
    if (!cs || !cs.patterns) return [];
    const wd = ((new Date(dayNum(iso)).getUTCDay() + 6) % 7) + 1;
    const m = +iso.slice(5, 7);
    return cs.patterns.filter(p => {
      const w = p.weekdays || [], ms = p.months || [];
      if (!w.length && !ms.length) return false;
      if (w.length && !w.includes(wd)) return false;
      if (ms.length && !ms.includes(m)) return false;
      return true;
    });
  }
  // The card line needs a subject: "12.31 혼잡" does not say what is crowded.
  // Each word names the thing that changes, not just the impact.
  const IMPACT_WORD = {
    closed: ["관공서 휴무", "offices shut"], shop_closed: ["상점 휴무", "shops shut"],
    some_closed: ["일부 상점 휴무", "some shops shut"],
    attractions_closed: ["관광지 휴무", "sights shut"], early_close: ["조기 마감", "early close"],
    alcohol_ban: ["주류 판매 중단", "no alcohol"], crowded: ["시내 혼잡", "crowds in town"],
    price_up: ["요금 인상", "prices up"], transport_busy: ["교통 혼잡", "transit busy"],
    traffic_control: ["도로 통제", "road closed"], book_ahead: ["예약 필수", "book ahead"],
    quiet: ["한산", "quiet"], rain: ["비", "rain"], heat: ["더위", "heat"],
  };
  const IMPACT_ORDER = ["closed", "shop_closed", "attractions_closed", "some_closed", "alcohol_ban", "early_close", "traffic_control", "transport_busy", "crowded", "book_ahead", "price_up", "heat", "rain", "quiet"];
  function warnWord(h, ko) {
    // A card line is 15 characters: say the thing that changes the day first —
    // closed beats crowded, and an alcohol ban is the reason you cannot buy wine.
    const hit = IMPACT_ORDER.find(k => (h.impact || []).includes(k) && IMPACT_WORD[k]);
    return hit ? IMPACT_WORD[hit][ko ? 0 : 1] : (ko ? "주의" : "note");
  }
  function shortName(name, ko, max) {
    // Holiday names are {ko,en}; spot names are [ko,en]. Accept both.
    let s = "";
    if (name && typeof name === "object" && !Array.isArray(name)) s = (ko ? name.ko : name.en) || name.ko || name.en || "";
    else if (Array.isArray(name)) s = (ko ? name[0] : name[1]) || name[0] || "";
    else s = String(name || "");
    s = s.replace(/\([^)]*\)/g, "").split("·")[0].trim();
    return s.length > max ? s.slice(0, max) : s;
  }
  /* The city card's third line is two tokens: the local meal price the app
     promises, then one thing about the dates — a closure, else a festival,
     else the temperature. On a 144px card the full "⚠ 12.31 혼잡 · 22~31°"
     plus a meal price does not fit at a readable size, so the alert keeps its
     reason and date and the temperature waits for the weather case. */
  function seasonLine(slug, t, ko) {
    const cs = seasonCity(slug); if (!cs || !t) return null;
    const today = todayIn(cs.tz);
    const now = t.start <= today && today <= t.end;
    const hits = now ? holidayHits(cs, today, today) : holidayHits(cs, t.start, t.end);
    const cl = climateOf(cs, t.start, t.end);
    const temp = cl ? `${cl.lo}~${cl.hi}°` : "";
    // Only real dated holidays go on the card: a weekly/seasonal habit needs the
    // whole sentence to make sense, so it stays in the hub briefing instead of
    // being cut to six characters here.
    const warns = hits.filter(x => x.h.type !== "festival" && (x.h.severity === "high" || x.h.severity === "medium"));
    const fests = hits.filter(x => x.h.type === "festival");
    if (warns.length) {
      const w = warns[0];
      const word = warnWord(w.h, ko);
      const when = now ? (ko ? "오늘 " : "today ") : (w.date ? mmdd(w.date) + " " : "");
      return { tone: "warn", icon: "⚠", text: `${when}${word}`, temp };
    }
    if (fests.length) {
      const when = now ? (ko ? "오늘 " : "today ") : (fests[0].date ? mmdd(fests[0].date) + " " : "");
      return { tone: "fest", icon: "🎉", text: `${when}${shortName(fests[0].h.name, ko, ko ? 5 : 12)}`, temp };
    }
    if (cl) return { tone: "wx", icon: "☀", text: temp, temp };
    return null;
  }

  /* ---------- 16-day live forecast, climatology as the floor ---------- */
  async function forecastFor(cs, start, end) {
    if (!cs) return null;
    const key = cs.slug + "|" + start + "|" + end;
    if (FCACHE.has(key)) return FCACHE.get(key);
    // Open-Meteo serves today…today+14. v11.5 clamped to +15, so any window whose
    // last day fell on the boundary sent one out-of-range end_date and the whole
    // request came back 400 — a 16-day trip lost its live forecast entirely.
    const today = todayIn(cs.tz), horizon = addDays(today, 14);
    const s = start < today ? today : start;
    let e = end > horizon ? horizon : end;
    if (s > e) { FCACHE.set(key, null); return null; }
    const urlFor = (to) => "https://api.open-meteo.com/v1/forecast?latitude=" + cs.lat + "&longitude=" + cs.lng +
      "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=" + encodeURIComponent(cs.tz) +
      "&start_date=" + s + "&end_date=" + to;
    try {
      let j = null;
      // A device clock a day ahead of the API's own "today" can still trip the
      // range: step the end back instead of throwing the whole window away.
      for (let tries = 0; tries < 3; tries++) {
        const r = await fetch(urlFor(e), { cache: "no-store" });
        if (r.ok) { j = await r.json(); break; }
        if (r.status === 400 && e > s) { e = addDays(e, -1); continue; }
        throw new Error("http " + r.status);
      }
      if (!j) throw new Error("no forecast");
      const days = {};
      (j.daily && j.daily.time || []).forEach((d, i) => {
        days[d] = {
          hi: Math.round(j.daily.temperature_2m_max[i]),
          lo: Math.round(j.daily.temperature_2m_min[i]),
          rain: j.daily.precipitation_probability_max ? j.daily.precipitation_probability_max[i] : null,
        };
      });
      const out = Object.keys(days).length ? { days, from: s, to: e } : null;
      FCACHE.set(key, out); return out;
    } catch (e) { FCACHE.set(key, null); return null; }
  }
  function wxLine(cs, start, end, fc, ko) {
    const got = [];
    for (let i = 0; i < spanDays(start, end); i++) { const iso = addDays(start, i); if (fc && fc.days[iso]) got.push(fc.days[iso]); }
    if (got.length) {
      const lo = Math.round(got.reduce((a, d) => a + d.lo, 0) / got.length);
      const hi = Math.round(got.reduce((a, d) => a + d.hi, 0) / got.length);
      const wet = got.filter(d => d.rain != null && d.rain >= 50).length;
      const days = spanDays(start, end);
      const line = `${lo}~${hi}° · ${ko ? `비 ${wet}일/${got.length}일` : `rain ${wet} of ${got.length} days`}`;
      // A window that only half-fits the forecast printed "26~36°" right above
      // "평년 22~31°" with nothing saying which number was which. Name the basis.
      if (got.length < days) {
        const cl2 = climateOf(cs, start, end);
        return cl2
          ? `${line} · ${ko ? `${got.length}일 예보, 나머지 ${days - got.length}일은 평년 ${cl2.lo}~${cl2.hi}°`
                            : `${got.length} forecast days, the other ${days - got.length} on the average ${cl2.lo}~${cl2.hi}°`}`
          : line;
      }
      return line;
    }
    // Climate is a monthly figure: say it as one, so it cannot disagree with the
    // monthly table in the panel.
    const cl = climateOf(cs, start, end);
    if (!cl) return ko ? "날씨 정보 없음" : "no weather data";
    const m = +start.slice(5, 7);
    const cm = (cs.climate.months || [])[m - 1] || {};
    const rd = cm.rain_days != null ? cm.rain_days : cl.rain;
    return `${cl.lo}~${cl.hi}° · ${ko ? `${m}월 평년 비 ${rd}일/월` : `${rd} wet days in ${m}`}`;
  }
  // A weekly/seasonal habit (Sunday closures, lunch break, monsoon) does not fit on a
  // 165px card line, so it is collected here for the briefing: every day of the stay is
  // checked and the heaviest habit is named.
  function patternsInWindow(cs, t) {
    if (!cs || !cs.patterns) return [];
    const seen = new Set(), out = [];
    const rank = { high: 3, medium: 2, low: 1 };
    for (let i = 0; i < Math.min(spanDays(t.start, t.end), 62); i++) {
      patternHits(cs, addDays(t.start, i)).forEach(p => { if (!seen.has(p.id)) { seen.add(p.id); out.push(p); } });
    }
    return out.sort((a, b) => (rank[b.severity] || 0) - (rank[a.severity] || 0));
  }
  // What to do about an impact, in the imperative. The note says what happens;
  // this says what the traveller does with the day.
  const IMPACT_ACTION = {
    closed: ["관공서·은행 휴무 — 서류 일은 전날로", "offices and banks shut — do paperwork the day before"],
    shop_closed: ["상점 휴무 — 장보기·기념품은 전날", "shops shut — buy food and gifts the day before"],
    attractions_closed: ["관광지 휴무 — 공식 시간 확인하고 대체 일정", "sights shut — check official hours, keep a backup"],
    some_closed: ["일부 상점 휴무 — 체인·편의점 위주로", "some shops shut — chains and convenience stores stay open"],
    early_close: ["조기 마감 — 오전에 먼저 가기", "early closing — go before noon"],
    alcohol_ban: ["주류 판매 중단 — 전날 미리 사두기", "alcohol sales stop — buy the day before"],
    crowded: ["인파 몰림 — 오전에 움직이고 인기 식당은 예약", "crowds — move in the morning, book popular tables"],
    price_up: ["값 오름 — 숙소·항공은 미리 예약", "prices rise — book rooms and flights early"],
    transport_busy: ["교통 혼잡 — 30분 일찍, 택시보다 철도", "transit busy — leave 30 min earlier, rail over taxis"],
    traffic_control: ["도로 통제 — 도보·철도로 우회", "road closures — walk or take rail"],
    book_ahead: ["예약 필수 — 2~3일 전에", "book ahead — two or three days before"],
    quiet: ["한산 — 예약 없이도 여유", "quiet — no booking needed"],
    heat: ["한낮 더위 — 11~15시는 실내", "midday heat — indoors 11:00–15:00"],
    rain: ["비 — 오전 야외, 오후 실내", "rain — outdoors in the morning, indoors after"],
  };
  // v11.6: 33 holidays carried the same impact code twice; the card printed
  // “일부 상점 휴무 — 체인·편의점 위주로 · 일부 상점 휴무 — …”. Dedupe both sides.
  const impactAction = (h, ko) => [...new Set((h && h.impact) || [])].filter(k => IMPACT_ACTION[k]).slice(0, 2)
    .map(k => IMPACT_ACTION[k][ko ? 0 : 1]).filter((v, i, a) => a.indexOf(v) === i).join(" · ");

  function briefRows(cs, t, fc, ko) {
    const hits = holidayHits(cs, t.start, t.end);
    // Christmas Day and a "Christmas shutdown" period are one fact: keep the
    // heavier entry for each date instead of printing the day twice.
    const score = (h) => (h.type === "period" ? 3 : 0) + ({ high: 3, medium: 2, low: 1 }[h.severity] || 0);
    const byDate = new Map();
    hits.forEach(x => {
      const k = x.date || "z";
      const prev = byDate.get(k);
      if (!prev || score(x.h) > score(prev.h)) byDate.set(k, x);
    });
    const uniq = [...byDate.values()].sort((a, b) => String(a.date || "9999").localeCompare(String(b.date || "9999")));
    const warn = uniq.filter(x => x.h.type !== "festival" && (x.h.severity === "high" || x.h.severity === "medium"));
    const fest = uniq.filter(x => x.h.type === "festival");
    const firstAct = (h) => ((h && h.impact) || []).filter(k => IMPACT_ACTION[k]).slice(0, 1)
      .map(k => IMPACT_ACTION[k][ko ? 0 : 1]).join("");
    const line = (x, max) => {
      const when = x.date ? mmdd(x.date) + " " : "";
      const act = firstAct(x.h);
      return `${when}${shortName(x.h.name, ko, max)}${act ? " · " + act : ""}`;
    };
    const pats = patternsInWindow(cs, t).slice(0, 1)
      .map(p => (p.title && (ko ? p.title.ko : p.title.en)) || "");
    const out = [];
    if (warn.length) out.push({ cls: "warn", icon: "⚠", text: warn.slice(0, 2).map(x => line(x, 12)).join(" · ") });
    if (fest.length) out.push({ cls: "fest", icon: "🎉", text: fest.slice(0, 2).map(x => line(x, 14)).join(" · ") });
    if (pats.filter(Boolean).length) out.push({ cls: "pat", icon: "💡", text: pats.filter(Boolean).join(" · ") });
    out.push({ cls: "wx", icon: "☀", text: wxLine(cs, t.start, t.end, fc, ko) });
    return out;
  }

  // The panel under the briefing. A live forecast is shown day by day; outside
  // the 16-day horizon the same monthly mean is NOT reprinted for every date —
  // one climate card, then only the dates that actually change the day.
  function seasonPanelHtml(cs, t, fc, ko) {
    const days = spanDays(t.start, t.end);
    const fcDays = [];
    for (let i = 0; i < days; i++) { const iso = addDays(t.start, i); if (fc && fc.days[iso]) fcDays.push(iso); }
    const cl = climateOf(cs, t.start, t.end);
    let html = "";
    if (fcDays.length) {
      const wdOf = (iso) => ko ? "월화수목금토일".charAt((new Date(dayNum(iso)).getUTCDay() + 6) % 7) : "Mon Tue Wed Thu Fri Sat Sun".split(" ")[(new Date(dayNum(iso)).getUTCDay() + 6) % 7];
      const evOf = (iso) => { const hs = holidayHits(cs, iso, iso); return esc(hs.length ? shortName(hs[0].h.name, ko, 12) : ""); };
      let rows = "";
      for (let i = 0; i < days; i++) {
        const iso = addDays(t.start, i);
        const f = fc.days[iso];
        const cls = holidayHits(cs, iso, iso).length ? " class=\"on\"" : "";
        if (f) {
          rows += `<tr${cls}><td>${mmdd(iso)}</td><td>${wdOf(iso)}</td><td>${f.lo}~${f.hi}°</td><td>${f.rain != null ? f.rain + "%" : "—"}</td><td>${evOf(iso)}</td></tr>`;
        } else {
          // Days past the forecast horizon used to leave the table at one row.
          // Fill them with the month's average, marked "평년", so the whole stay
          // is still one table and the header number has a basis.
          const m = +iso.slice(5, 7);
          const cm = (cs.climate.months || [])[m - 1] || {};
          rows += `<tr class="avg${cls ? " on" : ""}"><td>${mmdd(iso)}</td><td>${wdOf(iso)}</td><td>${cm.lo != null ? `${cm.lo}~${cm.hi}°` : "—"}</td><td>${ko ? "평년" : "avg"}</td><td>${evOf(iso)}</td></tr>`;
        }
      }
      html += `<table><thead><tr><th>${ko ? "날짜" : "Date"}</th><th>${ko ? "요일" : "Day"}</th><th>${ko ? "기온" : "Temp"}</th><th>${ko ? "강수" : "Rain"}</th><th>${ko ? "휴무·축제" : "Closed / event"}</th></tr></thead><tbody>${rows}</tbody></table>`;
      const rest = days - fcDays.length;
      if (rest > 0) html += `<p class="hb-note">${ko ? `예보는 ${mmdd(fcDays[fcDays.length - 1])}까지 — 회색 행(${rest}일)은 예보가 아니라 그 달 평년값입니다.` : `Forecast runs to ${mmdd(fcDays[fcDays.length - 1])}; the ${rest} grey rows are the month's averages, not a forecast.`}</p>`;
    }
    if (cl && (!fcDays.length || fcDays.length < days)) {
      const m = +t.start.slice(5, 7);
      const cm = (cs.climate.months || [])[m - 1] || {};
      const season = (cs.climate.seasons || []).find(sn => (sn.from <= sn.to ? (m >= sn.from && m <= sn.to) : (m >= sn.from || m <= sn.to)));
      html += `<div class="hb-wxsum">
        <div class="hb-wx-top"><b>${cl.lo}~${cl.hi}°</b><em>${ko ? `${m}월 평년 · ${days}일 기준` : `${m} month average · ${days} days`}</em></div>
        ${season ? `<p class="hb-wx-pack"><span>${esc(LB(season.label))}</span>${esc(LB(season.pack))}</p>` : ""}
        <p class="hb-wx-fig">${ko ? `비 ${m}월 평년 ${cm.rain_days || 0}일/월 → 이 기간 약 ${cl.rain}일` : `Rain: ${cm.rain_days || 0} days in a ${m}-month, about ${cl.rain} in this window`}</p>
      </div>`;
    }
    // Only the dates that carry a closure or a festival: no empty notes.
    const evs = [];
    const seen = new Set();
    const byDay = new Map();
    holidayHits(cs, t.start, t.end).forEach(x => {
      if (x.h.severity === "low") return;
      const k = x.date || "z";
      const sc = (h) => (h.type === "period" ? 3 : 0) + ({ high: 3, medium: 2, low: 1 }[h.severity] || 0);
      const prev = byDay.get(k);
      if (!prev || sc(x.h) > sc(prev.h)) byDay.set(k, x);
    });
    byDay.forEach(x => { if (!seen.has(x.h.id)) { seen.add(x.h.id); evs.push(x); } });
    evs.sort((a, b) => String(a.date || "9999").localeCompare(String(b.date || "9999")));
    if (evs.length) {
      html += `<ul class="hb-events">${evs.slice(0, 6).map(x => {
        const act = impactAction(x.h, ko);
        const note = LB(x.h.note);
        return `<li><span class="he-d">${x.date ? mmdd(x.date) : ""}</span><div><b>${esc(shortName(x.h.name, ko, 18))}</b>${note ? `<span>${esc(note)}</span>` : ""}${act ? `<em>${esc(act)}</em>` : ""}</div></li>`;
      }).join("")}</ul>`;
    }
    return html;
  }

  function briefCard(cs, t, fc, ko, slug) {
    const days = spanDays(t.start, t.end), nights = Math.max(0, days - 1);
    const rows = briefRows(cs, t, fc, ko);
    const src = fc ? (ko ? "실시간 예보" : "live forecast") : (ko ? "10년 평년" : "10-year average");
    return `<div class="hb-head">
        <span class="hb-title">${ko ? "내 일정 브리핑" : "My trip briefing"} <b>${esc(tripRangeTxt(t))}</b> <em>${ko ? `${nights}박${days}일` : `${nights}n ${days}d`}</em></span>
        <button type="button" class="hb-edit" data-trip-edit>${ko ? "변경" : "Edit"}</button>
      </div>
      <div class="hb-rows">
        ${rows.map(r => `<p class="hb-row ${r.cls}"><span>${r.icon}</span>${esc(r.text)}</p>`).join("")}
      </div>
      <button type="button" class="hb-toggle" aria-expanded="false"><span>${ko ? "날짜별 날씨·휴무 보기" : "Day-by-day weather & closures"}</span><svg><use href="#i-chev"/></svg></button>
      <div class="hb-table" hidden></div>
      <em class="hb-src">${esc(src)} · ${ko ? "공식 영업시간 확인" : "check official hours"}</em>`;
  }
  function wireBrief(box, cs, t, fc, ko, slug) {
    const edit = box.querySelector("[data-trip-edit]");
    if (edit) edit.onclick = () => openTripSheet(slug);
    const tg = box.querySelector(".hb-toggle"), tbl = box.querySelector(".hb-table");
    if (!tg || !tbl) return;
    const paint = () => { tbl.innerHTML = seasonPanelHtml(cs, t, fc, ko); };
    tg.onclick = () => {
      const open = tbl.hidden;
      tbl.hidden = !open;
      tg.setAttribute("aria-expanded", String(open));
      tg.classList.toggle("on", open);
      if (open) paint();
    };
  }
  async function paintBrief(meta) {
    const box = $("#hubBrief"); if (!box) return;
    const t = tripGet(); if (!t) { box.hidden = true; return; }
    const ko = state.lang === "ko";
    await loadSeason();
    if (!document.body.contains(box) || state.city !== meta.slug) return;
    const cs = seasonCity(meta.slug);
    if (!cs) { box.hidden = true; return; }
    box.hidden = false;
    box.classList.add("hub-brief");
    $(".hub").classList.add("has-brief");
    box.innerHTML = briefCard(cs, t, null, ko, meta.slug);
    wireBrief(box, cs, t, null, ko, meta.slug);
    const fc = await forecastFor(cs, t.start, t.end);
    if (!fc || !document.body.contains(box) || state.city !== meta.slug) return;
    box.innerHTML = briefCard(cs, t, fc, ko, meta.slug);
    wireBrief(box, cs, t, fc, ko, meta.slug);
  }
  function openTripSheet(slug) {
    const ko = state.lang === "ko";
    const t = tripGet();
    const cs = slug ? seasonCity(slug) : null;
    const today = todayIn((cs && cs.tz) || "Asia/Seoul");
    const start = (t && t.start) || addDays(today, 21);
    const end = (t && t.end) || addDays(start, 6);
    const v = tripRangeTxt(t || { start, end });
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:#C8431E"><svg><use href="#i-calendar"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "여행 날짜" : "Trip dates"}</h2><p>${ko ? "날짜를 넣으면 휴무·축제·날씨를 맞춰 보여드려요" : "Closures, festivals and weather, matched to your dates"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div class="trip-sheet">
        <label class="trip-field"><span>${ko ? "출국일" : "Depart"}</span><input type="date" id="tripStart" value="${start}" min="2026-01-01" max="2029-12-31"></label>
        <label class="trip-field"><span>${ko ? "입국일" : "Return"}</span><input type="date" id="tripEnd" value="${end}" min="2026-01-01" max="2029-12-31"></label>
        <div class="trip-quick">
          <button type="button" class="chip" id="tripNow">${ko ? "지금 여행 중" : "Travelling now"}</button>
          <button type="button" class="chip" id="tripClear">${ko ? "초기화" : "Clear"}</button>
        </div>
        <p class="trip-now-note">${ko ? "‘지금 여행 중’을 누르면 오늘부터 7일로 잡아요. 현지 시간 기준이에요." : "\"Travelling now\" fills today plus seven days, in local time."}</p>
        <button type="button" class="trip-save" id="tripSave">${ko ? "이 날짜로 보기" : "Use these dates"}</button>
        <p class="trip-note">${ko ? "날짜는 이 기기에만 저장해요. 16일 안쪽은 실시간 예보, 그 뒤는 10년 평균으로 보여드려요." : "Dates stay on this device. Within 16 days you get a live forecast; beyond that, ten-year averages."}</p>
      </div>`;
    const sEl = $("#tripStart"), eEl = $("#tripEnd");
    const nowBtn = $("#tripNow"), clearBtn = $("#tripClear"), saveBtn = $("#tripSave");
    if (nowBtn) nowBtn.onclick = () => { sEl.value = today; eEl.value = addDays(today, 6); };
    if (clearBtn) clearBtn.onclick = () => { tripSave(null); closeSheet(); rerenderCurrent(); };
    if (saveBtn) saveBtn.onclick = () => {
      const a = sEl.value, b = eEl.value;
      if (!validIso(a) || !validIso(b)) return;
      if (a > b) { toast(ko ? "돌아오는 날이 출발일보다 빨라요" : "The return date is before departure"); return; }
      tripSave({ start: a, end: b, city: slug || undefined });
      closeSheet();
      loadSeason().then(() => rerenderCurrent());
      rerenderCurrent();
    };
    openSheet();
  }

  /* ---------- routing ---------- */
  const VIEWS = ["home", "hub", "prices", "tips", "spots", "hood", "map", "tools", "trip", "plan", "ledger"];
  async function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const parts = h.split("/").filter(Boolean);
    if (parts[0] === "ko" || parts[0] === "en") {
      if (state.lang !== parts[0]) {
        state.lang = parts[0]; S.setPref("lang", parts[0]);
        document.documentElement.lang = parts[0];
        applyLangHome(parts[0]); syncLangButtons();
      }
      parts.shift();
    }
    await Promise.all([loadV9(), loadSpots(), loadCoupons()]);
    syncHomePill();
    if (!parts.length) return showHomeRoute();
    if (parts[0] === "map") return showMapRoute();
    if (parts[0] === "tools") return showToolsRoute();
    if (parts[0] === "trip") return showTripRoute(parts[1] || "");
    if (parts[0] === "c" && parts[1]) return showCityRoute(parts[1], parts[2] || "", parts[3] || "");
    return showCityRoute(parts[0], parts[1] || "", parts[2] || "");
  }
  function go(hash) {
    hideMapPop();
    if (location.hash === hash) route();
    else location.hash = hash;
  }
  function localizeChrome() {
    const ko = state.lang === "ko";
    $$("[data-ko]").forEach(el => { el.textContent = ko ? el.dataset.ko : el.dataset.en; });
    $$("[data-ko-aria]").forEach(el => el.setAttribute("aria-label", ko ? el.dataset.koAria : el.dataset.enAria));
    $$(".subtop [data-back]").forEach(b => b.setAttribute("aria-label", ko ? "뒤로" : "Back"));
  }
  function showView(v) {
    if (document.body.classList.contains("locked")) {
      $("#sheetWrap").hidden = true; $("#searchWrap").hidden = true; $("#showCard").hidden = true;
      document.body.classList.remove("locked", "sheet-open");
    }
    VIEWS.forEach(x => { const el = $("#view-" + x); if (el) el.hidden = x !== v; });
    state.view = v;
    // every screen carries the base-currency chip; a deep link never booted the home
    // screen, so v11.5 left it as “US USD” next to won prices
    syncHomePill();
    localizeChrome();
    const inCity = v === "hub" || v === "prices" || v === "tips" || v === "spots" || v === "hood";
    document.body.classList.toggle("in-city", inCity);
    document.body.classList.toggle("subview", inCity);
    renderQuickBar();
    hideMapPop();
    window.scrollTo({ top: 0, behavior: "auto" });
  }
  function showHomeRoute() {
    renderedSlug = null;
    state.city = null;
    showView("home");
    syncHomePill();
    renderHome();
  }
  async function showCityRoute(slug, sub, extra) {
    const meta = state.list && state.list.find(c => c.slug === slug);
    if (!meta) return showHomeRoute();
    state.city = slug;
    S.setPref("lastCity", slug);
    state.cat = "all"; state.q = ""; state.scamOnly = false; state.scene = "all"; state.sub = "all";
    syncHomePill();
    renderQuickBar();
    if (sub === "prices") return showPricesRoute(slug);
    if (sub === "tips") return showTipsRoute(slug);
    if (sub === "spots") return showSpotsRoute(slug);
    if (sub === "hood") return showHoodRoute(slug, extra || "");
    showView("hub");
    renderHub(meta);
  }
  async function showPricesRoute(slug) {
    const meta = state.list.find(c => c.slug === slug);
    if (!meta) return showHomeRoute();
    state.priceLimit = 30;
    state.priceTab = "budget";
    showView("prices");
    $("#pricesTopName").textContent = L(meta.name);
    const pc = document.querySelector("#view-prices .crumb-city"); if (pc) pc.textContent = L(meta.name);
    const body = $("#priceList");
    if (body) body.innerHTML = `<div class="loading">${state.lang === "ko" ? "품목을 불러오는 중…" : "Loading items…"}</div>`;
    let pack;
    try { pack = await loadCity(slug); } catch (e) { toast(t("cityLoadFail")); return; }
    if (state.city !== slug || state.view !== "prices") return;
    renderPrices(pack);
  }
  async function showTipsRoute(slug) {
    const meta = state.list.find(c => c.slug === slug);
    if (!meta) return showHomeRoute();
    showView("tips");
    $("#tipsTopName").textContent = L(meta.name);
    paintCityCtx("tips", meta);
    const tc = document.querySelector("#view-tips .crumb-city"); if (tc) tc.textContent = L(meta.name);
    $("#tipBody").innerHTML = `<div class="loading">${state.lang === "ko" ? "불러오는 중…" : "Loading…"}</div>`;
    let pack;
    try { pack = await loadCity(slug); } catch (e) { toast(t("cityLoadFail")); return; }
    if (state.city !== slug || state.view !== "tips") return;
    renderTips(pack);
  }
  async function showHoodRoute(slug, areaId) {
    const meta = state.list.find(c => c.slug === slug);
    if (!meta || !areaId) return showCityRoute(slug, "spots");
    state.hoodArea = areaId;
    showView("hood");
    $("#hoodTopName").textContent = L(meta.name);
    paintCityCtx("hood", meta);
    const hc = document.querySelector("#view-hood .crumb-city"); if (hc) hc.textContent = L(meta.name);
    $("#hoodBody").innerHTML = `<div class="loading">${state.lang === "ko" ? "불러오는 중…" : "Loading…"}</div>`;
    let pack = null;
    try { pack = await loadCity(slug); } catch (e) { }
    if (state.city !== slug || state.view !== "hood") return;
    renderHood(meta, pack, areaId);
  }
  async function showSpotsRoute(slug) {
    const meta = state.list.find(c => c.slug === slug);
    if (!meta) return showHomeRoute();
    showView("spots");
    $("#spotsTopName").textContent = L(meta.name);
    paintCityCtx("spots", meta);
    const sc = document.querySelector("#view-spots .crumb-city"); if (sc) sc.textContent = L(meta.name);
    $("#spotsBody").innerHTML = `<div class="loading">${state.lang === "ko" ? "불러오는 중…" : "Loading…"}</div>`;
    let pack = null;
    try { pack = await loadCity(slug); } catch (e) { }
    if (state.city !== slug || state.view !== "spots") return;
    renderSpots(meta, pack);
  }
  function showMapRoute() {
    showView("map");
    paintMapLegend();
    if (state.city) { /* the tab keeps the chosen city's spots only from the tab bar */ }
    requestAnimationFrame(() => {
      renderMap();
      if (state.list) fitRegion(state.list.filter(c => state.region === "all" || c.region === state.region));
      renderMapList();
      mountWorldMap();
    });
  }

  // A map needs a key: what a dot is, what a name is, and that zoom reveals more.
  function paintMapLegend() {
    const el = $("#mapLegend"); if (!el) return;
    const ko = state.lang === "ko";
    const n = (state.list || []).length;
    el.innerHTML = `<span><i class="ml-dot"></i>${ko ? `도시 ${n}` : `${n} cities`}</span>
      <span><i class="ml-lab">${ko ? "도쿄" : "Tokyo"}</i>${ko ? "주요 도시" : "major city"}</span>
      <span><i class="ml-zoom">+</i>${ko ? "확대하면 이름이 더 나옵니다" : "zoom in for every name"}</span>`;
  }

  // The tips / spots tabs open the last city without saying so. This badge says
  // which city is on screen and opens a switcher for the same sub-page.
  function paintCityCtx(kind, meta) {
    const el = $("#" + kind + "Ctx"); if (!el) return;
    const ko = state.lang === "ko";
    el.hidden = false;
    el.innerHTML = `${flagBadge(ISO2[meta.countrySlug] || meta.cur)}<b>${esc(L(meta.name))}</b><span>${ko ? "기준 도시" : "city"}</span><em>${ko ? "도시 변경" : "Change"}</em>`;
    el.onclick = () => openCitySwitch(kind);
  }
  function openCitySwitch(kind) {
    const ko = state.lang === "ko";
    const rows = (state.list || []).slice().sort((a, b) => (a.name[ko ? 0 : 1] || "").localeCompare(b.name[ko ? 0 : 1] || "", "ko"));
    const body = $("#sheetBody");
    body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#38bdf8"><svg><use href="#i-pin"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "어느 도시를 볼까요" : "Which city"}</h2><p>${ko ? "고르면 같은 화면에서 이어집니다" : "Pick one — this screen follows"}</p></div>
        <button class="iconbtn" data-close aria-label="close"><svg><use href="#i-close"/></svg></button></div>
      <div class="pop-list sheet-cities">${rows.map(clusterRow).join("")}</div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    body.querySelectorAll(".pop-city").forEach(b => b.onclick = () => { closeSheet(); go("#/c/" + b.dataset.slug + "/" + kind); });
  }

  /* ---------- #/map: Leaflet world view; the SVG map stays as the fallback ---------- */
  let worldMap = null;
  async function mountWorldMap() {
    if (!state.list) return;
    const el = $("#worldLeaflet");
    if (!el) return;
    const ok = await ensureLeaflet();
    if (!ok || state.view !== "map") return;
    if (worldMap) { worldMap.remove(); worldMap = null; }
    el.hidden = false;
    const svg = $("#worldmap"); if (svg) svg.hidden = true;
    const hint = $("#mapHint"); if (hint) hint.hidden = true;
    const pop = $("#mapPop"); if (pop) pop.hidden = true;
    ["zoomIn", "zoomOut"].forEach(id => { const b = $("#" + id); if (b && b.parentElement) b.parentElement.hidden = true; });
    // the old SVG map's pan/pinch handler is bound to #mapWrap — keep it out of Leaflet's way
    ["pointerdown", "pointermove", "pointerup", "wheel", "touchstart", "touchmove"]
      .forEach(t => el.addEventListener(t, (e) => e.stopPropagation(), { passive: true }));
    if (!el.clientWidth) await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    // zoomSnap lets the world fit between whole levels: 28 cities span 238° of
    // longitude, which neither zoom 1 (231°) nor zoom 0 fits on a 329px card.
    // minZoom 0: 53 cities span ~269° of longitude, and at zoom 1 a 335px card
    // only shows 231° — fitBounds was clamped and the eastern half (Tokyo, Seoul,
    // Sydney) sat outside the card. Zoom 0 lets the whole set fit.
    const map = lf().map(el, { zoomControl: false, scrollWheelZoom: false, attributionControl: true, minZoom: 0, zoomSnap: 0.25 });
    lf().control.zoom({ position: "bottomright" }).addTo(map);
    addBaseTiles(map, true, "atlas");
    map.invalidateSize({ animate: false });
    const h = homeC();
    const ko = state.lang === "ko";
    const pts = [];
    state.list.forEach(c => {
      const v = v9City(c.slug);
      const bm = v && v.bigmac ? v.bigmac : null;
      const bmTxt = bm ? homePlain(conv(bm.local, c.cur, h.cur)) : "—";
      // divIcon, not circleMarker: Leaflet's SVG overlay mis-sizes inside the
      // padded map card and the dots end up a pixel wide. v11.6: a 40px hit area
      // replaced the 16px dot a fingertip could not hit, and the city name lives
      // inside the icon so Leaflet's tooltip placement cannot clip it at the edge.
      const major = !!MAP_MAJORS[c.slug];
      // Singapore's neighbours sit right above it; its name goes south, into open water.
      const side = c.slug === "singapore" ? "south" : c.lng > 115 ? "west" : c.lng < -100 ? "east" : "north";
      const m = lf().marker([c.lat, c.lng], {
        icon: lf().divIcon({
          className: "wdot" + (major ? " major" : ""),
          html: `<i style="--dot:${esc(c.accent)}"></i><b class="wdot-name ${side}">${esc(L(c.name))}</b>`,
          iconSize: [44, 44], iconAnchor: [22, 22],
        }),
        title: L(c.name), riseOnHover: true,
      }).addTo(map);
      m.bindPopup(`<div class="wpop"><b>${esc(L(c.name))}</b><em>${esc(L(c.country))}</em><span>${ko ? "빅맥" : "Big Mac"} ${esc(bmTxt)}</span><a href="#/c/${c.slug}">${ko ? "도시 열기" : "Open city"} →</a></div>`, { closeButton: false, offset: [0, -2] });
      pts.push([c.lat, c.lng]);
    });
    // Zoom steps: majors are named at every zoom; the rest join from zoom 3.
    const mapEl = map.getContainer();
    const applyLabels = () => { mapEl.classList.toggle("zoom-names", map.getZoom() >= 3); };
    map.on("zoomend", applyLabels);
    applyLabels();
    const fit = () => { if (pts.length) map.fitBounds(lf().latLngBounds(pts), { padding: [18, 26] }); };
    fit();
    setTimeout(() => { map.invalidateSize({ animate: false }); fit(); applyLabels(); }, 140);
    worldMap = map;
  }

  async function showToolsRoute() {
    await loadV9();
    showView("tools");
    renderTools();
  }
  async function showTripRoute(sub) {
    await loadV9();
    if (sub === "plan") { showView("plan"); return renderPlan(); }
    if (sub === "ledger") { showView("ledger"); return renderLedger(); }
    showView("trip");
    renderTrip();
  }

  /* ---------- fallback re-render after a language or home-country change ---------- */
  function rerenderCurrent() {
    const v = state.view || "home";
    if (v === "home") return renderHome();
    if (v === "map") return showMapRoute();
    if (v === "tools") return renderTools();
    if (v === "trip") return renderTrip();
    if (v === "plan") return renderPlan();
    if (v === "ledger") return renderLedger();
    if (state.city) {
      if (v === "prices") return showPricesRoute(state.city);
      if (v === "tips") return showTipsRoute(state.city);
      if (v === "spots") return showSpotsRoute(state.city);
      const meta = state.list.find(c => c.slug === state.city);
      if (meta) return renderHub(meta);
    }
    renderHome();
  }

  /* ---------- home ---------- */
  function renderHeroFacts() {
    const el = $("#heroFacts"); if (!el || !state.list) return;
    const n = state.list.reduce((a, c) => a + c.count, 0);
    const ko = state.lang === "ko";
    el.innerHTML = `<span><b>${state.list.length}</b> ${ko ? "개 도시" : "cities"}</span><span><b>${n.toLocaleString(ko ? "ko-KR" : "en-US")}</b> ${ko ? "개 품목" : "items"}</span><span>${ko ? "기준" : "data"} ${updatedTxt()}</span>`;
    // The one sentence every page owes the reader: what this is, and what it is not.
    const disc = $("#homeDisc");
    if (disc) disc.textContent = ko
      ? "참고용 시세·현지 정보입니다. 공개 요금표와 현지 물가 자료를 교차한 범위이며, 현장 조건(거리·단위·시즌)에 따라 달라질 수 있습니다. 판정은 협상의 근거로 쓰세요."
      : "Reference ranges and local notes, cross-checked from public tariffs and price data; they can differ on the ground (distance, unit, season). Use a verdict as a basis for asking, not as a rule.";
  }
  function renderHomeBase() {
    const el = $("#homeBaseLine"); if (!el) return;
    const h = homeC();
    const ko = state.lang === "ko";
    const t = tripGet();
    // The date chip lives on the "기준 서울" line: the advice was explicit that a
    // new 40px bar would push the first city card down for everyone, and that an
    // icon inside the search field reads as a search filter. Same row, no height.
    el.innerHTML = `<div class="base-row">
      <button type="button" class="base-line-row" id="homeBaseChip"><span>${ko ? "기준" : "Base"} <b>${esc(h.short[ko ? 0 : 1] || h.short[0])}</b> · ${ko ? "내 나라와 비교 중" : "vs home"}</span></button>
      <button type="button" class="date-chip${t ? " on" : ""}" id="homeDateChip" aria-label="${ko ? "여행 날짜 선택" : "Choose trip dates"}">${esc(tripLabel(ko))}</button>
      <button type="button" class="base-change" id="homeChange">${ko ? "변경" : "Change"}</button>
    </div>`;
    const b = $("#homeBaseChip"); if (b) b.onclick = openHomeSheet;
    const ch = $("#homeChange"); if (ch) ch.onclick = openHomeSheet;
    const d = $("#homeDateChip"); if (d) d.onclick = () => openTripSheet(state.city);
    const db = $("#tripBtnDesk");
    if (db) { db.textContent = tripLabel(ko); db.classList.toggle("on", !!t); }
  }
  /* ---------- home: the city on its own clock, and one price to test ---------- */
  const HOME_LOCAL = ["barcelona", "bangkok", "tokyo", "madrid", "taipei"];
  const ISO2 = { thailand: "TH", vietnam: "VN", japan: "JP", taiwan: "TW", "hong-kong": "HK", china: "CN",
    philippines: "PH", malaysia: "MY", singapore: "SG", indonesia: "ID", india: "IN", korea: "KR", "south-korea": "KR",
    france: "FR", spain: "ES", "united-kingdom": "GB", italy: "IT", netherlands: "NL", "czech-republic": "CZ",
    portugal: "PT", hungary: "HU", austria: "AT", germany: "DE", greece: "GR", switzerland: "CH", turkey: "TR",
    "united-arab-emirates": "AE", qatar: "QA", morocco: "MA", egypt: "EG", guam: "GU", "united-states": "US",
    usa: "US", australia: "AU", canada: "CA", mexico: "MX", macau: "MO" };
  function flagEmoji(code) {
    const c = String(code || "").toUpperCase();
    if (!/^[A-Z]{2}$/.test(c)) return "";
    return String.fromCodePoint(...[...c].map(ch => 127397 + ch.charCodeAt(0)));
  }

  function heroTeaser(meta, ko) {
    const top = (meta.top || []);
    const at = meta.airTaxi;
    const taxi = at ? { id: at.id, n: at.n, f: at.f }
      : top.find(t => t.c === "taxi" && /공항|airport/i.test(L(t.n)) && /택시|taxi|그랩|grab|우버|uber/i.test(L(t.n)));
    const meal = top.find(t => t.c === "food" && /한 끼|meal/i.test(L(t.n))) || top.find(t => t.c === "food");
    const it = taxi || meal || top[0];
    if (!it) return null;
    // One short line on a 375px phone: the city is already on the card above, and
    // "Bangkok Airport taxi → Asok / Siam — what's normal?" used to end in "Sia…".
    const nm = ko ? L(it.n) : L(it.n).replace(/\s*[/·]\s*[^/·]+$/, "");
    const q = ko ? `${nm}, 얼마가 정상?` : `${nm} — normal fare?`;
    return {
      slug: meta.slug, id: it.id,
      q,
      price: range({ f: it.f }, meta),
    };
  }
  async function paintHomeLocal() {
    const box = $("#homeLocal");
    if (!box) return;
    const ko = state.lang === "ko";
    let data, rhythm;
    try { data = await loadLocal(); } catch (e) { data = null; }
    await loadRhythm(); await loadSeason();
    if (!box.isConnected || state.view !== "home") return;
    const list = state.list || [];
    const p = S.prefs();
    const slug = (state.city && list.some(c => c.slug === state.city) && state.city)
      || (p.lastCity && list.some(c => c.slug === p.lastCity) && p.lastCity)
      || "bangkok";
    const meta = list.find(c => c.slug === slug) || list[0];
    if (!meta) return;
    const clock = cityClock(slug);
    const rows = (RH.data && RH.data.cities && RH.data.cities[slug]) || [];
    const cur = clock ? slotAt(rows, clock.min) : null;
    const nxt = clock ? nextSlot(rows, clock.min) : null;
    const st = cur ? cur[2] : "";
    const lbl = RH_LBL[st] || RH_LBL.closed;
    const line = cur
      ? (ko ? `${L(cur[3])}${nxt && nxt !== cur ? ` · 다음 ${nxt[0]} ${L(nxt[3])}` : ""}`
            : `${L(cur[4])}${nxt && nxt !== cur ? ` · ${L(nxt[4])} ${nxt[0]}` : ""}`)
      : (ko ? "지금 현지인은?" : "What locals are doing");
    const tea = heroTeaser(meta, ko);
    // One scene and three actions: the old card only described the hour, so there
    // was nothing to press from the first screen except "open the city".
    const cards = (data && data.cities && data.cities[slug]) || [];
    const words = String(clock && nxt && nxt !== cur ? slotWord(nxt, ko) : slotWord(cur, ko))
      .split(/[·,/]/).map(x => x.trim()).filter(x => x.length > 1);
    let ci = cards.findIndex(c => {
      const hay = `${ko ? c.title.ko : c.title.en} ${ko ? c.body.ko : c.body.en}`;
      return words.some(w => hay.includes(w));
    });
    if (ci < 0 && cards.length) ci = 0;
    const card0 = cards[ci] || null;
    const wantKey = card0 && card0.spot ? cards.indexOf(card0) : -1;
    box.hidden = false;
    box.innerHTML = `<div class="now-card scene">
        <span class="now-ph">${meta.im ? `<img src="${esc(meta.im)}" alt="" loading="lazy" decoding="async">` : ""}</span>
        <span class="now-tx">
          <span class="now-k">${flagBadge(ISO2[meta.countrySlug] || meta.cur)} ${esc(L(meta.name))}${clock ? `<em>${esc(clock.hhmm)} · ${esc(ko ? (WD_KO[clock.wd] || clock.wd) : clock.wd)}</em>` : ""}</span>
          <b class="now-s ${esc(st)}">${clock ? `${esc(ko ? lbl[0] : lbl[1])}` : esc(ko ? "하루 리듬" : "daily rhythm")}</b>
          <span class="now-l">${esc(line)}</span>
          ${card0 ? `<span class="now-scene">💡 ${esc(ko ? card0.title.ko : card0.title.en)}</span>` : ""}
        </span>
        <div class="now-acts">
          <button type="button" class="now-act" data-now-act="spot">${ko ? "스팟" : "Spots"}</button>
          <button type="button" class="now-act" data-now-act="judge">${ko ? "3초 판정" : "Check"}</button>
          <button type="button" class="now-act" data-now-act="card">${ko ? "쇼카드" : "Card"}</button>
        </div>
      </div>
      ${tea ? `<button type="button" class="price-teaser" data-tea="${esc(tea.slug)}" data-item="${esc(tea.id)}">
        <span class="pt-q">${esc(tea.q)}</span><b class="pt-p">${esc(tea.price)}</b><svg><use href="#i-chev"/></svg>
      </button>` : ""}
      `;
    // v11.9: the three cards (price test, receipt, group brief) are one tap away in
    // the Tools tab and the city hub. Keeping them on the home screen pushed the
    // city list and the arrival guide below the fold, so they are gone from here.
    // The scene card is the city itself: tapping the photo, the name or the tip
    // opens the hub. Before v11.8 only the three small buttons did anything, and
    // the biggest target on the first screen was dead.
    const nowCard = box.querySelector(".now-card.scene");
    if (nowCard) {
      nowCard.classList.add("tappable");
      nowCard.setAttribute("role", "link");
      nowCard.setAttribute("tabindex", "0");
      nowCard.setAttribute("aria-label", `${L(meta.name)} ${ko ? "도시 열기" : "open the city"}`);
      const openHub = () => go("#/c/" + meta.slug);
      nowCard.addEventListener("click", (e) => { if (e.target.closest("button, a, input")) return; openHub(); });
      nowCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openHub(); }
      });
    }
    box.querySelectorAll("[data-now-act]").forEach(b => b.onclick = async () => {
      const what = b.dataset.nowAct;
      if (what === "judge") return openQuickJudge(meta.slug);
      if (what === "card") { let pk = state.packs[meta.slug] || null; if (!pk) { try { pk = await loadCity(meta.slug); } catch (e) { return; } } return openShowcards(pk, "order"); }
      // [스팟] is the city's spots board, not the one spot behind the tip: the
      // button says what you are about to see, and one restaurant is not it.
      return go("#/c/" + meta.slug + "/spots");
    });
    const t = box.querySelector("[data-tea]");
    if (t) t.onclick = () => openQuickJudge(t.dataset.tea, t.dataset.item);
  }

  /* Arrival & living: the four things that stall a traveller in the first hour,
     one tap from the home screen into the chapter that carries them. */
  async function paintHomeGuide() {
    const box = $("#homeGuide");
    if (!box) return;
    const ko = state.lang === "ko";
    const p = S.prefs();
    // same city the "right now" card shows, including its first-visit fallback,
    // so the guide and the card never describe two different cities
    const slug = (state.city && (state.list || []).some(c => c.slug === state.city) && state.city)
      || (p.lastCity && (state.list || []).some(c => c.slug === p.lastCity) && p.lastCity)
      || "bangkok";
    const meta = (state.list || []).find(c => c.slug === slug);
    if (!meta) { box.hidden = true; return; }
    let pack = state.packs[slug];
    if (!pack) { try { pack = await loadCity(slug); } catch (e) { box.hidden = true; return; } }
    if (!box.isConnected || state.view !== "home") return;
    const g = pack.guide || {};
    const rows = [
      ["arrive", "i-plane", ko ? "도착 3분" : "First 3 minutes", ko ? "eSIM·ATM·택시 — 공항에서 막히는 세 가지" : "eSIM, ATM, taxi — the three that stall you", true],
      ["info", "i-water", ko ? "화장실·물" : "Toilets & water", g.toilet ? L(g.toilet) : (ko ? "무료 화장실·휴지" : "Free toilets, paper"), !!g.toilet],
      ["info", "i-train", ko ? "검표·벌금" : "Ticket checks & fines", g.transit ? L(g.transit) : "", !!g.transit],
      ["pay", "i-tag", ko ? "텍스리펀 5단계" : "Tax refund in 5 steps", g.taxfree ? L(g.taxfree) : "", !!g.taxfree],
      ["info", "i-bag", ko ? "짐 보관" : "Luggage", g.luggage ? L(g.luggage) : "", !!g.luggage],
    ].filter(r => r[4]);
    if (!rows.length) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<div class="hl-head"><h2>${ko ? "도착·생활" : "Arrival & living"}</h2><span>${esc(L(meta.name))}</span></div>
      <div class="hg-list">${rows.map(r => `<button type="button" class="hg-row" data-hg="${r[0]}">
        <span class="hg-ico"><svg><use href="#${r[1]}"/></svg></span>
        <span class="hg-t"><b>${esc(r[2])}</b><em>${esc(clip(r[3], 140))}</em></span>
        <svg class="hg-chev"><use href="#i-chev"/></svg></button>`).join("")}</div>`;
    // The 2-line clamp sliced a word in half ("…수완나품 공항철…"). Trim whole words
    // until the row fits two lines, so the ellipsis always lands on a word break.
    box.querySelectorAll(".hg-t em").forEach(el => {
      const lh = parseFloat(getComputedStyle(el).lineHeight) || 17;
      const max = Math.ceil(lh * 2) + 1;
      let txt = el.textContent.replace(/\s*…$/, "").trim();
      if (el.scrollHeight <= max) return;
      do { txt = txt.replace(/\s*\S+$/, "").trim(); el.textContent = txt + "…"; }
      while (txt && el.scrollHeight > max);
    });
    box.querySelectorAll("[data-hg]").forEach(b => b.onclick = () => {
      state.chapter = b.dataset.hg;
      go("#/c/" + slug + "/tips");
    });
  }

  /* the culture directory: my city's three scenes, six city rows and the full 53 */
  const HOME_VIBE_SIX = ["bangkok", "barcelona", "tokyo", "da-nang", "taipei", "paris"];
  function lvPickForNow(cards, slug, n) {
    const clock = cityClock(slug);
    const h = clock ? Math.floor(clock.min / 60) : -1;
    const slotNow = h < 0 ? -1 : h < 5 ? 4 : h < 11 ? 0 : h < 17 ? 1 : h < 19.5 ? 2 : 3;
    const scored = cards.map((c, i) => {
      const si = SLOT_ORDER.indexOf(c.slot);
      const d = (si >= 0 && slotNow >= 0) ? Math.min(Math.abs(si - slotNow), SLOT_ORDER.length - Math.abs(si - slotNow)) : 9;
      return { c, i, s: d * 10 + (c.kind === "meal" ? 0 : 1) };
    }).sort((a, b) => a.s - b.s || a.i - b.i);
    return scored.slice(0, n);
  }
  function lvRowHTML(card, idx, ko, withArea) {
    return `<button type="button" class="lv-row" data-hv-card="${idx}">
      <span class="lv-row-slot">${esc(slotLabel(card.slot, ko))}</span>
      <span class="lv-row-t"><b>${esc(ko ? card.title[0] : (card.title[1] || card.title[0]))}</b><em>${esc(card.word)}${card.pron ? ` · ${esc(card.pron)}` : ""}</em></span>
      ${withArea && card.area ? `<span class="lv-row-a">${esc(card.area)}</span>` : ""}
      <svg class="lv-chev"><use href="#i-chev"/></svg></button>`;
  }
  async function paintHomeVibe() {
    const box = $("#homeVibe");
    if (!box) return;
    const ko = state.lang === "ko";
    let data;
    try { data = await loadLV120(); } catch (e) { return; }
    if (!data) return;
    await loadSeason();
    await loadRhythm();
    if (!box.isConnected || state.view !== "home") return;
    const p = S.prefs();
    const mySlug = (state.city && data.cities[state.city]) ? state.city
      : (p.lastCity && data.cities[p.lastCity]) ? p.lastCity : "bangkok";
    if (!data.cities[mySlug]) return;
    const myMeta = (state.list || []).find(c => c.slug === mySlug) || { name: data.cities[mySlug].name, countrySlug: "thailand" };
    const myCards = lvCards(data, mySlug);
    const mine = lvPickForNow(myCards, mySlug, 3);
    const total = Object.keys(data.cities).reduce((a, s) => a + lvCards(data, s).length, 0);
    const LV_FALLBACK = ["osaka", "hanoi", "singapore", "london", "new-york", "bali", "chiang-mai", "cebu"];
    const six = HOME_VIBE_SIX.concat(LV_FALLBACK).filter((s, i, a) => s !== mySlug && data.cities[s] && a.indexOf(s) === i).slice(0, 6);
    box.hidden = false;
    box.innerHTML = `<div class="hl-head"><h2>LocalVibe</h2><span>${ko ? `현지인은 이렇게 산다 · ${total}편` : `${total} local scenes`}</span></div>
      <div class="hv-my">
        <button type="button" class="hv-my-h" data-hv-open="${esc(mySlug)}">
          <span class="hv-my-f">${flagBadge(ISO2[myMeta.countrySlug] || "")}</span>
          <b>${esc(L(myMeta.name))}</b><em>${ko ? `내 도시 · ${myCards.length}편` : `${myCards.length} scenes`}</em>
          <span class="hv-more">${ko ? "전체 보기" : "See all"}<svg><use href="#i-chev"/></svg></span>
        </button>
        <div class="lv-list">${mine.map(x => lvRowHTML(x.c, x.i, ko, false)).join("")}</div>
      </div>
      <div class="hv-grid">${six.map(s => {
        const m = (state.list || []).find(c => c.slug === s) || { name: data.cities[s].name, countrySlug: "" };
        return `<button type="button" class="hv-city" data-hv-city="${esc(s)}">
          <span class="hv-city-n">${flagBadge(ISO2[m.countrySlug] || "")} ${esc(L(m.name))}</span>
          <b>${lvCards(data, s).length}<em>${ko ? "편" : ""}</em></b></button>`;
      }).join("")}</div>
      <button type="button" class="hv-all" id="hvAll">${ko ? `도시 전체 ${Object.keys(data.cities).length}곳` : `All ${Object.keys(data.cities).length} cities`}<svg><use href="#i-chev"/></svg></button>`;
    box.querySelectorAll("[data-hv-card]").forEach(b => b.onclick = () => openLocalVibeCard(mySlug, +b.dataset.hvCard));
    const oh = box.querySelector("[data-hv-open]");
    if (oh) oh.onclick = () => openLocalVibeList(oh.dataset.hvOpen);
    box.querySelectorAll("[data-hv-city]").forEach(b => b.onclick = () => openLocalVibeList(b.dataset.hvCity));
    const all = box.querySelector("#hvAll");
    if (all) all.onclick = openLocalVibeAll;
  }

  /* ---------- LocalVibe: one city's list, the full directory, and the card sheet ----------
     Tapping a card never drops the reader into the city hub. It opens the card
     itself: title, time of day, district, the local routine, trap vs local, and
     only a spot link when the card's district really exists in the spot data. */
  async function openLocalVibeList(slug) {
    const ko = state.lang === "ko";
    const data = await loadLV120();
    if (!data || !data.cities[slug]) return;
    const meta = cityMeta(slug) || { name: data.cities[slug].name, slug };
    const cards = lvCards(data, slug);
    const body = $("#sheetBody");
    const head = `<div class="sheet-head"><span class="sh-ico" style="--ac:var(--brand)"><svg><use href="#i-star"/></svg></span>
      <div class="sh-txt"><h2 id="sheetTitle">${esc(L(meta.name))} LocalVibe</h2><p>${ko ? `현지인만 아는 이 도시의 하루 · ${cards.length}편` : `${cards.length} local scenes`}</p></div>
      <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>`;
    body.innerHTML = head + `<div class="lv-sheet-list">${cards.map((c, i) => `<button type="button" class="lv-sheet-row" data-lv-open="${i}">
        <span class="lv-row-slot">${esc(slotLabel(c.slot, ko))}</span>
        <span class="lv-sheet-t"><b>${esc(ko ? c.title[0] : (c.title[1] || c.title[0]))}</b>
          <em>${esc(c.word)}${c.pron ? ` · ${esc(c.pron)}` : ""}${c.area ? ` · ${esc(c.area)}` : ""}</em>
          <span>${esc(clip(c.routine, 78))}</span></span>
        <svg class="lv-chev"><use href="#i-chev"/></svg></button>`).join("")}</div>
      <button type="button" class="btn-ghost lv-city-btn" id="lvOpenCity">${ko ? "이 도시 물가·꿀팁 열기" : "Open the city"}<svg><use href="#i-chev"/></svg></button>`;
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    body.querySelectorAll("[data-lv-open]").forEach(b => b.onclick = () => openLocalVibeCard(slug, +b.dataset.lvOpen, true));
    const oc = $("#lvOpenCity");
    if (oc) oc.onclick = () => { closeSheet(); go("#/c/" + slug); };
    openSheet();
  }
  async function openLocalVibeAll() {
    const ko = state.lang === "ko";
    const data = await loadLV120();
    if (!data) return;
    const body = $("#sheetBody");
    const st = state.lvAll || (state.lvAll = { region: "all", q: "" });
    const totalCards = Object.values(data.cities).reduce((a, c) => a + c.cards.length, 0);
    const paintList = () => {
      const q = st.q.trim().toLowerCase();
      const all = Object.keys(data.cities).map(s => {
        const m = (state.list || []).find(c => c.slug === s) || { region: "", name: data.cities[s].name, countrySlug: "" };
        return { slug: s, m, cards: lvCards(data, s) };
      }).filter(x => x.cards.length && (st.region === "all" || x.m.region === st.region))
        .filter(x => !q || L(x.m.name).toLowerCase().includes(q) || x.cards.some(c => `${c.title[0]} ${c.title[1] || ""} ${c.word}`.toLowerCase().includes(q)))
        .sort((a, b) => b.cards.length - a.cards.length);
      const list = $("#lvAllList");
      if (!list) return;
      list.innerHTML = all.length ? all.map(x => `<button type="button" class="lv-all-row" data-lv-city="${esc(x.slug)}">
          <span class="lv-all-n">${flagBadge(ISO2[x.m.countrySlug] || "")} <b>${esc(L(x.m.name))}</b><em>${esc(clip(x.cards[0] ? (ko ? x.cards[0].title[0] : (x.cards[0].title[1] || x.cards[0].title[0])) : "", 40))}</em></span>
          <span class="lv-all-c">${x.cards.length}${ko ? "편" : ""}</span></button>`).join("")
        : `<p class="cmp-note">${ko ? "찾는 도시가 없어요." : "No city matches."}</p>`;
      list.querySelectorAll("[data-lv-city]").forEach(b => b.onclick = () => openLocalVibeList(b.dataset.lvCity));
    };
    body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:var(--brand)"><svg><use href="#i-star"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "도시 전체 LocalVibe" : "LocalVibe by city"}</h2><p>${ko ? `53개 도시 · ${totalCards}편` : `53 cities · ${totalCards} scenes`}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div class="qj-search hv-search"><svg class="qj-s-ico"><use href="#i-search"/></svg>
        <input id="lvAllQ" type="search" autocomplete="off" placeholder="${ko ? "도시나 장면 검색 — 야시장, tapear…" : "City or scene"}" value="${esc(st.q)}" aria-label="${ko ? "검색" : "Search"}"></div>
      <div class="finger-chips" id="lvAllRegions">${[["all", ko ? "전체" : "All"], ["asia", ko ? "아시아" : "Asia"], ["europe", ko ? "유럽" : "Europe"], ["mena", ko ? "중동" : "MENA"], ["americas", ko ? "미주·대양주" : "Americas"]].map(([k, l]) => `<button type="button" class="chip${st.region === k ? " on" : ""}" data-lvr="${k}">${l}</button>`).join("")}</div>
      <div class="lv-all-list" id="lvAllList"></div>`;
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    const inp = $("#lvAllQ");
    if (inp) inp.oninput = () => { st.q = inp.value; paintList(); };
    body.querySelectorAll("[data-lvr]").forEach(b => b.onclick = () => { st.region = b.dataset.lvr; body.querySelectorAll("[data-lvr]").forEach(x => x.classList.toggle("on", x === b)); paintList(); });
    paintList();
    openSheet();
  }
  async function openLocalVibeCard(slug, idx, keepList) {
    const ko = state.lang === "ko";
    const data = await loadLV120();
    const cards = data ? lvCards(data, slug) : [];
    const c = cards[idx];
    if (!c) return;
    const meta = cityMeta(slug) || { name: (data.cities[slug] || {}).name || [slug, slug], slug, im: "" };
    const body = $("#sheetBody");
    const hasSpot = !!c.areaId;
    body.innerHTML = `<div class="lvc-hero${meta.im ? "" : " noimg"}">${meta.im ? `<img src="${esc(meta.im)}" alt="" decoding="async">` : ""}
        <span class="lvc-hero-shade"></span>
        <span class="lvc-k">${esc(L(meta.name))} LocalVibe</span>
        <button class="iconbtn lvc-close" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button>
        <span class="lvc-slot">${esc(slotLabel(c.slot, ko))}${c.area ? ` · ${esc(c.area)}` : ""}</span>
        <h2>${esc(ko ? c.title[0] : (c.title[1] || c.title[0]))}</h2>
        <p class="lvc-word">${esc(c.word)}</p>${c.pron ? `<p class="lvc-pron">${esc(c.pron)}</p>` : ""}</div>
      <div class="lvc-body">
        <p class="lvc-routine">${esc(c.routine)}</p>
        <div class="lvc-tl">
          ${c.trap ? `<div class="lvc-trap"><i>✕</i><span><b>${ko ? "관광객이 하는 선택" : "The tourist move"}</b>${esc(c.trap)}</span></div>` : ""}
          ${c.local ? `<div class="lvc-local"><i>✓</i><span><b>${ko ? "현지인의 실제 선택" : "What locals do"}</b>${esc(c.local)}</span></div>` : ""}
        </div>
        <div class="lvc-acts">
          ${hasSpot ? `<button type="button" class="btn-primary" id="lvcSpot">📍 ${esc(ko ? `${c.areaName || c.area} 스팟 보기` : `Spots in ${c.areaName || c.area}`)}</button>` : ""}
          <button type="button" class="${hasSpot ? "btn-ghost" : "btn-primary"}" id="lvcJudge">${ko ? "이 도시 가격 판정" : "Check a price here"}</button>
        </div>
        <p class="lvc-note">${ko ? `${esc((LV120.data && LV120.data.updated) || "2026.12").replace(/-/g, ".")} 기준 · 보통 이렇다는 안내이며, 매장 사정은 현장에서 확인하세요.` : `As of ${(LV120.data && LV120.data.updated) || "2026.12"}; check the place on the day.`}</p>
      </div>`;
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    const sp = $("#lvcSpot");
    if (sp) sp.onclick = () => {
      closeSheet();
      pendingSpotArea = c.areaId;
      go("#/c/" + slug + "/spots");
    };
    const jd = $("#lvcJudge");
    if (jd) jd.onclick = () => openQuickJudge(slug);
    // the close X goes back to the list when this card was opened from it
    if (keepList) body.querySelectorAll("[data-close]").forEach(b => b.onclick = () => openLocalVibeList(slug));
    openSheet();
  }
  function renderHome() {
    $("#heroKicker").textContent = t("kicker");
    $("#heroTitle").textContent = t("heroTitle"); $("#heroSub").textContent = t("heroSub");
    $("#homeSearchTxt").textContent = t("searchPh");
    $("#pickTitle").textContent = t("pickTitle");
    const ps = $("#pickSub");
    if (ps) ps.textContent = state.lang === "ko" ? "빅맥 지수 · 서울 대비 · 로컬 한 끼" : "Big Mac price · vs home · local meal";
    $("#allCitiesBtn").innerHTML = t("allCities") + " " + (state.list ? state.list.length : 28) + '<svg><use href="#i-chev"/></svg>';
    renderHeroFacts(); renderHomeBase(); renderRegions(); renderCityPicker(); renderQuickBar();
    // with dates in hand the screen is a field tool, not a pitch: the headline steps
    // back so the city card, the judge and the search fit the first screen.
    const hv = $("#view-home");
    if (hv) hv.classList.toggle("travel-mode", !!tripGet());
    paintHomeLocal(); paintHomeGuide(); paintHomeVibe();
    const qj = $("#homeQuickJudge");
    if (qj) {
      qj.onclick = () => openQuickJudge();
      const t1 = qj.querySelector(".qj-t b"), t2 = qj.querySelector(".qj-t em");
      if (t1) t1.textContent = state.lang === "ko" ? "가격 넣고 3초 판정" : "Price in, verdict out";
      if (t2) t2.textContent = state.lang === "ko" ? "택시·야시장·한 끼 — 부른 값을 바로" : "Taxi, night market, a meal — check the quote";
    }
    if (tripGet()) {
      // Cards get their third line only once the seasonal file is here; until
      // then the screen shows the plain v10.4 cards, not a loading state.
      loadSeason().then(() => { if ((state.view || "home") === "home") renderCityPicker(); });
    }
  }

  function renderRegions() {
    const box = $("#mapRegions"); if (!box) return;
    box.innerHTML = "";
    ["all", "asia", "europe", "mena", "americas"].forEach(r => {
      const b = document.createElement("button");
      b.className = "chip" + (state.region === r ? " on" : "");
      // the unfiltered tab shows the first twelve cities, and the row right beside it
      // counts all 53 — "전체" over twelve cards read as a bug (v11.9 P1)
      b.textContent = (r === "all" && t("regionsTop")) || t("regions")[r] || r;
      b.onclick = () => { state.region = r; renderRegions(); renderCityPicker(); };
      box.appendChild(b);
    });
  }

  // The first card is the whole product promise. A daily budget answered nothing
  // (“약 20,300원” — for whom, doing what?); a Big Mac is one price everyone knows,
  // and the row under it says what a local actually pays for a meal.
  function renderCityPicker() {
    const box = $("#cityGrid"); if (!box || !state.list) return;
    const h = homeC();
    const ko = state.lang === "ko";
    const tripNowCache = tripGet();
    const bmHome = (h.base && h.base.bigmac) || null;
    const sameTxt = ko ? (h.code === "KR" ? "서울과 비슷" : "내 나라와 비슷") : "≈ home";
    const list = state.list.filter(c => state.region === "all" || c.region === state.region);
    // The home grid was all 53 cards, ~5,500px of directory that pushed everything
    // after it (the arrival guide) out of reach. A region filter shows everything it
    // matched; the unfiltered home shows the first twelve and the full list is one
    // tap away in the head button and the last row.
    const capped = state.region === "all" && list.length > 12;
    const shownList = capped ? list.slice(0, 12) : list;
    box.innerHTML = shownList.map(c => {
      const v = v9City(c.slug);
      const bm = v && v.bigmac ? v.bigmac : null;
      let badge = "", tone = "mid", pct = null;
      if (bm && bmHome) {
        pct = Math.round((conv(bm.local, c.cur, h.cur) / bmHome - 1) * 100);
        tone = pct <= -3 ? "good" : pct >= 3 ? "bad" : "mid";
      }
      const badgeTxt = pct == null ? "" : Math.abs(pct) < 3 ? sameTxt : `${pct > 0 ? "+" : "−"}${Math.abs(pct)}%`;
      if (badgeTxt) badge = `<span class="cc-ratio cc-bm ${tone}">${esc(badgeTxt)}</span>`;
      const bmHomeTxt = bm ? homePlain(conv(bm.local, c.cur, h.cur)) : null;
      const bmLocalTxt = bm ? moneyExact(bm.local, c.sym, c.cur) : null;
      const mealTxt = v && v.bench ? homePlain(conv(v.bench.meal_local, c.cur, h.cur)) : null;
      // With dates, the card keeps three rows: name / country · Big Mac · meal /
      // one alert line. The meal moves up rather than pushing a fourth row in.
      const tr = tripNowCache || null;
      const sl = tr ? seasonLine(c.slug, tr, ko) : null;
      const mealLine = mealTxt ? `${ko ? "한 끼" : "Meal"} ${mealTxt}` : "";
      const aria = [L(c.name), bmHomeTxt ? `${ko ? "빅맥" : "Big Mac"} ${bmHomeTxt}` : "", mealLine, sl ? sl.text : ""].filter(Boolean).join(", ");
      return `<button class="city-card" data-slug="${c.slug}" aria-label="${esc(aria)}">
        <span class="cc-photo"><img src="${c.im}" alt="${esc(L(c.name))}" loading="lazy" decoding="async" width="400" height="300"></span>
        <span class="cc-body">
          <span class="cc-head"><span class="cc-name">${esc(L(c.name))}</span>${badge}</span>
          <span class="cc-country">${esc(L(c.country))}${bmHomeTxt ? ` · ${ko ? "빅맥" : "Big Mac"} <b>${esc(bmHomeTxt)}</b>` : ""}</span>
          ${sl && mealTxt ? `<span class="cc-meta cc-season ${sl.tone}"><span class="cc-meal-t">${ko ? "한 끼" : "Meal"} <b>${esc(mealTxt)}</b></span><span class="cc-alert">${sl.icon} ${esc(sl.text)}</span></span>`
            : (sl ? `<span class="cc-meta cc-season ${sl.tone}"><span class="cc-alert">${sl.icon} ${esc(sl.text)}</span></span>`
            : (mealTxt ? `<span class="cc-meta"><span class="cc-meal-t">${ko ? "한 끼" : "Meal"} <b>${esc(mealTxt)}</b></span></span>` : ""))}
        </span>
      </button>`;
    }).join("") + (capped
      ? `<button type="button" class="city-more" id="cityMore">${ko ? "도시 전체" : "All cities"} ${list.length}<svg><use href="#i-chev"/></svg></button>`
      : "");
    box.querySelectorAll("[data-slug]").forEach(b => b.onclick = () => enterCity(b.dataset.slug));
    const more = box.querySelector("#cityMore");
    if (more) more.onclick = () => openAllCities();
  }

  /* ---------- city hub (표지: 이름 · 한 줄 · 숫자 하나 · 진입 카드 셋) ---------- */
  function renderHub(meta) {
    const ko = state.lang === "ko";
    const h = homeC();
    const v = v9City(meta.slug);
    const he = v9HomeEntry();
    $("#hubTopName").textContent = L(meta.name);
    const hero = v && v.hero ? (ko ? v.hero[0] : (v.hero[1] || v.hero[0])) : "";
    const countrySlug = meta.countrySlug;

    const rows = countrySlug ? checkGroups(countrySlug) : [];
    const prefs = S.prefs().chk || {};
    const done = rows.filter(r => prefs[chkKey(countrySlug, r.id)]).length;
    const chkTxt = rows.length
      ? (done >= rows.length ? (ko ? `이 도시 준비물 ${done}/${rows.length} 완료` : `${done}/${rows.length} packed`)
        : (ko ? `이 도시 준비물 ${done}/${rows.length} · ${rows.length - done}개 남음` : `${done}/${rows.length} packed · ${rows.length - done} left`))
      : (ko ? "이 도시 준비물 보기" : "Packing checklist");
    const postN = commPosts().filter(p => p.city === meta.slug).length;

    // The hub is the city's cover, not a second menu: a price strip, the real
    // spots, the neighbourhoods, the prices people ask about, then the dates.
    // The tabs already carry tips and the map, so those rows are gone.
    $("#hubBody").innerHTML = `
      <div class="hub-hero">
        <span class="hub-country">${esc(L(meta.country))}${v ? " · " + esc(meta.cur) : ""}</span>
        <div class="hub-h1row">
          <h1>${esc(L(meta.name))}</h1>
          <button type="button" class="hub-judge-btn" id="hubJudge"><svg><use href="#i-tag"/></svg>${ko ? "판정" : "Check"}</button>
        </div>
        ${hero ? `<p class="hub-line">${esc(hero)}</p>` : ""}
        <div class="hub-now" id="hubNow" hidden></div>
      </div>
      <div class="hub-photo"><img src="${esc(meta.im)}" alt="${esc(L(meta.name))}" width="800" height="500" loading="lazy" decoding="async"></div>
      <section class="hub-local" id="hubLocal" hidden></section>
      ${hubBenchHTML(meta, v, he, ko)}
      <section class="hub-lens" id="hubLens" hidden></section>
      <section class="hub-dist" id="hubDist" hidden></section>
      <section class="hub-areap" id="hubAreaP" hidden></section>
      <section class="hub-spots" id="hubSpots" hidden></section>
      <section class="hub-areas" id="hubAreas" hidden></section>
      <section class="hub-prices" id="hubPrices" hidden></section>
      ${tripGet() ? `<section class="hub-brief" id="hubBrief" hidden></section>` : ""}
      <section class="hub-season" id="hubSeason"></section>
      <div class="hub-lines">
        <button class="hub-line-row" id="hubBriefShare"><span class="hl-ico"><svg><use href="#i-copy"/></svg></span><span>${ko ? "일행 브리핑 1장 — 정상가·응급번호 보내기" : "One card for the group — prices and emergency"}</span><svg><use href="#i-chev"/></svg></button>
        <button class="hub-line-row" id="hubCheck"><span class="hl-ico"><svg><use href="#i-bag"/></svg></span><span>${esc(chkTxt)}</span><svg><use href="#i-chev"/></svg></button>
        <button class="hub-line-row" id="hubComm"><span class="hl-ico"><svg><use href="#i-chat"/></svg></span><span>${ko ? `이 도시 이야기 보기 · ${postN}개` : `${postN} city posts`}</span><svg><use href="#i-chev"/></svg></button>
      </div>`;
    const hj = $("#hubJudge"); if (hj) hj.onclick = () => openQuickJudge(meta.slug);
    const hc = $("#hubCheck"); if (hc) hc.onclick = () => openChecklist(countrySlug);
    const hm = $("#hubComm"); if (hm) hm.onclick = () => openCommunity(meta.slug);
    const hbs = $("#hubBriefShare"); if (hbs) hbs.onclick = () => openTripBrief(meta.slug);
    const hubEl = $(".hub");
    if (hubEl) hubEl.classList.toggle("has-brief", !!tripGet());
    paintHubSpots(meta);
    paintHubAreas(meta);
    paintHubNow(meta);
    paintHubLocal(meta);
    paintHubPrices(meta);
    paintHubLens(meta, v, ko);
    paintHubDist(meta, null, ko);
    paintHubAreaPrices(meta, ko);
    if (tripGet()) paintBrief(meta);
    // the dates panel sits above this month's card instead of replacing it: v11.6
    // traded the 12월의 방콕 card (and its holidays) for the briefing the moment a
    // date was entered, so the traveller lost information by asking for more.
    paintSeason(meta);
    paintHubPacking(meta);
    renderQuickBar();
    // On a 1440px screen the old grid put the photo in the right column and left
    // two thirds of the page blank under it. The sections now pack into two
    // independent columns (mobile keeps the DOM order exactly as it was).
    hubFlat = null;
    hubLayout();
    bindHubResize();
  }

  /* The hub's packing row counted the country's entry kit while My trip showed the
     city's 13–14 items. Same row, same data source now: the city packing list. */
  async function paintHubPacking(meta) {
    const box = $("#hubCheck"); if (!box) return;
    const ko = state.lang === "ko";
    const data = await loadPK120();
    const c = data && data.cities[meta.slug];
    if (!c || !c.items.length) return;
    if (!box.isConnected || state.city !== meta.slug) return;
    const prefs = S.prefs().chk || {};
    const done = c.items.filter(i => prefs[pkKey(meta.slug, i.id)]).length;
    const n = c.items.length;
    const label = done >= n
      ? (ko ? `이 도시 준비물 ${done}/${n} 완료` : `${done}/${n} packed`)
      : (ko ? `이 도시 준비물 ${done}/${n} · ${n - done}개 남음` : `${done}/${n} packed · ${n - done} left`);
    const spans = box.querySelectorAll("span");
    if (spans[1]) spans[1].textContent = label;
    box.onclick = () => openCityPacking(meta.slug);
  }

  /* ---------- PC hub: two packed columns, mobile order untouched ---------- */
  let hubFlat = null;
  let hubResizeBound = false;
  function hubLayout() {
    const body = $("#hubBody");
    if (!body) return;
    if (!body.querySelector(".hub-col")) hubFlat = Array.from(body.children);
    if (!hubFlat || !hubFlat.length || !hubFlat[0].isConnected) return;
    const pc = window.matchMedia("(min-width:1024px)").matches;
    if (!pc) {
      if (body.querySelector(".hub-col")) {
        body.classList.remove("hub-cols");
        hubFlat.forEach(el => body.appendChild(el));
      }
      return;
    }
    if (body.querySelector(".hub-col")) return;
    const side = document.createElement("div");
    side.className = "hub-col hub-col-side";
    const main = document.createElement("div");
    main.className = "hub-col hub-col-main";
    const sideSel = ".hub-photo, .hub-prices, .hub-areas, .hub-season, .hub-brief";
    hubFlat.forEach(el => (el.matches && el.matches(sideSel) ? side : main).appendChild(el));
    body.appendChild(main);
    body.appendChild(side);
    body.classList.add("hub-cols");
  }
  function bindHubResize() {
    if (hubResizeBound) return;
    hubResizeBound = true;
    let raf = 0;
    window.addEventListener("resize", () => {
      if (state.view !== "hub") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(hubLayout);
    });
  }

  /* ---------- hub: the four numbers a traveller compares first ---------- */
  function hubBenchHTML(meta, v, he, ko) {
    const h = homeC();
    const cells = [];
    const ex = v && v.example;
    const hb = he && he.bench;
    const ratioEm = (r) => (r && isFinite(r) ? `<em class="hbn-r ${ratioTone(r)}">${esc(ratioTxt(r))}</em>` : "");
    const bm = v && v.bigmac;
    if (bm && bm.local != null) {
      const pct = bm.pct;
      // same phrasing as the other three tiles, so one strip reads as one sentence
      const em = pct != null
        ? `<em class="hbn-r ${pct <= -5 ? "good" : pct >= 5 ? "bad" : "mid"}">${esc(ratioTxt(1 + pct / 100))}</em>`
        : "";
      cells.push({ l: ko ? "빅맥 지수" : "Big Mac", v: money(bm.local, meta.sym, meta.cur), h: homeLabel(conv(bm.local, meta.cur, h.cur)), em });
    }
    const addEx = (label, amt, base) => {
      if (amt == null) return;
      const r = base ? conv(amt, meta.cur, h.cur) / base : null;
      cells.push({ l: label, v: money(amt, meta.sym, meta.cur), h: homeLabel(conv(amt, meta.cur, h.cur)), em: ratioEm(r) });
    };
    addEx(ko ? "로컬 한 끼 중위" : "Local meal (median)", ex && ex.meal, hb ? hb.meal_local : null);
    addEx(ko ? "카페 커피" : "Coffee", ex && ex.coffee, hb ? hb.coffee : null);
    const air = (meta.m || []).find(x => x.k === "air");
    const at = meta.airTaxi;
    const airLabel = air ? L(air.n) : "";
    const airWord = (lbl) => (/철도|rail|train/i.test(lbl) ? (ko ? "철도" : "rail")
      : /버스|bus|플라이어웨이|flyaway/i.test(lbl) ? (ko ? "버스" : "bus")
        : /보트|boat|ferry|수상/i.test(lbl) ? (ko ? "보트" : "boat") : lbl);
    if (at) {
      // Only a real taxi row may sit under "공항 택시"; the rail/bus fare goes in the aside.
      const alt = air && !/택시|taxi/i.test(airLabel)
        ? `<em class="hbn-r alt">${esc(airWord(airLabel))} ${esc(fareFrom(air.f, meta.sym, meta.cur))}</em>` : "";
      cells.push({ l: ko ? "공항 택시" : "Airport taxi", v: range({ f: at.f }, meta), h: homeAmtRange(at.f[0], at.f[1], meta.cur), em: alt });
    } else if (air) {
      // No taxi row in this city's data: name what the number really is.
      cells.push({ l: airLabel || (ko ? "공항 교통" : "Airport transfer"), v: fareRange(air.f, meta.sym, meta.cur), h: homeAmtRange(air.f[0], air.f[1], meta.cur), em: "" });
    }
    if (!cells.length) return "";
    return `<section class="hbn" aria-label="${ko ? "기준 물가" : "Benchmark prices"}">
        ${cells.map(c => `<div class="hbn-cell"><span class="hbn-l">${esc(c.l)}</span><b class="hbn-v">${esc(c.v)}</b><span class="hbn-h">${esc(c.h)}</span>${c.em}</div>`).join("")}
      </section>
      <p class="hub-stamp">${ko ? "기준" : "data"} ${updatedTxt()}${fxLine(meta.cur) ? " · " + esc(fxLine(meta.cur)) : ""} · ${ko ? "일반 상권 중위값" : "median, ordinary districts"}</p>`;
  }

  /* ---------- hub: the right now briefing (rhythm + one LocalVibe line) ---------- */
  // C1: what the clock means today, in one card: the current local slot, the next
  // one, and the LocalVibe card for that time of day. Nothing here claims live
  // opening hours — the rhythm is the city's average day.
  async function paintHubNow(meta) {
    const box = $("#hubNow"); if (!box) return;
    const ko = state.lang === "ko";
    let data = null;
    try { data = await loadLocal(); } catch (e) { }
    await loadRhythm();
    if (!box.isConnected || state.city !== meta.slug) return;
    const clock = cityClock(meta.slug);
    if (!clock) return;
    const rows = (RH.data && RH.data.cities && RH.data.cities[meta.slug]) || [];
    const cur = slotAt(rows, clock.min), nxt = nextSlot(rows, clock.min);
    if (!cur) return;
    const st = cur[2];
    const lbl = RH_LBL[st] || RH_LBL.closed;
    const wdTxt = ko ? (WD_KO[clock.wd] || clock.wd) : clock.wd;
    const cards = (data && data.cities && data.cities[meta.slug]) || [];
    // pick the card that belongs to the coming slot (night market, breakfast…)
    const words = String(slotWord(nxt || cur, ko)).split(/[·,/]/).map(x => x.trim()).filter(x => x.length > 1);
    let idx = cards.findIndex(c => {
      const hay = `${ko ? c.title.ko : c.title.en} ${ko ? c.body.ko : c.body.en}`;
      return words.some(w => hay.includes(w));
    });
    const matched = idx >= 0;
    const c = matched ? cards[idx] : cards[0];
    // One scene, one action. The tip itself stays down in LocalVibe so the same
    // sentence is not printed twice on one screen (v11.6 printed it twice).
    const scene = c ? (matched ? (ko ? c.title.ko : c.title.en) : (ko ? c.title.ko : c.title.en)) : "";
    box.hidden = false;
    box.innerHTML = `<div class="hn-top"><span>${ko ? "지금 이 도시 한 장면" : "Right now, here"}</span><b>${esc(clock.hhmm)}</b><em>${esc(wdTxt)}</em></div>
      <p class="hn-line"><i class="hn-dot ${esc(st)}"></i>${esc(ko ? lbl[0] : lbl[1])}${cur && slotWord(cur, ko) ? `<b class="hn-act-t">${esc(slotWord(cur, ko))}</b>` : ""}${nxt && nxt !== cur ? `<span>${ko ? "다음" : "next"} ${esc(nxt[0])} ${esc(slotWord(nxt, ko))}</span>` : ""}</p>
      ${scene ? `<p class="hn-scene"><span>💡</span><b>${esc(matched ? (ko ? "지금 할 한 가지 · " : "one thing now · ") : (ko ? "이 도시 메모 · " : "city note · "))}${esc(scene)}</b></p>` : ""}
      <div class="hn-acts">
        <button type="button" class="hn-act" data-hnow-act="spot"><svg><use href="#i-pin"/></svg>${ko ? "스팟" : "Spots"}</button>
        <button type="button" class="hn-act" data-hnow-act="judge"><svg><use href="#i-tag"/></svg>${ko ? "3초 판정" : "Check price"}</button>
        <button type="button" class="hn-act" data-hnow-act="card"><svg><use href="#i-chat"/></svg>${ko ? "쇼카드" : "Show card"}</button>
      </div>`;
    const pickSpot = async () => {
      // the whole city's spots, not whichever one the tip happens to name
      go("#/c/" + meta.slug + "/spots");
    };
    box.querySelectorAll("[data-hnow-act]").forEach(b => b.onclick = async () => {
      const what = b.dataset.hnowAct;
      if (what === "spot") return pickSpot();
      if (what === "judge") return openQuickJudge(meta.slug);
      let pack = state.packs[meta.slug] || null;
      if (!pack) { try { pack = await loadCity(meta.slug); } catch (e) { return; } }
      openShowcards(pack, "order");
    });
  }

  /* ---------- hub: the neighbourhoods, one line each ---------- */
  // v11.6 left this undefined while "use strict" was on, so every neighbourhood
  // card and its map button threw before go() ran. It now carries the area a
  // visitor asked for into the spots map (chip on, list filtered).
  let pendingSpotArea = null;
  const AREA_KIND_WORD = {
    sight: ["사원·유적", "sights"], market: ["시장", "market"], food: ["맛집", "food"],
    night: ["밤거리", "nightlife"], shop: ["쇼핑", "shops"], area: ["산책", "walks"],
  };
  async function paintHubAreas(meta) {
    const box = $("#hubAreas");
    if (!box) return;
    const ko = state.lang === "ko";
    let data;
    try { data = await loadSpots(); } catch (e) { return; }
    if (!box.isConnected || state.city !== meta.slug) return;
    const city = (data.cities || {})[meta.slug];
    if (!city) return;
    const list = (city.areas || []).map(a => {
      const ss = (city.spots || []).filter(s => s.a === a.id);
      const kinds = {};
      ss.forEach(s => { kinds[s.k || "sight"] = (kinds[s.k || "sight"] || 0) + 1; });
      const vibe = Object.keys(kinds).sort((x, y) => kinds[y] - kinds[x]).slice(0, 2)
        .map(k => (AREA_KIND_WORD[k] || AREA_KIND_WORD.sight)[ko ? 0 : 1]).join(" · ");
      const fees = ss.map(s => s.fee).filter(f => f > 0);
      const lo = fees.length ? Math.min(...fees) : 0, hi = fees.length ? Math.max(...fees) : 0;
      const price = fees.length
        ? (lo === hi
          ? (ko ? `${ss.length}곳 · 유료 ${fees.length} · ${meta.sym}${shortNum(lo, meta.cur)}` : `${ss.length} spots · ${fees.length} paid · ${meta.sym}${shortNum(lo, meta.cur)}`)
          : (ko ? `${ss.length}곳 · 유료 ${fees.length} · ${meta.sym}${shortNum(lo, meta.cur)}–${shortNum(hi, meta.cur)}` : `${ss.length} spots · ${fees.length} paid · ${meta.sym}${shortNum(lo, meta.cur)}–${shortNum(hi, meta.cur)}`))
        : (ko ? `${ss.length}곳 · 무료로 걷기` : `${ss.length} spots · free to walk`);
      return { a, n: ss.length, vibe, price };
    }).filter(x => x.n >= 2).sort((x, y) => y.n - x.n).slice(0, 6);
    if (!list.length) return;
    box.hidden = false;
    box.innerHTML = `<div class="hs-head"><h2>${ko ? "동네 한눈에" : "Neighbourhoods"}</h2><button type="button" class="hs-all" data-hsmap>${ko ? "지도" : "Map"}<svg><use href="#i-chev"/></svg></button></div>
      <div class="ha-grid">${list.map(x => `<button type="button" class="ha-card" data-area="${esc(x.a.id)}">
        <b>${esc(L(x.a.n))}</b><span class="ha-v">${esc(x.vibe)}</span><em>${esc(x.price)}</em></button>`).join("")}</div>`;
    const map = box.querySelector("[data-hsmap]");
    if (map) map.onclick = () => { pendingSpotArea = null; go("#/c/" + meta.slug + "/spots"); };
    box.querySelectorAll("[data-area]").forEach(b => b.onclick = () => {
      go("#/c/" + meta.slug + "/hood/" + b.dataset.area);
    });
  }

  /* ---------- LocalVibe: the city's own clock and rhythm ---------- */
  const RH = { data: null, loading: null };
  async function loadRhythm() {
    if (RH.data) return RH.data;
    if (!RH.loading) RH.loading = fetch("data/city_rhythm.json", { cache: "no-cache" })
      .then(r => r.json()).then(j => { RH.data = j; return j; }).catch(() => null);
    return RH.loading;
  }
  const toMin = (t) => { const p = String(t).split(":").map(Number); return (p[0] % 24) * 60 + (p[1] || 0); };
  const pad2 = (n) => String(n).padStart(2, "0");
  /* Local wall clock from the city's IANA zone — never a fixed offset, because
     daylight saving moves Europe, the US and Australia by an hour. */
  const WD_KO = { Mon: "월", Tue: "화", Wed: "수", Thu: "목", Fri: "금", Sat: "토", Sun: "일" };
  function cityClock(slug) {
    const cs = seasonCity(slug);
    const tz = cs && cs.tz;
    if (!tz) return null;
    try {
      const parts = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", weekday: "short", hour12: false })
        .formatToParts(new Date());
      const g = (k) => (parts.find(x => x.type === k) || {}).value;
      const hh = Number(g("hour")) % 24;
      return { hhmm: `${pad2(hh)}:${g("minute")}`, min: hh * 60 + Number(g("minute")), wd: g("weekday"), tz };
    } catch (e) { return null; }
  }
  function slotAt(slots, min) {
    const list = slots || [];
    for (const s of list) {
      const a = toMin(s[0]), b = toMin(s[1]) || 1440;
      if (a <= b ? (min >= a && min < b) : (min >= a || min < b)) return s;
    }
    // a 20-minute gap between two slots should not read as "closed"
    const before = list.filter(s => toMin(s[0]) <= min).sort((x, y) => toMin(y[0]) - toMin(x[0]))[0];
    return before || list[list.length - 1] || null;
  }
  function nextSlot(slots, min) {
    const ahead = (slots || []).map(s => ({ s, a: toMin(s[0]) })).filter(x => x.a > min).sort((x, y) => x.a - y.a)[0];
    return ahead ? ahead.s : (slots || [])[0];
  }
  // A rhythm slot is [start, end, state, ko label, en label]. The hub card read
  // slot[3] whatever the language, so an English screen said
  // "in full swing 야시장·노점".
  const slotWord = (slot, ko) => (slot ? L(ko ? slot[3] : (slot[4] || slot[3])) : "");
  const RH_LBL = {
    peak: ["한창", "in full swing"], open: ["영업 중", "open"],
    break: ["브레이크·한산", "break, quiet"], closed: ["닫힘", "shut"],
  };
  // The pill already says 닫힘/shut, so a closed slot's own label repeated it: the
  // message read "닫힘 · 다음 06:00 닫힘". Drop the duplicate (v11.9 P1).
  const slotIsStateWord = (slot, st, ko) => {
    const w = RH_LBL[st] || RH_LBL.closed;
    const txt = slotWord(slot, ko).trim();
    return !!txt && (txt === w[0] || txt === w[1]);
  };
  function rhythmHTML(slug, ko) {
    const rows = (RH.data && RH.data.cities && RH.data.cities[slug]) || [];
    if (!rows.length) return "";
    const clock = cityClock(slug);
    const min = clock ? clock.min : null;
    const cur = min != null ? slotAt(rows, min) : null;
    const nxt = min != null ? nextSlot(rows, min) : null;
    const segs = rows.flatMap(s => {
      const a = toMin(s[0]);
      const b = toMin(s[1]) || 1440;
      // 23:00–07:00 wraps midnight: draw it as 23–24 and 0–7, not a negative width.
      return b > a ? [[a, b, s[2]]] : [[a, 1440, s[2]], [0, b, s[2]]];
    }).map(([a, b, k]) => `<i class="rh-seg ${esc(k)}" style="left:${(a / 14.4).toFixed(2)}%;width:${((b - a) / 14.4).toFixed(2)}%"></i>`).join("");
    const state = cur ? cur[2] : "closed";
    const lbl = RH_LBL[state] || RH_LBL.closed;
    let msg;
    if (cur) {
      const bits = [];
      const curTxt = slotWord(cur, ko);
      if (curTxt && !slotIsStateWord(cur, state, ko)) bits.push(curTxt);
      if (nxt && nxt !== cur) {
        bits.push(`${ko ? "다음" : "next"} ${nxt[0]} ${slotWord(nxt, ko)}`.trim());
      } else {
        bits.push(ko ? "오늘 마지막 시간대" : "last slot today");
      }
      msg = bits.join(" · ");
    } else {
      msg = ko ? "지금 시각을 불러오지 못했어요 — 하루 흐름만 보여드립니다" : "Couldn't read the local clock — showing the day's shape only";
    }
    return `<div class="rh">
      <div class="rh-top">
        ${clock ? `<b>${esc(clock.hhmm)}</b><span>${esc(ko ? (WD_KO[clock.wd] || clock.wd) : clock.wd)}</span>` : ""}
        ${clock ? `<em class="rh-pill ${esc(state)}">${esc(ko ? lbl[0] : lbl[1])}</em>` : ""}
        <span class="rh-tz">${esc(ko ? "현지 시각" : "local time")}</span>
      </div>
      <div class="rh-bar">${segs}${clock ? `<i class="rh-now" style="left:${(min / 14.4).toFixed(2)}%"></i>` : ""}</div>
      <div class="rh-hrs"><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div>
      <div class="rh-leg" aria-hidden="true">
        <span><i class="sw now"></i>${ko ? "지금" : "now"}</span>
        <span><i class="sw peak"></i>${ko ? "한창" : "in full swing"}</span>
        <span><i class="sw open"></i>${ko ? "영업" : "open"}</span>
        <span><i class="sw brk"></i>${ko ? "브레이크·한산" : "break, quiet"}</span>
        <span><i class="sw closed"></i>${ko ? "닫힘" : "shut"}</span>
      </div>
      <p class="rh-note">${ko ? "‘한창’은 현지인이 가장 많이 나오는 시간대라는 뜻이에요. 실제 영업 여부는 현장에서 확인하세요." : "‘In full swing’ means the hour locals come out most; check actual opening hours on the ground."}</p>
      <p class="rh-msg">${esc(msg)}</p>
    </div>`;
  }

  /* ---------- hub: LocalVibe — how the city actually runs ---------- */
  const LOCAL = { data: null, loading: null };
  async function loadLocal() {
    if (LOCAL.data) return LOCAL.data;
    if (!LOCAL.loading) LOCAL.loading = fetch("data/like_local.json", { cache: "no-cache" })
      .then(r => r.json()).then(j => { LOCAL.data = j; return j; }).catch(() => null);
    return LOCAL.loading;
  }

  /* ---------- v12.0 collections (lazy, separate from the first bundle) ----------
     LocalVibe 240 cards, 25-language phrase packs (762 entries), 53-city packing
     (684 items). Each is fetched the first time a screen needs it, so the home
     bundle does not grow by ~390 KB before the first paint. */
  const LV120 = { data: null, loading: null };
  function loadLV120() {
    if (LV120.data) return Promise.resolve(LV120.data);
    if (!LV120.loading) LV120.loading = fetch("data/localvibe.json", { cache: "no-cache" })
      .then(r => r.json()).then(j => { LV120.data = j; return j; }).catch(() => null);
    return LV120.loading;
  }
  const PH120 = { data: null, loading: null };
  function loadPH120() {
    if (PH120.data) return Promise.resolve(PH120.data);
    if (!PH120.loading) PH120.loading = fetch("data/phrases.json", { cache: "no-cache" })
      .then(r => r.json()).then(j => { PH120.data = j; return j; }).catch(() => null);
    return PH120.loading;
  }
  const PK120 = { data: null, loading: null };
  function loadPK120() {
    if (PK120.data) return Promise.resolve(PK120.data);
    if (!PK120.loading) PK120.loading = fetch("data/packing.json", { cache: "no-cache" })
      .then(r => r.json()).then(j => { PK120.data = j; return j; }).catch(() => null);
    return PK120.loading;
  }
  const SLOT_EN = { "아침": "morning", "낮": "day", "노을": "sunset", "밤": "night", "심야": "late night" };
  const SLOT_ORDER = ["아침", "낮", "노을", "밤", "심야"];
  const slotLabel = (slot, ko) => (ko ? slot : (SLOT_EN[slot] || slot));
  function lvCards(data, slug) {
    const c = data && data.cities && data.cities[slug];
    return (c && c.cards) || [];
  }
  async function paintHubLocal(meta) {
    const box = $("#hubLocal");
    if (!box) return;
    const ko = state.lang === "ko";
    const data = await loadLV120();
    const cards = data ? lvCards(data, meta.slug) : [];
    await loadRhythm();
    if (!box.isConnected || state.city !== meta.slug) return;
    if (cards.length) {
      // 2nd place on the city page: the time-of-day scene, then how locals live it.
      box.hidden = false;
      box.innerHTML = `<div class="hs-head"><h2>LocalVibe</h2><span class="hs-n">${ko ? `현지인은 이렇게 산다 · ${cards.length}편` : `${cards.length} local scenes`}</span></div>
        ${rhythmHTML(meta.slug, ko)}
        <div class="lv-list lv-list-hub">${cards.map((c, i) => `<button type="button" class="lv-sheet-row" data-lv-open="${i}">
          <span class="lv-row-slot">${esc(slotLabel(c.slot, ko))}</span>
          <span class="lv-sheet-t"><b>${esc(ko ? c.title[0] : (c.title[1] || c.title[0]))}</b>
            <em>${esc(c.word)}${c.pron ? ` · ${esc(c.pron)}` : ""}${c.area ? ` · ${esc(c.area)}` : ""}</em>
            <span>${esc(clip(c.routine, 64))}</span></span>
          <svg class="lv-chev"><use href="#i-chev"/></svg></button>`).join("")}</div>`;
      box.querySelectorAll("[data-lv-open]").forEach(b => b.onclick = () => openLocalVibeCard(meta.slug, +b.dataset.lvOpen));
      return;
    }
    // legacy cards (like_local.json) for a city the new collection misses
    let legacy;
    try { legacy = await loadLocal(); } catch (e) { return; }
    if (!box.isConnected || state.city !== meta.slug) return;
    const rows = (legacy && legacy.cities && legacy.cities[meta.slug]) || [];
    if (!rows.length) return;
    box.hidden = false;
    box.innerHTML = `<div class="hs-head"><h2>LocalVibe</h2><span class="hs-n">${ko ? "현지인만 아는 이 도시의 하루" : "How locals actually live in this city"}</span></div>
      ${rhythmHTML(meta.slug, ko)}
      <div class="lv-rail">${rows.map((r, i) => {
        let dont = r.dont ? (ko ? r.dont.ko : r.dont.en) : "";
        let tip = r.do ? (ko ? r.do.ko : r.do.en) : (ko ? r.tip.ko : r.tip.en);
        // some tips are really warnings: never print them under ✓
        if (tip && /(마세요|하지 마|금지|안 됩니다|닫|끝납|없습니다|없어요|피하|주의|조심|브레이크타임|떨어집|붐빕|줄이 깁|별도 요금|do not|don't|never|avoid|closes|closed|shut|sells out)/i.test(tip)) {
          if (!dont) dont = tip;
          tip = "";
        }
        return `<button type="button" class="lv-card" data-lv="${i}">
        <span class="lv-ph${r.img ? "" : " noimg"}">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy" decoding="async">` : ""}<span class="lv-w">${esc(r.word)}</span>${r.name ? `<span class="lv-spot">${esc((r.rel === "example" ? (ko ? "예: " : "e.g. ") : "") + L(r.name))}</span>` : ""}</span>
        <span class="lv-tx"><b>${esc(ko ? r.title.ko : r.title.en)}</b>
          <span class="lv-b">${esc(ko ? r.body.ko : r.body.en)}</span>
          ${(dont || tip) ? `<span class="lv-tips">
            ${dont ? `<em class="lv-x"><i>✕</i>${esc(dont)}</em>` : ""}
            ${tip ? (dont ? `<em class="lv-n"><i>·</i>${esc(tip)}</em>` : `<em class="lv-o"><i>✓</i>${esc(tip)}</em>`) : ""}</span>` : ""}
        </span>
      </button>`; }).join("")}</div>`;
    box.querySelectorAll("[data-lv]").forEach(b => b.onclick = async () => {
      const r = rows[+b.dataset.lv];
      if (!r || !r.spot) return go("#/c/" + meta.slug + "/spots");
      let spots;
      try { spots = await loadSpots(); } catch (e) { return; }
      const s = ((spots.cities || {})[meta.slug] || { spots: [] }).spots.find(x => x.id === r.spot);
      if (!s) return go("#/c/" + meta.slug + "/spots");
      let pack = state.packs[meta.slug] || null;
      if (!pack) { try { pack = await loadCity(meta.slug); } catch (e) { } }
      openSpotCard(meta, s, pack);
    });
  }

  /* ---------- hub: the eight prices people ask about ---------- */
  const HUB_PRICE_WANT = [
    { re: /로컬 한 끼|현지 한 끼|한 끼 식사|local meal|one meal|street meal/i, ko: "한 끼 (범위)", en: "A meal (range)" },
    { re: /아메리카노|카페 커피|커피|coffee|americano/i, ko: "커피", en: "Coffee", not: /아이스크림|ice cream/i },
    // "Airport transport", not "airport rail": Tokyo and Paris answer with a bus, and
    // v11.6 printed a limousine bus under a rail label. A rail row still wins.
    { re: /공항철도|공항 철도|공항급행|공항버스|공항 리무진|공항 MRT|airport (rail|express|bus|limousine|train)|RER B|Skyliner|모노레일|monorail/i, ko: "공항 교통", en: "Airport transfer", prefer: /철도|rail|RER|Skyliner|MRT|모노레일|monorail|train/i },
    { re: /마사지|massage|스파(?!게티)|\bspa\b/i, ko: "마사지", en: "Massage" },
    { re: /유심|\bSIM\b/i, ko: "유심", en: "SIM card" },
    { re: /맥주|\bbeer\b/i, ko: "맥주", en: "Beer", not: /막대|barrel/i },
    { re: /생수|bottled water|water, 1/i, ko: "생수", en: "Water", not: /(?:[2-9]|\d{2,})\s*(병|개입|개|팩|봉|캔)|pack|multipack|×/i },
    { re: /입장|ticket|입장료/i, ko: "입장료", en: "Entry", prefer: /입장|entry|관광|박물관|museum|전망대|observatory|tower|탑|temple|사원|유적|ruins|투어|tour/i, not: /클럽|club|오페라|발레|opera|ballet|공연|show|concert|뮤지컬|musical|유흥|nightlife/i },
  ];
  // a 12-bottle pack is not the price of a bottle; a club entry is not an entry ticket
  const MULTIPACK_RE = /(?:[2-9]|\d{2,})\s*(병|개입|병입|팩|봉지|캔|세트)|\d+\s*[×x]\s*\d|multipack|pack of|six-pack/i;
  async function paintHubPrices(meta) {
    const box = $("#hubPrices");
    if (!box) return;
    const ko = state.lang === "ko";
    let pack;
    try { pack = await loadCity(meta.slug); } catch (e) { return; }
    if (!box.isConnected || state.city !== meta.slug) return;
    const items = (pack.items || []).filter(i => i.f && i.f[0] > 0 && !MULTIPACK_RE.test(`${i.n[0]} ${i.n[1] || ""}`));
    const picked = [];
    const used = new Set();
    HUB_PRICE_WANT.forEach(w => {
      const pool = items.filter(i => (w.re.test(i.n[0]) || w.re.test(i.n[1] || "")) && L(i.n).length <= 24 && !(w.not && w.not.test(`${i.n[0]} ${i.n[1] || ""}`)));
      const hit = (w.prefer ? pool.filter(i => w.prefer.test(`${i.n[0]} ${i.n[1] || ""}`)).sort((a, b) => (b.top === 1) - (a.top === 1) || L(a.n).length - L(b.n).length)[0] : null)
        || pool.sort((a, b) => (b.top === 1) - (a.top === 1) || L(a.n).length - L(b.n).length)[0];
      if (hit && !used.has(hit.id)) { used.add(hit.id); picked.push({ w, it: hit }); }
    });
    if (!picked.length) return;
    box.hidden = false;
    box.innerHTML = `<div class="hs-head"><h2>${ko ? "대표 시세" : "What things cost"}</h2><span class="hs-n">${ko ? `전체 ${pack.items.length}개` : `${pack.items.length} items`}</span></div>
      <div class="hp-list">${picked.map(({ w, it }) => `<button type="button" class="hp-row" data-pitem="${esc(it.id)}">
        <span class="hp-t"><b>${esc(ko ? w.ko : w.en)}</b><em>${esc(L(it.n))}</em></span>
        <span class="hp-p"><b>${esc(range(it, pack))}</b><em>${esc(homeRangeShort(it, pack.cur))}</em></span>
      </button>`).join("")}</div>
      <button type="button" class="hp-all" id="hubPricesAll">${ko ? `전체 ${pack.items.length}개 품목 보기` : `See all ${pack.items.length} items`}<svg><use href="#i-chev"/></svg></button>`;
    box.querySelectorAll("[data-pitem]").forEach(b => b.onclick = () => {
      const it = (pack.items || []).find(i => i.id === b.dataset.pitem);
      if (it) openItem(pack, it);
    });
    const all = $("#hubPricesAll");
    if (all) all.onclick = () => go("#/c/" + meta.slug + "/prices");
  }

  /* ---------- hub without dates: this month's weather, in one line ---------- */
  async function paintSeason(meta) {
    const box = $("#hubSeason");
    if (!box) return;
    const ko = state.lang === "ko";
    await loadSeason();
    const cs = seasonCity(meta.slug);
    if (!cs || !box.isConnected || state.city !== meta.slug) return;
    const today = todayIn(cs.tz);
    const m = +today.slice(5, 7);
    const cm = (cs.climate.months || [])[m - 1];
    if (!cm) return;
    const season = (cs.climate.seasons || []).find(sn => (sn.from <= sn.to ? (m >= sn.from && m <= sn.to) : (m >= sn.from || m <= sn.to)));
    // climate text is {ko,en}, so L() (which reads [ko,en]) returned "" and the
    // card printed "22~31° · 비 4일" with the season name and packing line missing.
    const seasonTxt = season ? LB(season.label) : "";
    const packTxt = season ? LB(season.pack) : "";
    const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const events = holidayHits(cs, today, addDays(today, 30)).slice(0, 3);
    box.innerHTML = `<div class="hbs-head"><h2>${ko ? `${m}월의 ${L(meta.name)}` : `${L(meta.name)} in ${MON[m - 1]}`}</h2>
        <button type="button" class="hs-all" data-season-dates>${ko ? "날짜 넣기" : "Add dates"}<svg><use href="#i-chev"/></svg></button></div>
      <p class="hbs-line"><b>${cm.lo}~${cm.hi}°</b>${seasonTxt ? ` · ${esc(seasonTxt)}` : ""} · ${ko ? `비 ${cm.rain_days}일/월` : `${cm.rain_days} wet days/mo`}</p>
      ${packTxt ? `<p class="hbs-pack">${esc(packTxt)}</p>` : ""}
      ${events.length ? `<ul class="hb-events">${events.map(x => {
        const act = impactAction(x.h, ko);
        return `<li><span class="he-d">${x.date ? mmdd(x.date) : ""}</span><div><b>${esc(shortName(x.h.name, ko, 16))}</b><span>${esc(LB(x.h.note))}</span>${act ? `<em>${esc(act)}</em>` : ""}</div></li>`;
      }).join("")}</ul>` : ""}`;
    const b = box.querySelector("[data-season-dates]");
    if (b) b.onclick = () => openTripSheet(meta.slug);
  }

  /* ---------- hub photo strip: the city's own spots, not stock photos ---------- */
  // Five or six real spots with a licensed photo, ranked so a city shows a sight,
  // a market and a place to eat rather than five temples in a row.
  const spotRank = (s) => (s.rating || 4) * 10 + Math.log10((s.reviews || 1) + 1);
  // A sight, a market and a place to eat say more about a city than three temples,
  // so the kind sets the order and the rating only breaks ties inside it.
  const SPOT_PRIO = { sight: 0, market: 1, food: 2, night: 3, area: 4, shop: 5 };
  function spotRailPick(city, max) {
    const spots = ((city && city.spots) || []).filter(s => s && s.img && s.n);
    const sorted = spots.slice().sort((a, b) =>
      ((SPOT_PRIO[a.k] != null ? SPOT_PRIO[a.k] : 6) - (SPOT_PRIO[b.k] != null ? SPOT_PRIO[b.k] : 6)) || (spotRank(b) - spotRank(a)));
    const out = [], per = {};
    for (const s of sorted) {
      const k = s.k || "sight";
      if ((per[k] || 0) >= 2) continue;
      per[k] = (per[k] || 0) + 1;
      out.push(s);
      if (out.length >= max) break;
    }
    for (const s of sorted) {
      if (out.length >= max) break;
      if (out.indexOf(s) < 0) out.push(s);
    }
    return out;
  }
  function spotRailCard(s, meta, ko) {
    const k = SPOT_KIND[s.k] || SPOT_KIND.sight;
    const line = [spotPrice(s, meta, ko, true), s.rating ? `★ ${Number(s.rating).toFixed(1)}` : ""].filter(Boolean).join(" · ");
    return `<button type="button" class="hs-card" data-hspot="${esc(s.id)}">
      <span class="hs-ph"><img src="${esc(s.img)}" alt="" width="280" height="350" loading="lazy" decoding="async"><span class="hs-k"><i style="--kc:${esc(k[2])}"></i>${esc(ko ? k[0] : k[1])}</span></span>
      <span class="hs-n">${esc(L(s.n))}</span>
      <span class="hs-m">${esc(line)}</span>
    </button>`;
  }
  function bindSpotRail(box, picked, meta) {
    box.querySelectorAll("[data-hspot]").forEach(b => b.onclick = async () => {
      const s = picked.find(x => x.id === b.dataset.hspot);
      if (!s) return;
      let pack = state.packs[meta.slug] || null;
      if (!pack) { try { pack = await loadCity(meta.slug); } catch (e) { } }
      openSpotCard(meta, s, pack);
    });
  }
  async function paintHubSpots(meta) {
    const box = $("#hubSpots");
    if (!box) return;
    const ko = state.lang === "ko";
    let data;
    try { data = await loadSpots(); } catch (e) { return; }
    if (!box.isConnected || state.city !== meta.slug || state.view !== "hub") return;
    const picked = spotRailPick((data.cities || {})[meta.slug], 6);
    if (!picked.length) return;
    box.hidden = false;
    box.innerHTML = `<div class="hs-head"><h2>${ko ? "꼭 가볼 곳" : "Worth the detour"}</h2>
        <button type="button" class="hs-all" data-hsall>${ko ? "스팟 지도" : "Spots map"}<svg><use href="#i-chev"/></svg></button></div>
      <div class="hs-rail">${picked.map(s => spotRailCard(s, meta, ko)).join("")}</div>`;
    const all = box.querySelector("[data-hsall]");
    if (all) all.onclick = () => go("#/c/" + meta.slug + "/spots");
    bindSpotRail(box, picked, meta);
    // the spots row's own thumbnail in the hub card, so the row is not just text
    const shot = $("#hcShot");
    if (shot && picked[0]) shot.innerHTML = `<img src="${esc(picked[0].img)}" alt="" loading="lazy" decoding="async">`;
  }

  /* ---------- prices: the item list first, the home comparison beside it ---------- */
  // A "one day" total is a personal number, not a city fact: the page now opens
  // on what things actually cost, sorted by category.
  function renderPrices(pack) {
    const ko = state.lang === "ko";
    const h = homeC();
    const v = v9City(pack.slug);
    const he = v9HomeEntry();
    $("#pricesTopName").textContent = L(pack.name);
    $("#priceStamp").innerHTML = `${ko ? "기준" : "data"} ${updatedTxt()}${fxLine(pack.cur) ? " · " + esc(fxLine(pack.cur)) : ""} · ${pack.items.length}${ko ? "개 품목" : " items"}`;

    // 7 fixed benchmarks against home
    const hb = he ? he.bench : null;
    const cmpRows = BENCH.map(([key, kl, en]) => {
      const cv = v && v.bench ? v.bench[key] : null;
      const hv = hb ? hb[key] : null;
      if (cv == null) return "";
      const cityHome = conv(cv, pack.cur, h.cur);
      const homeVal = hv != null ? conv(hv, he.cur, h.cur) : null;
      const r = homeVal ? cityHome / homeVal : null;
      return `<div class="cmp-row">
        <span class="cmp-l">${esc(ko ? kl : en)}</span>
        <span class="cmp-v"><b>${esc(range({ f: [cv, cv] }, pack))}</b><em>${esc(homeLabel(cityHome))}</em></span>
        <span class="cmp-r">${r ? `<i class="cmp-b ${ratioTone(r)}">${r.toFixed(1)}x</i><em>${ko ? "서울" : "home"} ${esc(baseMoney(conv(hv, he.cur, h.cur), h.cur))}</em>` : `<em>${ko ? "비교 자료 없음" : "no baseline"}</em>`}</span>
      </div>`;
    }).join("");
    const hName = h.short[ko ? 0 : 1];
    $("#compareBody").innerHTML = `
      <section class="cmp-sec">
        <div class="secthead"><h2>${ko ? `${hName}과 비교` : `vs ${hName}`}</h2><span>${ko ? "7개 고정 품목" : "7 fixed items"}</span></div>
        <div class="cmp-rows">${cmpRows || `<p class="cmp-empty">${ko ? "비교 데이터가 없습니다" : "No comparison data"}</p>`}</div>
        <p class="cmp-note">${ko ? "일반 상권·비성수기 중위 기준. 관광지·성수기에는 차이가 더 커질 수 있습니다. 공산품은 환율·브랜드 정책에 따라 다릅니다." : "Median of ordinary districts, off-peak. Tourist areas and peak season can differ more. Goods vary with FX and brand pricing."}</p>
      </section>`;

    renderPriceList(pack);
  }

  // The first screen of "전체" should read like a price spectrum, not the pack's
  // insertion order (a ฿3,800 pier transfer used to open the list).
  function spectrum(arr) {
    const order = ["meal", "mart", "taxi", "fruit", "gift", "ticket"];
    const key = (i) => (i.c === "dining" ? "meal" : i.c);
    const buckets = {};
    order.forEach(k => {
      const xs = arr.filter(i => key(i) === k);
      const ps = xs.map(i => mid(i.f)).sort((a, b) => a - b);
      const med = ps.length ? ps[Math.floor(ps.length / 2)] : 0;
      xs.sort((a, b) => ((b.top === 1) - (a.top === 1)) || (Math.abs(mid(a.f) - med) - Math.abs(mid(b.f) - med)) || (mid(a.f) - mid(b.f)));
      buckets[k] = xs;
    });
    const out = [];
    for (let n = 0; !(order.every(k => !buckets[k][n])); n++) {
      order.forEach(k => { if (buckets[k][n]) out.push(buckets[k][n]); });
    }
    return out;
  }
  function renderPriceList(pack) {
    const ko = state.lang === "ko";
    const box = $("#priceList");
    const all = pack.items.concat(myItems().map(m => m.item));
    const counts = {};
    CATS.forEach(c => counts[c] = all.filter(i => i.c === c).length);
    const chip = (k, label, n) => `<button type="button" class="chip${state.cat === k ? " on" : ""}" data-pcat="${k}">${esc(label)}<span class="cn">${n}</span></button>`;
    box.innerHTML = `
      <div class="psearch"><svg><use href="#i-search"/></svg><input id="priceQ" type="search" autocomplete="off" placeholder="${ko ? "이 도시에서 검색 (예: 망고)" : "Search in this city (e.g. mango)"}" value="${esc(state.q)}"></div>
      <div class="chips scroll-lg" id="priceCats">
        ${chip("all", (t("catShort") && t("catShort").all) || (ko ? "전체" : "All"), all.length)}
        ${CATS.filter(c => counts[c]).map(c => chip(c, t("catShort")[c], counts[c])).join("")}
      </div>
      <div class="list" id="priceRows"></div>
      <button class="more-btn" id="priceMore"></button>
      <button class="add-new" id="priceAdd">${ko ? "목록에 없는 품목 제보" : "Report an item not listed"}</button>`;
    const inp = $("#priceQ");
    if (inp) {
      inp.oninput = () => { state.q = inp.value; state.priceLimit = 30; paintPriceRows(pack); };
      inp.onfocus = () => setTimeout(() => inp.scrollIntoView({ block: "center", behavior: "smooth" }), 200);
    }
    box.querySelectorAll("[data-pcat]").forEach(b => b.onclick = () => {
      state.cat = b.dataset.pcat; state.sub = "all"; state.scene = "all"; state.scamOnly = false;
      state.priceLimit = 30;
      box.querySelectorAll("[data-pcat]").forEach(x => x.classList.toggle("on", x === b));
      paintPriceRows(pack);
    });
    const add = $("#priceAdd"); if (add) add.onclick = () => openReport(pack, null);
    paintPriceRows(pack);
  }
  function paintPriceRows(pack) {
    const ko = state.lang === "ko";
    let rows = visibleItems(pack);
    if (state.cat === "all" && !state.q.trim() && !state.scamOnly) rows = spectrum(rows);
    const lim = state.priceLimit || 30;
    const shown = rows.slice(0, lim);
    const box = $("#priceRows");
    if (!box) return;
    box.innerHTML = shown.map(it => rowEl(it, pack).outerHTML).join("") ||
      `<div class="empty">${t("noResult")}</div>`;
    box.querySelectorAll(".row").forEach((el, i) => { el.onclick = () => openItem(pack, shown[i]); });
    const more = $("#priceMore");
    if (more) {
      more.hidden = shown.length >= rows.length;
      more.textContent = ko ? `더 보기 (${shown.length}/${rows.length})` : `More (${shown.length}/${rows.length})`;
      more.onclick = () => { state.priceLimit = lim + 40; paintPriceRows(pack); };
    }
  }

  /* ---------- tips: Lonely Planet chapters ---------- */
  const TIP_CH = [
    { k: "arrive", ko: "도착 직후", en: "Just landed", ico: "i-plane" },
    { k: "exp", ko: "핵심 경험", en: "Top experiences", ico: "i-star" },
    { k: "season", ko: "시즌", en: "Season", ico: "i-calendar" },
    { k: "info", ko: "필수 정보", en: "Need to know", ico: "i-shield" },
    { k: "pay", ko: "결제·할인", en: "Pay & deals", ico: "i-card" },
    { k: "plan", ko: "일정", en: "Plan", ico: "i-route" },
  ];
  /* ---------- tips: the small diagrams that carry the advice ---------- */
  // A scam row should say what kind of trick it is before the sentence is read.
  // One classifier, so the same trick wears the same badge on every screen.
  const SCAM_KIND = [
    ["taxi", /택시|미터|툭툭|오토릭샤|쏭태우|쁘띠택시|마차|수상택시|승차|우회|백색 ?택시|백택시|모터사이|기사|taxi|meter|tuk|rickshaw|driver/i, "i-taxi"],
    ["money", /환전|지폐|거스름|잔돈|환율|원화|DCC|ATM|카드|수수료|위안|달러|유로|스키밍|skimm|exchange|currency|banknote|change|card|DCC|cash/i, "i-wallet"],
    ["price", /메뉴|가격|바가지|부르|흥정|저울|무게|자릿세|봉사료|서비스|추가금|추가요금|계산서|물값|팁|이중|할증|요금|price|menu|bill|weigh|scale|tip|overcharg|fare|charge/i, "i-receipt"],
    ["ticket", /티켓|입장권|암표|리셀|ticket|resell|scalper/i, "i-ticket"],
    ["theft", /소매치기|날치기|절도|지갑|강도|훔|pickpocket|theft|stolen|snatch/i, "i-bag"],
    ["rental", /렌탈|담보|파손|보상|여권|스쿠터|제트스키|스노클|장비|rental|deposit|damage|passport|scooter|jet ?ski|snorkel/i, "i-bike"],
    ["bar", /클럽|병값|드링크|스파이크|이자카야|오토오시|보틀|KTV|파두|루인바|버킷|바 ?계산|club|drink|bottle|spike/i, "i-bar"],
    ["police", /경찰|공무원|사칭|검찰|단속|벌금|세관|police|officer|fine|immigration/i, "i-shield"],
    ["fake", /가품|가짜|명품|시계|가죽|향수|골동|진주|아르간|대마초|약물|fake|counterfeit|knock|drug/i, "i-gem"],
    ["culture", /복장|예절|라마단|사찰|사원|기부|점술|dress|etiquette|temple|donation|ramadan/i, "i-temple"],
    ["tout", /호객|유인|낚시|강매|압박|가이드|재단사|보석|카펫|헤나|팔찌|향신료|사진|구두닦이|미끼|권유|투어|공연|touts?|tour|guide|gem|henna|bracelet|photo|shill/i, "i-alert"],
    ["safety", /이안류|태풍|자외선|낙상|눈길|해변|시위|파업|사고|도로|자전거|rip|current|typhoon|uv|fall|protest|strike|accident|road/i, "i-alert"],
  ];
  function scamKind(m) {
    const txt = `${L(m.t)} ${L(m.h)}`;
    for (const [k, re, ico] of SCAM_KIND) if (re.test(txt)) return [k, ico];
    return ["other", "i-alert"];
  }
  function scamRowHTML(m, extra, cls) {
    const [k, ico] = scamKind(m);
    return `<div class="scam-row${cls ? " " + cls : ""}"><span class="scam-k sk-${esc(k)}" aria-hidden="true"><svg><use href="#${ico}"/></svg></span>` +
      `<span class="scam-tx"><b>${esc(L(m.t))}</b><span>${esc(L(m.h))}</span><em>${esc(L(m.f))}</em>${extra || ""}</span></div>`;
  }
  // A small picture on the left of an advice block: the eye finds the topic first.
  function tipBlockHTML(ico, title, text, cls) {
    return `<div class="tipblock tipblock-ic${cls ? " " + cls : ""}"><span class="tb-ic" aria-hidden="true"><svg><use href="#${ico}"/></svg></span>` +
      `<span class="tb-tx"><b>${esc(title)}</b><p>${esc(text)}</p></span></div>`;
  }
  // Card terminal / ATM: the one screen where a tap costs 3–5%.
  function payVizHTML(meta, ko) {
    const h = homeC();
    return `<figure class="viz viz-pay">
      <div class="vz-dev">
        <span class="vz-tag">${ko ? "카드 단말기 · ATM" : "Card terminal · ATM"}</span>
        <div class="vz-screen">
          <span class="vz-q">${ko ? "결제 통화를 고르세요" : "Choose the currency"}</span>
          <div class="vz-opts">
            <span class="vz-opt bad"><b>${esc(h.sym)} ${esc(h.cur)}</b><em>${ko ? "내 통화" : "home"}</em><i aria-hidden="true">✕</i></span>
            <span class="vz-opt good"><b>${esc(meta.sym)} ${esc(meta.cur)}</b><em>${ko ? "현지 통화" : "local"}</em><i aria-hidden="true">✓</i></span>
          </div>
        </div>
        <span class="vz-keys" aria-hidden="true">${"<i></i>".repeat(8)}<i class="ok"></i></span>
      </div>
      <figcaption class="vz-cap">${ko ? "오른쪽, 현지 통화를 누르세요. 내 통화로 고르면 카드사 환전 마진 3~5%가 붙고, ATM 출금 화면에서도 같은 선택이 나옵니다." : "Take the right-hand, local currency. Choosing your home currency adds a 3–5% card-issuer margin, and the ATM asks the same question."}</figcaption>
    </figure>`;
  }
  // Meter or app: the same 5 km, two prices, and what is actually true in this city.
  // v11.6 printed "get out if it stays off" in Paris and Tokyo, where a cab meters
  // by law — the one line a local would laugh at. The note is per country now.
  const TAXI_NOTE = {
    thailand: [["미터 켜 주세요 — 안 켜면 타지 않습니다", "앱 값만 — 취소 후 요금 요구는 거절"], ["Meter on before you move — don't ride if it stays off", "the app fare only"], "meter"],
    vietnam: [["미터 켜 주세요 — 안 켜면 타지 않습니다", "앱 값만 — 취소 후 요금 요구는 거절"], ["Meter on before you move", "the app fare only"], "meter"],
    egypt: [["미터 켜 주세요 — 안 켜면 타지 않습니다", "우버·케림이 더싸고 정찰"], ["Meter on, or take Uber or Careem", "Uber/Careem price up front"], "meter"],
    indonesia: [["미터 켜 주세요 — 안 켜면 타지 않습니다", "앱 값만 — 취소 후 요금 요구는 거절"], ["Meter on before you move", "the app fare only"], "meter"],
    turkiye: [["미터 켜 주세요 — 안 켜면 타지 않습니다", "앱 값만 — 출발 전 고정가 확인"], ["Meter on before you move", "check the app price first"], "meter"],
    morocco: [["미터 켜 주세요 — 안 켜면 타지 않습니다", "앱이 없으면 출발 전 값 합의"], ["Meter on, or agree the fare first", "agree before you move"], "meter"],
    japan: [["미터는 법으로 자동 — 팁 없음", "앱 값만 — 취소 후 요금 요구는 거절"], ["Cabs meter by law; no tipping", "the app fare only"], "law"],
    france: [["시내는 미터, 공항은 정액(CDG→우안 €56·좌안 €65)", "앱 값만 — 출발 전 고정가"], ["Metred in town; CDG is a flat fare", "fixed app price before pickup"], "flat"],
    spain: [["시내는 미터, 공항은 정액·추가요금 확인", "앱 값만 — 출발 전 고정가"], ["Metred in town; check airport supplements", "fixed app price"], "flat"],
    italy: [["시내는 미터, 공항은 정액 확인", "앱 값만 — 출발 전 고정가"], ["Metred in town; airport rates are fixed", "fixed app price"], "flat"],
    portugal: [["시내는 미터, 공항은 정액 확인", "앱 값만 — 출발 전 고정가"], ["Metred in town; airport rates are fixed", "fixed app price"], "flat"],
    singapore: [["미터 의무 — 피크 25%·심야 50% 할증", "앱 값만 — 서차지 포함 여부 확인"], ["Meter by law; +25% peak, +50% late", "check the surcharge shown"], "law"],
    "united-kingdom": [["블랙캡은 미터 — 팁 10~15%", "앱 값만 — 서차지 포함 여부 확인"], ["Black cabs meter; tip 10–15%", "check what the app includes"], "law"],
    "united-states": [["미터 + 팁 15~20%", "앱 값만 — 팁은 앱에서"], ["Meter plus a 15–20% tip", "tip inside the app"], "law"],
    "south-korea": [["미터 자동 — 심야 할증 20~40%", "앱 값만 — 취소 후 요금 요구는 거절"], ["Meter by law; 20–40% late-night surcharge", "the app fare only"], "law"],
    netherlands: [["미터 자동 — 공항은 정액", "앱 값만 — 출발 전 고정가"], ["Metred; the airport fare is fixed", "fixed app price"], "law"],
    czechia: [["미터 자동 — 공항은 정액 확인", "앱 값만 — 출발 전 고정가"], ["Metred; check the airport rate", "fixed app price"], "law"],
    hungary: [["미터 자동 — 공항은 정액 확인", "앱 값만 — 출발 전 고정가"], ["Metred; check the airport rate", "fixed app price"], "law"],
    taiwan: [["미터 자동 — 앱 값만 믿지 말고 미터 확인", "앱 값만 — 출발 전 고정가"], ["Meter runs by law", "fixed app price"], "law"],
    uae: [["미터 자동 — 살릭·우버가 정찰", "앱 값만 — 출발 전 고정가"], ["Metred; Careem and Uber price up front", "fixed app price"], "law"],
    india: [["미터 또는 앱 값 — 출발 전 확인", "앱 값만 — 취소 후 요금 요구는 거절"], ["Meter or app price, agreed first", "the app fare only"], "meter"],
    mexico: [["미터 또는 출발 전 합의 — 공항은 정액", "앱 값만 — 출발 전 고정가"], ["Meter or agree first; airport is fixed", "fixed app price"], "meter"],
  };
  function taxiNoteFor(countrySlug, ko) {
    const row = TAXI_NOTE[countrySlug];
    if (row) return ko ? row[0] : row[1];
    return ko ? ["미터가 켜져 있는지 보고 타세요", "앱 값만 — 출발 전 고정가 확인"]
      : ["Check the meter is on before you ride", "check the app price before pickup"];
  }
  function taxiVizHTML(pack, ko) {
    const items = (pack && pack.items) || [];
    const hit = (re) => items.find(i => re.test(i.n[0] || "") || re.test(i.n[1] || ""));
    const meter = hit(/미터 택시|Metered taxi/i) || items.find(i => /미터|meter/i.test(`${i.n[0]} ${i.n[1] || ""}`));
    const appCands = items.filter(i => /그랩|Grab|앱 택시|Ride-hail|볼트|Bolt|Uber|Gojek|Did i|Ola/i.test(`${i.n[0]} ${i.n[1] || ""}`));
    const app = appCands.find(i => /5 ?km/i.test(`${i.n[0]} ${i.n[1] || ""}`)) || appCands.find(i => /시내|in town/i.test(`${i.n[0]} ${i.n[1] || ""}`)) || appCands[0];
    const apps = ((CHECK_DATA[pack && pack.countrySlug] || {}).apps);
    const ride = apps ? L(apps).split(",").map(s => s.trim()).find(s => /grab|uber|bolt|gojek|didi|ola|kakao|yandex|indrive|maxim|^go$|xanh|cabify|line man/i.test(s)) : "";
    const meterP = meter ? range(meter, pack) : (ko ? "미터 요금" : "on the meter");
    const appP = app ? range(app, pack) : (ko ? "앱에 찍힌 값" : "the app fare");
    const note = taxiNoteFor(pack && pack.countrySlug, ko);
    return `<figure class="viz viz-taxi">
      <div class="vz-pair">
        <div class="vz-side meter">
          <span class="vz-art" aria-hidden="true"><svg viewBox="0 0 56 40"><rect x="3" y="4" width="50" height="26" rx="5"/><rect x="9" y="10" width="20" height="12" rx="2" class="fill"/><path d="M35 14h10"/><path d="M35 20h6"/><path d="M14 34h28"/></svg></span>
          <b>${ko ? "미터 택시" : "Metered taxi"}</b>
          <em>${ko ? "미터기 ON" : "meter on"}</em>
          <strong>${esc(meterP)}</strong>
          <span class="vz-note">${esc(note[0])}</span>
        </div>
        <span class="vz-vs" aria-hidden="true">${ko ? "vs" : "vs"}</span>
        <div class="vz-side app">
          <span class="vz-art" aria-hidden="true"><svg viewBox="0 0 56 40"><rect x="17" y="2" width="22" height="36" rx="4"/><path d="M22 10h12"/><circle cx="28" cy="31" r="2" class="fill"/><path d="M24 16l4 4 4-4"/></svg></span>
          <b>${ko ? (ride ? ride + " 같은 앱" : "정찰 앱") : (ride || "ride-hail")}</b>
          <em>${ko ? "출발 전 고정가" : "fixed before pickup"}</em>
          <strong>${esc(appP)}</strong>
          <span class="vz-note">${esc(note[1])}</span>
        </div>
      </div>
      <figcaption class="vz-cap">${ko ? "5km 같은 거리, 두 가지 값. 줄이 길면 앱, 차가 보이면 미터기를 먼저 확인하세요." : "Same 5 km, two prices. A long queue favours the app; a waiting cab needs the meter first."}</figcaption>
    </figure>`;
  }
  async function paintSpotRail(box, slug, max, headKo, headEn, withAll) {
    if (!box) return;
    const ko = state.lang === "ko";
    let data;
    try { data = await loadSpots(); } catch (e) { return; }
    if (!box.isConnected) return;
    const picked = spotRailPick((data.cities || {})[slug], max);
    if (!picked.length) return;
    const meta = (state.list || []).find(c => c.slug === slug) || { slug, name: [slug, slug], sym: "", cur: "" };
    box.hidden = false;
    box.innerHTML = `<div class="hs-head"><h2>${esc(ko ? headKo : headEn)}</h2>` +
      (withAll ? `<button type="button" class="hs-all" data-hsall>${ko ? "스팟 지도" : "Spots map"}<svg><use href="#i-chev"/></svg></button>` : "") + `</div>
      <div class="hs-rail">${picked.map(s => spotRailCard(s, meta, ko)).join("")}</div>`;
    const all = box.querySelector("[data-hsall]");
    if (all) all.onclick = () => go("#/c/" + slug + "/spots");
    bindSpotRail(box, picked, meta);
  }

  /* The three checks that are the same in every city. They live here once, not in
     53 city packs, and they answer the questions the 30-traveller run kept hitting:
     "the eSIM shows bars but no internet", "the machine asks for a PIN", "do I pick
     KRW or local at the ATM". */
  const NEED_COMMON = {
    esim: { ko: "데이터가 안 될 때 ① 설정 → 셀룰러 → 데이터 회선을 여행 eSIM으로 ② 데이터 로밍 ON ③ APN 수동 입력 → 비행기 모드 10초 뒤 해제. 프로파일은 지우지 말고 구매처에 문의하세요.",
            en: "No data? ① Settings → Cellular → mobile data on the travel eSIM ② data roaming on ③ enter the APN by hand → airplane mode for 10 seconds. Don't delete the profile; ask the seller." },
    pin: { ko: "무인 발권기·주유기에서 카드 PIN 4자리를 요구하면 ① 같은 카드로 한 번 더 ② 컨택리스(애플페이·구글페이)로 태그 ③ 유인 창구에서 결제. 그래도 막히면 카드사 앱에서 해외결제 차단을 풀고 한도를 확인하세요.",
           en: "If a ticket machine or petrol pump asks for a 4-digit PIN: ① retry the card once ② tap contactless (Apple/Google Pay) ③ pay at a staffed counter. Still blocked? Unlock overseas use and check the limit in your card app." },
    dcc: { ko: "카드 단말기·ATM 화면에서 'KRW·원화'를 고르면 DCC 3~7%가 붙습니다. '현지 통화'를 누르세요. ATM 언어를 한국어로 바꾸면 원화가 기본으로 뜨는 경우가 있습니다.",
           en: "Choosing KRW on a terminal or ATM adds 3–7% DCC. Pick the local currency — some ATMs default to KRW when the language is Korean." },
  };
  function needCommonHTML(key, ico, titleKo, titleEn, cls) {
    const ko = state.lang === "ko";
    return tipBlockHTML(ico || "i-shield", ko ? titleKo : titleEn, ko ? NEED_COMMON[key].ko : NEED_COMMON[key].en, cls || "");
  }
  function guideBlock(pack, key, ico, titleKo, titleEn, cls) {
    const v = pack.guide && pack.guide[key];
    if (!v) return "";
    return tipBlockHTML(ico, state.lang === "ko" ? titleKo : titleEn, L(v), cls || "");
  }
  function arrivalThree(pack, ko) {
    return `<section class="arrive3">
      <div class="a3-head"><b>${ko ? "도착 3분 — 데이터·현금·택시" : "First three minutes — data, cash, taxi"}</b><em>${ko ? "공항에서 바로 막히는 세 가지" : "the three that stall you at the airport"}</em></div>
      <div class="a3-grid">
        ${tipBlockHTML("i-chat", ko ? "데이터·eSIM" : "Data & eSIM", ko ? NEED_COMMON.esim.ko : NEED_COMMON.esim.en)}
        ${tipBlockHTML("i-wallet", ko ? "ATM·카드" : "ATM & card", ko ? NEED_COMMON.pin.ko + " " + NEED_COMMON.dcc.ko : NEED_COMMON.pin.en + " " + NEED_COMMON.dcc.en)}
        ${guideBlock(pack, "air", "i-plane", "택시·공항철도", "Taxi & airport rail")}
        ${guideBlock(pack, "entry", "i-book", "입국 신고", "Arrival card")}
        ${(CHECK_DATA[pack.countrySlug] || {}).apps ? tipBlockHTML("i-gear", ko ? "현지 필수 앱" : "Local apps", L(CHECK_DATA[pack.countrySlug].apps)) : ""}
      </div>
    </section>`;
  }
  function needsGrid(pack, ko) {
    const rows = [
      ["toilet", "i-water", "화장실", "Toilets"],
      ["water", "i-water", "수돗물·얼음", "Water & ice"],
      ["transit", "i-train", "검표·벌금", "Validation & fines"],
      ["luggage", "i-bag", "짐 보관", "Luggage"],
      ["power", "i-tool", "전압·고데기", "Power & irons"],
    ].map(([k, ico, a, b]) => guideBlock(pack, k, ico, a, b)).filter(Boolean).join("");
    const pin = pack.region === "europe" ? needCommonHTML("pin", "i-card", "카드 거절·PIN", "Card refused & PIN") : "";
    if (!rows && !pin) return "";
    return `<section class="need-sec">
      <div class="secthead"><h2>${ko ? "몸·절차" : "Body & procedure"}</h2><span>${ko ? "화장실·검표·짐·전원" : "toilets, fines, bags, power"}</span></div>
      <div class="infogrid">${rows}${pin}</div>
      ${pack.guide && pack.guide.dress ? tipBlockHTML("i-temple", ko ? "복장·촬영" : "Dress & photos", L(pack.guide.dress)) : ""}
    </section>`;
  }

  const TIP_SEGS = [
    { k: "guide", ko: "도시 가이드", en: "City guide", ico: "i-book" },
    { k: "vibe", ko: "LocalVibe", en: "LocalVibe", ico: "i-star" },
    { k: "phrase", ko: "기본 회화", en: "Phrases", ico: "i-chat" },
    { k: "show", ko: "쇼카드", en: "Show cards", ico: "i-tag" },
  ];
  const PACK_LANG = { es: "es-ES", ca: "ca-ES", th: "th-TH", vi: "vi-VN", ja: "ja-JP", zh: "zh-CN", yue: "zh-HK",
    ko: "ko-KR", id: "id-ID", fil: "fil-PH", ms: "ms-MY", hi: "hi-IN", "ar-eg": "ar-EG", "ar-gulf": "ar-SA",
    "ar-ma": "ar-MA", el: "el-GR", tr: "tr-TR", nl: "nl-NL", de: "de-DE", cs: "cs-CZ", hu: "hu-HU",
    pt: "pt-PT", fr: "fr-FR", it: "it-IT", en: "en-US" };
  const TTS = { voices: [], bound: false };
  function ttsInit() {
    if (TTS.bound || typeof window === "undefined" || !("speechSynthesis" in window)) return;
    TTS.bound = true;
    const load = () => { try { TTS.voices = window.speechSynthesis.getVoices() || []; } catch (e) { TTS.voices = []; } };
    load();
    try { window.speechSynthesis.addEventListener("voiceschanged", load); } catch (e) { window.speechSynthesis.onvoiceschanged = load; }
  }
  function ttsVoice(lang) {
    if (!lang) return null;
    const norm = (s) => String(s || "").replace("_", "-").toLowerCase();
    const want = norm(lang), base = want.split("-")[0];
    return TTS.voices.find(v => norm(v.lang) === want) || TTS.voices.find(v => norm(v.lang).startsWith(base + "-")) || null;
  }
  // Show the button when the engine exists and either has a matching voice or has
  // not reported its list yet; a click with no voice tells the reader instead of
  // playing silence.
  function ttsAvailable(lang) {
    if (!("speechSynthesis" in window) || !lang) return false;
    ttsInit();
    return TTS.voices.length === 0 || !!ttsVoice(lang);
  }
  function ttsSpeak(text, lang, ko) {
    if (!text) return;
    ttsInit();
    const v = ttsVoice(lang);
    if (!v) {
      toast(ko ? "이 기기에 이 언어 음성이 없어요" : "No voice for this language on this device");
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.voice = v; u.lang = v.lang; u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) { }
  }
  function renderTipSegs(pack) {
    const box = $("#tipSegs"); if (!box) return;
    const ko = state.lang === "ko";
    const seg = state.tipSeg || "guide";
    box.innerHTML = TIP_SEGS.map(s => `<button type="button" class="tip-seg${seg === s.k ? " on" : ""}" data-tip-seg="${s.k}" aria-pressed="${seg === s.k}">
      <svg><use href="#${s.ico}"/></svg>${esc(ko ? s.ko : s.en)}</button>`).join("");
    box.querySelectorAll("[data-tip-seg]").forEach(b => b.onclick = () => {
      state.tipSeg = b.dataset.tipSeg;
      renderTips(pack);
      window.scrollTo({ top: Math.max(0, box.getBoundingClientRect().top + window.scrollY - 60), behavior: reduceMotion() ? "auto" : "smooth" });
    });
  }
  async function renderTipSeg(pack, seg) {
    const ko = state.lang === "ko";
    const body = $("#tipBody"); if (!body) return;
    if (seg === "vibe") {
      const data = await loadLV120();
      await loadRhythm();
      if (!body.isConnected) return;
      const cards = data ? lvCards(data, pack.slug) : [];
      if (!cards.length) { body.innerHTML = `<section class="tip-sec"><p class="cmp-note">${ko ? "이 도시 LocalVibe는 준비 중이에요." : "LocalVibe for this city is being prepared."}</p></section>`; return; }
      body.innerHTML = `<section class="tip-sec">
        ${rhythmHTML(pack.slug, ko)}
        <div class="lv-list lv-list-hub">${cards.map((c, i) => `<button type="button" class="lv-sheet-row" data-tip-lv="${i}">
          <span class="lv-row-slot">${esc(slotLabel(c.slot, ko))}</span>
          <span class="lv-sheet-t"><b>${esc(ko ? c.title[0] : (c.title[1] || c.title[0]))}</b>
            <em>${esc(c.word)}${c.pron ? ` · ${esc(c.pron)}` : ""}${c.area ? ` · ${esc(c.area)}` : ""}</em>
            <span>${esc(clip(c.routine, 64))}</span></span>
          <svg class="lv-chev"><use href="#i-chev"/></svg></button>`).join("")}</div>
        <p class="cmp-note">${ko ? "카드를 누르면 현지 루틴·함정·스팟으로 이어집니다." : "Tap a card for the routine, the trap and the spot."}</p></section>`;
      body.querySelectorAll("[data-tip-lv]").forEach(b => b.onclick = () => openLocalVibeCard(pack.slug, +b.dataset.tipLv));
      return;
    }
    if (seg === "phrase") {
      const data = await loadPH120();
      if (!body.isConnected) return;
      if (!data || !data.cities[pack.slug]) { body.innerHTML = `<section class="tip-sec"><p class="cmp-note">${ko ? "이 도시 회화는 준비 중이에요." : "Phrases for this city are being prepared."}</p></section>`; return; }
      const city = data.cities[pack.slug];
      const lp = data.langs[city.lang] || data.langs[city.primary] || data.langs.en;
      const lang = PACK_LANG[city.lang] || PACK_LANG[city.primary] || "en-US";
      const ph = state.phCat || "habits";
      const cats = [
        { k: "habits", ko: "현지인 입버릇", en: "Local habits", items: city.slang || [] },
        { k: "greet", ko: "인사·감사·사과", en: "Greetings", items: lp.greetings || [] },
        { k: "num", ko: "숫자·단위", en: "Numbers", items: lp.numbers || [] },
        { k: "order", ko: "식당·계산·이동", en: "Ordering & getting around", items: lp.ordering || [] },
      ];
      const cur = cats.find(c => c.k === ph) || cats[0];
      const ttsOn = ttsAvailable(lang);
      body.innerHTML = `<section class="tip-sec ph-sec">
        <div class="ph-head"><div><h2>${ko ? "기본 회화 · 현지 표현" : "Phrases"}</h2><span>${esc((lp.name || ["", ""])[ko ? 0 : 1] || city.lang)} · ${esc(L(pack.name))}</span></div>
          ${city.numberTip ? `<p class="ph-numtip">${esc(city.numberTip)}</p>` : ""}</div>
        <div class="ph-cats">${cats.map(c => `<button type="button" class="chip${cur.k === c.k ? " on" : ""}" data-ph-cat="${c.k}">${esc(ko ? c.ko : c.en)}<b>${c.items.length}</b></button>`).join("")}</div>
        <div class="ph-cards">${cur.items.length ? cur.items.map((p, i) => `<article class="ph-card">
          <div class="ph-t"><b class="ph-loc">${esc(p.loc)}</b><span class="ph-kr">${esc(p.kr || "")}</span><em class="ph-ko">${esc(ko ? p.ko : (p.en || p.ko))}</em></div>
          ${(p.tip || p.when) ? `<p class="ph-when"><i>💡</i>${esc(p.tip || p.when)}</p>` : ""}
          <div class="ph-acts">
            ${ttsOn ? `<button type="button" class="ph-tts" data-ph-tts="${i}" aria-label="${ko ? "발음 듣기" : "Listen"}"><svg><use href="#i-chat"/></svg>${ko ? "발음 듣기" : "Listen"}</button>` : ""}
            <button type="button" class="ph-big" data-ph-big="${i}">⛶ ${ko ? "크게" : "Big"}</button>
          </div></article>`).join("") : `<p class="cmp-note">${ko ? "준비 중이에요." : "Coming soon."}</p>`}</div>
        <p class="cmp-note">${ko ? "발음은 한국어 근사치이고, 성조 언어는 현장에서 한 번 더 들어보세요. 발음 듣기는 기기에 해당 언어 음성이 있을 때만 나옵니다." : "Romanisation is an approximation. Listen is shown only when this device has a voice for the language."}</p>
      </section>`;
      body.querySelectorAll("[data-ph-cat]").forEach(b => b.onclick = () => { state.phCat = b.dataset.phCat; renderTipSeg(pack, "phrase"); });
      body.querySelectorAll("[data-ph-tts]").forEach(b => b.onclick = () => {
        const p = cur.items[+b.dataset.phTts]; if (p) ttsSpeak(p.loc, lang, ko);
      });
      body.querySelectorAll("[data-ph-big]").forEach(b => b.onclick = () => {
        const p = cur.items[+b.dataset.phBig];
        if (p) bigCard(p.loc, p.kr || "", ko ? p.ko : (p.en || p.ko), ko ? "발음 참고용 · 크게 보여주기" : "Reference pronunciation");
      });
      return;
    }
    // show cards, inline: the same reviewed city lines, opened full screen on tap
    const rows = [];
    const seen = new Set();
    (pack.phr || []).forEach(p => {
      if (!p.loc || seen.has(p.loc)) return; seen.add(p.loc);
      rows.push({ loc: p.loc, kr: p.kr || p.rom || "", ko: p.ko, en: p.en || p.ko });
    });
    if (rows.length < 4) showCardRows(pack, "order").forEach(r => { if (!seen.has(r.loc)) { seen.add(r.loc); rows.push(r); } });
    body.innerHTML = `<section class="tip-sec">
      <div class="secthead"><h2>${ko ? "쇼카드" : "Show cards"}</h2><span>${ko ? "점원·기사에게 크게 보여주기" : "full screen"}</span></div>
      <div class="show-grid">${rows.slice(0, 10).map((r, i) => `<button type="button" class="show-cell" data-show-cell="${i}">
        <b>${esc(r.loc)}</b><em>${esc(r.kr || "")}</em><span>${esc(ko ? r.ko : (r.en || r.ko))}</span></button>`).join("")}</div></section>`;
    body.querySelectorAll("[data-show-cell]").forEach(b => b.onclick = () => {
      const r = rows[+b.dataset.showCell];
      if (r) bigCard(r.loc, r.kr || "", ko ? r.ko : (r.en || r.ko));
    });
  }

  async function renderTips(pack) {
    renderTipSegs(pack);
    if ((state.tipSeg || "guide") !== "guide") {
      const chips0 = $("#tipChips");
      if (chips0) { chips0.hidden = true; chips0.innerHTML = ""; }
      await renderTipSeg(pack, state.tipSeg);
      return;
    }
    const chips0 = $("#tipChips"); if (chips0) chips0.hidden = false;
    const ko = state.lang === "ko";
    const meta = (state.list || []).find(c => c.slug === pack.slug) || {};
    renderQuickBar();
    const chips = $("#tipChips");
    chips.innerHTML = TIP_CH.map(c => `<button type="button" class="chip${state.chapter === c.k ? " on" : ""}" data-chap="${c.k}"><span class="chip-ico"><svg><use href="#${c.ico}"/></svg></span>${esc(ko ? c.ko : c.en)}</button>`).join("");
    chips.querySelectorAll("[data-chap]").forEach(b => b.onclick = () => {
      state.chapter = b.dataset.chap;
      renderTips(pack);
      // a chapter swap must start at the chapter head, not keep the old scroll depth
      const y = chips.getBoundingClientRect().top + window.scrollY - 62;
      if (window.scrollY > y + 4) window.scrollTo({ top: y, behavior: reduceMotion() ? "auto" : "smooth" });
    });
    const body = $("#tipBody");
    body.innerHTML = "";
    const sec = (title, sub) => `<div class="secthead"><h2>${esc(title)}</h2>${sub ? `<span>${esc(sub)}</span>` : ""}</div>`;
    const bullets = (arr) => `<ul class="glist">${(arr || []).map(r => {
      // tips.practical rows are {t, b, link} objects; every other chapter is [ko, en]
      if (r && typeof r === "object" && !Array.isArray(r)) {
        return `<li><b>${esc(L(r.t))}</b>${r.b ? `<br>${esc(L(r.b))}` : ""}</li>`;
      }
      return `<li>${esc(L(r))}</li>`;
    }).join("")}</ul>`;
    const tips = pack.tips || {};
    const ch = state.chapter || "arrive";

    if (ch === "arrive") {
      body.innerHTML = `<section class="tip-sec">
        ${arrivalThree(pack, ko)}
        ${sec(ko ? "택시, 미터기부터" : "Taxi: the meter first")}
        ${taxiVizHTML(pack, ko)}
        ${sec(ko ? "도착 직후 할 일" : "On arrival")}
        ${bullets(tips.arrive)}
      </section>`;
    } else if (ch === "exp") {
      const cityMeta = state.list.find(c => c.slug === pack.slug) || {};
      const tops = (cityMeta.top || []).slice(0, 4).map(tp => {
        const it = (pack.items || []).find(i => i.id === tp.id);
        return `<button class="exp-card" ${it ? `data-exp="${esc(it.id)}"` : ""}>
          <span class="ec-t"><b>${esc(L(tp.n))}</b><em>${esc(range({ f: tp.f }, pack))}</em></span>
          ${it ? `<svg><use href="#i-chev"/></svg>` : `<span class="ec-tag">${ko ? "대표" : "top"}</span>`}
        </button>`;
      }).join("");
      const topItems = (pack.items || []).filter(i => i.top === 1).slice(0, 6);
      body.innerHTML = `<section class="tip-sec">
        <section class="hub-spots exp-spots" id="expSpots" hidden></section>
        ${sec(ko ? "이 도시에서 놓치면 아까운 것" : "Don't miss", ko ? "가격은 실제 기준" : "real prices")}
        <div class="exp-grid">${tops}</div>
        ${topItems.length ? `${sec(ko ? "값까지 확인하는 대표 품목" : "Top items with prices")}
          <div class="list">${topItems.map(i => rowEl(i, pack).outerHTML).join("")}</div>` : ""}
        ${tips.eat ? `${sec(ko ? "먹거리" : "Eating")}${bullets(tips.eat)}` : ""}
        ${tips.shop ? `${sec(ko ? "쇼핑" : "Shopping")}${bullets(tips.shop)}` : ""}
      </section>`;
    } else if (ch === "season") {
      body.innerHTML = `<section class="tip-sec">
        ${sec(ko ? "성수기·비수기" : "Peak and low season", ko ? "값이 오르는 시기" : "when prices rise")}
        ${bullets(tips.sale)}
        ${tips.night ? `${sec(ko ? "밤의 도시" : "After dark")}${bullets(tips.night)}` : ""}
        ${tips.photo ? `${sec(ko ? "사진·야경" : "Views")}${bullets(tips.photo)}` : ""}
      </section>`;
    } else if (ch === "info") {
      const ms = (pack.safety && pack.safety.methods) || [];
      body.innerHTML = `<section class="tip-sec">
        ${sec(ko ? "돈·결제·환전" : "Money & exchange")}
        <div class="infogrid">
          ${pack.guide && pack.guide.tip ? tipBlockHTML("i-coin", ko ? "팁·자릿세" : "Tipping", L(pack.guide.tip)) : ""}
          ${pack.guide && pack.guide.cash ? tipBlockHTML("i-card", ko ? "카드·현금" : "Card & cash", L(pack.guide.cash)) : ""}
          ${pack.guide && pack.guide.fx ? tipBlockHTML("i-wallet", ko ? "환전" : "Exchange", L(pack.guide.fx)) : ""}
          ${pack.guide && pack.guide.trap ? tipBlockHTML("i-water", ko ? "물값·주의" : "Watch out", L(pack.guide.trap), "warn") : ""}
        </div>
        ${needsGrid(pack, ko)}
        ${ms.length ? `${sec(ko ? "이 도시에서 실제로 당하는 수법" : "Scams that happen here", `${ms.length}${ko ? "건" : ""}`)}
          <div class="scam-list">${ms.map(m => scamRowHTML(m)).join("")}</div>
          <p class="cmp-note">${esc(L(pack.safety.note))}</p>` : ""}
        ${sec(ko ? "응급 연락처" : "Emergency")}
        <div class="emg-grid">${emgRows(pack).map(e => `<a class="emg" href="tel:${esc(e.tel)}"><b>${esc(e.n)}</b><span>${esc(e.t)}</span></a>`).join("")}</div>
      </section>`;
    } else if (ch === "pay") {
      const tt = pack.tax_tip;
      const cps = meta.countrySlug ? couponsFor(meta.countrySlug, meta.slug) : [];
      const cpSec = cps.length ? `${sec(ko ? "이 도시 공식 할인·면세" : "Official deals here", (ko ? "확인 " : "checked ") + (((CPS.data && CPS.data.updated) || "").replace(/-/g, ".")))}
        <div class="cp-list">${cps.map(c => cpCard(c, ko)).join("")}</div>` : "";
      body.innerHTML = `<section class="tip-sec">
        ${sec(ko ? "계산 전에 보여줄 것" : "Show before you pay")}
        ${payVizHTML(meta, ko)}
        <button class="big-action" id="payDcc"><span class="ba-ico"><svg><use href="#i-coin"/></svg></span><span><b>${ko ? "원화 말고 현지 통화로" : "Charge in local currency"}</b><em>${ko ? "카드 단말기 앞에서 크게 보여주기" : "Full-screen card at the terminal"}</em></span><svg><use href="#i-chev"/></svg></button>
        <button class="big-action" id="payTax"><span class="ba-ico"><svg><use href="#i-receipt"/></svg></span><span><b>${ko ? "세금·팁 계산기" : "Tax & tip calculator"}</b><em>${ko ? "메뉴판 금액에 ++와 팁을 더한 실제 청구액" : "Menu price plus service and tip"}</em></span><svg><use href="#i-chev"/></svg></button>
        ${tt ? tipBlockHTML("i-receipt", ko ? "이 도시의 세금·팁" : "Tax & tipping here", L(tt.note)) : ""}
        ${guideBlock(pack, "taxfree", "i-tag", "텍스리펀 5단계", "Tax refund in 5 steps")}
        ${guideBlock(pack, "citytax", "i-bed", "도시세·관광세", "City tax at the hotel")}
        ${cpSec}
        ${tips.practical ? `${sec(ko ? "돈·유심·입장권" : "Money, SIM, tickets")}${bullets(tips.practical)}` : ""}
        <p class="cmp-note">${ko ? "쿠폰·면세 할인은 매장·당국 공식 안내와 확인일이 있는 것만 다룹니다. 바코드·QR을 앱에서 새로 만들지 않습니다." : "Only store- or authority-official coupons with a checked date. We never generate barcodes or QR codes."}</p>
      </section>`;
    } else {
      // 25 cities have no tips.plan: an empty “일정 짜기” heading read like a bug.
      body.innerHTML = `<section class="tip-sec">
        ${tips.plan && tips.plan.length ? `${sec(ko ? "일정 짜기" : "Build a route")}
        ${bullets(tips.plan)}` : ""}
        ${tips.stay ? `${sec(ko ? "어디에 묵을까" : "Where to stay")}${bullets(tips.stay)}` : ""}
        ${tips.depart ? `${sec(ko ? "출국 전" : "Before you fly home")}${bullets(tips.depart)}` : ""}
      </section>`;
    }
    body.querySelectorAll("[data-exp]").forEach(b => b.onclick = () => {
      const it = (pack.items || []).find(i => i.id === b.dataset.exp);
      if (it) openItem(pack, it);
    });
    if (ch === "exp") paintSpotRail($("#expSpots"), pack.slug, 5, "사진으로 먼저", "In pictures", true);
    const dcc = $("#payDcc"); if (dcc) dcc.onclick = () => openCard(pack, false);
    const tax = $("#payTax"); if (tax) tax.onclick = () => openCard(pack, false);
    body.querySelectorAll("[data-cp]").forEach(b => b.onclick = () => {
      openCouponShow((((CPS.data || {}).items) || []).find(c => c.id === b.dataset.cp));
    });
    body.querySelectorAll("[data-cpmore]").forEach(b => b.onclick = () => {
      const card = b.closest(".cp-card");
      const more = card && card.querySelector(".cp-cond-rest");
      if (!more) return;
      const open = more.hidden;
      more.hidden = !open;
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.textContent = b.textContent.replace(open ? "더 보기" : "접기", open ? "접기" : "더 보기");
    });
  }

  /* ---------- official coupons (data/coupons.json) ---------- */
  const CPS = { data: null };
  async function loadCoupons() {
    if (CPS.data) return CPS.data;
    try {
      const r = await fetch("data/coupons.json", { cache: "no-cache" });
      CPS.data = await r.json();
    } catch (e) { CPS.data = { updated: "", items: [] }; }
    return CPS.data;
  }
  const CP_KIND = {
    discount: ["할인", "Discount"], taxfree: ["면세", "Tax-free"],
    refund: ["환급", "Refund"], notice: ["안내", "Notice"],
  };
  // City-specific cards first, then the country-wide ones.
  function couponsFor(countrySlug, citySlug) {
    const all = (CPS.data && CPS.data.items) || [];
    return all.filter(c => c.countries && c.countries.indexOf(countrySlug) >= 0)
      .sort((a, b) => (b.cities.indexOf(citySlug) >= 0 ? 1 : 0) - (a.cities.indexOf(citySlug) >= 0 ? 1 : 0));
  }
  function cpCard(c, ko) {
    const kind = CP_KIND[c.kind] || CP_KIND.notice;
    // At the counter you read two lines, not four. The rest folds away.
    const rows = c.cond || [];
    const line = (x) => `<li>${esc(ko ? x[0] : (x[1] || x[0]))}</li>`;
    const head = rows.slice(0, 2).map(line).join("");
    const rest = rows.slice(2).map(line).join("");
    const note = ko ? (c.note && c.note[0]) : (c.note && (c.note[1] || c.note[0]));
    return `<article class="cp-card cp-${esc(c.kind)}">
      <div class="cp-head"><span class="cp-brand">${esc(ko ? c.brand : (c.brandEn || c.brand))}</span><span class="cp-kind">${esc(ko ? kind[0] : kind[1])}</span></div>
      <h3 class="cp-title">${esc(ko ? c.title[0] : (c.title[1] || c.title[0]))}</h3>
      <p class="cp-save">${esc(ko ? c.save[0] : (c.save[1] || c.save[0]))}</p>
      <ul class="cp-cond">${head}</ul>
      ${rest ? `<button type="button" class="cp-more" data-cpmore="${esc(c.id)}" aria-expanded="false">${ko ? `유의사항 ${rows.length - 2}개 더 보기` : `${rows.length - 2} more rules`}</button><ul class="cp-cond cp-cond-rest" hidden>${rest}</ul>` : ""}
      <div class="cp-acts">
        <button type="button" class="cp-show" data-cp="${esc(c.id)}"><svg><use href="#i-chat"/></svg>${ko ? "점원에게 보여주기" : "Show the clerk"}</button>
      </div>
      ${note ? `<p class="cp-note">${esc(note)}</p>` : ""}
      <div class="cp-foot"><a class="cp-link" href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(ko ? c.urlLabel[0] : (c.urlLabel[1] || c.urlLabel[0]))} ↗</a><span class="cp-date">${ko ? "확인" : "checked"} ${esc((CPS.data && CPS.data.updated) || "")}</span></div>
    </article>`;
  }
  // The clerk reads one line — not a screenshot, not a barcode.
  function openCouponShow(c) {
    if (!c) return;
    const ko = state.lang === "ko";
    const s = c.show || {};
    $("#showInner").innerHTML = `<div class="show-lang">${esc(ko ? c.brand : (c.brandEn || c.brand))} · ${esc(ko ? CP_KIND[c.kind][0] : CP_KIND[c.kind][1])}</div>
      <div class="show-loc">${esc(s.loc || "")}</div>
      ${s.rom ? `<div class="show-rom">${esc(s.rom)}</div>` : ""}
      <div class="show-mean">${esc(ko ? (s.ko || "") : (s.en || s.ko || ""))}</div>
      <div class="show-pass">${ko ? "여권 원본 지참 · 계산 전에" : "Passport with you · before you pay"}</div>
      <div class="show-foot">${ko ? "캡처가 아니라 이 화면을 그대로 보여주세요" : "Show this screen, not a screenshot"}</div>`;
    $("#showCard").hidden = false;
    syncWakeBtn();
    document.body.classList.add("locked");
  }

  /* ---------- spots: Leaflet + OSM pins (data/spots.json) ---------- */
  const SPOTS = { data: null };
  async function loadSpots() {
    if (SPOTS.data) return SPOTS.data;
    try {
      const r = await fetch("data/spots.json", { cache: "no-cache" });
      SPOTS.data = await r.json();
    } catch (e) { SPOTS.data = { cities: {} }; }
    return SPOTS.data;
  }
  // Caution zones are a separate, small file: they are the one layer that has
  // to be right even if the spot pins change.
  const SAFETY = { data: null };
  async function loadSafetyZones() {
    if (SAFETY.data) return SAFETY.data;
    try {
      const r = await fetch("data/safety_zones.json", { cache: "no-cache" });
      SAFETY.data = await r.json();
    } catch (e) { SAFETY.data = { cities: {} }; }
    return SAFETY.data;
  }
  const SPOT_KIND = {
    food: ["맛집", "Eat", "#C2413B", "i-food"],
    market: ["시장", "Market", "#C27A18", "i-market"],
    shop: ["쇼핑", "Shop", "#2C6C96", "i-bag"],
    sight: ["스팟", "Sight", "#1B7A4E", "i-temple"],
    night: ["밤", "Night", "#6D45A8", "i-bar"],
    area: ["동네", "Area", "#6B7280", "i-pin"],
  };
  let leafletOnce = null;
  // The CDN tag is in index.html; if it did not arrive (offline, blocked),
  // load the vendored copy before the first map so spots still work.
  function ensureLeaflet() {
    if (window.L) return Promise.resolve(true);
    if (leafletOnce) return leafletOnce;
    leafletOnce = new Promise((res) => {
      const s = document.createElement("script");
      s.src = "vendor/leaflet/leaflet.js";
      s.async = true;
      s.onload = () => res(!!window.L);
      s.onerror = () => res(false);
      document.head.appendChild(s);
    });
    return leafletOnce;
  }
  const lf = () => window.L;
  // Esri's Light/Dark Gray Canvas needs no key and reads like a product map:
  // one calm base + a transparent label layer on top.
  const TILES = {
    light: {
      base: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      ref: null,
    },
    dark: {
      base: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      ref: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
    },
  };
  const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
  const ATTR_ESRI = 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a>';
  const ATLAS = {
    light: {
      base: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      ref: null,
    },
    dark: {
      base: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}",
      ref: "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}",
    },
  };
  function addBaseTiles(map, noWrap, variant) {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const atlas = variant === "atlas";
    const set = atlas ? (dark ? ATLAS.dark : ATLAS.light) : (dark ? TILES.dark : TILES.light);
    const opt = { maxZoom: 19, maxNativeZoom: 16, attribution: atlas ? ATTR_ESRI : TILE_ATTR };
    if (noWrap) opt.noWrap = true;
    const base = lf().tileLayer(set.base, opt).addTo(map);
    const ref = set.ref ? lf().tileLayer(set.ref, { maxZoom: 19, maxNativeZoom: 16 }).addTo(map) : null;
    map._lbTiles = [base, ref].filter(Boolean);
    map._lbNoWrap = !!noWrap;
    map._lbVariant = variant || "";
    return map;
  }
  function refreshTiles(map) {
    if (!map || !map._lbTiles) return;
    map._lbTiles.forEach(l => map.removeLayer(l));
    addBaseTiles(map, map._lbNoWrap, map._lbVariant);
  }
  function newMap(el, center, zoom) {
    const m = lf().map(el, { zoomControl: false, scrollWheelZoom: false, attributionControl: true });
    addBaseTiles(m);
    m.setView(center, zoom);
    lf().control.zoom({ position: "bottomright" }).addTo(m);
    return m;
  }
  function spotPin(k, count) {
    const c = (SPOT_KIND[k] || SPOT_KIND.sight);
    if (count) {
      return lf().divIcon({
        className: "lbm lbm-cluster",
        html: `<span class="lbm-count" title="${count}${state.lang === "ko" ? "곳" : " places"}">${count}<em>${state.lang === "ko" ? "곳" : ""}</em></span>`,
        iconSize: [34, 34], iconAnchor: [17, 17],
      });
    }
    return lf().divIcon({
      className: "lbm",
      html: `<span class="lbm-pin" style="--c:${c[2]}"><svg><use href="#${c[3]}"/></svg></span>`,
      iconSize: [28, 28], iconAnchor: [14, 14],
    });
  }
  /* ---------- hood zones: where a neighbourhood sits, from its spots ---------- */
  // The spot list is the only geography we have per area, so a hood is the
  // centroid of its pins plus how far they spread — drawn as a soft field,
  // never as a hard border that pretends to be an official boundary.
  const mPerPx = (lat, zoom) => 156543.03392 * Math.cos(lat * Math.PI / 180) / Math.pow(2, zoom);
  function hoodArea(spots) {
    if (!spots || !spots.length) return null;
    const lat0 = spots.reduce((a, s) => a + s.lat, 0) / spots.length;
    const lng0 = spots.reduce((a, s) => a + s.lng, 0) / spots.length;
    let reach = 0;
    for (const a of spots) for (const b of spots) {
      const dx = (a.lng - b.lng) * 111320 * Math.cos(lat0 * Math.PI / 180);
      const dy = (a.lat - b.lat) * 111320;
      reach = Math.max(reach, Math.hypot(dx, dy));
    }
    return { center: [lat0, lng0], reach };
  }
  /* One colour per neighbourhood, in a fixed order, so a field and its name
     always belong together and keep their colour between visits. Each hue has
     a light-map and a dark-map value: a 22% wash of #2563EB on a white map is
     the same weight as #60A5FA on the dark canvas. */
  const HOOD_PALETTE = [
    ["#2563EB", "#60A5FA"], // blue
    ["#D97706", "#FBBF24"], // amber
    ["#059669", "#34D399"], // emerald
    ["#7C3AED", "#A78BFA"], // violet
    ["#0891B2", "#22D3EE"], // teal
    ["#C8431E", "#F0A78C"], // terracotta
    ["#BE123C", "#FB7185"], // rose
    ["#4338CA", "#818CF8"], // indigo
  ];
  const hoodColor = (i) => HOOD_PALETTE[i % HOOD_PALETTE.length];
  // v10.4: a field is either chosen (active) or a whisper (faint) that only
  // appears once you have zoomed into the district. Nothing draws at "off".
  function hoodStyle(h, kind, phase) {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const c = dark ? h.col[1] : h.col[0];
    if (kind === "wash") {
      const o = phase === "active" ? (dark ? .30 : .24) : phase === "faint" ? (dark ? .08 : .06) : 0;
      const lineO = phase === "faint" ? (dark ? .28 : .20) : 0;
      return { stroke: lineO > 0, color: c, weight: 1.2, opacity: lineO, fillColor: c, fillOpacity: o };
    }
    // the dashed ring belongs to the chosen hood only: many rings at once read as noise
    const o = phase === "active" ? (dark ? .9 : .8) : 0;
    return { fill: false, color: c, weight: 1.6, opacity: o, dashArray: "3 4" };
  }
  // A hood is drawn as a soft round field around its spots, sized to how far
  // they spread on screen, so the same wash reads at every zoom.
  function hoodRadiusPx(h, zoom) {
    const spread = h.reach / mPerPx(h.center[0], zoom);
    return Math.round(Math.min(118, Math.max(36, spread * 0.40 + 22)));
  }
  /* ---------- safety zones: caution fields, in the one red we reserve for them ---------- */
  const ZONE_TYPE = {
    pick: ["소매치기", "Pickpocket"],
    scam: ["호객·바가지", "Scam & tout"],
    night: ["야간 주의", "At night"],
  };
  const ZONE_RED = "#DC2626";
  // v10.4: a warning field is loud only when the caution layer is on. At a
  // city-wide zoom it either does not draw or whispers, so three red rings no
  // longer sit on top of the district names in the middle of the map.
  function zoneStyle(phase) {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    // On the dark basemap the same red turns to brown, so the field is
    // lighter and a little stronger there; the hue stays warning red.
    const base = dark ? .34 : .16;
    const o = phase === "active" ? Math.min(.58, base * 1.7) : phase === "base" ? base : phase === "faint" ? (dark ? .10 : .06) : 0;
    const lineO = phase === "active" ? .98 : phase === "off" ? 0 : phase === "faint" ? (dark ? .55 : .38) : (dark ? .9 : .72);
    const line = dark ? "#FCA5A5" : ZONE_RED;
    return { color: line, weight: phase === "active" ? 2 : 1.5, opacity: lineO, fillColor: line, fillOpacity: o, dashArray: phase === "active" ? "5 4" : "3 4" };
  }
  // Zones are real metres around a real place. Zoomed out that is a few pixels,
  // so a floor keeps them visible; tapping one zooms in to its true size.
  function zoneRadiusPx(z, zoom) {
    const px = z.r / mPerPx(z.lat, zoom);
    return Math.round(Math.min(120, Math.max(22, px)));
  }
  /* ---------- shape styles: a street is a line, a block is a filled edge ---------- */
  function hoodShapeStyle(h, part, phase) {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const c = dark ? h.col[1] : h.col[0];
    const lineO = phase === "active" ? (dark ? .95 : .9) : phase === "faint" ? (dark ? .5 : .34) : 0;
    const fillO = phase === "active" ? (dark ? .26 : .18) : phase === "faint" ? (dark ? .08 : .05) : 0;
    if (part === "poly") return { color: c, weight: 2.2, opacity: lineO, fillColor: c, fillOpacity: fillO, lineJoin: "round" };
    if (part === "casing") return { color: dark ? "#1B1917" : "#FFFFFF", weight: 11, opacity: lineO ? (dark ? .55 : .8) : 0, lineCap: "round", lineJoin: "round" };
    return { color: c, weight: 5.5, opacity: lineO, lineCap: "round", lineJoin: "round" };
  }
  function zoneShapeStyle(part, phase) {
    const dark = document.documentElement.getAttribute("data-theme") === "dark";
    const line = dark ? "#FCA5A5" : ZONE_RED;
    const lineO = phase === "active" ? 1 : phase === "off" ? 0 : phase === "faint" ? (dark ? .55 : .4) : (dark ? .92 : .78);
    const fillO = phase === "active" ? (dark ? .3 : .18) : phase === "off" ? 0 : phase === "faint" ? (dark ? .1 : .06) : (dark ? .22 : .13);
    if (part === "poly") return { color: line, weight: phase === "active" ? 2.6 : 2, opacity: lineO, dashArray: "6 5", fillColor: line, fillOpacity: fillO, lineJoin: "round" };
    if (part === "casing") return { color: dark ? "#1B1917" : "#FFFFFF", weight: 8, opacity: lineO ? (dark ? .5 : .75) : 0, dashArray: "6 5", lineCap: "round" };
    return { color: line, weight: 3, opacity: lineO, dashArray: "6 5", lineCap: "round" };
  }
  function spotShapeStyle(s, part) {
    const c = shapeColor(s.k);
    if (part === "poly") return { color: c, weight: 2.4, opacity: .92, fillColor: c, fillOpacity: .16, lineJoin: "round" };
    if (part === "casing") return { color: "#FFFFFF", weight: 10, opacity: .85, lineCap: "round", lineJoin: "round" };
    return { color: c, weight: 5, opacity: .95, lineCap: "round", lineJoin: "round" };
  }
  const gmapsUrl = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
  // The original name, next to the Korean one: "왓포" alone reads empty to a
  // traveller standing at the gate, where every sign says Wat Pho / วัดโพธิ์.
  function spotOrig(s) {
    if (!s || !s.orig) return "";
    const ko = state.lang === "ko";
    // Dishoom · Dishoom: the same name twice is not information. Compare
    // case- and space-insensitively, in either language.
    const parts = [];
    const seen = new Set();
    [s.orig[0], s.orig[1]].forEach(x => {
      const t = String(x || "").trim();
      const k = t.toLowerCase().replace(/\s+/g, " ");
      if (!t || seen.has(k)) return;
      seen.add(k);
      parts.push(t);
    });
    if (ko) return parts.join(" · ");
    const shown = String((s.n && s.n[1]) || "").trim().toLowerCase();
    return parts.filter(x => x.toLowerCase() !== shown).join(" · ");
  }
  const spotWhy = (s) => (s && s.why ? (s.why[state.lang === "ko" ? 0 : 1] || s.why[0]) : "");
  function spotPrice(s, meta, ko, short) {
    if (s.price && s.price[1]) {
      const amt = meta.sym + shortNum(s.price[0], meta.cur) + "–" + shortNum(s.price[1], meta.cur);
      // the 132px spot rail has no room for " / person"; the sheet does
      return ko ? "1인 " + amt : amt + (short ? " pp" : " / person");
    }
    if (s.fee > 0) return (ko ? "입장 " : "entry ") + money(s.fee, meta.sym, meta.cur);
    return ko ? "무료" : "free";
  }
  function spotThumb(s) {
    if (!s.img) return `<span class="spot-ico" style="--c:${(SPOT_KIND[s.k] || SPOT_KIND.sight)[2]}"><svg><use href="#${(SPOT_KIND[s.k] || SPOT_KIND.sight)[3]}"/></svg></span>`;
    return `<span class="spot-th"><img src="${esc(s.img)}" alt="" width="64" height="64" loading="lazy" decoding="async"></span>`;
  }
  function spotRow(s, meta, ko) {
    const k = SPOT_KIND[s.k] || SPOT_KIND.sight;
    return `<button type="button" class="spot-row${s.img ? " has-th" : ""}" data-spot="${esc(s.id)}">
      ${spotThumb(s)}
      <span class="spot-t"><b>${esc(L(s.n))}</b>${spotOrig(s) ? `<span class="spot-orig">${esc(spotOrig(s))}</span>` : ""}<em>${esc(ko ? k[0] : k[1])} · ${esc(spotPrice(s, meta, ko))}</em>
        <span class="spot-n">${esc(spotWhy(s) || (ko ? s.note[0] : (s.note[1] || s.note[0])))}</span></span>
      <svg class="spot-chev"><use href="#i-chev"/></svg>
    </button>`;
  }
  /* Photo credit for the CC images: author + licence, linked to the Commons page. */
  function spotCredit(s, ko) {
    if (!s.img || !s.img_c) return "";
    const [author, lic, page] = s.img_c;
    const who = author ? esc(author) : (ko ? "위키미디어 기여자" : "Wikimedia contributor");
    const l = lic ? esc(lic) : "CC";
    const txt = `${ko ? "사진" : "Photo"} ${who} · ${l}`;
    return page ? `<a class="spot-credit" href="${esc(page)}" target="_blank" rel="noopener noreferrer">${txt}</a>` : `<span class="spot-credit">${txt}</span>`;
  }
  /* ---------- order show card: dish, portions, and the asks that travel ----------
     A menu is the one thing a spot file cannot always know. When `s.menu` is there
     it wins; otherwise the city's own dishes stand in, priced from the city pack's
     dining rows (no invented numbers), and the asks come from the country phrase
     book the app already ships (data/meta.json → order), topped up with the few
     words that book does not carry (맵게, 땅콩, 덜 달게). */
  const ORDER_LANG_BY_COUNTRY = {
    "thailand": "th", "japan": "ja", "vietnam": "vi", "indonesia": "id",
    "singapore": "en", "taiwan": "zh", "south-korea": "ko", "spain": "es",
    "france": "fr", "italy": "it", "portugal": "pt", "czechia": "cs",
    "hungary": "hu", "turkiye": "tr", "uae": "ar", "morocco": "fr",
    "egypt": "ar", "india": "hi", "netherlands": "nl", "united-kingdom": "en",
    "united-states": "en", "mexico": "es", "hong-kong": "zh-yue", "macau": "zh-yue",
    "china": "zh", "philippines": "en", "malaysia": "en", "austria": "de",
    "switzerland": "de", "germany": "de", "greece": "el", "qatar": "ar",
    "australia": "en", "canada": "en",
  };
  const ORDER_OPTS = {
    th: {
      hot: ["เผ็ดมากครับ/ค่ะ", "phèt mâak khráp/khâ"],
      coriander: ["ไม่ใส่ผักชีครับ/ค่ะ", "mâi sài phàk-chii khráp/khâ"],
      peanut: ["ไม่ใส่ถั่วครับ/ค่ะ", "mâi sài thùa khráp/khâ"],
      sweet: ["หวานน้อยครับ/ค่ะ", "wǎan nói khráp/khâ"],
      ice: ["น้ำแข็งน้อยครับ/ค่ะ", "nám-khæ̌ng nói khráp/khâ"],
      takeaway: ["ใส่กล่องกลับบ้านครับ/ค่ะ", "sài klɔ̀ng klàp bâan khráp/khâ"],
    },
    vi: {
      hot: ["Cay nhiều ạ", "kai nhieu a"],
      coriander: ["Không rau mùi ạ", "khong rau mui a"],
      peanut: ["Không đậu phộng ạ", "khong dau phong a"],
      sweet: ["Ít đường ạ", "it duong a"],
      ice: ["Ít đá ạ", "it da a"],
      takeaway: ["Cho mình mang về ạ", "cho minh mang ve a"],
    },
    ja: {
      hot: ["辛めでお願いします", "karame de onegaishimasu"],
      coriander: ["パクチー抜きでお願いします", "pakuchī nuki de onegaishimasu"],
      peanut: ["ピーナッツ抜きでお願いします", "pīnattsu nuki de onegaishimasu"],
      sweet: ["甘さ控えめでお願いします", "amasa hikaeme de onegaishimasu"],
      ice: ["氷少なめでお願いします", "kōri sukuname de onegaishimasu"],
      takeaway: ["お持ち帰りでお願いします", "omochikaeri de onegaishimasu"],
    },
    zh: {
      hot: ["大辣，謝謝", "dà là, xièxie"],
      coriander: ["不要香菜，謝謝", "bùyào xiāngcài, xièxie"],
      peanut: ["不要花生，謝謝", "bùyào huāshēng, xièxie"],
      sweet: ["少糖，謝謝", "shǎo táng, xièxie"],
      ice: ["少冰，謝謝", "shǎo bīng, xièxie"],
      takeaway: ["打包，謝謝", "dǎbāo, xièxie"],
    },
    fr: {
      sauce: ["La sauce à part, s'il vous plaît", ""],
      "less-salt": ["Moins salé, s'il vous plaît", ""],
      water: ["Une carafe d'eau, s'il vous plaît", ""],
      hot: ["Bien épicé, s'il vous plaît", ""],
      coriander: ["Sans coriandre, s'il vous plaît", ""],
      peanut: ["Sans cacahuètes, s'il vous plaît", ""],
      sweet: ["Moins sucré, s'il vous plaît", ""],
      ice: ["Sans glaçons, s'il vous plaît", ""],
      takeaway: ["À emporter, s'il vous plaît", ""],
    },
    en: {
      hot: ["Extra spicy, please", ""],
      coriander: ["No coriander, please", ""],
      peanut: ["No peanuts, please", ""],
      sweet: ["Less sweet, please", ""],
      ice: ["Less ice, please", ""],
      takeaway: ["Takeaway, please", ""],
    },
    id: {
      hot: ["Pedas, ya", ""],
      coriander: ["Tanpa daun ketumbar, ya", ""],
      peanut: ["Tanpa kacang, ya", ""],
      sweet: ["Kurang manis, ya", ""],
      ice: ["Es sedikit, ya", ""],
      takeaway: ["Bungkus, ya", ""],
    },
    it: {
      sauce: ["La salsa a parte, per favore", ""],
      "less-salt": ["Meno sale, per favore", ""],
      water: ["Una caraffa d'acqua, per favore", ""],
      hot: ["Molto piccante, per favore", ""],
      coriander: ["Senza coriandolo, per favore", ""],
      peanut: ["Senza arachidi, per favore", ""],
      sweet: ["Meno dolce, per favore", ""],
      ice: ["Poco ghiaccio, per favore", ""],
      takeaway: ["Da asporto, per favore", ""],
    },
    "es": {
      "mild": ["Poco picante, por favor", ""],
      "hot": ["Muy picante, por favor", ""],
      "coriander": ["Sin cilantro, por favor", ""],
      "peanut": ["Sin cacahuetes, por favor", ""],
      "sauce": ["La salsa aparte, por favor", ""],
      "less-salt": ["Con poca sal, por favor", ""],
      "water": ["Agua del grifo, por favor", ""],
      "ice": ["Sin hielo, por favor", ""],
      "sweet": ["Menos dulce, por favor", ""],
      "takeaway": ["Para llevar, por favor", ""],
    },
    "pt": {
      "mild": ["Pouco picante, por favor", ""],
      "hot": ["Bem picante, por favor", ""],
      "coriander": ["Sem coentros, por favor", ""],
      "peanut": ["Sem amendoim, por favor", ""],
      "sauce": ["O molho à parte, por favor", ""],
      "less-salt": ["Com pouco sal, por favor", ""],
      "water": ["Água da torneira, por favor", ""],
      "ice": ["Sem gelo, por favor", ""],
      "sweet": ["Menos doce, por favor", ""],
      "takeaway": ["Para levar, por favor", ""],
    },
    "cs": {
      "mild": ["Méně pálivé, prosím", ""],
      "hot": ["Velmi pálivé, prosím", ""],
      "coriander": ["Bez koriandru, prosím", ""],
      "peanut": ["Bez arašídů, prosím", ""],
      "sauce": ["Omáčku zvlášť, prosím", ""],
      "less-salt": ["Méně slané, prosím", ""],
      "water": ["Vodu z kohoutku, prosím", ""],
      "ice": ["Bez ledu, prosím", ""],
      "sweet": ["Méně sladké, prosím", ""],
      "takeaway": ["S sebou, prosím", ""],
    },
    "hu": {
      "mild": ["Kevesebb csípőset, kérem", ""],
      "hot": ["Nagyon csípős legyen, kérem", ""],
      "coriander": ["Koriander nélkül, kérem", ""],
      "peanut": ["Földimogyoró nélkül, kérem", ""],
      "sauce": ["A szószt külön, kérem", ""],
      "less-salt": ["Kevesebb sóval, kérem", ""],
      "water": ["Csapvízet, kérem", ""],
      "ice": ["Jég nélkül, kérem", ""],
      "sweet": ["Kevesebb cukorral, kérem", ""],
      "takeaway": ["Elvitelre, kérem", ""],
    },
    "tr": {
      "mild": ["Az acı olsun, lütfen", ""],
      "hot": ["Çok acı olsun, lütfen", ""],
      "coriander": ["Kişnişsiz, lütfen", ""],
      "peanut": ["Fıstıksız, lütfen", ""],
      "sauce": ["Sos ayrı olsun, lütfen", ""],
      "less-salt": ["Az tuzlu olsun, lütfen", ""],
      "water": ["Musluk suyu, lütfen", ""],
      "ice": ["Buzsuz, lütfen", ""],
      "sweet": ["Az şekerli, lütfen", ""],
      "takeaway": ["Paket olsun, lütfen", ""],
    },
    "ar": {
      "mild": ["غير حار من فضلك", "ghayr ḥārr min faḍlik"],
      "hot": ["حار جداً من فضلك", "ḥārr jiddan min faḍlik"],
      "coriander": ["بدون كزبرة من فضلك", "bidūn kuzbara min faḍlik"],
      "peanut": ["بدون فول سوداني", "bidūn fūl sūdānī"],
      "sauce": ["الصلصة على الجانب", "aṣ-ṣalṣa ʿalā al-jānib"],
      "less-salt": ["ملح أقل من فضلك", "milḥ aqall min faḍlik"],
      "water": ["ماء من الحنفية", "māʾ min al-ḥanafiyya"],
      "ice": ["بدون ثلج", "bidūn thalj"],
      "sweet": ["سكر أقل", "sukkar aqall"],
      "takeaway": ["سفري من فضلك", "safarī min faḍlik"],
    },
    "hi": {
      "mild": ["कम तीखा, कृपया", "kam tīkhā"],
      "hot": ["ज़्यादा तीखा, कृपया", "zyādā tīkhā"],
      "coriander": ["धनिया नहीं, कृपया", "dhaniyā nahīṁ"],
      "peanut": ["मूंगफली नहीं, कृपया", "mūṅgphalī nahīṁ"],
      "sauce": ["सॉस अलग, कृपया", "sŏs alag"],
      "less-salt": ["कम नमक, कृपया", "kam namak"],
      "water": ["नल का पानी, कृपया", "nal kā pānī"],
      "ice": ["बर्फ़ नहीं, कृपया", "barf nahīṁ"],
      "sweet": ["कम मीठा, कृपया", "kam mīṭhā"],
      "takeaway": ["पार्सल, कृपया", "pārsal"],
    },
    "nl": {
      "mild": ["Niet te pittig, alstublieft", ""],
      "hot": ["Heel pittig, alstublieft", ""],
      "coriander": ["Zonder koriander, alstublieft", ""],
      "peanut": ["Zonder pinda's, alstublieft", ""],
      "sauce": ["De saus apart, alstublieft", ""],
      "less-salt": ["Minder zout, alstublieft", ""],
      "water": ["Kraanwater, alstublieft", ""],
      "ice": ["Zonder ijs, alstublieft", ""],
      "sweet": ["Minder zoet, alstublieft", ""],
      "takeaway": ["Om mee te nemen, alstublieft", ""],
    },
    "de": {
      "mild": ["Bitte nicht so scharf", ""],
      "hot": ["Bitte sehr scharf", ""],
      "coriander": ["Bitte ohne Koriander", ""],
      "peanut": ["Bitte ohne Erdnüsse", ""],
      "sauce": ["Die Soße bitte extra", ""],
      "less-salt": ["Bitte weniger salzig", ""],
      "water": ["Leitungswasser, bitte", ""],
      "ice": ["Bitte ohne Eis", ""],
      "sweet": ["Bitte weniger süß", ""],
      "takeaway": ["Zum Mitnehmen, bitte", ""],
    },
    "el": {
      "mild": ["Όχι πολύ καυτερό, παρακαλώ", "Óchi polý kauteró, parakaló"],
      "hot": ["Πολύ καυτερό, παρακαλώ", "Polý kauteró, parakaló"],
      "coriander": ["Χωρίς κόλιανδρο, παρακαλώ", "Chorís kóliandro, parakaló"],
      "peanut": ["Χωρίς φιστίκια, παρακαλώ", "Chorís fistíkia, parakaló"],
      "sauce": ["Τη σάλτσα χωριστά, παρακαλώ", "Ti sáltsa choristá, parakaló"],
      "less-salt": ["Λιγότερο αλάτι, παρακαλώ", "Ligótero aláti, parakaló"],
      "water": ["Νερό βρύσης, παρακαλώ", "Neró vrýsis, parakaló"],
      "ice": ["Χωρίς πάγο, παρακαλώ", "Chorís págo, parakaló"],
      "sweet": ["Λιγότερη ζάχαρη, παρακαλώ", "Ligóteri záchari, parakaló"],
      "takeaway": ["Σε πακέτο, παρακαλώ", "Se pakéto, parakaló"],
    },
    "zh-hant": {
      "mild": ["微辣，謝謝", "wēi là, xièxie"],
      "hot": ["大辣，謝謝", "dà là, xièxie"],
      "coriander": ["不要香菜，謝謝", "bùyào xiāngcài, xièxie"],
      "peanut": ["不要花生，謝謝", "bùyào huāshēng, xièxie"],
      "sauce": ["醬料分開，謝謝", "jiàngliào fēnkāi, xièxie"],
      "less-salt": ["少鹽，謝謝", "shǎo yán, xièxie"],
      "water": ["自來水，謝謝", "zìláishuǐ, xièxie"],
      "ice": ["少冰，謝謝", "shǎo bīng, xièxie"],
      "sweet": ["少糖，謝謝", "shǎo táng, xièxie"],
      "takeaway": ["打包，謝謝", "dǎbāo, xièxie"],
    },
    // Macau and Hong Kong say it in Cantonese: 唔該, not 謝謝.
    "zh-yue": {
      "mild": ["少辣，唔該", "siu laat, m goi"],
      "hot": ["辣啲，唔該", "laat di, m goi"],
      "coriander": ["唔要芫荽，唔該", "m jiu jyun seoi, m goi"],
      "peanut": ["唔要花生，唔該", "m jiu faa sang, m goi"],
      "sauce": ["醬汁分開，唔該", "zoeng zap fan hoi, m goi"],
      "less-salt": ["少鹽，唔該", "siu jim, m goi"],
      "water": ["要杯水，唔該", "jiu bui seoi, m goi"],
      "ice": ["走冰，唔該", "zau bing, m goi"],
      "less-ice": ["少冰，唔該", "siu bing, m goi"],
      "sweet": ["少甜，唔該", "siu tim, m goi"],
      "takeaway": ["外賣，唔該", "ngoi maai, m goi"],
      "noodle-less": ["扣底，唔該", "kau dai, m goi"],
      "noodle-more": ["加底，唔該", "gaa dai, m goi"],
      "rice-less": ["少飯，唔該", "siu faan, m goi"],
      "rice-more": ["加飯，唔該", "gaa faan, m goi"],
      "no-sprout": ["唔要芽菜，唔該", "m jiu ngaa coi, m goi"],
      "no-onion": ["唔要洋蔥，唔該", "m jiu joeng cung, m goi"],
    },
    "ko": {
      "mild": ["덜 맵게 해 주세요", ""],
      "hot": ["맵게 해 주세요", ""],
      "coriander": ["고수 빼 주세요", ""],
      "peanut": ["땅콩 빼 주세요", ""],
      "sauce": ["소스 따로 주세요", ""],
      "less-salt": ["덜 짜게 해 주세요", ""],
      "water": ["물 주세요", ""],
      "ice": ["얼음 빼 주세요", ""],
      "sweet": ["덜 달게 해 주세요", ""],
      "takeaway": ["포장해 주세요", ""],
    },
  };
  const ORDER_DISHES = {
    "amsterdam": [
      { ko: "스트룹와플", en: "Stroopwafel", local: "Stroopwafel", kind: "dessert" },
      { ko: "비터발렌", en: "Bitterballen", local: "Bitterballen", kind: "food" },
      { ko: "하링", en: "Haring", local: "Haring", kind: "food" },
      { ko: "포페이터", en: "Poffertjes", local: "Poffertjes", kind: "dessert" },
      { ko: "카페 베르케르트", en: "Coffee", local: "Koffie verkeerd", kind: "drink" },
    ],
    "athens": [
      { ko: "수블라키", en: "Souvlaki", local: "Σουβλάκι", rom: "souvláki", kr: "수블라키", kind: "food" },
      { ko: "무사카", en: "Moussaka", local: "Μουσακάς", rom: "mousakás", kr: "무사카스", kind: "food" },
      { ko: "기로스", en: "Gyros", local: "Γύρος", rom: "gýros", kr: "기로스", kind: "food" },
      { ko: "그리스 샐러드", en: "Greek salad", local: "Χωριάτικη σαλάτα", rom: "choriatikí saláta", kr: "호리아티키 살라타", kind: "food" },
      { ko: "프라페", en: "Frappé", local: "Φραπέ", rom: "frapé", kr: "프라페", kind: "drink" },
    ],
    "bali": [
      { ko: "나시고렝", en: "Nasi goreng", local: "Nasi goreng", kind: "rice" },
      { ko: "미고렝", en: "Mie goreng", local: "Mie goreng", kind: "noodle" },
      { ko: "바비굴링", en: "Babi guling", local: "Babi guling", kind: "rice" },
      { ko: "사테 릴리트", en: "Sate lilit", local: "Sate lilit", kind: "food" },
      { ko: "에스 클라파", en: "Coconut water", local: "Es kelapa", kind: "drink" },
    ],
    "bangkok": [
      { ko: "팟타이", en: "Pad Thai", local: "ผัดไทย", rom: "phàt thai", kr: "팟타이", kind: "noodle" },
      { ko: "똠얌꿍", en: "Tom yum goong", local: "ต้มยำกุ้ง", rom: "dtôm yam gûng", kr: "똠얌꿍", kind: "food" },
      { ko: "카오팟", en: "Khao pad", local: "ข้าวผัด", rom: "khâao phàt", kr: "카오팟", kind: "rice" },
      { ko: "쏨땀", en: "Som tam", local: "ส้มตำ", rom: "sôm dtam", kr: "쏨땀", kind: "food" },
      { ko: "팟씨유", en: "Pad see ew", local: "ผัดซีอิ๊ว", rom: "phàt sii-íu", kr: "팟씨유", kind: "noodle" },
      { ko: "차옌", en: "Thai iced tea", local: "ชาเย็น", rom: "chaa yen", kr: "차옌", kind: "drink" },
    ],
    "barcelona": [
      { ko: "파에야", en: "Paella", local: "Paella", kind: "rice" },
      { ko: "파타타스 브라바스", en: "Patatas bravas", local: "Patatas bravas", kind: "food" },
      { ko: "하몬 이베리코", en: "Jamón ibérico", local: "Jamón ibérico", kind: "food" },
      { ko: "크레마 카탈라나", en: "Crema catalana", local: "Crema catalana", kind: "dessert" },
      { ko: "상그리아", en: "Sangria", local: "Sangría", kind: "drink" },
    ],
    "beijing": [
      { ko: "베이징덕", en: "Peking duck", local: "北京烤鸭", rom: "Běijīng kǎoyā", kr: "베이징 카오야", kind: "food" },
      { ko: "자장면", en: "Zhajiang noodles", local: "炸酱面", rom: "zhájiàngmiàn", kr: "자장미엔", kind: "noodle" },
      { ko: "바오쯔", en: "Steamed buns", local: "包子", rom: "bāozi", kr: "바오쯔", kind: "food" },
      { ko: "훠궈", en: "Hot pot", local: "火锅", rom: "huǒguō", kr: "훠궈", kind: "food" },
      { ko: "쏸메이탕", en: "Sour plum drink", local: "酸梅汤", rom: "suānméitāng", kr: "쏸메이탕", kind: "drink" },
    ],
    "budapest": [
      { ko: "굴야시", en: "Goulash", local: "Gulyás", kind: "food" },
      { ko: "랑고시", en: "Lángos", local: "Lángos", kind: "food" },
      { ko: "할라슬레", en: "Halászlé", local: "Halászlé", kind: "food" },
      { ko: "퀴르퇴슈칼라치", en: "Kürtőskalács", local: "Kürtőskalács", kind: "dessert" },
      { ko: "프뢰치", en: "Wine spritzer", local: "Fröccs", kind: "drink" },
    ],
    "cairo": [
      { ko: "코샤리", en: "Koshari", local: "كشري", rom: "kusharī", kr: "코샤리", kind: "rice" },
      { ko: "타메야", en: "Ta'meya", local: "طعمية", rom: "ṭaʿmeya", kr: "타메야", kind: "food" },
      { ko: "풀 메담메스", en: "Ful medames", local: "فول مدمس", rom: "fūl mudammas", kr: "풀 메담메스", kind: "food" },
      { ko: "하와우시", en: "Hawawshi", local: "حواوشي", rom: "ḥawāwshī", kr: "하와우시", kind: "food" },
      { ko: "샤이", en: "Tea", local: "شاي", rom: "shāy", kr: "샤이", kind: "drink" },
    ],
    "cancun": [
      { ko: "타코스 알 파스토르", en: "Tacos al pastor", local: "Tacos al pastor", kind: "food" },
      { ko: "코치니타 피빌", en: "Cochinita pibil", local: "Cochinita pibil", kind: "food" },
      { ko: "세비체", en: "Ceviche", local: "Ceviche", kind: "food" },
      { ko: "과카몰리", en: "Guacamole", local: "Guacamole", kind: "food" },
      { ko: "오르차타", en: "Horchata", local: "Horchata", kind: "drink" },
    ],
    "cebu": [
      { ko: "레촌", en: "Lechon", local: "Lechon", kind: "food" },
      { ko: "시니강", en: "Sinigang", local: "Sinigang", kind: "food" },
      { ko: "아도보", en: "Adobo", local: "Adobo", kind: "rice" },
      { ko: "할로할로", en: "Halo-halo", local: "Halo-halo", kind: "dessert" },
      { ko: "부코 주스", en: "Coconut juice", local: "Buko juice", kind: "drink" },
    ],
    "chiang-mai": [
      { ko: "카오소이", en: "Khao soi", local: "ข้าวซอย", rom: "khâao sɔɔi", kr: "카오소이", kind: "noodle" },
      { ko: "사이우아", en: "Sai ua", local: "ไส้อั่ว", rom: "sâi ùa", kr: "싸이우아", kind: "food" },
      { ko: "카오카무", en: "Khao kha moo", local: "ข้าวขาหมู", rom: "khâao khǎa mǔu", kr: "카오카무", kind: "rice" },
      { ko: "남프릭옹", en: "Nam prik ong", local: "น้ำพริกอ่อง", rom: "nám phrík ɔ̀ng", kr: "남프릭옹", kind: "food" },
      { ko: "차옌", en: "Thai iced tea", local: "ชาเย็น", rom: "chaa yen", kr: "차옌", kind: "drink" },
    ],
    "da-nang": [
      { ko: "포보", en: "Pho bo", local: "Phở bò", kind: "noodle" },
      { ko: "반미", en: "Banh mi", local: "Bánh mì", kind: "food" },
      { ko: "까오러우", en: "Cao lau", local: "Cao lầu", kind: "noodle" },
      { ko: "분짜", en: "Bun cha", local: "Bún chả", kind: "noodle" },
      { ko: "분보후에", en: "Bun bo hue", local: "Bún bò Huế", kind: "noodle" },
      { ko: "까페 스어 다", en: "Vietnamese iced coffee", local: "Cà phê sữa đá", kind: "drink" },
    ],
    "delhi": [
      { ko: "버터 치킨", en: "Butter chicken", local: "बटर चिकन", rom: "baṭar cikan", kr: "버터 치킨", kind: "food" },
      { ko: "촐레 바투레", en: "Chole bhature", local: "छोले भटूरे", rom: "chhole bhaṭūre", kr: "촐레 바투레", kind: "food" },
      { ko: "마살라 도사", en: "Masala dosa", local: "मसाला डोसा", rom: "masālā ḍosā", kr: "마살라 도사", kind: "food" },
      { ko: "비리야니", en: "Biryani", local: "बिरयानी", rom: "biryānī", kr: "비리야니", kind: "rice" },
      { ko: "마살라 차이", en: "Masala chai", local: "मसाला चाय", rom: "masālā chāy", kr: "마살라 차이", kind: "drink" },
    ],
    "doha": [
      { ko: "마치부스", en: "Machboos", local: "مجبوس", rom: "machbūs", kr: "마치부스", kind: "rice" },
      { ko: "샤와르마", en: "Shawarma", local: "شاورما", rom: "shāwarmā", kr: "샤와르마", kind: "food" },
      { ko: "루카이마트", en: "Luqaimat", local: "لقيمات", rom: "luqaymāt", kr: "루카이마트", kind: "dessert" },
      { ko: "후무스", en: "Hummus", local: "حمص", rom: "ḥummuṣ", kr: "후무스", kind: "food" },
      { ko: "카락 차이", en: "Karak tea", local: "كرك", rom: "karak", kr: "카락", kind: "drink" },
    ],
    "dubai": [
      { ko: "샤와르마", en: "Shawarma", local: "شاورما", rom: "shāwarmā", kr: "샤와르마", kind: "food" },
      { ko: "마치부스", en: "Machboos", local: "مجبوس", rom: "machbūs", kr: "마치부스", kind: "rice" },
      { ko: "루카이마트", en: "Luqaimat", local: "لقيمات", rom: "luqaymāt", kr: "루카이마트", kind: "dessert" },
      { ko: "후무스", en: "Hummus", local: "حمص", rom: "ḥummuṣ", kr: "후무스", kind: "food" },
      { ko: "카락 차이", en: "Karak tea", local: "كرك", rom: "karak", kr: "카락", kind: "drink" },
    ],
    "florence": [
      { ko: "비스테카 알라 피오렌티나", en: "Bistecca alla fiorentina", local: "Bistecca alla fiorentina", kind: "food" },
      { ko: "리볼리타", en: "Ribollita", local: "Ribollita", kind: "food" },
      { ko: "람프레도토", en: "Lampredotto", local: "Lampredotto", kind: "food" },
      { ko: "젤라토", en: "Gelato", local: "Gelato", kind: "dessert" },
      { ko: "에스프레소", en: "Espresso", local: "Caffè", kind: "drink" },
    ],
    "fukuoka": [
      { ko: "하카타 라멘", en: "Hakata ramen", local: "博多ラーメン", rom: "Hakata rāmen", kr: "하카타 라멘", kind: "noodle" },
      { ko: "멘타이코", en: "Mentaiko", local: "明太子", rom: "mentaiko", kr: "멘타이코", kind: "food" },
      { ko: "모츠나베", en: "Motsunabe", local: "もつ鍋", rom: "motsunabe", kr: "모츠나베", kind: "food" },
      { ko: "우동", en: "Udon", local: "うどん", rom: "udon", kr: "우동", kind: "noodle" },
      { ko: "야키토리", en: "Yakitori", local: "焼き鳥", rom: "yakitori", kr: "야키토리", kind: "food" },
    ],
    "guam": [
      { ko: "켈라구엔", en: "Kelaguen", local: "Kelaguen", kind: "food" },
      { ko: "레드 라이스", en: "Red rice", local: "Red rice", kind: "rice" },
      { ko: "차모로 바비큐", en: "Chamorro BBQ", local: "Chamorro BBQ", kind: "food" },
      { ko: "코코넛 캔디", en: "Coconut candy", local: "Coconut candy", kind: "dessert" },
      { ko: "코코넛 워터", en: "Coconut water", local: "Coconut water", kind: "drink" },
    ],
    "hanoi": [
      { ko: "포보", en: "Pho bo", local: "Phở bò", kind: "noodle" },
      { ko: "분짜", en: "Bun cha", local: "Bún chả", kind: "noodle" },
      { ko: "반미", en: "Banh mi", local: "Bánh mì", kind: "food" },
      { ko: "분리우", en: "Bun rieu", local: "Bún riêu", kind: "noodle" },
      { ko: "에그 커피", en: "Egg coffee", local: "Cà phê trứng", kind: "drink" },
    ],
    "ho-chi-minh": [
      { ko: "포보", en: "Pho bo", local: "Phở bò", kind: "noodle" },
      { ko: "반미", en: "Banh mi", local: "Bánh mì", kind: "food" },
      { ko: "껌땀", en: "Broken rice", local: "Cơm tấm", kind: "rice" },
      { ko: "분보후에", en: "Bun bo hue", local: "Bún bò Huế", kind: "noodle" },
      { ko: "까페 스어 다", en: "Vietnamese iced coffee", local: "Cà phê sữa đá", kind: "drink" },
    ],
    "hong-kong": [
      { ko: "완탕면", en: "Wonton noodles", local: "雲吞麵", rom: "wàhn tān mihn", kr: "완탕민", kind: "noodle" },
      { ko: "딤섬", en: "Dim sum", local: "點心", rom: "dím sām", kr: "딤섬", kind: "food" },
      { ko: "에그타르트", en: "Egg tart", local: "蛋撻", rom: "daahn tāat", kr: "단탓", kind: "dessert" },
      { ko: "시우응오", en: "Roast goose", local: "燒鵝", rom: "sīu ngóh", kr: "시우응오", kind: "food" },
      { ko: "홍콩 밀크티", en: "Milk tea", local: "奶茶", rom: "naaih chàh", kr: "나이차", kind: "drink" },
    ],
    "honolulu": [
      { ko: "포케", en: "Poke", local: "Poke", kind: "food" },
      { ko: "플레이트 런치", en: "Plate lunch", local: "Plate lunch", kind: "food" },
      { ko: "로코 모코", en: "Loco moco", local: "Loco moco", kind: "rice" },
      { ko: "스팸 무스비", en: "Spam musubi", local: "Spam musubi", kind: "rice" },
      { ko: "셰이브 아이스", en: "Shave ice", local: "Shave ice", kind: "dessert" },
    ],
    "istanbul": [
      { ko: "되네르", en: "Döner", local: "Döner", kind: "food" },
      { ko: "라흐마준", en: "Lahmacun", local: "Lahmacun", kind: "food" },
      { ko: "케밥", en: "Kebab", local: "Kebap", kind: "food" },
      { ko: "바클라바", en: "Baklava", local: "Baklava", kind: "dessert" },
      { ko: "차이", en: "Turkish tea", local: "Çay", kind: "drink" },
    ],
    "kota-kinabalu": [
      { ko: "락사", en: "Laksa", local: "Laksa", kind: "noodle" },
      { ko: "나시 르막", en: "Nasi lemak", local: "Nasi lemak", kind: "rice" },
      { ko: "히나바", en: "Hinava", local: "Hinava", kind: "food" },
      { ko: "시날라우 바카스", en: "Sinalau bakas", local: "Sinalau bakas", kind: "food" },
      { ko: "테 타릭", en: "Teh tarik", local: "Teh tarik", kind: "drink" },
    ],
    "kyoto": [
      { ko: "유도후", en: "Yudofu", local: "湯豆腐", rom: "yudōfu", kr: "유도후", kind: "food" },
      { ko: "가이세키", en: "Kaiseki", local: "懐石", rom: "kaiseki", kr: "가이세키", kind: "food" },
      { ko: "사바즈시", en: "Mackerel sushi", local: "鯖寿司", rom: "saba zushi", kr: "사바즈시", kind: "rice" },
      { ko: "타이야키", en: "Taiyaki", local: "たい焼き", rom: "taiyaki", kr: "타이야키", kind: "dessert" },
      { ko: "말차", en: "Matcha", local: "抹茶", rom: "matcha", kr: "맛차", kind: "drink" },
    ],
    "lisbon": [
      { ko: "파스텔 드 나타", en: "Pastel de nata", local: "Pastel de nata", kind: "dessert" },
      { ko: "바칼라우", en: "Bacalhau", local: "Bacalhau", kind: "food" },
      { ko: "비파나", en: "Bifana", local: "Bifana", kind: "food" },
      { ko: "진지냐", en: "Ginjinha", local: "Ginjinha", kind: "drink" },
      { ko: "비카", en: "Espresso", local: "Bica", kind: "drink" },
    ],
    "london": [
      { ko: "피시앤칩스", en: "Fish and chips", local: "Fish and chips", kind: "food" },
      { ko: "선데이 로스트", en: "Sunday roast", local: "Sunday roast", kind: "food" },
      { ko: "풀 잉글리시", en: "Full English breakfast", local: "Full English breakfast", kind: "food" },
      { ko: "스테이크 파이", en: "Steak pie", local: "Steak pie", kind: "food" },
      { ko: "스티키 토피 푸딩", en: "Sticky toffee pudding", local: "Sticky toffee pudding", kind: "dessert" },
    ],
    "los-angeles": [
      { ko: "타코", en: "Taco", local: "Taco", kind: "food" },
      { ko: "코리안 바비큐", en: "Korean BBQ", local: "Korean BBQ", kind: "food" },
      { ko: "치즈버거", en: "Cheeseburger", local: "Cheeseburger", kind: "food" },
      { ko: "도넛", en: "Donut", local: "Donut", kind: "dessert" },
      { ko: "아사이 볼", en: "Acai bowl", local: "Acai bowl", kind: "dessert" },
    ],
    "macau": [
      { ko: "에그타르트", en: "Egg tart", local: "葡撻", rom: "pou tāat", kr: "포우탓", kind: "dessert" },
      { ko: "완탕면", en: "Wonton noodles", local: "雲吞麵", rom: "wàhn tān mihn", kr: "완탕민", kind: "noodle" },
      { ko: "포크찹번", en: "Pork chop bun", local: "豬扒包", rom: "jyū páa bāau", kr: "쥐파바우", kind: "food" },
      { ko: "아프리칸 치킨", en: "African chicken", local: "非洲雞", rom: "fēi jāu gāi", kr: "페이자우가이", kind: "food" },
      { ko: "밀크티", en: "Milk tea", local: "奶茶", rom: "naaih chàh", kr: "나이차", kind: "drink" },
    ],
    "madrid": [
      { ko: "하몬", en: "Jamón", local: "Jamón", kind: "food" },
      { ko: "보카디요 데 칼라마레스", en: "Bocadillo de calamares", local: "Bocadillo de calamares", kind: "food" },
      { ko: "파에야", en: "Paella", local: "Paella", kind: "rice" },
      { ko: "추로스", en: "Churros", local: "Churros", kind: "dessert" },
      { ko: "베르무트", en: "Vermut", local: "Vermut", kind: "drink" },
    ],
    "marrakech": [
      { ko: "타진", en: "Tagine", local: "طاجين", rom: "ṭājīn", kr: "타진", kind: "food" },
      { ko: "쿠스쿠스", en: "Couscous", local: "كسكس", rom: "kuskus", kr: "쿠스쿠스", kind: "food" },
      { ko: "하리라", en: "Harira", local: "حريرة", rom: "ḥarīra", kr: "하리라", kind: "food" },
      { ko: "므스멘", en: "Msemen", local: "مسمن", rom: "msemmen", kr: "므스멘", kind: "food" },
      { ko: "민트 티", en: "Mint tea", local: "أتاي بالنعناع", rom: "atāy bnaʿnāʿ", kr: "아타이 비나나", kind: "drink" },
    ],
    "melbourne": [
      { ko: "플랫 화이트", en: "Flat white", local: "Flat white", kind: "drink" },
      { ko: "미트 파이", en: "Meat pie", local: "Meat pie", kind: "food" },
      { ko: "피시앤칩스", en: "Fish and chips", local: "Fish and chips", kind: "food" },
      { ko: "아보카도 토스트", en: "Avocado toast", local: "Avocado toast", kind: "food" },
      { ko: "라밍턴", en: "Lamington", local: "Lamington", kind: "dessert" },
    ],
    "milan": [
      { ko: "리조또", en: "Risotto", local: "Risotto", kind: "rice" },
      { ko: "판제로티", en: "Panzerotti", local: "Panzerotti", kind: "food" },
      { ko: "스프리츠", en: "Spritz", local: "Spritz", kind: "drink" },
      { ko: "에스프레소", en: "Espresso", local: "Caffè", kind: "drink" },
      { ko: "젤라토", en: "Gelato", local: "Gelato", kind: "dessert" },
    ],
    "munich": [
      { ko: "바이스부르스트", en: "Weisswurst", local: "Weißwurst", kind: "food" },
      { ko: "브레첸", en: "Pretzel", local: "Brezel", kind: "food" },
      { ko: "슈바인스학세", en: "Schweinshaxe", local: "Schweinshaxe", kind: "food" },
      { ko: "아펠슈트루델", en: "Apfelstrudel", local: "Apfelstrudel", kind: "dessert" },
      { ko: "맥주", en: "Beer", local: "Bier", kind: "drink" },
    ],
    "new-york": [
      { ko: "피자 슬라이스", en: "Pizza slice", local: "Pizza slice", kind: "food" },
      { ko: "베이글", en: "Bagel", local: "Bagel", kind: "food" },
      { ko: "핫도그", en: "Hot dog", local: "Hot dog", kind: "food" },
      { ko: "파스트라미 샌드위치", en: "Pastrami sandwich", local: "Pastrami sandwich", kind: "food" },
      { ko: "치즈케이크", en: "Cheesecake", local: "Cheesecake", kind: "dessert" },
    ],
    "nha-trang": [
      { ko: "반 깐", en: "Banh can", local: "Bánh căn", kind: "food" },
      { ko: "넴 느엉", en: "Nem nuong", local: "Nem nướng", kind: "food" },
      { ko: "분 짜 까", en: "Bun cha ca", local: "Bún chả cá", kind: "noodle" },
      { ko: "해산물 구이", en: "Grilled seafood", local: "Hải sản nướng", kind: "food" },
      { ko: "까페 스어 다", en: "Vietnamese iced coffee", local: "Cà phê sữa đá", kind: "drink" },
    ],
    "osaka": [
      { ko: "타코야키", en: "Takoyaki", local: "たこ焼き", rom: "takoyaki", kr: "타코야키", kind: "food" },
      { ko: "오코노미야키", en: "Okonomiyaki", local: "お好み焼き", rom: "okonomiyaki", kr: "오코노미야키", kind: "food" },
      { ko: "쿠시카츠", en: "Kushikatsu", local: "串カツ", rom: "kushikatsu", kr: "쿠시카츠", kind: "food" },
      { ko: "우동", en: "Udon", local: "うどん", rom: "udon", kr: "우동", kind: "noodle" },
      { ko: "라멘", en: "Ramen", local: "ラーメン", rom: "rāmen", kr: "라멘", kind: "noodle" },
    ],
    "paris": [
      { ko: "스테이크 프리트", en: "Steak frites", local: "Steak frites", kind: "food" },
      { ko: "프렌치 어니언 수프", en: "French onion soup", local: "Soupe à l'oignon", kind: "food" },
      { ko: "크루아상", en: "Croissant", local: "Croissant", kind: "dessert" },
      { ko: "크렘 브륄레", en: "Crème brûlée", local: "Crème brûlée", kind: "dessert" },
      { ko: "카페 크렘", en: "Coffee with milk", local: "Café crème", kind: "drink" },
    ],
    "phu-quoc": [
      { ko: "해산물", en: "Seafood", local: "Hải sản", kind: "food" },
      { ko: "분 꾸아이", en: "Bun quay", local: "Bún quậy", kind: "noodle" },
      { ko: "헤링 샐러드", en: "Herring salad", local: "Gỏi cá trích", kind: "food" },
      { ko: "후추 게", en: "Pepper crab", local: "Cua rang muối", kind: "food" },
      { ko: "심 와인", en: "Sim wine", local: "Rượu sim", kind: "drink" },
    ],
    "phuket": [
      { ko: "팟타이", en: "Pad thai", local: "ผัดไทย", rom: "phàt thai", kr: "팟타이", kind: "noodle" },
      { ko: "똠얌", en: "Tom yum", local: "ต้มยำ", rom: "dtôm yam", kr: "똠얌", kind: "food" },
      { ko: "마싸만 커리", en: "Massaman curry", local: "แกงมัสมั่น", rom: "kaeng mát-sà-màn", kr: "깽 맛싸만", kind: "rice" },
      { ko: "망고 스티키 라이스", en: "Mango sticky rice", local: "ข้าวเหนียวมะม่วง", rom: "khâao nǐao má-mûang", kr: "카오니아오 마무앙", kind: "dessert" },
      { ko: "로띠", en: "Roti", local: "โรตี", rom: "roo-dtii", kr: "로띠", kind: "food" },
    ],
    "prague": [
      { ko: "스비치코바", en: "Svíčková", local: "Svíčková", kind: "food" },
      { ko: "굴라시", en: "Goulash", local: "Guláš", kind: "food" },
      { ko: "트르들닉", en: "Trdelník", local: "Trdelník", kind: "dessert" },
      { ko: "스마제니 시르", en: "Fried cheese", local: "Smažený sýr", kind: "food" },
      { ko: "필스너", en: "Pilsner", local: "Pilsner", kind: "drink" },
    ],
    "rome": [
      { ko: "카르보나라", en: "Carbonara", local: "Carbonara", kind: "noodle" },
      { ko: "카치오 에 페페", en: "Cacio e pepe", local: "Cacio e pepe", kind: "noodle" },
      { ko: "피자 마르게리타", en: "Pizza margherita", local: "Pizza margherita", kind: "food" },
      { ko: "수플리", en: "Supplì", local: "Supplì", kind: "food" },
      { ko: "젤라토", en: "Gelato", local: "Gelato", kind: "dessert" },
    ],
    "sapporo": [
      { ko: "미소 라멘", en: "Miso ramen", local: "味噌ラーメン", rom: "miso rāmen", kr: "미소 라멘", kind: "noodle" },
      { ko: "스프 카레", en: "Soup curry", local: "スープカレー", rom: "sūpu karē", kr: "스프 카레", kind: "rice" },
      { ko: "징기스칸", en: "Jingisukan", local: "ジンギスカン", rom: "jingisukan", kr: "징기스칸", kind: "food" },
      { ko: "해산물 덮밥", en: "Seafood bowl", local: "海鮮丼", rom: "kaisendon", kr: "카이센동", kind: "rice" },
      { ko: "소프트 아이스크림", en: "Soft serve", local: "ソフトクリーム", rom: "sofuto kurīmu", kr: "소프트 크림", kind: "dessert" },
    ],
    "seoul": [
      { ko: "김치찌개", en: "Kimchi stew", local: "김치찌개", rom: "kimchi jjigae", kr: "김치찌개", kind: "food" },
      { ko: "김밥", en: "Gimbap", local: "김밥", rom: "gimbap", kr: "김밥", kind: "rice" },
      { ko: "떡볶이", en: "Tteokbokki", local: "떡볶이", rom: "tteokbokki", kr: "떡볶이", kind: "food" },
      { ko: "삼겹살", en: "Pork belly BBQ", local: "삼겹살", rom: "samgyeopsal", kr: "삼겹살", kind: "food" },
      { ko: "식혜", en: "Sweet rice drink", local: "식혜", rom: "sikhye", kr: "식혜", kind: "drink" },
    ],
    "shanghai": [
      { ko: "샤오롱바오", en: "Xiaolongbao", local: "小籠包", rom: "xiǎolóngbāo", kr: "샤오롱바오", kind: "food" },
      { ko: "성젠바오", en: "Shengjianbao", local: "生煎包", rom: "shēngjiānbāo", kr: "성젠바오", kind: "food" },
      { ko: "훙샤오러우", en: "Braised pork", local: "红烧肉", rom: "hóngshāoròu", kr: "훙샤오러우", kind: "rice" },
      { ko: "총유반면", en: "Scallion oil noodles", local: "葱油拌面", rom: "cōngyóu bànmiàn", kr: "총유반미엔", kind: "noodle" },
      { ko: "쏸메이탕", en: "Sour plum drink", local: "酸梅汤", rom: "suānméitāng", kr: "쏸메이탕", kind: "drink" },
    ],
    "singapore": [
      { ko: "락사", en: "Laksa", local: "Laksa", kind: "noodle" },
      { ko: "치킨라이스", en: "Chicken rice", local: "Chicken rice", kind: "rice" },
      { ko: "칠리크랩", en: "Chili crab", local: "Chili crab", kind: "food" },
      { ko: "카야 토스트", en: "Kaya toast", local: "Kaya toast", kind: "food" },
      { ko: "테 타릭", en: "Teh tarik", local: "Teh tarik", kind: "drink" },
    ],
    "sydney": [
      { ko: "플랫 화이트", en: "Flat white", local: "Flat white", kind: "drink" },
      { ko: "미트 파이", en: "Meat pie", local: "Meat pie", kind: "food" },
      { ko: "피시앤칩스", en: "Fish and chips", local: "Fish and chips", kind: "food" },
      { ko: "아보카도 토스트", en: "Avocado toast", local: "Avocado toast", kind: "food" },
      { ko: "라밍턴", en: "Lamington", local: "Lamington", kind: "dessert" },
    ],
    "taipei": [
      { ko: "우육면", en: "Beef noodle soup", local: "牛肉麵", rom: "niúròu miàn", kr: "뉴러우미엔", kind: "noodle" },
      { ko: "루러우판", en: "Lu rou fan", local: "滷肉飯", rom: "lǔ ròu fàn", kr: "루러우판", kind: "rice" },
      { ko: "샤오롱바오", en: "Xiaolongbao", local: "小籠包", rom: "xiǎolóngbāo", kr: "샤오롱바오", kind: "food" },
      { ko: "오아젠", en: "Oyster omelette", local: "蚵仔煎", rom: "ézǐ jiān", kr: "어쯔젠", kind: "food" },
      { ko: "버블 밀크티", en: "Bubble milk tea", local: "珍珠奶茶", rom: "zhēnzhū nǎichá", kr: "전주 나이차", kind: "drink" },
    ],
    "tokyo": [
      { ko: "라멘", en: "Ramen", local: "ラーメン", rom: "rāmen", kr: "라멘", kind: "noodle" },
      { ko: "스시", en: "Sushi", local: "寿司", rom: "sushi", kr: "스시", kind: "rice" },
      { ko: "야키토리", en: "Yakitori", local: "焼き鳥", rom: "yakitori", kr: "야키토리", kind: "food" },
      { ko: "소바", en: "Soba", local: "そば", rom: "soba", kr: "소바", kind: "noodle" },
      { ko: "우동", en: "Udon", local: "うどん", rom: "udon", kr: "우동", kind: "noodle" },
    ],
    "vancouver": [
      { ko: "스시", en: "Sushi", local: "Sushi", kind: "rice" },
      { ko: "푸틴", en: "Poutine", local: "Poutine", kind: "food" },
      { ko: "연어 요리", en: "Salmon", local: "Salmon", kind: "food" },
      { ko: "라멘", en: "Ramen", local: "Ramen", kind: "noodle" },
      { ko: "나나이모 바", en: "Nanaimo bar", local: "Nanaimo bar", kind: "dessert" },
    ],
    "venice": [
      { ko: "치케티", en: "Cicchetti", local: "Cicchetti", kind: "food" },
      { ko: "먹물 파스타", en: "Squid ink pasta", local: "Pasta al nero di seppia", kind: "noodle" },
      { ko: "에스프레소", en: "Espresso", local: "Caffè", kind: "drink" },
      { ko: "젤라토", en: "Gelato", local: "Gelato", kind: "dessert" },
      { ko: "스프리츠", en: "Spritz", local: "Spritz", kind: "drink" },
    ],
    "vienna": [
      { ko: "슈니첼", en: "Schnitzel", local: "Schnitzel", kind: "food" },
      { ko: "작허토르테", en: "Sachertorte", local: "Sachertorte", kind: "dessert" },
      { ko: "캐제크라이너", en: "Käsekrainer", local: "Käsekrainer", kind: "food" },
      { ko: "아펠슈트루델", en: "Apfelstrudel", local: "Apfelstrudel", kind: "dessert" },
      { ko: "멜란게", en: "Coffee", local: "Melange", kind: "drink" },
    ],
    "zurich": [
      { ko: "퐁뒤", en: "Fondue", local: "Fondue", kind: "food" },
      { ko: "라클레트", en: "Raclette", local: "Raclette", kind: "food" },
      { ko: "뢰스티", en: "Rösti", local: "Rösti", kind: "food" },
      { ko: "촙", en: "Zopf", local: "Zopf", kind: "food" },
      { ko: "핫초코", en: "Hot chocolate", local: "Heisse Schoggi", kind: "drink" },
    ],
  };
  const ORDER_QTY = {
    th: (d, n) => `ขอ${d} ${n} ที่ครับ`,
    vi: (d, n) => `Cho mình ${n} ${d} ạ`,
    ja: (d, n) => `${d}を${n}つお願いします`,
    zh: (d, n) => `${d} ${n}份，謝謝`,
    "zh-yue": (d, n) => `${d} ${n}份，唔該`,
    fr: (d, n) => n === 1 ? `Je voudrais ${d}, s'il vous plaît` : `Je voudrais ${n} ${d}, s'il vous plaît`,
    en: (d, n) => n === 1 ? `One ${d}, please` : `${["", "", "Two", "Three", "Four"][n] || n} ${d}, please`,
    id: (d, n) => `Pesan ${d} ${n} porsi, ya`,
    it: (d, n) => n === 1 ? `Vorrei ${d}, per favore` : `Vorrei ${n} ${d}, per favore`,
    es: (d, n) => n === 1 ? `Quisiera ${d}, por favor` : `Quisiera ${n} ${d}, por favor`,
    pt: (d, n) => n === 1 ? `Queria ${d}, por favor` : `Queria ${n} ${d}, por favor`,
    cs: (d, n) => `Dám si ${n} ${d}, prosím`,
    hu: (d, n) => `Szeretnék ${n} ${d}, kérem`,
    tr: (d, n) => `${n} ${d}, lütfen`,
    ar: (d, n) => `أريد ${n} ${d}، لو سمحت`,
    hi: (d, n) => `${n} ${d} चाहिए`,
    nl: (d, n) => `Ik wil graag ${n} ${d}, alstublieft`,
    ko: (d, n) => `${d} ${n}인분 주세요`,
  };
  // v11.6: a Korean traveller reads the local script aloud to the server. The card
  // used to show only Thai romanisation with tone marks (“phèt mâak”), which cannot
  // be pronounced at a stall. These are Hangul readings of the same order.
  const ORDER_QTY_KR = {
    th: (d, n) => `커 ${d} ${n} 티 캅`,
    vi: (d, n) => `쩌우 민 ${n} ${d} 아`,
    ja: (d, n) => `${d}오 ${n}츠 오네가이시마스`,
    zh: (d, n) => `${d} ${n} 펀, 셰셰`,
    id: (d, n) => `페산 ${d} ${n} 뽀르시 야`,
    tr: (d, n) => `${n} ${d}, 뤼트펜`,
    hi: (d, n) => `${n} ${d} 차히에`,
    ar: (d, n) => `우리드 ${n} ${d}, 로 삼핫`,
  };
  /* Every order option the spot data carries, in one table: the Korean label, the
     English label, which dish kinds may offer it, and whether it belongs to the
     spice row instead of the option row. v11.6 hard-coded five ids and fell back
     to a country dictionary, so a chicken rice showed "no ice" and the spot's own
     "sauce on the side" never appeared. */
  const ORDER_OPT_META = {
    mild: { ko: "안 맵게", en: "Not spicy", kinds: ["rice", "noodle", "food"], spice: 1 },
    mid: { ko: "보통 맵기", en: "Regular", kinds: ["rice", "noodle", "food"], spice: 1 },
    hot: { ko: "맵게", en: "Spicy", kinds: ["rice", "noodle", "food"], spice: 1 },
    coriander: { ko: "고수 빼기", en: "No coriander", kinds: ["rice", "noodle", "food"] },
    peanut: { ko: "땅콩 빼기", en: "No peanuts", kinds: ["rice", "noodle", "food"] },
    sauce: { ko: "소스 따로", en: "Sauce on the side", kinds: ["rice", "noodle", "food", "drink"] },
    "less-salt": { ko: "덜 짜게", en: "Less salt", kinds: ["rice", "noodle", "food"] },
    salt: { ko: "짜게", en: "Extra salt", kinds: ["rice", "noodle", "food"] },
    "rice-less": { ko: "밥 적게", en: "Less rice", kinds: ["rice"] },
    "rice-more": { ko: "밥 추가", en: "More rice", kinds: ["rice"] },
    "noodle-less": { ko: "면 적게", en: "Less noodles", kinds: ["noodle"] },
    "noodle-more": { ko: "면 곱빼기", en: "Extra noodles", kinds: ["noodle"] },
    "add-cheese": { ko: "치즈 추가", en: "Add cheese", kinds: ["rice", "noodle", "food"] },
    "no-sprout": { ko: "숙주 빼기", en: "No bean sprouts", kinds: ["noodle", "food"] },
    "no-onion": { ko: "양파 빼기", en: "No onion", kinds: ["rice", "noodle", "food"] },
    ice: { ko: "얼음 없이", en: "No ice", kinds: ["drink", "dessert"] },
    "less-ice": { ko: "얼음 적게", en: "Less ice", kinds: ["drink", "dessert"] },
    sweet: { ko: "덜 달게", en: "Less sweet", kinds: ["drink", "dessert"] },
    water: { ko: "물 주세요", en: "Water", kinds: ["rice", "noodle", "food", "drink"] },
    "tap-water": { ko: "수돗물 주세요", en: "Tap water", kinds: ["rice", "noodle", "food", "drink"] },
    "check-cover": { ko: "자릿세 확인", en: "Ask about a seat charge", kinds: ["rice", "noodle", "food", "drink"] },
    "less-cooked": { ko: "덜 익혀", en: "Less cooked", kinds: ["food", "rice"] },
    takeaway: { ko: "포장", en: "Takeaway", kinds: ["rice", "noodle", "food", "drink", "dessert"] },
    cup: { ko: "종이컵", en: "A cup", kinds: ["drink"] },
    straw: { ko: "빨대", en: "A straw", kinds: ["drink"] },
  };
  // What a dish kind offers when the spot carries no option list of its own.
  const KIND_DEFAULT_OPTS = {
    rice: ["mild", "sauce", "less-salt", "water", "takeaway"],
    noodle: ["mild", "coriander", "noodle-less", "water", "takeaway"],
    food: ["mild", "sauce", "less-salt", "water", "takeaway"],
    drink: ["ice", "less-ice", "sweet", "takeaway"],
    dessert: ["sweet", "takeaway"],
  };
  const KIND_WORD = {
    rice: ["밥·덮밥", "rice dish"], noodle: ["면", "noodles"], food: ["음식", "dish"],
    drink: ["음료·카페", "drink"], dessert: ["디저트", "dessert"],
  };
  // A bowl of ramen read "1잔" because the only unit was the drink one. Each kind
  // is counted the way the dish is: 잔 for a drink, 그릇 for noodles, 개 for dessert.
  const KIND_UNIT = { drink: ["잔", "glasses"], noodle: ["그릇", "bowls"], dessert: ["개", "pcs"], rice: ["인분", "portions"], food: ["인분", "portions"] };
  const qtyUnit = (kind, ko) => (KIND_UNIT[kind] || KIND_UNIT.food)[ko ? 0 : 1];
  const qtyHead = (kind, ko) => {
    if (!ko) return kind === "drink" ? "How many" : "Portions";
    if (kind === "drink") return "수량";
    if (kind === "noodle") return "그릇";
    if (kind === "dessert") return "개수";
    return "인분";
  };
  const optMeta = (id) => ORDER_OPT_META[id] || { ko: id, en: id, kinds: ["rice", "noodle", "food", "drink", "dessert"] };
  const optLabel = (id, ko) => { const m = optMeta(id); return ko ? m.ko : m.en; };
  const NOODLE_KIND_RE = /면|noodle|라멘|ramen|국수|쌀국수|pho|포\b|파스타|pasta|스파게티|우동|udon|소바|soba|락사|laksa|미고렝|mie|반미|banh mi/i;
  const RICE_KIND_RE = /라이스|rice|밥|볶음밥|fried rice|덮밥|카오팟|nasi|비리야니|biryani|카레|curry|스시|sushi|초밥|김밥|kimbap|onigiri|오니기리|리조또|risotto|donburi/i;
  const DRINK_KIND_RE = /커피|coffee|카페|라떼|latte|차\b|tea|음료|주스|juice|스무디|smoothie|맥주|beer|콜라|cola|아이스티|iced tea|밀크티|milk tea/i;
  const DESSERT_KIND_RE = /디저트|dessert|케이크|cake|아이스크림|ice cream|빙수|젤라토|gelato|푸딩|pudding|타르트|tart/i;
  function dishKind(meta, s, dishName) {
    if (s && s.okind) return s.okind;
    const txt = String(dishName || "");
    if (NOODLE_KIND_RE.test(txt)) return "noodle";
    if (RICE_KIND_RE.test(txt)) return "rice";
    if (DESSERT_KIND_RE.test(txt)) return "dessert";
    if (DRINK_KIND_RE.test(txt)) return "drink";
    return "food";
  }
  const orderLang = (meta) => ORDER_LANG_BY_COUNTRY[(meta && meta.countrySlug) || ""] || "";
  function itemDishPrice(pack, key) {
    if (!pack || !pack.items || !key) return null;
    const rows = pack.items.filter(i => (i.c === "dining" || i.c === "mart") && i.f && i.f[0] > 0);
    const exact = rows.find(i => i.n[0] === key || String(i.n[1] || "").toLowerCase() === String(key).toLowerCase());
    if (exact) return [Number(exact.f[0]), Number(exact.f[1])];
    const hits = rows.filter(i => i.n[0].includes(key) || String(i.n[1] || "").toLowerCase().includes(String(key).toLowerCase()));
    if (!hits.length) return null;
    hits.sort((a, b) => a.n[0].length - b.n[0].length);
    return [Number(hits[0].f[0]), Number(hits[0].f[1])];
  }
  function orderMenu(meta, s, pack) {
    const ko = state.lang === "ko";
    if (Array.isArray(s.menu) && s.menu.length) {
      const out = s.menu.map((d, i) => {
        const local = d.local || d.loc || (d.n && (d.n[1] || d.n[0])) || "";
        return {
          id: "m" + i,
          name: L(d.n) || local,
          local,
          rom: d.rom || "",
          price: Array.isArray(d.price) ? d.price.map(Number) : (isFinite(d.price) ? [+d.price, +d.price] : null),
          kind: dishKind(meta, s, `${local} ${L(d.n) || ""} ${d.n ? d.n[1] || "" : ""}`),
        };
      }).filter(d => d.local);
      if (out.length) return out;
    }
    const table = ORDER_DISHES[meta.slug];
    if (table) {
      return table.map((d, i) => ({
        id: "d" + i,
        name: ko ? d.ko : d.en,
        local: d.local,
        rom: d.rom,
        price: itemDishPrice(pack, d.key),
        kind: dishKind(meta, s, `${d.local} ${d.ko} ${d.en}`),
      }));
    }
    const local = (s.orig && (s.orig[1] || s.orig[0])) || (s.n && s.n[1]) || L(s.n);
    return [{ id: "self", name: L(s.n), local, rom: "", price: s.price && s.price.length ? s.price.map(Number) : null, kind: dishKind(meta, s, `${local} ${L(s.n)}`) }];
  }
  const OPT_ALIAS = {
    "x-sauce": "sauce", "x-salt": "less-salt", "x-rice-less": "rice-less", "x-cheese": "add-cheese",
    "x-hot": "hot", "x-mid": "mid", "x-water": "water", "x-tap": "tap-water",
    "x-cover": "check-cover", "x-cook": "less-cooked", "x-rice": "rice-more",
  };
  const optIdOf = (raw) => OPT_ALIAS[raw] || raw || "";
  const OPT_MATCH = {
    mild: /안 ?맵게|덜 맵게|맵지 않|not spicy|less spicy|no spice|pas épicé|辛さ控えめ|不辣|微辣/i,
    hot: /^맵게|매운|extra spicy|spicy|辛め|大辣/i,
    coriander: /고수|coriander|cilantro|pak ?chi|香菜/i,
    peanut: /땅콩|peanut|groundnut|kacang/i,
    ice: /얼음|ice|glaçon|氷|冰/i,
    sweet: /달게|달지|당도|sweet|sucre|甘さ|糖/i,
    takeaway: /포장|테이크아웃|takeaway|take away|to go|emport|持ち帰り|打包|bungkus|mang về/i,
    water: /물|water|agua|eau|水|مياه|mayya/i,
    sauce: /소스|sauce|salsa|ซอส|ソース|sos/i,
    "less-salt": /덜 짜|짜지|less salt|not salty|no salt|کم ملح/i,
  };
  /* One option, said the way this spot's own data says it. A spot option wins,
     then this country's reviewed sentence, then the language table. Nothing is
     invented: if none of the three has the words, the chip is not offered. */
  function spotOption(meta, s, id) {
    const raw = s && s.order_options;
    if (Array.isArray(raw)) {
      const hit = raw.find(o => o && optIdOf(o.id || o.k || "") === id);
      if (hit && (hit.local || hit.loc)) return [hit.local || hit.loc, hit.rom || "", hit.kr || "", hit.ko || optMeta(id).ko, hit.n && hit.n[1]];
    } else if (raw && typeof raw === "object") {
      const v = raw[id];
      if (Array.isArray(v)) return [v[0], v[1] || "", "", optMeta(id).ko];
      if (typeof v === "string") return [v, "", "", optMeta(id).ko];
    }
    return null;
  }
  function optionPhrase(meta, s, id) {
    // one language per city: a Macau card is Cantonese end to end, so the spot's
    // Mandarin line (不要香菜) never appears next to 唔該.
    const lang0 = orderLang(meta);
    if (lang0 === "zh-yue" && ORDER_OPTS["zh-yue"] && ORDER_OPTS["zh-yue"][id]) {
      const y = ORDER_OPTS["zh-yue"][id];
      return [y[0], y[1], "", optMeta(id).ko, optMeta(id).en];
    }
    const own = spotOption(meta, s, id);
    if (own && own[0]) return own;
    const m = optMeta(id);
    const rows = (M.order || {})[meta.countrySlug] || [];
    const re = OPT_MATCH[id];
    const row = re ? rows.find(r => re.test(r.ko || "") || re.test(r.en || "")) : null;
    if (row && row.loc) return [row.loc, row.rom || "", row.kr || "", m.ko, row.en];
    const lang = orderLang(meta);
    const t2 = ORDER_OPTS[lang] && ORDER_OPTS[lang][id];
    return t2 ? [t2[0], t2[1], "", m.ko, m.en] : null;
  }
  function googleOf(s) {
    const g = s.google || (s.g && typeof s.g === "object" ? s.g : null);
    if (g && isFinite(g.rating)) {
      return { rating: +g.rating, reviews: isFinite(g.reviews) ? +g.reviews : (isFinite(g.count) ? +g.count : null), url: g.url || null };
    }
    if (isFinite(s.rating)) return { rating: +s.rating, reviews: isFinite(s.reviews) ? +s.reviews : null, url: s.gurl || null };
    return null;
  }
  /* The dish kind decides what may be asked for: a chicken rice gets "less salt /
     sauce on the side / takeaway", an iced tea gets "less ice / less sweet". The
     list comes from the spot's own options, narrowed to that kind; only when the
     spot carries none does the kind's default set fill in. */
  const DRINK_ONLY_OPTS = new Set(["ice", "less-ice", "sweet", "cup", "straw"]);
  const SAVORY_OPTS = new Set(["mild", "hot", "mid", "coriander", "peanut", "less-salt", "salt", "sauce", "rice-less", "rice-more", "noodle-less", "noodle-more", "add-cheese", "no-sprout", "no-onion", "less-cooked"]);
  function kindAllows(id, kind) {
    const drinkish = kind === "drink" || kind === "dessert";
    return drinkish ? !SAVORY_OPTS.has(id) : !DRINK_ONLY_OPTS.has(id);
  }
  function dishOptIds(meta, s, kind) {
    const raw = Array.isArray(s && s.order_options) ? s.order_options : [];
    const own = [];
    raw.forEach(o => {
      const id = optIdOf((o && (o.id || o.k)) || "");
      if (!id || !ORDER_OPT_META[id] || ORDER_OPT_META[id].spice) return;
      if (!kindAllows(id, kind)) return;
      if (!own.includes(id)) own.push(id);
    });
    // A spot that lists one option should not turn the option row into one chip:
    // its own asks come first, then the kind's standard asks fill the row.
    const base = own.length >= 3 ? own : Array.from(new Set(own.concat((KIND_DEFAULT_OPTS[kind] || KIND_DEFAULT_OPTS.food))));
    return base.filter(id => !!optionPhrase(meta, s, id));
  }
  function spiceIds(meta, s, kind) {
    if (!["rice", "noodle", "food"].includes(kind)) return [];
    const raw = Array.isArray(s && s.order_options) ? s.order_options : [];
    const own = [];
    raw.forEach(o => {
      const id = optIdOf((o && (o.id || o.k)) || "");
      const m = ORDER_OPT_META[id];
      if (m && m.spice && !own.includes(id)) own.push(id);
    });
    // The default mild/hot pair only where spicy food is a real choice: a bakery in
    // Paris has no spicy version, and a country row must not invent one.
    const base = own.length ? own : (SPICY_COUNTRIES.has(meta.countrySlug) ? ["mild", "hot"] : []);
    return base.filter(id => !!optionPhrase(meta, s, id));
  }
  function optChipsHTML(meta, s, kind, ko) {
    const ids = dishOptIds(meta, s, kind);
    if (!ids.length) return "";
    const head = ids.slice(0, 4), rest = ids.slice(4);
    return `<p class="ob-lab">${ko ? "옵션" : "Options"}<em> · ${esc((KIND_WORD[kind] || KIND_WORD.food)[ko ? 0 : 1])}</em></p>
      <div class="chips ob-extras">${head.map(id => `<button type="button" class="chip" data-extra="${esc(id)}">${esc(optLabel(id, ko))}</button>`).join("")}
      ${rest.length ? `<button type="button" class="chip chip-more" data-omore="1">${ko ? `더보기 +${rest.length}` : `More +${rest.length}`}</button>` : ""}</div>
      ${rest.length ? `<div class="chips ob-extras ob-extras-more" hidden>${rest.map(id => `<button type="button" class="chip" data-extra="${esc(id)}">${esc(optLabel(id, ko))}</button>`).join("")}</div>` : ""}`;
  }
  function orderBuilderHTML(meta, s, menu, ko) {
    if (!menu.length) return "";
    const has = (id) => !!optionPhrase(meta, s, id);
    const priceTxt = (d) => d.price ? (ko ? "1인 " : "") + meta.sym + shortNum(d.price[0], meta.cur) + (d.price[1] !== d.price[0] ? "–" + shortNum(d.price[1], meta.cur) : "") + (ko ? "" : " / person") : "";
    const kind0 = menu[0].kind || "food";
    const spices = spiceIds(meta, s, kind0);
    const isDrink = kind0 === "drink";
    return `<section class="ord-build" id="ordBuild">
      <div class="ob-head"><h3>${ko ? "주문 만들기" : "Build the order"}</h3><span>${ko ? "골라서 화면으로 보여주세요" : "Pick, then show"}</span></div>
      <p class="ob-lab">${ko ? "메뉴" : "Dish"}</p>
      <div class="ob-menu">${menu.map((d, i) => `<button type="button" class="ob-dish${i === 0 ? " on" : ""}" data-dish="${i}">
        <b>${esc(d.name)}</b><em>${esc(d.local)}</em>${priceTxt(d) ? `<i>${esc(priceTxt(d))}</i>` : ""}</button>`).join("")}</div>
      <div class="ob-two">
        <div>
          <p class="ob-lab">${esc(qtyHead(kind0, ko))}</p>
          <div class="chips ob-qty">${[1, 2, 3, 4].map(n => `<button type="button" class="chip${n === 1 ? " on" : ""}" data-qty="${n}">${n}${n === 4 ? "+" : ""}${ko ? qtyUnit(kind0, true) : ""}</button>`).join("")}</div>
        </div>
        ${spices.length ? `<div>
          <p class="ob-lab">${ko ? "맵기" : "Spice"}</p>
          <div class="chips ob-spice">
            ${spices.includes("mild") ? `<button type="button" class="chip" data-spice="mild">${ko ? "안 맵게" : "Mild"}</button>` : ""}
            <button type="button" class="chip on" data-spice="medium">${ko ? "보통" : "Regular"}</button>
            ${spices.includes("hot") ? `<button type="button" class="chip" data-spice="hot">${ko ? "맵게" : "Spicy"}</button>` : ""}
          </div>
        </div>` : ""}
      </div>
      <div id="obOpts">${optChipsHTML(meta, s, kind0, ko)}</div>
      <button type="button" class="btn-primary ob-go" id="ordGo">${ko ? "주문 쇼카드 보기" : "Show the order card"}</button>
    </section>`;
  }
  function bindOrderBuilder(meta, s, menu, pack) {
    const ob = $("#ordBuild");
    if (!ob) return;
    const st = { dish: 0, qty: 1, spice: "medium", extras: new Set() };
    const ko = state.lang === "ko";
    const kind = () => (menu[st.dish] || menu[0] || {}).kind || "food";
    const sync = () => {
      ob.querySelectorAll("[data-dish]").forEach(b => b.classList.toggle("on", +b.dataset.dish === st.dish));
      ob.querySelectorAll("[data-qty]").forEach(b => b.classList.toggle("on", +b.dataset.qty === st.qty));
      ob.querySelectorAll("[data-spice]").forEach(b => b.classList.toggle("on", b.dataset.spice === st.spice));
      ob.querySelectorAll("[data-extra]").forEach(b => b.classList.toggle("on", st.extras.has(b.dataset.extra)));
    };
    const bindOpts = () => {
      ob.querySelectorAll("[data-extra]").forEach(b => b.onclick = () => {
        const id = b.dataset.extra;
        if (st.extras.has(id)) st.extras.delete(id); else st.extras.add(id);
        sync();
      });
      ob.querySelectorAll("[data-omore]").forEach(b => b.onclick = () => {
        const more = ob.querySelector(".ob-extras-more");
        if (!more) return;
        more.hidden = false;
        b.hidden = true;
      });
    };
    // a drink after a rice dish swaps the whole option row: the kind travels
    // with the dish, not with the shop
    const paintOpts = () => {
      const box = $("#obOpts"); if (!box) return;
      const allowed = dishOptIds(meta, s, kind());
      for (const id of Array.from(st.extras)) if (!allowed.includes(id)) st.extras.delete(id);
      box.innerHTML = optChipsHTML(meta, s, kind(), ko);
      bindOpts(); sync();
    };
    ob.querySelectorAll("[data-dish]").forEach(b => b.onclick = () => { st.dish = +b.dataset.dish; st.spice = "medium"; paintOpts(); });
    ob.querySelectorAll("[data-qty]").forEach(b => b.onclick = () => { st.qty = +b.dataset.qty; sync(); });
    ob.querySelectorAll("[data-spice]").forEach(b => b.onclick = () => { st.spice = b.dataset.spice; sync(); });
    bindOpts();
    const go = $("#ordGo");
    if (go) go.onclick = () => openOrderCard(meta, s, menu, st, pack);
  }
  function openOrderCard(meta, s, menu, st, pack) {
    const ko = state.lang === "ko";
    const d = menu[st.dish] || menu[0];
    if (!d) return;
    const lang = orderLang(meta);
    const qtyFn = ORDER_QTY[lang] || ((dish, n) => `${n} × ${dish}`);
    const main = qtyFn(d.local, st.qty);
    const lines = [];
    const say = [], read = [];
    if (st.spice === "mild") { const p = optionPhrase(meta, s, "mild"); if (p) { lines.push(p); say.push(p[3] || (ko ? "안 맵게" : "mild")); read.push(p[2] || p[1] || ""); } }
    if (st.spice === "hot") { const p = optionPhrase(meta, s, "hot"); if (p) { lines.push(p); say.push(p[3] || (ko ? "맵게" : "spicy")); read.push(p[2] || p[1] || ""); } }
    const allowed = dishOptIds(meta, s, d.kind || "food");
    allowed.forEach(id => {
      if (!st.extras.has(id)) return;
      const p = optionPhrase(meta, s, id);
      if (!p) return;
      lines.push(p);
      say.push(optLabel(id, ko));
      read.push(p[2] || p[1] || "");
    });
    const koBits = [`${d.name} ${st.qty}${ko ? qtyUnit(d.kind, true) : ""}`].concat(say);
    const roms = [d.rom, ...lines.map(l => l[1])].filter(Boolean).join(" · ");
    let priceTxt = "";
    if (d.price) {
      const lo = d.price[0] * st.qty, hi = d.price[1] * st.qty;
      const one = `${meta.sym}${shortNum(d.price[0], meta.cur)}${d.price[1] !== d.price[0] ? "–" + shortNum(d.price[1], meta.cur) : ""}${ko ? " (1인)" : " per person"}`;
      const est = `${st.qty}${ko ? qtyUnit(d.kind, true) : ""} ${ko ? "약" : "≈"} ${meta.sym}${shortNum(lo, meta.cur)}${hi !== lo ? "–" + shortNum(hi, meta.cur) : ""}`;
      priceTxt = st.qty === 1 ? one : `${one} · ${est}`;
    }
    const readTxt = ko ? ((ORDER_QTY_KR[lang] || ((x, n) => `${x} ${n}인분`))((d.kr || d.ko || d.name || ""), st.qty) + (read.filter(Boolean).length ? " · " + read.filter(Boolean).join(" · ") : "")) : "";
    $("#showInner").innerHTML = `<div class="ord-card">
      <div class="ord-lang">${esc(L(meta.name))} · ${esc(ko ? "주문" : "Order")}</div>
      <div class="ord-main">${esc(main)}</div>
      ${lines.length ? `<div class="ord-lines">${lines.map(l => `<span>${esc(l[0])}</span>`).join("")}</div>` : ""}
      ${ko && readTxt ? `<div class="ord-read"><span>${esc("한국어 발음")}</span><b>${esc(readTxt)}</b></div>` : ""}
      ${roms ? `<div class="ord-rom">${esc(roms)}</div>` : ""}
      ${ko ? "" : `<div class="ord-ko">${esc(koBits.join(" · "))}</div>`}
      ${priceTxt ? `<div class="ord-price">${esc(priceTxt)}</div>` : ""}
      <div class="show-foot">${ko ? "이 화면을 그대로 보여주세요" : "Show this screen as it is"}</div>
    </div>`;
    $("#showCard").hidden = false;
    syncWakeBtn();
    document.body.classList.add("locked");
  }

  /* The three things a day plan needs before the price: how long it takes, whether
     it must be booked, and what to wear or pay. Only drawn where the data knows. */
  function spotMetaHTML(s, ko) {
    const m = s && s.meta;
    if (!m) return "";
    const chips = [];
    if (m.stay) {
      const mins = Number(m.stay) || 0;
      const txt = mins >= 120 ? (ko ? `약 ${Math.round(mins / 30) / 2}시간` : `~${Math.round(mins / 30) / 2} h`)
        : (ko ? `약 ${mins}분` : `~${mins} min`);
      chips.push(`<span class="sm-chip"><svg><use href="#i-clock"/></svg><b>${ko ? "체류" : "Stay"}</b>${esc(txt)}</span>`);
    }
    if (m.book === "required") chips.push(`<span class="sm-chip req"><svg><use href="#i-ticket"/></svg><b>${ko ? "예약" : "Booking"}</b>${ko ? "필수" : "required"}</span>`);
    else if (m.book === "advised") chips.push(`<span class="sm-chip"><svg><use href="#i-ticket"/></svg><b>${ko ? "예약" : "Booking"}</b>${ko ? "권장" : "advised"}</span>`);
    if (m.pay) chips.push(`<span class="sm-chip wide"><svg><use href="#i-wallet"/></svg>${esc(m.pay)}</span>`);
    if (m.dress) chips.push(`<span class="sm-chip wide dress"><svg><use href="#i-temple"/></svg>${esc(m.dress)}</span>`);
    if (!chips.length) return "";
    return `<div class="spot-meta3">${chips.join("")}</div>`;
  }
  function openSpotCard(meta, s, pack) {
    if (!s) return;
    const ko = state.lang === "ko";
    const k = SPOT_KIND[s.k] || SPOT_KIND.sight;
    const q = (s.n[1] || s.n[0]) + ", " + (meta.name[1] || meta.name[0]);
    const g = googleOf(s);
    const isFood = s.k === "food" || s.k === "night" && /먹|food|야시장|시장/i.test((s.n || []).join(" ") + (s.why || []).join(" "));
    const menu = isFood ? orderMenu(meta, s, pack) : [];
    const scoreLine = `<div class="spot-score${g ? "" : " plain"}">
      ${g ? `<b class="ss-star">★ ${g.rating.toFixed(1)}</b><span class="ss-n">${ko ? "구글 리뷰" : "Google reviews"} ${g.reviews != null ? new Intl.NumberFormat(ko ? "ko-KR" : "en-US").format(g.reviews) : ""}</span>` : `<span class="ss-n">${ko ? "구글 평점·리뷰로 확인" : "Check ratings on Google"}</span>`}
      <a class="ss-go" href="${esc(g && g.url ? g.url : gmapsUrl(q))}" target="_blank" rel="noopener noreferrer">Google<svg><use href="#i-chev"/></svg></a>
    </div>`;
    const detail = s.detail ? (s.detail[ko ? 0 : 1] || s.detail[0]) : "";
    const best = s.bk ? (s.bk[ko ? 0 : 1] || s.bk[0]) : "";
    const smeta = spotMetaHTML(s, ko);
    $("#sheetBody").innerHTML = `
      ${s.img ? `<figure class="spot-hero"><img src="${esc(s.img)}" alt="${esc(L(s.n))}" loading="lazy" decoding="async">${s.img_c ? `<figcaption>${spotCredit(s, ko)}</figcaption>` : ""}</figure>` : `<div class="spot-hero none" style="--c:${k[2]}"><svg><use href="#${k[3]}"/></svg><span>${esc(ko ? k[0] : k[1])}</span></div>`}
      <div class="sheet-head"><span class="sh-ico" style="--ac:${k[2]}"><svg><use href="#${k[3]}"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${esc(L(s.n))}</h2><p>${esc(L(meta.name))} · ${esc(ko ? k[0] : k[1])} · ${esc(spotPrice(s, meta, ko))}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      ${spotOrig(s) ? `<p class="spot-orig-line">${esc(spotOrig(s))}</p>` : ""}
      ${spotWhy(s) ? `<p class="spot-why">${esc(spotWhy(s))}</p>` : ""}
      ${detail ? `<div class="spot-detail"><h3>${ko ? "이곳은" : "About"}</h3><p>${esc(detail)}</p>${best ? `<p class="spot-best"><span class="sb-lab">${ko ? "가기 좋은 때" : "Best time"}</span> ${esc(best)}</p>` : ""}</div>` : (best ? `<p class="spot-best"><span class="sb-lab">${ko ? "가기 좋은 때" : "Best time"}</span> ${esc(best)}</p>` : "")}
      ${scoreLine}
      ${smeta}
      ${isFood ? orderBuilderHTML(meta, s, menu, ko) : ""}
      <p class="spot-note"><span class="sn-lab">${ko ? "팁" : "Tip"}</span> ${esc(ko ? s.note[0] : (s.note[1] || s.note[0]))}</p>
      <a class="big-action" href="${gmapsUrl(q)}" target="_blank" rel="noopener noreferrer">
        <span class="ba-ico"><svg><use href="#i-pin"/></svg></span><span><b>${ko ? "구글맵에서 열기" : "Open in Google Maps"}</b><em>${esc(s.n[1] || s.n[0])}</em></span><svg><use href="#i-chev"/></svg></a>
      <p class="cmp-note">${ko ? "핀 좌표는 장소 자체 기준입니다. 영업시간·휴무는 구글맵에서 확인하세요." : "The pin is the place itself; check hours and closures in Google Maps."}</p>`;
    openSheet();
    if (isFood) bindOrderBuilder(meta, s, menu, pack);
  }
  /* ---------- caution zones: the same row and sheet as a spot, in warning red ---------- */
  function zoneRow(z, ko) {
    const t = ZONE_TYPE[z.t] || ZONE_TYPE.scam;
    return `<button type="button" class="spot-row zone-row" data-zone="${esc(z.id)}">
      <span class="spot-ico zone-ico"><svg><use href="#i-alert"/></svg></span>
      <span class="spot-t"><b>${esc(L(z.n))}</b><em>${esc(ko ? t[0] : t[1])} · ${z.shape ? (ko ? "구역" : "area") : `${ko ? "반경 " : "~"}${z.r}m`}</em>
        <span class="spot-n">${esc(L(z.s))}</span></span>
      <svg class="spot-chev"><use href="#i-chev"/></svg>
    </button>`;
  }
  function openZoneCard(meta, z) {
    if (!z) return;
    const ko = state.lang === "ko";
    const t = ZONE_TYPE[z.t] || ZONE_TYPE.scam;
    const zc = z.shape ? shapeCenter(z.shape) : [z.lat, z.lng];
    const q = zc[0].toFixed(5) + "," + zc[1].toFixed(5);
    const sizeTxt = z.shape ? (ko ? "구역 경계" : "marked area") : (ko ? "반경 약" : "~") + z.r + "m";
    const how = (z.how && z.how[ko ? 0 : 1]) || (z.how && z.how[0]) || "";
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico zone-ico"><svg><use href="#i-alert"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${esc(L(z.n))}</h2><p>${esc(L(meta.name))} · ${esc(ko ? t[0] : t[1])} · ${esc(sizeTxt)}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div class="zone-warn"><span class="zw-t">${esc(ko ? "주의 구역" : "Caution zone")}</span><p>${esc(L(z.why))}</p></div>
      <div class="zone-how"><h3>${esc(ko ? "이렇게 하세요" : "What to do")}</h3><p>${esc(how)}</p></div>
      <a class="big-action" href="${gmapsUrl(q)}" target="_blank" rel="noopener noreferrer">
        <span class="ba-ico"><svg><use href="#i-pin"/></svg></span><span><b>${ko ? "구글맵에서 위치 보기" : "Open the area in Google Maps"}</b><em>${esc(sizeTxt)}</em></span><svg><use href="#i-chev"/></svg></a>
      <p class="cmp-note">${ko ? "여행자 신고와 현지 안내를 바탕으로 잡은 대략적인 범위입니다. 시간대·계절에 따라 다르고, 이 구역 밖에서도 같은 일이 생깁니다." : "An approximate area drawn from traveller reports and local advice. It shifts by hour and season, and the same things happen outside it."}</p>`;
    openSheet();
  }

  /* ---------- spots view ---------- */
  let spotCtx = null;
  // A place is a point, a street or a block. The data gives `path` (the road a
  // street runs along) or `polygon` (a real boundary) when it is known; anything
  // without one keeps its pin, so an older city file draws exactly as before.
  function toLatLngs(arr) {
    if (!Array.isArray(arr)) return null;
    const out = [];
    arr.forEach(p => {
      if (Array.isArray(p) && p.length >= 2 && isFinite(p[0]) && isFinite(p[1])) out.push([+p[0], +p[1]]);
      else if (p && isFinite(p.lat) && isFinite(p.lng)) out.push([+p.lat, +p.lng]);
    });
    return out.length >= 2 ? out : null;
  }
  function spotShape(o) {
    if (!o || typeof o !== "object") return null;
    if (Array.isArray(o.polygon)) { const ll = toLatLngs(o.polygon); if (ll && ll.length >= 3) return { type: "polygon", ll }; }
    if (Array.isArray(o.path)) { const ll = toLatLngs(o.path); if (ll && ll.length >= 2) return { type: "path", ll }; }
    return null;
  }
  const shapePointCount = (sh) => (sh ? sh.ll.length : 0);
  function shapeCenter(sh) {
    if (!sh) return null;
    const n = sh.ll.length;
    return [sh.ll.reduce((a, p) => a + p[0], 0) / n, sh.ll.reduce((a, p) => a + p[1], 0) / n];
  }
  const shapeColor = (k) => (SPOT_KIND[k] || SPOT_KIND.sight)[2];
  // One painter for a line or a block, so a district, a street and a caution zone
  // differ only in the style they hand it.
  function drawShape(shape, styleFn, group, onClick) {
    if (!shape) return [];
    const L2 = lf(), made = [];
    if (shape.type === "polygon") {
      const poly = L2.polygon(shape.ll, styleFn("poly")).addTo(group);
      if (onClick) { poly.on("click", (e) => { L2.DomEvent.stopPropagation(e); onClick(); }); poly.getElement && poly.getElement(); }
      made.push(poly);
    } else {
      const casing = L2.polyline(shape.ll, styleFn("casing")).addTo(group);
      const line = L2.polyline(shape.ll, styleFn("line")).addTo(group);
      if (onClick) {
        casing.on("click", (e) => { L2.DomEvent.stopPropagation(e); onClick(); });
        line.on("click", (e) => { L2.DomEvent.stopPropagation(e); onClick(); });
      }
      made.push(casing, line);
    }
    made.forEach(l => { const el = l.getElement && l.getElement(); if (el) el.classList.add("geo-layer"); });
    return made;
  }
  /* ---------- my hotel pin: a straight-line base for the spots map ----------
     v12.0: pick a district or landmark, fine-tune by tapping the map, and the
     page answers "what is near me" with distances — never a route or a live
     travel time. Stored per city on this device only. */
  let hotelCtx = null;
  const HOTEL_PREFS = "hotel_pins";
  function hotelPins() { const p = S.prefs()[HOTEL_PREFS]; return (p && typeof p === "object") ? p : {}; }
  function hotelPin(slug) { const p = hotelPins()[slug]; return (p && isFinite(p.lat) && isFinite(p.lng)) ? p : null; }
  function setHotelPin(slug, pin) {
    const all = Object.assign({}, hotelPins());
    all[slug] = Object.assign({ updated: Date.now() }, pin);
    S.setPref(HOTEL_PREFS, all);
  }
  function delHotelPin(slug) {
    const all = Object.assign({}, hotelPins());
    delete all[slug];
    S.setPref(HOTEL_PREFS, all);
  }
  function kmBetween(a, b) {
    const R = 6371, rad = (d) => d * Math.PI / 180;
    const dLat = rad(b[0] - a[0]), dLng = rad(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function distTxt(km) { return km < 0.95 ? `${Math.max(10, Math.round(km * 100) * 10)}m` : `${km.toFixed(1)}km`; }
  function walkTxt(km, ko) {
    if (!(km > 0) || km > 1.2) return "";
    const lo = Math.max(2, Math.round(km / 4.8 * 60 * 0.9));
    const hi = Math.max(lo + 1, Math.round(km / 4.2 * 60 * 1.1));
    return ko ? `걸어서 약 ${lo}~${hi}분 (도보권, 직선거리 기준)` : `about ${lo}–${hi} min on foot (straight line)`;
  }
  function taxiRound(v, cur) {
    if (cur === "VND" || cur === "IDR") return Math.round(v / 1000) * 1000;
    if (cur === "JPY" || cur === "KRW" || cur === "HUF") return Math.round(v / 10) * 10;
    if (cur === "THB" || cur === "TWD" || cur === "PHP") return Math.round(v / 5) * 5;
    return Math.max(1, Math.round(v * 2) / 2);
  }
  function taxiEstimate(pack, km) {
    if (!pack || !(km > 0)) return null;
    const items = pack.items || [];
    const hit = items.map(i => ({ i, m: `${i.n[0]} ${i.n[1] || ""}`.match(/(?:미터 택시|택시)\s*(\d+(?:\.\d+)?)\s*km/i) }))
      .find(x => x.m && x.i.f && Number(x.i.f[0]) > 0 && /미터|meter/i.test(x.i.n[0] + x.i.n[1]))
      || items.map(i => ({ i, m: `${i.n[0]} ${i.n[1] || ""}`.match(/(\d+(?:\.\d+)?)\s*km/i) }))
        .find(x => x.m && x.i.f && Number(x.i.f[0]) > 0 && /택시|taxi/i.test(x.i.n[0] + x.i.n[1]));
    if (!hit) return null;
    const baseKm = Number(hit.m[1]) || 5;
    const f0 = Number(hit.i.f[0]), f1 = Number(hit.i.f[1]);
    const k = Math.max(km, 1) / baseKm * 1.3;
    return { lo: taxiRound(Math.max(f0 * 0.6, f0 * k), pack.cur), hi: taxiRound(Math.max(f1 * 0.6, f1 * k), pack.cur), km: baseKm };
  }
  function hotelNearSpots(city, pin, n) {
    return (city.spots || []).filter(s => s && isFinite(s.lat) && isFinite(s.lng))
      .map(s => ({ s, km: kmBetween([pin.lat, pin.lng], [s.lat, s.lng]) }))
      .sort((a, b) => a.km - b.km).slice(0, n);
  }
  function hotelBarPaint() {
    const bar = $("#hotelBar"); if (!bar || !hotelCtx) return;
    const { meta, city, pack } = hotelCtx;
    const ko = state.lang === "ko";
    const pin = hotelPin(meta.slug);
    if (!pin) {
      bar.innerHTML = `<button type="button" class="hotel-add" id="hotelAdd"><span class="ha-ico">🏠</span><span class="ha-t"><b>${ko ? "내 숙소 핀 꽂기" : "Pin your hotel"}</b><em>${ko ? "동네·랜드마크로 고르고 지도에서 미세조정" : "Pick an area, fine-tune on the map"}</em></span><svg class="ha-chev"><use href="#i-chev"/></svg></button>`;
      const add = $("#hotelAdd"); if (add) add.onclick = openHotelSheet;
      return;
    }
    const near = hotelNearSpots(city, pin, 4);
    // A city-level reference, not "to the closest pin": 3 km is the short ride a
    // traveller actually takes, and the city's own meter row scales it.
    const taxiKm = Math.max(3, near[0] ? near[0].km : 0);
    const taxi = taxiEstimate(pack, taxiKm);
    const taxiTxt = taxi ? `${money(taxi.lo, meta.sym, meta.cur)}–${money(taxi.hi, meta.sym, meta.cur)}${homeAmtRange(taxi.lo, taxi.hi, pack.cur) ? ` (${homeAmtRange(taxi.lo, taxi.hi, pack.cur)})` : ""}` : "";
    bar.innerHTML = `<div class="hb-card">
      <div class="hb-h"><span class="hb-ico">🏠</span><span class="hb-t"><b>${ko ? "내 숙소" : "My hotel"}</b><em>${esc(pin.label || (ko ? "지도에서 고른 위치" : "Pinned spot"))}${pin.area && pin.area !== pin.label ? ` · ${esc(pin.area)}` : ""}</em></span>
        <button type="button" class="hb-mini" id="hbEdit">${ko ? "수정" : "Edit"}</button>
        <button type="button" class="hb-mini danger" id="hbDel">${ko ? "삭제" : "Delete"}</button></div>
      <p class="hb-note">${ko ? "점선 원은 직선 1.2km · 실제 길과 이동 시간은 다릅니다" : "Dotted ring is a 1.2 km straight line"}</p>
      ${near.length ? `<p class="hb-lab">${ko ? "숙소에서 가까운 스팟 (직선거리)" : "Nearest spots (straight line)"}</p>
        <div class="hb-near">${near.map(x => `<button type="button" class="hb-row" data-hb-spot="${esc(x.s.id)}">
          <span class="hb-n"><b>${esc(L(x.s.n))}</b><em>${esc((SPOT_KIND[x.s.k] || SPOT_KIND.sight)[ko ? 0 : 1])} · ${ko ? "직선" : "→"} ${esc(distTxt(x.km))}</em>${walkTxt(x.km, ko) ? `<span class="hb-walk">${esc(walkTxt(x.km, ko))}</span>` : ""}</span>
          <svg class="hb-chev"><use href="#i-chev"/></svg></button>`).join("")}</div>` : ""}
      ${taxiTxt ? `<p class="hb-taxi">🚕 ${ko ? `택시 참고 · 시내 약 ${taxiKm.toFixed(0)}km ${esc(taxiTxt)}` : `Taxi reference · ${esc(taxiTxt)}`}<em>${ko ? `미터기 ${taxi.km}km 기준 추정 · 교통 실황 미반영 · 호객 흥정가 주의` : `estimated from the ${taxi.km} km meter row`}</em></p>` : ""}
      <div class="hb-acts"><button type="button" class="btn-ghost" id="hbFit">${ko ? "지도에서 보기" : "Show on map"}</button><button type="button" class="btn-ghost" id="hbPlace">${ko ? "지도에서 미세조정" : "Fine-tune"}</button></div>
    </div>`;
    bar.querySelectorAll("[data-hb-spot]").forEach(b => b.onclick = () => {
      const s = (city.spots || []).find(x => x.id === b.dataset.hbSpot);
      if (s) openSpotCard(meta, s, pack);
    });
    const e = $("#hbEdit"); if (e) e.onclick = openHotelSheet;
    const d = $("#hbDel"); if (d) d.onclick = () => { delHotelPin(meta.slug); hotelBarPaint(); hotelMarkerDraw(); toast(ko ? "숙소 핀을 지웠어요" : "Hotel pin removed"); };
    const f = $("#hbFit"); if (f) f.onclick = () => {
      if (!hotelCtx || !hotelCtx.map) return;
      hotelCtx.map.setView([pin.lat, pin.lng], 15, { animate: true });
    };
    const pl = $("#hbPlace"); if (pl) pl.onclick = hotelPlaceMode;
  }
  async function openHotelSheet() {
    if (!hotelCtx) return;
    const { meta, city } = hotelCtx;
    const ko = state.lang === "ko";
    const body = $("#sheetBody");
    const pin = hotelPin(meta.slug);
    const st = { q: "" };
    const areaName = (id) => { const a = (city.areas || []).find(x => x.id === id); return a ? L(a.n) : ""; };
    const bindRows = (spots) => {
      body.querySelectorAll("[data-hs-spot]").forEach(b => b.onclick = () => {
        const s = (city.spots || []).find(x => x.id === b.dataset.hsSpot);
        if (!s) return;
        setHotelPin(meta.slug, { lat: s.lat, lng: s.lng, label: L(s.n), area: areaName(s.a) });
        closeSheet(); hotelBarPaint(); hotelMarkerDraw();
        toast(ko ? "숙소 핀을 꽂았어요 · 지도에서 미세조정하세요" : "Pinned — fine-tune on the map");
      });
    };
    const paintList = () => {
      const q = st.q.trim().toLowerCase();
      const spots = (city.spots || []).filter(s => s && s.n && (!q || `${s.n[0]} ${s.n[1] || ""}`.toLowerCase().includes(q)))
        .sort((a, b) => ((b.rating || 0) - (a.rating || 0)) || ((b.img ? 1 : 0) - (a.img ? 1 : 0))).slice(0, q ? 20 : 12);
      const list = $("#hsList"); if (!list) return;
      list.innerHTML = spots.map(s => `<button type="button" class="hs-row" data-hs-spot="${esc(s.id)}"><span><b>${esc(L(s.n))}</b><em>${esc((SPOT_KIND[s.k] || SPOT_KIND.sight)[ko ? 0 : 1])}${s.a ? ` · ${esc(areaName(s.a))}` : ""}</em></span><svg><use href="#i-chev"/></svg></button>`).join("")
        || `<p class="cmp-note">${ko ? "이 이름의 스팟이 없어요. 다른 지명으로 찾아보세요." : "No spot by that name."}</p>`;
      bindRows(spots);
    };
    body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:var(--brand)">🏠</span>
      <div class="sh-txt"><h2 id="sheetTitle">${ko ? "내 숙소 핀" : "My hotel pin"}</h2><p>${esc(L(meta.name))} · ${ko ? "어느 동네·랜드마크 근처인가요?" : "Which area or landmark?"}</p></div>
      <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <p class="hb-sheet-lab">${ko ? "동네로 고르기" : "By district"}</p>
      <div class="finger-chips hs-areas">${(city.areas || []).map(a => `<button type="button" class="chip" data-hs-area="${esc(a.id)}">${esc(L(a.n))}</button>`).join("")}</div>
      <p class="hb-sheet-lab">${ko ? "랜드마크·스팟으로 고르기" : "By landmark"}</p>
      <div class="qj-search"><svg class="qj-s-ico"><use href="#i-search"/></svg><input id="hsQ" type="search" autocomplete="off" placeholder="${ko ? "호텔 근처 지명 검색" : "Search a landmark"}" value="${esc(st.q)}" aria-label="${ko ? "지명 검색" : "Search"}"></div>
      <div class="hs-list" id="hsList"></div>
      <button type="button" class="btn-ghost" id="hsPlace">${ko ? "지도에서 직접 찍기" : "Pick on the map"}</button>
      ${pin ? `<p class="cmp-note">${ko ? "지금 핀: " : "Current: "}${esc(pin.label || "")} · ${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}</p>` : `<p class="cmp-note">${ko ? "핀은 이 기기에만 저장되고, 브라우저 데이터를 지우면 사라집니다." : "Saved on this device only."}</p>`}`;
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    body.querySelectorAll("[data-hs-area]").forEach(b => b.onclick = () => {
      const a = (city.areas || []).find(x => x.id === b.dataset.hsArea);
      if (!a) return;
      const ss = (city.spots || []).filter(s => s.a === a.id && isFinite(s.lat));
      let lat, lng;
      if (ss.length) { lat = ss.reduce((t, s) => t + s.lat, 0) / ss.length; lng = ss.reduce((t, s) => t + s.lng, 0) / ss.length; }
      else { lat = city.center[0]; lng = city.center[1]; }
      setHotelPin(meta.slug, { lat, lng, label: L(a.n), area: L(a.n) });
      closeSheet(); hotelBarPaint(); hotelMarkerDraw();
      toast(ko ? "숙소 핀을 꽂았어요 · 지도에서 미세조정하세요" : "Pinned — fine-tune on the map");
    });
    const inp = $("#hsQ");
    if (inp) inp.oninput = () => { st.q = inp.value; paintList(); };
    const pl = $("#hsPlace"); if (pl) pl.onclick = () => { closeSheet(); hotelPlaceMode(); };
    paintList();
    openSheet();
  }
  function hotelPlaceMode() {
    if (!hotelCtx || !hotelCtx.map) return;
    const { meta, map } = hotelCtx;
    const ko = state.lang === "ko";
    const icon = () => lf().divIcon({ className: "hotel-pin temp", html: "<span>🏠</span>", iconSize: [34, 34], iconAnchor: [17, 30] });
    const tmp = lf().marker(map.getCenter(), { icon: icon(), zIndexOffset: 1200, keyboard: false }).addTo(map);
    const bar = $("#hotelBar");
    const paintBar = () => {
      if (!bar) return;
      bar.innerHTML = `<div class="hb-place"><b>${ko ? "지도를 눌러 숙소 위치를 옮기세요" : "Tap the map to place the pin"}</b>
        <div class="hb-place-acts"><button type="button" class="btn-primary" id="hpSave">${ko ? "여기에 숙소 핀" : "Pin here"}</button><button type="button" class="btn-ghost" id="hpCancel">${ko ? "취소" : "Cancel"}</button></div></div>`;
      const sv = $("#hpSave");
      if (sv) sv.onclick = () => {
        const ll = tmp.getLatLng();
        map.off("click", onClick);
        tmp.remove();
        setHotelPin(meta.slug, { lat: ll.lat, lng: ll.lng, label: ko ? "지도에서 고른 위치" : "Picked on the map", area: "" });
        hotelBarPaint(); hotelMarkerDraw();
        toast(ko ? "숙소 핀을 저장했어요" : "Hotel pin saved");
      };
      const cc = $("#hpCancel");
      if (cc) cc.onclick = () => { map.off("click", onClick); tmp.remove(); hotelBarPaint(); };
    };
    const onClick = (e) => {
      const t = e.originalEvent && e.originalEvent.target;
      if (t && t.closest && t.closest(".leaflet-marker-icon")) return;
      tmp.setLatLng(e.latlng); paintBar();
    };
    map.on("click", onClick);
    paintBar();
    bar.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" });
  }
  function hotelMarkerDraw() {
    if (!hotelCtx || !hotelCtx.map) return;
    const { meta, map } = hotelCtx;
    if (hotelCtx.marker) { hotelCtx.marker.remove(); hotelCtx.marker = null; }
    if (hotelCtx.ring) { hotelCtx.ring.remove(); hotelCtx.ring = null; }
    const pin = hotelPin(meta.slug);
    if (!pin) return;
    const icon = lf().divIcon({ className: "hotel-pin", html: `<span>🏠</span><em>${esc(pin.label || "")}</em>`, iconSize: [34, 34], iconAnchor: [17, 30] });
    hotelCtx.marker = lf().marker([pin.lat, pin.lng], { icon, zIndexOffset: 1200, keyboard: false, title: pin.label || "Hotel" }).addTo(map);
    hotelCtx.ring = lf().circle([pin.lat, pin.lng], { radius: 1200, className: "hotel-ring", color: "#C2413B", weight: 2, dashArray: "5 7", fill: true, fillColor: "#C2413B", fillOpacity: 0.05, interactive: false }).addTo(map);
  }
  async function renderSpots(meta, pack) {
    const ko = state.lang === "ko";
    const box = $("#spotsBody");
    const city = SPOTS.data && SPOTS.data.cities ? SPOTS.data.cities[meta.slug] : null;
    if (spotCtx && spotCtx.map) { spotCtx.map.remove(); spotCtx.map = null; }
    hotelCtx = null;
    if (!city || !city.spots || !city.spots.length) return renderSpotsZones(meta, pack, ko);
    // opening the map is the one moment "전체" is the honest state — unless a
    // neighbourhood card sent us here, in which case that district stays on
    state.spotAreas = pendingSpotArea ? [pendingSpotArea] : [];
    pendingSpotArea = null;
    state.spotKinds = [];
    state.spotZones = false;
    state.spotZone = null;
    await loadSafetyZones();
    const zones = (((SAFETY.data && SAFETY.data.cities) || {})[meta.slug] || []).map(z => Object.assign({}, z, { shape: spotShape(z) }));
    const areas = city.areas || [];
    const kinds = ["food", "market", "shop", "sight", "night", "area"].filter(k => city.spots.some(s => s.k === k));
    const kindN = {};
    kinds.forEach(k => { kindN[k] = city.spots.filter(s => s.k === k).length; });
    const areaSel = () => state.spotAreas || [];
    const kindSel = () => state.spotKinds || [];
    const zonesOn = () => !!state.spotZones;
    const filtering = () => areaSel().length > 0 || kindSel().length > 0 || zonesOn();
    const visible = () => city.spots.filter(s =>
      (!areaSel().length || areaSel().includes(s.a)) &&
      (!kindSel().length || kindSel().includes(s.k)));
    const chip = (attr, id, label, dot, extra) => `<button type="button" class="chip${extra && extra.on ? " on" : ""}${extra && extra.cls ? " " + extra.cls : ""}" ${attr}="${esc(id)}">${dot ? `<i class="chip-dot" style="--c:${dot[0]};--cd:${dot[1]}"></i>` : ""}${label}</button>`;
    const kindChip = (k) => {
      const m = SPOT_KIND[k] || SPOT_KIND.sight;
      return `<button type="button" class="chip chip-kind" data-kind="${esc(k)}"><i class="kd" style="--c:${m[2]}"></i>${esc(ko ? m[0] : m[1])}<b class="chip-n">${kindN[k]}</b></button>`;
    };
    box.innerHTML = `
      <div class="hotel-bar" id="hotelBar"></div>
      <div class="spots-split">
        <div class="spots-canvas">
          <div class="spotmap-card"><div id="spotMap" class="spotmap" role="application" aria-label="${esc(L(meta.name))} ${ko ? "스팟 지도" : "spots map"}"></div><button type="button" class="spot-preview" id="spotPreview" hidden></button></div>
        </div>
        <div class="spots-side">
          <div class="spot-filter-row">
            <button type="button" class="chip spot-all on" id="spotAll">${ko ? "전체" : "All"}</button>
            <div class="chips scroll-lg spot-chips" id="spotChips">
              ${zones.length ? `<button type="button" class="chip chip-danger" data-zones="1">${ko ? "⚠️ 주의 구역" : "⚠️ Caution"}<b class="chip-n">${zones.length}</b></button>` : ""}
              ${areas.map((a, ai) => chip("data-area", a.id, esc(L(a.n)), hoodColor(ai))).join("")}
            </div>
          </div>
          <div class="chips scroll-lg spot-chips spot-kind-chips" id="spotKindChips">${kinds.map(kindChip).join("")}</div>
          <div class="spot-meta"><span class="spot-count" id="spotCount"></span><span class="spot-sel" id="spotSel"></span></div>
          <div class="spot-list" id="spotList"></div>
        </div>
      </div>
      <p class="cmp-note">${ko ? "동네·카테고리·주의 구역을 여러 개 켜 두면 지도에 겹쳐 보여줍니다. 실선은 여행자 거리, 반투명 면은 동네·블록, 빨간 점선은 주의 구역입니다." : "Turn on several districts, categories or caution zones and they stack on the map — solid lines for streets, shaded areas for blocks, red dashes for caution."}</p>`;
    // ---- list ----
    const bindRows = () => {
      $$("#spotList [data-spot]").forEach(b => {
        b.onclick = () => openSpotCard(meta, city.spots.find(x => x.id === b.dataset.spot), pack);
      });
      $$("#spotList [data-zone]").forEach(b => {
        b.onclick = () => openZoneCard(meta, zones.find(x => x.id === b.dataset.zone));
      });
      const reset = $("#spotReset");
      if (reset) reset.onclick = () => { resetFilters(); };
    };
    const paintList = () => {
      const lst = $("#spotList"); if (!lst) return;
      const rows = visible();
      const showZones = zonesOn() && zones.length > 0;
      let html = "";
      if (showZones) {
        html += `<p class="spot-sec zone-sec"><svg><use href="#i-alert"/></svg>${ko ? "주의 구역" : "Caution zones"}</p>` + zones.map(z => zoneRow(z, ko)).join("");
      }
      if (rows.length) {
        if (showZones) html += `<p class="spot-sec">${ko ? "스팟" : "Places"}</p>`;
        html += rows.map(s => spotRow(s, meta, ko)).join("");
      }
      if (!html) {
        html = `<div class="spot-empty"><b>${ko ? "켜 둔 조건에 맞는 곳이 없어요" : "Nothing under these filters"}</b><p>${ko ? "동네나 카테고리를 하나 풀어 보세요." : "Turn one filter off."}</p><button type="button" class="btn-ghost" id="spotReset">${ko ? "전체로 보기" : "Show all"}</button></div>`;
      }
      lst.innerHTML = html;
      bindRows();
      const cnt = $("#spotCount");
      if (cnt) cnt.textContent = ko
        ? `${rows.length}곳${showZones ? ` + 주의 구역 ${zones.length}` : ""}`
        : `${rows.length} places${showZones ? ` + ${zones.length} zones` : ""}`;
      const sel = $("#spotSel");
      if (sel) {
        const names = areaSel().map(id => { const a = areas.find(x => x.id === id); return a ? L(a.n) : id; });
        const kn = kindSel().map(k => (SPOT_KIND[k] || SPOT_KIND.sight)[ko ? 0 : 1]);
        const bits = [];
        if (names.length) bits.push(names.join(" · "));
        if (kn.length) bits.push(kn.join(" + "));
        if (showZones) bits.push(ko ? "주의 구역" : "caution");
        sel.textContent = bits.length ? bits.join(" / ") : "";
      }
    };
    const syncChips = () => {
      const all = $("#spotAll");
      if (all) all.classList.toggle("on", !filtering());
      $$("#spotChips [data-area]").forEach(b => b.classList.toggle("on", areaSel().includes(b.dataset.area)));
      const zc = $("#spotChips [data-zones]");
      if (zc) zc.classList.toggle("on", zonesOn());
      $$("#spotKindChips [data-kind]").forEach(b => b.classList.toggle("on", kindSel().includes(b.dataset.kind)));
    };
    const refresh = () => {
      syncChips();
      paintList();
      hidePreview();
      if (spotCtx && spotCtx.map) {
        paintLayers();
        if (spotCtx.draw) spotCtx.draw(visible());
      }
    };
    const resetFilters = () => {
      state.spotAreas = []; state.spotKinds = []; state.spotZones = false; state.spotZone = null;
      refresh();
    };
    const toggleArea = (id) => {
      const cur = areaSel().slice();
      const i = cur.indexOf(id);
      if (i >= 0) cur.splice(i, 1); else cur.push(id);
      state.spotAreas = cur;
      if (cur.length) state.spotZone = null;
      refresh();
    };
    const toggleKind = (k) => {
      const cur = kindSel().slice();
      const i = cur.indexOf(k);
      if (i >= 0) cur.splice(i, 1); else cur.push(k);
      state.spotKinds = cur;
      refresh();
    };
    const toggleZones = () => {
      state.spotZones = !state.spotZones;
      if (!state.spotZones) state.spotZone = null;
      refresh();
    };
    const allBtn = $("#spotAll"); if (allBtn) allBtn.onclick = resetFilters;
    const zBtn = box.querySelector("[data-zones]"); if (zBtn) zBtn.onclick = toggleZones;
    box.querySelectorAll("[data-area]").forEach(b => b.onclick = () => toggleArea(b.dataset.area));
    box.querySelectorAll("[data-kind]").forEach(b => b.onclick = () => toggleKind(b.dataset.kind));
    paintList();
    // A pin and its card are one thing: tapping the pin brings the card into view.
    const focusRow = (attr, id) => {
      const row = $('.spot-row[' + attr + '="' + id + '"]');
      if (!row) return;
      $$(".spot-row.on").forEach(x => x.classList.remove("on"));
      row.classList.add("on");
      try { row.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) { }
    };
    const focusSpotRow = (id) => focusRow("data-spot", id);
    // The floating preview card: name, kind, price, then tap for the full sheet.
    const showPreview = (s) => {
      const el = $("#spotPreview"); if (!el) return;
      const k = SPOT_KIND[s.k] || SPOT_KIND.sight;
      el.innerHTML = `<span class="sp-ico" style="--c:${k[2]}"><svg><use href="#${k[3]}"/></svg></span>
        <span class="sp-t"><span class="sp-k">${esc(ko ? k[0] : k[1])}</span><span class="sp-n">${esc(L(s.n))}</span>${spotOrig(s) ? `<span class="sp-o">${esc(spotOrig(s))}</span>` : ""}<span class="sp-p">${esc(spotPrice(s, meta, ko))}</span></span>
        <span class="sp-go"><svg><use href="#i-chev"/></svg></span>`;
      el.hidden = false;
      el.onclick = () => openSpotCard(meta, s, pack);
    };
    // A caution zone previews the same way, in the colour that only warnings use.
    const showZonePreview = (z) => {
      const el = $("#spotPreview"); if (!el) return;
      const t = ZONE_TYPE[z.t] || ZONE_TYPE.scam;
      el.innerHTML = `<span class="sp-ico zone-ico"><svg><use href="#i-alert"/></svg></span>
        <span class="sp-t"><span class="sp-k">${esc(ko ? "주의 구역" : "Caution zone")} · ${esc(ko ? t[0] : t[1])}</span><span class="sp-n">${esc(L(z.n))}</span><span class="sp-p zone-p">${esc(L(z.s))}</span></span>
        <span class="sp-go"><svg><use href="#i-chev"/></svg></span>`;
      el.hidden = false;
      el.onclick = () => openZoneCard(meta, z);
    };
    const hidePreview = () => { const el = $("#spotPreview"); if (el) { el.hidden = true; el.innerHTML = ""; } };
    spotCtx = { meta, city, map: null, draw: null };
    // The distance card does not need the tile layer: render it before Leaflet so a
    // blocked CDN still leaves the "what is near my hotel" answer on screen.
    hotelCtx = { meta, city, pack, map: null };
    hotelBarPaint();
    const ok = await ensureLeaflet();
    const el = $("#spotMap");
    if (!el) return;
    if (!ok) {
      el.classList.add("spotmap-dead");
      el.innerHTML = `<div class="spotmap-fallback">${ko ? "지도를 불러오지 못했습니다. 아래 목록에서 장소를 고르세요." : "Map could not load — pick a place from the list below."}</div>`;
      return;
    }
    const map = newMap(el, city.center, city.zoom);
    const layer = lf().layerGroup().addTo(map);
    spotCtx.map = map;
    hotelCtx.map = map;
    hotelMarkerDraw();
    /* Layer order, not more decoration. The pin layer is always on; a district
       field opens when its chip is on or when you zoom into it; the caution
       layer opens on the ⚠️ chip or at deep zoom. Names live in panes under the
       markers (580/585 vs 600), so a pin can never be hidden by a label. */
    map.createPane("lbHoodLabel").style.zIndex = 580;
    map.createPane("lbZoneLabel").style.zIndex = 585;
    const RING_Z = 13.4, ZONE_Z = 13.5, ZONE_NAME_Z = 14.4;
    const zoneMode = () => zonesOn();
    const ringsOn = () => areaSel().length > 0 || (!zoneMode() && map.getZoom() >= RING_Z);
    const zonesVisible = () => zoneMode() || map.getZoom() >= ZONE_Z;
    const zoneNamesOn = () => zoneMode() || map.getZoom() >= ZONE_NAME_Z;
    const hoods = areas.map((a, ai) => {
      const pts = city.spots.filter(s => s.a === a.id);
      const shape = spotShape(a);
      const z = pts.length ? hoodArea(pts) : null;
      const center = shape ? shapeCenter(shape) : (z ? z.center : null);
      if (!center) return null;
      return Object.assign({ id: a.id, name: L(a.n), n: pts.length, pts, shape, center, reach: z ? z.reach : 0, col: hoodColor(ai) }, {});
    }).filter(Boolean);
    const zonePaths = {}, labelMks = {};
    hoods.forEach(h => {
      const ent = {};
      if (h.shape) {
        const style = (part) => hoodShapeStyle(h, part, "off");
        const made = drawShape(h.shape, style, map, () => toggleArea(h.id));
        ent.made = made; ent.shape = h.shape;
      } else {
        const wash = lf().circleMarker(h.center, Object.assign({ radius: hoodRadiusPx(h, map.getZoom()), className: "hood-wash off", interactive: true }, hoodStyle(h, "wash", "off")))
          .addTo(map)
          .on("click", () => toggleArea(h.id));
        if (wash.getElement()) wash.getElement().setAttribute("aria-label", h.name);
        const edge = lf().circleMarker(h.center, Object.assign({ radius: hoodRadiusPx(h, map.getZoom()), className: "hood-edge off", interactive: false }, hoodStyle(h, "edge", "off"))).addTo(map);
        ent.wash = wash; ent.edge = edge;
      }
      zonePaths[h.id] = ent;
      const mk = lf().marker(h.center, {
        pane: "lbHoodLabel",
        keyboard: false,
        title: h.name,
        icon: lf().divIcon({ className: "hood-tag", html: `<span style="--hc:${h.col[0]};--hd:${h.col[1]}"><i></i>${esc(h.name)}</span>` }),
      }).addTo(map).on("click", () => toggleArea(h.id));
      labelMks[h.id] = mk;
    });
    /* Caution zones: the same red fields, on their own layer. */
    const zoneLabelMks = {};
    const pickZone = (z) => {
      state.spotZone = z.id;
      const wasOff = !zonesOn();
      state.spotZones = true;
      if (wasOff) { syncChips(); paintList(); }
      paintLayers();
      if (z.shape) map.fitBounds(lf().latLngBounds(z.shape.ll).pad(0.25), { maxZoom: 16 }); else map.setView([z.lat, z.lng], 15, { animate: true });
      showZonePreview(z);
      focusRow("data-zone", z.id);
    };
    zones.forEach(z => {
      const ent = {};
      if (z.shape) {
        const made = drawShape(z.shape, (part) => zoneShapeStyle(part, "off"), map, () => pickZone(z));
        ent.made = made; ent.shape = z.shape;
        const c = shapeCenter(z.shape);
        const mk = lf().marker(c, {
          pane: "lbZoneLabel", keyboard: false, title: L(z.n),
          icon: lf().divIcon({ className: "zone-tag", html: `<span><svg><use href="#i-alert"/></svg>${esc(L(z.tag))}</span>` }),
        }).addTo(map).on("click", () => pickZone(z));
        zoneLabelMks[z.id] = mk;
      } else {
        const wash = lf().circleMarker([z.lat, z.lng], Object.assign({ radius: zoneRadiusPx(z, map.getZoom()), className: "zone-wash off", interactive: true, bubblingMouseEvents: false }, zoneStyle("off")))
          .addTo(map)
          .on("click", () => pickZone(z));
        if (wash.getElement()) wash.getElement().setAttribute("aria-label", `⚠️ ${L(z.n)}`);
        ent.wash = wash;
        const mk = lf().marker([z.lat, z.lng], {
          pane: "lbZoneLabel",
          keyboard: false,
          title: L(z.n),
          icon: lf().divIcon({ className: "zone-tag", html: `<span><svg><use href="#i-alert"/></svg>${esc(L(z.tag))}</span>` }),
        }).addTo(map).on("click", () => pickZone(z));
        zoneLabelMks[z.id] = mk;
      }
      zonePaths["z:" + z.id] = ent;
    });
    // Names never sit on each other or under a pin; a chosen field always shows.
    // Zone names come first: a warning name matters more than a district name.
    const layoutLabels = () => {
      if (!spotCtx || spotCtx.map !== map) return;
      const size = map.getSize();
      const forcedHoods = areaSel().slice();
      const forcedZone = state.spotZone || null;
      const pins = [];
      pinGeo.forEach(g => {
        const p = map.latLngToContainerPoint([g.lat, g.lng]);
        pins.push({ x: p.x - g.s / 2 - 1, y: p.y - g.s / 2 - 1, w: g.s + 2, h: g.s + 2 });
      });
      const labels = [];
      const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
      Object.values(labelMks).forEach(mk => { const n = mk.getElement(); if (n) n.style.visibility = "hidden"; });
      Object.values(zoneLabelMks).forEach(mk => { const n = mk.getElement(); if (n) n.style.visibility = "hidden"; });
      const items = [];
      if (!zoneMode() || areaSel().length) hoods.forEach(h => {
        if (forcedHoods.length && !forcedHoods.includes(h.id)) return;
        items.push({ mk: labelMks[h.id], center: h.center, zone: false, force: forcedHoods.includes(h.id), up: ringsOn() ? -Math.round((h.shape ? 34 : hoodRadiusPx(h, map.getZoom())) * .55) : -9, n: h.n });
      });
      if (zoneNamesOn()) zones.forEach(z => items.push({ mk: zoneLabelMks[z.id], center: z.shape ? shapeCenter(z.shape) : [z.lat, z.lng], zone: true, force: forcedZone === z.id, up: -Math.max(17, Math.round((z.shape ? 34 : zoneRadiusPx(z, map.getZoom())) * .58)) }));
      items.sort((a, b) => (b.force ? 1 : 0) - (a.force ? 1 : 0) || (b.zone ? 1 : 0) - (a.zone ? 1 : 0) || (b.n || 0) - (a.n || 0));
      items.forEach(it => {
        const mk = it.mk; if (!mk) return;
        const node = mk.getElement(); if (!node) return;
        const sp = node.firstElementChild;
        const rect = sp ? sp.getBoundingClientRect() : node.getBoundingClientRect();
        const w = rect.width || 56;
        const hgt = rect.height || 14;
        const pt = map.latLngToContainerPoint(it.center);
        const box = (dx, dy) => ({ x: pt.x + dx - w / 2 - 3, y: pt.y + dy - hgt / 2 - 3, w: w + 6, h: hgt + 6 });
        let show = !(pt.x < -10 || pt.y < -10 || pt.x > size.x + 10 || pt.y > size.y + 10);
        let off = [0, it.up];
        if (show && !it.force) {
          const up = it.up;
          const cands = it.zone
            ? [[0, up], [0, up - 12], [0, up + 11], [0, 0]]
            : [[0, up], [0, up - 14], [0, up + 13], [0, -26], [0, 26], [-28, up], [28, up], [-32, -14], [32, -14], [0, -40], [0, 40]];
          const free = cands.find(([dx, dy]) => !labels.some(l => hit(box(dx, dy), l)) && !pins.some(p => hit(box(dx, dy), p)));
          if (free) off = free; else show = false;
        }
        if (show) {
          const halfW = w / 2 + 3, halfH = hgt / 2 + 3;
          const loX = -pt.x + halfW, hiX = size.x - pt.x - halfW;
          const loY = -pt.y + halfH, hiY = size.y - pt.y - halfH;
          if (loX <= hiX) off[0] = Math.round(Math.min(Math.max(off[0], loX), hiX));
          if (loY <= hiY) off[1] = Math.round(Math.min(Math.max(off[1], loY), hiY));
          labels.push(box(off[0], off[1]));
        }
        node.style.marginLeft = off[0] + "px";
        node.style.marginTop = off[1] + "px";
        node.style.visibility = show ? "" : "hidden";
        node.classList.toggle("on", !!it.force);
      });
    };
    const scaleHoods = () => {
      if (!spotCtx || spotCtx.map !== map) return;
      const z = map.getZoom();
      hoods.forEach(h => {
        const e = zonePaths[h.id]; if (!e || !e.wash) return;
        const r = hoodRadiusPx(h, z);
        e.wash.setRadius(r); e.edge.setRadius(r);
      });
      zones.forEach(x => {
        const p = zonePaths["z:" + x.id]; if (!p || !p.wash) return;
        p.wash.setRadius(zoneRadiusPx(x, z));
      });
    };
    // One paint decides every field: which layer is on, which fields are chosen.
    const paintLayers = () => {
      if (!spotCtx || spotCtx.map !== map) return;
      const selA = areaSel(), inZones = zoneMode();
      const rings = ringsOn(), zOn = zonesVisible();
      hoods.forEach(h => {
        const e = zonePaths[h.id]; if (!e) return;
        const phase = selA.includes(h.id) ? "active" : selA.length ? "off" : (!inZones && rings ? "faint" : "off");
        if (e.made) {
          e.made.forEach((l, i) => l.setStyle(hoodShapeStyle(h, e.shape.type === "polygon" ? "poly" : (i === 0 ? "casing" : "line"), phase)));
          e.made.forEach(l => { const n = l.getElement && l.getElement(); if (n) { n.classList.toggle("off", phase === "off"); n.setAttribute("aria-hidden", phase === "off" ? "true" : "false"); } });
        } else {
          e.wash.setStyle(hoodStyle(h, "wash", phase));
          e.edge.setStyle(hoodStyle(h, "edge", phase));
          [e.wash, e.edge].forEach(l => {
            const n = l.getElement(); if (!n) return;
            n.classList.toggle("off", phase === "off");
            n.setAttribute("aria-hidden", phase === "off" ? "true" : "false");
          });
        }
      });
      zones.forEach(z => {
        const e = zonePaths["z:" + z.id]; if (!e) return;
        const phase = !zOn ? "off" : inZones ? (state.spotZone === z.id ? "active" : "base") : "faint";
        if (e.made) {
          e.made.forEach((l, i) => l.setStyle(zoneShapeStyle(e.shape.type === "polygon" ? "poly" : (i === 0 ? "casing" : "line"), phase)));
          e.made.forEach(l => { const n = l.getElement && l.getElement(); if (n) { n.classList.toggle("off", phase === "off"); n.setAttribute("aria-hidden", phase === "off" ? "true" : "false"); } });
        } else {
          e.wash.setStyle(zoneStyle(phase));
          const n = e.wash.getElement(); if (!n) return;
          n.classList.toggle("off", phase === "off");
          n.setAttribute("aria-hidden", phase === "off" ? "true" : "false");
        }
      });
      layoutLabels();
    };
    // Pins that would sit on top of each other collapse into a count badge;
    // tapping it zooms in. Nothing is nudged, so every pin stays on its place.
    let drawn = [];
    let pinGeo = [];
    const addSpotMarker = (s) => {
      const mk = lf().marker([s.lat, s.lng], { icon: spotPin(s.k), title: L(s.n), riseOnHover: true })
        .addTo(layer)
        .on("click", () => {
          $$(".leaflet-marker-icon.lbm.sel").forEach(x => x.classList.remove("sel"));
          const gel = mk.getElement(); if (gel) gel.classList.add("sel");
          map.panInside([s.lat, s.lng], { padding: [40, 40] });
          showPreview(s);
          focusSpotRow(s.id);
        });
      const gel = mk.getElement();
      if (gel) gel.dataset.sid = s.id;
      return mk;
    };
    const renderPins = () => {
      if (!spotCtx || spotCtx.map !== map) return;
      layer.clearLayers();
      pinGeo = [];
      if (!map.getSize().x) return;
      // a street or a block draws its shape first, so its pin sits on top
      drawn.forEach(s => {
        const sh = spotShape(s);
        if (sh) drawShape(sh, (part) => spotShapeStyle(s, part), layer, () => { showPreview(s); focusSpotRow(s.id); });
      });
      if (!drawn.length) return;
      const pts = drawn.map(s => map.latLngToContainerPoint([s.lat, s.lng]));
      const used = new Array(drawn.length).fill(false);
      const groups = [];
      for (let i = 0; i < drawn.length; i++) {
        if (used[i]) continue;
        const g = [i]; used[i] = true;
        for (let j = i + 1; j < drawn.length; j++) {
          if (used[j]) continue;
          if (pts[i].distanceTo(pts[j]) < 26) { g.push(j); used[j] = true; }
        }
        groups.push(g);
      }
      groups.forEach(g => {
        if (g.length === 1) {
          const s = drawn[g[0]];
          pinGeo.push({ lat: s.lat, lng: s.lng, s: 28 });
          addSpotMarker(s);
          return;
        }
        const lat = g.reduce((a, i) => a + drawn[i].lat, 0) / g.length;
        const lng = g.reduce((a, i) => a + drawn[i].lng, 0) / g.length;
        pinGeo.push({ lat, lng, s: 34 });
        lf().marker([lat, lng], { icon: spotPin(drawn[g[0]].k, g.length), title: `${g.length}곳` })
          .addTo(layer)
          .on("click", () => map.setView([lat, lng], Math.min(map.getZoom() + 2, 16), { animate: true }));
      });
      layoutLabels();
      setTimeout(layoutLabels, 260);
    };
    spotCtx.draw = (rows) => {
      drawn = rows;
      layer.clearLayers();
      const pts = [];
      rows.forEach(s => { pts.push([s.lat, s.lng]); const sh = spotShape(s); if (sh) sh.ll.forEach(p => pts.push(p)); });
      if (zonesOn()) zones.forEach(z => { if (z.shape) z.shape.ll.forEach(p => pts.push(p)); else pts.push([z.lat, z.lng]); });
      if (pts.length > 1) map.fitBounds(lf().latLngBounds(pts).pad(0.06), { padding: [26, 26], updateWhenIdle: false, maxZoom: 15 });
      else if (pts.length === 1) map.setView(pts[0], 15);
      setTimeout(renderPins, 60);
    };
    // Night mode swaps the basemap; the fields need the dark half of their palette too.
    spotCtx.retheme = () => { paintLayers(); };
    map.on("zoomend", () => { scaleHoods(); paintLayers(); setTimeout(renderPins, 60); });
    map.on("moveend", () => setTimeout(layoutLabels, 80));
    syncChips();
    paintLayers();
    spotCtx.draw(visible());
    requestAnimationFrame(() => {
      map.invalidateSize();
      if (spotCtx && spotCtx.map === map) spotCtx.draw(visible());
    });
    // the sheet opens from a tap on a shape as well as on a pin
    spotCtx.showPreview = showPreview;
  }

  /* ---------- neighbourhood hub: one district, all of it on one screen ----------
     A traveller standing in Yaowarat does not need all of Bangkok: they need this
     district's vibe, its spots, what a meal and a ride cost here, and the stamp.
     Everything is the app's own data — no live claims, no new content invented. */
  const hoodStamps = (slug) => S.prefs()["hoods_" + slug] || {};
  function hoodStamp(slug, id) { return !!hoodStamps(slug)[id]; }
  function toggleHoodStamp(slug, id) {
    const next = Object.assign({}, hoodStamps(slug));
    if (next[id]) delete next[id]; else next[id] = new Date().toISOString();
    S.setPref("hoods_" + slug, next);
    return !!next[id];
  }
  function hoodItemPick(pack, city, areaId) {
    if (!pack || !pack.items) return [];
    const mine = city.spots.filter(s => s.a === areaId);
    const has = (re) => mine.some(s => re.test(`${(s.n || []).join(" ")} ${s.k || ""}`));
    const want = [];
    if (has(/food|맛집|시장|market|night|야시장/i)) want.push(/한 끼|로컬 한 끼|street meal|local meal/i, /팟타이|볶음밥|국수|noodle|rice/i, /커피|coffee/i);
    if (has(/market|시장/i)) want.push(/망고|mango|과일|fruit/i);
    if (has(/sight|사원|temple|관광/i)) want.push(/입장|entry|ticket/i);
    if (has(/shop|쇼핑/i)) want.push(/기념품|souvenir/i);
    want.push(/미터 택시|metered taxi|5km|시내 짧은|short city ride/i, /맥주|beer/i, /생수|water/i);
    const out = [], seen = new Set();
    want.forEach(re => {
      const hit = pack.items.find(i => i.f && i.f[0] > 0 && L(i.n).length <= 26 && re.test(`${i.n[0]} ${i.n[1] || ""}`));
      if (hit && !seen.has(hit.id)) { seen.add(hit.id); out.push(hit); }
    });
    return out.slice(0, 4);
  }
  async function renderHood(meta, pack, areaId) {
    const ko = state.lang === "ko";
    const box = $("#hoodBody"); if (!box) return;
    let data; try { data = await loadSpots(); } catch (e) { return; }
    await loadLocal(); await loadRhythm(); await loadSafetyZones();
    if (!box.isConnected || state.city !== meta.slug || state.view !== "hood") return;
    const city = (data.cities || {})[meta.slug];
    if (!city) return renderSpotsZones(meta, pack, ko);
    const areas = city.areas || [];
    const area = areas.find(a => a.id === areaId);
    if (!area) return renderSpotsZones(meta, pack, ko);
    const mine = city.spots.filter(s => s.a === areaId);
    const kinds = {};
    mine.forEach(s => { kinds[s.k || "sight"] = (kinds[s.k || "sight"] || 0) + 1; });
    const vibeWord = Object.keys(kinds).sort((x, y) => kinds[y] - kinds[x]).slice(0, 3)
      .map(k => (AREA_KIND_WORD[k] || AREA_KIND_WORD.sight)[ko ? 0 : 1]).join(" · ");
    const cards = ((LOCAL.data || {}).cities || {})[meta.slug] || [];
    const inArea = cards.filter(c => c.spot && mine.some(s => s.id === c.spot));
    const showCards = (inArea.length ? inArea : cards).slice(0, 3);
    const clock = cityClock(meta.slug);
    const rows = (RH.data && RH.data.cities && RH.data.cities[meta.slug]) || [];
    const cur = clock ? slotAt(rows, clock.min) : null;
    const st = cur ? cur[2] : "closed";
    const lbl = RH_LBL[st] || RH_LBL.closed;
    const zones = ((SAFETY.data && SAFETY.data.cities) || {})[meta.slug] || [];
    // A caution zone is named only when the district itself is that zone: guessing
    // from a shared word put a Khao San warning on a Yaowarat page.
    const nearZone = zones.find(z => {
      const zn = String((z.n && (state.lang === "ko" ? z.n[0] : z.n[1])) || "");
      const an = String(L(area.n));
      return zn && (zn.includes(an) || an.includes(zn));
    });
    const fees = mine.map(s => s.fee).filter(f => f > 0);
    const feeLo = fees.length ? Math.min(...fees) : 0, feeHi = fees.length ? Math.max(...fees) : 0;
    const stampKey = area.id, stamped = hoodStamp(meta.slug, stampKey);
    const liveAreas = areas.filter(a => city.spots.some(s => s.a === a.id));
    const total = liveAreas.length, doneN = Object.keys(hoodStamps(meta.slug)).filter(id => liveAreas.some(a => a.id === id)).length;
    const picked = hoodItemPick(pack, city, areaId);
    const priceFor = (s) => {
      if (!s.fee) return ko ? "무료" : "free";
      return (ko ? "입장 " : "entry ") + meta.sym + shortNum(s.fee, meta.cur);
    };
    box.innerHTML = `
      <div class="hd-head">
        <span class="hd-k">${ko ? "동네" : "District"} · ${esc(L(meta.name))}</span>
        <h1>${esc(L(area.n))}</h1>
        ${area.orig ? `<p class="hd-orig">${esc(area.orig[0])} · ${esc(area.orig[1] || "")}</p>` : ""}
        <div class="hd-now"><i class="hn-dot ${esc(st)}"></i><b>${esc(clock ? clock.hhmm : "--:--")}</b><span>${esc(ko ? lbl[0] : lbl[1])}</span>${cur ? `<em>${esc(slotWord(cur, ko))}</em>` : ""}</div>
        <p class="hd-sub">${esc(vibeWord)} · ${ko ? `스팟 ${mine.length}곳` : `${mine.length} spots`}${fees.length ? ` · ${ko ? `유료 ${fees.length}곳 ` : `paid ${fees.length}: `}${meta.sym}${shortNum(feeLo, meta.cur)}${feeLo !== feeHi ? "–" + shortNum(feeHi, meta.cur) : ""}` : ""}</p>
        <div class="hd-acts">
          <button type="button" class="hd-stamp${stamped ? " on" : ""}" id="hoodStamp"><span>${stamped ? "✓" : "○"}</span><b>${stamped ? (ko ? "다녀옴" : "Been here") : (ko ? "다녀옴 표시" : "Mark visited")}</b></button>
          <span class="hd-prog">${ko ? `가본 동네 ${doneN}/${total}` : `stamped ${doneN}/${total}`}</span>
        </div>
      </div>
      <section class="hd-sec" id="hoodVibe" ${showCards.length ? "" : "hidden"}>
        <div class="secthead"><h2>${ko ? "이 동네 분위기" : "What this district feels like"}</h2><span>${ko ? "시간대별 현지인 행동" : "rhythm, not live status"}</span></div>
        <div class="lv-rail">${showCards.map((r, i) => {
          let dont = r.dont ? (ko ? r.dont.ko : r.dont.en) : "";
          let tip = r.do ? (ko ? r.do.ko : r.do.en) : (ko ? r.tip.ko : r.tip.en);
          if (tip && /(마세요|하지 마|금지|안 됩니다|닫|끝납|없습니다|없어요|피하|주의|조심|브레이크타임|떨어집|붐빕|줄이 깁|별도 요금|do not|don't|never|avoid|closes|closed|shut|sells out)/i.test(tip)) { if (!dont) dont = tip; tip = ""; }
          return `<div class="lv-card hd-card">
            <span class="lv-ph${r.img ? "" : " noimg"}">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy" decoding="async">` : ""}<span class="lv-w">${esc(r.word)}</span></span>
            <span class="lv-tx"><b>${esc(ko ? r.title.ko : r.title.en)}</b><span class="lv-b">${esc(ko ? r.body.ko : r.body.en)}</span>
            ${(dont || tip) ? `<span class="lv-tips">${dont ? `<em class="lv-x"><i>✕</i>${esc(dont)}</em>` : ""}${tip ? `<em class="lv-o"><i>✓</i>${esc(tip)}</em>` : ""}</span>` : ""}</span></div>`;
        }).join("")}</div>
      </section>
      <section class="hd-sec" id="hoodPricesSec" ${picked.length ? "" : "hidden"}>
        <div class="secthead"><h2>${ko ? "여기서 자주 내는 값" : "What people pay here"}</h2><span>${ko ? "부른 값을 바로 판정" : "check the quote"}</span></div>
        <div class="hp-list">${picked.map(it => `<button type="button" class="hp-row" data-hd-price="${esc(it.id)}">
          <span class="hp-t"><b>${esc(L(it.n))}</b><em>${esc(catLabel(it.c))} · ${esc(L(it.s))}</em></span>
          <span class="hp-p"><b>${esc(range(it, pack))}</b><em>${esc(homeRangeShort(it, pack.cur))}</em></span></button>`).join("")}</div>
        <button type="button" class="btn-primary hd-judge" id="hoodJudge">${ko ? "다른 품목 · 부른 값 3초 판정" : "Other item · 3-second verdict"}</button>
        <button type="button" class="btn-ghost hd-show" id="hoodShow">${ko ? "주문·요청 쇼카드" : "Order & ask cards"}</button>
      </section>
      <section class="hd-sec" id="hoodAreaP" hidden></section>
      <section class="hd-sec" id="hoodSpotsSec">
        <div class="secthead"><h2>${ko ? "이 동네 스팟" : "Spots in this district"}</h2><span>${mine.length}${ko ? "곳" : ""}</span></div>
        <div class="spot-list">${mine.map(s => spotRow(s, meta, ko)).join("")}</div>
        <button type="button" class="btn-ghost hd-map" id="hoodMap">${ko ? "지도에서 이 동네만 보기" : "Show this district on the map"}</button>
      </section>
      ${nearZone ? `<p class="hd-note">⚠️ ${esc(L(nearZone.n))} — ${esc(L(nearZone.s))}</p>` : ""}
      <p class="cmp-note">${ko ? "동네 정보는 편집부 정리 기준이며, 영업시간·혼잡도는 현장에서 달라질 수 있습니다." : "District notes are editorial; hours and crowds can differ on the ground."}</p>`;
    const stampBtn = $("#hoodStamp");
    if (stampBtn) stampBtn.onclick = () => {
      const on = toggleHoodStamp(meta.slug, stampKey);
      stampBtn.classList.toggle("on", on);
      stampBtn.querySelector("span").textContent = on ? "✓" : "○";
      stampBtn.querySelector("b").textContent = on ? (ko ? "다녀옴" : "Been here") : (ko ? "다녀옴 표시" : "Mark visited");
      const prog = box.querySelector(".hd-prog");
      if (prog) {
        const n = Object.keys(hoodStamps(meta.slug)).filter(id => liveAreas.some(a => a.id === id)).length;
        prog.textContent = ko ? `가본 동네 ${n}/${total}` : `stamped ${n}/${total}`;
      }
      toast(on ? (ko ? "도장을 찍었어요" : "Stamped") : (ko ? "도장을 지웠어요" : "Stamp removed"));
    };
    box.querySelectorAll("[data-hd-price]").forEach(b => b.onclick = () => openQuickJudge(meta.slug, b.dataset.hdPrice));
    box.querySelectorAll("[data-spot]").forEach(b => b.onclick = () => openSpotCard(meta, city.spots.find(x => x.id === b.dataset.spot), pack));
    const hb = $("#hoodJudge"); if (hb) hb.onclick = () => openQuickJudge(meta.slug);
    const hs = $("#hoodShow"); if (hs) hs.onclick = () => openShowcards(pack, "order");
    const hm = $("#hoodMap"); if (hm) hm.onclick = () => { pendingSpotArea = area.id; go("#/c/" + meta.slug + "/spots"); };
    paintHoodAreaPrice(meta, area.id, ko);
  }

  /* ---------- spots fallback: areas + signature prices (18 other cities) ---------- */
  function renderSpotsZones(meta, pack, ko) {
    const box = $("#spotsBody");
    const stay = (pack && pack.tips && pack.tips.stay) || [];
    const cityEn = meta.name[1] || L(meta.name);
    const gmaps = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
    const zones = stay.map((row) => {
      const txt = L(row);
      const cut = txt.indexOf(":");
      const head = cut > 0 ? txt.slice(0, cut) : txt;
      const rest = cut > 0 ? txt.slice(cut + 1).trim() : "";
      return `<a class="zone-card" href="${gmaps(cityEn + " " + head.replace(/\(.*?\)/g, "").trim())}" target="_blank" rel="noopener noreferrer">
        <span class="zc-ico"><svg><use href="#i-pin"/></svg></span>
        <span class="zc-t"><b>${esc(head)}</b>${rest ? `<em>${esc(rest)}</em>` : ""}</span>
        <svg class="zc-chev"><use href="#i-chev"/></svg></a>`;
    }).join("");
    // Tickets only: a city's "top" rows are mostly airport taxis, and a spots
    // page that opens with a taxi fare has the wrong question on it.
    const sights = ((pack && pack.items) || []).filter(i => i.c === "ticket" && i.top === 1).slice(0, 4);
    const tops = sights.map(it => `<div class="sight-row"><span class="sr-n">${esc(L(it.n))}</span><b>${esc(range({ f: it.f }, meta))}</b></div>`).join("");
    box.innerHTML = `
      <section class="tip-sec">
        <div class="secthead"><h2>${ko ? "동네부터" : "Pick an area"}</h2><span>${ko ? "구글맵으로 열기" : "opens Google Maps"}</span></div>
        <div class="zone-list">${zones || `<p class="cmp-note">${ko ? "동네 정보가 아직 없습니다" : "No area notes yet"}</p>`}</div>
        ${tops ? `<div class="secthead"><h2>${ko ? "대표 스팟 입장료" : "Signature sights"}</h2><span>${ko ? "입장 기준" : "entry price"}</span></div><div class="sight-list">${tops}</div>` : ""}
        <p class="cmp-note">${ko ? "이 도시는 동네와 기준가만 실제 데이터로 보여줍니다. 핀 지도는 방콕·다낭·도쿄·오사카·타이베이·파리·런던·싱가포르·발리·로마 10개 도시부터." : "This city shows real areas and prices only; pinned maps start with the 10 busiest cities."}</p>
      </section>`;
  }

  /* ---------- map list under the world map ---------- */
  function renderMapList() {
    const box = $("#mapList"); if (!box || !state.list) return;
    const ko = state.lang === "ko";
    const h = homeC();
    const list = state.list.filter(c => state.region === "all" || c.region === state.region);
    box.innerHTML = list.map(c => {
      const v = v9City(c.slug);
      const bm = v && v.bigmac ? homePlain(conv(v.bigmac.local, c.cur, h.cur)) : "";
      return `<button class="map-row" data-slug="${c.slug}"><span class="mr-dot" style="background:${c.accent}"></span><span class="mr-n"><b>${esc(L(c.name))}</b><em>${esc(L(c.country))}</em></span><span class="mr-p">${bm ? esc((ko ? "빅맥 " : "Big Mac ") + bm) : ""}</span><svg><use href="#i-chev"/></svg></button>`;
    }).join("");
    box.querySelectorAll("[data-slug]").forEach(b => b.onclick = () => enterCity(b.dataset.slug));
  }

  /* ---------- field tools ---------- */
  // Real note colours per currency: at a market the note is recognised by colour
  // before the number. Values are the notes people actually hand over.
  const NOTE_SET = {
    THB: [[20, "#4C9E5A"], [50, "#3E6FA8"], [100, "#C0403A"], [500, "#7A5AA6"], [1000, "#8B6C50"]],
    JPY: [[1000, "#4E79B8"], [5000, "#8A63B0"], [10000, "#8A6544"]],
    EUR: [[5, "#9AA0A6"], [10, "#C4553F"], [20, "#3C6EA5"], [50, "#C97A2B"], [100, "#4C8F5B"]],
    USD: [[5, "#759464"], [10, "#6E8D5F"], [20, "#68875B"], [50, "#628256"], [100, "#5C7D52"]],
    VND: [[20000, "#4C86A8"], [50000, "#C0587A"], [100000, "#4E8F62"], [200000, "#B05A4A"], [500000, "#3F7FA8"]],
    CNY: [[10, "#3E6FA8"], [20, "#8A6A44"], [50, "#4C8F5B"], [100, "#C0403A"]],
    TWD: [[100, "#C0554E"], [200, "#4C8F5B"], [500, "#8A6A44"], [1000, "#3C5FA0"]],
    HKD: [[20, "#3E6FA8"], [50, "#4C8F5B"], [100, "#C0403A"], [500, "#8A6A44"], [1000, "#C9A227"]],
    SGD: [[2, "#7A5AA6"], [5, "#4C8F5B"], [10, "#C0403A"], [50, "#3C6EA5"], [100, "#C97A2B"]],
    GBP: [[5, "#3FA7A0"], [10, "#C97A2B"], [20, "#7A5AA6"], [50, "#C0554E"]],
    KRW: [[1000, "#3E6FA8"], [5000, "#C0554E"], [10000, "#4C8F5B"], [50000, "#C9A227"]],
    AUD: [[5, "#8A63B0"], [10, "#3E6FA8"], [20, "#C0554E"], [50, "#C9A227"]],
    CAD: [[5, "#3E6FA8"], [10, "#7A5AA6"], [20, "#4C8F5B"], [50, "#C0554E"]],
    MYR: [[5, "#4C8F5B"], [10, "#C0554E"], [20, "#8A6A44"], [50, "#3F8FA0"], [100, "#7A5AA6"]],
    PHP: [[50, "#C0554E"], [100, "#7A5AA6"], [200, "#4C8F5B"], [500, "#C9A227"], [1000, "#3C6EA5"]],
    IDR: [[2000, "#7C8A98"], [5000, "#8A6A44"], [10000, "#7A5AA6"], [50000, "#3C6EA5"], [100000, "#C0554E"]],
    INR: [[50, "#7A5AA6"], [100, "#8C7AAE"], [200, "#C9A227"], [500, "#8A8177"]],
    CZK: [[100, "#4C8F5B"], [200, "#C97A2B"], [500, "#C0554E"], [1000, "#7A5AA6"]],
    HUF: [[1000, "#3C6EA5"], [2000, "#8A6A44"], [5000, "#C9A227"], [10000, "#3F8FA0"], [20000, "#4C8F5B"]],
    CHF: [[10, "#C9A227"], [20, "#C0554E"], [50, "#4C8F5B"], [100, "#3C6EA5"]],
    TRY: [[10, "#C0554E"], [20, "#4C8F5B"], [50, "#C97A2B"], [100, "#3C6EA5"], [200, "#C0557A"]],
    AED: [[5, "#8A6A44"], [10, "#4C8F5B"], [50, "#C08A3E"], [100, "#C0566E"], [500, "#3F8FA0"]],
    QAR: [[10, "#4C8F5B"], [50, "#C0554E"], [100, "#7A5AA6"], [500, "#3F8FA0"]],
    MOP: [[10, "#4C8F5B"], [20, "#3C6EA5"], [50, "#8A6A44"], [100, "#C0554E"], [500, "#7A5AA6"], [1000, "#C9A227"]],
    MAD: [[20, "#3C6EA5"], [50, "#4C8F5B"], [100, "#C0554E"], [200, "#3F8FA0"]],
    EGP: [[10, "#8A7A5A"], [20, "#4C8F5B"], [50, "#7A5AA6"], [100, "#C0554E"], [200, "#C9A227"]],
    MXN: [[20, "#3C6EA5"], [50, "#7A5AA6"], [100, "#C0554E"], [200, "#4C8F5B"], [500, "#3F8FA0"]],
  };
  const NOTE_FALLBACK = ["#7C848E", "#949CA6", "#AEB6BF"];
  function noteSetFor(cur, lad) {
    if (NOTE_SET[cur]) return NOTE_SET[cur];
    return lad.map((v, i) => [v, NOTE_FALLBACK[i] || NOTE_FALLBACK[NOTE_FALLBACK.length - 1]]);
  }
  // v11.6: the notes a person would hand over for an amount, highest first.
  // `rest` is what no note covers (coins), shown separately instead of rounded away.
  function noteBreakdown(v, cur, lad) {
    const den = noteSetFor(cur, lad).map(x => x[0]).sort((a, b) => b - a);
    let left = Math.max(0, Number(v) || 0);
    const out = [];
    for (const d of den) {
      let guard = 0;
      while (left >= d - 1e-6 && out.length < 24 && guard++ < 40) { out.push(d); left -= d; }
    }
    return { notes: out, rest: Math.round(left * 100) / 100 };
  }
  // What one note buys, from the city's own rows: the most expensive thing a
  // traveller already knows the price of that this note still covers (water,
  // coffee, a beer, a massage, a meal). Not a random item that happens to be near.
  const NOTE_ANCHOR = [/생수|\bwater\b|bottled water/i, /커피|\bcoffee\b/i, /맥주|\bbeer\b/i, /라면|\bramen\b|noodle/i, /마사지|\bmassage\b/i, /한 ?끼|\bmeal\b/i];
  function noteBuy(pack, v, meta, ko) {
    const rows = (pack && pack.items) || [];
    let best = null, bestMid = -1, bestLen = 99;
    for (const it of rows) {
      if (!it.f || !(it.f[0] > 0)) continue;
      if (it.c === "gift" || it.c === "taxi") continue;
      const name = `${it.n[0]} ${it.n[1] || ""}`;
      if (!NOTE_ANCHOR.some(re => re.test(name))) continue;
      const mid = (it.f[0] + it.f[1]) / 2;
      if (mid < v * 0.42 || mid > v * 1.05) continue;
      const len = L(it.n).length;
      if (len > 18) continue;
      if (mid > bestMid + 0.001 || (Math.abs(mid - bestMid) <= 0.001 && len < bestLen)) { best = it; bestMid = mid; bestLen = len; }
    }
    return best ? "≈ " + L(best.n) : "";
  }
  function noteCardHTML(v, col, i, n, meta, pack) {
    const h = homeC();
    const home = homeLabel(conv(v, meta.cur, h.cur));
    const w = Math.round(84 + (n > 1 ? i / (n - 1) : 0) * 24);
    const buy = pack ? noteBuy(pack, v, meta, state.lang === "ko") : "";
    return `<div class="note-card" data-note="${v}" style="--nc:${col};--ncw:${w}px">
      <span class="nc-bill"><b class="nc-d">${esc(fmtNum(v, meta.cur))}</b><span class="nc-sym">${esc(meta.sym)}</span></span>
      <span class="nc-home">${esc(home)}</span>
      <span class="nc-buy" title="${esc(buy)}">${esc(buy)}</span>
    </div>`;
  }
  // The pack arrives after the first paint; the "what it buys" line fills in.
  function paintNoteBuys(pack, meta) {
    const rail = $("#noteRail");
    if (!rail || !pack) return;
    rail.querySelectorAll("[data-note]").forEach(el => {
      const buy = el.querySelector(".nc-buy");
      if (!buy || buy.textContent.trim()) return;
      const txt = noteBuy(pack, Number(el.dataset.note), meta, state.lang === "ko");
      if (txt) buy.textContent = txt;
    });
  }
  // P0 (v11.9): a global search leaves the home screen, so `state.city` is null.
  // The tools tab then fell back to state.toolCity, which the first paint had set
  // to Bangkok — 35,000 VND was read as THB and shown as 1,358,000원. The last
  // city the traveller actually opened now wins, and a manual pick still sticks.
  function toolsCity() {
    const pref = S.prefs();
    const slug = state.city || state.toolCity || pref.lastCity || pref.toolCity || "bangkok";
    return state.list.find(c => c.slug === slug) || state.list[0];
  }
  function renderTools() {
    const ko = state.lang === "ko";
    const meta = toolsCity();
    if (!meta) return;
    // The note ladder's fallback reads the city's example meal; without this the
    // tools screen threw “v is not defined” for any currency outside NOTE_LADDER
    // (Macau MOP, Doha QAR) and rendered nothing.
    const v = v9City(meta.slug);
    const h = homeC();
    const peopleSplit = Math.max(2, Math.min(10, state.splitPeople || 2));
    const splitPct = Math.max(0, Math.min(50, Number(state.splitPct) || 0));
    const c = meta.cur, sym = meta.sym;
    const convTxt = (amt, from, to) => `${fmtNum(ring(conv(amt, from, to), to), to)} ${to}`;
    const anchorLocal = (amt, cur) => `${fmtNum(amt, cur)} ${cur}`;
    // One direction on purpose: a note in your hand → your money. The three
    // notes are the ones people actually hand over in this country.
    const NOTE_LADDER = {
      THB: [100, 500, 1000], JPY: [1000, 5000, 10000], VND: [100000, 200000, 500000],
      TWD: [100, 500, 1000], SGD: [10, 50, 100], HKD: [100, 500, 1000], CNY: [10, 50, 100],
      KRW: [1000, 5000, 10000], EUR: [5, 10, 20], USD: [5, 10, 20], GBP: [5, 10, 20],
      CHF: [5, 10, 20], AUD: [5, 10, 20], CAD: [5, 10, 20], NZD: [5, 10, 20],
      AED: [50, 100, 500], TRY: [50, 100, 200], MXN: [100, 500, 1000], BRL: [10, 50, 100],
      INR: [100, 200, 500], IDR: [10000, 50000, 100000], MYR: [10, 50, 100],
      PHP: [100, 500, 1000], CZK: [100, 500, 1000], HUF: [1000, 5000, 10000],
      PLN: [10, 50, 100], SEK: [50, 100, 500], NOK: [50, 100, 500], DKK: [50, 100, 500],
      ZAR: [50, 100, 200], EGP: [50, 100, 200], MAD: [20, 50, 100], ILS: [20, 50, 100],
    };
    const lad = c === h.cur ? [1000, 5000, 10000] : (NOTE_LADDER[c] || (() => {
      const tgt = (v && v.example && v.example.meal ? v.example.meal : conv(10000, h.cur, c)) * 10;
      const mag = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(tgt, 1))) - 1));
      const pick = s => mag * s;
      return [pick(1), pick(2), pick(5)];
    })());
    $("#toolsBody").innerHTML = `
      <div class="tools-col tools-col-a">
      <label class="fld tool-city"><span>${ko ? "도시" : "City"}</span>
        <select id="toolCitySel">${state.list.map(x => `<option value="${x.slug}"${x.slug === meta.slug ? " selected" : ""}>${esc(L(x.name))} · ${x.cur}</option>`).join("")}</select>
      </label>
      ${fxCardHTML(meta, ko)}
      <section class="tool-card split-card">
        <div class="secthead"><h2>${ko ? "N빵 계산기" : "Split the bill"}</h2><span>${ko ? "현장 계산서" : "at the table"}</span></div>
        <label class="split-amt"><span>${ko ? "영수증 총액" : "Bill total"}</span>
          <div class="split-in"><b>${esc(sym)}</b><input id="splitAmt" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(state.splitAmt || "")}" aria-label="${ko ? "영수증 총액" : "Bill total"}"><em>${esc(c)}</em></div>
        </label>
        <div class="split-row">
          <span>${ko ? "인원" : "People"}</span>
          <div class="split-stepper">
            <button type="button" class="ss-b" data-spp="-1" aria-label="${ko ? "한 명 줄이기" : "One fewer"}"${peopleSplit <= 2 ? " disabled" : ""}>−</button>
            <b id="splitPeopleTxt">${peopleSplit}${ko ? "명" : ""}</b>
            <button type="button" class="ss-b" data-spp="1" aria-label="${ko ? "한 명 늘리기" : "One more"}"${peopleSplit >= 10 ? " disabled" : ""}>+</button>
          </div>
        </div>
        <div class="split-row split-pct-row">
          <span>${ko ? "팁·세금" : "Tip / tax"} <em>${ko ? "선택" : "optional"}</em></span>
          <div class="chips split-pct" id="splitPctChips">
            ${[0, 5, 10].map(v => `<button type="button" class="chip${splitPct === v ? " on" : ""}" data-sppct="${v}">${v ? v + "%" : (ko ? "없음" : "none")}</button>`).join("")}
            <button type="button" class="chip${[0, 5, 10].includes(splitPct) ? "" : " on"}" data-sppct="custom">${ko ? "직접" : "Custom"}</button>
            <input id="splitPctIn" class="split-pct-in" type="text" inputmode="decimal" value="${[0, 5, 10].includes(splitPct) ? "" : splitPct}" placeholder="%" aria-label="${ko ? "직접 입력한 팁·세금 비율" : "Custom percent"}"${[0, 5, 10].includes(splitPct) ? " hidden" : ""}>
          </div>
        </div>
        <div class="split-out">
          <div class="split-figs">
            <div class="sf"><span>${ko ? "총액" : "Total"}</span><b id="splitTotal">—</b><em id="splitTotalHome"></em></div>
            <div class="sf"><span>${ko ? "1인당" : "Each"}</span><b id="splitEach">—</b><em id="splitEachNote"></em></div>
            <div class="sf home"><span>${ko ? "내 돈 1인당" : "Each in home"}</span><b id="splitEachHome">—</b><em>${esc(c)} → ${esc(h.cur)}</em></div>
          </div>
          <p class="split-note" id="splitNote"></p>
          <p class="split-tip" id="splitTipNote"></p>
        </div>
      </section>
      <section class="tool-card cash-card" id="cashCard">
        <div class="secthead"><h2>${ko ? "거스름돈 계산기" : "Change & notes"}</h2><span>${ko ? "현지 지폐로 바로" : "local notes"}</span></div>
        <div class="cash-grid">
          <label class="cash-in"><span>${ko ? "가격" : "Price"}</span><div><b>${esc(sym)}</b><input id="cashAmt" type="text" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="${ko ? "가격" : "Price"}"><em>${esc(c)}</em></div></label>
          <label class="cash-in"><span>${ko ? "낸 돈 (선택)" : "Paid (optional)"}</span><div><b>${esc(sym)}</b><input id="cashPaid" type="text" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="${ko ? "낸 돈" : "Paid"}"><em>${esc(c)}</em></div></label>
        </div>
        <div class="cash-quick" id="cashQuick">${lad.slice().sort((a, b) => a - b).map(v => `<button type="button" class="chip" data-cpay="${v}">${esc(money(v, sym, c))}</button>`).join("")}</div>
        <div class="cash-out" id="cashOut">
          <div class="co-line"><span>${ko ? "내 돈으로" : "In your money"}</span><b id="cashHome">—</b></div>
          <div class="co-line big"><span id="cashChangeLab">${ko ? "지폐로 내면" : "Pay with"}</span><b id="cashChange">—</b></div>
          <p class="co-notes" id="cashNotes">${ko ? "가격을 넣으면 지폐 조합과 거스름돈이 나옵니다" : "Enter a price to see the notes and the change"}</p>
        </div>
      </section>
      </div>
      <div class="tools-col tools-col-b">
      <section class="tool-card">
        <div class="secthead"><h2>${ko ? "암산 치트시트" : "Mental maths"}</h2><span>${fxLine(c) || "1:1"}</span></div>
        <p class="note-hint">${ko ? "색이 액면입니다 — 시장에서 지폐 색만 보고 구분하세요." : "Colour is the denomination — recognise the note before the number."}</p>
        <div class="note-rail" id="noteRail">${noteSetFor(c, lad).map(([nv, nc], i, arr) => noteCardHTML(nv, nc, i, arr.length, meta, state.packs[meta.slug])).join("")}</div>
        <p class="cmp-note">${ko ? "지폐를 먼저 내 돈으로 읽는 연습이 빠릅니다. 환율은 실시간 공개 환율, 기준 " : "Read the note first, then your money. Live public rates, "}${updatedTxt()}. ${ko ? "시장·노점에서는 100·1,000 단위로 반올림해 부르세요." : "Round to 100s or 1,000s at markets."}</p>
      </section>
      </div>
      <section class="tool-card">
        <div class="secthead"><h2>${ko ? "점원·기사에게 보여주기" : "Show it to them"}</h2><span>${esc(L(meta.name))}</span></div>
        <button class="big-action" id="toolShow"><span class="ba-ico"><svg><use href="#i-chat"/></svg></span><span><b>${ko ? "주문·요청 쇼카드" : "Order & ask cards"}</b><em>${ko ? "큰 글씨 현지어 문장" : "Full-screen local phrases"}</em></span><svg><use href="#i-chev"/></svg></button>
        <button class="big-action" id="toolCard"><span class="ba-ico"><svg><use href="#i-card"/></svg></span><span><b>${ko ? "카드 결제·세금 계산" : "Card & tax check"}</b><em>${ko ? "원화 결제 손해와 ++ 청구액" : "DCC loss and ++ bill"}</em></span><svg><use href="#i-chev"/></svg></button>
        <button class="big-action" id="toolSafe"><span class="ba-ico"><svg><use href="#i-shield"/></svg></span><span><b>${ko ? "이 도시 수법·응급" : "Scams & emergency"}</b><em>${ko ? "실제로 당하는 수법과 연락처" : "What happens here and who to call"}</em></span><svg><use href="#i-chev"/></svg></button>
        <button class="big-action" id="toolQuiz"><span class="ba-ico"><svg><use href="#i-star"/></svg></span><span><b>${ko ? "물가 감각 테스트" : "Price sense test"}</b><em>${ko ? "3문제 · 등급 범위 채점" : "3 questions, graded on the range"}</em></span><svg><use href="#i-chev"/></svg></button>
        <button class="big-action" id="toolReceipt"><span class="ba-ico"><svg><use href="#i-receipt"/></svg></span><span><b>${ko ? "오늘의 영수증" : "Today's receipt"}</b><em>${ko ? "낸 금액을 9:16 카드로" : "The amount you paid as a 9:16 card"}</em></span><svg><use href="#i-chev"/></svg></button>
        <button class="big-action" id="toolBrief"><span class="ba-ico"><svg><use href="#i-copy"/></svg></span><span><b>${ko ? "일행 브리핑 1장" : "One card for the group"}</b><em>${ko ? "최대 6개 · 원화 병기 · 응급번호" : "up to 6 prices in home currency"}</em></span><svg><use href="#i-chev"/></svg></button>
      </section>`;
    const sel = $("#toolCitySel");
    if (sel) sel.onchange = () => { state.toolCity = sel.value; S.setPref("toolCity", sel.value); renderTools(); };
    /* N빵: every edit re-paints the three figures in place, so the amount field
       keeps its cursor and the number changes as you type. */
    const splitDec = NO_DEC.has(c) ? 0 : 2;
    const splitFmt = (v) => (NO_DEC.has(c) ? Math.round(v) : Math.round(v * 100) / 100)
      .toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { minimumFractionDigits: 0, maximumFractionDigits: splitDec });
    const updateSplit = () => {
      const inp = $("#splitAmt");
      if (inp) state.splitAmt = inp.value;
      const raw = inp ? numVal(inp.value) : NaN;
      const amt = isFinite(raw) && raw > 0 ? raw : 0;
      const pct = Math.max(0, Math.min(50, Number(state.splitPct) || 0));
      const people = Math.max(2, Math.min(10, state.splitPeople || 2));
      const total = amt * (1 + pct / 100);
      const each = people ? total / people : 0;
      const set = (id, txt) => { const el = $("#" + id); if (el) el.textContent = txt; };
      set("splitTotal", amt > 0 ? sym + splitFmt(total) : "—");
      set("splitEach", amt > 0 ? sym + splitFmt(each) : "—");
      set("splitTotalHome", amt > 0 ? homeLabel(conv(total, c, h.cur)) : "");
      set("splitEachHome", amt > 0 ? homeLabel(conv(each, c, h.cur)) : "—");
      set("splitEachNote", amt > 0 ? `${people}${ko ? "명" : "p"}${pct ? ` · +${pct}%` : ""}` : "");
      const nt = $("#splitNote");
      if (nt) {
        if (!amt) nt.textContent = ko ? "영수증 총액을 넣으면 1인당 금액이 바로 나옵니다." : "Enter the bill total to see the split.";
        else if (pct) nt.textContent = ko ? `팁·세금 ${pct}%를 더한 총액 기준입니다. 1인당 금액은 반올림해서 보여줘요.` : `Includes ${pct}% tip/tax. Per-person amounts are rounded.`;
        else nt.textContent = ko ? "영수증에 봉사료·세금이 따로 붙었으면 위에서 더하세요." : "If service or tax is added on the bill, add it above.";
      }
      const tt = (state.packs[meta.slug] || {}).tax_tip;
      const tip = $("#splitTipNote");
      if (tip) tip.textContent = (tt && tt.note) ? L(tt.note) : "";
    };
    const amtIn = $("#splitAmt");
    if (amtIn) {
      amtIn.addEventListener("input", updateSplit);
      amtIn.addEventListener("change", () => {
        const v = numVal(amtIn.value);
        if (isFinite(v) && v > 0) amtIn.value = splitFmt(v);
        updateSplit();
      });
    }
    const syncPeople = () => {
      const b = $("#splitPeopleTxt");
      if (b) b.textContent = `${state.splitPeople}${ko ? "명" : "p"}`;
      $("#toolsBody").querySelectorAll("[data-spp]").forEach(x => {
        x.disabled = x.dataset.spp === "-1" ? state.splitPeople <= 2 : state.splitPeople >= 10;
      });
    };
    $("#toolsBody").querySelectorAll("[data-spp]").forEach(b => b.onclick = () => {
      state.splitPeople = Math.max(2, Math.min(10, (state.splitPeople || 2) + (+b.dataset.spp)));
      syncPeople(); updateSplit();
    });
    const pctChips = $$("#splitPctChips [data-sppct]");
    const pctIn = $("#splitPctIn");
    const paintPct = () => {
      const isCustom = ![0, 5, 10].includes(Number(state.splitPct) || 0);
      pctChips.forEach(x => x.classList.toggle("on", isCustom ? x.dataset.sppct === "custom" : +x.dataset.sppct === Number(state.splitPct)));
      if (pctIn) pctIn.hidden = !isCustom;
    };
    pctChips.forEach(b => b.onclick = () => {
      if (b.dataset.sppct === "custom") {
        if (pctIn) { pctIn.hidden = false; pctIn.focus(); pctIn.select(); }
        pctChips.forEach(x => x.classList.toggle("on", x.dataset.sppct === "custom"));
        return;
      }
      state.splitPct = +b.dataset.sppct;
      if (pctIn) pctIn.value = "";
      paintPct(); updateSplit();
    });
    if (pctIn) pctIn.addEventListener("input", () => {
      const v = numVal(pctIn.value);
      state.splitPct = isFinite(v) ? Math.max(0, Math.min(50, v)) : 0;
      paintPct(); updateSplit();
    });
    updateSplit();
    /* C2 — change & notes: one price in, the home amount and the notes to hand
       over; add what you paid and it gives the change as notes. */
    const cashFmt = (v) => (NO_DEC.has(c) ? Math.round(v) : Math.round(v * 100) / 100)
      .toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { maximumFractionDigits: NO_DEC.has(c) ? 0 : 2 });
    const noteTxt = (n) => `${sym}${cashFmt(n)}`;
    const cashUpdate = () => {
      const aIn = $("#cashAmt"), pIn = $("#cashPaid");
      const rawA = aIn ? numVal(aIn.value) : NaN;
      const amt = isFinite(rawA) && rawA > 0 ? rawA : 0;
      const rawP = pIn ? numVal(pIn.value) : NaN;
      const paid = isFinite(rawP) && rawP > 0 ? rawP : 0;
      const set = (id, txt) => { const el = $("#" + id); if (el) el.textContent = txt; };
      set("cashHome", amt > 0 ? (h.cur === c ? noteTxt(amt) : homeLabel(conv(amt, c, h.cur))) : "—");
      const lab = $("#cashChangeLab"), big = $("#cashChange"), notes = $("#cashNotes");
      if (!lab || !big || !notes) return;
      if (amt > 0 && paid > amt) {
        const change = paid - amt;
        const bd = noteBreakdown(change, c, lad);
        lab.textContent = ko ? "거스름돈" : "Change";
        big.textContent = noteTxt(change);
        const parts = bd.notes.map(noteTxt).join(" + ");
        notes.textContent = (parts || (ko ? "동전으로" : "coins")) + (bd.rest > 0 ? (ko ? ` · 외 ${noteTxt(bd.rest)} 동전` : ` · plus ${noteTxt(bd.rest)}`) : "") +
          (ko ? ` · ${noteTxt(amt)} 냈을 때` : ` · for a ${noteTxt(amt)} bill`);
      } else if (amt > 0 && paid > 0 && paid < amt) {
        lab.textContent = ko ? "모자라는 돈" : "Short by";
        big.textContent = noteTxt(amt - paid);
        notes.textContent = ko ? `가격 ${noteTxt(amt)} · 낸 돈 ${noteTxt(paid)}` : `Price ${noteTxt(amt)} · paid ${noteTxt(paid)}`;
      } else if (amt > 0) {
        const bd = noteBreakdown(amt, c, lad);
        lab.textContent = ko ? "지폐로 내면" : "Pay with";
        big.textContent = noteTxt(bd.notes.reduce((a, b) => a + b, 0));
        const parts = bd.notes.map(noteTxt).join(" + ");
        notes.textContent = (parts || (ko ? "지폐 없이 동전으로" : "coins only")) + (bd.rest > 0 ? (ko ? ` · 외 ${noteTxt(bd.rest)} 동전` : ` · plus ${noteTxt(bd.rest)}`) : "");
      } else {
        lab.textContent = ko ? "지폐로 내면" : "Pay with";
        big.textContent = "—";
        notes.textContent = ko ? "가격을 넣으면 지폐 조합과 거스름돈이 나옵니다" : "Enter a price to see the notes and the change";
      }
    };
    ["cashAmt", "cashPaid"].forEach(id => { const el = $("#" + id); if (el) el.addEventListener("input", cashUpdate); });
    $$("#cashQuick [data-cpay]").forEach(b => b.onclick = () => {
      const p = $("#cashPaid"); if (!p) return;
      p.value = cashFmt(+b.dataset.cpay);
      $$("#cashQuick [data-cpay]").forEach(x => x.classList.toggle("on", x === b));
      cashUpdate();
    });
    cashUpdate();
    // the city's own "++" note needs the pack; the tools screen itself never loads one
    if (!(state.packs[meta.slug] || {}).tax_tip) {
      loadCity(meta.slug).then(() => {
        if (state.view === "tools") { updateSplit(); paintNoteBuys(state.packs[meta.slug], meta); }
      }).catch(() => { });
    } else {
      paintNoteBuys(state.packs[meta.slug], meta);
    }
    wireFxCard(meta, v, ko);
    const loadAnd = (fn) => async () => { try { const p = await loadCity(meta.slug); fn(p); } catch (e) { toast(t("cityLoadFail")); } };
    const ts = $("#toolShow"); if (ts) ts.onclick = loadAnd((p) => openShowcards(p, "order"));
    const tc = $("#toolCard"); if (tc) tc.onclick = loadAnd((p) => openCard(p, false));
    const tsa = $("#toolSafe"); if (tsa) tsa.onclick = loadAnd((p) => openSafety(p));
    const tq = $("#toolQuiz"); if (tq) tq.onclick = () => openPriceQuiz(meta.slug);
    const tr = $("#toolReceipt"); if (tr) tr.onclick = () => openReceipt(meta.slug);
    const tb = $("#toolBrief"); if (tb) tb.onclick = () => openTripBrief(meta.slug);
  }

  /* ---------- my trip ---------- */
  function renderTrip() {
    const ko = state.lang === "ko";
    const h = homeC();
    // v11.6: the checklist follows the city being visited. v11.5 fell back to the
    // home country, so a Bangkok trip opened “대한민국 준비물 0/9”. With no city yet
    // we say so instead of guessing.
    const lastSlug = (tripGet() && tripGet().city) || state.city || S.prefs().lastCity;
    const lastMeta = lastSlug ? (state.list || []).find(c => c.slug === lastSlug) : null;
    const slug = lastMeta ? lastMeta.countrySlug : null;
    const rows = slug ? checkGroups(slug) : [];
    const prefs = S.prefs().chk || {};
    const done = slug ? rows.filter(r => prefs[chkKey(slug, r.id)]).length : 0;
    const pct = rows.length ? Math.round(done / rows.length * 100) : 0;
    const countryName = (() => {
      const c = lastMeta || null;
      return c ? L(c.country) : (ko ? "도시를 고르면 그 나라 준비물" : "Pick a city first");
    })();
    const saved = (state.list || []).filter(c => S.packPersisted(c.slug));
    const dark = isDark();
    const ko2 = ko;
    const lgTripNow = lgCurrent();
    const lgT = lgTripNow ? lgTotals(lgTripNow) : null;
    const lgP = lgTripNow ? lgPace(lgTripNow, lgT) : null;
    const planNow = planDraft();
    const ledTripNow = lgCurrent();
    const planMeta = (planNow.slug && (state.list || []).find(c => c.slug === planNow.slug))
      || (ledTripNow && (state.list || []).find(c => c.slug === ledTripNow.slug)) || toolsCity();
    $("#tripBody").innerHTML = `
      <section class="trip-card trip-money">
        <button class="trip-big" id="tripPlan">
          <span class="tb-ico"><svg><use href="#i-calendar"/></svg></span>
          <span class="tb-t"><b>${ko ? "여행 계획" : "Trip plan"}</b><em>${planMeta ? (ko ? `${esc(L(planMeta.name))} · ${planNow.days - 1}박 ${planNow.days}일 예상 경비` : `${esc(L(planMeta.name))} · ${planNow.days} days`) : (ko ? "도시·일수로 예상 경비 계산" : "Estimate a city budget")}</em></span>
          <svg><use href="#i-chev"/></svg>
        </button>
        <button class="trip-big" id="tripLedger">
          <span class="tb-ico"><svg><use href="#i-receipt"/></svg></span>
          <span class="tb-t"><b>${ko ? "여행 가계부" : "Trip ledger"}</b><em>${lgTripNow ? (ko ? `${lgTripNow.name} · ${lgT.n}건 · ${homeExact(lgT.spent)}` : `${lgTripNow.name} · ${lgT.n} entries · ${homeExact(lgT.spent)}`) : (ko ? "여행을 만들고 오늘 쓴 돈을 기록" : "Create a trip and record today")}</em></span>
          ${lgTripNow && lgP.budget > 0 ? `<span class="tb-pct">${Math.min(100, Math.round(lgT.spent / lgP.budget * 100))}%</span>` : `<svg><use href="#i-chev"/></svg>`}
        </button>
      </section>
      <section class="trip-card">
        <button class="trip-big" id="tripCheck">
          <span class="tb-ico"><svg><use href="#i-bag"/></svg></span>
          <span class="tb-t"><b>${ko ? "준비물 체크리스트" : "Packing checklist"}</b><em>${esc(countryName)}${slug ? ` · ${done}/${rows.length}` : ""}</em></span>
          <span class="tb-pct">${slug ? pct + "%" : ""}</span>
        </button>
        ${slug ? `<div class="chk-bar thin"><i style="width:${pct}%"></i></div>` : ""}
      </section>
      <section class="trip-card packing-card" id="tripPacking" hidden></section>
      <section class="trip-card">
        <button class="trip-big" id="tripComm"><span class="tb-ico"><svg><use href="#i-chat"/></svg></span><span class="tb-t"><b>${ko ? "커뮤니티" : "Community"}</b><em>${ko ? "도시별 물가 제보·꿀팁·주의" : "Price reports, tips, warnings"}</em></span><svg><use href="#i-chev"/></svg></button>
      </section>
      <section class="trip-card">
        <button class="trip-big" id="tripSaved"><span class="tb-ico"><svg><use href="#i-download"/></svg></span><span class="tb-t"><b>${ko ? "오프라인 저장" : "Offline cities"}</b><em>${saved.length ? saved.map(c => L(c.name)).slice(0, 4).join(" · ") + (saved.length > 4 ? " …" : "") : (ko ? "저장한 도시 없음" : "none saved")}</em></span><svg><use href="#i-chev"/></svg></button>
      </section>
      <section class="set-list">
        <div class="set-row static"><span class="set-ico"><svg><use href="#i-wallet"/></svg></span><span class="set-txt"><b>${ko ? "야간 모드" : "Night mode"}</b><em>${ko ? "어두운 화면으로 보기" : "Warm dark theme"}</em></span>
          <button type="button" class="switch${dark ? " on" : ""}" id="tripDark" role="switch" aria-checked="${dark}" aria-label="${ko ? "야간 모드" : "Night mode"}"><i></i></button></div>
        <button type="button" class="set-row" id="tripHome"><span class="set-ico">${flagBadge(h.code)}</span><span class="set-txt"><b>${ko ? "내 나라·통화" : "Home country"}</b><em>${esc(h.name[ko ? 0 : 1])} · ${esc(h.cur)}</em></span><svg class="set-chev"><use href="#i-chev"/></svg></button>
        <div class="set-row static"><span class="set-ico"><svg><use href="#i-globe"/></svg></span><span class="set-txt"><b>${ko ? "언어" : "Language"}</b><em>${ko ? "화면 문구와 쇼카드" : "Screen copy and show cards"}</em></span>
          <div class="langsw set-lang"><button data-triplang="ko" class="${state.lang === "ko" ? "on" : ""}">KO</button><button data-triplang="en" class="${state.lang === "en" ? "on" : ""}">EN</button></div></div>
        <button type="button" class="set-row" id="tripSettings"><span class="set-ico"><svg><use href="#i-gear"/></svg></span><span class="set-txt"><b>${ko ? "설정 더 보기" : "More settings"}</b><em>${ko ? "오프라인 저장 · 기준 통화" : "Offline saving, base currency"}</em></span><svg class="set-chev"><use href="#i-chev"/></svg></button>
      </section>
      <p class="set-note">${ko ? `LocalVible v${VER} · 데이터 기준 ${updatedTxt()} · 설정은 이 기기에만 저장됩니다.` : `LocalVible v${VER} · data ${updatedTxt()} · settings stay on this device.`}</p>`;
    const tp0 = $("#tripPlan"); if (tp0) tp0.onclick = () => go("#/trip/plan");
    const tl0 = $("#tripLedger"); if (tl0) tl0.onclick = () => go("#/trip/ledger");
    const tc = $("#tripCheck"); if (tc) tc.onclick = () => openChecklist(slug);
    const tm = $("#tripComm"); if (tm) tm.onclick = () => openCommunity(state.city || "all");
    const tsv = $("#tripSaved"); if (tsv) tsv.onclick = openOffline;
    const th = $("#tripHome"); if (th) th.onclick = openHomeSheet;
    const ts = $("#tripSettings"); if (ts) ts.onclick = openSettings;
    const td = $("#tripDark"); if (td) td.onclick = () => {
      const next = isDark() ? "light" : "dark";
      applyTheme(next); S.setPref("theme", next); renderTrip();
    };
    $("#tripBody").querySelectorAll("[data-triplang]").forEach(b => b.onclick = () => setLang(b.dataset.triplang));
    paintTripPacking(lastSlug);
  }
  const PK_LBL = { essential: ["필수", "Essential"], recommended: ["추천", "Good to have"] };
  const pkKey = (slug, id) => "pk:" + slug + ":" + id;
  async function paintTripPacking(slug) {
    const box = $("#tripPacking"); if (!box) return;
    const ko = state.lang === "ko";
    if (!slug) { box.hidden = true; return; }
    const data = await loadPK120();
    if (!data || !data.cities[slug]) { box.hidden = true; return; }
    if (!box.isConnected || state.view !== "trip") return;
    const items = data.cities[slug].items || [];
    const ess = items.filter(i => i.tier === "essential");
    const rec = items.filter(i => i.tier === "recommended");
    const prefs = S.prefs().chk || {};
    const done = items.filter(i => prefs[pkKey(slug, i.id)]).length;
    const pct = items.length ? Math.round(done / items.length * 100) : 0;
    const meta = (state.list || []).find(c => c.slug === slug) || {};
    const row = (i) => {
      const on = !!prefs[pkKey(slug, i.id)];
      return `<button type="button" class="pk-row${on ? " on" : ""}" data-pk="${esc(i.id)}" aria-pressed="${on}">
        <span class="chk-box"><svg><use href="#i-check"/></svg></span>
        <span class="pk-t"><span class="pk-badge ${i.tier}">${esc(PK_LBL[i.tier] ? PK_LBL[i.tier][ko ? 0 : 1] : i.tier)}</span><b>${esc(ko ? i.ko : (i.en || i.ko))}</b>
        ${(ko ? i.why : (i.why_en || "")) ? `<em>${esc(ko ? i.why : i.why_en)}</em>` : ""}</span></button>`;
    };
    box.hidden = false;
    box.innerHTML = `<div class="pk-head"><span class="tb-ico"><svg><use href="#i-bag"/></svg></span>
        <div class="pk-h-t"><b>${ko ? `${esc(L(meta.name) || "")} 준비물` : `Packing for ${esc(L(meta.name) || "")}`}</b>
          <em>${ko ? `필수 ${ess.length} · 추천 ${rec.length} · ${done}/${items.length} 완료` : `${ess.length} essential · ${rec.length} recommended · ${done}/${items.length} done`}</em></div>
        <span class="tb-pct">${pct}%</span></div>
      <div class="chk-bar thin"><i style="width:${pct}%"></i></div>
      <div class="pk-list">${ess.map(row).join("")}${rec.slice(0, 3).map(row).join("")}</div>
      <button type="button" class="hp-all" id="pkMore">${ko ? `전체 ${items.length}개 보기` : `See all ${items.length}`}<svg><use href="#i-chev"/></svg></button>`;
    box.querySelectorAll("[data-pk]").forEach(b => b.onclick = () => {
      const prefs2 = Object.assign({}, S.prefs().chk || {});
      const k = pkKey(slug, b.dataset.pk);
      if (prefs2[k]) delete prefs2[k]; else prefs2[k] = 1;
      S.setPref("chk", prefs2);
      paintTripPacking(slug);
    });
    const more = $("#pkMore"); if (more) more.onclick = () => openCityPacking(slug);
  }
  async function openCityPacking(slug) {
    const ko = state.lang === "ko";
    const data = await loadPK120();
    if (!data || !data.cities[slug]) return;
    const meta = (state.list || []).find(c => c.slug === slug) || {};
    const items = data.cities[slug].items || [];
    const body = $("#sheetBody");
    const paint = () => {
      const prefs = S.prefs().chk || {};
      const done = items.filter(i => prefs[pkKey(slug, i.id)]).length;
      const pct = items.length ? Math.round(done / items.length * 100) : 0;
      const sec = (tier) => {
        const list = items.filter(i => i.tier === tier);
        if (!list.length) return "";
        return `<div class="pk-sec">${esc(PK_LBL[tier][ko ? 0 : 1])} <b>${list.length}</b></div>${list.map(i => {
          const on = !!prefs[pkKey(slug, i.id)];
          return `<button type="button" class="pk-row${on ? " on" : ""}" data-pk2="${esc(i.id)}" aria-pressed="${on}">
            <span class="chk-box"><svg><use href="#i-check"/></svg></span>
            <span class="pk-t"><span class="pk-badge ${i.tier}">${esc(PK_LBL[i.tier][ko ? 0 : 1])}</span><b>${esc(ko ? i.ko : (i.en || i.ko))}</b>
            ${(ko ? i.why : (i.why_en || "")) ? `<em>${esc(ko ? i.why : i.why_en)}</em>` : ""}</span></button>`;
        }).join("")}`;
      };
      body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:var(--brand)"><svg><use href="#i-bag"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${esc(L(meta.name) || slug)} ${ko ? "준비물" : "packing"}</h2><p>${ko ? `필수 먼저, 추천은 편의 · ${items.length}개` : `${items.length} items`}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
        <div class="chk-progress"><div class="chk-bar"><i style="width:${pct}%"></i></div><span>${done}/${items.length} ${ko ? "완료" : "done"}</span></div>
        ${sec("essential")}${sec("recommended")}
        <p class="chk-note">${ko ? "체크한 항목은 이 기기에 저장됩니다. 입국 규정은 출발 전 공식 사이트에서 한 번 더 확인하세요." : "Ticks stay on this device. Re-check entry rules on the official site before you fly."}</p>
        <button type="button" class="btn-ghost" id="pkCountry">${ko ? "입국·전원·앱 체크리스트" : "Entry, power and apps"}<svg><use href="#i-chev"/></svg></button>`;
      body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
      body.querySelectorAll("[data-pk2]").forEach(b => b.onclick = () => {
        const prefs2 = Object.assign({}, S.prefs().chk || {});
        const k = pkKey(slug, b.dataset.pk2);
        if (prefs2[k]) delete prefs2[k]; else prefs2[k] = 1;
        S.setPref("chk", prefs2);
        paint();
      });
      const pc = $("#pkCountry");
      if (pc) pc.onclick = () => openChecklist(meta.countrySlug || null);
    };
    paint();
    openSheet();
  }

  /* ---------- five-tab bar ---------- */
  function tabItems() {
    const ko = state.lang === "ko";
    return [
      { k: "home", ic: "home", label: ko ? "홈" : "Home" },
      { k: "map", ic: "pin", label: ko ? "지도" : "Map" },
      { k: "tips", ic: "book", label: ko ? "꿀팁" : "Tips" },
      { k: "tools", ic: "tool", label: ko ? "도구" : "Tools" },
      { k: "trip", ic: "bag", label: ko ? "내 여행" : "My trip" },
    ];
  }
  function currentTab() {
    const v = state.view || "home";
    if (v === "spots" || v === "map" || v === "hood") return "map";
    if (v === "tips") return "tips";
    if (v === "tools") return "tools";
    if (v === "trip" || v === "plan" || v === "ledger") return "trip";
    return "home";
  }
  function renderQuickBar() {
    const bar = $("#tabbar"); if (!bar) return;
    const act = currentTab();
    bar.innerHTML = tabItems().map(i => `<button class="tab${i.k === act ? " on" : ""}" data-tab="${i.k}" aria-label="${esc(i.label)}" ${i.k === act ? 'aria-current="page"' : ""}><span class="tab-ico"><svg><use href="#i-${i.ic}"/></svg></span><span class="tab-lbl">${esc(i.label)}</span></button>`).join("");
    bar.querySelectorAll("[data-tab]").forEach(b => b.onclick = () => tabGo(b.dataset.tab));
    // desktop top navigation mirrors the same five destinations
    const nav = $("#gnav");
    if (nav) nav.querySelectorAll("[data-nav]").forEach(a => {
      const on = a.dataset.nav === act;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      a.onclick = (e) => { e.preventDefault(); tabGo(a.dataset.nav); };
    });
  }
  function tabGo(k) {
    if (k === "home") return go("#/");
    if (k === "tools") return go("#/tools");
    if (k === "trip") return go("#/trip");
    const city = state.city || S.prefs().lastCity;
    if (k === "map") return go(city ? "#/c/" + city + "/spots" : "#/map");
    if (k === "tips") {
      if (city && state.list.some(c => c.slug === city)) return go("#/c/" + city + "/tips");
      toast(state.lang === "ko" ? "도시를 먼저 골라 주세요" : "Pick a city first");
      return go("#/");
    }
  }

  function enterCity(slug, fromRoute) {
    if (state.city === slug && fromRoute) return;
    go("#/c/" + slug);
  }

  /* ---------- map ---------- */
  const proj = (lng, lat) => {
    const W = MAP.w, TOP = MAP.top, BOT = MAP.bot;
    const m = (la) => Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, la)) * Math.PI) / 180 / 2));
    return { x: ((lng + 180) / 360) * W, y: ((m(TOP) - m(lat)) / (m(TOP) - m(BOT))) * MAP.h };
  };
  let mk = 1, mx = 0, my = 0, mapAnim = 0, mapPts = [];
  const MAJOR = {
    "new-york": { dx: 0, dy: -13 }, "cancun": { dx: 0, dy: 15 },
    "london": { dx: 0, dy: -15 }, "barcelona": { dx: 0, dy: 17 },
    "dubai": { dx: 10, dy: 4 }, "delhi": { dx: 0, dy: -13 },
    "bangkok": { dx: 0, dy: -13 }, "bali": { dx: 0, dy: 16 }, "tokyo": { dx: -2, dy: -13 },
  };
  // Cities that keep their name on the world map at every zoom (Leaflet view).
  // Chosen for spread, not popularity: one or two per region, so Europe is not a
  // pile of overlapping labels.
  const MAP_MAJORS = {
    "new-york": 1, "los-angeles": 1, "london": 1,
    "dubai": 1, "bangkok": 1, "singapore": 1, "tokyo": 1, "sydney": 1,
  };
  const measureText = (() => {
    const cv = document.createElement("canvas"), ctx = cv.getContext("2d"), cache = new Map();
    return (txt, fs) => {
      const key = fs.toFixed(1) + "|" + txt;
      let v = cache.get(key);
      if (v == null) { ctx.font = `800 ${fs}px "Noto Sans KR","Noto Sans Thai",system-ui,sans-serif`; v = ctx.measureText(txt).width; cache.set(key, v); }
      return v;
    };
  })();
  const reduceMotion = () => !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function renderMap(keepView, animate) {
    if (!state.list) return;
    const hint = $("#mapHint"); if (hint) hint.textContent = t("mapHint");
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
        `<text class="pin-label${major ? " major" : ""}" data-dx="${major ? major.dx : 0}" data-dy="${major ? major.dy : -13}" text-anchor="middle">${esc(L(c.name))}</text>`;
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
    if (state.region === "all" || list.length < 2) return { k: 1, x: MAP.w / 2 - cx, y: MAP.h / 2 - cy };
    const bw = Math.max(maxX - minX, 24), bh = Math.max(maxY - minY, 24);
    const padX = Math.min(56, w * 0.08), padY = Math.min(42, h * 0.11);
    let k = Math.min((w - padX * 2) / (bw * sc), (h - padY * 2) / (bh * sc));
    k = Math.max(1, Math.min(k, 7));
    return { k, x: MAP.w / 2 - cx * k, y: MAP.h / 2 - cy * k };
  }
  function fitRegion(list, animate) {
    if (!list || !list.length) return;
    const from = { k: mk, x: mx, y: my };
    const tg = regionTarget(list);
    mk = tg.k; mx = tg.x; my = tg.y; clampMap();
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
      mk = from.k + (to.k - from.k) * e; mx = from.x + (to.x - from.x) * e; my = from.y + (to.y - from.y) * e;
      applyMap(); mapAnim = p < 1 ? requestAnimationFrame(step) : 0;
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
    const narrow = rect.width < 560;
    const fs = rect.width >= 900 ? 10.5 : (narrow ? 9 : 9.6);
    const showLabels = mk >= 1.35;
    const dotR = 4.4 / s, haloR = 10 / s, hitR = 16 / s;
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
    const groups = [];
    mapPts.forEach(p => {
      let best = null, bd = narrow ? 30 : 26;
      groups.forEach(gr => { const d = Math.hypot(gr.cx - p.sx, gr.cy - p.sy); if (d < bd) { bd = d; best = gr; } });
      if (!best) { best = { members: [], cx: p.sx, cy: p.sy }; groups.push(best); }
      best.members.push(p);
      best.cx = best.members.reduce((a, m) => a + m.sx, 0) / best.members.length;
      best.cy = best.members.reduce((a, m) => a + m.sy, 0) / best.members.length;
    });
    mapPts.forEach(p => { p.group = groups.find(gr => gr.members.indexOf(p) >= 0); });
    mapPts.forEach(p => p.g.classList.toggle("in-group", p.group.members.length > 1));
    mapPts.forEach(p => {
      const c = state.list.find(x => x.slug === p.slug);
      if (!c) return;
      p.g.style.pointerEvents = "all";
      p.g.style.cursor = "pointer";
      p.g.onclick = (ev) => {
        ev.stopPropagation();
        if (dragMoved) return;
        onPinTap(c);
      };
    });

    // cluster badges replace overlapping labels on narrow screens
    const cl = $("#clusterLabels"); if (cl) cl.innerHTML = "";
    if (narrow) {
      groups.filter(gr => gr.members.length > 1).forEach(gr => {
        const u = toUser(geo, gr.cx, gr.cy);
        const gEl = document.createElementNS("http://www.w3.org/2000/svg", "g");
        gEl.setAttribute("class", "cluster-badge");
        gEl.setAttribute("transform", `translate(${u.x} ${u.y})`);
        gEl.innerHTML = `<circle class="cb-ring" r="${13 / s}"/><circle cx="0" cy="0" r="${13 / s}" fill="#fff" opacity=".9"/><text class="cb-t" y="${1 / s}" font-size="${11 / s}">${gr.members.length}</text>`;
        gEl.style.pointerEvents = "all"; gEl.style.cursor = "pointer";
        gEl.addEventListener("click", (ev) => { ev.stopPropagation(); if (dragMoved) return; openClusterSheet(clusterRows(gr)); });
        cl.appendChild(gEl);
      });
    }

    const placed = [];
    const queryW = Math.min(240, rect.width * 0.42);
    const order = mapPts.slice().sort((a, b) => (b.major - a.major) || (a.sx - b.sx));
    order.forEach(p => {
      const lab = p.label;
      const inCluster = p.group.members.length > 1;
      let show = p.major ? true : showLabels;
      if (inCluster) show = false;
      if (narrow && !p.major && show) show = showLabels && mk > 2.0;
      let box = null;
      if (show) {
        const txt = lab.textContent;
        let w = measureText(txt, fs) + 3;
        w = Math.min(w, queryW);
        const h = fs + 3;
        const base = [+lab.dataset.dx || 0, +lab.dataset.dy || -13];
        const cands = [base, [0, -13], [0, 15], [0, -24], [0, 26], [0, -35], [0, 37], [18, -5], [-18, -5], [18, 10], [-18, 10], [24, -16], [-24, -16]];
        for (const [dx, dy] of cands) {
          const cxp = p.sx + dx, cyp = p.sy + dy;
          const b = { x: cxp - w / 2, y: cyp - h / 2, w, h };
          if (b.x < 2 || b.y < 2 || b.x + b.w > rect.width - 2 || b.y + b.h > rect.height - 2) continue;
          if (placed.some(o => b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h)) continue;
          if (mapPts.some(o => o !== p && o.group === p.group ? false : Math.abs(o.sx - cxp) < w / 2 + 4 && Math.abs(o.sy - cyp) < h / 2 + 4)) continue;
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
    const pw = Math.min(300, wrap.width - 20);
    pop.style.width = pw + "px";
    const ph = pop.offsetHeight || 190;
    pop.style.left = Math.max(6, Math.min(wrap.width - pw - 6, sx - pw / 2)) + "px";
    pop.style.top = Math.max(6, Math.min(wrap.height - ph - 6, sy - 12)) + "px";
  }
  function hideMapPop() { const pop = $("#mapPop"); if (pop) { pop.hidden = true; pop.innerHTML = ""; } }

  function onPinTap(c) {
    const p = mapPts.find(x => x.slug === c.slug);
    if (!p) return;
    if (p.group && p.group.members.length > 1) openClusterSheet(clusterRows(p.group)); else openPop(c, p);
  }
  function clusterRows(group) {
    return group.members.map(m => state.list.find(c => c.slug === m.slug)).filter(Boolean)
      .sort((a, b) => (b.count || 0) - (a.count || 0));
  }
  const clusterRow = (c) => `<button class="pop-city" data-slug="${c.slug}">
        <span class="pop-dot" style="background:${c.accent}"></span>
        <span class="pc-n">${esc(L(c.name))}</span>
        <span class="pc-en">${esc(L(c.country))} · ${c.count} ${t("items")}</span>
        <svg><use href="#i-chev"/></svg></button>`;

  function openClusterSheet(rows) {
    const body = $("#sheetBody");
    body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#38bdf8"><svg><use href="#i-pin"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${esc(t("popular"))}</h2><p>${esc(t("pickTitle"))}</p></div><button class="iconbtn" data-close aria-label="닫기"><svg><use href="#i-close"/></svg></button></div>
      <div class="pop-list sheet-cities">${rows.map(clusterRow).join("")}</div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    body.querySelectorAll(".pop-city").forEach(b => b.onclick = () => { closeSheet(); enterCity(b.dataset.slug); });
  }

  function openPop(c, p) {
    const pop = $("#mapPop");
    const top = (c.m || []).map(m => {
      const [lo, hi] = m.f;
      const txt = lo === hi ? money(lo, c.sym, c.cur) : c.sym + shortNum(lo, c.cur) + "–" + shortNum(hi, c.cur);
      return `<div class="pop-row"><span>${esc(L(m.n))}</span><b>${esc(txt)}</b></div>`;
    }).join("");
    pop.innerHTML = `<button class="pop-x" aria-label="close">✕</button>
      <div class="pop-head"><span class="pop-dot" style="background:${c.accent}"></span><b>${esc(L(c.name))}</b><span class="pop-en">${esc(L(c.country))} · ${c.count} ${t("items")}</span></div>
      <div class="pop-rows">${top}</div>
      <button class="btn-primary pop-go">${esc(L(c.name))} ${esc(t("open"))} →</button>`;
    pop.hidden = false;
    pop.querySelector(".pop-x").onclick = hideMapPop;
    pop.querySelector(".pop-go").onclick = () => enterCity(c.slug);
    placePop(pop, p.sx, p.sy);
  }

  /* ---------- gear / affiliate ---------- */
  const AFF = {
    klookJp: "https://klook.tpx.lt/1FhZbdV5", klookSeoul: "https://klook.tpx.lt/1avlmvgp", klookArex: "https://klook.tpx.lt/nbcbqUtZ",
    airalo: "https://airalo.tpx.lt/I7dA5Avp",
    amazon: (asin) => "https://www.amazon.com/dp/" + asin + "?tag=worldlifepedi-20",
  };
  // 쿠팡 파트너스(AF4884356) 상품 단축 링크 · 2026-11-30 실측 가격·평점
  const KR_GEAR = [
    { id: "belt", n: "트래블라이트 해킹방지 복대여권지갑", d: "가방 대신 허리에 — 옷 안에 여권·현금", p: "7,550원", r: "★4.5 (1,136)", img: "img/kr-belt.jpg", u: "https://link.coupang.com/a/i6ibsO2wCq" },
    { id: "wrist", n: "지가드 도난방지 강화 폰 스트랩", d: "손목에 걸어 문 닫힐 때 낚아채기 방지", p: "13,800원", r: "★4.8 (2,153)", img: "img/kr-wrist.jpg", u: "https://link.coupang.com/a/i6idn0RyV2" },
    { id: "sling", n: "니즈솔브 잠금 방수 크로스백", d: "잠금 지퍼·앞으로 메는 슬링백", p: "13,890원", r: "★4.5 (2,343)", img: "img/kr-sling.png", u: "https://link.coupang.com/a/i6iia0BsAe" },
  ];
  function gearCard(p, compact) {
    const kr = state.home === "KR" && state.lang === "ko";
    if (kr) {
      const g = KR_GEAR.find(x => x.id === p) || KR_GEAR[0];
      return `<a class="gear-card" href="${g.u}" target="_blank" rel="sponsored noopener noreferrer">
        <img class="gear-img" src="${g.img}" alt="${esc(g.n)}" loading="lazy" width="62" height="62">
        <span class="gear-body"><span class="gear-brand">Coupang</span><b>${esc(g.n)}</b><em>${esc(g.d)}</em><span class="gear-meta"><span class="gear-price">${esc(g.p)}</span><span class="gear-rate">${esc(g.r)}</span></span></span>
        <span class="gear-cta coupang">${t("coupangSee")} →</span></a>`;
    }
    const m = M.products.find(x => x.id === p) || M.products[0];
    return `<a class="gear-card" href="${AFF.amazon(m.asin)}" target="_blank" rel="sponsored noopener noreferrer">
      <img class="gear-img" src="${m.img}" alt="${esc(m.name[1])}" loading="lazy" width="62" height="62">
      <span class="gear-body"><span class="gear-brand">Amazon</span><b>${esc(state.lang === "ko" ? m.name[0] : m.name[1])}</b><em>${esc(state.lang === "ko" ? m.why[0] : m.why[1])}</em><span class="gear-meta"><span class="gear-price">$${m.price}</span><span class="gear-rate">★${m.rating} (${m.reviews.toLocaleString("en-US")})</span></span></span>
      <span class="gear-cta">${t("amazonSee")} →</span></a>`;
  }

  /* ---------- city ---------- */
  let renderedSlug = null, navSeq = 0;
  // v9: enterCity lives in the v9 navigation block above

  function renderWarn(city) {
    const box = $("#cityWarn"); if (!box) return;
    const txt = L(city && city.warn) || "";
    if (!txt) { box.hidden = true; box.innerHTML = ""; return; }
    box.hidden = false;
    box.classList.toggle("open", !!state.warnOpen);
    box.innerHTML = `<svg><use href="#i-alert"/></svg><span class="cw-txt">${esc(txt)}</span><button type="button" class="cw-more" aria-expanded="${!!state.warnOpen}">${esc(state.warnOpen ? t("warnLess") : t("warnMore"))}<svg><use href="#i-chev"/></svg></button>`;
    const toggle = () => { state.warnOpen = !state.warnOpen; renderWarn(city); };
    box.onclick = toggle;
  }

  function renderMetrics(meta, compact) {
    if (!meta.m || !meta.m.length) return "";
    const h = homeC();
    return meta.m.map(m => {
      const label = (m.n && L(m.n)) || t("metric" + m.k.charAt(0).toUpperCase() + m.k.slice(1));
      const [lo, hi] = m.f;
      const local = lo === hi ? money(lo, meta.sym, meta.cur) : meta.sym + shortNum(lo, meta.cur) + "–" + shortNum(hi, meta.cur);
      const hv = homeAmtRange(lo, hi, meta.cur);
      return `<div class="city-metric"><span>${esc(label)}</span><b>${esc(local)}</b><em>${esc(hv)}</em></div>`;
    }).join("");
  }

  const loadingPacks = {};      // one request per city even when two routes race
  async function loadCity(slug) {
    if (state.packs[slug]) return state.packs[slug];
    if (loadingPacks[slug]) return loadingPacks[slug];
    loadingPacks[slug] = (async () => {
      const ctl = (typeof AbortController !== "undefined") ? new AbortController() : null;
      // Offline, fetch can hang instead of rejecting — the prices screen sat on
      // “불러오는 중…” forever with no way out. 8s, then the cache or a message.
      const tm = ctl ? setTimeout(() => ctl.abort(), 8000) : null;
      try {
        const r = await fetch("packs/" + slug + ".json", { cache: "no-cache", signal: ctl ? ctl.signal : undefined });
        if (!r.ok) throw new Error("http");
        const d = await r.json(); state.packs[slug] = d; S.setPack(slug, d); return d;
      } catch (e) {
        const c = S.pack(slug);
        if (c) { state.packs[slug] = c; return c; }
        throw e;
      } finally { if (tm) clearTimeout(tm); delete loadingPacks[slug]; }
    })();
    return loadingPacks[slug];
  }
  // v8.0.1: a saved report is stored under the city slug and the pack can later
  // carry the same row (or keep it saved twice) — list and count each item once.
  function myItems() {
    if (!state.city) return [];
    const pack = state.packs[state.city] || S.pack(state.city);
    const seen = new Set(((pack && pack.items) || []).map(i => i && i.id).filter(Boolean));
    const out = [];
    for (const m of S.myItems(state.city)) {
      const it = m && m.item ? m.item : m;
      if (!it || !it.id || seen.has(it.id)) continue;
      seen.add(it.id);
      out.push(m && m.item ? m : { item: it });
    }
    return out;
  }
  // A documented tout / extra ask (the note field) is what the 🚨 filter is for.
  // The data never sets a bare `scam` flag, so the chip used to filter to nothing.
  function isScam(it) { return !!(it && (it.scam || it.tout || (it.note && it.note.length))); }

  function renderFoot() {
    const el = $("#appFoot");
    if (!el) return;
    const ko = state.lang === "ko";
    const base = ko ? "ko/" : "en/";
    el.innerHTML = ko
      ? `<nav class="foot-links" aria-label="사이트 안내"><a href="about.html">소개</a><a href="contact.html">문의</a><a href="privacy.html">개인정보</a><a href="terms.html">이용약관</a><a href="${base}methodology/">데이터 기준</a><a href="${base}affiliate/">제휴 고지</a></nav>
         <p><b>LocalVible</b> 현지 여행 바이블 · 데이터 기준 2026-12-01 · 회원가입 없이 쓰고, 입력한 값은 이 기기에만 저장됩니다.</p>
         <p>환율은 <a href="https://open.er-api.com" target="_blank" rel="noopener noreferrer">open.er-api.com</a>의 공개 환율을 씁니다. 가격은 공개 요금표·현지 물가 자료를 교차한 범위이며 현장에서 달라질 수 있습니다.</p>
         <p>이 사이트는 Google AdSense 광고를 게재할 수 있으며, 광고 쿠키는 <a href="privacy.html">개인정보처리방침</a> 5장에서 안내합니다. 쿠팡 파트너스 활동의 일환으로 일정액의 수수료를 제공받습니다. Amazon Associate로서 해당 구매에서 수수료를 받습니다.</p>`
      : `<nav class="foot-links" aria-label="Site"><a href="about.html">About</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="${base}methodology/">How the data works</a><a href="${base}affiliate/">Affiliate notice</a></nav>
         <p><b>LocalVible</b> — The Local Travel Bible · data as of 2026-12-01 · No account, and what you type stays on this device.</p>
         <p>Rates come from the public <a href="https://open.er-api.com" target="_blank" rel="noopener noreferrer">open.er-api.com</a> feed. Prices are ranges cross-checked against public tariffs and local price data and can differ on the ground.</p>
         <p>This site may show Google AdSense ads; advertising cookies are described in section 5 of the <a href="privacy.html">privacy policy</a>. We take part in the Coupang Partners programme and the Amazon Associates programme and may earn a commission on qualifying purchases.</p>`;
  }

  // v9: kept for legacy call sites; the active view repaints itself
  function renderCity() { rerenderCurrent(); }
  function renderGuide(box, city) {
    const g = city.guide || {};
    const rows = [["air", "🛬"], ["tip", "🍽️"], ["cash", "💳"], ["fx", "💱"], ["trap", "⚠️"]]
      .filter(([k]) => g[k]);
    if (!box || !box.nodeType) return;
    if (!rows.length) { box.hidden = true; return; }
    box.hidden = false;
    const open = !!state.guideOpen;
    const shown = open ? rows : rows.slice(0, 3);
    box.innerHTML = `<h2>${esc(t("cityGuide"))}</h2><div class="guide-rows">${shown.map(([k, em]) => `
      <div class="guide-row"><span class="gr-ico">${em}</span><div><b>${esc(t("g" + k.charAt(0).toUpperCase() + k.slice(1)))}</b><p>${esc(L(g[k]))}</p></div></div>`).join("")}</div>
      ${rows.length > 3 ? `<button class="guide-toggle" id="guideToggle">${open ? t("guideHide") : t("guideShow")} <svg><use href="#i-chev"/></svg></button>` : ""}`;
    const gt = box.querySelector("#guideToggle"); if (gt) gt.onclick = () => { state.guideOpen = !open; renderGuide(box, city); };
  }

  function renderChips(city) {
    const box = $("#catChips"); if (!box) return;
    const mine = myItems().map(m => m.item);
    const all = city.items.concat(mine);
    const rows = [{ k: "all", n: all.length }].concat(CATS.map(c => ({ k: c, n: all.filter(i => i.c === c).length })).filter(x => x.n));
    box.innerHTML = rows.map(({ k }) => {
      const on = k === "all" ? state.cat === "all" : (state.cat === k && !state.scamOnly);
      const ic = k === "all" ? "book" : CAT_META[k].ic;
      return `<button type="button" class="cat-tab${on ? " on" : ""}" role="tab" aria-selected="${on}" data-cat="${k}"><span class="ct-i"><svg><use href="#i-${ic}"/></svg></span><span class="ct-l">${esc(t("catShort")[k])}</span></button>`;
    }).join("");
    box.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => {
      const id = b.dataset.cat;
      // tapping the tab that is already on goes back to the city index
      state.cat = (id === "all" || (state.cat === id && !state.scamOnly)) ? "all" : id;
      state.scene = "all"; state.sub = "all"; state.scamOnly = false;
      renderChips(city); renderBody(city); renderQuickBar(); scrollToList();
    });
  }

  /* ---------- v8.0: 상황별 프리셋 ---------- */
  // Four standing situations a traveller actually stops at. Each one filters the
  // list to the rows you need, and keeps the matching scam line in view.
  const SCENES = {
    arrival: {
      key: "sceneArrival", scamIdx: 0, showTab: "help", action: "show", emoji: "i-plane",
      match: (it) => it.c === "taxi" || /공합|airport|메트로|metro|철도|rail|셔틀|shuttle|유심|sim/i.test((it.n[0] || "") + " " + (it.n[1] || "")),
    },
    market: {
      key: "sceneMarket", scamIdx: 1, showTab: "order", action: "show", emoji: "i-bag",
      match: (it) => it.c === "fruit" || it.c === "gift" || (!it.fixed && it.ng !== 0),
    },
    dining: {
      key: "sceneDining", scamIdx: 2, showTab: "order", action: "show", emoji: "i-food",
      match: (it) => it.c === "dining",
    },
    pay: {
      key: "scenePay", scamIdx: 0, showTab: "help", action: "card", emoji: "i-card",
      match: (it) => it.c === "mart" || /환전|atm|카드|현금|cash|card/i.test((it.n[0] || "") + " " + (it.n[1] || "") + " " + ((it.tp && it.tp[0]) || "")),
    },
  };
  const SCENE_KEYS = ["arrival", "market", "dining", "pay"];
  function sceneLabel(k) { return SCENES[k] ? t(SCENES[k].key) : t("all"); }
  function sceneShort(k) { return (t("sceneShort") && t("sceneShort")[k]) || sceneLabel(k); }
  function renderSceneStrip(city) {
    const row = document.createElement("div"); row.className = "scene-row";
    row.innerHTML = SCENE_KEYS.map(k => `<button type="button" class="scene-tile" data-scene="${k}"><span class="st-ico"><svg><use href="#${SCENES[k].emoji}"/></svg></span><span>${esc(sceneShort(k))}</span></button>`).join("");
    row.querySelectorAll("[data-scene]").forEach(b => b.onclick = () => {
      state.scene = b.dataset.scene; state.cat = "all"; state.sub = "all"; state.scamOnly = false;
      renderChips(city);
      renderBody(city);
      scrollToList();
    });
    return row;
  }
  function sceneBanner(city) {
    const sc = SCENES[state.scene];
    if (!sc) return null;
    const methods = (city.safety && city.safety.methods) || [];
    const m = methods[sc.scamIdx] || methods[0];
    const el = document.createElement("div");
    el.className = "scene-banner";
    const title = m ? L(m.t) : (state.lang === "ko" ? "현장 주의사항 확인" : "Check local caution");
    const tip = m ? L(m.f) : "";
    const btnLbl = sc.action === "card" ? t("sceneCardCheck") : t("sceneShowCard");
    el.innerHTML = `<div><b>${esc(title)}</b><span>${esc(tip)}</span></div><button type="button" id="sceneActBtn">${esc(btnLbl)}</button>`;
    const b = el.querySelector("#sceneActBtn");
    if (b) b.onclick = () => { if (sc.action === "card") openCard(city, false); else openShowcards(city, sc.showTab); };
    return el;
  }

  /* ---------- sub-categories: only where the data carries a real axis ---------- */
  // Dining rows carry a venue (street / local / tourist) and often say cafe, bar or
  // chain in their own subtitle; mart rows carry `sc` on the older rows and a product
  // name on every row. Nothing is invented for transport, fruit, gifts or tickets.
  const DINE_ORDER = ["local", "street", "cafe", "bar", "tourist", "chain"];
  const DINE_L = {
    street: ["길거리·노점", "Street"], local: ["로컬 식당", "Local"],
    cafe: ["카페·디저트", "Café"], bar: ["바·펍", "Bar"],
    tourist: ["관광지 식당", "Tourist"], chain: ["체인점", "Chain"],
  };
  const DINE_RULES = [
    ["cafe", /카페|커피|디저트|베이커리|찾집|티하우스|빙수|cafe|coffee|dessert|bakery|tea house/i],
    ["bar", /(^|[^가-힣])바([^가-힣]|$)|펍|주점|이자카야|pub|izakaya/i],
    ["chain", /체인|프랜차이즈|chain|맥도날드|스타벅스|코카/i],
    ["tourist", /관광지|루프탑|스카이라운지|전망대|호텔|리조트|tourist|rooftop|sky ?bar|hotel/i],
    ["street", /길거리|노점|야시장|시장|street|stall|night market|market/i],
  ];
  const MART_ORDER = ["convenience", "drink", "dairy", "meat", "veg", "staple", "pantry", "daily", "pharmacy", "etc"];
  const MART_L = {
    convenience: ["간편식·도시락", "Ready meals"], drink: ["음료·주류", "Drinks"],
    dairy: ["유제품·계란", "Dairy & eggs"], meat: ["정육·수산", "Meat & fish"],
    veg: ["채소·과일", "Produce"], staple: ["쌀·면·빵", "Rice & bread"],
    pantry: ["조미료·생필", "Pantry"], daily: ["생활용품", "Household"],
    pharmacy: ["약·위생", "Pharmacy"], etc: ["기타", "Other"],
  };
  const MART_ALIAS = { produce: "veg", snack: "drink", household: "daily", alcohol: "drink" };
  const MART_RULES = [
    ["convenience", /도시락|김밥|삼각|샌드위치|컵라면|즉석|lunch box|bento|onigiri|sandwich|cup noodle/i],
    ["dairy", /우유|치즈|요거트|요구르트|버터|계란|달걀|milk|cheese|yogurt|butter|egg/i],
    ["meat", /돼지|소고기|닭|생선|새우|오징어|참치|고기|pork|beef|chicken|fish|shrimp|squid|tuna/i],
    ["veg", /바나나|망고|사과|오렌지|레몬|토마토|양파|감자|마늘|채소|과일|상추|banana|mango|apple|orange|lemon|tomato|onion|potato|garlic|fruit|veg|lettuce/i],
    ["staple", /쌀|라면|국수|면|빵|식빵|떡|rice|noodle|bread|pasta|flour/i],
    ["pantry", /소스|간장|기름|설탕|소금|향신료|식초|sauce|soy|oil|sugar|salt|spice|vinegar/i],
    ["daily", /휴지|세제|샴푸|치약|비누|수건|생활|tissue|detergent|shampoo|toothpaste|soap|towel/i],
    ["pharmacy", /약|밴드|연고|진통|해열|medicine|pharmacy|bandage|pain|fever|plaster/i],
    ["drink", /물|생수|음료|주스|콜라|사이다|커피|맥주|와인|소주|water|drink|juice|cola|soda|coffee|beer|wine|tea/i],
  ];
  function martKey(it) {
    if (it.sc) { const k = MART_ALIAS[it.sc] || it.sc; return MART_L[k] ? k : "etc"; }
    const s = ((it.n && it.n.join(" ")) || "") + " " + ((it.s && it.s.join(" ")) || "");
    const hit = MART_RULES.find(([, re]) => re.test(s));
    return hit ? hit[0] : "etc";
  }
  function dineKey(it) {
    // `vl` is the curated venue (street / local / tourist); it wins over words in the
    // place description, which produced false hits such as "back-street shops" → street.
    const s = ((it.n && it.n.join(" ")) || "") + " " + ((it.s && it.s.join(" ")) || "");
    for (const [k, re] of DINE_RULES) {
      if (k === "street" || k === "tourist") continue;
      if (re.test(s)) return k;
    }
    if (it.vl === "street" || it.vl === "local" || it.vl === "tourist") return it.vl;
    for (const [k, re] of DINE_RULES) {
      if (k !== "street" && k !== "tourist") continue;
      if (re.test(s)) return k;
    }
    return "local";
  }
  function subKey(it) {
    if (it.c === "mart") return martKey(it);
    if (it.c === "dining") return dineKey(it);
    return "";
  }
  function subGroups(city) {
    const cat = state.cat;
    if (cat !== "dining" && cat !== "mart") return [];
    const items = city.items.concat(myItems().map(m => m.item)).filter(i => i.c === cat);
    if (items.length < 8) return [];
    const counts = {};
    items.forEach(i => { const k = subKey(i); if (k) counts[k] = (counts[k] || 0) + 1; });
    const order = cat === "mart" ? MART_ORDER : DINE_ORDER;
    const labels = cat === "mart" ? MART_L : DINE_L;
    const groups = order.filter(k => counts[k] && k !== "etc").map(k => ({ k, n: counts[k], label: (labels[k] || [k, k])[state.lang === "ko" ? 0 : 1] }));
    // a single group is not a choice — leave the chips out
    return groups.length > 1 ? groups : [];
  }
  function subChips(city) {
    const groups = subGroups(city);
    if (!groups.length) return null;
    const row = document.createElement("div"); row.className = "sub-chips";
    const total = city.items.concat(myItems().map(m => m.item)).filter(i => i.c === state.cat).length;
    const mk = (k, label, n) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sub-chip" + (state.sub === k ? " on" : "");
      b.innerHTML = `${esc(label)}<span class="cn">${n}</span>`;
      b.onclick = () => { state.sub = k; renderBody(city); scrollToList(); };
      row.appendChild(b);
    };
    mk("all", t("subAll"), total);
    groups.forEach(g => mk(g.k, g.label, g.n));
    return row;
  }

  function scrollToList() {
    const sticky = $("#citySticky"); if (!sticky) return;
    const y = sticky.getBoundingClientRect().top + window.scrollY - 8;
    if (window.scrollY > y + 4) window.scrollTo({ top: y, behavior: reduceMotion() ? "auto" : "smooth" });
  }
  function catLabel(c) {
    const ko = { taxi: "택시·교통", fruit: "과일·시장", dining: "먹거리·식당", gift: "기념품·특산품", ticket: "마사지·투어·입장권", mart: "편의점·마트" };
    const en = { taxi: "Transport", fruit: "Fruit & produce", dining: "Food & dining", gift: "Souvenirs", ticket: "Massage, tours & tickets", mart: "Stores & marts" };
    return (state.lang === "ko" ? ko : en)[c];
  }
  const DINE_SHORT = { street: ["길거리", "Street"], local: ["로컬", "Local"], cafe: ["카페", "Café"], bar: ["바", "Bar"], tourist: ["관광지", "Tourist"], chain: ["체인", "Chain"] };
  function dineLabelShort(k) { const x = DINE_SHORT[k]; return x ? x[state.lang === "ko" ? 0 : 1] : ""; }
  function venueLabel(v) { const x = VENUE[v]; return x ? (state.lang === "ko" ? x[0] : x[1]) : ""; }

  function renderHomeBar() {
    const h = homeC();
    const el = $("#homeBar"); if (!el) return;
    const b = h.base || {};
    const parts = [];
    const bm = b.bigmac != null ? b.bigmac : b.coffee;
    if (bm != null) parts.push(`${t("baseBigmac")} ${h.sym}${fmtNum(bm, h.cur)}`);
    if (b.meal) parts.push(`${t("baseMeal")} ${h.sym}${fmtNum(b.meal, h.cur)}`);
    if (b.transfer) parts.push(`${t("baseAirport")} ${h.sym}${fmtNum(b.transfer, h.cur)}`);
    // v7.5: one quiet line under the metrics instead of a card at the top — the
    // first price rows have to clear the floating bar on a 375x812 screen.
    // v8.0.1: one stamp instead of a separate 칩 — "서울 기준 · 실시간" keeps the line
    // on a single row at 375px, so the values are read once, not in two places.
    const stamp = state.fxLive ? `<span class="hb-now">·&nbsp;${esc(t("hbLive"))}</span>` : "";
    el.innerHTML = `${flagBadge(h.code)}<b class="hb-t">${esc(h.short[state.lang === "ko" ? 0 : 1])} ${esc(t("baseLine"))}${stamp}</b><span class="hb-v">${esc(parts.join(" · "))}</span><span class="hb-edit">${esc(t("hbEdit"))}</span>`;
    // 375px is the target: drop the last baseline instead of showing a cut price
    const v = el.querySelector(".hb-v");
    while (v && parts.length > 1 && v.scrollWidth > v.clientWidth + 1) { parts.pop(); v.textContent = parts.join(" · "); }
    el.onclick = openHomeSheet;
  }

  // Flags as a two-letter badge: the emoji flag falls back to a boxed "KR" on
  // Android, Windows and headless Chrome, which is exactly the look we cannot ship.
  function flagBadge(code) { return `<i class="cflag" aria-hidden="true">${esc(String(code || "").toUpperCase())}</i>`; }
  function syncHomePill() {
    const h = homeC();
    const f = $("#homeFlag"); if (f) f.outerHTML = `<span id="homeFlag">${flagBadge(h.code)}</span>`;
    const c = $("#homeCur"); if (c) c.textContent = h.cur;
    ["cityTop", "pricesTop", "tipsTop", "spotsTop"].forEach(k => {
      const fl = $("#" + k + "Flag");
      if (fl) fl.outerHTML = `<span id="${k}Flag">${flagBadge(h.code)}</span>`;
      const cu = $("#" + k + "Cur");
      if (cu) cu.textContent = h.cur;
    });
  }

  function visibleItems(city) {
    // My own items go through the same category / search / scam filters as the pack,
    // so a search never lists an item the words do not match.
    let arr = city.items.concat(myItems().map(m => m.item));
    if (state.cat !== "all") arr = arr.filter(i => i.c === state.cat);
    if (state.sub !== "all") arr = arr.filter(i => subKey(i) === state.sub);
    if (state.scene !== "all" && SCENES[state.scene]) arr = arr.filter(SCENES[state.scene].match);
    if (state.q.trim()) {
      const toks = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      arr = arr.filter(i => {
        const hay = [i.n, i.s, i.tg, i.tp].map(x => Array.isArray(x) ? x.join(" ") : (x || "")).join(" ").toLowerCase();
        return toks.every(tk => hay.includes(tk));
      });
    }
    if (state.scamOnly) {
      arr = arr.filter(isScam);
      // an overcharge digest across the city should not open as a taxi list:
      // take one row per category in turn
      if (state.cat === "all" && state.scene === "all") {
        const buckets = CATS.map(c => arr.filter(i => i.c === c));
        const mixed = [];
        let more = true;
        for (let idx = 0; more; idx++) {
          more = false;
          buckets.forEach(b => { if (b[idx]) { mixed.push(b[idx]); more = true; } });
        }
        arr = mixed;
      }
    }
    sortList(arr);
    return arr;
  }

  const DINE_RANK = { local: 0, street: 1, cafe: 2, bar: 3, tourist: 4, chain: 5 };
  const MART_RANK = { convenience: 0, drink: 1, dairy: 2, meat: 3, veg: 4, staple: 5, pantry: 6, daily: 7, pharmacy: 8, etc: 9 };
  // Bangkok's taxi list opened on a ฿3,800 Ko Chang transfer; a traveller wants the
  // airport and city rides first, then passes, ferries and long-distance charters.
  function taxiRank(i) {
    const n = L(i.n) + " " + L(i.s);
    if (/공항|airport/i.test(n)) return 0;
    if (/BTS|MRT|메트로|지하철|버스|철도|기차|트램|시내|도심|metro|subway|bus|rail|tram|city|downtown/i.test(n)) return 1;
    if (/렌터카|렌트|패스|카드|rental|pass/i.test(n)) return 2;
    if (/선착장|페리|보트|ferry|boat|pier|port/i.test(n)) return 3;
    return 4;
  }
  // v8.3: dining, mart and taxi rows are grouped by everyday use, then by price, so
  // the first screen reads as a price spectrum instead of the pack's insertion order.
  // Other categories keep the data order.
  function sortList(arr) {
    if (state.cat !== "dining" && state.cat !== "mart" && state.cat !== "taxi") return;
    const rank = (i) => state.cat === "dining" ? (DINE_RANK[dineKey(i)] ?? 9)
      : state.cat === "taxi" ? taxiRank(i) : (MART_RANK[martKey(i)] ?? 9);
    // per-group median: the first row of "로컬 식당" should be a typical local meal,
    // not the cheapest skewer or the most expensive tasting menu
    const groups = {};
    arr.forEach(i => { const r = rank(i); (groups[r] = groups[r] || []).push(mid(i.f)); });
    const med = {};
    Object.keys(groups).forEach(r => {
      const xs = groups[r].sort((a, b) => a - b);
      med[r] = xs[Math.floor(xs.length / 2)];
    });
    arr.sort((a, b) =>
      ((b.top === 1) - (a.top === 1)) ||
      (rank(a) - rank(b)) ||
      (Math.abs(mid(a.f) - med[rank(a)]) - Math.abs(mid(b.f) - med[rank(b)])) ||
      (mid(a.f) - mid(b.f)) ||
      L(a.n).localeCompare(L(b.n), state.lang === "ko" ? "ko" : "en"));
  }

  function listHead(label, n) {
    const head = document.createElement("div"); head.className = "list-head";
    head.innerHTML = `<b>${esc(label)}</b><span>${n}${state.lang === "ko" ? "개" : " items"}</span>`;
    return head;
  }
  function filterBar(city, kind, n) {
    const el = document.createElement("div"); el.className = "filter-bar";
    const label = kind === "scene" ? sceneLabel(state.scene) : t("scamOnly");
    el.innerHTML = `<b>${esc(label)}</b><span class="fb-n">${n}${state.lang === "ko" ? "개" : ""}</span><button type="button" class="fb-x">${esc(t("filterClear"))} ✕</button>`;
    el.querySelector(".fb-x").onclick = () => { state.scene = "all"; state.scamOnly = false; renderBody(city); };
    return el;
  }

  // The tile's example: a TOP row wins, a core everyday item gets a boost, and a
  // niche gadget or a top-15% price is pushed out, so "편의점·마트" opens on water
  // instead of a power bank. Ties go to the cheaper, then the shorter name.
  const TILE_SPECIAL = /보조배터리|충전기|케이블|어댑터|멀티탭|이어폰|우산|타워|파티|크루즈|라운지|스카이라|프리미엄|장거리|선착장|패스|리조트/i;
  const TILE_STORE = /편의점|컵라면|도시락|프랜차이즈|체인/i;
  const TILE_FAST = /버거|피자|세트|맥도날드|모스버거/i;
  const TILE_CORE = {
    taxi: /공항|택시|철도|버스|메트로|지하철|airport|taxi|metro|bus|rail/i,
    fruit: /망고|바나나|사과|오렌지|코코넛|mango|banana|apple|orange|coconut/i,
    dining: /팟타이|쌀국수|국수|라면|비빔밥|김치|스시|초밥|커리|라멘|우동|소바|noodle|pho|ramen|rice|sushi|curry|pad thai/i,
    gift: /엽서|자석|티셔츠|에코백|부채|실크|postcard|magnet|shirt|bag|silk/i,
    ticket: /입장|관람|티켓|투어|마사지|entry|ticket|tour|massage/i,
    mart: /생수|물|우유|라면|쌀|빵|계란|커피|맥주|water|milk|noodle|rice|bread|egg|coffee|beer/i,
  };
  function pickExample(cat, arr) {
    const pool = arr.some(i => i.top === 1) ? arr.filter(i => i.top === 1) : arr;
    const ps = pool.map(i => mid(i.f)).sort((a, b) => a - b);
    const q1 = ps[Math.floor(ps.length * 0.25)] ?? 0;
    const q3 = ps[Math.floor(ps.length * 0.75)] ?? Infinity;
    const score = (i) => {
      const name = L(i.n);
      let s = (TILE_CORE[cat] && TILE_CORE[cat].test(name) ? 20 : 0);
      if (TILE_SPECIAL.test(name)) s -= 60;
      if (TILE_STORE.test(name)) s -= 35;
      if (TILE_FAST.test(name)) s -= 15;
      if (mid(i.f) > q3) s -= 40;
      if (mid(i.f) < q1) s -= 20;
      return s;
    };
    const scored = pool.map(i => ({ i, s: score(i) })).sort((a, b) => b.s - a.s);
    const topScore = scored[0].s;
    // among near-best candidates take the shortest name, so a tile never shows
    // "Tuk-Tuk / Thai silk keychain…" clipped in 90px
    const near = scored.filter(c => c.s >= topScore - 10).map(c => c.i);
    near.sort((a, b) => (L(a.n).length - L(b.n).length) || (mid(a.f) - mid(b.f)));
    return near[0];
  }

  // v8.3: "전체" is the city index, not a 400-row dump. Situations → six category
  // tiles (count + one real price) → the scam sheet. Every list lives behind a tab.
  function renderOverviewBody(body, city) {
    const total = city.items.length + myItems().length;
    const sec1 = document.createElement("section"); sec1.className = "ov";
    sec1.innerHTML = `<div class="ov-head"><h2>${esc(t("ovScenes"))}</h2><span>${esc(t("ovScenesSub"))}</span></div>`;
    sec1.appendChild(renderSceneStrip(city));
    body.appendChild(sec1);

    const sec2 = document.createElement("section"); sec2.className = "ov";
    sec2.innerHTML = `<div class="ov-head"><h2>${esc(t("ovCats"))}</h2><span>${esc(t("ovCatsSub")(total))}</span></div>`;
    const grid = document.createElement("div"); grid.className = "cat-grid";
    const all = city.items.concat(myItems().map(m => m.item));
    CATS.forEach(cat => {
      const arr = all.filter(i => i.c === cat);
      if (!arr.length) return;
      const pick = pickExample(cat, arr);
      const b = document.createElement("button"); b.type = "button"; b.className = "cat-tile";
      b.innerHTML = `<span class="tile-ico"><svg><use href="#i-${CAT_META[cat].ic}"/></svg></span><span class="tile-name">${esc(catLabel(cat))}</span><span class="tile-n">${arr.length}</span><span class="tile-ex"><span class="te-n">${esc(L(pick.n))}</span><b>${esc(range(pick, city))}</b></span>`;
      b.onclick = () => {
        state.cat = cat; state.scene = "all"; state.sub = "all"; state.scamOnly = false;
        renderChips(city); renderBody(city); scrollToList();
      };
      grid.appendChild(b);
    });
    sec2.appendChild(grid);
    const scamN = all.filter(isScam).length;
    if (scamN) {
      const link = document.createElement("button"); link.type = "button"; link.className = "ov-scamlink";
      link.innerHTML = `<span class="os-ico">🚨</span><b>${esc(t("scamListBtn")(scamN))}</b><svg><use href="#i-chev"/></svg>`;
      link.onclick = () => {
        state.scamOnly = true; state.cat = "all"; state.scene = "all"; state.sub = "all";
        renderChips(city); renderBody(city); scrollToList();
      };
      sec2.appendChild(link);
    }
    body.appendChild(sec2);

    body.appendChild(scamSection(city));
    const add = document.createElement("button"); add.className = "add-new"; add.textContent = t("newItem");
    add.onclick = () => openReport(city, null);
    body.appendChild(add);
  }

  function renderListBody(body, city) {
    let items = visibleItems(city);
    if (/[?&]cap=1/.test(location.search)) items = items.slice(0, 8);
    if (state.scene !== "all") {
      body.appendChild(filterBar(city, "scene", items.length));
      if (state.scene === "arrival") body.appendChild(arrivalSprintCard(city));
      const bn = sceneBanner(city); if (bn) body.appendChild(bn);
    } else if (state.scamOnly) {
      body.appendChild(filterBar(city, "scam", items.length));
    } else if (state.cat !== "all") {
      const chips = subChips(city); if (chips) body.appendChild(chips);
      body.appendChild(listHead(catLabel(state.cat), items.length));
    } else if (state.q.trim()) {
      body.appendChild(listHead((state.lang === "ko" ? "검색" : "Search") + ` “${state.q.trim()}”`, items.length));
    } else {
      body.appendChild(listHead(catLabel(state.cat), items.length));
    }
    if (!items.length) {
      // keep the guide and the price note below — only the result area is empty
      const e = document.createElement("div"); e.className = "empty";
      e.textContent = t("noResult");
      body.appendChild(e);
    } else {
      const list = document.createElement("div"); list.className = "list";
      items.forEach(it => list.appendChild(rowEl(it, city)));
      body.appendChild(list);
    }
    const add = document.createElement("button"); add.className = "add-new"; add.textContent = t("newItem");
    add.onclick = () => openReport(city, null);
    body.appendChild(add);
  }

  function renderBody(city) {
    const body = $("#cityBody"); body.innerHTML = "";
    const filtered = state.q.trim() || state.cat !== "all" || state.scamOnly || state.scene !== "all";
    if (filtered) renderListBody(body, city); else renderOverviewBody(body, city);
    const guideBox = document.createElement("div"); guideBox.className = "guide"; guideBox.id = "cityGuide";
    body.appendChild(guideBox); renderGuide(guideBox, city);
    const foot = document.createElement("p"); foot.className = "city-foot";
    foot.textContent = t("priceNote");
    body.appendChild(foot);
  }

  // v8.0: where the price comes from — a posted mart/counter price, a meter, or a haggle.
  function channelBadge(it) {
    if (it.fixed || it.ng === 0) {
      if (it.c === "mart") return t("chFixedMart");
      if (it.c === "ticket") return t("chFixedTicket");
      return t("chFixedMenu");
    }
    if (it.c === "taxi") return t("chMeter");
    return t("chHaggle");
  }

  function channelShort(it) {
    if (it.fixed || it.ng === 0) return state.lang === "ko" ? "정찰" : "Fixed";
    if (it.c === "taxi") return state.lang === "ko" ? "미터·흥정" : "Meter / haggle";
    return state.lang === "ko" ? "흥정" : "Haggle";
  }
  function rowMeta(it) {
    // one soft line: what it is / how it is sold / where the price comes from. The
    // old row printed the same unit twice (subtitle + tag + channel) in three styles.
    const parts = [];
    const add = (v) => {
      v = String(v || "").trim();
      if (!v) return;
      if (parts.some(p => p === v || p.includes(v) || v.includes(p))) return;
      parts.push(v);
    };
    // dining rows lead with venue (street/local/tourist) because that is the price
    // axis; a place description ("마하차이 노포 대표 메뉴") belongs in the sheet.
    // a flat search or overcharge list spans categories: name the category in the meta
    if (state.cat === "all" && (state.q.trim() || state.scamOnly)) add(catLabel(it.c));
    if (it.c === "dining") add(dineLabelShort(dineKey(it)));
    else add(subTxt(it));
    const tg = L(it.tg);
    if (tg.length <= 14) add(tg);
    add(channelShort(it));
    return parts.join(" · ");
  }

  function rowEl(it, city) {
    const b = document.createElement("button"); b.className = "row" + (it.mine ? " mine" : "");
    const top = it.top === 1 ? `<span class="row-top">TOP</span>` : "";
    const scam = (!state.scamOnly && isScam(it)) ? `<span class="row-scam">⚠</span>` : "";
    // a user's own report stores an icon name in `im`, not a photo file
    const pic = (it.im && !it.mine)
      ? `<img class="row-img" src="img/items/${esc(it.im)}-160.jpg" alt="" loading="lazy" decoding="async" width="42" height="42">`
      : `<span class="row-ico"><svg><use href="#i-${esc(it.ic || CAT_META[it.c].ic)}"/></svg></span>`;
    // v8: the red line the verdict uses is `cau` (the calibrated ceiling), so the
    // row badge and the gauge must quote the same number
    const ripVal = Number(it.cau) || it.rip;
    const hi = Array.isArray(it.f) ? Number(it.f[1]) : 0;
    // when the caution line sits at the fair top it adds nothing to the row; a
    // posted (fixed) price has no caution line at all
    const capTxt = (!(it.fixed || it.ng === 0) && ripVal && Number(ripVal) > hi) ? `${esc(t("capShort"))} ${esc(city.sym + shortNum(ripVal, city.cur))}` : "";
    const meta = rowMeta(it);
    b.innerHTML = `${pic}
      <span class="row-main">
        <span class="row-name"><span class="row-name-txt">${esc(L(it.n))}</span>${top}${scam}</span>
        ${meta ? `<span class="row-meta">${esc(meta)}</span>` : ""}
      </span>
      <span class="row-price"><b>${esc(range(it, city))}</b><em>${esc(homeRangeShort(it, city.cur))}</em>${capTxt ? `<i class="row-cap">${capTxt}</i>` : ""}</span>
      <svg class="row-chev"><use href="#i-chev"/></svg>`;
    b.onclick = () => openItem(city, it);
    return b;
  }

  /* ---------- item sheet ---------- */
  const GENERIC_TIP = new Set([
    "공식 요금·앱 견적 기준", "관광지 기준, 2배까지 부른다", "현지인 표준가, 흥정 가능",
    "시장·상점가 기준", "메뉴판·현지 표준가", "공항 기준, 2배",
  ]);
  function tipTxt(it) {
    const s = (it.tp || [])[state.lang === "ko" ? 0 : 1] || "";
    return GENERIC_TIP.has(s.trim()) ? "" : s;
  }

  const GENERIC_SUB = new Set(["대중교통", "택시", "공항", "관광지", "투어·입장권", "상점·기념품",
    "Public transport", "Taxi", "Airport", "At the sights", "Tour / ticket", "Shop / souvenir"]);
  function subTxt(it) {
    const v = L(it.s);
    return GENERIC_SUB.has(v) ? catLabel(it.c) : (v || catLabel(it.c));
  }

  let judgeCtx = null;   // the item sheet the counter-offer button belongs to
  let judgeQuick = false; // the quick-judge sheet: no haggle ladder, no item chrome
  // v8.0: the verdict reads the whole price ladder (fair low → fair high → the yellow
  // line stored as `cau` → the red line `rip`), and an ask far under the fair low is
  // flagged too — that is usually a bait price that gets topped up later.
  function verdictOf(it, v) {
    if (!isFinite(v) || v <= 0) return null;
    const lo = Array.isArray(it.f) ? Number(it.f[0]) : 0;
    const hi = Array.isArray(it.f) ? Number(it.f[1]) : 0;
    if (lo > 0 && v < lo * 0.75) return "low";
    if (v <= hi) return "fair";
    if (it.fixed || lo === hi || it.ng === 0) return "rip";
    const cau = Number(it.cau) || Math.min(Number(it.rip) || hi * 1.6, hi * 1.25);
    const rip = Number(it.rip) || cau * 1.3;
    if (v < cau) return "nego";
    if (v < rip) return "rip";
    return "rip";
  }

  // Three numbers, one job each: the fair range (reference), the verdict on what
  // you were quoted (judgement), and the single number to say back (counter-offer).
  // The gauge keeps the shape without repeating the amounts, and the haggle ladder
  // sits behind a closed <details> so a phone screen is not five prices at once.
  // The range depends on what is being priced: a bowl of noodles has no tolls and a
  // fridge magnet has no portion size. One shared sentence told every item the same
  // story, so the condition line now follows the item's category.
  const TRANSIT_ITEM_RE = /지하철|메트로|metro|subway|버스|bus|트램|tram|기차|train|철도|rail|공항철도|ARL|RER B|스이카|Suica|오이스터|Oyster|교통 ?카드|1회권|1일권|패스|pass/i;
  const LUGGAGE_ITEM_RE = /짐 ?보관|보관소|라커|locker|luggage|캐리어|cloakroom|consigne/i;
  function judgeCondFor(it) {
    const by = t("judgeCondBy") || {};
    if (!it) return t("judgeCond");
    const txt = `${it.n[0]} ${it.n[1] || ""}`;
    // a metro ticket was told to check "tolls and the vehicle"; a luggage locker
    // was told to check "adult/child and resale" — the category was too coarse.
    if (it.c === "taxi" && TRANSIT_ITEM_RE.test(txt)) return by.transit || by[it.c] || t("judgeCond");
    if (it.c === "ticket" && LUGGAGE_ITEM_RE.test(txt)) return by.luggage || by[it.c] || t("judgeCond");
    return by[it.c] || t("judgeCond");
  }
  function judgeHTML(it, city) {
    const sym = city.sym, cur = city.cur;
    const ko = state.lang === "ko";
    // every new card starts at one person and a quoted (not tax-inclusive) price
    jQty = 1; jTax = false;
    // the gauge's three marks, so a bar without numbers is not a guessing game
    const gLo = Number(it.f && it.f[0]) || 0, gHi = Number(it.f && it.f[1]) || 0;
    const gRip = Number(it.cau) || Number(it.rip) || gHi * 1.25;
    const gAmt = (v) => (v > 0 ? sym + shortNum(v, cur) : "");
    const hasTax = taxRate(city) > 0;
    return `<div class="judge">
        <div class="judge-label"><span>${t("fairRange")}</span><b>${esc(range(it, city))} <em>${esc(homeRange(it, cur))}</em></b></div>
        <label class="judge-in"><span>${sym}</span><input id="jIn" type="text" inputmode="decimal" autocomplete="off" placeholder="${esc(t("pricePh"))}" aria-label="${esc(t("pricePh"))} (${esc(cur)})"><em>${cur}</em></label>
        <div class="jctl">
          <div class="jqty" role="group" aria-label="${ko ? "수량" : "Quantity"}">
            <button type="button" data-jq="-1" aria-label="${ko ? "하나 줄이기" : "One fewer"}">−</button>
            <b id="jQtyTxt">${ko ? "1인분" : "×1"}</b>
            <button type="button" data-jq="1" aria-label="${ko ? "하나 늘리기" : "One more"}">+</button>
          </div>
          ${hasTax ? `<button type="button" class="jtax" id="jTax" aria-pressed="false">${esc(taxToggleLabel(city, false))}</button>` : ""}
        </div>
        <div class="judge-home" id="jHome"></div>
        <div class="gauge" id="gauge">
          <div class="g-track"><i class="z-fair"></i><i class="z-nego"></i><i class="z-rip"></i><b class="g-mark" id="gMark"></b></div>
          <div class="g-labels"><span class="gl-fair">${t("fair")}</span><span class="gl-nego">${t("negoBand")}</span><span class="gl-rip">${t("ripShort")}</span></div>
          <div class="g-nums" aria-hidden="true"><span class="gn-lo">${esc(gAmt(gLo))}</span><span class="gn-hi">${esc(gAmt(gHi))}</span><span class="gn-rip">${esc(gAmt(gRip))}</span></div>
        </div>
        <p class="judge-cond">${esc(judgeCondFor(it))}</p>
        <div class="verdict" id="verdict"><span class="v-chip">—</span><span class="v-main">${t("verdictIdle")}</span><span class="v-sub"></span></div>
        <div class="vf" id="jFacts" hidden></div>
        <div class="judge-rec"><button type="button" class="btn-primary" id="jLedger" hidden>${ko ? "이 값으로 가계부 기록" : "Record this in the ledger"}</button></div>
        <div class="offer-slot" id="offerSlot"></div>
      </div>`;
  }

  // A board price has nothing to judge: the sheet and the quick judge both show
  // the one number, the country it is written in, and why there is no haggling.
  function fixedHTML(it, city) {
    const cur = city.cur;
    return `<div class="fixed-price">
        <div class="fp-head"><span class="fp-badge">${t("fixedBadge")}</span><span>${it.vl ? esc(venueLabel(it.vl)) : esc(catLabel(it.c))}</span></div>
        <div class="fp-value"><span>${t("fairRange")}</span><b>${esc(range(it, city))}</b><em>${esc(homeRange(it, cur))}</em></div>
        <p class="fp-note">${t("fixedNote")}</p>
      </div>`;
  }
  /* A board price has nothing to judge — except a range: a market item quoted at
     155–295 can be checked against a 600 ask. v11.6 only let `ng`/taxi items in,
     so 986 ranged board rows had no input at all. */
  const isJudgeable = (it) => !!it && !it.fixed && (!!it.ng || it.c === "taxi" || (Array.isArray(it.f) && Number(it.f[0]) !== Number(it.f[1])));
  // A posted range (a menu, a stall board) can be judged against the local range,
  // but there is nobody to counter-offer to. Only meter/taxi and haggle rows keep
  // the "say this price back" card; the rest get the alternatives.
  const isHaggleable = (it) => !!it && (!!it.ng || it.c === "taxi");
  // What a traveller can do instead of paying the quoted price. Only rows the app
  // already carries (a real fare, a real train, the guide's airport note) — the
  // dead end after "don't pay this" was the last thing the verdict left open.
  function altsFor(city, it) {
    const ko = state.lang === "ko";
    const items = city.items || [];
    const find = (re) => items.find(i => re.test(`${i.n[0]} ${i.n[1] || ""}`) && i.id !== it.id);
    const out = [];
    const txt = `${it.n[0]} ${it.n[1] || ""}`;
    if (it.c === "taxi") {
      const isAir = /공항|airport/i.test(txt);
      if (isAir && city.guide && city.guide.air) out.push({ t: ko ? "공항 공식 이동" : "Official airport transfer", d: L(city.guide.air) });
      const rail = find(/공항철도|ARL|RER B|Skyliner|공항 MRT|Airport MRT|모노레일|monorail|공항버스|airport bus|Orlybus|로아시/i);
      if (rail) out.push({ t: L(rail.n), d: range(rail, city), item: rail });
      const app = find(/앱 택시|Ride-hail|그랩|Grab|볼트|Bolt|우버|Uber|Gojek|Careem|Did i/i);
      if (app) out.push({ t: L(app.n), d: range(app, city) + (ko ? " · 출발 전 고정가" : " · fixed before pickup"), item: app });
      const meter = find(/미터 택시|Metered taxi/i);
      if (!rail && meter) out.push({ t: L(meter.n), d: range(meter, city) + (ko ? " · 미터로" : " · on the meter"), item: meter });
    } else if (it.c === "dining") {
      out.push({ t: ko ? "다른 집 보기" : "Look at another place", d: ko ? "이 도시 맛집·스팟 목록" : "Food spots in this city", spots: 1 });
      out.push({ t: ko ? "메뉴판 가격 먼저" : "Read the board price first", d: ko ? "게시 가격과 내가 들은 값이 같은지 비교" : "Compare the board price with what you were told" });
    } else if (it.c === "ticket") {
      out.push({ t: ko ? "공식 매표소·공식 사이트" : "Official counter or site", d: ko ? "현장 호객·리셀 티켓은 피하세요" : "Skip touts and resold tickets" });
      out.push({ t: ko ? "운영 시간·마지막 입장 확인" : "Check hours and last entry", d: ko ? "꿀팁의 일정에서 확인" : "See the plan chapter in Tips", tips: "plan" });
    } else {
      out.push({ t: ko ? "다른 곳과 비교" : "Compare another stall", d: ko ? "같은 품목 시세를 두 곳에서 확인" : "Check the same item twice" });
      out.push({ t: ko ? "값 물어보기 카드" : "Ask-the-price card", d: ko ? "얼마예요? 문장으로 보여주기" : "Show the \"how much?\" card", phrase: "howmuch" });
    }
    return out.slice(0, 3);
  }
  function altsHTML(city, it) {
    if (!it) return "";
    const ko = state.lang === "ko";
    const rows = altsFor(city, it);
    if (!rows.length) return "";
    return `<div class="alts" id="altsBox"><div class="alts-head"><b>${ko ? "대신 이렇게" : "Instead"}</b><em>${ko ? "값을 안 내고 끝나지 않도록" : "so you are not left standing there"}</em></div>
      ${rows.map((r, i) => `<button type="button" class="alt-row" data-alt="${i}"><span class="alt-t"><b>${esc(r.t)}</b><em>${esc(r.d)}</em></span><svg><use href="#i-chev"/></svg></button>`).join("")}</div>`;
  }
  function bindAlts(city, it) {
    const box = $("#altsBox"); if (!box) return;
    const rows = altsFor(city, it);
    box.querySelectorAll("[data-alt]").forEach(b => b.onclick = () => {
      const r = rows[+b.dataset.alt]; if (!r) return;
      if (r.item) return openItem(city, r.item);
      if (r.spots) return go("#/c/" + city.slug + "/spots");
      if (r.phrase) { const p = (city.phr || []).find(x => x.id === r.phrase); if (p) return showPhrase(p, city); }
      if (r.tips) { state.chapter = r.tips; return go("#/c/" + city.slug + "/tips"); }
      toast(state.lang === "ko" ? "현장에서 한 번 더 확인하세요" : "Double-check on the spot");
    });
  }
  // The airport queue is metered and posted: a "counter at ฿580" card contradicts the
  // app's own guide. Those rows get the alternatives instead of a counter-offer.
  // A metered or flat-fare city has no bid to make: the number on the meter, the
  // posted airport fare or the app price is the answer. Printing "€65에 해 주세요"
  // at CDG, JFK or Heathrow asked the traveller to haggle with a regulated fare.
  const postedFareCity = (city) => !!city && (city.fare === "fixed" || city.fare === "meter");
  function postedFareNote(city, it, ko) {
    if (!it || it.c !== "taxi" || !postedFareCity(city)) return "";
    const flat = city.fare === "fixed";
    return flat
      ? (ko ? "이 도시 택시는 게시된 정액 요금입니다 — 부른 값이 아니라 공항·시내 게시 요금과 비교하세요. 흥정 대신 아래 이동 수단을 보세요."
            : "Taxis here run on a posted flat fare — compare the ask with the posted airport or city fare. See the options below instead of haggling.")
      : (ko ? "이 도시 택시는 미터제입니다 — 부른 값이 아니라 미터기·앱 값과 비교하세요. 미터를 안 켜면 타지 마세요."
            : "Taxis here run on the meter — compare the ask with the meter or the app price, and don't ride if the meter stays off.");
  }
  function noCounterOffer(city, it) {
    if (!it || it.c !== "taxi") return false;
    const txt = `${it.n[0]} ${it.n[1] || ""}`;
    if (!/공항|airport/i.test(txt)) return false;
    return altsFor(city, it).some(r => r.item);
  }

  function openItem(city, it) {
    judgeQuick = false;
    const lg = state.lang, sym = city.sym, cur = city.cur;
    // v12.0: a city with a posted flat fare (city.fare === "fixed") has no meter
    // to switch on, so its taxi fallback asks the price instead of saying
    // "미터기 켜 주세요" at a fixed-fare queue.
    const FALLBACK_PH = { taxi: (city.fare === "fixed" ? "howmuch" : "meter"), fruit: "howmuch", dining: "howmuch", mart: "howmuch", gift: "cheap", ticket: "howmuch" };
    const fallbackId = (it.c === "taxi" && /페리|보트|boat|ferry|버스|bus|지하철|메트로|metro|기차|train|철도|rail|셔틀|shuttle/i.test(it.n[0] + it.n[1]))
      ? "howmuch" : (FALLBACK_PH[it.c] || "toomuch");
    const phrases = (it.ph && it.ph.length ? it.ph : [fallbackId]).map(id => city.phr.find(p => p.id === id)).filter(Boolean);
    if (!phrases.length) phrases.push({ loc: "—", rom: "", ko: "—", en: "—" });
    const reportList = S.reports(it.id);
    const srcs = sourcesFor(city, it);
    const sheet = $("#sheetBody");
    const hasPhoto = !!(it.im && !it.mine);
    const photo = hasPhoto
      ? `<div class="sheet-photo"><img src="img/items/${esc(it.im)}-400.jpg" alt="" decoding="async">`
      : `<div class="sheet-photo icon"><span class="sheet-ico-big"><svg><use href="#i-${esc(it.ic || CAT_META[it.c].ic)}"/></svg></span>`;
    sheet.innerHTML = `
      ${photo}${hasPhoto ? `<span class="sheet-photo-tag">${esc(catLabel(it.c))}${it.vl ? " · " + esc(venueLabel(it.vl)) : ""}</span>` : ""}
        <button class="iconbtn sheet-close" data-close aria-label="close"><svg><use href="#i-close"/></svg></button></div>
      <div class="sheet-head">
        <div class="sh-txt"><h2 id="sheetTitle">${esc(L(it.n))}</h2><p>${esc(catLabel(it.c))}${it.vl ? " · " + esc(venueLabel(it.vl)) : ""} · ${esc(L(it.s))}</p></div>
      </div>
      ${isJudgeable(it) ? judgeHTML(it, city) : fixedHTML(it, city)}
      <div class="item-tools"><button type="button" class="btn-ghost" data-rec>${t("receiptCta")}</button></div>
      <div class="say">
        <div class="say-head"><h3>${t("sayIt")}</h3><button class="say-more" id="sayShow">${esc(t("showJump"))} →</button></div>
        ${phrases.slice(0, 2).map((p, idx) => `<button class="phrase" data-show="${idx}" aria-label="${esc(lg === "ko" ? p.ko : p.en)}">
          <span class="ph-loc">${esc(p.loc)}</span>
          <span class="ph-rom">${esc(lg === "ko" && p.kr ? p.kr : p.rom)}</span>
          <span class="ph-mean">${esc(lg === "ko" ? p.ko : p.en)}</span>
          <span class="ph-open"><svg><use href="#i-chev"/></svg></span>
        </button>`).join("")}
        ${city.phr_note ? `<p class="say-note">${esc(city.phr_note[lg === "ko" ? 0 : 1])}</p>` : ""}
      </div>
      ${it.note ? `<div class="warnline"><b>${t("ripShort")}</b> ${esc(L(it.note))}</div>` : ""}
      ${it.wt ? `<div class="buybox"><span class="bb-ico"><svg><use href="#${it.c === "taxi" ? "i-train" : "i-bag"}"/></svg></span><div><b>${esc(it.c === "taxi" ? t("howRide") : t("whereBuy"))}</b><p>${esc(L(it.wt))}</p></div></div>` : ""}
      ${tipTxt(it) ? `<div class="tipbox"><span class="tip-ico"><svg><use href="#i-star"/></svg></span><div><b>${t("tip")}</b><p>${esc(tipTxt(it))}</p></div></div>` : ""}
      ${affFor(city, it)}
      <div class="reports">
        <div class="rep-head"><h3>${t("reports")}</h3><button class="btn-ghost" data-report>${t("reportShort")} +</button></div>
        <div id="repList">${reportRows(reportList, city, it)}</div>
      </div>
      <div class="src"><b>${t("sources")}</b>${srcs.length
        ? srcs.map(s => `<a href="${esc(s.u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)} · ${esc(s.d)}</a>`).join("<span> · </span>")
        : `<span>${state.lang === "ko" ? "이 도시 시세 데이터" : "this city's price data"} · ${esc(updatedTxt())}</span>`}</div>
    `;
    openSheet();
    // the multiplier badge belongs to this item only: clear any badge left by the
    // previous open before inserting, so a second item never shows a stale number
    sheet.querySelectorAll(".home-ratio-badge").forEach(n => n.remove());
    const ratioBadge = renderHomeMultiplierBadge(it, city);
    const titleEl = sheet.querySelector("#sheetTitle");
    if (ratioBadge && titleEl) titleEl.insertAdjacentHTML("afterend", ratioBadge);
    if (isJudgeable(it)) wireJudge(it, city);
    sheet.querySelectorAll("[data-show]").forEach(b => b.onclick = () => showPhrase(phrases[+b.dataset.show], city));
    const ss = $("#sayShow"); if (ss) ss.onclick = () => openShowcards(city, "order");
    const rc = sheet.querySelector("[data-rec]");
    if (rc) rc.onclick = () => {
      const typed = numVal(($("#jIn") || {}).value || "");
      openReceipt(city.slug, { itemId: it.id, amt: isFinite(typed) && typed > 0 ? typed : null });
    };
    judgeCtx = { city, it };
    const rb = sheet.querySelector("[data-report]"); if (rb) rb.onclick = () => openReport(city, it);
    const re = sheet.querySelector("[data-rep-empty]"); if (re) re.onclick = () => openReport(city, it);
    sheet.querySelectorAll("[data-flag]").forEach(b => b.onclick = () => {
      const n = S.flagReport(it.id, b.dataset.flag);
      toast(t("flagMsg")(n)); openItem(city, it);
    });
    sheet.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
  }

  /* The source under a verdict has to be the source that number came from. Every
     row defaulted to `si: 0`, and index 0 is the airport authority in most cities
     — so a plate of kao mook and a sky-bar ticket both cited "AOT 수완나품 공식".
     Pick by what is being priced: a ride cites the transport fare sheet, food and
     goods cite the price survey, a ticket cites the operator. */
  const SRC_PRICE = /물가|시세|장바구니|Numbeo|스트리트 ?푸드|street food|시장|market|가격|price/i;
  const SRC_TRANS = /택시|taxi|요금|교통|transit|공항|airport|AOT|수완나품|Suvarnabhumi|TfL|TLC|LTA|MTA|버스|철도|train|rail|지하철|metro/i;
  const SRC_OPER = /공식|official|박물관|museum|궁|palace|사원|temple|왓|타워|tower/i;
  function sourcesFor(city, it) {
    const src = (city && city.src) || [];
    if (!src.length) return [];
    const own = it && it.si != null ? src[it.si] : null;
    if (it && own) {
      // The index is trusted only when that kind of source can speak for this
      // kind of item: an airport-authority sheet under a plate of kao mook is
      // not a source for its price, whatever the index says.
      const fits = it.c === "taxi" ? SRC_TRANS.test(own.t)
        : it.c === "ticket" ? (SRC_OPER.test(own.t) || SRC_PRICE.test(own.t))
          : SRC_PRICE.test(own.t);
      if (fits) return [own];
    }
    const pick = (re) => src.find(s => re.test(s.t));
    // a source that names the thing being priced wins: "루브르 공식" under a Louvre
    // ticket, "왓포 공식" under Wat Pho.
    if (it) {
      const words = `${it.n[0]} ${it.n[1] || ""}`.split(/[\s·,\/()]+/).filter(w => w.length >= 2);
      const named = src.find(s => words.some(w => s.t.toLowerCase().includes(w.toLowerCase())));
      if (named && it.c !== "taxi") return [named];
    }
    if (it && it.c === "taxi") return [pick(SRC_TRANS) || src[0]].filter(Boolean);
    // no price survey in this city's source list (Cancún, Phuket): showing the
    // travel-advisory or a press story under a plate of food would be worse than
    // saying the range comes from this city's own price data.
    return [pick(SRC_PRICE) || pick(/공식|official/)].filter(Boolean);
  }

  function reportRows(list, city, it) {
    if (!list.length) return `<div class="rep-empty-card"><span class="re-ico">📝</span><span class="re-txt"><b>${t("emptyRepTitle")}</b><em>${t("emptyRepSub")}</em></span><button class="re-btn" data-rep-empty>${t("reportNow")}</button></div>`;
    const head = `<div class="rep-sum"><b>${t("recentN")} ${list.length}${state.lang === "ko" ? "건" : ""}</b><span>${t("noVerified")}</span></div>`;
    const rows = list.slice(0, 6).map(r => {
      const verb = `<button class="rep-flag" data-flag="${esc(r.id || "")}">${t("reportFake")}</button>`;
      const badge = "";
      return `<div class="rep-row${r.status === "flagged" ? " flagged" : ""}">
        <div class="rr-top"><b>${money(r.price, city.sym, city.cur)}</b>${badge}<span class="rep-tag t-${r.tag}">${t("tags")[r.tag] || r.tag}</span><span class="rep-date">${fmtDate(r.ts)}</span></div>
        <div class="rr-mid"><span class="rep-place">${esc(t("places")[r.place] || "")}${r.placeName ? " · " + esc(r.placeName) : ""}${r.unit ? " · " + esc(r.unit) : ""}</span>${verb}</div>
        ${r.memo ? `<em class="rep-memo">“${esc(r.memo)}”</em>` : ""}</div>`;
    }).join("");
    return head + rows;
  }

  // v7.5: the verdict ends in an action — the number to counter with, ready as a
  // full-screen show card in the country's own language.
  function offerStep(cur) {
    return { VND: 10000, IDR: 10000, KRW: 1000, JPY: 100, HUF: 100, THB: 10, EGP: 10, INR: 10, TWD: 10, CZK: 10 }[cur]
      || (["USD", "EUR", "GBP", "SGD", "AED", "MAD", "TRY", "MXN"].includes(cur) ? 0.5 : 1);
  }
  function offerTargetFor(it, cur) {
    // the number at which the ask becomes normal — never above the fair top, and
    // floored to a step a person can say out loud, so card and verdict agree
    const top = Number(it.f && it.f[1]) || Number(it.f && it.f[0]) || 0;
    if (!(top > 0)) return 0;
    const step = offerStep(cur);
    if (top <= step) return top;
    return Math.min(top, Math.floor(top / step) * step);
  }
  // the gauge keeps the normal band readable: 0–36% fair, 36–70% over, 70–100% rip
  function gaugePosPct(val, fairHi, redLine) {
    if (!isFinite(val) || val <= 0) return 0;
    const fair = Math.max(Number(fairHi) || 0, 1e-6);
    const red = Math.max(Number(redLine) || fair * 1.5, fair * 1.15);
    if (val <= fair) return Math.max(2, Math.min(36, (val / fair) * 36));
    if (val <= red) return 36 + ((val - fair) / Math.max(red - fair, 1e-6)) * 34;
    const over = Math.min(1, (val - red) / Math.max(red * 0.8, 1e-6));
    return Math.min(98, 70 + over * 28);
  }
  function renderOfferSlot(it, city, kind) {
    const slot = $("#offerSlot"); if (!slot) return;
    if (kind !== "nego" && kind !== "rip") { slot.innerHTML = ""; return; }
    // a posted fare has no counter-offer to make: the alternatives are the answer
    if (!isHaggleable(it)) {
      // v11.8 printed the board-price sentence directly under a "바가지" verdict:
      // "the ask is outside the range" and "this is the posted range, not a quote"
      // on one screen. A verdict has already been given, so the line says what to
      // do with it instead of denying there was anything to judge.
      const ko = state.lang === "ko";
      const over = kind === "rip";
      slot.innerHTML = `<p class="offer-posted">${ko
        ? (over ? "부른 값이 이 도시의 게시 가격(메뉴판·정찰제)을 넘습니다 — 흥정보다 다른 곳과 비교하는 게 빠릅니다."
                : "게시 가격 범위를 조금 넘는 값입니다 — 정찰제라 흥정은 어렵고, 다른 곳과 비교해 보세요.")
        : (over ? "The ask is above this city's posted price (menu or board) — comparing another place beats bargaining."
                : "Slightly above the posted range — board prices are fixed, so compare another place.")}</p>` + altsHTML(city, it);
      bindAlts(city, it);
      return;
    }
    if (it.c === "taxi" && postedFareCity(city)) {
      slot.innerHTML = `<p class="offer-posted">${esc(postedFareNote(city, it, state.lang === "ko"))}</p>` + altsHTML(city, it);
      bindAlts(city, it);
      return;
    }
    if (noCounterOffer(city, it)) {
      slot.innerHTML = altsHTML(city, it);
      bindAlts(city, it);
      return;
    }
    const amt = offerTargetFor(it, city.cur);
    // one converter for the first paint and for every edit, so the won next to the
    // amount never keeps the old number after the traveller changes it
    const homeTxt = (v) => (homeC().cur !== city.cur ? homeLabel(conv(v, city.cur, homeC().cur)) : "");
    const editLbl = state.lang === "ko" ? "금액 수정" : "Edit";
    // the sub line has to describe the number above it: once the traveller edits the
    // offer above the fair top, "normal at this price" would be a lie
    const fairTop = Number(it.f[1]) || 0;
    const subTxt = (v) => (fairTop && v > fairTop + 0.001)
      ? (state.lang === "ko" ? "정상 상한보다 높아요" : "Above the fair top")
      : t("offerSub");
    // The editor is behind one link: the first thing on screen is the number and the
    // button that shows it, not a second input that repeats the same amount.
    slot.innerHTML = `<div class="offer-card">
      <div class="oc-head"><span>${esc(t("offerTitle"))}</span><b id="offerCurAmt">${esc(money(amt, city.sym, city.cur))}</b><em id="offerHomeAmt">${esc(homeTxt(amt))}</em></div>
      <div class="oc-sub" id="offerSub">${esc(subTxt(amt))}</div>
      <button class="offer-btn" id="offerMainBtn" data-offer="${amt}"><span>${esc(t("offerBtn")(money(amt, city.sym, city.cur)))}</span></button>
      <div class="offer-edit" id="offerEdit" hidden>
        <input id="offerCustomAmt" type="text" inputmode="decimal" value="${esc(String(amt))}" aria-label="${esc(t("offerTitle"))}">
        <button type="button" id="offerApplyBtn">${esc(editLbl)}</button>
      </div>
      <button type="button" class="offer-edit-toggle" id="offerEditToggle">${esc(editLbl)}</button>
    </div>`;
    const apply = () => {
      const raw = numVal($("#offerCustomAmt").value);
      if (!isFinite(raw) || raw <= 0) return;
      const nextAmt = roundOffer(raw, city.cur);
      $("#offerCustomAmt").value = String(nextAmt);
      $("#offerCurAmt").textContent = money(nextAmt, city.sym, city.cur);
      const homeEl = $("#offerHomeAmt");
      if (homeEl) homeEl.textContent = homeTxt(nextAmt);
      const subEl = $("#offerSub");
      if (subEl) subEl.textContent = subTxt(nextAmt);
      const mainBtn = $("#offerMainBtn");
      mainBtn.dataset.offer = String(nextAmt);
      mainBtn.querySelector("span").textContent = t("offerBtn")(money(nextAmt, city.sym, city.cur));
    };
    const ap = $("#offerApplyBtn"); if (ap) ap.onclick = apply;
    const ci = $("#offerCustomAmt"); if (ci) ci.addEventListener("change", apply);
    const tog = $("#offerEditToggle");
    if (tog) tog.onclick = () => {
      const box = $("#offerEdit"); if (!box) return;
      box.hidden = false; tog.hidden = true;
      const inp = $("#offerCustomAmt"); if (inp) { inp.focus(); inp.select(); }
    };
    // a red verdict also brings the next step: what to do instead of paying it
    if (kind === "rip") {
      slot.insertAdjacentHTML("beforeend", altsHTML(city, it));
      bindAlts(city, it);
    }
  }

  // The verdict ends in what the traveller does next, and that depends on what is
  // being priced: you do not "stop buying" a taxi ride, you skip that cab.
  const RIP_COPY = {
    taxi: [["이 값이면 타지 마세요", "Skip this ride"], ["공식 큐·미터·앱 값을 보세요", "Use the official queue, the meter or the app"], ["타지 마세요", "Skip it"]],
    dining: [["이 값이면 다른 곳 보세요", "Eat somewhere else"], ["같은 동네 다른 집과 비교", "Compare one more place nearby"], ["다른 곳", "Elsewhere"]],
    ticket: [["이 값이면 이용하지 마세요", "Don't book at this price"], ["공식 매표소 가격을 확인하세요", "Check the official counter price"], ["이용 마세요", "Don't book"]],
    gift: [["이 값이면 사지 마세요", "Don't buy at this price"], ["다른 가게 가격을 확인하세요", "Check another shop"], ["사지 마세요", "Don't buy"]],
    fruit: [["이 값이면 사지 마세요", "Don't buy at this price"], ["다른 노점 가격을 확인하세요", "Check another stall"], ["사지 마세요", "Don't buy"]],
    mart: [["이 값이면 사지 마세요", "Don't buy at this price"], ["다른 매장 가격을 확인하세요", "Check another store"], ["사지 마세요", "Don't buy"]],
  };
  // v11.8: the old call returned a [KO, EN] pair for the current language, so
  // `[1]` put the English sentence under the Korean verdict. Pick the column once
  // and read both lines from it.
  // v11.9 P0: the red verdict's next line said "공식 큐·미터·앱 값을 보세요" in every
  // city, and the flat-fare sentence right under it in Paris and Rome said the
  // opposite. Pick the line by what the ride actually runs on.
  const taxiRipSub = (city, it) => {
    const ko = state.lang === "ko";
    const txt = it ? `${it.n[0]} ${it.n[1] || ""}` : "";
    const fare = (city && city.fare) || "nego";
    if (/그랩|grab|우버|uber|볼트|bolt|프리나우|freenow|앱 택시|ride app/i.test(txt)) {
      return ko ? "앱에 찍힌 예상가·공식 승강장 값과 비교하세요" : "Compare with the app estimate or the official rank price";
    }
    if (/택시|taxi|툭툭|tuk[- ]?tuk/i.test(txt)) {
      if (fare === "fixed") return ko ? "게시된 정액 요금·공식 승강장·앱 예상가를 확인하세요" : "Check the posted flat fare, the official rank or the app estimate";
      if (fare === "meter") return ko ? "공식 큐·미터기·앱 예상가를 확인하세요" : "Use the official queue, the meter or the app estimate";
    }
    if (/지하철|메트로|metro|subway|전철|기차|열차|train|철도|rail|버스|bus|리무진|limousine|셔틀|shuttle|그랩|grab|우버|uber|볼트|bolt/i.test(txt)) {
      return ko ? "요금표·발권기·앱에 찍힌 금액과 비교하세요" : "Compare with the fare board, the ticket machine or the app price";
    }
    return ko ? "공식 큐·미터·앱 값을 보세요" : "Use the official queue, the meter or the app";
  };
  const ripCopy = (it, which, city) => {
    const c = state.lang === "ko" ? 0 : 1;
    if (it && it.c === "taxi" && which === "sub") return taxiRipSub(city, it);
    const row = RIP_COPY[it && it.c] || RIP_COPY.gift;
    return which === "sub" ? row[1][c] : row[0][c];
  };
  function updateJudge(it, city) {
    const raw = numVal($("#jIn").value);
    const amts = judgeAmts(it, city, raw);
    // the verdict is about one person's portion, at menu-level money
    const v = amts.unit;
    const h = homeC();
    $("#jHome").textContent = amts.gross > 0 && h.cur !== city.cur ? homeLabel(conv(amts.gross, city.cur, h.cur)) : "";
    const redLine = Number(it.cau) || it.rip;
    const pos = gaugePosPct(v, it.f[1], redLine);
    $("#gMark").style.left = (isFinite(v) && v > 0 ? pos : 0) + "%";
    $("#gMark").classList.toggle("show", isFinite(v) && v > 0);
    const g = $("#gauge");
    if (g) { g.style.setProperty("--pos-fair", "36%"); g.style.setProperty("--pos-rip", "70%"); }
    const vd = $("#verdict");
    const kind = verdictOf(it, v);
    vd.className = "verdict" + (kind ? " v-" + kind : "");
    if (!kind) {
      vd.querySelector(".v-chip").textContent = "—";
      vd.querySelector(".v-main").textContent = t("verdictIdle");
      vd.querySelector(".v-sub").textContent = "";
    } else if (kind === "low") {
      vd.querySelector(".v-chip").textContent = t("low");
      vd.querySelector(".v-main").textContent = state.lang === "ko" ? "정상 하한보다 많이 낮아요" : "Well below the fair range";
      vd.querySelector(".v-sub").textContent = state.lang === "ko" ? `정상 범위 ${range(it, city)} 확인` : `Fair range ${range(it, city)}`;
    } else {
      const map = {
        fair: [t("fair"), "🟢", t("payFair"), ""],
        nego: [t("negotiable"), "🟡", t("payNego"), state.lang === "ko" ? "아래 추천가부터 다시 부르세요" : "Open again at the counter price below"],
        rip: [t("rip"), "🔴", ripCopy(it, "main"), ripCopy(it, "sub", city)],
      };
      const m = map[kind];
      vd.querySelector(".v-chip").textContent = m[0];
      vd.querySelector(".v-main").textContent = m[2];
      vd.querySelector(".v-sub").textContent = m[3] || "";
    }
    paintFacts(it, city, amts);
    renderOfferSlot(it, city, kind);
    syncHaggleLadder(it, city, isFinite(v) && v > 0 ? v : 0);
  }

  /* ---------- quick judge: the home first screen's "price in, verdict out" ----------
     The old road to a verdict was home → city → prices → item → type (4 screens).
     v11: the sheet opens on one search field over every row in the city (380–420 of
     them). The five fixed rows could only ever judge five items and ate half the
     screen; now the three likeliest asks sit under the field as small chips for the
     no-typing case, and everything else is one spelling away. */
  function quickItems(pack) {
    const out = [], seen = new Set();
    const add = (it) => {
      if (it && it.id && !seen.has(it.id) && !it.fixed) { seen.add(it.id); out.push(it); }
    };
    pack.items.filter(i => i.top).sort((a, b) => a.top - b.top).slice(0, 3).forEach(add);
    ["-meal", "-short2", "-meter5", "-app5"].forEach(suf => {
      if (out.length >= 6) return;
      add(pack.items.find(i => i.id.endsWith(suf)));
    });
    return out;
  }
  // what the field shows before a single key is pressed: the city's own headline
  // rows, then the handful a traveller asks about on day one
  function qjSuggest(pack) {
    const out = quickItems(pack).slice(0, 3), seen = new Set(out.map(i => i.id));
    const want = ["-meal", "-meter5", "-short2", "-water", "-coffee", "-sim", "-massage", "-beer", "-app5"];
    want.forEach(suf => {
      if (out.length >= 8) return;
      const it = pack.items.find(i => i.id.endsWith(suf) && !seen.has(i.id));
      if (it) { seen.add(it.id); out.push(it); }
    });
    return out;
  }
  const qjFlat = (s) => String(s == null ? "" : s).toLowerCase().replace(/[\s·,\.\-–()/]+/g, "");
  // A traveller types the word they use, the data uses the shop's word: "티셔츠"
  // found nothing while "코끼리 패턴 반팔 셔츠" sat right there. Each alias expands
  // both ways inside the index, so a synonym is a real hit, not a last-resort scan.
  const QJ_SYN = {
    "티셔츠": ["셔츠", "반팔", "tee", "t-shirt"],
    "셔츠": ["티셔츠", "남방", "shirt"],
    "원피스": ["드레스", "dress"],
    "바지": ["팬츠", "pants", "trousers"],
    "신발": ["슬리퍼", "샌들", "운동화", "shoes", "sneakers"],
    "모자": ["캡", "hat", "cap"],
    "가방": ["백", "bag"],
    "커피": ["아메리카노", "라떼", "coffee", "americano", "latte"],
    "맥주": ["비어", "beer"],
    "물": ["생수", "water"],
    "과일": ["망고", "바나나", "fruit", "mango"],
    "마사지": ["스파", "massage", "spa"],
    "입장료": ["입장권", "티켓", "ticket", "entry"],
    "택시": ["미터", "taxi", "meter"],
    "버스": ["bus"],
    "유심": ["sim", "데이터"],
    "기념품": ["자석", "souvenir", "magnet"],
  };
  const QJ_SYN_BY_KEY = {};
  // A three-letter Latin alias matches inside longer words ("tee" inside
  // "mangosteen", "bag" inside "baguette"), so short Latin aliases stay out of
  // the index; Hangul aliases of two syllables are safe.
  const qjAliasOk = (a) => (/[가-힣]/.test(a) ? a.length >= 2 : a.length >= 4);
  Object.keys(QJ_SYN).forEach(k => { QJ_SYN_BY_KEY[qjFlat(k)] = QJ_SYN[k].map(qjFlat).filter(qjAliasOk); });
  // One index per city load: matching 400 rows on every keystroke is a scan, not a
  // build, so the rows are prepared once (name, original name, sub line, category).
  function qjIndex(pack) {
    return pack.items.map(it => {
      const ko = String((it.n && it.n[0]) || "");
      const en = String((it.n && it.n[1]) || "");
      const sk = String((it.s && it.s[0]) || "");
      const se = String((it.s && it.s[1]) || "");
      const cat = catLabel(it.c);
      const catEn = (CAT_META[it.c] && CAT_META[it.c].en) || "";
      return {
        it, ko, en, sk, se, cat, catEn,
        raw: (ko + " " + en + " " + sk + " " + se + " " + cat + " " + catEn).toLowerCase(),
        nKo: qjFlat(ko), nEn: qjFlat(en),
        hay: qjFlat(ko + " " + en + " " + sk + " " + se + " " + cat + " " + catEn + " " + QJ_ALIAS_TXT(qjFlat(ko + " " + en))),
      };
    });
  }
  // the aliases an item's own name implies (shirt → t-shirt, mango → fruit)
  function QJ_ALIAS_TXT(flat) {
    const extra = [];
    Object.keys(QJ_SYN_BY_KEY).forEach(k => {
      const aliases = QJ_SYN_BY_KEY[k];
      if (flat.includes(k) || aliases.some(a => flat.includes(a))) {
        extra.push(k);
        aliases.forEach(a => extra.push(a));
      }
    });
    return Array.from(new Set(extra)).join(" ");
  }
  function qjScore(row, qn) {
    if (!qn) return 0;
    if (row.nKo === qn || row.nEn === qn) return 100;
    if (row.nKo.startsWith(qn) || row.nEn.startsWith(qn)) return 84;
    if (row.nKo.includes(qn) || row.nEn.includes(qn)) return 64;
    if (qjFlat(row.sk).includes(qn) || qjFlat(row.se).includes(qn)) return 36;
    if (qjFlat(row.cat).includes(qn) || row.catEn.toLowerCase().includes(qn)) return 24;
    if (row.hay.includes(qn)) return 14;
    return 0;
  }
  function qjSearch(index, q, pack) {
    const qn = qjFlat(q);
    if (!qn) return qjSuggest(pack || {}).map(it => ({ it, sub: L(it.s) }));
    // the same word-boundary rule as the global field: "ATM" must not ride inside
    // "spa treatment", and three letters of Latin are otherwise a loose match.
    const latinShort = /^[a-z0-9]+$/.test(qn) && qn.length <= 4;
    const re = latinShort ? new RegExp("(^|[^a-z0-9])" + qn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([^a-z0-9]|$)") : null;
    const hits = [];
    for (const row of index) {
      if (re && !re.test(row.raw || "")) continue;
      const sc = qjScore(row, qn);
      if (sc) hits.push({ row, sc });
    }
    hits.sort((a, b) => b.sc - a.sc || (a.row.ko.length - b.row.ko.length) || a.row.ko.localeCompare(b.row.ko));
    return hits.slice(0, 24).map(h => ({ it: h.row.it, sub: L(h.row.it.s) }));
  }
  async function openQuickJudge(slug, itemId, amount) {
    const ko = state.lang === "ko";
    const list = state.list || [];
    const first = slug || state.city || S.prefs().lastCity || "bangkok";
    const city0 = list.find(c => c.slug === first) || list[0];
    if (!city0) return;
    const body = $("#sheetBody");
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:var(--brand)"><svg><use href="#i-tag"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "가격 넣고 3초 판정" : "Price in, verdict out"}</h2><p>${ko ? "품목을 검색해 부른 값을 넣으면 바로 판정" : "Search an item, type the ask, get the verdict"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div class="qj-body">
        <div class="qj-left">
          <label class="qj-city"><span>${ko ? "도시" : "City"}</span><select id="qjCity">${list.map(c => `<option value="${esc(c.slug)}"${c.slug === city0.slug ? " selected" : ""}>${esc(L(c.name))}</option>`).join("")}</select></label>
          <div class="qj-search" role="search">
            <svg class="qj-s-ico"><use href="#i-search"/></svg>
            <input id="qjSearch" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ko ? "품목 검색 — 택시, 망고, 마사지…" : "Search — taxi, mango, massage…"}" aria-label="${ko ? "품목 검색" : "Search items"}">
            <button type="button" class="qj-clear" id="qjClear" hidden aria-label="${ko ? "지우기" : "Clear"}"><svg><use href="#i-close"/></svg></button>
          </div>
          <div class="qj-chips" id="qjChips"></div>
          <div class="qj-results" id="qjResults"></div>
          <div class="qj-picked" id="qjPicked" hidden></div>
        </div>
        <div class="qj-right" id="qjJudge"></div>
      </div>
      <button type="button" class="qj-more" id="qjMore" hidden>${ko ? "이 품목 자세히 · 쇼카드" : "Full item and show card"}<svg><use href="#i-chev"/></svg></button>`;
    openSheet();
    judgeQuick = true;
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);

    let pack = null, index = null, chipIds = new Set(), chipCount = 0;
    let qjPrefill = Number(amount) > 0 ? Number(amount) : 0;
    const paintJudge = (it) => {
      const box = $("#qjJudge"); if (!box || !it) return;
      if (!isJudgeable(it)) {
        box.innerHTML = fixedHTML(it, pack);
        judgeCtx = { city: pack, it };
        const more0 = $("#qjMore");
        if (more0) { more0.hidden = false; more0.onclick = () => openItem(pack, it); }
        return;
      }
      box.innerHTML = judgeHTML(it, pack);
      judgeCtx = { city: pack, it };
      wireJudge(it, pack);
      if (qjPrefill > 0) {
        const inp = $("#jIn");
        if (inp) inp.value = String(Math.round(qjPrefill));
        qjPrefill = 0;
      }
      updateJudge(it, pack);
      const more = $("#qjMore");
      if (more) {
        more.hidden = false;
        more.onclick = () => openItem(pack, it);
      }
    };
    const setPicked = (it) => {
      const p = $("#qjPicked"); if (!p) return;
      p.hidden = false;
      p.innerHTML = `<span class="qp-t"><span class="qp-k">${esc(catLabel(it.c))}</span><b>${esc(L(it.n))}</b></span><span class="qp-r">${esc(range(it, pack))}</span><button type="button" class="qp-x" id="qjChange">${ko ? "바꾸기" : "Change"}</button>`;
      const ch = $("#qjChange");
      if (ch) ch.onclick = () => { const s = $("#qjSearch"); if (s) { s.value = ""; showResults(""); s.focus(); } };
    };
    const showResults = (q) => {
      const box = $("#qjResults"), chips = $("#qjChips"), picked = $("#qjPicked");
      if (!box || !index) return;
      box.hidden = false;
      if (chips) chips.hidden = !!q;
      if (picked) picked.hidden = true;
      let rows = qjSearch(index, q, pack);
      if (!q) rows = rows.filter(r => !chipIds.has(r.it.id));
      if (!rows.length) {
        box.innerHTML = q
          ? `<p class="qj-load">${ko ? `이 도시에는 “${esc(q)}” 품목이 없어요.` : `No item in this city matches “${esc(q)}”.`}<button type="button" class="qj-global" data-qj-global>${ko ? "전체 53개 도시에서 찾기" : "Search all 53 cities"}</button></p>`
          : `<p class="qj-load">${ko ? "다른 말로 찾아보세요." : "Try another word."}</p>`;
        const g = box.querySelector("[data-qj-global]");
        if (g) g.onclick = () => {
          closeSheet();
          setTimeout(() => {
            openSearch().then(() => {
              const el = $("#globalQ");
              if (el) { el.value = q; renderSearch(q); }
            });
          }, 140);
        };
        return;
      }
      const cap = q
        ? (ko ? `${rows.length}개` : `${rows.length} found`)
        : (ko ? `자주 찾는 품목 · ${chipCount}개 품목` : `Most asked · ${chipCount} items`);
      box.innerHTML = `<p class="qj-cap">${esc(cap)}</p>` +
        rows.map(r => `<button type="button" class="qj-row" data-qj="${esc(r.it.id)}">
          <span class="qj-t"><b class="qj-n">${esc(L(r.it.n))}</b><em class="qj-s">${esc(r.sub || catLabel(r.it.c))}</em></span>
          <span class="qj-r">${esc(range(r.it, pack))}</span></button>`).join("");
      box.querySelectorAll("[data-qj]").forEach(b => b.onclick = () => {
        const it = pack.items.find(x => x.id === b.dataset.qj);
        if (!it) return;
        const s = $("#qjSearch");
        if (s) s.value = L(it.n);
        box.hidden = true;
        $("#qjChips").hidden = true;
        setPicked(it);
        paintJudge(it);
        const inp = $("#jIn"); if (inp) inp.focus({ preventScroll: true });
      });
    };
    const load = async (s) => {
      const results = $("#qjResults"), judgeBox = $("#qjJudge"), chips = $("#qjChips");
      if (!results || !judgeBox) return;
      results.innerHTML = `<p class="qj-load">${ko ? "불러오는 중…" : "Loading…"}</p>`;
      judgeBox.innerHTML = `<div class="qj-hint"><b>${ko ? "품목을 고르면 바로 판정합니다" : "Pick an item and judge it"}</b><p>${ko ? "위에서 검색하거나 자주 찾는 품목을 누르세요. 정상 시세와 판정이 이 자리에 나옵니다." : "Search above or tap a common ask — the fair range and verdict appear here."}</p></div>`;
      $("#qjMore").hidden = true;
      $("#qjPicked").hidden = true;
      try { pack = await loadCity(s); } catch (e) {
        results.innerHTML = `<p class="qj-load">${ko ? "이 도시 데이터를 불러오지 못했어요" : "Could not load this city"}</p>`;
        return;
      }
      index = qjIndex(pack);
      chipCount = new Intl.NumberFormat(ko ? "ko-KR" : "en-US").format(pack.items.length);
      const sub = document.querySelector("#qjSearch");
      const chipsRows = quickItems(pack).slice(0, 3);
      chipIds = new Set(chipsRows.map(it => it.id));
      if (chips) {
        chips.hidden = false;
        chips.innerHTML = chipsRows.map(it => `<button type="button" class="qj-chip" data-quick="${esc(it.id)}">${esc(L(it.n))}</button>`).join("");
        chips.querySelectorAll("[data-quick]").forEach(b => b.onclick = () => {
          const it = pack.items.find(x => x.id === b.dataset.quick);
          if (!it) return;
          $("#qjSearch").value = L(it.n);
          $("#qjResults").hidden = true;
          chips.hidden = true;
          setPicked(it); paintJudge(it);
          const inp = $("#jIn"); if (inp) inp.focus({ preventScroll: true });
        });
      }
      if (sub) sub.value = "";
      showResults("");
    };
    const search = $("#qjSearch");
    let qjTimer = 0;
    if (search) {
      const onType = () => {
        const q = search.value.trim();
        const cl = $("#qjClear"); if (cl) cl.hidden = !q;
        clearTimeout(qjTimer);
        qjTimer = setTimeout(() => showResults(q), 40);
      };
      search.addEventListener("input", onType);
      search.addEventListener("focus", () => { if (!search.value.trim()) showResults(""); });
      search.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const firstRow = $("#qjResults") && $("#qjResults").querySelector("[data-qj]");
          if (firstRow) { e.preventDefault(); firstRow.click(); }
        }
      });
    }
    const clr = $("#qjClear");
    if (clr) clr.onclick = () => { const s = $("#qjSearch"); s.value = ""; clr.hidden = true; showResults(""); s.focus(); };
    const sel = $("#qjCity");
    if (sel) sel.onchange = () => load(sel.value);
    await load(city0.slug);
    if (itemId) {
      const it = pack && pack.items.find(x => x.id === itemId);
      if (it) {
        const s = $("#qjSearch"); if (s) s.value = L(it.n);
        const r = $("#qjResults"); if (r) r.hidden = true;
        const c = $("#qjChips"); if (c) c.hidden = true;
        setPicked(it); paintJudge(it);
      }
    }
  }

  function affFor(city, it) {
    const isAirport = /airport|공항/i.test(it.n[0] + it.n[1] + it.s[0] + it.s[1]) || it.id.includes("airport");
    if (isAirport) {
      if (city.slug === "seoul") return `<a class="ctx-card" href="${AFF.klookArex}" target="_blank" rel="sponsored noopener noreferrer"><span class="ctx-ico">🚐</span><span><b>${t("transfer")}</b><em>${t("transferSub")}</em></span><span class="ctx-cta">${t("transferSee")} →</span></a>`;
      if (["tokyo", "osaka", "fukuoka"].includes(city.slug)) return `<a class="ctx-card" href="${AFF.klookJp}" target="_blank" rel="sponsored noopener noreferrer"><span class="ctx-ico">🚄</span><span><b>${state.lang === "ko" ? "공항철도·패스 미리 예약" : "Airport rail & passes"}</b><em>${state.lang === "ko" ? "현장 발권 줄을 건너뛰세요" : "Skip the ticket line"}</em></span><span class="ctx-cta">${t("transferSee")} →</span></a>`;
    }
    if (it.c === "ticket" && it.rip > it.f[1] * 2) {
      const s = it.si != null ? city.src[it.si] : city.src[0];
      return `<a class="ctx-card" href="${esc(s ? s.u : "#")}" target="_blank" rel="noopener noreferrer"><span class="ctx-ico">🎫</span><span><b>${t("official")}</b><em>${t("officialSub")}</em></span><span class="ctx-cta">${esc(s ? s.t : "")} →</span></a>`;
    }
    if (city.slug === "bangkok" && it.id.includes("sim") || (it.id.includes("sim") && it.c === "mart")) {
      return `<a class="ctx-card" href="${AFF.airalo}" target="_blank" rel="sponsored noopener noreferrer"><span class="ctx-ico">📱</span><span><b>${t("esim")}</b><em>${t("esimSub")}</em></span><span class="ctx-cta">${t("esimSee")} →</span></a>`;
    }
    return "";
  }

  /* ---------- safety with 1:1 gear ---------- */
  function gearKeyFor(method) {
    // Set per method in data/scams/*.json (wrist / sling / belt); no keyword guessing.
    return method && method.gear ? method.gear : null;
  }
  function gearItem(key) {
    const kr = state.home === "KR" && state.lang === "ko";
    if (kr) {
      const g = KR_GEAR.find(x => x.id === key) || KR_GEAR[0];
      return { href: g.u, img: g.img, brand: "Coupang", name: g.n, why: g.d, price: g.p, rate: g.r, cta: state.lang === "ko" ? "보기" : "View" };
    }
    const m = M.products.find(x => x.id === key) || M.products[0];
    return { href: AFF.amazon(m.asin), img: m.img, brand: "Amazon", name: state.lang === "ko" ? m.name[0] : m.name[1], why: state.lang === "ko" ? m.why[0] : m.why[1], price: "$" + m.price, rate: "★" + m.rating, cta: state.lang === "ko" ? "보기" : "View" };
  }
  function mgCard(key, label) {
    const g = gearItem(key);
    return `<a class="mg" href="${g.href}" target="_blank" rel="sponsored noopener noreferrer">
      <img src="${g.img}" alt="" width="46" height="46" loading="lazy" decoding="async">
      <span class="mg-t"><span class="mg-b">${esc(label)} · ${g.brand}</span><b>${esc(g.name)}</b><em>${esc(g.why)}</em><span class="mg-p">${esc(g.price)} <span>${esc(g.rate)}</span></span></span>
      <span class="mg-c">${esc(g.cta)}</span></a>`;
  }
  function openSafety(city) {
    const lg = state.lang;
    const LEVEL_EN = { "매우 양호": "Very safe", "양호": "Safe", "보통": "Moderate", "주의": "Take care" };
    const RISK_EN = { "낮음": "Low", "보통": "Moderate", "높음": "High" };
    const level = lg === "ko" ? city.safety.level : (LEVEL_EN[city.safety.level] || city.safety.level);
    const risk = city.safety.risk || "";
    const riskTxt = risk ? (lg === "ko" ? `사기·소매치기 ${risk}` : `Scams & pickpockets: ${RISK_EN[risk] || risk}`) : "";
    const safetyLine = lg === "ko" ? `치안 ${level}${riskTxt ? " · " + riskTxt : ""}` : `${level}${riskTxt ? " · " + riskTxt : ""}`;
    const used = new Set();
    const methods = city.safety.methods.map(m => {
      const key = gearKeyFor(m);
      let gear = "";
      if (key && !used.has(key)) { used.add(key); gear = mgCard(key, lg === "ko" ? "이 수법엔 이게 좋아요" : "This one helps here"); }
      return scamRowHTML(m, gear, "method");
    }).join("");
    const rest = (state.home === "KR" && lg === "ko" ? KR_GEAR.map(g => g.id) : M.products.map(g => g.id)).filter(id => !used.has(id)).slice(0, 3);
    const strip = rest.length ? `<h3 class="mg-h">${lg === "ko" ? "가기 전에 챙기면 좋은 것" : "Worth packing before you go"}</h3><div class="mg-row">${rest.map(id => mgCard(id, lg === "ko" ? "준비물" : "Gear")).join("")}</div>` : "";
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:${city.accent}"><svg><use href="#i-shield"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${t("safety")}</h2><p>${esc(city.name[lg === "ko" ? 0 : 1])} · ${esc(safetyLine)}</p></div><button class="iconbtn" data-close aria-label="close"><svg><use href="#i-close"/></svg></button></div>
      <p class="safety-note">${esc(L(city.safety.note))}</p>
      <div class="methods">${methods}</div>
      ${strip}
      <p class="aff-note">${t("aff")}</p>`;
    openSheet();
    $("body").classList.add("locked");
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
  }


  /* ---------- city scams (visible, not hidden in a sheet) ---------- */
  const GEAR_LABEL = { wrist: ["손목 스트랩", "Wrist strap"], sling: ["슬링백", "Sling bag"], belt: ["복대 여권지갑", "Money belt"] };
  function gearMini(key) {
    const g = gearItem(key);
    const lab = GEAR_LABEL[key] ? (GEAR_LABEL[key][state.lang === "ko" ? 0 : 1]) : (state.lang === "ko" ? "준비물" : "Gear");
    return `<a class="mg-mini" href="${g.href}" target="_blank" rel="sponsored noopener noreferrer"><b>${esc(lab)}</b><span>${esc(g.brand)} · ${esc(g.price)}</span><svg><use href="#i-chev"/></svg></a>`;
  }
  function scamSection(city) {
    const ms = (city.safety && city.safety.methods) || [];
    const box = document.createElement("section");
    if (!ms.length) return box;
    box.className = "scam-sec";
    const open = !!state.scamAll;
    const shown = open ? ms : ms.slice(0, 3);
    const used = new Set();
    const rows = shown.map((m) => {
      const key = gearKeyFor(m);
      let gear = "";
      if (key && !used.has(key)) { used.add(key); gear = gearMini(key); }
      return scamRowHTML(m, gear);
    }).join("");
    box.innerHTML = `<div class="scam-top"><span class="scam-ico"><svg><use href="#i-shield"/></svg></span>
        <span class="scam-tt"><b>${esc(t("scamHead"))} ${ms.length}${state.lang === "ko" ? "건" : ""}</b><em>${esc(L(city.safety.note))}</em></span></div>
      <div class="scam-list">${rows}</div>
      <div class="scam-acts">
        ${ms.length > 3 ? `<button class="scam-more" id="scamMore">${open ? esc(t("scamLess")) : `${ms.length - 3}${state.lang === "ko" ? "건 " : " "}${esc(t("scamMore"))}`}<svg class="${open ? "up" : ""}"><use href="#i-chev"/></svg></button>` : ""}
        <button class="scam-all" id="scamAll">${esc(t("scamAll"))}<svg><use href="#i-chev"/></svg></button>
      </div>`;
    const more = box.querySelector("#scamMore");
    if (more) more.onclick = () => { state.scamAll = !state.scamAll; renderBody(city); };
    const all = box.querySelector("#scamAll");
    if (all) all.onclick = () => openSafety(city);
    return box;
  }

  /* ---------- local tips sheet ---------- */
  const AFF_LINK = { airalo: () => AFF.airalo, klook: () => AFF.klookJp, klookSeoul: () => AFF.klookSeoul, klookArex: () => AFF.klookArex, se3: () => "https://3ha.in/r/920036" };
  const AFF_NAME = { airalo: ["Airalo eSIM 보기", "Airalo eSIM"], klook: ["Klook 입장권 보기", "Klook tickets"], klookSeoul: ["Klook 서울 패스", "Klook Seoul pass"], klookArex: ["Klook 공항철도", "Klook airport rail"], se3: ["세시간전 최저가 보기", "3hoursahead deals"] };
  const GUIDE_TABS = [
    { k: "prep", ico: "i-bag" }, { k: "arrive", ico: "i-plane" }, { k: "stay", ico: "i-bed" },
    { k: "eat", ico: "i-food" }, { k: "photo", ico: "i-camera" }, { k: "plan", ico: "i-route" },
    { k: "shop", ico: "i-gift" }, { k: "emergency", ico: "i-medicine" }, { k: "depart", ico: "i-plane" },
  ];
  function guideRows(tp, tab) {
    const rows = [];
    const add = (arr) => (arr || []).forEach(r => rows.push(r));
    if (tab === "prep") add(tp.prep);
    if (tab === "arrive") add(tp.arrive);
    if (tab === "stay") add(tp.stay);
    if (tab === "eat") add(tp.eat);
    if (tab === "photo") { add(tp.photo); add(tp.night); }
    if (tab === "plan") add(tp.plan);
    if (tab === "shop") { add(tp.shop); add(tp.sale); }
    if (tab === "emergency") add(tp.emergency);
    if (tab === "depart") add(tp.depart);
    return rows;
  }
  function tipsParts(city, tab) {
    const tp = city.tips || {};
    const prac = tab === "prep" ? (tp.practical || []).map(x => {
      const href = x.link && AFF_LINK[x.link] ? AFF_LINK[x.link]() : "";
      const label = x.link && AFF_NAME[x.link] ? AFF_NAME[x.link][state.lang === "ko" ? 0 : 1] : "";
      return `<div class="trow prac"><b>${esc(L(x.t))}</b><span>${esc(L(x.b))}</span>${href ? `<a class="tlink" href="${href}" target="_blank" rel="sponsored noopener noreferrer">${esc(label)}<svg><use href="#i-chev"/></svg></a>` : ""}</div>`;
    }).join("") : "";
    const rows = guideRows(tp, tab).map(r => `<li>${esc(L(r))}</li>`).join("");
    const tabs = GUIDE_TABS.map(x => `<button class="gtab${x.k === tab ? " on" : ""}" data-gtab="${x.k}"><span class="gtab-ico"><svg><use href="#${x.ico}"/></svg></span>${esc(t("tg" + x.k.charAt(0).toUpperCase() + x.k.slice(1)))}</button>`).join("");
    const body = `
        ${rows ? `<ul class="glist">${rows}</ul>` : `<p class="gempty">${esc(t("guideEmpty"))}</p>`}
        ${prac ? `<div class="gsub">${esc(t("tipPractical"))}</div><div class="trows">${prac}</div>` : ""}
        <p class="gnote">${esc(t("guideNote"))}</p>`;
    return { tabs, body };
  }
  function openTips(city) {
    const tp = city.tips || {};
    const tab = state.guideTab && guideRows(tp, state.guideTab).length ? state.guideTab : "prep";
    state.guideTab = tab;
    const parts = tipsParts(city, tab);
    const body = $("#sheetBody");
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:${city.accent}"><svg><use href="#i-globe"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${esc(t("guideTitle"))}</h2><p>${esc(L(city.name))} · ${esc(t("guideSub"))}</p></div>
        <button class="iconbtn" data-close aria-label="close"><svg><use href="#i-close"/></svg></button></div>
      <div class="gtabs" id="gTabs">${parts.tabs}</div>
      <div class="gbody" id="gBody">${parts.body}</div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    // tab switch repaints the two panels only — never re-opens (or stacks) the sheet.
    // onclick (not addEventListener) so a second open replaces the handler.
    bindSheetDelegate((e) => {
      const b = e.target.closest("[data-gtab]");
      if (!b) return;
      state.guideTab = b.dataset.gtab;
      const nx = tipsParts(city, state.guideTab);
      $("#gTabs").innerHTML = nx.tabs; $("#gBody").innerHTML = nx.body;
      const act = $("#gTabs").querySelector(".gtab.on");
      if (act) act.scrollIntoView({ inline: "center", block: "nearest" });
      $("#sheet").scrollTop = 0;
    });
  }

  /* ---------- offline sheet ---------- */
  // v11.6: the count is what is actually on disk. A pack the browser refused to
  // store still opens in this tab (memory fallback), and v11.5 counted those —
  // the sheet said 53/53 while 20 cities were gone after a reload.
  function offlineParts(list, cached) {
    const rows = cached.length
      ? cached.map(c => `<span class="off-chip">${esc(L(c.name))}</span>`).join("")
      : `<p class="off-none">${esc(t("offlineNone"))}</p>`;
    const kb = (S.packKB && S.packKB()) || cached.length * 80;
    return `<div class="off-stat" id="offStat"><b>${cached.length}<span>/${list.length}</span></b><em>${esc(t("offlineCached"))}</em><small>${esc(t("offlineSize")(cached.length, kb))}</small></div>
      <div class="off-chips" id="offChips">${rows}</div>`;
  }
  function openOffline() {
    const list = state.list || [];
    const cached = list.filter(c => S.packPersisted(c.slug));
    const body = $("#sheetBody");
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:#38bdf8"><svg><use href="#i-plane"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${esc(t("offlineTitle"))}</h2><p>${esc(t("offlineSub"))}</p></div>
        <button class="iconbtn" data-close aria-label="close"><svg><use href="#i-close"/></svg></button></div>
      <div id="offBody">${offlineParts(list, cached)}</div>
      <button class="btn-primary off-save" id="offSave">${esc(t("offlineSave")(list.length))}</button>
      <p class="aff-note" id="offNote">${esc(t("offlineNeed"))}</p>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    const btn = $("#offSave");
    btn.onclick = async () => {
      btn.disabled = true; btn.textContent = t("offlineSaving");
      const total = list.length;
      let ok = 0; const fails = [];
      const failTxt = () => {
        const extra = fails.length > 4 ? (state.lang === "ko" ? " 외 " + (fails.length - 4) : " +" + (fails.length - 4)) : "";
        return t("offFailList")(fails.length, fails.slice(0, 4).join(", ") + extra);
      };
      for (const c of list) {
        const nm = L(c.name);
        try {
          const r = await fetch("packs/" + c.slug + ".json", { cache: "no-cache" });
          if (!r.ok) throw new Error("http");
          const data = await r.json();
          // a refused write is a failure too — the city will not open after a reload
          const stored = await S.setPack(c.slug, data);
          if (stored === false) { fails.push(nm + " (" + t("offFailStore") + ")"); }
          else ok++;
        } catch (e) { fails.push(nm + " (" + t("offFailNet") + ")"); }
        btn.textContent = `${t("offlineSaving")} ${ok + fails.length}/${total}`;
      }
      try {
        const cl = await fetch("data/citylist.json", { cache: "no-cache" });
        if (cl.ok) S.setCitylist(await cl.json());
      } catch (e) { }
      btn.textContent = fails.length ? t("offStored")(ok, total, fails.length) : `${t("offlineDone")} · ${ok}/${total}`;
      btn.disabled = false;
      toast(fails.length ? failTxt() : `${t("offlineDone")} · ${ok}/${total}`);
      // repaint the two lists inside the open sheet instead of opening it again
      const nowCached = list.filter(c => S.packPersisted(c.slug));
      $("#offBody").innerHTML = offlineParts(list, nowCached);
      const note = $("#offNote");
      if (!S.available() && !nowCached.length) {
        note.textContent = t("offFail"); note.classList.add("off-warn");
      } else if (fails.length) {
        note.innerHTML = `<b>${esc(t("offSummary")(nowCached.length, total))}</b> · ${esc(failTxt())}`;
        note.classList.add("off-warn");
      } else {
        note.textContent = t("offlineNeed"); note.classList.remove("off-warn");
      }
    };
  }

  /* ---------- phrases ---------- */
  /* ---------- show cards: ordering + emergencies ---------- */
  function bigCard(loc, sub, mean, foot) {
    $("#showInner").innerHTML = `<div class="show-loc">${esc(loc)}</div>
      ${sub ? `<div class="show-rom">${esc(sub)}</div>` : ""}
      <div class="show-mean">${esc(mean)}</div>
      <div class="show-foot">${esc(foot || t("showBigHint"))}</div>`;
    $("#showCard").hidden = false;
    syncWakeBtn();
    document.body.classList.add("locked");
  }
  function orderPhrases(city) { return ((M.order || {})[city.countrySlug]) || []; }
  // The hotel note belongs to the city being visited: a multi-stop trip must never
  // show the Bangkok hotel to a Phuket taxi driver.
  const hotelKey = (city) => "hotel_" + (city && city.slug ? city.slug : "city");
  function hotelNote(city) { return S.prefs()[hotelKey(city)] || ""; }
  function emgRows(city) {
    const rows = (city.emg || []).map(e => ({ k: e.k, n: e.n, t: L(e.t), tel: String(e.n).replace(/[^0-9+]/g, "") }));
    const cons = M.consular;
    // 0404 only works from inside Korea; a traveller abroad has to dial the
    // international number. Show the international one and keep the local short
    // code in the label so a call from a Korean phone still makes sense.
    if (cons) {
      const intl = cons.intl || cons.num;
      const local = cons.num && cons.num !== intl ? ` · ${state.lang === "ko" ? "한국에서 " : "in Korea "}${cons.num}` : "";
      rows.push({ k: "consular", n: intl, t: t("consular") + local, tel: cons.tel });
    }
    return rows;
  }
  async function copyText(txt) {
    const val = String(txt || "");
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(val);
      else {
        const ta = document.createElement("textarea");
        ta.value = val; ta.setAttribute("readonly", "");
        ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
        document.body.appendChild(ta); ta.select();
        const done = document.execCommand("copy"); ta.remove();
        if (!done) throw new Error("copy");
      }
      toast(t("copied"));
    } catch (e) { toast(t("copyFail")); }
  }
  /* ---------- show cards, by what the traveller is standing in front of ----------
     v11.6 opened on ten country sentences, so Paris and Bangkok shared five. The
     sheet now has five categories built from the sentence sets the app already
     carries (reviewed country rows, the city's own phrases, the spot option
     words), a fixed emergency panel, and the finger board for an actual order. */
  const SHOW_CATS = [
    { k: "dining", ko: "식당·카페", en: "Eat & cafe", ico: "i-utensils" },
    { k: "taxi", ko: "택시·이동", en: "Taxi & rides", ico: "i-taxi" },
    { k: "shop", ko: "쇼핑·흥정·결제", en: "Shop & pay", ico: "i-bag" },
    { k: "diet", ko: "알레르기·식단", en: "Allergy & diet", ico: "i-medicine" },
    { k: "stay", ko: "숙소·편의", en: "Hotel & practical", ico: "i-bed" },
  ];
  const SHOW_WHEN = {
    dining: ["숟가락 들기 전에", "before you order"],
    taxi: ["차에 타기 직전", "at the kerb"],
    shop: ["값을 물을 때", "asking the price"],
    diet: ["주문 전에 한 번 더", "before ordering"],
    stay: ["프런트·매장에서", "at the desk"],
  };
  // v11.8: the country book carries ten lines; five show-card categories split them
  // three ways, so a category held one or two cards. These are the everyday asks a
  // traveller actually makes, in the country's own language, and each one is filed
  // under the card where it is used.
  const SHOW_EXTRA = {
    "en": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "What do you recommend?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Can I pay by card?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Could I have a receipt, please?" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Two portions, please" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "To the airport, please" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "What's the total?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Can I pay by card?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Please wait here a moment" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Could you show me another one?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Is tax-free shopping available?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "A bag, please" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "I have a peanut allergy" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Do you have vegetarian dishes?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Can you make it gluten-free?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Can I leave my luggage here?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "What's the Wi-Fi password?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "What time is breakfast?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "I'd like to check in" },
    ],
    "th": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "แนะนำอะไรดีครับ/ค่ะ", rom: "nae-nam a-rai dii khráp/khâ", kr: "내남 아라이 디 캅/카" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "จ่ายบัตรได้ไหมครับ/ค่ะ", rom: "jàai bàt dâi mái khráp/khâ", kr: "짜이 받 다이 마이 캅/카" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "ขอใบเสร็จด้วยครับ/ค่ะ", rom: "khɔ̌ɔ bai-sèt dûai khráp/khâ", kr: "커 바이셋 두아이 캅/카" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "ขอสองที่ครับ/ค่ะ", rom: "khɔ̌ɔ sɔ̌ɔng thîi khráp/khâ", kr: "커 송 티 캅/카" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "ไปสนามบินครับ/ค่ะ", rom: "pai sà-nǎam-bin khráp/khâ", kr: "빠이 사남빈 캅/카" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "ทั้งหมดเท่าไหร่ครับ/ค่ะ", rom: "tháng-mòt thâo-rài khráp/khâ", kr: "탕못 타오라이 캅/카" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "จ่ายด้วยบัตรเครดิตได้ไหมครับ/ค่ะ", rom: "jàai dûai bàt khrêe-dìt dâi mái", kr: "짜이 두아이 받 크레딧 다이 마이" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "รอสักครู่นะครับ/ค่ะ", rom: "rɔɔ sàk khrûu khráp/khâ", kr: "러 삭 크루 캅/카" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "ขอดูอันอื่นหน่อยครับ/ค่ะ", rom: "khɔ̌ɔ duu an ʉ̀ʉn nɔ̀i", kr: "커 두 안 으은 노이" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "ขอคืนภาษีได้ไหมครับ/ค่ะ", rom: "khɔ̌ɔ khuʉn phaa-sǐi dâi mái", kr: "커 큰 파시 다이 마이" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "ขอถุงด้วยครับ/ค่ะ", rom: "khɔ̌ɔ thǔng dûai", kr: "커 퉁 두아이" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "แพ้ถั่วครับ/ค่ะ", rom: "pháe thùa khráp/khâ", kr: "패 투아 캅/카" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "มีเมนูเจไหมครับ/ค่ะ", rom: "mii mee-nuu jee mái", kr: "미 메누 제 마이" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "ไม่ใส่แป้งสาลีได้ไหมครับ/ค่ะ", rom: "mâi sài pâeng sǎa-lii dâi mái", kr: "마이 싸이 팽 살리 다이 마이" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "ฝากกระเป๋าได้ไหมครับ/ค่ะ", rom: "fàak krà-pǎo dâi mái", kr: "파크 끄라빠오 다이 마이" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "รหัสไวไฟคืออะไรครับ/ค่ะ", rom: "rá-hàt wai-fai khʉʉ a-rai", kr: "라핫 와이파이 크 아라이" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "อาหารเช้าเริ่มกี่โมงครับ/ค่ะ", rom: "aa-hǎan cháo rə̂əm kìi moong", kr: "아한 차오 름 키 몽" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "ขอเช็คอินครับ/ค่ะ", rom: "khɔ̌ɔ chék-in khráp/khâ", kr: "커 첵인 캅/카" },
    ],
    "ja": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "おすすめは何ですか？", rom: "osusume wa nan desu ka", kr: "오스스메 와 난 데스까" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "カードで払えますか？", rom: "kādo de haraemasu ka", kr: "카도 데 하라에마스까" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "二人分お願いします", rom: "futari-bun onegaishimasu", kr: "후타리분 오네가이시마스" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "空港までお願いします", rom: "kūkō made onegaishimasu", kr: "쿠코 마데 오네가이시마스" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "全部でいくらですか？", rom: "zenbu de ikura desu ka", kr: "젠부 데 이쿠라 데스까" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "クレジットカードは使えますか？", rom: "kurejitto kādo wa tsukaemasu ka", kr: "쿠레짓토 카도 와 츠카에마스까" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "ここで少し待ってください", rom: "koko de sukoshi matte kudasai", kr: "코코 데 스코시 맛테 쿠다사이" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "別のものを見せてください", rom: "betsu no mono o misete kudasai", kr: "베츠노 모노 오 미세테 쿠다사이" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "免税できますか？", rom: "menzei dekimasu ka", kr: "멘제이 데키마스까" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "袋をください", rom: "fukuro o kudasai", kr: "후쿠로 오 쿠다사이" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "ピーナッツアレルギーがあります", rom: "pīnattsu arerugī ga arimasu", kr: "피낫츠 아레루기 가 아리마스" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "ベジタリアンメニューはありますか？", rom: "bejitarian menyū wa arimasu ka", kr: "베지타리안 메뉴 와 아리마스까" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "グルテンフリーにできますか？", rom: "guruten furī ni dekimasu ka", kr: "구루텐 후리 니 데키마스까" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "荷物を預かってもらえますか？", rom: "nimotsu o azukatte moraemasu ka", kr: "니모츠 오 아즈캇테 모라에마스까" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Wi-Fiのパスワードは何ですか？", rom: "waifai no pasuwādo wa nan desu ka", kr: "와이파이 노 파스와도 와 난 데스까" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "朝食は何時からですか？", rom: "chōshoku wa nanji kara desu ka", kr: "초쇼쿠 와 난지 카라 데스까" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "チェックインをお願いします", rom: "chekku in o onegaishimasu", kr: "첵쿠인 오 오네가이시마스" },
    ],
    "zh": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "有什么推荐的？", rom: "yǒu shénme tuījiàn de", kr: "유 션머 투이지앤 더" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "可以刷卡吗？", rom: "kěyǐ shuākǎ ma", kr: "커이 슈아카 마" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "请给我收据", rom: "qǐng gěi wǒ shōujù", kr: "칭 게이 워 쇼우쥐" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "两份，谢谢", rom: "liǎng fèn, xièxie", kr: "량 펀, 셰셰" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "去机场，谢谢", rom: "qù jīchǎng, xièxie", kr: "취 지창, 셰셰" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "一共多少钱？", rom: "yígòng duōshao qián", kr: "이궁 둬샤오 치엔" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "可以刷卡吗？", rom: "kěyǐ shuākǎ ma", kr: "커이 슈아카 마" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "请在这里等一下", rom: "qǐng zài zhèlǐ děng yíxià", kr: "칭 짜이 저리 덩 이샤" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "可以看别的吗？", rom: "kěyǐ kàn bié de ma", kr: "커이 칸 비에 더 마" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "可以退税吗？", rom: "kěyǐ tuìshuì ma", kr: "커이 투이수이 마" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "请给我袋子", rom: "qǐng gěi wǒ dàizi", kr: "칭 게이 워 다이쯔" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "我对花生过敏", rom: "wǒ duì huāshēng guòmǐn", kr: "워 두이 화성 궈민" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "有素食吗？", rom: "yǒu sùshí ma", kr: "유 수스 마" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "可以无麸质吗？", rom: "kěyǐ wú fūzhì ma", kr: "커이 우 푸즈 마" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "可以寄放行李吗？", rom: "kěyǐ jìfàng xínglǐ ma", kr: "커이 지팡 싱리 마" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Wi-Fi密码是多少？", rom: "Wi-Fi mìmǎ shì duōshao", kr: "와이파이 미마 스 둬샤오" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "早餐几点开始？", rom: "zǎocān jǐ diǎn kāishǐ", kr: "짜오찬 지 디앤 카이스" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "我想办入住", rom: "wǒ xiǎng bàn rùzhù", kr: "워 샹 반 루주" },
    ],
    "zh-hant": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "有什麼推薦的？", rom: "yǒu shénme tuījiàn de", kr: "유 션머 투이지앤 더" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "可以刷卡嗎？", rom: "kěyǐ shuākǎ ma", kr: "커이 슈아카 마" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "請給我收據", rom: "qǐng gěi wǒ shōujù", kr: "칭 게이 워 쇼우쥐" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "兩份，謝謝", rom: "liǎng fèn, xièxie", kr: "량 펀, 셰셰" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "去機場，謝謝", rom: "qù jīchǎng, xièxie", kr: "취 지창, 셰셰" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "一共多少錢？", rom: "yígòng duōshao qián", kr: "이궁 둬샤오 치엔" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "可以刷卡嗎？", rom: "kěyǐ shuākǎ ma", kr: "커이 슈아카 마" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "請在這裡等一下", rom: "qǐng zài zhèlǐ děng yíxià", kr: "칭 짜이 저리 덩 이샤" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "可以看別的嗎？", rom: "kěyǐ kàn bié de ma", kr: "커이 칸 비에 더 마" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "可以退稅嗎？", rom: "kěyǐ tuìshuì ma", kr: "커이 투이수이 마" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "請給我袋子", rom: "qǐng gěi wǒ dàizi", kr: "칭 게이 워 다이쯔" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "我對花生過敏", rom: "wǒ duì huāshēng guòmǐn", kr: "워 두이 화성 궈민" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "有素食嗎？", rom: "yǒu sùshí ma", kr: "유 수스 마" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "可以無麩質嗎？", rom: "kěyǐ wú fūzhì ma", kr: "커이 우 푸즈 마" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "可以寄放行李嗎？", rom: "kěyǐ jìfàng xínglǐ ma", kr: "커이 지팡 싱리 마" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Wi-Fi密碼是多少？", rom: "Wi-Fi mìmǎ shì duōshao", kr: "와이파이 미마 스 둬샤오" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "早餐幾點開始？", rom: "zǎocān jǐ diǎn kāishǐ", kr: "짜오찬 지 디앤 카이스" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "我想辦入住", rom: "wǒ xiǎng bàn rùzhù", kr: "워 샹 반 루주" },
    ],
    "fr": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Qu'est-ce que vous recommandez ?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Je peux payer par carte ?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Un reçu, s'il vous plaît" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Deux portions, s'il vous plaît" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "À l'aéroport, s'il vous plaît" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "C'est combien en tout ?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Je peux payer par carte ?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Attendez ici un instant, s'il vous plaît" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Vous pouvez m'en montrer un autre ?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "La détaxe est possible ?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Un sac, s'il vous plaît" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Je suis allergique aux cacahuètes" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Vous avez des plats végétariens ?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Sans gluten, c'est possible ?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Je peux laisser mes bagages ?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Quel est le mot de passe du Wi-Fi ?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "Le petit-déjeuner est à quelle heure ?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Je voudrais faire le check-in" },
    ],
    "it": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Cosa mi consiglia?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Posso pagare con la carta?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Uno scontrino, per favore" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Due porzioni, per favore" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "All'aeroporto, per favore" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Quanto è in tutto?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Posso pagare con la carta?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Aspetti qui un momento, per favore" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Me ne fa vedere un altro?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Si può fare il tax free?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Un sacchetto, per favore" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Sono allergico alle arachidi" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Avete piatti vegetariani?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Senza glutine, è possibile?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Posso lasciare i bagagli?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Qual è la password del Wi-Fi?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "A che ora è la colazione?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Vorrei fare il check-in" },
    ],
    "es": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "¿Qué me recomienda?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "¿Puedo pagar con tarjeta?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Un recibo, por favor" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Dos raciones, por favor" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Al aeropuerto, por favor" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "¿Cuánto es en total?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "¿Puedo pagar con tarjeta?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Espere aquí un momento, por favor" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "¿Me enseña otro?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "¿Se puede pedir la devolución de impuestos?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Una bolsa, por favor" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Soy alérgico a los cacahuetes" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "¿Tienen platos vegetarianos?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "¿Sin gluten, es posible?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "¿Puedo dejar el equipaje?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "¿Cuál es la contraseña del wifi?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "¿A qué hora es el desayuno?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Quisiera hacer el check-in" },
    ],
    "pt": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "O que recomenda?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Posso pagar com cartão?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Um recibo, por favor" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Duas doses, por favor" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Para o aeroporto, por favor" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Quanto é ao todo?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Posso pagar com cartão?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Espere aqui um momento, por favor" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Pode mostrar-me outro?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Pode fazer a devolução do IVA?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Um saco, por favor" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Sou alérgico a amendoim" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Têm pratos vegetarianos?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Sem glúten, é possível?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Posso deixar a bagagem?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Qual é a palavra-passe do Wi-Fi?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "A que horas é o pequeno-almoço?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Gostaria de fazer o check-in" },
    ],
    "cs": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Co doporučujete?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Můžu platit kartou?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Účtenku, prosím" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Dvě porce, prosím" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Na letiště, prosím" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Kolik to je celkem?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Můžu platit kartou?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Počkejte tu chvíli, prosím" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Můžete mi ukázat jiný?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Je možné vrácení DPH?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Tašku, prosím" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Mám alergii na arašídy" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Máte vegetariánská jídla?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Bez lepku, je to možné?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Můžu tu nechat zavazadla?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Jaké je heslo k Wi-Fi?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "V kolik hodin je snídaně?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Chtěl bych se ubytovat" },
    ],
    "hu": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Mit ajánl?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Fizethetek kártyával?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Kérek egy nyugtát" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Két adagot, kérem" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "A repülőtérre, kérem" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Mennyi összesen?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Fizethetek kártyával?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Kérem, várjon itt egy kicsit" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Megmutatna egy másikat?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Lehet áfát visszaigényelni?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Kérek egy szatyrot" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Földimogyoró-allergiám van" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Van vegetáriánus étel?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Gluténmentesen elkészíthető?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Itt hagyhatom a csomagomat?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Mi a Wi-Fi jelszava?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "Hánykor van a reggeli?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Szeretnék bejelentkezni" },
    ],
    "tr": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Ne önerirsiniz?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Kartla ödeyebilir miyim?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Fiş alabilir miyim?" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "İki porsiyon, lütfen" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Havalimanına, lütfen" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Toplam ne kadar?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Kartla ödeyebilir miyim?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Burada biraz bekleyin, lütfen" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Başka bir tane gösterebilir misiniz?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Vergi iadesi yapılıyor mu?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Bir poşet, lütfen" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Fıstık alerjim var" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Vejetaryen yemeğiniz var mı?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Glutensiz olabilir mi?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Bagajımı bırakabilir miyim?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Wi-Fi şifresi nedir?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "Kahvaltı saat kaçta?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Giriş yapmak istiyorum" },
    ],
    "ar": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "بماذا تنصحني؟", rom: "bimādhā tanṣaḥunī", kr: "비마자 탄사흐니" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "هل يمكنني الدفع بالبطاقة؟", rom: "hal yumkinunī ad-dafʿ bil-biṭāqa", kr: "할 윰키누니 앗다프 빌비타카" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "فاتورة من فضلك", rom: "fātūra min faḍlik", kr: "파투라 민 파들릭" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "حصتان من فضلك", rom: "ḥiṣṣatān min faḍlik", kr: "히싸탄 민 파들릭" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "إلى المطار من فضلك", rom: "ilā al-maṭār min faḍlik", kr: "일라 알마타르 민 파들릭" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "كم المجموع؟", rom: "kam al-majmūʿ", kr: "캄 알마즈무" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "هل يمكنني الدفع بالبطاقة؟", rom: "hal yumkinunī ad-dafʿ bil-biṭāqa", kr: "할 윰키누니 앗다프 빌비타카" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "انتظر هنا قليلاً من فضلك", rom: "intaẓir hunā qalīlan min faḍlik", kr: "인타지르 후나 칼릴란 민 파들릭" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "هل يمكنني رؤية غيره؟", rom: "hal yumkinunī ruʾyat ghayrih", kr: "할 윰키누니 루야트 가이리" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "هل يمكن استرداد الضريبة؟", rom: "hal yumkin istirdād aḍ-ḍarība", kr: "할 윰킨 이스티르다드 앗다리바" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "كيس من فضلك", rom: "kīs min faḍlik", kr: "키스 민 파들릭" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "لدي حساسية من الفول السوداني", rom: "ladayya ḥasāsiyya min al-fūl as-sūdānī", kr: "라다야 하사시야 민 알풀 앗수다니" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "هل لديكم أطباق نباتية؟", rom: "hal ladaykum aṭbāq nabātiyya", kr: "할 라다이쿰 아트바크 나바티야" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "بدون غلوتين من فضلك", rom: "bidūn ghūtīn min faḍlik", kr: "비둔 글루틴 민 파들릭" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "هل يمكنني ترك أمتعتي؟", rom: "hal yumkinunī tark amtiʿatī", kr: "할 윰키누니 타르크 암티아티" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "ما كلمة مرور الواي فاي؟", rom: "mā kalimat murūr al-wāy fāy", kr: "마 칼리마트 무루르 알와이파이" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "في أي ساعة الفطور؟", rom: "fī ayy sāʿa al-fuṭūr", kr: "피 아이 사아 알푸투르" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "أريد تسجيل الدخول", rom: "urīd tasjīl ad-dukhūl", kr: "우리드 타스질 앗두훌" },
    ],
    "hi": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "आप क्या सुझाव देंगे?", rom: "āp kyā sujhāv deṅge", kr: "아프 캬 수자브 덴게" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "क्या मैं कार्ड से भुगतान कर सकता हूँ?", rom: "kyā maiṁ kārḍ se bhugatān kar saktā hūṁ", kr: "캬 마인 카드 세 부가탄 카르 삭타 훈" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "रसीद दीजिए", rom: "rasīd dījie", kr: "라시드 디지에" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "दो प्लेट, कृपया", rom: "do pleṭ, kṛpayā", kr: "도 플레트 크르파야" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "एयरपोर्ट चलिए", rom: "eyarporṭ chaliye", kr: "에어포트 찰리에" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "कुल कितना है?", rom: "kul kitnā hai", kr: "쿨 키트나 하이" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "कार्ड चलेगा?", rom: "kārḍ calegā", kr: "카드 찰레가" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "यहाँ थोड़ी देर रुकिए", rom: "yahāṁ thoṛī der rukiye", kr: "야한 토리 데르 루키예" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "कोई और दिखाइए", rom: "koī aur dikhāie", kr: "코이 아우르 디카이에" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "टैक्स रिफंड मिलेगा?", rom: "ṭaeks rifaṇḍ milegā", kr: "택스 리펀드 밀레가" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "थैला दीजिए", rom: "thailā dījie", kr: "탤라 디지에" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "मुझे मूंगफली से एलर्जी है", rom: "mujhe mūṅgphalī se elarjī hai", kr: "무제 뭉팔리 세 엘러지 하이" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "शाकाहारी खाना है?", rom: "śākāhārī khānā hai", kr: "샤카하리 카나 하이" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "ग्लूटेन-फ्री मिलेगा?", rom: "glūṭen-frī milegā", kr: "글루텐프리 밀레가" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "सामान यहाँ रख सकता हूँ?", rom: "sāmān yahāṁ rakh saktā hūṁ", kr: "사만 야한 라크 삭타 훈" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "वाई-फाई का पासवर्ड क्या है?", rom: "vāī-fāī kā pāsvarḍ kyā hai", kr: "와이파이 카 파스워드 캬 하이" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "नाश्ता कितने बजे है?", rom: "nāśtā kitne baje hai", kr: "나슈타 키트네 바제 하이" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "चेक-इन करना है", rom: "chek-in karnā hai", kr: "체크인 카르나 하이" },
    ],
    "nl": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Wat raadt u aan?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Kan ik met de kaart betalen?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Een bonnetje, alstublieft" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Twee porties, alstublieft" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Naar de luchthaven, alstublieft" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Hoeveel is het in totaal?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Kan ik met de kaart betalen?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Wacht u hier even, alstublieft" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Kunt u mij een andere laten zien?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Kan ik de btw terugkrijgen?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Een zakje, alstublieft" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Ik ben allergisch voor pinda's" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Hebt u vegetarische gerechten?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Kan het glutenvrij?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Kan ik mijn bagage hier laten?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Wat is het wifiwachtwoord?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "Hoe laat is het ontbijt?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Ik wil graag inchecken" },
    ],
    "de": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Was empfehlen Sie?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Kann ich mit Karte zahlen?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Eine Quittung, bitte" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Zwei Portionen, bitte" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Zum Flughafen, bitte" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Wie viel macht das zusammen?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Kann ich mit Karte zahlen?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Warten Sie bitte kurz hier" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Können Sie mir ein anderes zeigen?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Ist eine Tax-Rückerstattung möglich?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Eine Tüte, bitte" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Ich habe eine Erdnussallergie" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Haben Sie vegetarische Gerichte?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Geht das glutenfrei?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Kann ich mein Gepäck hier lassen?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Wie lautet das WLAN-Passwort?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "Um wie viel Uhr gibt es Frühstück?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Ich möchte einchecken" },
    ],
    "el": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Τι μου προτείνετε;", rom: "Ti mou proteínete", kr: "티 무 프로티네테" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Μπορώ να πληρώσω με κάρτα;", rom: "Boró na pliróso me kárta", kr: "보로 나 플리로소 메 카르타" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Μια απόδειξη, παρακαλώ", rom: "Mia apódeixi, parakaló", kr: "미아 아포딕시, 파라칼로" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Δύο μερίδες, παρακαλώ", rom: "Dýo merídes, parakaló", kr: "디오 메리데스, 파라칼로" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Στο αεροδρόμιο, παρακαλώ", rom: "Sto aerodrómio, parakaló", kr: "스토 아에로드로미오" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Πόσο κάνει συνολικά;", rom: "Póso kánei synoliká", kr: "포소 카니 시놀리카" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Μπορώ να πληρώσω με κάρτα;", rom: "Boró na pliróso me kárta", kr: "보로 나 플리로소 메 카르타" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Περιμένετε εδώ λίγο, παρακαλώ", rom: "Periménete edó lígo, parakaló", kr: "페리메네테 에도 리고" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Μπορείτε να μου δείξετε άλλο;", rom: "Boreíte na mou deíxete állo", kr: "보리테 나 무 딕세테 알로" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Γίνεται επιστροφή ΦΠΑ;", rom: "Gínetai epistrofí FPA", kr: "기네테 에피스트로피 에프피아" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Μια σακούλα, παρακαλώ", rom: "Mia sakoúla, parakaló", kr: "미아 사쿨라" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Έχω αλλεργία στα φιστίκια", rom: "Écho allergía sta fistíkia", kr: "에호 알레르기아 스타 피스티키아" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Έχετε χορτοφαγικά πιάτα;", rom: "Échete chortofagiká piáta", kr: "에헤테 호르토파기카 피아타" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Χωρίς γλουτένη, γίνεται;", rom: "Chorís glouténi, gínetai", kr: "호리스 글루테니, 기네테" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Μπορώ να αφήσω τις αποσκευές μου;", rom: "Boró na afíso tis aposkevés mou", kr: "보로 나 아피소 티스 아포스케베스 무" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Ποιος είναι ο κωδικός του Wi-Fi;", rom: "Poios eínai o kodikós tou Wi-Fi", kr: "피오스 이네 오 코디코스 투 와이파이" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "Τι ώρα είναι το πρωινό;", rom: "Ti óra eínai to proinó", kr: "티 오라 이네 토 프로이노" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Θέλω να κάνω check-in", rom: "Thélo na káno check-in", kr: "텔로 나 카노 체크인" },
    ],
    "id": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Apa yang Anda rekomendasikan?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Bisa bayar pakai kartu?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Struknya, ya" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Dua porsi, ya" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Ke bandara, ya" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Berapa totalnya?" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Bisa bayar pakai kartu?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Tolong tunggu di sini sebentar" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Bisa lihat yang lain?" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Bisa minta pengembalian pajak?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Tolong kantongnya" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Saya alergi kacang tanah" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Ada menu vegetarian?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Bisa tanpa gluten?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Bisa titip bagasi?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Apa kata sandi Wi-Fi?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "Jam berapa sarapannya?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Saya mau check-in" },
    ],

    "vi": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "Bạn gợi ý món gì?", rom: "ban goi y mon gi", kr: "반 고이 몬 지" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Có thể trả bằng thẻ không?", rom: "ko the tra bang the khong", kr: "꼬 테 짜 방 테 콩" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "Cho mình xin hóa đơn", rom: "cho minh xin hoa don", kr: "쪼 민 신 화 된" },
      { cat: "dining", ko: "2인분 주세요", en: "Two portions, please", loc: "Hai phần, cảm ơn", rom: "hai phan, cam on", kr: "하이 판, 깜 언" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "Đến sân bay, cảm ơn", rom: "den san bay, cam on", kr: "덴 산 바이, 깜 언" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "Tổng cộng bao nhiêu?", rom: "tong cong bao nhieu", kr: "똥 콩 바오 니에우" },
      { cat: "taxi", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "Trả bằng thẻ được không?", rom: "tra bang the duoc khong", kr: "짜 방 테 드억 콩" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "Chờ mình một chút nhé", rom: "cho minh mot chut nhe", kr: "쪼 민 못 춧 네" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "Cho mình xem cái khác", rom: "cho minh xem cai khac", kr: "쪼 민 셈 까이 칵" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "Có hoàn thuế không?", rom: "co hoan thue khong", kr: "꼬 호안 투에 콩" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "Cho mình xin túi", rom: "cho minh xin tui", kr: "쪼 민 신 뚜이" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "Mình bị dị ứng đậu phộng", rom: "minh bi di ung dau phong", kr: "민 비 지 응 다우 퐁" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "Có món chay không?", rom: "co mon chay khong", kr: "꼬 몬 짜이 콩" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "Không dùng bột mì được không?", rom: "khong dung bot mi duoc khong", kr: "콩 중 봇 미 드억 콩" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "Mình gửi hành lý được không?", rom: "minh gui hanh ly duoc khong", kr: "민 귀 하인 리 드억 콩" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "Mật khẩu Wi-Fi là gì?", rom: "mat khau wi-fi la gi", kr: "맛 카우 와이파이 라 지" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "Mấy giờ có bữa sáng?", rom: "may gio co bua sang", kr: "머이 지오 꼬 부아 상" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "Mình muốn nhận phòng", rom: "minh muon nhan phong", kr: "민 무온 년 퐁" },
    ],
    "ko": [
      { cat: "dining", ko: "추천 메뉴가 뭐예요?", en: "What do you recommend?", loc: "추천 메뉴가 뭐예요?" },
      { cat: "dining", ko: "카드로 결제되나요?", en: "Can I pay by card?", loc: "카드로 결제되나요?" },
      { cat: "dining", ko: "영수증 주세요", en: "A receipt, please", loc: "영수증 주세요" },
      { cat: "taxi", ko: "공항까지 가 주세요", en: "To the airport, please", loc: "공항까지 가 주세요" },
      { cat: "taxi", ko: "총액이 얼마예요?", en: "What is the total?", loc: "총액이 얼마예요?" },
      { cat: "taxi", ko: "여기서 잠깐 기다려 주세요", en: "Please wait here a moment", loc: "여기서 잠깐 기다려 주세요" },
      { cat: "shop", ko: "다른 것도 보여 주세요", en: "Show me another one", loc: "다른 것도 보여 주세요" },
      { cat: "shop", ko: "면세 되나요?", en: "Is it tax-free?", loc: "면세 되나요?" },
      { cat: "shop", ko: "봉투 주세요", en: "A bag, please", loc: "봉투 주세요" },
      { cat: "diet", ko: "땅콩 알레르기가 있어요", en: "I have a peanut allergy", loc: "땅콩 알레르기가 있어요" },
      { cat: "diet", ko: "채식 메뉴 있나요?", en: "Any vegetarian dishes?", loc: "채식 메뉴 있나요?" },
      { cat: "diet", ko: "글루텐 없이 되나요?", en: "Can it be gluten-free?", loc: "글루텐 없이 되나요?" },
      { cat: "stay", ko: "짐을 맡길 수 있나요?", en: "Can I leave my luggage?", loc: "짐을 맡길 수 있나요?" },
      { cat: "stay", ko: "와이파이 비밀번호가 뭐예요?", en: "What's the Wi-Fi password?", loc: "와이파이 비밀번호가 뭐예요?" },
      { cat: "stay", ko: "조식은 몇 시예요?", en: "What time is breakfast?", loc: "조식은 몇 시예요?" },
      { cat: "stay", ko: "체크인하고 싶어요", en: "I'd like to check in", loc: "체크인하고 싶어요" },
    ],
  };
  // One more diet line: some countries' ten rows file ice and water under the
  // dining card, so the allergy card could stop at four. "Less salt" belongs to
  // the diet card everywhere and is understood at any kitchen.
  // Family and allergy: the four asks a group actually makes at a counter. Same
  // place as the other everyday lines (everyday asks of this country's language),
  // kept apart so a language without a family row simply shows none.
  const SHOW_FAMILY = {
    en: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "A taxi for four, please" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "Is it wheelchair accessible?" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "Can I rent a stroller?" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "Could you check with the kitchen?" },
    ],
    ja: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "4人乗りのタクシーをお願いします", rom: "yo-nin nori no takushii o onegai shimasu", kr: "요닌 노리노 타쿠시-오 오네가이시마스" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "車いすで入れますか", rom: "kurumaisu de hairemasu ka", kr: "쿠루마이스데 하이레마스카" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "ベビーカーを借りられますか", rom: "bebii-kaa o kariraremasu ka", kr: "베비-카-오 카리라레마스카" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "厨房に確認してもらえますか", rom: "chuubou ni kakunin shite moraemasu ka", kr: "추-보-니 카쿠닌 시테 모라에마스카" },
    ],
    zh: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "我们要一辆四人坐的出租车", rom: "wǒmen yào yí liàng sì rén zuò de chūzūchē" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "轮椅可以进吗", rom: "lúnyǐ kěyǐ jìn ma" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "可以租婴儿车吗", rom: "kěyǐ zū yīng'érchē ma" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "可以跟厨房确认一下吗", rom: "kěyǐ gēn chúfáng quèrèn yíxià ma" },
    ],
    "zh-yue": [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "我哋要一架四座位嘅的士，唔該", rom: "ngo dei jiu jat gaa sei zo wai ge dik si, m goi" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "輪椅入唔入得", rom: "leon ji jap m jap dak" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "有冇 BB 車可以租", rom: "jau mou BB ce ho ji zou" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "可唔可以同廚房確認一下", rom: "ho m ho ji tung ceoi fong hok jing jat haa" },
    ],
    th: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "ขอแท็กซี่สี่ที่นั่งครับ/ค่ะ", rom: "khɔ̌ɔ thɛ́k-sîi sìi thîi-nâng khráp/khâ", kr: "커 택시 시 티낭 캅/카" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "รถเข็นวีลแชร์เข้าได้ไหมครับ/ค่ะ", rom: "rót-khěn wiin-chɛɛ khâo dâi mái", kr: "롯켄 윈채 카오 다이 마이" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "เช่ารถเข็นเด็กได้ไหมครับ/ค่ะ", rom: "châo rót-khěn dèk dâi mái", kr: "차오 롯켄 덱 다이 마이" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "ช่วยถามครัวให้หน่อยได้ไหมครับ/ค่ะ", rom: "chûai thǎam khrua hâi nɔ̀i dâi mái", kr: "추아이 탐 크루아 하이 노이 다이 마이" },
    ],
    vi: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "Cho tôi taxi bốn chỗ", rom: "cho toi taxi bon cho", kr: "쩌 토이 택시 본 쩌" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "Xe lăn có vào được không?", rom: "xe lan co vao duoc khong", kr: "세 란 꼬 바오 드억 콩" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "Có thuê xe đẩy em bé không?", rom: "co thue xe day em be khong", kr: "꼬 투에 세 더이 엠 베 콩" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "Nhờ bếp kiểm tra giúp được không ạ?", rom: "nho bep kiem tra giup duoc khong a", kr: "뇨 벱 키엠 짜 줄프 드억 콩 아" },
    ],
    fr: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "Un taxi pour quatre, s'il vous plaît" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "Est-ce accessible en fauteuil roulant ?" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "Peut-on louer une poussette ?" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "Pouvez-vous vérifier avec la cuisine ?" },
    ],
    es: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "Un taxi para cuatro, por favor" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "¿Es accesible en silla de ruedas?" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "¿Se puede alquilar un carrito de bebé?" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "¿Puede confirmarlo con la cocina?" },
    ],
    it: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "Un taxi per quattro, per favore" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "È accessibile in sedia a rotelle?" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "Si può noleggiare un passeggino?" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "Può verificare con la cucina?" },
    ],
    de: [
      { cat: "stay", ko: "4인 택시 되나요?", en: "A taxi for four, please", loc: "Ein Taxi für vier, bitte" },
      { cat: "stay", ko: "휠체어로 들어갈 수 있나요?", en: "Is it wheelchair accessible?", loc: "Ist es rollstuhlgerecht?" },
      { cat: "stay", ko: "유아차 대여 되나요?", en: "Can I rent a stroller?", loc: "Kann man einen Kinderwagen leihen?" },
      { cat: "diet", ko: "주방에 확인해 주세요", en: "Could you check with the kitchen?", loc: "Können Sie das mit der Küche abklären?" },
    ],
  };
  const SHOW_SALT = {
    en: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Less salt, please" },
    th: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "ไม่เค็มมากครับ/ค่ะ", rom: "mâi khem mâak", kr: "마이 켐 막" },
    vi: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Ít mặn ạ", rom: "it man a", kr: "잇 믄 아" },
    ja: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "塩少なめでお願いします", rom: "shio sukuname de onegaishimasu", kr: "시오 스쿠나메데 오네가이시마스" },
    zh: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "少盐，谢谢", rom: "shǎo yán, xièxie", kr: "샤오 옌, 셰셰" },
    "zh-hant": { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "少鹽，謝謝", rom: "shǎo yán, xièxie", kr: "샤오 옌, 셰셰" },
    fr: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Moins salé, s'il vous plaît" },
    it: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Meno sale, per favore" },
    es: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Con poca sal, por favor" },
    pt: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Com pouco sal, por favor" },
    cs: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Méně slané, prosím" },
    hu: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Kevesebb sóval, kérem" },
    tr: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Az tuzlu olsun, lütfen" },
    ar: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "ملح أقل من فضلك", rom: "milḥ aqall min faḍlik", kr: "밀흐 아칼 민 파들릭" },
    hi: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "कम नमक, कृपया", rom: "kam namak, kṛpayā", kr: "캄 나막, 크르파야" },
    nl: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Minder zout, alstublieft" },
    de: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Bitte weniger salzig" },
    el: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Λιγότερο αλάτι, παρακαλώ", rom: "Ligótero aláti, parakaló", kr: "리고테로 알라티, 파라칼로" },
    id: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "Kurangi garamnya" },
    ko: { ko: "덜 짜게 해 주세요", en: "Less salt, please", loc: "덜 짜게 해 주세요" },
  };
  function catOfSentence(r) {
    const s = `${r.ko || ""} ${r.en || ""}`;
    if (/화장실|restroom|toilet|와이파이|wifi|짐|luggage|프런트|front desk/i.test(s)) return "stay";
    if (/미터|meter|세워|stop here|pull over|총액|total fare|정액|flat fare/i.test(s)) return "taxi";
    if (/맵|spicy|고수|coriander|땅콩|peanut|덜 짜|짜지|salt|알레르|allerg|글루텐|gluten/i.test(s)) return "diet";
    // the table, not the till: water, ice, a box, the bill, a seat charge
    if (/물|water|포장|takeaway|to go|서비스|service|자릿세|seat charge|오토오시|계산서|bill|영수증|receipt|얼음|ice/i.test(s)) return "dining";
    return "shop";
  }
  const PHR_CAT = { meter: "taxi", howmuch: "shop", cheap: "shop", toomuch: "shop", dcc: "shop", no: "shop", receipt: "dining", otoshi: "dining" };
  const PHR_KO = { meter: "미터기·총액", howmuch: "값 물기", cheap: "깎아 달라", toomuch: "비싸다", dcc: "현지 통화로", no: "사양합니다", receipt: "영수증", otoshi: "자릿세" };
  // A country whose food is not spicy does not need "not spicy" as its first diet card:
  // in Paris it is the line nobody says. The country's own reviewed rows still apply.
  const SPICY_COUNTRIES = new Set(["thailand", "vietnam", "indonesia", "malaysia", "singapore", "china", "taiwan", "south-korea", "japan", "india", "mexico", "turkiye", "morocco", "egypt", "united-arab-emirates", "uae", "philippines"]);
  function showCardRows(city, cat) {
    const ko = state.lang === "ko";
    const out = [], seen = new Set();
    const push = (r) => {
      if (!r || !r.loc) return;
      const key = String(r.loc).replace(/\s+/g, "").toLowerCase();
      const keyKo = String(r.ko || "").replace(/\s+/g, "");
      // the same request can arrive as the city's phrase and the country's book line:
      // compare both the sentence and the option it stands for
      const mid = r.id || Object.keys(OPT_MATCH).find(k => OPT_MATCH[k].test(r.ko || "") || OPT_MATCH[k].test(r.en || ""));
      if (seen.has(key) || (keyKo && seen.has("ko:" + keyKo)) || (mid && seen.has("opt:" + mid))) return;
      seen.add(key); if (keyKo) seen.add("ko:" + keyKo); if (mid) seen.add("opt:" + mid);
      out.push(r);
    };
    // 1. the city's own reviewed lines come first: they are what differs here
    ((city.phr) || []).forEach(p => {
      if ((PHR_CAT[p.id] || "shop") !== cat) return;
      push({ loc: p.loc, rom: p.rom, kr: p.kr, ko: p.ko || PHR_KO[p.id] || "", en: p.en || p.ko || "" });
    });
    // 2. the country book, filed under the thing each line is for
    orderPhrases(city).forEach(r => { if (catOfSentence(r) === cat) push(r); });
    // 3. options this city's spots carry — the only place "sauce on the side" lives
    if (cat === "diet" || cat === "dining") {
      const spicy = SPICY_COUNTRIES.has(city.countrySlug);
      const want = cat === "diet"
        ? [spicy ? "mild" : null, "coriander", "peanut", "less-salt", "sauce", "tap-water", "less-cooked"].filter(Boolean)
        : ["water", "takeaway", "check-cover"];
      want.forEach(id => {
        const hit = showOptionSource(city, id);
        if (hit) push(Object.assign({ ko: optLabel(id, ko), en: optLabel(id, !ko) }, hit));
      });
    }
    // 4. the everyday asks in this country's language: recommend, card, receipt,
    // luggage, Wi-Fi. Without them a category held one or two cards.
    const lang = ORDER_LANG_BY_COUNTRY[city.countrySlug] || "en";
    (SHOW_EXTRA[lang] || []).forEach(r => {
      if (r.cat !== cat) return;
      push({ loc: r.loc, rom: r.rom || "", kr: r.kr || "", ko: r.ko, en: r.en });
    });
    (SHOW_FAMILY[lang] || []).forEach(r => {
      if (r.cat !== cat) return;
      push({ loc: r.loc, rom: r.rom || "", kr: r.kr || "", ko: r.ko, en: r.en });
    });
    if (cat === "diet" && SHOW_SALT[lang]) {
      const r = SHOW_SALT[lang];
      push({ loc: r.loc, rom: r.rom || "", kr: r.kr || "", ko: r.ko, en: r.en });
    }
    return out.slice(0, 12);
  }
  // the first spot in this city whose data can say this option in its own words
  function showOptionSource(city, id) {
    const data = SPOTS.data && SPOTS.data.cities && SPOTS.data.cities[city.slug];
    if (!data) return null;
    for (const s of (data.spots || [])) {
      const p = spotOption(city, s, id);
      if (p && p[0]) return { loc: p[0], rom: p[1] || "", kr: p[2] || "" };
    }
    return null;
  }
  function showCardsBody(city, tab) {
    const lg = state.lang === "ko";
    if (tab === "help") {
      const emg = emgRows(city).map(e => `<div class="emg-item"><a class="emg" href="tel:${esc(e.tel)}"><b>${esc(e.n)}</b><span>${esc(e.t)}</span></a><button class="emg-copy" data-copy="${esc(e.n)}" aria-label="${esc(t("copyNum"))} ${esc(e.n)}" title="${esc(t("copyNum"))}"><svg><use href="#i-copy"/></svg></button></div>`).join("");
      const hotel = hotelNote(city);
      return `<div class="emg-title">${esc(t("emgTitle"))}<em>${esc(t("emgHint"))}</em></div>
        <div class="emg-grid">${emg}</div>
        <div class="hotel-box"><div class="hb-head"><b>${esc(t("hotelTitle"))}</b><em>${esc(t("hotelOffline"))} · ${esc(L(city.name))}</em></div>
          <input id="hotelNote" type="text" maxlength="90" placeholder="${esc(t("hotelPh"))}" value="${esc(hotel)}">
          <div class="hb-acts"><button class="btn-ghost" id="hotelBig">${esc(t("showIt"))}</button><button class="btn-primary hb-save" id="hotelSave">${esc(t("hotelSave"))}</button></div></div>
        ${refusalThreeCardBlock(city)}`;
    }
    if (!orderPhrases(city).length && !(city.phr || []).length) return `<p class="gempty">${esc(t("guideEmpty"))}</p>`;
    const cat = state.showCat || "dining";
    const rows = showCardRows(city, cat);
    const chip = (c) => {
      const n = showCardRows(city, c.k).length;
      return `<button type="button" class="chip show-cat${cat === c.k ? " on" : ""}" data-scat="${c.k}"><svg class="sc-ico"><use href="#${c.ico}"/></svg>${esc(lg ? c.ko : c.en)}<b class="cn">${n}</b></button>`;
    };
    const row = (o, i) => `<button class="show-row" data-scard="${esc(cat)}|${i}">
        <span class="sr-txt"><b>${esc(lg ? o.ko : o.en)}</b>
          <span class="sr-loc">${esc(o.loc)}</span>
          <em>${esc((lg && o.kr) ? o.kr : o.rom)}</em>
          <span class="sr-when">${esc((SHOW_WHEN[cat] || ["", ""])[lg ? 0 : 1])}</span></span>
        <svg><use href="#i-chev"/></svg></button>`;
    const dietNote = cat === "diet" ? `<p class="cmp-note">${lg ? "심한 알레르기·식이 제한은 주방 사정에 따라 다를 수 있어요. 이 카드는 첫 확인용으로 쓰고, 중요한 경우 통역 앱이나 병원·숙소에 미리 한 번 더 확인하세요." : "Severe allergies depend on the kitchen; use these as a first check and confirm serious ones with a translation app, your hotel or a clinic."}</p>` : "";
    const stayBox = cat === "stay" ? `<div class="hotel-box"><div class="hb-head"><b>${esc(t("hotelTitle"))}</b><em>${lg ? "프런트·기사에게 보여줄 주소" : "for the desk or a driver"}</em></div>
      <input id="hotelNote" type="text" maxlength="90" placeholder="${esc(t("hotelPh"))}" value="${esc(hotelNote(city))}">
      <div class="hb-acts"><button class="btn-ghost" id="hotelBig">${esc(t("showIt"))}</button><button class="btn-primary hb-save" id="hotelSave">${esc(t("hotelSave"))}</button></div></div>` : "";
    return `<p class="d-small show-hint">${esc(t("orderHint"))}</p>
      <div class="chips scroll-lg show-cats" id="showCats">${SHOW_CATS.map(chip).join("")}</div>
      ${stayBox}
      <div class="show-group"><span>${esc(lg ? (SHOW_CATS.find(c => c.k === cat) || SHOW_CATS[0]).ko : (SHOW_CATS.find(c => c.k === cat) || SHOW_CATS[0]).en)}</span><i>${rows.length}</i></div>
      ${rows.length ? `<div class="show-list">${rows.map(row).join("")}</div>` : `<p class="gempty">${lg ? "이 갈래에 올린 문장이 아직 없습니다. 다른 갈래를 보세요." : "Nothing filed under this heading yet — pick another."}</p>`}
      ${dietNote}
      ${cat === "dining" ? fingerOrderPanel(city) : ""}`;
  }
  function openShowcards(city, tab) {
    if (!city) return;
    // entering from another city must never keep that city's tab
    state.showTab = tab || "order";
    state.showCat = state.showCat || "dining";
    const body = $("#sheetBody");
    const tbtn = (k, label) => `<button class="gtab${state.showTab === k ? " on" : ""}" data-stab="${k}">${esc(label)}</button>`;
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:${city.accent}"><svg><use href="#i-chat"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${esc(t("showTitle"))}</h2><p>${esc(L(city.name))} · ${esc(t("showSub"))}</p></div>
        <button class="iconbtn" data-close aria-label="close"><svg><use href="#i-close"/></svg></button></div>
      <div class="gtabs">${tbtn("order", t("showTabOrder"))}${tbtn("help", t("showTabHelp"))}</div>
      <div class="gbody" id="showBody">${showCardsBody(city, state.showTab)}</div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    bindShowSheet(city);
  }
  function lg2() { return state.lang === "ko"; }
  function bindShowSheet(city, fingerState) {
    const body = $("#sheetBody");
    // one order-board state per open: quantity, base phrase and option picks
    const finger = fingerState || { qty: 1, mods: new Set(), idx: 0 };
    state.finger = finger;
    bindFingerOrder(city, finger);
    bindRefusalThreeCard(city);
    bindSheetDelegate((e) => {
      const tab = e.target.closest("[data-stab]");
      if (tab) {
        state.showTab = tab.dataset.stab;
        body.querySelectorAll("[data-stab]").forEach(b => b.classList.toggle("on", b.dataset.stab === state.showTab));
        $("#showBody").innerHTML = showCardsBody(city, state.showTab);
        // the tab swap replaces the HTML, so both boards are bound again
        bindFingerOrder(city, finger);
        bindRefusalThreeCard(city);
        $("#sheet").scrollTop = 0;
        return;
      }
      const sc = e.target.closest("[data-scat]");
      if (sc) {
        state.showCat = sc.dataset.scat;
        $("#showBody").innerHTML = showCardsBody(city, "order");
        bindFingerOrder(city, finger);
        return;      }
      const card = e.target.closest("[data-scard]");
      if (card) {
        const [cat, i] = card.dataset.scard.split("|");
        const o = showCardRows(city, cat)[+i];
        if (o) bigCard(o.loc, (state.lang === "ko" && o.kr) ? o.kr : o.rom, state.lang === "ko" ? o.ko : o.en);
        return;
      }
      const big = e.target.closest("[data-big]");
      if (big) {
        const o = orderPhrases(city)[+big.dataset.big];
        if (o) bigCard(o.loc, state.lang === "ko" && o.kr ? o.kr : o.rom, state.lang === "ko" ? o.ko : o.en);
        return;
      }
      const cp = e.target.closest("[data-copy]");
      if (cp) { copyText(cp.dataset.copy); return; }
      if (e.target.closest("#hotelSave")) {
        const v = ($("#hotelNote").value || "").trim();
        S.setPref(hotelKey(city), v);
        const okw = S.lastWriteOk();
        toast(okw ? t("hotelSaved") : t("offFail"));
        const btn = e.target.closest("#hotelSave");
        if (btn && okw) {
          btn.classList.add("saved"); btn.textContent = t("hotelSaved");
          setTimeout(() => { if (btn.isConnected) { btn.classList.remove("saved"); btn.textContent = t("hotelSave"); } }, 1700);
        }
        return;
      }
      if (e.target.closest("#hotelBig")) {
        const v = ($("#hotelNote").value || "").trim();
        if (!v) { $("#hotelNote").focus(); return; }
        bigCard(v, "", t("hotelTitle"), t("showBigHint"));
      }
    });
  }

  function showPhrase(p, city) {
    $("#showInner").innerHTML = `<div class="show-lang">${esc(L(city.name))}</div>
      <div class="show-loc">${esc(p.loc)}</div>
      <div class="show-rom">${esc(state.lang === "ko" && p.kr ? p.kr : p.rom)}</div>
      <div class="show-mean">${esc(state.lang === "ko" ? p.ko : p.en)}</div>
      <div class="show-foot">${state.lang === "ko" ? "이 화면을 그대로 보여주세요" : "Show this screen as it is"}</div>`;
    $("#showCard").hidden = false;
    syncWakeBtn();
    document.body.classList.add("locked");
  }
  // "I will pay X" in the country's own language. %s is the number; the line per
  // country lives in data/meta.json (M.offer) so the app and the static pages read
  // the same copy — 22 native-review corrections of 2026-12-01.
  function offerFor(city) { return ((M.offer || {})[city.countrySlug]) || { loc: "I can pay %s", ko: "%s에 해 주세요", en: "I can pay %s" }; }
  function offerPhrase(city, amtTxt) {
    return offerFor(city).loc.replace("%s", amtTxt);
  }
  function roundOffer(amt, cur) {
    // a number a person can actually say out loud
    const step = offerStep(cur);
    return Math.max(step, Math.floor(amt / step) * step);
  }
  function showOffer(city, it, amt) {
    amt = roundOffer(amt, city.cur);
    // keep the cents a EUR/USD counter needs; JPY/THB have none
    const amtTxt = fmtNum(amt, city.cur);
    const o = offerFor(city);
    const loc = offerPhrase(city, amtTxt);
    const back = state.lang === "ko" ? o.ko.replace("%s", amtTxt) : o.en.replace("%s", amtTxt);
    const hint = state.lang === "ko"
      ? `정상 범위 ${range(it, city)} — 이 선을 넘겨 부르지 마세요`
      : `Fair is ${range(it, city)} — do not open above it`;
    $("#showInner").innerHTML = `<div class="show-lang">${esc(L(city.name))} · ${esc(city.cur)}</div>
      <div class="show-loc">${esc(loc)}</div><div class="show-mean">${esc(back)}</div>
      <div class="show-foot">${esc(hint)}</div>`;
    $("#showCard").hidden = false;
    syncWakeBtn();
    document.body.classList.add("locked");
  }
  $("#showClose").onclick = () => closeShowCard();
  // the counter-offer card under the verdict, and the DCC card button, both open the
  // same full-screen show card — one tap from a number to something to hold up.
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-offer]");
    if (!b || !judgeCtx) return;
    e.preventDefault();
    showOffer(judgeCtx.city, judgeCtx.it, +b.dataset.offer);
  });

  /* ---------- report ---------- */
  function openReport(city, it) {
    const isNew = !it;
    const units = t("units");
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:${city.accent}"><svg><use href="#i-${isNew ? "plus" : (it.ic || "food")}"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${t("reportTitle")}</h2><p>${esc(isNew ? t("newItem") : L(it.n))}</p></div><button class="iconbtn" data-close><svg><use href="#i-close"/></svg></button></div>
      ${isNew ? `<label class="fld"><span>${t("newItemName")}</span><input id="rName" type="text" placeholder="${t("newItemPh")}"></label>
      <div class="fld"><span>${t("newItemCat")}</span><div class="chips" id="rCat">${CATS.map((c, i) => `<button class="chip${i === 0 ? " on" : ""}" data-cat="${c}">${esc(catLabel(c))}</button>`).join("")}</div></div>` : ""}
      <label class="fld"><span>${t("reportPrice")} (${city.cur})</span><div class="price-in"><b>${city.sym}</b><input id="rPrice" type="text" inputmode="decimal" placeholder="0"><em id="rHome"></em></div></label>
      <p class="rep-warn" id="rWarn" hidden></p>
      <div class="fld"><span>${t("place")}</span><div class="chips" id="rPlace">${Object.keys(t("places")).map((p, i) => `<button class="chip${i === 0 ? " on" : ""}" data-place="${p}">${esc(t("places")[p])}</button>`).join("")}</div></div>
      <label class="fld"><span>${t("placeName")}</span><input id="rPlaceName" type="text" placeholder="${t("placeNamePh")}"></label>
      <div class="fld"><span>${t("unit")}</span><div class="chips" id="rUnit">${units.map((u, i) => `<button class="chip${i === 0 ? " on" : ""}" data-unit="${esc(u)}">${esc(u)}</button>`).join("")}</div></div>
      <div class="fld"><span>${t("situation")}</span><div class="chips" id="rTag">${["fair", "nego", "rip", "scam"].map((k, i) => `<button class="chip tag-${k}${i === 0 ? " on" : ""}" data-tag="${k}">${t("tagShort")[k]}</button>`).join("")}</div></div>
      <label class="fld"><span>${t("memo")}</span><input id="rMemo" type="text" maxlength="90" placeholder="${t("memoPh")}"></label>
      <p class="rep-guide">${isNew ? "" : (state.lang === "ko" ? `참고 시세 ${range(it, city)} · 메모는 이 기기에만 저장되고 위 시세를 바꾸지 않습니다 (공유 DB 연동 예정).` : `Reference ${range(it, city)} · notes stay on this device and never change the verified range above (shared DB is planned).`)}</p>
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
    const updateWarn = () => {
      if (!warnBox) return;
      const v = numVal(price.value);
      const off = !isNew && isFinite(v) && v > 0 && (v < it.f[0] * 0.4 || v > it.f[1] * 3.5);
      if (off) { warnBox.textContent = t("offWarn"); warnBox.hidden = false; } else { warnBox.hidden = true; }
    };
    price.addEventListener("input", () => {
      const v = numVal(price.value);
      $("#rHome").textContent = isFinite(v) && v > 0 && homeC().cur !== city.cur ? homeAmt(v, city.cur) : "";
      updateWarn();
    });
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    $("#rSubmit").onclick = () => {
      const v = numVal(price.value);
      if (!isFinite(v) || v <= 0) { toast(t("needPrice")); price.focus(); return; }
      const now = Date.now();
      if (S.lastReport && now - S.lastReport() < 30000) { toast(t("oneReport")); return; }
      const unverified = !isNew && (v < it.f[0] * 0.4 || v > it.f[1] * 3.5);
      S.setLastReport(now);
      const rec = { status: unverified ? "unverified" : "verified", flags: 0, price: v, place: sel.place, placeName: $("#rPlaceName").value.trim(), unit: sel.unit, tag: sel.tag, memo: $("#rMemo").value.trim(), ts: Date.now() };
      if (isNew) {
        const name = ($("#rName").value || "").trim() || (state.lang === "ko" ? "내가 제보한 품목" : "My reported item");
        const id = "my-" + Date.now();
        const item = { id, c: sel.cat, ic: CAT_META[sel.cat].ic, n: [name, name], s: [rec.placeName || t("mine"), rec.placeName || t("mine")], f: [v, v], cau: v * 1.3, rip: v * 1.6, tg: [fmtNum(v, city.cur) + " " + city.cur, fmtNum(v, city.cur) + " " + city.cur], tp: [rec.memo || t("myReport"), rec.memo || "My report"], mine: 1, im: CAT_META[sel.cat].ic };
        S.addReport(id, rec); S.addMyItem(city.slug, { item, rec });
        toast(t("saved")); closeSheet(); renderCity(city); return;
      }
      S.addReport(it.id, rec);
      toast(unverified ? t("savedUnverified") : t("saved"));
      closeSheet(); openItem(city, it);
    };
  }

  /* ---------- card payment calculator ---------- */
  let cardSeq = 0;
  /* ---------- v8.0: ++ / 팁 미니 계산기 (카드 시트 안) ---------- */
  function taxBlock(c) {
    const tt = c.tax_tip;
    if (!tt) return "";
    const showMath = c.math_tip && (state.home === "KR" || state.lang === "ko");
    return `<section class="taxbox">
      <div class="tax-head"><b>${esc(t("taxTitle"))}</b><span>${esc(t("taxSub"))}</span></div>
      ${showMath ? `<div class="tax-math"><b>${esc(t("taxMath"))}</b> ${esc(L(c.math_tip))}</div>` : ""}
      <label class="fld"><span>${esc(t("taxMenu"))} · ${esc(c.cur)}</span><div class="price-in"><b>${esc(c.sym)}</b><input id="taxIn" type="text" inputmode="decimal" autocomplete="off" placeholder="0"></div></label>
      ${tt.plus_plus ? `<label class="tax-plus"><input type="checkbox" id="taxPlus">${esc(t("taxPlus"))}</label>` : ""}
      <div class="tax-out" id="taxOut"><span>${esc(t("taxEmpty"))}</span></div>
      <p class="tax-note">${esc(L(tt.note))}</p>
    </section>`;
  }
  function taxCalc(c) {
    const tt = c.tax_tip; const out = $("#taxOut");
    if (!tt || !out) return;
    const amt = numVal($("#taxIn").value);
    if (!isFinite(amt) || amt <= 0) { out.innerHTML = `<span>${esc(t("taxEmpty"))}</span>`; return; }
    const inc = tt.inc !== false;
    const plusEl = $("#taxPlus");
    const plus = !!(plusEl && plusEl.checked);
    const addVat = !inc || plus;
    const vat = Number(tt.vat) || 0, svc = Number(tt.svc) || 0, tip = Number(tt.tip_pct) || 0;
    const vatAmt = addVat ? amt * vat / 100 : 0;
    const svcAmt = amt * svc / 100;
    const tipAmt = amt * tip / 100;
    const total = amt + vatAmt + svcAmt + tipAmt;
    const row = (label, val) => `<div class="tax-row"><span>${esc(label)}</span><b>${esc(val)}</b></div>`;
    out.className = "tax-out on";
    out.innerHTML = row(t("taxMenu"), money(amt, c.sym, c.cur))
      + row(`${t("taxVat")} ${vat}%`, addVat ? "+" + money(vatAmt, c.sym, c.cur) : t("taxIncl"))
      + (svc ? row(`${t("taxSvc")} ${svc}%`, "+" + money(svcAmt, c.sym, c.cur)) : "")
      + (tip ? row(`${t("taxTip")} ${tip}%`, "+" + money(tipAmt, c.sym, c.cur)) : "")
      + `<div class="tax-total"><span>${esc(t("taxTotal"))}</span><b>${esc(money(total, c.sym, c.cur))}</b><em>${esc(homeAmt(total, c.cur))}</em></div>`
      + `<div class="tax-row tax-split"><span>${esc(t("taxSplit"))}</span><b>${esc(money(total / 2, c.sym, c.cur))}</b></div>`;
  }

  function openCard(city, homeMode) {
    const fromHome = homeMode !== undefined ? homeMode : !city;
    const seq = ++cardSeq;
    if (!city) {
      const cached = state.packs["bangkok"];
      if (cached) return openCard(cached, true);
      return loadCity("bangkok")
        .then(p => { if (seq === cardSeq) openCard(p, true); })
        .catch(() => { if (seq === cardSeq) openCard({ cur: "THB", sym: "฿", slug: "bangkok", name: ["방콕", "Bangkok"], phr: [] }, true); });
    }
    const c = city, h = homeC();
    // a card may carry no dcc phrase; the screen still needs a line to show
    const dccP = (c.phr || []).find(p => p.id === "dcc") || {
      loc: state.lang === "ko" ? "현지 통화(" + c.cur + ")로 결제해 주세요" : "Please charge me in " + c.cur,
      rom: "", kr: "", ko: "현지 통화로 결제해 주세요", en: "Please charge me in the local currency"
    };
    const cityOpts = fromHome && state.list ? state.list.map(x => `<option value="${x.slug}"${x.slug === c.slug ? " selected" : ""}>${esc(L(x.name))} · ${x.cur}</option>`).join("") : "";
    $("#sheetBody").innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:#f97316"><svg><use href="#i-card"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${t("cardTitle")}</h2><p>${t("cardSub")}</p></div><button class="iconbtn" data-close><svg><use href="#i-close"/></svg></button></div>
      ${fromHome ? `<label class="fld dcc-city"><span>${t("cardCity")}</span><select id="dccCity">${cityOpts}</select></label>` : ""}
      <div class="dcc-grid">
        <label class="fld"><span>${t("cardLocal")} · ${c.cur}</span><div class="price-in"><b>${c.sym}</b><input id="dccLocal" type="text" inputmode="decimal" placeholder="0"></div></label>
        <label class="fld"><span>${t("cardCharged")} · ${h.cur}</span><div class="price-in"><b>${h.sym}</b><input id="dccCharged" type="text" inputmode="decimal" placeholder="0"></div></label>
      </div>
      <button class="flash-btn dcc-flash" id="dccShowBig"><span class="fb-t">${esc(t("dccBig"))}</span><em>${esc(t("dccBigShow"))}</em></button>
      <div class="dcc-out" id="dccOut"><span>${t("cardEmpty")}</span></div>
      <div class="dcc-steps"><p>${t("cardTip")}</p><p>${t("cardSteps")}</p><p>${t("cardShot")}</p>
        <button class="phrase small" id="dccPhrase"><span class="ph-loc">${esc(dccP.loc)}</span><span class="ph-rom">${esc(state.lang === "ko" && dccP.kr ? dccP.kr : dccP.rom)}</span><span class="ph-mean">${esc(state.lang === "ko" ? dccP.ko : dccP.en)}</span><span class="ph-open"><svg><use href="#i-chev"/></svg></span></button>
      </div>
      ${taxBlock(c)}
      ${groupSplitWidget(c)}`;
    openSheet();
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    if (fromHome) {
      const sel = $("#dccCity");
      if (sel) sel.onchange = () => {
        const nx = state.list.find(x => x.slug === sel.value);
        if (nx) { const pack = state.packs[nx.slug]; if (pack) openCard(pack, true); else loadCity(nx.slug).then(p => { if (seq === cardSeq) openCard(p, true); }); }
      };
    }
    const dp = $("#dccPhrase"); if (dp) dp.onclick = () => showPhrase(dccP, c);
    const dbig = $("#dccShowBig"); if (dbig) dbig.onclick = () => showPhrase(dccP, c);
    const calc = () => {
      const lv = numVal($("#dccLocal").value);
      const cv = numVal($("#dccCharged").value);
      const out = $("#dccOut");
      if (!isFinite(lv) || lv <= 0 || !isFinite(cv) || cv <= 0) { out.className = "dcc-out"; out.innerHTML = `<span>${t("cardEmpty")}</span>`; return; }
      const fair = conv(lv, c.cur, h.cur);
      const extra = cv - fair;
      const pct = (cv / fair - 1) * 100;
      let kind = "good", label = t("cardGood");
      if (pct > 7) { kind = "rip"; label = t("cardRip"); }
      else if (pct > 3) { kind = "bad"; label = t("cardBad"); }
      else if (pct > 1) { kind = "ok"; label = t("cardOk"); }
      out.className = "dcc-out " + kind;
      out.innerHTML = `<div class="dcc-big">${pct > 0 ? "+" : ""}${pct.toFixed(1)}%</div><div class="dcc-label">${label}</div>
        <div class="dcc-rows"><span>${t("cardFair")}</span><b>${h.sym}${fmtNum(fair, h.cur)}</b></div>
        <div class="dcc-rows"><span>${extra >= 0 ? t("cardExtra") : (state.lang === "ko" ? "정상보다 적음" : "Below fair")}</span><b style="color:${extra > 0 ? "#B91C1C" : "#116B37"}">${extra >= 0 ? "+" : "-"}${h.sym}${fmtNum(Math.abs(extra), h.cur)}</b></div>
        <div class="dcc-rows"><span>${t("cardRate")}</span><b>1 ${c.cur} = ${fmtNum(cv / lv, h.cur)} ${h.cur}</b></div>
        <div class="dcc-rows"><span>${t("cardRateNormal")}</span><b>1 ${c.cur} = ${fmtNum(fair / lv, h.cur)} ${h.cur}</b></div>
        ${pct > 1 ? `<div class="dcc-warn">${t("cardTip")}</div>` : ""}`;
    };
    $("#dccLocal").addEventListener("input", calc); $("#dccCharged").addEventListener("input", calc);
    const ti = $("#taxIn");
    if (ti) { ti.addEventListener("input", () => taxCalc(c)); ti.addEventListener("change", () => taxCalc(c)); }
    const tp = $("#taxPlus"); if (tp) tp.addEventListener("change", () => taxCalc(c));
    bindGroupSplit(c);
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
        `<button class="home-row${h.code === state.home ? " on" : ""}" data-code="${h.code}"><span class="hr-flag">${flagBadge(h.code)}</span><b>${esc(h.name[lg === "ko" ? 0 : 1])}</b><em>${h.cur}</em>${h.code === state.home ? "✓" : ""}</button>`).join("");
      $("#homeList").querySelectorAll("[data-code]").forEach(b => b.onclick = () => {
        state.home = b.dataset.code; S.setPref("home", state.home); S.setPref("homeSet", 1);
        syncHomePill();
        closeSheet(); renderHomeBar(); renderCityPicker();
        if (state.city) rerenderCurrent();
      });
    };
    list(); $("#hq").addEventListener("input", list);
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
  }

  /* ======================================================================
     v8.2 — arrival sprint, my-country multiplier, haggle ladder,
     finger order board, refusal cards, group split
     ====================================================================== */

  /* ---------- [1] airport 30-minute survival check ---------- */
  function arrivalSprintCard(city) {
    const ko = state.lang === "ko";
    const meta = (state.list || []).find(c => c.slug === city.slug) || {};
    const air = (meta.m || []).find(m => m.k === "air" || m.k === "transfer" || m.k === "airport") || null;
    const airTxt = air ? (air.f[0] === air.f[1] ? fareRange(air.f, city.sym, city.cur)
      : air.f[0] > 0 ? city.sym + shortNum(air.f[0], city.cur) + "–" + shortNum(air.f[1], city.cur)
        : fareRange(air.f, city.sym, city.cur)) : "";
    const airTip = (city.guide && city.guide.air) ? L(city.guide.air) : "";
    const box = document.createElement("section");
    box.className = "scam-sec arrival-sprint";
    box.innerHTML = `
      <div class="scam-top">
        <span class="scam-ico"><svg><use href="#i-plane"/></svg></span>
        <span class="scam-tt">
          <b>${ko ? "공항 도착 30분 생존 체크" : "First 30 minutes after landing"}</b>
          <em>${ko ? "데이터 · 이동수단 · 현금 · 응급카드만 먼저" : "Data, ride, cash and help card first"}</em>
        </span>
      </div>
      <div class="scam-list">
        <div class="scam-row">
          <b>1. ${ko ? "데이터부터 연결" : "Get data first"}</b>
          <span>${ko ? "공항 와이파이 인증 전에 eSIM을 켜 두면 지도·호출앱이 바로 열립니다." : "Turn the eSIM on before the airport wifi dance — maps and ride apps open at once."}</span>
          <a class="tlink" href="${esc(AFF.airalo)}" target="_blank" rel="sponsored noopener noreferrer">${ko ? "eSIM 옵션 보기" : "See eSIM options"}<svg><use href="#i-chev"/></svg></a>
        </div>
        <div class="scam-row">
          <b>2. ${ko ? "공항 → 시내 기준가" : "Airport → city baseline"}${airTxt ? " · " + esc(airTxt) : ""}</b>
          <span>${esc(airTip || (ko ? "호객 정액보다 공식 철도·버스·호출앱 요금을 먼저 비교하세요." : "Compare official rail, bus or ride-app fares before any flat quote."))}</span>
        </div>
        <div class="scam-row">
          <b>3. ${ko ? "현금 · 카드 · 응급 쇼카드" : "Cash, card and help showcard"}</b>
          <span>${ko ? "소액 현금을 확보하고, 숙소 주소와 비상연락처를 한 화면에 띄워 두세요." : "Keep small bills handy and have your hotel address and emergency number on one screen."}</span>
        </div>
      </div>
      <div class="scam-acts">
        <button type="button" class="scam-more" id="sprintShowBtn">${ko ? "응급·숙소 쇼카드" : "Help & hotel card"}</button>
        <button type="button" class="scam-all" id="sprintGuideBtn">${ko ? "입국·이동 상세" : "Arrival guide"}<svg><use href="#i-chev"/></svg></button>
      </div>`;
    const sb = box.querySelector("#sprintShowBtn");
    if (sb) sb.onclick = () => openShowcards(city, "help");
    const gb = box.querySelector("#sprintGuideBtn");
    if (gb) gb.onclick = () => { state.guideTab = "arrive"; openTips(city); };
    return box;
  }

  /* ---------- [6] how many times my home country ---------- */
  // Only a like-for-like number is printed. v11.6 divided a 30 km airport ride by
  // Seoul's taxi flagfall and a lookout ticket by a Big Mac, so the loudest figure
  // on the sheet was wrong. Now the badge appears for a meal against a home meal —
  // the one comparison the data actually supports — and nowhere else.
  function homeRatioInfo(amtInHome, cat) {
    const h = homeC();
    if (!h || !h.base || !isFinite(amtInHome) || amtInHome <= 0) return null;
    if (cat !== "dining") return null;
    const b = h.base;
    const ref = b.meal || null;
    if (!ref || ref <= 0) return null;
    const mult = amtInHome / ref;
    if (!isFinite(mult) || mult <= 0) return null;
    const rounded = mult < 0.2 ? mult.toFixed(2) : mult.toFixed(1);
    const label = state.lang === "ko"
      ? `${h.short[0]} 한 끼 대비 ${rounded}배`
      : `~${rounded}x a home meal`;
    const tone = mult <= 0.8 ? "good" : (mult >= 1.4 ? "bad" : "mid");
    return { mult, rounded, label, tone };
  }
  function renderHomeMultiplierBadge(it, city) {
    const h = homeC();
    if (!h || h.cur === city.cur || !it || !it.f) return "";
    const inHome = conv(mid(it.f), city.cur, h.cur);
    const info = homeRatioInfo(inHome, it.c);
    if (!info) return "";
    return `<span class="home-ratio-badge ${info.tone}">${esc(info.label)}</span>`;
  }

  /* ---------- [7] three-step haggle ladder ---------- */
  function buildHaggleLadder(it, city, quoted) {
    const cur = city.cur;
    const fairLo = Number(it.f && it.f[0]) || 0;
    const fairHi = Number(it.f && it.f[1]) || fairLo;
    const cau = Number(it.cau) || fairHi * 1.25;
    const rip = Number(it.rip) || cau * 1.3;
    const rawStart = fairLo > 0 ? Math.min(fairHi, Math.max(fairLo * 0.85, fairLo)) : fairHi * 0.7;
    const startAmt = roundOffer(isFinite(quoted) && quoted > rawStart ? Math.min(rawStart, quoted * 0.65) : rawStart, cur);
    const midAmt = roundOffer(offerTargetFor(it, cur), cur);
    const walkAmt = roundOffer(Math.max(midAmt, Math.min(cau, rip * 0.9)), cur);
    const ko = state.lang === "ko";
    return [
      { n: 1, tag: ko ? "시작가" : "Open", amt: startAmt, desc: ko ? "여유 있게 낮춰 부르는 첫 제안" : "Low opening counter" },
      { n: 2, tag: ko ? "타협가" : "Target", amt: midAmt, desc: ko ? "정상 상한 · 합의 목표가" : "Fair ceiling target" },
      { n: 3, tag: ko ? "철수선" : "Walk-away", amt: walkAmt, desc: ko ? "이 선을 넘기면 거절하고 이동" : "Refuse and walk above this" },
    ];
  }
  function renderHaggleLadder(it, city, quoted) {
    if (!it || it.fixed || it.ng === 0) return "";
    const steps = buildHaggleLadder(it, city, quoted);
    const ko = state.lang === "ko";
    // Closed by default: the ladder is three more amounts, so it waits until the
    // traveller asks for the whole negotiation.
    return `<details class="haggle-ladder">
      <summary class="hl-title"><span>${ko ? "3단계 협상 사다리" : "3-step haggle ladder"}</span><span class="hl-open"><i class="hl-o">${ko ? "펼치기" : "open"}</i><i class="hl-c">${ko ? "접기" : "close"}</i><svg class="hl-chev"><use href="#i-chev"/></svg></span></summary>
      ${steps.map(s => `<button type="button" class="show-row hl-step" data-ladder-amt="${s.amt}">
        <span class="hl-n">${s.n}</span>
        <span class="hl-txt"><b>${esc(s.tag)} · ${esc(money(s.amt, city.sym, city.cur))}</b><em>${esc(s.desc)}</em></span>
        <span class="hl-cta">${ko ? "카드" : "Card"}</span>
      </button>`).join("")}
    </details>`;
  }
  function syncHaggleLadder(it, city, quoted) {
    const slot = $("#offerSlot"); if (!slot) return;
    const old = slot.querySelector(".haggle-ladder"); if (old) old.remove();
    if (judgeQuick) return;
    if (!isHaggleable(it)) return;
    if (it.c === "taxi" && postedFareCity(city)) return;
    if (!(quoted > 0) || verdictOf(it, quoted) === "fair") return;
    const html = renderHaggleLadder(it, city, quoted);
    if (!html) return;
    slot.insertAdjacentHTML("beforeend", html);
    slot.querySelectorAll("[data-ladder-amt]").forEach(btn => {
      btn.onclick = (e) => { e.preventDefault(); e.stopPropagation(); showOffer(city, it, +btn.dataset.ladderAmt); };
    });
  }

  /* ---------- [2] night-market / restaurant finger order board ---------- */
  // v11.6 opened this board on the first country sentence, which is a modifier:
  // "show it big" produced "Not spicy, please" as the order. The base row is now
  // what you actually order — the city's signature dishes (or the first spot's
  // menu) — and the options are option phrases, never the base itself.
  function signatureDishes(city) {
    const table = ORDER_DISHES[city.slug];
    if (table && table.length) return table.map(d => ({
      loc: d.local, ko: d.ko, en: d.en, rom: d.rom || "", kr: d.kr || "",
      kind: d.kind || dishKind(null, null, `${d.ko} ${d.local}`),
    }));
    const data = SPOTS.data && SPOTS.data.cities && SPOTS.data.cities[city.slug];
    for (const s of ((data && data.spots) || [])) {
      if (!(s.menu && s.menu.length)) continue;
      if (!(s.k === "food" || s.k === "night")) continue;
      const rows = s.menu.slice(0, 6).map(m => ({
        loc: m.local || (m.n && (m.n[1] || m.n[0])) || "",
        ko: (m.n && m.n[0]) || m.local || "",
        en: (m.n && m.n[1]) || m.local || "",
        rom: m.rom || "", kr: "",
        kind: dishKind(null, s, `${m.local || ""} ${(m.n && (m.n[0] || "")) || ""}`),
      })).filter(d => d.loc);
      if (rows.length) return rows;
    }
    // last resort: the country's first sentence that is a thing to ask for, not a modifier
    return orderPhrases(city).filter(o => !/맵|고수|얼음|빼|덜|sweet|spicy|ice|coriander/i.test(`${o.ko} ${o.en}`))
      .slice(0, 6).map(o => ({ loc: o.loc, ko: o.ko, en: o.en, rom: o.rom || "", kr: o.kr || "", kind: "food" }));
  }
  // The option row follows the dish: a ramen gets broth and noodle asks, a milk tea
  // gets ice and sugar, a steak gets sauce and doneness. The old board held one
  // city-wide list of seven, so Tokyo ramen offered "no ice" and Cairo koshari
  // offered "no coriander". Words come from the spot's own data first, then the
  // country's reviewed sentence, then the language option table.
  function fingerMods(city, kind) {
    const ko = state.lang === "ko";
    const k = kind || "food";
    const ids = (KIND_DEFAULT_OPTS[k] || KIND_DEFAULT_OPTS.food).slice();
    const lang = orderLang(city);
    const out = [];
    ids.forEach(id => {
      const meta = optMeta(id);
      if (meta.spice && !SPICY_COUNTRIES.has(city.countrySlug)) return;
      if (!kindAllows(id, k)) return;
      const base = { id, ko: optLabel(id, ko), en: optLabel(id, !ko) };
      const src = showOptionSource(city, id);
      if (src) { out.push(Object.assign(base, src)); return; }
      const re = OPT_MATCH[id];
      const row = re ? orderPhrases(city).find(x => re.test(x.ko || "") || re.test(x.en || "")) : null;
      if (row) { out.push(Object.assign(base, { loc: row.loc, rom: row.rom || "", kr: row.kr || "" })); return; }
      const dict = ORDER_OPTS[lang] && ORDER_OPTS[lang][id];
      if (dict && dict[0]) out.push(Object.assign(base, { loc: dict[0], rom: dict[1] || "", kr: "" }));
    });
    return out;
  }
  function buildFingerOrder(base, qty, mods) {
    const ko = state.lang === "ko";
    const n = Math.max(1, Math.min(3, Number(qty) || 1));
    const lines = [n > 1 ? base.loc + " ×" + n : base.loc].concat(mods.map(m => m.loc));
    const meanBits = [ko ? base.ko : base.en];
    if (n > 1) meanBits.push(ko ? `${n}인분` : `${n} servings`);
    if (mods.length) meanBits.push(mods.map(m => (ko ? m.ko : m.en)).join(" · "));
    const read = [base.kr || base.rom].concat(mods.map(m => m.kr || m.rom)).filter(Boolean).join(" · ");
    return {
      loc: lines.join("\n"),
      sub: read,
      mean: meanBits.join(" · "),
      foot: ko ? "이 화면을 보여주고 손가락으로 수량·옵션을 짚어 주세요" : "Show this screen and point to the quantity and options",
    };
  }
  function fingerOrderPanel(city) {
    const ko = state.lang === "ko";
    const dishes = signatureDishes(city);
    if (!dishes.length) return "";
    const mods = fingerMods(city, (dishes[0] || {}).kind || "food");
    return `<div class="hotel-box" id="fingerBoard">
      <div class="hb-head"><b>${ko ? "손가락 주문판" : "Finger order board"}</b><em>${ko ? "메뉴·수량·옵션을 고르고 크게 띄우기" : "Pick the dish, count and options, then show it big"}</em></div>
      <div class="finger-label">${ko ? "무엇을" : "What"}</div>
      <div class="finger-chips" id="fingerBase">${dishes.slice(0, 6).map((o, i) => `<button type="button" class="chip${i === 0 ? " on" : ""}" data-fidx="${i}">${esc(ko ? o.ko : o.en)}</button>`).join("")}</div>
      <div class="finger-label">${ko ? "수량" : "How many"}</div>
      <div class="finger-chips" id="fingerQty">${[1, 2, 3].map(n => `<button type="button" class="chip${n === 1 ? " on" : ""}" data-fqty="${n}">${ko ? `${n}인분` : `×${n}`}</button>`).join("")}</div>
      <div class="finger-label">${ko ? "옵션 (여러 개 선택)" : "Options (pick any)"}</div>
      <div class="finger-chips" id="fingerMods">${mods.map(m => `<button type="button" class="chip" data-fmod="${esc(m.id)}">${esc(ko ? m.ko : m.en)}</button>`).join("")}</div>
      <div class="hb-acts"><button type="button" class="btn-primary hb-save" id="fingerLaunchBtn">${ko ? "주문 카드 크게 보기" : "Open the order card"}</button></div>
    </div>`;
  }
  function bindFingerOrder(city, st) {
    const board = $("#fingerBoard"); if (!board) return;
    const dishes = signatureDishes(city);
    const ko = state.lang === "ko";
    if (!st.mods) st.mods = new Set();
    let mods = fingerMods(city, (dishes[st.idx] || dishes[0] || {}).kind || "food");
    const paint = () => {
      board.querySelectorAll("[data-fqty]").forEach(b => b.classList.toggle("on", +b.dataset.fqty === st.qty));
      board.querySelectorAll("[data-fidx]").forEach(b => b.classList.toggle("on", +b.dataset.fidx === st.idx));
      board.querySelectorAll("[data-fmod]").forEach(b => b.classList.toggle("on", st.mods.has(b.dataset.fmod)));
    };
    const bindMods = () => {
      board.querySelectorAll("[data-fmod]").forEach(b => b.onclick = () => {
        const id = b.dataset.fmod;
        if (st.mods.has(id)) st.mods.delete(id); else st.mods.add(id);
        paint();
      });
    };
    // a new base dish swaps the option row and drops any pick that no longer applies
    const paintMods = () => {
      mods = fingerMods(city, (dishes[st.idx] || dishes[0] || {}).kind || "food");
      const allowed = new Set(mods.map(m => m.id));
      for (const id of Array.from(st.mods)) if (!allowed.has(id)) st.mods.delete(id);
      const box = board.querySelector("#fingerMods");
      if (box) box.innerHTML = mods.map(m => `<button type="button" class="chip" data-fmod="${esc(m.id)}">${esc(ko ? m.ko : m.en)}</button>`).join("");
      bindMods(); paint();
    };
    board.querySelectorAll("[data-fqty]").forEach(b => b.onclick = () => { st.qty = +b.dataset.fqty; paint(); });
    board.querySelectorAll("[data-fidx]").forEach(b => b.onclick = () => { st.idx = +b.dataset.fidx; paintMods(); });
    bindMods();
    paint();
    const launch = board.querySelector("#fingerLaunchBtn");
    if (launch) launch.onclick = () => {
      const base = dishes[st.idx] || dishes[0];
      if (!base) return;
      const chosen = mods.filter(m => st.mods.has(m.id));
      const built = buildFingerOrder(base, st.qty, chosen);
      bigCard(built.loc, built.sub, built.mean, built.foot);
    };
  }

  /* ---------- [4] three refusal showcards (no sound) ---------- */
  // 거절 카드는 도시 문장집에서 만든다: 제목도 현지어 원문에서 가져와야 화면의 큰 글씨와
  // 제목이 어긋나지 않는다(도쿄의 meter 문장은 "이 금액이 총액인가요?"다). 문장이 없는
  // 도시는 그 카드를 빼고 남은 카드만 보여준다 — 영어 카드를 섞지 않는다.
  function refusalCardsFor(city) {
    const ko = state.lang === "ko";
    const ph = (id) => (city.phr || []).find(p => p.id === id) || null;
    const defs = [
      { id: "meter", why: ["미터기·총액부터 확인", "Check the meter or the total first"] },
      { id: "toomuch", alt: "cheap", why: ["시세보다 높을 때 선 긋기", "Push back when the quote is high"] },
      { id: "no", why: ["협상이 안 될 때 정중히 마무리", "Polite exit when bargaining stops"] },
    ];
    const out = [];
    for (const d of defs) {
      const p = ph(d.id) || (d.alt ? ph(d.alt) : null);
      if (!p) continue;
      out.push({
        title: ko ? p.ko : p.en,
        why: d.why[ko ? 0 : 1],
        loc: p.loc,
        read: ko ? p.kr : p.rom,
        mean: ko ? p.ko : p.en,
      });
    }
    return out;
  }
  function refusalThreeCardBlock(city) {
    const ko = state.lang === "ko";
    const cards = refusalCardsFor(city);
    return `<div class="refusal-block">
      <div class="emg-title">${ko ? `거절 쇼카드 ${cards.length}종` : `${cards.length} refusal showcards`}<em>${ko ? "누르면 전체 화면" : "Tap for full screen"}</em></div>
      <div class="show-list">
        ${cards.map((c, i) => `<button type="button" class="show-row" data-refuse-idx="${i}">
          <span class="sr-txt"><b>${esc(c.title)}</b><span class="sr-loc">${esc(c.loc)}</span><em>${esc(c.why)}</em></span>
          <svg><use href="#i-chev"/></svg></button>`).join("")}
      </div>
    </div>`;
  }
  function bindRefusalThreeCard(city) {
    const cards = refusalCardsFor(city);
    $$("#sheetBody [data-refuse-idx]").forEach(btn => {
      btn.onclick = () => {
        const c = cards[+btn.dataset.refuseIdx];
        if (!c) return;
        bigCard(c.loc, c.read, c.mean, state.lang === "ko" ? "상대에게 이 화면을 보여주세요" : "Show this screen to them");
      };
    });
  }

  /* ---------- [5] split bill for 2–6 people ---------- */
  function buildGroupSplitSummary(city, total, head, breakdown) {
    const ko = state.lang === "ko";
    const n = Math.max(2, Math.min(6, Number(head) || 2));
    const h = homeC();
    const per = total / n;
    const perHome = h.cur !== city.cur ? homeLabel(conv(per, city.cur, h.cur)) : "";
    const totalHome = h.cur !== city.cur ? homeLabel(conv(total, city.cur, h.cur)) : "";
    const loc = money(total, city.sym, city.cur), perLoc = money(per, city.sym, city.cur);
    if (ko) {
      return [
        `[${L(city.name)} 더치페이 · ${n}인]`,
        `총액: ${loc}${totalHome ? ` (${totalHome})` : ""}`,
        `1인당: ${perLoc}${perHome ? ` (${perHome})` : ""}`,
        breakdown ? `내역: ${breakdown}` : "",
      ].filter(Boolean).join("\n");
    }
    return [
      `[${L(city.name)} split · ${n} people]`,
      `Total: ${loc}${totalHome ? ` (${totalHome})` : ""}`,
      `Per person: ${perLoc}${perHome ? ` (${perHome})` : ""}`,
      breakdown ? `Breakdown: ${breakdown}` : "",
    ].filter(Boolean).join("\n");
  }
  function groupSplitWidget(city) {
    const ko = state.lang === "ko";
    return `<div class="hotel-box" id="groupSplitBox">
      <div class="hb-head"><b>${ko ? "2~6인 더치페이" : "Split the bill (2–6)"}</b><em>${ko ? "1인당 금액과 단톡방 문구" : "Per-person share and a chat-ready line"}</em></div>
      <div class="finger-chips" id="splitHead">${[2, 3, 4, 5, 6].map(n => `<button type="button" class="chip${n === 2 ? " on" : ""}" data-split-n="${n}">${ko ? `${n}인` : `${n}p`}</button>`).join("")}</div>
      <label class="fld"><span>${ko ? `정산할 총액 (${city.cur})` : `Total to split (${city.cur})`}</span>
        <div class="price-in"><b>${esc(city.sym)}</b><input id="splitTotalIn" type="text" inputmode="decimal" autocomplete="off" placeholder="0"></div></label>
      <div class="tax-out" id="splitOut"><span>${ko ? "총액을 입력하면 1인당 금액과 복사 문구가 만들어집니다" : "Enter the total for the per-person share"}</span></div>
      <div class="hb-acts"><button type="button" class="btn-primary hb-save" id="splitCopyBtn">${ko ? "단톡방 문구 복사" : "Copy for chat"}</button></div>
    </div>`;
  }
  function bindGroupSplit(city) {
    const box = $("#groupSplitBox"); if (!box) return;
    let n = 2;
    const refresh = () => {
      const out = $("#splitOut"); if (!out) return;
      const total = numVal($("#splitTotalIn").value);
      const ko = state.lang === "ko";
      if (!isFinite(total) || total <= 0) {
        out.className = "tax-out";
        out.innerHTML = `<span>${ko ? "총액을 입력하면 1인당 금액과 복사 문구가 만들어집니다" : "Enter the total for the per-person share"}</span>`;
        return;
      }
      const per = total / n;
      out.className = "tax-out on";
      out.innerHTML = `<div class="tax-total"><span>${ko ? `1인당 (${n}인)` : `Per person (${n})`}</span><b>${esc(money(per, city.sym, city.cur))}</b><em>${esc(homeAmt(per, city.cur))}</em></div>`;
    };
    box.querySelectorAll("[data-split-n]").forEach(b => b.onclick = () => {
      box.querySelectorAll("[data-split-n]").forEach(x => x.classList.remove("on"));
      b.classList.add("on"); n = +b.dataset.splitN; refresh();
    });
    const inp = $("#splitTotalIn");
    if (inp) inp.addEventListener("input", refresh);
    const cp = $("#splitCopyBtn");
    if (cp) cp.onclick = () => {
      const total = numVal($("#splitTotalIn").value);
      if (!isFinite(total) || total <= 0) { toast(t("needPrice")); if (inp) inp.focus(); return; }
      const taxOut = $("#taxOut");
      const note = taxOut && taxOut.classList.contains("on") ? taxOut.innerText.replace(/\s+/g, " ").trim() : "";
      copyText(buildGroupSplitSummary(city, total, n, note));
    };
  }

  /* ======================================================================
     v8.2 — settings, theme, country checklist, community
     ====================================================================== */

  /* ---------- theme ---------- */
  const isDark = () => document.documentElement.getAttribute("data-theme") === "dark";
  function applyTheme(mode) {
    const dark = mode === "dark";
    if (dark) document.documentElement.setAttribute("data-theme", "dark");
    else document.documentElement.removeAttribute("data-theme");
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#0E1013" : "#FFFFFF");
    // open maps swap their base tiles so night mode is not a white rectangle
    [worldMap, spotCtx && spotCtx.map].forEach(m => refreshTiles(m));
    if (spotCtx && spotCtx.retheme) spotCtx.retheme();
    ["setDark", "tripDark"].forEach(id => {
      const tgl = $("#" + id);
      if (tgl) {
        tgl.classList.toggle("on", dark);
        tgl.setAttribute("aria-checked", dark ? "true" : "false");
      }
    });
  }
  // One place that changes the language: the top bar and the settings sheet both call it.
  function setLang(lang) {
    if (lang !== "ko" && lang !== "en") return;
    state.lang = lang; S.setPref("lang", lang);
    document.documentElement.lang = lang;
    applyLangHome(lang); syncLangButtons(); syncHomePill(); localizeChrome();
    if (state.city) rerenderCurrent(); else renderHome();
    renderQuickBar();
  }

  /* ---------- settings ---------- */
  function openSettings() {
    const ko = state.lang === "ko";
    const h = homeC();
    const dark = isDark();
    const body = $("#sheetBody");
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:var(--brand)"><svg><use href="#i-gear"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "설정" : "Settings"}</h2><p>${ko ? "화면·저장·기준 통화를 한곳에서" : "Display, offline saving, currency"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div class="set-group">
        <div class="set-row static">
          <span class="set-ico"><svg><use href="#i-wallet"/></svg></span>
          <span class="set-txt"><b>${ko ? "야간 모드" : "Night mode"}</b><em>${ko ? "어두운 화면으로 보기" : "Warm dark theme"}</em></span>
          <button type="button" class="switch${dark ? " on" : ""}" id="setDark" role="switch" aria-checked="${dark ? "true" : "false"}" aria-label="${ko ? "야간 모드" : "Night mode"}"><i></i></button>
        </div>
        <button type="button" class="set-row" id="setOffline">
          <span class="set-ico"><svg><use href="#i-plane"/></svg></span>
          <span class="set-txt"><b>${ko ? "오프라인 저장" : "Save for offline"}</b><em>${ko ? "도시 데이터를 기기에 내려받기" : "Download city data to this device"}</em></span>
          <svg class="set-chev"><use href="#i-chev"/></svg>
        </button>
        <button type="button" class="set-row" id="setHome">
          <span class="set-ico">${flagBadge(h.code)}</span>
          <span class="set-txt"><b>${ko ? "기준 통화" : "Baseline currency"}</b><em>${esc(h.name[ko ? 0 : 1])} · ${esc(h.cur)}</em></span>
          <svg class="set-chev"><use href="#i-chev"/></svg>
        </button>
        <div class="set-row static">
          <span class="set-ico"><svg><use href="#i-globe"/></svg></span>
          <span class="set-txt"><b>${ko ? "언어" : "Language"}</b><em>${ko ? "화면 문구와 쇼카드" : "Screen copy and show cards"}</em></span>
          <div class="langsw set-lang"><button data-setlang="ko">KO</button><button data-setlang="en">EN</button></div>
        </div>
      </div>
      <p class="set-note">${ko ? `LocalVible v${VER} · 데이터 기준 ${updatedTxt()} · 설정은 이 기기에만 저장됩니다.` : `LocalVible v${VER} · data ${updatedTxt()} · settings stay on this device.`}</p>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    const tgl = $("#setDark");
    if (tgl) tgl.onclick = () => {
      const next = isDark() ? "light" : "dark";
      applyTheme(next); S.setPref("theme", next);
    };
    const off = $("#setOffline"); if (off) off.onclick = () => openOffline();
    const hm = $("#setHome"); if (hm) hm.onclick = () => openHomeSheet();
    body.querySelectorAll("[data-setlang]").forEach(b => {
      b.classList.toggle("on", b.dataset.setlang === state.lang);
      b.onclick = () => setLang(b.dataset.setlang);
    });
  }

  /* ---------- country checklist ---------- */
  // Entry rules, plugs and ride apps per country, as [한국어, English]. Each line is a
  // reminder to check the official page, not a substitute for it.
  const CHECK_DATA = {
    thailand: { entry: [["무비자 90일", "Visa-free 90 days"], ["태국 디지털 입국카드(TDAC) 사전 작성 — 도착 3일 전부터", "Thailand Digital Arrival Card (TDAC) — open 3 days before arrival"]], plug: ["220V · A/C형(납작·둥근 혼용)", "220V · type A/C"], apps: ["Grab, Bolt, LINE MAN", "Grab, Bolt, LINE MAN"] },
    vietnam: { entry: [["무비자 단기 체류 — 여권 잔여 유효기간 6개월 확인", "Visa-free short stay — passport valid 6+ months"]], plug: ["220V · A/C형", "220V · type A/C"], apps: ["Grab, Be", "Grab, Be"] },
    japan: { entry: [["무비자 90일", "Visa-free 90 days"], ["Visit Japan Web 사전 등록(입국·세관 QR)", "Visit Japan Web pre-registration (immigration + customs QR)"]], plug: ["100V · A형(납작 2핀) · 50/60Hz", "100V · type A · 50/60Hz"], apps: ["Suica/PASMO, GO, PayPay", "Suica/PASMO, GO, PayPay"] },
    taiwan: { entry: [["무비자 90일", "Visa-free 90 days"], ["출국항공권·숙소 주소 준비", "Have your return ticket and hotel address ready"]], plug: ["110V · A형", "110V · type A"], apps: ["Uber, EasyCard(悠遊卡)", "Uber, EasyCard"] },
    singapore: { entry: [["무비자 90일", "Visa-free 90 days"], ["SG Arrival Card — 입국 3일 전부터 무료 작성", "SG Arrival Card — free, from 3 days before arrival"]], plug: ["230V · G형(영국식 3핀)", "230V · type G"], apps: ["Grab, SimplyGo, Google Maps", "Grab, SimplyGo, Google Maps"] },
    indonesia: { entry: [["도착비자(e-VOA) 또는 사전 비자", "Visa on arrival (e-VOA) or pre-arranged visa"], ["발리 관광세 별도 납부", "Bali tourist levy paid separately"]], plug: ["230V · C/F형", "230V · type C/F"], apps: ["Grab, Gojek", "Grab, Gojek"] },
    india: { entry: [["전자비자(e-Visa) 사전 발급 필수", "e-Visa must be issued before you fly"], ["도착 공항에서 비자 확인 줄 별도", "Expect a separate visa check queue on arrival"]], plug: ["230V · C/D형", "230V · type C/D"], apps: ["Uber, Ola", "Uber, Ola"] },
    "south-korea": { entry: [["국내 여행 — 신분증 챙기기", "Domestic trip — bring photo ID"]], plug: ["220V · C/F형", "220V · type C/F"], apps: ["카카오T, 카카오맵", "Kakao T, Kakao Map"] },
    france: { entry: [["솅겐 무비자 90/180일", "Schengen visa-free 90/180 days"], ["ETIAS 시행 여부 출발 전 확인", "Check whether ETIAS is live before you fly"]], plug: ["230V · C/E형", "230V · type C/E"], apps: ["Uber, Bolt, Citymapper", "Uber, Bolt, Citymapper"] },
    spain: { entry: [["솅겐 무비자 90/180일", "Schengen visa-free 90/180 days"], ["바르셀로나 등 관광지 소매치기 주의", "Pickpockets in Barcelona and other sights"]], plug: ["230V · C/F형", "230V · type C/F"], apps: ["Uber, Bolt, Cabify", "Uber, Bolt, Cabify"] },
    "united-kingdom": { entry: [["무비자 6개월", "Visa-free 6 months"], ["영국 ETA(전자여행허가) 사전 신청 — 한국인도 대상", "UK ETA (electronic travel authorisation) — required for Koreans"]], plug: ["230V · G형", "230V · type G"], apps: ["Uber, Bolt, Citymapper", "Uber, Bolt, Citymapper"] },
    italy: { entry: [["솅겐 무비자 90/180일", "Schengen visa-free 90/180 days"], ["주요 유적지 사전 예약", "Book the big sights in advance"]], plug: ["230V · C/F/L형", "230V · type C/F/L"], apps: ["FreeNow, Trenitalia", "FreeNow, Trenitalia"] },
    netherlands: { entry: [["솅겐 무비자 90/180일", "Schengen visa-free 90/180 days"]], plug: ["230V · C/F형", "230V · type C/F"], apps: ["9292, Uber", "9292, Uber"] },
    czechia: { entry: [["솅겐 무비자 90/180일", "Schengen visa-free 90/180 days"], ["프라하 환전소 수수료 확인", "Check the fee at Prague exchange offices"]], plug: ["230V · C/E형", "230V · type C/E"], apps: ["Bolt, PID Lítačka", "Bolt, PID Lítačka"] },
    portugal: { entry: [["솅겐 무비자 90/180일", "Schengen visa-free 90/180 days"]], plug: ["230V · C/F형", "230V · type C/F"], apps: ["Uber, Bolt", "Uber, Bolt"] },
    hungary: { entry: [["솅겐 무비자 90/180일", "Schengen visa-free 90/180 days"], ["부다페스트 승차권은 탑승 전 검표", "Validate the Budapest ticket before boarding"]], plug: ["230V · C/F형", "230V · type C/F"], apps: ["Bolt, BudapestGO", "Bolt, BudapestGO"] },
    turkiye: { entry: [["무비자 90일", "Visa-free 90 days"]], plug: ["230V · C/F형", "230V · type C/F"], apps: ["BiTaksi, Uber", "BiTaksi, Uber"] },
    uae: { entry: [["무비자 90일", "Visa-free 90 days"], ["두바이 호텔 관광세 별도", "Dubai hotel tourist fee charged separately"]], plug: ["230V · G형", "230V · type G"], apps: ["Careem, Uber", "Careem, Uber"] },
    morocco: { entry: [["무비자 90일", "Visa-free 90 days"], ["입국 카드는 기내에서 작성", "Fill the arrival card on the plane"]], plug: ["220V · C/E형", "220V · type C/E"], apps: ["Careem, inDrive", "Careem, inDrive"] },
    egypt: { entry: [["무비자 30일(관광)", "Visa-free 30 days (tourist)"], ["카이로 공항 비자 스티커 줄 확인", "Check the visa-sticker queue at Cairo airport"]], plug: ["220V · C/F형", "220V · type C/F"], apps: ["Uber, Careem", "Uber, Careem"] },
    "united-states": { entry: [["ESTA 사전 승인 필수(유료)", "ESTA approval required (paid)"], ["여권 유효기간 6개월 이상", "Passport valid 6+ months"]], plug: ["120V · A/B형", "120V · type A/B"], apps: ["Uber, Lyft", "Uber, Lyft"] },
    mexico: { entry: [["무비자 90일", "Visa-free 90 days"], ["칸쿤 Visitax(킨타나로오 관광세) 별도", "Cancún Visitax (Quintana Roo tourist tax) separately"]], plug: ["120V · A/B형", "120V · type A/B"], apps: ["Uber, DiDi", "Uber, DiDi"] },
  };
  const CHECK_COMMON = [
    { id: "esim", t: ["eSIM 또는 유심", "eSIM or local SIM"], hint: ["출국 전 개통해 두면 공항에서 지도·호출앱이 바로 열립니다", "Activate before landing so maps and ride apps open at the airport"] },
    { id: "card", t: ["트래블월렛·트래블로그 카드", "Travel debit card"], hint: ["현금 없이 결제하고 ATM 인출까지", "Pay and withdraw without cash"] },
    { id: "cash", t: ["소액 현금", "Small cash"], hint: ["시장·노점·택시 잔돈용", "For markets, stalls and taxi change"] },
    { id: "meds", t: ["상비약", "Basic medicine"], hint: ["해열·소화·지사제, 처방전 사본", "Fever, stomach, prescription copy"] },
    { id: "copy", t: ["여권 사본·사진", "Passport copy"], hint: ["분실 대비 종이·휴대폰 사본", "Paper and phone copy in case of loss"] },
    { id: "adapter", t: ["멀티 어댑터", "Multi adapter"], hint: ["A·C·G형 한 번에", "Covers A, C and G plugs"] },
  ];
  const CHECK_SEC = { entry: ["입국·비자·사전신고", "Entry & pre-arrival"], plug: ["전원·콘센트", "Power & plug"], apps: ["현지 필수 앱", "Local apps"], kit: ["기본 준비물", "Basic kit"] };
  function checkGroups(slug) {
    const i = state.lang === "ko" ? 0 : 1;
    const d = CHECK_DATA[slug] || {};
    const rows = [];
    (d.entry || []).forEach((x, n) => rows.push({ id: "visa" + n, sec: "entry", t: x[i], d: "" }));
    if (d.plug) rows.push({ id: "plug", sec: "plug", t: d.plug[i], d: "" });
    if (d.apps) rows.push({ id: "apps", sec: "apps", t: d.apps[i], d: "" });
    CHECK_COMMON.forEach(c => rows.push({ id: c.id, sec: "kit", t: c.t[i], d: c.hint[i] }));
    return rows;
  }
  const chkKey = (c, id) => "chk_" + c + "_" + id;
  function openChecklist(slug) {
    const ko = state.lang === "ko";
    const countries = [];
    (state.list || []).forEach(c => {
      let g = countries.find(x => x.slug === c.countrySlug);
      if (!g) { g = { slug: c.countrySlug, name: c.country, cities: [] }; countries.push(g); }
      g.cities.push(c);
    });
    const cur = slug || state.chkCountry || (state.city && (state.list || []).find(c => c.slug === state.city) || {}).countrySlug || null;
    state.chkCountry = cur;
    const body = $("#sheetBody");
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:var(--teal)"><svg><use href="#i-check"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "준비물 체크리스트" : "Packing checklist"}</h2><p>${ko ? "나라를 고르면 입국·전원·앱까지" : "Pick a country: entry, power, apps"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <label class="fld chk-country"><span>${ko ? "나라 · 도시" : "Country / city"}</span>
        <select id="chkSel">${cur ? "" : `<option value="" selected disabled>${ko ? "도시·나라를 골라 주세요" : "Choose a country"}</option>`}${countries.map(x => `<option value="${x.slug}"${x.slug === cur ? " selected" : ""}>${esc(x.name[ko ? 0 : 1])} · ${esc(x.cities.map(c => c.name[ko ? 0 : 1]).join(" / "))}</option>`).join("")}</select>
      </label>
      <div id="chkBody"></div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    const sel = $("#chkSel");
    if (sel) sel.onchange = () => { state.chkCountry = sel.value; paintChecklist(); };
    paintChecklist();
    bindSheetDelegate((e) => {
      const row = e.target.closest("[data-chk]");
      if (!row) return;
      const c = state.chkCountry, id = row.dataset.chk;
      const k = chkKey(c, id);
      const prefs = Object.assign({}, S.prefs().chk || {});
      if (prefs[k]) delete prefs[k]; else prefs[k] = 1;
      S.setPref("chk", prefs);
      paintChecklist();
    });
  }
  function paintChecklist() {
    const box = $("#chkBody"); if (!box) return;
    const ko = state.lang === "ko";
    const c = state.chkCountry;
    if (!c) {
      box.innerHTML = `<p class="cmp-note">${ko ? "위에서 나라를 고르면 입국·전원·앱까지 준비물이 나옵니다. 도시를 먼저 열면 그 나라로 자동 선택됩니다." : "Pick a country above and the entry, power and app checklist appears. Opening a city selects its country automatically."}</p>`;
      return;
    }
    const rows = checkGroups(c);
    const prefs = S.prefs().chk || {};
    const done = rows.filter(r => prefs[chkKey(c, r.id)]).length;
    const pct = rows.length ? Math.round((done / rows.length) * 100) : 0;
    box.innerHTML = `
      <div class="chk-progress">
        <div class="chk-bar"><i style="width:${pct}%"></i></div>
        <span>${done}/${rows.length} ${ko ? "완료" : "done"}</span>
      </div>
      ${["entry", "plug", "apps", "kit"].map(g => {
        const list = rows.filter(r => r.sec === g);
        if (!list.length) return "";
        return `<div class="chk-sec">${esc(CHECK_SEC[g][ko ? 0 : 1])}</div>
          ${list.map(r => {
            const on = !!prefs[chkKey(c, r.id)];
            return `<button type="button" class="chk-row${on ? " on" : ""}" data-chk="${esc(r.id)}" aria-pressed="${on}">
              <span class="chk-box"><svg><use href="#i-check"/></svg></span>
              <span class="chk-txt"><b>${esc(r.t)}</b>${r.d ? `<em>${esc(r.d)}</em>` : ""}</span></button>`;
          }).join("")}`;
      }).join("")}
      <p class="chk-note">${ko ? "체크한 항목은 이 기기에 저장됩니다. 입국 규정은 출발 전 공식 사이트에서 한 번 더 확인하세요." : "Ticks stay on this device. Re-check entry rules on the official site before you fly."}</p>`;
  }

  /* ---------- community ---------- */
  // Seed posts are labelled 가이드 in the list: they come from the city guide data, not
  // from other travellers. Only posts written on this device are marked 내 글.
  const COMM_SEED = [
    { city: "bangkok", cat: "tip", by: "가이드", ts: 1795536000000, title: "공항철도 ARL이 제일 싸요", body: "수완나품에서 시내까지 ฿45, 26분. 호객 택시가 부르는 ฿350~580과 비교하면 8배 차이입니다." },
    { city: "bangkok", cat: "warn", by: "가이드", ts: 1795526000000, title: "왕궁 앞 “오늘 문 닫았다”는 호객", body: "공식 매표소에서 휴관일을 직접 확인하세요. 근처 투어로 유인하는 말은 대부분 수수료를 받는 호객입니다." },
    { city: "tokyo", cat: "tip", by: "가이드", ts: 1795516000000, title: "공항철도 vs 리무진버스", body: "나리타에서 시내까지는 스카이라이너·게이세이선이 빠르고, 짐이 많으면 리무진버스가 편합니다. 택시는 2만엔 이상입니다." },
    { city: "tokyo", cat: "tip", by: "가이드", ts: 1795506000000, title: "편의점은 교통카드 한 장으로", body: "Suica에 충전해 두면 편의점·자판기·버스까지 됩니다. 현금만 되는 곳은 드뭅니다." },
    { city: "paris", cat: "warn", by: "가이드", ts: 1795496000000, title: "에펠탑 앞 ‘친구 만들기’ 제안 주의", body: "서명받기·팔찌 씌우기·설문이 모두 소매치기 수법입니다. 가방은 앞으로, 지퍼는 손 닿는 곳에." },
    { city: "paris", cat: "price", by: "가이드", ts: 1795486000000, title: "테라스석과 바 가격이 다릅니다", body: "메뉴판에 comptoir(바)와 salle(홀) 가격이 따로 적혀 있어요. 서서 마시면 더 쌉니다." },
    { city: "da-nang", cat: "tip", by: "가이드", ts: 1795476000000, title: "공항은 그랩이 정액 흥정보다 쌉니다", body: "차량 번호 확인 후 탑승하세요. 호텔 픽업보다 30% 정도 저렴합니다." },
    { city: "barcelona", cat: "warn", by: "가이드", ts: 1795466000000, title: "람블라스 소매치기 3대 수법", body: "지도 보며 서 있기, 가방 열린 채 사진 찍기, 인파 속 셀카가 표적입니다. 한 손은 항상 가방에." },
    { city: "singapore", cat: "price", by: "가이드", ts: 1795456000000, title: "호커센터가 호텔 조식보다 낫습니다", body: "차이펀 3~5 SGD, 콥티 1.2 SGD. 관광지 몰 푸드코트는 1.5~2배입니다." },
    { city: "london", cat: "tip", by: "가이드", ts: 1795446000000, title: "Oyster 대신 컨택리스 카드", body: "같은 요금에 카드 등록 없이 탑승할 수 있고 1일 상한액이 자동 적용됩니다." },
    { city: "taipei", cat: "tip", by: "가이드", ts: 1795436000000, title: "야시장은 18시 이후가 활발", body: "스린·닝샤 야시장 모두 18시 이후에 열기가 올라갑니다. 지하철 2호선으로 접근하세요." },
    { city: "istanbul", cat: "warn", by: "가이드", ts: 1795426000000, title: "그랜드바자르는 시작가의 3분의 1부터", body: "첫 제안의 30~40%부터 부르세요. 카드 결제 시 수수료를 붙이는 가게도 있습니다." },
  ];
  const COMM_CATS = { price: ["물가 제보", "Price"], tip: ["꿀팁", "Tips"], warn: ["주의사항", "Warning"], meet: ["동행", "Meet-up"] };
  function commPosts() {
    const mine = (S.prefs().commPosts || []).map(p => Object.assign({ mine: true }, p));
    return mine.concat(COMM_SEED);
  }
  function openCommunity(slug) {
    const ko = state.lang === "ko";
    state.commCity = slug || state.commCity || (state.city || "all");
    state.commCat = state.commCat || "all";
    const body = $("#sheetBody");
    const cities = (state.list || []).filter(c => c.slug);
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:var(--brand)"><svg><use href="#i-chat"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "커뮤니티" : "Community"}</h2><p>${ko ? "도시별 물가 제보 · 꿀팁 · 주의사항" : "Price reports, tips and warnings by city"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <p class="comm-mode">${ko ? "내가 쓴 글은 이 기기에만 저장돼요. 다른 기기에서는 보이지 않습니다." : "Your posts are saved on this device only — they won’t show up on another phone."}</p>
      <div class="comm-filters">
        <select id="commCity" aria-label="${ko ? "도시" : "City"}">
          <option value="all"${state.commCity === "all" ? " selected" : ""}>${ko ? "모든 도시" : "All cities"}</option>
          ${cities.map(c => `<option value="${c.slug}"${c.slug === state.commCity ? " selected" : ""}>${esc(c.name[ko ? 0 : 1])}</option>`).join("")}
        </select>
        <button type="button" class="comm-write" id="commWrite">${ko ? "글쓰기" : "Write"}</button>
      </div>
      <div class="finger-chips" id="commCat">${["all", "price", "tip", "warn", "meet"].map(k => `<button type="button" class="chip${state.commCat === k ? " on" : ""}" data-ccat="${k}">${k === "all" ? (ko ? "전체" : "All") : COMM_CATS[k][ko ? 0 : 1]}</button>`).join("")}</div>
      <div id="commForm"></div>
      <div id="commList" class="comm-list"></div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    const sel = $("#commCity");
    if (sel) sel.onchange = () => { state.commCity = sel.value; paintCommunity(); };
    bindSheetDelegate((e) => {
      const chip = e.target.closest("[data-ccat]");
      if (chip) { state.commCat = chip.dataset.ccat; paintCommunity(); return; }
      if (e.target.closest("#commWrite")) {
        $("#commForm").innerHTML = commForm();
        bindCommForm();
        return;
      }
    });
    paintCommunity();
  }
  function paintCommunity() {
    const list = $("#commList"); if (!list) return;
    const ko = state.lang === "ko";
    const cat = $("#commCat");
    if (cat) cat.querySelectorAll("[data-ccat]").forEach(b => b.classList.toggle("on", b.dataset.ccat === state.commCat));
    const all = commPosts().filter(p => (state.commCity === "all" || p.city === state.commCity) && (state.commCat === "all" || p.cat === state.commCat));
    all.sort((a, b) => b.ts - a.ts);
    if (!all.length) {
      list.innerHTML = `<p class="comm-empty">${ko ? "이 도시에는 아직 글이 없어요. 첫 글을 남겨 보세요." : "No posts for this city yet. Start the first one."}</p>`;
      return;
    }
    list.innerHTML = all.map(p => {
      const city = (state.list || []).find(c => c.slug === p.city);
      return `<article class="comm-post">
        <div class="cp-top"><span class="cp-cat c-${esc(p.cat)}">${esc((COMM_CATS[p.cat] || COMM_CATS.tip)[ko ? 0 : 1])}</span>${city ? `<span class="cp-city">${esc(city.name[ko ? 0 : 1])}</span>` : ""}<span class="${p.mine ? "cp-mine" : "cp-seed"}">${p.mine ? (ko ? "내 글" : "Mine") : (ko ? "가이드" : "Guide")}</span><span class="cp-when">${esc(fmtDate(p.ts))}</span></div>
        <b>${esc(p.title)}</b>${p.body ? `<p>${esc(p.body)}</p>` : ""}
        <span class="cp-by">${esc(p.by || "")}</span>
      </article>`;
    }).join("");
  }
  function commForm() {
    const ko = state.lang === "ko";
    const cities = (state.list || []).filter(c => c.slug);
    const pre = state.commCity !== "all" ? state.commCity : (state.city || "bangkok");
    return `<div class="comm-form">
      <div class="cf-head"><b>${ko ? "글쓰기" : "New post"}</b><button type="button" class="cf-x" data-cfclose>${ko ? "취소" : "Cancel"}</button></div>
      <label class="fld"><span>${ko ? "도시" : "City"}</span><select id="cfCity">${cities.map(c => `<option value="${c.slug}"${c.slug === pre ? " selected" : ""}>${esc(c.name[ko ? 0 : 1])}</option>`).join("")}</select></label>
      <div class="fld"><span>${ko ? "분류" : "Category"}</span><div class="chips" id="cfCat">${Object.keys(COMM_CATS).map((k, i) => `<button type="button" class="chip${i === 0 ? " on" : ""}" data-cfcat="${k}">${esc(COMM_CATS[k][ko ? 0 : 1])}</button>`).join("")}</div></div>
      <label class="fld"><span>${ko ? "제목" : "Title"}</span><input id="cfTitle" type="text" maxlength="60" placeholder="${ko ? "예: 이 식당 이 가격 맞나요?" : "e.g. Is this price normal?"}"></label>
      <label class="fld"><span>${ko ? "내용" : "Body"}</span><input id="cfBody" type="text" maxlength="300" placeholder="${ko ? "어디서 얼마를 불렀는지 적어 주세요" : "Where and how much were you quoted?"}"></label>
      <button type="button" class="btn-primary submit" id="cfSubmit">${ko ? "올리기" : "Post"}</button>
      <p class="rep-note">${ko ? "이 기기에만 저장됩니다 · 서버 전송 없음" : "Saved in this browser only · not sent to a server"}</p>
    </div>`;
  }
  function bindCommForm() {
    const ko = state.lang === "ko";
    let cat = "price";
    const chips = $$("#cfCat .chip");
    chips.forEach(b => b.onclick = () => { chips.forEach(x => x.classList.remove("on")); b.classList.add("on"); cat = b.dataset.cfcat; });
    const x = $("[data-cfclose]");
    if (x) x.onclick = () => { const box = $("#commForm"); if (box) box.innerHTML = ""; };
    const sub = $("#cfSubmit");
    if (!sub) return;
    sub.onclick = () => {
      const title = ($("#cfTitle").value || "").trim();
      const text = ($("#cfBody").value || "").trim();
      if (!title) { toast(ko ? "제목을 입력하세요" : "Add a title"); $("#cfTitle").focus(); return; }
      const post = { id: "c" + Date.now().toString(36), city: $("#cfCity").value, cat, title, body: text, by: ko ? "나" : "Me", ts: Date.now() };
      const arr = S.prefs().commPosts || [];
      arr.unshift(post);
      S.setPref("commPosts", arr.slice(0, 60));
      state.commCity = post.city; state.commCat = "all";
      const sel = $("#commCity"); if (sel) sel.value = post.city;
      $("#commForm").innerHTML = "";
      paintCommunity();
      toast(S.lastWriteOk() ? (ko ? "글을 올렸습니다 (이 기기에만 저장)" : "Posted (this device only)") : t("offFail"));
    };
  }

  /* ---------- search ---------- */
  async function openSearch() {
    $("#searchWrap").hidden = false; document.body.classList.add("locked");
    const inp = $("#globalQ"); inp.value = ""; inp.focus();
    await ensureSearch();
    renderSearch(""); inp.oninput = () => renderSearch(inp.value);
  }
  async function ensureSearch() {
    if (state.search) return;
    try { const r = await fetch("data/search.json", { cache: "no-cache" }); state.search = await r.json(); S.setSearch(state.search); }
    catch (e) { state.search = S.search() || []; }
  }
  function searchHay(r) {
    const c = state.list && state.list.find(x => x.slug === r.c);
    const city = c ? c.name[0] + " " + c.name[1] + " " + c.country[0] + " " + c.country[1] + " " + c.slug : "";
    return (r.n[0] + " " + r.n[1] + " " + r.s[0] + " " + r.s[1] + " " + (r.t || "") + " " + city).toLowerCase();
  }
  // A Latin token has to sit on a word boundary: "ATM" matched the "atm" inside
  // "spa treatment" and returned 24 spas for a cash-machine search. Hangul has no
  // such trap, and a short Latin token (MRT, BTS, VAT) is matched whole.
  const latinTok = (tk) => /^[a-z0-9]+$/.test(tk);
  function tokHit(hay, tk) {
    if (!latinTok(tk)) return hay.includes(tk);
    const esc2 = tk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp("(^|[^a-z0-9])" + esc2 + "([^a-z0-9]|$)", "i").test(hay);
  }
  function renderSearch(q) {
    const box = $("#searchResults");
    q = (q || "").trim().toLowerCase();
    const toks = q.split(/\s+/).filter(Boolean);
    let rows = state.search || [];
    // every word must appear somewhere: "방콕 망고" = city AND item
    if (toks.length) rows = rows.filter(r => { const h = searchHay(r); return toks.every(tk => tokHit(h, tk)); });
    if (!q) rows = rows.filter(r => !r.kind && ["bangkok", "da-nang", "nha-trang", "tokyo", "osaka", "fukuoka", "taipei"].includes(r.c)).slice(0, 16);
    const seen = new Set(); const out = [];
    for (const r of rows) { const k = r.c + r.i + (r.kind || ""); if (seen.has(k)) continue; seen.add(k); out.push(r); if (out.length >= 80) break; }
    if (!out.length) { box.innerHTML = `<div class="empty">${t("noResult")}</div>`; return; }
    const ko = state.lang === "ko";
    const items = out.filter(r => !r.kind);
    const spots = out.filter(r => r.kind === "spot");
    const vibes = out.filter(r => r.kind === "vibe");
    const needs = out.filter(r => r.kind === "need");
    const cityRow = (slug) => { const c = state.list.find(x => x.slug === slug); return c ? `<div class="sr-city">${esc(L(c.name))} · ${esc(L(c.country))}</div>` : ""; };
    const groups = {};
    items.forEach(r => (groups[r.c] = groups[r.c] || []).push(r));
    let html = "";
    if (needs.length) {
      html += `<div class="sr-sec">${ko ? "현장 절차" : "How to"} <em>${needs.length}</em></div>`;
      html += `<div class="sr-group">${needs.slice(0, 10).map(r => {
        const c = state.list.find(x => x.slug === r.c); if (!c) return "";
        return `<button class="sr-row sr-need" data-nc="${esc(r.c)}" data-nchap="${esc(r.chap || "info")}"><span><i class="sr-tag">${ko ? "가이드" : "guide"}</i>${esc(r.n[ko ? 0 : 1])}<em>· ${esc(L(c.name))}</em></span><svg><use href="#i-chev"/></svg></button>`;
      }).join("")}</div>`;
    }
    if (items.length) {
      html += `<div class="sr-sec">${ko ? "품목" : "Items"} <em>${items.length}</em></div>`;
      html += Object.keys(groups).slice(0, 8).map(slug => {
        const c = state.list.find(x => x.slug === slug); if (!c) return "";
        return `<div class="sr-group">${cityRow(slug)}${groups[slug].slice(0, 6).map(r =>
          `<button class="sr-row" data-c="${slug}" data-i="${esc(r.i)}"><span>${esc(r.n[ko ? 0 : 1])}</span><b>${money(r.f[0], c.sym, c.cur)}${r.f[1] !== r.f[0] ? "–" + fmtNum(r.f[1], c.cur) : ""}</b></button>`).join("")}</div>`;
      }).join("");
    }
    if (spots.length) {
      html += `<div class="sr-sec">${ko ? "스팟" : "Spots"} <em>${spots.length}</em></div>`;
      html += `<div class="sr-group">${spots.slice(0, 12).map(r => {
        const c = state.list.find(x => x.slug === r.c); if (!c) return "";
        const fee = r.f && r.f[0] > 0 ? money(r.f[0], c.sym, c.cur) : (ko ? "무료" : "free");
        return `<button class="sr-row sr-spot" data-sc="${r.c}" data-si="${esc(r.i)}"><span><i class="sr-tag">${ko ? "스팟" : "spot"}</i>${esc(r.n[ko ? 0 : 1])}<em>· ${esc(L(c.name))}</em></span><b>${esc(fee)}</b></button>`;
      }).join("")}</div>`;
    }
    if (vibes.length) {
      html += `<div class="sr-sec">LocalVibe <em>${vibes.length}</em></div>`;
      html += `<div class="sr-group">${vibes.slice(0, 12).map(r => {
        const c = state.list.find(x => x.slug === r.c); if (!c) return "";
        return `<button class="sr-row sr-spot" data-vc="${r.c}" data-vs="${esc(r.spot || "")}"><span><i class="sr-tag vibe">${esc(r.w || "vibe")}</i>${esc(r.n[ko ? 0 : 1])}<em>· ${esc(L(c.name))}</em></span><svg><use href="#i-chev"/></svg></button>`;
      }).join("")}</div>`;
    }
    box.innerHTML = html;
    box.querySelectorAll("[data-c]").forEach(b => b.onclick = () => {
      $("#searchWrap").hidden = true; document.body.classList.remove("locked", "sheet-open");
      openCityItem(b.dataset.c, b.dataset.i, { delay: 140 });
    });
    box.querySelectorAll("[data-sc]").forEach(b => b.onclick = () => openSearchSpot(b.dataset.sc, b.dataset.si));
    box.querySelectorAll("[data-vc]").forEach(b => b.onclick = () => openSearchSpot(b.dataset.vc, b.dataset.vs));
    box.querySelectorAll("[data-nc]").forEach(b => b.onclick = () => {
      // a procedure answer lives in the city's tips, at the chapter that carries it
      $("#searchWrap").hidden = true; document.body.classList.remove("locked", "sheet-open");
      state.chapter = b.dataset.nchap === "pay" ? "pay" : b.dataset.nchap === "arrive" ? "arrive" : "info";
      go("#/c/" + b.dataset.nc + "/tips");
    });
  }

  async function openSearchSpot(slug, id) {
    $("#searchWrap").hidden = true; document.body.classList.remove("locked", "sheet-open");
    const meta = (state.list || []).find(c => c.slug === slug);
    if (!meta) return;
    try {
      const spots = await loadSpots();
      let s = ((spots.cities || {})[slug] || { spots: [] }).spots.find(x => x.id === id);
      if (!s) {
        // a LocalVibe card without a spot: land on the city's spot list
        return go("#/c/" + slug + "/spots");
      }
      let pack = state.packs[slug] || null;
      if (!pack) { try { pack = await loadCity(slug); } catch (e) { } }
      openSpotCard(meta, s, pack);
    } catch (e) { toast(t("cityLoadFail")); }
  }

  /* ---------- all cities ---------- */
  function openAllCities() {
    if (!state.list) return;
    const order = ["asia", "europe", "mena", "americas"];
    const groups = {};
    state.list.forEach(c => (groups[c.region] = groups[c.region] || []).push(c));
    const h = homeC();
    const body = order.filter(r => groups[r]).map(r => {
      const rows = groups[r].map(c => {
        const m = (c.m && c.m[1]) || (c.m && c.m[0]);
        const val = m ? (h.cur === c.cur ? money(mid(m.f), c.sym, c.cur) : homeLabel(conv(mid(m.f), c.cur, h.cur))) : "";
        return `<button class="ac-row" data-slug="${c.slug}"><span class="ac-dot" style="background:${c.accent}"></span><span><span class="ac-n">${esc(L(c.name))}</span> <span class="ac-c">${esc(L(c.country))} · ${c.count}</span></span><span class="ac-p">${m ? esc(t("metricMeal")) : ""}<b>${esc(val)}</b></span><svg><use href="#i-chev"/></svg></button>`;
      }).join("");
      return `<div class="ac-reg">${esc(t("regions")[r])}</div><div class="ac-list">${rows}</div>`;
    }).join("");
    $("#sheetBody").innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#0ea5a5"><svg><use href="#i-globe"/></svg></span><div class="sh-txt"><h2 id="sheetTitle">${esc(t("allCitiesTitle"))} ${state.list.length}</h2><p>${esc(t("pickSub"))}</p></div><button class="iconbtn" data-close><svg><use href="#i-close"/></svg></button></div>${body}`;
    openSheet();
    $("#sheetBody").querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    $("#sheetBody").querySelectorAll("[data-slug]").forEach(b => b.onclick = () => { closeSheet(); enterCity(b.dataset.slug); });
  }

  // Search results, deep links and any future widget land on one item: open the city
  // first when needed, then the item sheet, without a second full page render.
  async function openCityItem(slug, id, opts = {}) {
    try {
      const pack = await loadCity(slug);
      const it = (pack.items || []).find(i => i.id === id);
      if (!it) { toast(t("noResult")); return; }
      if (state.city !== slug) await enterCity(slug, opts.fromRoute);
      setTimeout(() => openItem(pack, it), opts.delay || 0);
    } catch (e) { toast(t("cityLoadFail")); }
  }

  /* ---------- sheets ---------- */
  // One delegated click handler per sheet body. openTips() and bindShowSheet() both used
  // to assign body.onclick, so the later one silently took over every tap inside the
  // sheet and an unrelated sheet kept the previous handler alive after it was replaced.
  function bindSheetDelegate(handler) {
    const body = $("#sheetBody");
    if (!body) return;
    body.onclick = (e) => {
      if (e.target.closest("[data-close]")) { closeSheet(); return; }
      if (handler) handler(e);
    };
  }
  function resetOverlays() {
    $("#sheetWrap").hidden = true;
    $("#searchWrap").hidden = true;
    $("#showCard").hidden = true;
    judgeCtx = null;
    document.body.classList.remove("locked", "sheet-open");
  }
  function closeShowCard() {
    $("#showCard").hidden = true;
    releaseWake();
    // the item sheet can still be open behind the card: keep the scroll lock then
    if (!$("#sheetWrap").hidden) document.body.classList.add("locked", "sheet-open");
    else document.body.classList.remove("locked", "sheet-open");
  }
  /* v11.6: at a counter the card must stay lit while the traveller shows it. The
     browser allows a screen wake lock only from a user tap, so the toggle is in
     the card and released when the card closes. */
  let wakeLock = null, wakeWanted = false;
  async function syncWakeBtn() {
    const b = $("#showWake"); if (!b) return;
    const ko = state.lang === "ko";
    if (!("wakeLock" in navigator)) {
      b.disabled = true; b.classList.remove("on");
      b.textContent = ko ? "화면 켜두기 (미지원)" : "Keep screen on (n/a)";
      b.setAttribute("aria-pressed", "false"); return;
    }
    b.disabled = false;
    b.classList.toggle("on", !!wakeLock);
    b.setAttribute("aria-pressed", wakeLock ? "true" : "false");
    b.textContent = wakeLock ? (ko ? "화면 켜둠 · 끄기" : "Screen on · off") : (ko ? "화면 켜두기" : "Keep screen on");
  }
  async function requestWake() {
    if (!("wakeLock" in navigator)) return;
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeWanted = true;
      wakeLock.addEventListener("release", () => { wakeLock = null; syncWakeBtn(); });
    } catch (e) { toast(state.lang === "ko" ? "화면 켜두기를 쓸 수 없습니다" : "Could not keep the screen on"); }
    syncWakeBtn();
  }
  function releaseWake() {
    wakeWanted = false;
    if (wakeLock) { try { wakeLock.release(); } catch (e) { } wakeLock = null; }
    syncWakeBtn();
  }
  document.addEventListener("visibilitychange", () => {
    // the browser drops the lock when the tab is hidden; take it back when the
    // traveller returns to a card they had pinned
    if (document.visibilityState === "visible" && wakeWanted && !wakeLock && !$("#showCard").hidden) requestWake();
  });
  const wakeBtn = $("#showWake");
  if (wakeBtn) wakeBtn.onclick = () => { if (wakeLock) releaseWake(); else requestWake(); };
  function openSheet() { $("#sheetWrap").hidden = false; document.body.classList.add("locked", "sheet-open"); $("#sheet").scrollTop = 0; bindSheetDelegate(null); }
  function closeSheet() { $("#sheetWrap").hidden = true; judgeCtx = null; judgeQuick = false; document.body.classList.remove("locked", "sheet-open"); }
  $$("#sheetWrap [data-close]").forEach(b => b.onclick = closeSheet);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") resetOverlays(); });
  $("#showCard").addEventListener("click", (e) => { if (e.target.id === "showCard") closeShowCard(); });

  let toastT = null;
  function toast(msg) { const el = $("#toast"); el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2400); }

  /* ---------- map gestures: pan + real pinch ---------- */
  let dragMoved = false;
  (function mapEvents() {
    const wrap = $("#mapWrap"), svg = $("#worldmap");
    const pts = new Map();
    let dragging = false, captured = false, sx = 0, sy = 0, ox = 0, oy = 0, pinch = null;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const center = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

    const onDown = (e) => {
      if (!wrap || !svg) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) {
        cancelAnimationFrame(mapAnim); mapAnim = 0;
        dragging = true; captured = false; dragMoved = false;
        sx = e.clientX; sy = e.clientY; ox = mx; oy = my;
      } else if (pts.size === 2) {
        dragging = false;
        const [a, b] = Array.from(pts.values());
        const r = svg.getBoundingClientRect();
        const c = center(a, b);
        pinch = { d: dist(a, b), k: mk, x: mx, y: my, cx: (c.x - r.left) / r.width * MAP.w, cy: (c.y - r.top) / r.height * MAP.h };
      }
    };
    const onMove = (e) => {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size >= 2 && pinch) {
        e.preventDefault();
        dragMoved = true;
        const [a, b] = Array.from(pts.values());
        const d = dist(a, b);
        if (!pinch.d) return;
        const nk = Math.max(1, Math.min(9, pinch.k * (d / pinch.d)));
        mx = pinch.cx - (pinch.cx - pinch.x) * (nk / pinch.k);
        my = pinch.cy - (pinch.cy - pinch.y) * (nk / pinch.k);
        mk = nk; clampMap(); applyMap();
        return;
      }
      if (!dragging) return;
      if (!captured) {
        if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) < 8) return;
        dragMoved = true;
        try { svg.setPointerCapture(e.pointerId); captured = true; } catch (_) { }
      }
      const r = svg.getBoundingClientRect();
      mx = ox + (e.clientX - sx) / r.width * MAP.w;
      my = oy + (e.clientY - sy) / r.height * MAP.h;
      clampMap(); applyMap();
    };
    const onUp = (e) => {
      pts.delete(e.pointerId);
      if (captured && e.pointerId != null) { try { svg.releasePointerCapture(e.pointerId); } catch (_) { } }
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) { dragging = false; captured = false; setTimeout(() => { dragMoved = false; }, 0); }
    };
    wrap.addEventListener("pointerdown", onDown, { passive: true });
    wrap.addEventListener("pointermove", onMove, { passive: false });
    wrap.addEventListener("pointerup", onUp);
    wrap.addEventListener("pointercancel", onUp);
    wrap.addEventListener("pointerleave", (e) => { if (pts.size === 0) return; });
    wrap.addEventListener("click", (e) => { if (!dragMoved && !e.target.closest(".pin")) hideMapPop(); });
    svg.addEventListener("wheel", (e) => {
      if (state.view !== "map") return;
      e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.18 : 1 / 1.18);
    }, { passive: false });

    function zoomAt(cx, cy, f) {
      const r = svg.getBoundingClientRect();
      const px = (cx - r.left) / r.width * MAP.w, py = (cy - r.top) / r.height * MAP.h;
      const nk = Math.max(1, Math.min(9, mk * f));
      mx = px - (px - mx) * (nk / mk); my = py - (py - my) * (nk / mk); mk = nk;
      clampMap(); applyMap();
    }
    $("#zoomIn").onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.4); };
    $("#zoomOut").onclick = () => { const r = svg.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 1.4); };
    window.addEventListener("resize", () => {
      if (state.list && state.view === "map") fitRegion(state.list.filter(c => state.region === "all" || c.region === state.region));
    });
  })();

  /* ---------- killer features: scene, receipt, price sense, partner brief ----------
     All local: canvas, localStorage, a date seed. Nothing is uploaded, no live
     claim is made — the receipt says where the range came from and what date.
     Play and judgement stay apart: these cards are light, the verdict UI is not. */
  const cityMeta = (slug) => (state.list || []).find(c => c.slug === slug) || null;
  const SITE_BASE = "https://worldlifepedia.github.io/Scamcheck";
  async function cityPackOf(slug) { if (state.packs[slug]) return state.packs[slug]; return loadCity(slug); }
  const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  function seededShuffle(arr, seed) {
    const a = arr.slice(); let s = seed >>> 0 || 1;
    for (let i = a.length - 1; i > 0; i--) {
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      const j = s % (i + 1); const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }
  const cityTz = (slug) => { const cs = seasonCity(slug); return (cs && cs.tz) || "Asia/Seoul"; };
  function localDateTime(slug) {
    try {
      const parts = new Intl.DateTimeFormat("ko-KR", { timeZone: cityTz(slug), year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      const g = (k) => (parts.find(x => x.type === k) || {}).value;
      return { iso: `${g("year")}-${g("month")}-${g("day")}`, hhmm: `${g("hour")}:${g("minute")}` };
    } catch (e) { return { iso: todayIn("Asia/Seoul"), hhmm: "--:--" }; }
  }
  function weatherNowLine(slug, ko) {
    const cs = seasonCity(slug);
    if (!cs || !cs.climate) return "";
    const m = +localDateTime(slug).iso.slice(5, 7);
    const cm = (cs.climate.months || [])[m - 1];
    if (!cm) return "";
    const season = (cs.climate.seasons || []).find(sn => (sn.from <= sn.to ? (m >= sn.from && m <= sn.to) : (m >= sn.from || m <= sn.to)));
    const sLbl = season ? String(LB(season.label) || "").trim() : "";
    return `${cm.lo}~${cm.hi}°C${sLbl ? ` · ${sLbl}` : ""} · ${ko ? `${m}월 평년` : `${m}-month average`}`;
  }
  function rhythmNowLine(slug, ko) {
    const rows = (RH.data && RH.data.cities && RH.data.cities[slug]) || [];
    const clock = cityClock(slug);
    if (!rows.length || !clock) return "";
    const cur = slotAt(rows, clock.min);
    if (!cur) return "";
    return ko ? `${slotWord(cur, true)} 시간대` : `${slotWord(cur, false)} hours`;
  }
  function fmtAmt(n, cur) { return (NO_DEC.has(cur) ? Math.round(n) : Math.round(n * 100) / 100).toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { maximumFractionDigits: NO_DEC.has(cur) ? 0 : 2 }); }
  function loadImg(src) {
    return new Promise((res) => {
      if (!src) return res(null);
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }
  function canvasRound(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function coverDraw(ctx, img, w, h) {
    const r = Math.max(w / img.width, h / img.height);
    const dw = img.width * r, dh = img.height * r;
    ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }
  function canvasBlob(canvas) {
    return new Promise((res) => { try { canvas.toBlob((b) => res(b), "image/png", 0.95); } catch (e) { res(null); } });
  }
  async function saveCanvas(canvas, name) {
    const blob = await canvasBlob(canvas);
    if (!blob) { toast(state.lang === "ko" ? "이미지를 만들지 못했어요" : "Could not build the image"); return; }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    toast(state.lang === "ko" ? "이미지를 저장했어요 (사진 앱·다운로드)" : "Image saved to your downloads");
  }
  async function shareCanvas(canvas, name, text) {
    const blob = await canvasBlob(canvas);
    if (!blob) { toast(state.lang === "ko" ? "이미지를 만들지 못했어요" : "Could not build the image"); return; }
    const file = new File([blob], name, { type: "image/png" });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        await navigator.share({ files: [file], text: text || "" });
        return;
      }
      if (navigator.share) { await navigator.share({ text: text || "", url: location.href.split("#")[0] }); return; }
    } catch (e) { /* the user closed the sheet — fall through to saving */ }
    return saveCanvas(canvas, name);
  }

  /* ---------- B3: price sense test ---------- */
  function quizQuestions(pack, slug, ko) {
    const pool = (pack.items || []).filter(i => i.f && i.f[0] > 0 && i.f[1] > i.f[0] && L(i.n).length <= 24 && ["dining", "mart", "fruit", "ticket", "taxi"].includes(i.c) && !i.fixed);
    if (pool.length < 3) return [];
    const seed = hashStr(`${localDateTime(slug).iso}|${slug}`);
    const picks = seededShuffle(pool, seed).slice(0, 3);
    const stepOf = (cur) => offerStep(cur);
    return picks.map((it, qi) => {
      const step = stepOf(pack.cur);
      const lo = Number(it.f[0]), hi = Number(it.f[1]);
      const round = (v) => Math.max(step, Math.round(v / step) * step);
      const bands = [round(lo * 0.62), round((lo + hi) / 2), round(hi * 1.75)];
      const opts = seededShuffle(bands.map((v, i) => ({ v, i })), seed + qi * 97);
      return { it, lo, hi, opts };
    });
  }
  function quizGrade(q, chosen) {
    if (chosen >= q.lo && chosen <= q.hi) return "g";
    if (chosen < q.lo) return "y";
    return "r";
  }
  async function openPriceQuiz(slug) {
    const ko = state.lang === "ko";
    const meta = cityMeta(slug) || state.list[0];
    let pack; try { pack = await cityPackOf(meta.slug); } catch (e) { return; }
    const qs = quizQuestions(pack, meta.slug, ko);
    const body = $("#sheetBody");
    if (!qs.length) { toast(ko ? "이 도시는 테스트 문제를 만들 만큼 범위가 있는 품목이 적어요" : "Not enough ranged items here for a test"); return; }
    let step = 0; const marks = [];
    const render = () => {
      if (step >= qs.length) {
        const g = marks.filter(m => m === "g").length, y = marks.filter(m => m === "y").length;
        const score = g * 3 + y;
        const sq = marks.map(m => m === "g" ? "🟩" : m === "y" ? "🟨" : "🟥").join("");
        body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#C27A18"><svg><use href="#i-star"/></svg></span>
          <div class="sh-txt"><h2 id="sheetTitle">${ko ? "물가 감각 테스트" : "Price sense test"}</h2><p>${esc(L(meta.name))} · ${ko ? "3문제 · 9점 만점 (범위 안 3점, 한 단계 낮으면 1점)" : "3 questions, 9 points (inside the range 3, one step low 1)"}</p></div>
          <button class="iconbtn" data-close aria-label="close"><svg><use href="#i-close"/></svg></button></div>
          <div class="quiz-res"><div class="qr-top"><b>${score}/9</b><span>${sq}</span><em class="qr-scale">${ko ? "3문제 × 3점" : "3 × 3 points"}</em></div>
          <p>${ko ? "정확한 금액이 아니라 '이 도시에서 이 값이 어느 쪽인지'를 보는 테스트예요. 해설의 기준일·범위를 같이 보세요." : "This grades which side of the range your guess fell on — check the date and range under each item."}</p>
          <div class="qr-list">${qs.map((q, i) => `<div class="qr-row"><b>${esc(L(q.it.n))}</b><em>${esc(range(q.it, pack))} · ${esc(catLabel(q.it.c))}</em><span>${marks[i] === "g" ? "🟩" : marks[i] === "y" ? "🟨" : "🟥"}</span></div>`).join("")}</div>
          <div class="qr-acts"><button type="button" class="btn-primary" id="quizShare">${ko ? "일행에게 보내기" : "Send to your group"}</button><button type="button" class="btn-ghost" id="quizAgain">${ko ? "다시 풀기" : "Again"}</button></div></div>`;
        const url = `${SITE_BASE}/${ko ? "ko" : "en"}/${meta.countrySlug}/${meta.slug}/`;
        const txt = ko ? `${L(meta.name)} 물가 감각 ${score}/9 ${sq} — 너는?` : `${meta.name[1] || meta.name[0]} price sense ${score}/9 ${sq} — you?`;
        const sh = $("#quizShare"); if (sh) sh.onclick = () => {
          const payload = `${txt}\n${url}`;
          if (navigator.share) navigator.share({ text: payload }).catch(() => copyText(payload));
          else copyText(payload);
        };
        const ag = $("#quizAgain"); if (ag) ag.onclick = () => { step = 0; marks.length = 0; render(); };
        body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
        return;
      }
      const q = qs[step];
      body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#C27A18"><svg><use href="#i-star"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "물가 감각 테스트" : "Price sense test"}</h2><p>${esc(L(meta.name))} · ${step + 1}/3</p></div>
        <button class="iconbtn" data-close aria-label="close"><svg><use href="#i-close"/></svg></button></div>
        <div class="quiz">
          <p class="qz-q">${ko ? `${esc(L(q.it.n))}, 얼마게요?` : `${esc(L(q.it.n))} — how much?`}</p>
          <p class="qz-sub">${esc(catLabel(q.it.c))} · ${esc(L(q.it.s))}</p>
          <div class="qz-opts">${q.opts.map(o => `<button type="button" class="qz-opt" data-qz="${o.v}"><b>${esc(meta.sym + fmtAmt(o.v, pack.cur))}</b><em>${esc(pack.cur)}</em></button>`).join("")}</div>
          <p class="qz-note">${ko ? "정답 금액을 외우는 게 아니라 감을 맞히는 문제예요." : "A feel for the range, not a memorised price."}</p>
        </div>`;
      body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
      body.querySelectorAll("[data-qz]").forEach(b => b.onclick = () => {
        const v = +b.dataset.qz;
        const mark = quizGrade(q, v);
        marks[step] = mark;
        body.querySelectorAll("[data-qz]").forEach(x => {
          x.disabled = true;
          if (x === b) x.classList.add("picked", mark === "g" ? "ok" : mark === "y" ? "mid" : "bad");
        });
        const fb = document.createElement("div");
        fb.className = "qz-fb";
        fb.innerHTML = `<b>${mark === "g" ? (ko ? "🟩 범위 안" : "🟩 inside the range") : mark === "y" ? (ko ? "🟨 한 단계 낮게" : "🟨 a step low") : (ko ? "🟥 관광객 가격대" : "🟥 tourist band")}</b>
          <span>${ko ? `현지 기준 ${range(q.it, pack)} · ${L(q.it.s)}` : `Fair ${range(q.it, pack)}`}</span>
          <button type="button" class="btn-primary" id="qzNext">${step === 2 ? (ko ? "결과 보기" : "See result") : (ko ? "다음 문제" : "Next")}</button>`;
        body.querySelector(".quiz").appendChild(fb);
        const nx = $("#qzNext"); if (nx) nx.onclick = () => { step++; render(); };
      });
    };
    render();
    openSheet();
  }

  /* ---------- B2: today's receipt (v12.0: search first, then recent & this hour) ---------- */
  function receiptRecent() {
    return (S.prefs().receipts || []).filter(r => r && r.name).slice(0, 6);
  }
  function receiptRemember(it, amt) {
    if (!it) return;
    const name = L(it.n);
    if (!name) return;
    const list = (S.prefs().receipts || []).filter(r => r && r.name !== name);
    list.unshift({ name, id: it.id || "", ts: Date.now() });
    S.setPref("receipts", list.slice(0, 12));
  }
  // Six things a traveller pays for at this hour — the city's own rows only.
  function receiptSuggest(pack, slug, ko) {
    const clock = cityClock(slug);
    const h = clock ? clock.min / 60 : 12;
    const WANT = h < 10
      ? [/아메리카노|카페 커피|americano|coffee/i, /아침|breakfast|샌드위치|sandwich|토스트|toast/i, /생수|water/i, /빵|bread|베이커리|bakery/i, /과일|fruit|망고|mango/i, /택시|taxi|그랩|grab/i]
      : h < 16
        ? [/한 끼|점심|meal|로컬 한 끼/i, /국수|noodle|쌀국수|팟타이|pho|ramen/i, /망고|과일|fruit|mango/i, /생수|water/i, /커피|coffee/i, /마사지|massage/i]
        : h < 20
          ? [/맥주|beer/i, /해산물|seafood|구이|grill/i, /마사지|massage/i, /커피|coffee/i, /택시|taxi|그랩|grab/i, /야시장|시장|night market/i]
          : [/맥주|beer/i, /야시장|국수|noodle|street/i, /해산물|seafood|구이/i, /택시|taxi|그랩|grab/i, /마사지|massage/i, /물|water/i];
    const pool = (pack.items || []).filter(i => i.f && Number(i.f[0]) > 0 && !MULTIPACK_RE.test(`${i.n[0]} ${i.n[1] || ""}`) && L(i.n).length <= 26);
    const out = [], seen = new Set();
    WANT.forEach(re => {
      const hit = pool.filter(i => re.test(i.n[0]) || re.test(i.n[1] || ""))
        .sort((a, b) => (b.top === 1) - (a.top === 1) || L(a.n).length - L(b.n).length)[0];
      if (hit && !seen.has(hit.id)) { seen.add(hit.id); out.push(hit); }
    });
    quickItems(pack).forEach(i => { if (out.length < 6 && !seen.has(i.id)) { seen.add(i.id); out.push(i); } });
    return out.slice(0, 6);
  }
  async function openReceipt(slug, preset) {
    const ko = state.lang === "ko";
    const meta = cityMeta(slug) || state.list[0];
    let pack; try { pack = await cityPackOf(meta.slug); } catch (e) { return; }
    const all = (pack.items || []).filter(i => i.f && Number(i.f[0]) > 0 && !MULTIPACK_RE.test(`${i.n[0]} ${i.n[1] || ""}`));
    const index = qjIndex(pack);
    const presetId = (preset && preset.itemId) || "";
    const presetIt = presetId ? (pack.items || []).find(i => i.id === presetId) : null;
    const st = { q: "", item: presetIt || null, manual: "", amt: (preset && preset.amt) ? String(preset.amt) : "" };
    const dt = localDateTime(meta.slug);
    const body = $("#sheetBody");
    body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#1B7A4E"><svg><use href="#i-receipt"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "오늘의 영수증" : "Today's receipt"}</h2><p>${esc(L(meta.name))} · ${ko ? "10초에 한 장" : "a card in 10 seconds"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div class="rec-form">
        <p class="rec-lab">${ko ? "무엇에 냈나요?" : "What did you pay for?"} <em>${ko ? `${all.length.toLocaleString("ko-KR")}개 품목` : `${all.length} items`}</em></p>
        <div class="qj-search rec-search"><svg class="qj-s-ico"><use href="#i-search"/></svg>
          <input id="recSearch" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ko ? "맥주, 국수, 택시…" : "beer, noodles, taxi…"}" aria-label="${ko ? "품목 검색" : "Search items"}">
          <button type="button" class="qj-clear" id="recClear" hidden aria-label="${ko ? "지우기" : "Clear"}"><svg><use href="#i-close"/></svg></button></div>
        <div id="recResults" class="rec-results"></div>
        <div id="recSel"></div>
        <label class="rec-amt"><span>${ko ? "얼마 냈나요?" : "You paid"}</span><div><b>${esc(meta.sym)}</b><input id="recAmt" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(st.amt)}" aria-label="${ko ? "낸 금액" : "Amount paid"}"><em>${esc(meta.cur)}</em></div></label>
        <div class="rec-badge" id="recBadge" hidden></div>
        <button type="button" class="btn-primary" id="recMake">${ko ? "영수증 카드 만들기" : "Make the card"}</button>
        <p class="cmp-note">${ko ? "사진은 올리지 않아요. 카드는 이 기기 안에서 만들어집니다." : "No photo upload; the card is made on this device."}</p>
      </div>
      <div id="recOut"></div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    const badge = () => {
      const el = $("#recBadge"); if (!el) return;
      const it = st.item;
      const amt = numVal(($("#recAmt") || {}).value || "");
      if (!it) { el.hidden = true; el.innerHTML = ""; return; }
      if (!it.f) {
        el.hidden = false;
        el.className = "rec-badge idle";
        el.innerHTML = `<b>${ko ? "정찰 품목이라 판정 대상이 아니에요" : "A fixed price — nothing to judge"}</b><span>${esc(L(it.note || ["", ""]))}</span>`;
        return;
      }
      if (!(amt > 0)) {
        el.hidden = false;
        el.className = "rec-badge idle";
        el.innerHTML = `<b>${ko ? "부른 값을 넣으면 바로 판정해요" : "Type the amount for a verdict"}</b><span>${ko ? "현지 기준 " : "Fair "}${esc(range(it, pack))}</span>`;
        return;
      }
      const v = verdictOf(it, amt);
      const map = {
        fair: ["🟢", ko ? "현지 정상가 범위예요" : "Inside the local range", "ok"],
        low: ["🔵", ko ? "정상 하한보다 낮아요" : "Below the range", "low"],
        nego: ["🟡", ko ? "조금 높아요 — 깎아보세요" : "A little high — try less", "mid"],
        rip: ["🔴", ko ? "바가지예요" : "Above the local range", "bad"],
      }[v] || ["", "", ""];
      el.hidden = false;
      el.className = "rec-badge " + map[2];
      el.innerHTML = `<b>${map[0]} ${esc(map[1])}</b><span>${ko ? "현지 기준 " : "Fair "}${esc(range(it, pack))}${homeAmtRange(it.f[0], it.f[1], pack.cur) ? ` · ${esc(homeAmtRange(it.f[0], it.f[1], pack.cur))}` : ""}</span>`;
    };
    const selected = () => {
      const el = $("#recSel"); if (!el) return;
      if (st.item) {
        el.innerHTML = `<div class="rec-picked"><span class="rp-t"><em>${esc(catLabel(st.item.c))}</em><b>${esc(L(st.item.n))}</b></span><span class="rp-r">${esc(st.item.f ? range(st.item, pack) : (ko ? "정찰 품목" : "fixed price"))}</span><button type="button" class="qp-x" id="recChange" aria-label="${ko ? "바꾸기" : "Change"}"><svg><use href="#i-close"/></svg></button></div>`;
        const ch = $("#recChange"); if (ch) ch.onclick = () => { st.item = null; selected(); badge(); const s = $("#recSearch"); if (s) { s.value = ""; st.q = ""; paintResults(); s.focus(); } };
      } else if (st.manual) {
        el.innerHTML = `<div class="rec-picked manual"><span class="rp-t"><em>${ko ? "직접 기록" : "Typed"}</em><b>${esc(st.manual)}</b></span><button type="button" class="qp-x" id="recChange" aria-label="${ko ? "바꾸기" : "Change"}"><svg><use href="#i-close"/></svg></button></div>`;
        const ch = $("#recChange"); if (ch) ch.onclick = () => { st.manual = ""; selected(); badge(); };
      } else el.innerHTML = "";
    };
    const paintResults = () => {
      const box = $("#recResults"); if (!box) return;
      const q = st.q.trim();
      const clr = $("#recClear"); if (clr) clr.hidden = !q;
      if (q) {
        const rows = qjSearch(index, q, pack).map(r => r.it).filter(i => i.f && Number(i.f[0]) > 0).slice(0, 8);
        box.innerHTML = rows.length
          ? `<p class="rec-sub">${ko ? `${rows.length}개 찾음` : `${rows.length} found`}</p>` + rows.map(i => `<button type="button" class="rec-row" data-rec-pick="${esc(i.id)}"><span><b>${esc(L(i.n))}</b><em>${esc(catLabel(i.c))}</em></span><b>${esc(range(i, pack))}</b></button>`).join("")
          : `<p class="rec-sub">${ko ? `“${esc(q)}” 품목이 없어요` : `No item matches “${esc(q)}”`}</p><button type="button" class="rec-manual" id="recManual">${ko ? `‘${esc(q)}’로 직접 기록` : `Record “${esc(q)}” as typed`}</button>`;
        box.querySelectorAll("[data-rec-pick]").forEach(b => b.onclick = () => {
          const it = pack.items.find(x => x.id === b.dataset.recPick);
          if (!it) return;
          st.item = it; st.manual = ""; st.q = "";
          const s = $("#recSearch"); if (s) s.value = "";
          paintResults(); selected(); badge();
          const amt = $("#recAmt"); if (amt) amt.focus({ preventScroll: true });
        });
        const man = $("#recManual");
        if (man) man.onclick = () => {
          st.item = null; st.manual = q; st.q = "";
          const s = $("#recSearch"); if (s) s.value = "";
          paintResults(); selected(); badge();
          const amt = $("#recAmt"); if (amt) amt.focus({ preventScroll: true });
        };
        return;
      }
      const recent = receiptRecent();
      const sug = receiptSuggest(pack, meta.slug, ko);
      box.innerHTML = `
        ${recent.length ? `<p class="rec-sub">${ko ? "최근" : "Recent"}</p><div class="rec-chips">${recent.map(r => `<button type="button" class="chip" data-rec-name="${esc(r.name)}" data-rec-id="${esc(r.id || "")}">${esc(r.name)}</button>`).join("")}</div>` : ""}
        <p class="rec-sub">${ko ? "지금 시간대 자주 찾는 항목" : "Common at this hour"}</p>
        <div class="rec-chips">${sug.map(i => `<button type="button" class="chip" data-rec-pick="${esc(i.id)}">${esc(L(i.n))}</button>`).join("")}</div>`;
      box.querySelectorAll("[data-rec-pick]").forEach(b => b.onclick = () => {
        const it = pack.items.find(x => x.id === b.dataset.recPick); if (!it) return;
        st.item = it; st.manual = ""; selected(); badge();
      });
      box.querySelectorAll("[data-rec-name]").forEach(b => b.onclick = () => {
        const it = b.dataset.recId ? pack.items.find(x => x.id === b.dataset.recId) : null;
        if (it) { st.item = it; st.manual = ""; } else { st.item = null; st.manual = b.dataset.recName; }
        selected(); badge();
      });
    };
    const srch = $("#recSearch");
    if (srch) srch.oninput = () => { st.q = srch.value; paintResults(); };
    const clr = $("#recClear");
    if (clr) clr.onclick = () => { st.q = ""; const s = $("#recSearch"); if (s) { s.value = ""; s.focus(); } paintResults(); };
    const amt = $("#recAmt");
    if (amt) amt.addEventListener("input", badge);
    paintResults(); selected(); badge();
    const make = $("#recMake");
    if (make) make.onclick = async () => {
      const a = numVal(($("#recAmt") || {}).value || "");
      if (!(a > 0)) { toast(ko ? "금액을 먼저 넣어 주세요" : "Enter the amount first"); return; }
      if (!st.item && !st.manual) { toast(ko ? "무엇에 냈는지 골라 주세요" : "Pick what you paid for"); return; }
      const it = st.item || { id: "", c: "mart", n: [st.manual, st.manual], s: ["", ""], f: null };
      const canvas = await buildReceiptCanvas(meta, pack, it, a, dt);
      const out = $("#recOut");
      const url = canvas.toDataURL("image/png");
      out.innerHTML = `<div class="rec-prev"><img src="${url}" alt="${ko ? "영수증 카드 미리보기" : "Receipt card preview"}"></div>
        <div class="rec-acts"><button type="button" class="btn-primary" id="recShare">${ko ? "공유" : "Share"}</button><button type="button" class="btn-ghost" id="recSave">${ko ? "이미지 저장" : "Save image"}</button><button type="button" class="btn-ghost" id="recLedger">${ko ? "가계부에 기록" : "Add to ledger"}</button></div>`;
      const name = `localvible-${meta.slug}-${dt.iso}.png`;
      const rl = $("#recLedger");
      if (rl) rl.onclick = () => openLedgerQuick({ slug: meta.slug, item: st.item, amount: a, unit: a, verdict: st.item ? verdictOf(st.item, a) : "" });
      $("#recSave").onclick = () => saveCanvas(canvas, name);
      $("#recShare").onclick = () => shareCanvas(canvas, name, ko ? `${L(meta.name)} ${dt.iso} · ${L(it.n)} ${meta.sym}${fmtAmt(a, pack.cur)}` : "");
      receiptRemember(st.item || { n: [st.manual, st.manual], id: "" }, a);
      out.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" });
    };
  }
  async function buildReceiptCanvas(meta, pack, it, amt, dt) {
    const ko = state.lang === "ko";
    const W = 1080, H = 1920;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    x.fillStyle = "#0c0f14"; x.fillRect(0, 0, W, H);
    const img = await loadImg(meta.im);
    if (img) { coverDraw(x, img, W, H); x.fillStyle = "rgba(8,11,16,0.62)"; x.fillRect(0, 0, W, H); }
    // the paper
    const px = 84, py = 210, pw = W - px * 2, ph = H - 300;
    x.save();
    x.shadowColor = "rgba(0,0,0,0.45)"; x.shadowBlur = 40; x.shadowOffsetY = 18;
    x.fillStyle = "#FBF7EE"; canvasRound(x, px, py, pw, ph, 18); x.fill();
    x.restore();
    // header
    x.fillStyle = "#12161d";
    x.font = "600 34px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.textAlign = "center";
    x.fillText("LOCALVIBLE", W / 2, py + 92);
    x.font = "500 26px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillStyle = "#6b6a63";
    x.fillText((meta.name[1] || meta.name[0]).toUpperCase(), W / 2, py + 136);
    x.strokeStyle = "#d9d3c4"; x.lineWidth = 2; x.setLineDash([10, 9]);
    x.beginPath(); x.moveTo(px + 48, py + 170); x.lineTo(px + pw - 48, py + 170); x.stroke(); x.setLineDash([]);
    // the amount and the item
    x.textAlign = "left";
    x.font = "600 58px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillStyle = "#12161d";
    x.fillText(`${meta.sym}${fmtAmt(amt, pack.cur)}`, px + 56, py + 292);
    x.font = "500 30px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillStyle = "#3d3a33";
    const itemName = it ? L(it.n) : (ko ? "현지 결제" : "Paid locally");
    x.fillText(itemName.slice(0, 24), px + 56, py + 348);
    // the fair range and where the amount fell
    let status = "";
    if (it && it.f) {
      const v = verdictOf(it, amt);
      status = v === "fair" ? (ko ? "현지 기준 범위 안" : "inside the local range")
        : v === "low" ? (ko ? "범위보다 낮음" : "below the range")
          : v === "nego" ? (ko ? "범위보다 조금 높음" : "a little above the range")
            : (ko ? "현지 기준보다 높음" : "above the local range");
    }
    x.font = "500 27px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillStyle = "#6b6a63";
    if (it && it.f) x.fillText((ko ? "현지 기준 " : "Fair ") + range(it, pack) + (status ? ` · ${status}` : ""), px + 56, py + 400);
    // the stamped facts
    let ty = py + 500;
    const line = (k, v) => {
      x.font = "500 25px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
      x.fillStyle = "#8a8578"; x.fillText(k, px + 56, ty);
      x.font = "500 29px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
      x.fillStyle = "#26231d";
      const vv = String(v).slice(0, 34);
      x.fillText(vv, px + 260, ty);
      ty += 64;
    };
    line(ko ? "현지 시각" : "Local time", `${dt.iso} ${dt.hhmm}`);
    const wl = weatherNowLine(meta.slug, ko); if (wl) line(ko ? "날씨" : "Weather", wl);
    const rl = rhythmNowLine(meta.slug, ko); if (rl) line(ko ? "지금" : "Now", rl);
    if (it) line(ko ? "기준" : "Basis", L(it.s));
    x.strokeStyle = "#d9d3c4"; x.lineWidth = 2; x.setLineDash([10, 9]);
    x.beginPath(); x.moveTo(px + 48, ty + 18); x.lineTo(px + pw - 48, ty + 18); x.stroke(); x.setLineDash([]);
    // the local word, right under the facts, not lost at the bottom of the paper
    const cards = ((LOCAL.data || {}).cities || {})[meta.slug] || [];
    const card = cards[0];
    x.textAlign = "center";
    if (card) {
      x.font = "600 92px 'Apple SD Gothic Neo','Noto Sans KR','Noto Sans Thai',system-ui,sans-serif";
      x.fillStyle = "#12161d";
      x.fillText(String(card.word || "").slice(0, 14), W / 2, ty + 158);
      x.font = "500 30px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
      x.fillStyle = "#6b6a63";
      x.fillText((ko ? card.title.ko : card.title.en).slice(0, 30), W / 2, ty + 216);
    }
    // a barcode makes it read as a receipt, and carries the amount
    x.fillStyle = "#26231d";
    const bw = pw - 220, bx = (W - bw) / 2, by = py + ph - 300;
    let seed = hashStr(`${meta.slug}${amt}${dt.iso}`);
    let cx = bx;
    while (cx < bx + bw) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const w0 = 2 + (seed % 7);
      if (seed % 3) x.fillRect(cx, by, w0, 92);
      cx += w0 + 4 + (seed % 5);
    }
    x.textAlign = "center";
    x.font = "500 22px 'Apple SD Gothic Neo',system-ui,sans-serif";
    x.fillStyle = "#8a8578";
    x.fillText(`LV-${String(hashStr(meta.slug + dt.iso) % 1000000).padStart(6, "0")}  ·  ${meta.sym}${fmtAmt(amt, pack.cur)}`, W / 2, by + 132);
    // footer
    x.strokeStyle = "#d9d3c4"; x.setLineDash([8, 8]);
    x.beginPath(); x.moveTo(px + 48, py + ph - 178); x.lineTo(px + pw - 48, py + ph - 178); x.stroke(); x.setLineDash([]);
    x.font = "500 24px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillStyle = "#8a8578";
    x.fillText(ko ? "참고용 시세 · 현장 조건에 따라 다를 수 있어요" : "A reference range; conditions vary on the ground", W / 2, py + ph - 118);
    x.font = "500 22px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillText("worldlifepedia.github.io/Scamcheck", W / 2, py + ph - 74);
    // the app name, small, outside the paper — the only branding on the card
    x.font = "600 22px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillStyle = "rgba(255,255,255,0.75)";
    x.fillText("LocalVible · 이 가격, 내도 되나?", W / 2, H - 58);
    return c;
  }

  /* ---------- B4: one card to send the group (v12.0 builder) ---------- */
  const BRIEF_MAX = 6;
  async function openTripBrief(slug) {
    const ko = state.lang === "ko";
    const meta = cityMeta(slug) || state.list[0];
    let pack; try { pack = await cityPackOf(meta.slug); } catch (e) { return; }
    const items = (pack.items || []).filter(i => i.f && Number(i.f[0]) > 0 && L(i.n).length <= 26 && !MULTIPACK_RE.test(`${i.n[0]} ${i.n[1] || ""}`));
    const bySuf = (suf, re, not) => items.find(i => i.id.endsWith(suf))
      || items.filter(i => (re.test(i.n[0]) || re.test(i.n[1] || "")) && !(not && not.test(`${i.n[0]} ${i.n[1] || ""}`)))
        .sort((a, b) => (b.top === 1) - (a.top === 1) || L(a.n).length - L(b.n).length)[0] || null;
    const AIR = "__air";
    const airName = (meta.airTaxi && meta.airTaxi.n) ? L(meta.airTaxi.n) : "";
    const airReal = (airName && items.find(i => L(i.n) === airName))
      || items.find(i => /공항.*택시|airport taxi/i.test(`${i.n[0]} ${i.n[1] || ""}`) && !/심야|할증|surcharge|night|디즈니|disney|라데팡스|la défense|몽파르나스|montparnasse|에펠|eiffel|오페라|opera/i.test(`${i.n[0]} ${i.n[1] || ""}`))
      || null;
    const airItem = airReal || (meta.airTaxi && meta.airTaxi.f ? { id: AIR, n: [airName || "공항 택시", "Airport taxi"], f: meta.airTaxi.f, c: "taxi", s: ["", ""] } : null);
    const meal = bySuf("-meal", /^(로컬 한 끼|현지 한 끼|한 끼 식사|local meal)$/i);
    const coffee = bySuf("-coffee", /아메리카노|카페 커피|americano|cafe coffee|coffee/i, /아이스크림|ice cream|원두|bean|250\s*g/i);
    const st = {
      sel: new Set([airItem ? airItem.id : null, meal ? meal.id : null, coffee ? coffee.id : null].filter(Boolean)),
      emg: true, phrase: true, hotel: "", hotelOpen: false, q: "",
    };
    const pool = () => (airItem ? [airItem] : []).concat(items);
    const findItem = (id) => pool().find(i => i.id === id);
    const phrase = () => {
      const wantPh = (pack.fare === "fixed" ? "howmuch" : "meter");
      const p = (pack.phr || []).find(x => x.id === wantPh) || (pack.phr || [])[0];
      return p ? { loc: p.loc, ko: p.ko || "", kr: p.kr || p.rom || "" } : null;
    };
    const rows = () => Array.from(st.sel).map(findItem).filter(Boolean).map(it => ({
      l: L(it.n), v: range(it, pack), h: homeAmtRange(it.f[0], it.f[1], pack.cur), it,
    }));
    const body = $("#sheetBody");
    const cardHTML = () => {
      const rr = rows(), ph = phrase(), emg = emgRows(pack).slice(0, 4);
      return `<div class="tb-card" id="tbCard">
        <div class="tb-head"><b>${esc(L(meta.name))}</b><em>${ko ? `데이터 기준 ${updatedTxt()}` : `data ${updatedTxt()}`}</em></div>
        <div class="tb-rows">${rr.map(r => `<div class="tb-row"><span>${esc(r.l)}</span><b>${esc(r.v)}</b>${r.h ? `<em class="tb-home">${esc(r.h)}</em>` : ""}</div>`).join("")}</div>
        <p class="tb-tipline">${ko ? "💡 정찰제 아닌 곳은 결제 전에 가격 먼저" : "💡 Where there is no board price, ask first"}</p>
        ${st.emg ? `<div class="tb-emg">${emg.map(e => `<span><b>${esc(e.n)}</b>${esc(e.t)}</span>`).join("")}</div>` : ""}
        ${st.phrase && ph ? `<div class="tb-ph"><b>${esc(ph.loc)}</b><em>${esc(ph.kr)}</em><span>${esc(ph.ko)}</span></div>` : ""}
        ${st.hotel ? `<div class="tb-hotel">🏨 ${esc(st.hotel)}</div>` : ""}
        ${rr.some(r => r.h) ? `<div class="tb-foot">${ko ? "괄호 안은 내 통화 환산 · 환율 기준 " + updatedTxt() : `Home currency in brackets · rates ${updatedTxt()}`}</div>` : `<div class="tb-foot">${ko ? "참고용 시세 · 현지 조건에 따라 달라질 수 있어요" : "A reference range; conditions vary"}</div>`}
      </div>`;
    };
    const paint = () => {
      body.innerHTML = `<div class="sheet-head"><span class="sh-ico" style="--ac:#2C6C96"><svg><use href="#i-copy"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "일행 브리핑 1장" : "One card for your group"}</h2><p>${esc(L(meta.name))} · ${ko ? "최대 6개 골라 단톡방에" : "pick up to six"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div id="tbCardBox">${cardHTML()}</div>
      <div class="tb-pick">
        <div class="tb-pick-h"><b>${ko ? "무엇을 보낼까요?" : "What goes on the card?"}</b><em id="tbCount">${st.sel.size}/${BRIEF_MAX}</em></div>
        <div class="qj-search tb-search"><svg class="qj-s-ico"><use href="#i-search"/></svg>
          <input id="tbQ" type="search" autocomplete="off" placeholder="${ko ? "항목 검색 — 택시, 맥주, 마사지…" : "Search an item"}" value="${esc(st.q)}" aria-label="${ko ? "항목 검색" : "Search items"}">
        </div>
        <div class="tb-chips" id="tbChips"></div>
      </div>
      <div class="tb-togs">
        <button type="button" class="chip${st.emg ? " on" : ""}" data-tog="emg">${ko ? "응급번호" : "Emergency"}</button>
        <button type="button" class="chip${st.phrase ? " on" : ""}" data-tog="phrase">${ko ? "현지어 한 줄" : "One phrase"}</button>
        <button type="button" class="chip${st.hotelOpen || st.hotel ? " on" : ""}" data-tog="hotel">${ko ? "+ 숙소 이름·메모" : "+ Hotel name / note"}</button>
      </div>
      ${st.hotelOpen ? `<label class="tb-hotel-in"><span>${ko ? "숙소 이름·메모" : "Hotel name / note"}</span><input id="tbHotel" type="text" autocomplete="off" value="${esc(st.hotel)}" placeholder="${ko ? "예: 시암 쪽 호텔, 12층" : "e.g. hotel near Siam, 12F"}"></label>
        <p class="tb-warn">${ko ? "숙소 이름·주소가 카드에 담깁니다. 보내는 상대를 확인하세요." : "Your hotel note goes on the card — check who you send it to."}</p>` : ""}
      <div class="tb-acts"><button type="button" class="btn-primary" id="tbShare">${ko ? "공유" : "Share"}</button><button type="button" class="btn-ghost" id="tbSave">${ko ? "이미지 저장" : "Save image"}</button></div>`;
      body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
      paintChips();
      const q = $("#tbQ");
      if (q) q.oninput = () => { st.q = q.value; paintChips(); };
      body.querySelectorAll("[data-tog]").forEach(b => b.onclick = () => {
        const k = b.dataset.tog;
        if (k === "hotel") st.hotelOpen = !st.hotelOpen; else st[k] = !st[k];
        paint();
        if (k === "hotel" && st.hotelOpen) { const hi = $("#tbHotel"); if (hi) hi.focus(); }
      });
      const hi = $("#tbHotel");
      if (hi) hi.oninput = () => { st.hotel = hi.value; const box = $("#tbCardBox"); if (box) box.innerHTML = cardHTML(); };
      const build = () => buildBriefCanvas(meta, pack, rows(), st, phrase());
      const sh = $("#tbShare");
      if (sh) sh.onclick = async () => { const cv = await build(); shareCanvas(cv, `localvible-${meta.slug}-brief.png`, ko ? `${L(meta.name)} 정상가 ${rows().length}개` : ""); };
      const sv = $("#tbSave");
      if (sv) sv.onclick = async () => { const cv = await build(); saveCanvas(cv, `localvible-${meta.slug}-brief.png`); };
    };
    const paintChips = () => {
      const box = $("#tbChips"); if (!box) return;
      const cnt = $("#tbCount"); if (cnt) cnt.textContent = `${st.sel.size}/${BRIEF_MAX}`;
      const q = st.q.trim();
      let list;
      if (q) {
        const idx = qjIndex(pack);
        list = qjSearch(idx, q, pack).map(x => x.it).filter(it => it.f && Number(it.f[0]) > 0 && !MULTIPACK_RE.test(`${it.n[0]} ${it.n[1] || ""}`));
      } else {
        const sel = Array.from(st.sel).map(findItem).filter(Boolean);
        const rest = items.filter(i => !st.sel.has(i.id)).sort((a, b) => (b.top === 1) - (a.top === 1));
        list = sel.concat(rest).slice(0, 30);
      }
      box.innerHTML = list.length ? list.map(it => {
        const on = st.sel.has(it.id);
        const full = st.sel.size >= BRIEF_MAX && !on;
        return `<button type="button" class="tb-chip${on ? " on" : ""}" data-tb-item="${esc(it.id)}" aria-pressed="${on}"${full ? " disabled" : ""}>
          <span>${esc(L(it.n))}</span><b>${esc(range(it, pack))}</b></button>`;
      }).join("") : `<p class="cmp-note">${ko ? "이 도시 시세에 없는 항목이에요. 다른 말로 찾아보세요." : "No item matches."}</p>`;
      box.querySelectorAll("[data-tb-item]").forEach(b => b.onclick = () => {
        const id = b.dataset.tbItem;
        if (st.sel.has(id)) st.sel.delete(id);
        else {
          if (st.sel.size >= BRIEF_MAX) { toast(ko ? `최대 ${BRIEF_MAX}개까지 고를 수 있어요` : `Up to ${BRIEF_MAX} items`); return; }
          st.sel.add(id);
        }
        const box2 = $("#tbCardBox"); if (box2) box2.innerHTML = cardHTML();
        paintChips();
      });
    };
    paint();
    openSheet();
  }
  async function buildBriefCanvas(meta, pack, rows, st, phrase) {
    const ko = state.lang === "ko";
    const W = 1080, H = 1560;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    x.fillStyle = "#0c0f14"; x.fillRect(0, 0, W, H);
    const img = await loadImg(meta.im);
    if (img) { coverDraw(x, img, W, H); x.fillStyle = "rgba(8,11,16,0.72)"; x.fillRect(0, 0, W, H); }
    const gr = x.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, "rgba(6,9,13,0.55)"); gr.addColorStop(0.55, "rgba(6,9,13,0.15)"); gr.addColorStop(1, "rgba(6,9,13,0.7)");
    x.fillStyle = gr; x.fillRect(0, 0, W, H);
    x.textAlign = "left";
    x.fillStyle = "#fff";
    x.font = "700 76px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillText(ko ? L(meta.name) : (meta.name[1] || meta.name[0]), 80, 158);
    x.font = "500 28px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillStyle = "rgba(255,255,255,0.72)";
    x.fillText(ko ? `LocalVible · 데이터 기준 ${updatedTxt()}` : `LocalVible · data ${updatedTxt()}`, 80, 206);
    let y = 300;
    rows.forEach(r => {
      x.fillStyle = "rgba(255,255,255,0.7)";
      x.font = "500 30px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
      x.fillText(String(r.l).slice(0, 26), 80, y);
      x.fillStyle = "#fff";
      x.font = "700 44px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
      x.textAlign = "right"; x.fillText(r.v, W - 80, y); x.textAlign = "left";
      if (r.h) {
        x.fillStyle = "rgba(255,255,255,0.62)";
        x.font = "500 26px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
        x.textAlign = "right"; x.fillText(r.h, W - 80, y + 36); x.textAlign = "left";
      }
      y += r.h ? 104 : 84;
    });
    if (st.emg) {
      const emg = emgRows(pack).slice(0, 4);
      y += 12;
      const boxH = 78 + Math.ceil(emg.length / 2) * 50;
      x.fillStyle = "rgba(255,255,255,0.16)"; canvasRound(x, 72, y - 40, W - 144, boxH, 18); x.fill();
      emg.forEach((e, i) => {
        const col = i % 2, row0 = Math.floor(i / 2);
        const bx = 100 + col * 450, byy = y + row0 * 50;
        x.fillStyle = "#fff";
        x.font = "700 30px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
        x.textAlign = "left"; x.fillText(String(e.n), bx, byy);
        x.fillStyle = "rgba(255,255,255,0.75)";
        x.font = "500 23px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
        x.fillText(String(e.t).slice(0, 10), bx + 96, byy);
      });
      y += boxH + 56;
    }
    if (st.hotel) {
      x.fillStyle = "rgba(255,255,255,0.9)";
      x.font = "600 30px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
      x.fillText("🏨 " + String(st.hotel).slice(0, 40), 80, y + 10);
      y += 66;
    }
    if (st.phrase && phrase) {
      x.fillStyle = "#fff";
      x.font = "600 40px 'Apple SD Gothic Neo','Noto Sans KR','Noto Sans Thai',system-ui,sans-serif";
      x.fillText(String(phrase.loc).slice(0, 30), 80, y + 30);
      x.fillStyle = "rgba(255,255,255,0.7)";
      x.font = "500 25px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
      x.fillText(`${phrase.kr || ""} · ${phrase.ko || ""}`, 80, y + 70);
    }
    x.fillStyle = "rgba(255,255,255,0.55)";
    x.font = "500 26px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillText(ko ? "현장에서 부른 값은 앱에 넣으면 3초에 판정됩니다." : "Type a quote into the app for a 3-second verdict.", 80, H - 190);
    x.fillStyle = "rgba(255,255,255,0.7)";
    x.font = "500 24px 'Apple SD Gothic Neo','Noto Sans KR',system-ui,sans-serif";
    x.fillText(ko ? "참고용 시세 · 현장 조건에 따라 달라질 수 있어요 · worldlifepedia.github.io/Scamcheck" : "A reference range; conditions vary · worldlifepedia.github.io/Scamcheck", 80, H - 66);
    return c;
  }

  /* ======================================================================
     v12.1 — one exchange fee everywhere, a verdict that finishes the
     arithmetic, a trip budget and a device-only ledger that talks to both.

     Rules this block keeps:
       1. the fee is decided in one place (`feePct`) and never touches the
          fair range — a quote is judged in local money, as it is quoted;
       2. money is recorded in the currency it was paid in, with the rate and
          fee kept at the moment of recording, so a later rate change cannot
          rewrite an old entry;
       3. everything lives in localStorage on this device. No account, no
          upload, and every screen says so.
     ====================================================================== */

  /* ---------- 1. exchange fee: one number for every screen ---------- */
  const FEE_DEF = 3;
  const FEE_PRESETS = [0, 1.5, 2.5, 3, 5];
  function feePct() {
    const v = Number(S.prefs().feePct);
    return isFinite(v) && v >= 0 && v <= 30 ? v : FEE_DEF;
  }
  function setFeePct(v) {
    const n = Math.max(0, Math.min(30, Number(v) || 0));
    const r = Math.round(n * 10) / 10;
    S.setPref("feePct", r);
    return r;
  }
  function feeLbl(v) {
    const n = v == null ? feePct() : Number(v);
    return (Math.round(n * 10) / 10).toString().replace(/\.0$/, "") + "%";
  }
  // A local amount as the money that actually leaves the account.
  function spendValue(local, cur) {
    const h = homeC();
    return conv(local, cur, h.cur) * (1 + feePct() / 100);
  }
  // Exact, not “약”: a fee-included figure is closer to a receipt than a reference.
  function homeExact(v) {
    if (!isFinite(v)) return "";
    const h = homeC();
    const n = NO_DEC.has(h.cur) || Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 100) / 100;
    const s = n.toLocaleString(state.lang === "ko" ? "ko-KR" : "en-US", { maximumFractionDigits: NO_DEC.has(h.cur) ? 0 : 2 });
    return state.lang === "ko" && h.cur === "KRW" ? s + "원" : h.sym + s;
  }

  /* ---------- 2. the verdict: quantity and tax, then the three numbers ---------- */
  let jQty = 1, jTax = false;
  function taxRate(city) {
    const tt = (city && city.tax_tip) || {};
    const vat = Number(tt.vat) || 0, svc = Number(tt.svc) || 0;
    return (1 + vat / 100) * (1 + svc / 100) - 1;
  }
  function taxToggleLabel(city, on) {
    const ko = state.lang === "ko";
    const tt = (city && city.tax_tip) || {};
    const vat = Number(tt.vat) || 0, svc = Number(tt.svc) || 0;
    const bits = [];
    if (vat) bits.push(`${ko ? "세금" : "VAT"} ${vat}%`);
    if (svc) bits.push(`${ko ? "봉사료" : "service"} ${svc}%`);
    const rate = bits.join(" · ");
    if (on === undefined) return rate ? (ko ? `세금 포함가 (${rate})` : `tax included (${rate})`) : (ko ? "세금·봉사료 포함" : "tax & service included");
    return on
      ? (ko ? `${rate} 뺀 값으로 비교` : `comparing before ${rate}`)
      : (ko ? `${rate} 포함된 값이에요` : `price includes ${rate}`);
  }
  // gross = what was quoted · net = the menu-level amount · unit = per person
  function judgeAmts(it, city, raw) {
    const gross = isFinite(raw) && raw > 0 ? raw : 0;
    const net = gross && jTax ? gross / (1 + taxRate(city)) : gross;
    const unit = net && jQty > 1 ? net / jQty : net;
    const fairMid = it && Array.isArray(it.f) ? (Number(it.f[0]) + Number(it.f[1])) / 2 : 0;
    return { gross, net, unit, fairMid };
  }
  function paintJudgeCtl(city) {
    const el = $("#jQtyTxt");
    if (el) el.textContent = state.lang === "ko" ? `${jQty}인분` : `×${jQty}`;
    $$("[data-jq]").forEach(b => { b.disabled = b.dataset.jq === "-1" ? jQty <= 1 : jQty >= 20; });
    const tx = $("#jTax");
    if (tx) {
      tx.setAttribute("aria-pressed", jTax ? "true" : "false");
      tx.classList.toggle("on", jTax);
      if (city) tx.textContent = taxToggleLabel(city, jTax);
    }
  }
  // Three lines that finish the job the verdict started: how many times the
  // base, what the difference is in the local's money, and what the card bill
  // will really be once the exchange fee lands.
  function paintFacts(it, city, a) {
    const box = $("#jFacts");
    const btn = $("#jLedger");
    if (!box) return;
    if (!(a.gross > 0)) {
      box.hidden = true; box.innerHTML = "";
      if (btn) btn.hidden = true;
      return;
    }
    const ko = state.lang === "ko";
    const sym = city.sym, cur = city.cur;
    const rows = [];
    if (jQty > 1) {
      rows.push([ko ? "1인분 환산" : "Per person",
        `${money(a.unit, sym, cur)} <em>${ko ? `${jQty}인분 총` : `of ${jQty} ×`} ${money(a.gross, sym, cur)}</em>`]);
    }
    if (jTax) {
      rows.push([ko ? "세금·봉사료 빼면" : "Before tax & service",
        `${money(a.net, sym, cur)} <em>${ko ? "메뉴판 기준" : "menu level"}</em>`]);
    }
    if (a.fairMid > 0) {
      const ratio = a.unit / a.fairMid;
      rows.push([ko ? "기준가 대비" : "vs. base price",
        ratio >= 1.05 ? `<b class="${ratio >= 1.6 ? "bad" : ratio >= 1.25 ? "mid" : ""}">${ratio.toFixed(1)}${ko ? "배" : "x"}</b>`
          : (ko ? "기준가 이하" : "at or under base")]);
      const diff = a.unit - a.fairMid;
      rows.push([ko ? "현지인 기준가" : "Local base",
        `${money(a.fairMid, sym, cur)} <em>${ko ? "차이" : "diff"} ${diff >= 0 ? "+" : "−"}${money(Math.abs(diff), sym, cur)}</em>`]);
    }
    rows.push([ko ? `수수료 ${feeLbl()} 포함 실지출` : `With ${feeLbl()} fee`,
      `<b>${homeExact(spendValue(a.gross, cur))}</b>`]);
    box.hidden = false;
    box.className = "vf" + (a.unit > a.fairMid * 1.05 ? " over" : a.unit > 0 && a.unit <= a.fairMid ? " ok" : "");
    box.innerHTML = rows.map(r => `<div class="vf-r"><span>${esc(r[0])}</span><b>${r[1]}</b></div>`).join("")
      + `<p class="vf-n">${ko ? `${fxLine(cur) || "기준 환율"} · 수수료는 도구 탭에서` : `${fxLine(cur) || "reference rate"} · fee set on Tools`}</p>`;
    if (btn) { btn.hidden = false; btn.disabled = false; }
  }
  function wireJudge(it, city) {
    const input = $("#jIn");
    if (input) {
      input.addEventListener("input", () => updateJudge(it, city));
      input.addEventListener("focus", () => setTimeout(() => input.scrollIntoView({ block: "center", behavior: "smooth" }), 250));
    }
    $$("[data-jq]").forEach(b => b.onclick = () => {
      jQty = Math.max(1, Math.min(20, jQty + Number(b.dataset.jq || 0)));
      paintJudgeCtl(city);
      updateJudge(it, city);
    });
    const tx = $("#jTax");
    if (tx) tx.onclick = () => { jTax = !jTax; paintJudgeCtl(city); updateJudge(it, city); };
    paintJudgeCtl(city);
    const lg = $("#jLedger");
    if (lg) lg.onclick = () => {
      const raw = numVal(($("#jIn") || {}).value || "");
      const a = judgeAmts(it, city, raw);
      if (!(a.gross > 0)) {
        toast(state.lang === "ko" ? "금액을 먼저 넣어 주세요" : "Enter the amount first");
        return;
      }
      openLedgerQuick({ slug: city.slug, item: it, amount: a.gross, unit: a.unit, qty: jQty, verdict: verdictOf(it, a.unit) });
    };
  }

  /* ---------- 3. trip ledger: storage ---------- */
  const LG_TRIP = "lgTrips", LG_ENTRY = "lgEntries", LG_CUR = "lgCur";
  const LG_CATS = [
    ["food", "식비", "Food"], ["cafe", "카페·간식", "Cafe"], ["transport", "교통", "Transport"],
    ["stay", "숙소", "Stay"], ["sight", "관광·입장", "Sights"], ["shop", "쇼핑", "Shopping"], ["etc", "기타", "Other"],
  ];
  const lgCatLabel = (k) => {
    const row = LG_CATS.find(x => x[0] === k) || LG_CATS[LG_CATS.length - 1];
    return state.lang === "ko" ? row[1] : row[2];
  };
  const LG_CAT_OF = { dining: "food", mart: "food", fruit: "food", taxi: "transport", ticket: "sight", gift: "shop" };
  // a coffee is filed under cafe, not under food, even though the row is "dining"
  const lgCatGuess = (it) => {
    if (!it) return "food";
    const txt = `${it.n[0] || ""} ${it.n[1] || ""}`;
    if (/커피|라떼|아메리카노|에스프레소|coffee|latte|espresso|맥주|beer|와인|wine|칵테일|cocktail|차\b|tea/i.test(txt)) return "cafe";
    return LG_CAT_OF[it.c] || "etc";
  };
  function lgTrips() { const a = S.prefs()[LG_TRIP]; return Array.isArray(a) ? a : []; }
  function lgSaveTrips(a) { S.setPref(LG_TRIP, a); }
  function lgTrip(id) { return lgTrips().find(t => t.id === id) || null; }
  function lgCurrent() { return lgTrip(S.prefs()[LG_CUR]) || lgTrips().slice(-1)[0] || null; }
  function lgSetCurrent(id) { S.setPref(LG_CUR, id || ""); }
  function lgEntries(tripId) {
    const a = S.prefs()[LG_ENTRY];
    const list = (Array.isArray(a) ? a : []).filter(e => e && (!tripId || e.tripId === tripId));
    return list.sort((x, y) => y.ts - x.ts);
  }
  function lgRecord(tripId, o) {
    const trip = lgTrip(tripId);
    if (!trip) return null;
    const cur = o.cur || trip.cur || "USD";
    const e = {
      id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
      tripId: trip.id, ts: Date.now(), slug: o.slug || trip.slug || "",
      cur, amount: Number(o.amount) || 0, qty: Math.max(1, Number(o.qty) || 1),
      name: o.name || "", itemId: o.itemId || "", cat: o.cat || "etc",
      pay: o.pay === "card" ? "card" : "cash", memo: o.memo || "",
      verdict: o.verdict || "", rate: rate(cur), fee: feePct(),
    };
    const all = (S.prefs()[LG_ENTRY] || []).slice();
    all.push(e);
    S.setPref(LG_ENTRY, all.slice(-500));
    return e;
  }
  function lgDelEntry(id) {
    const all = (S.prefs()[LG_ENTRY] || []).filter(e => e && e.id !== id);
    S.setPref(LG_ENTRY, all);
  }
  // The home value at the rate held in the entry, and what the card actually cost.
  function lgHome(e) {
    const h = homeC();
    const r = Number(e.rate) || rate(e.cur) || 1;
    return (Number(e.amount) || 0) / r * rate(h.cur);
  }
  const lgCost = (e) => lgHome(e) * (1 + (e.pay === "card" ? (Number(e.fee) || 0) / 100 : 0));
  function lgEnsureTrip(fields) {
    return lgCurrent() || lgCreateTrip(fields || {});
  }
  const lgDayKey = (ts) => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const lgDayLbl = (key) => {
    const [y, m, d] = key.split("-").map(Number);
    const wd = ["일", "월", "화", "수", "목", "금", "토"][new Date(y, m - 1, d).getDay()];
    return state.lang === "ko" ? `${m}월 ${d}일 ${wd}요일` : `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  };
  function lgTotals(trip) {
    const list = lgEntries(trip ? trip.id : null);
    const spent = list.reduce((a, e) => a + lgCost(e), 0);
    const cash = list.filter(e => e.pay === "cash").reduce((a, e) => a + lgCost(e), 0);
    const today = lgDayKey(Date.now());
    const todaySpent = list.filter(e => lgDayKey(e.ts) === today).reduce((a, e) => a + lgCost(e), 0);
    const rip = list.filter(e => e.verdict === "rip").length;
    return { list, spent, cash, card: spent - cash, todaySpent, rip, n: list.length };
  }
  // The pace line: what is left, over the days that are left.
  function lgPace(trip, t) {
    // the budget was set in the home currency of that day; read it back in today's
    const h = homeC();
    const budget = trip && trip.budget ? conv(Number(trip.budget), trip.budgetCur || h.cur, h.cur) : 0;
    const left = budget - t.spent;
    let daysLeft = 0;
    if (trip && validIso(trip.start) && validIso(trip.end)) {
      const today = todayIn("Asia/Seoul");
      daysLeft = Math.max(0, spanDays(today, trip.end));
    }
    return { budget, left, daysLeft, perDay: daysLeft ? left / daysLeft : 0 };
  }

  /* ---------- 4. the 3-second record sheet ---------- */
  function openLedgerQuick(preset) {
    const ko = state.lang === "ko";
    const p = preset || {};
    const meta = p.slug ? (state.list || []).find(c => c.slug === p.slug) : (lgCurrent() && (state.list || []).find(c => c.slug === lgCurrent().slug)) || toolsCity();
    const cur = (p.slug && meta ? meta.cur : (lgCurrent() && lgCurrent().cur) || (meta && meta.cur) || "USD");
    const sym = (meta && meta.sym) || cur;
    const item = p.item || null;
    const st = {
      amount: p.amount ? String(Math.round(p.amount)) : "",
      cat: lgCatGuess(item),
      pay: "cash", memo: "",
      name: item ? L(item.n) : "",
      qty: p.qty || 1,
      verdict: p.verdict || "",
    };
    const body = $("#sheetBody");
    const catChips = () => LG_CATS.map(c => `<button type="button" class="chip${st.cat === c[0] ? " on" : ""}" data-lg-cat="${c[0]}" aria-pressed="${st.cat === c[0]}">${esc(ko ? c[1] : c[2])}</button>`).join("");
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:#0F766E"><svg><use href="#i-receipt"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "가계부에 기록" : "Add to the ledger"}</h2><p>${esc(meta ? L(meta.name) : (ko ? "내 여행" : "My trip"))} · ${ko ? "이 기기에만 저장" : "this device only"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div class="lgq">
        ${item ? `<div class="lgq-item"><span>${esc(catLabel(item.c))}</span><b>${esc(L(item.n))}</b>${item.f ? `<em>${ko ? "현지 기준" : "fair"} ${esc(range(item, meta))}</em>` : ""}</div>` : ""}
        <label class="judge-in lgq-in"><span>${esc(sym)}</span><input id="lgAmt" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(st.amount)}" aria-label="${ko ? "쓴 금액" : "Amount"}"><em>${esc(cur)}</em></label>
        <div class="lgq-badge" id="lgBadge" hidden></div>
        <p class="rec-lab">${ko ? "무엇에 썼나요?" : "What was it for?"}</p>
        <div class="chips lgq-cats" id="lgCats">${catChips()}</div>
        <label class="lgq-name"><span>${ko ? "이름 (선택)" : "Name (optional)"}</span>
          <input id="lgName" type="text" autocomplete="off" value="${esc(st.name)}" placeholder="${ko ? "예: 야시장 국수" : "e.g. night market noodles"}"></label>
        <div class="lgq-pay">
          <button type="button" class="chip${st.pay === "cash" ? " on" : ""}" data-lg-pay="cash" aria-pressed="${st.pay === "cash"}">${ko ? "현금" : "Cash"}</button>
          <button type="button" class="chip${st.pay === "card" ? " on" : ""}" data-lg-pay="card" aria-pressed="${st.pay === "card"}">${ko ? "카드" : "Card"}</button>
          <span class="lgq-fee">${ko ? `카드면 수수료 ${feeLbl()} 포함해 예산에 잡아요` : `Card entries carry the ${feeLbl()} fee in the budget`}</span>
        </div>
        <label class="lgq-name"><span>${ko ? "한 줄 메모 (선택)" : "Note (optional)"}</span>
          <input id="lgMemo" type="text" autocomplete="off" placeholder="${ko ? "누구와, 어디서" : "Who, where"}"></label>
        <button type="button" class="btn-primary lgq-save" id="lgSave">${ko ? "저장" : "Save"}</button>
        <p class="cmp-note">${ko ? "기록은 이 기기의 브라우저에만 저장됩니다. 서버로 보내지 않아요." : "Entries stay in this browser. Nothing is uploaded."}</p>
      </div>`;
    openSheet();
    const paintBadge = () => {
      const el = $("#lgBadge"); if (!el) return;
      const a = numVal(($("#lgAmt") || {}).value || "");
      if (!item || !item.f || !(a > 0)) { el.hidden = true; el.innerHTML = ""; return; }
      const v = verdictOf(item, a / Math.max(1, st.qty));
      const m = {
        fair: ["🟢", ko ? "현지 기준 범위" : "inside the local range", "ok"],
        low: ["🔵", ko ? "범위보다 낮음" : "below the range", "low"],
        nego: ["🟡", ko ? "조금 높음" : "a little high", "mid"],
        rip: ["🔴", ko ? "현지 기준보다 높음" : "above the local range", "bad"],
      }[v] || ["", "", ""];
      st.verdict = v || "";
      el.hidden = false;
      el.className = "lgq-badge " + m[2];
      el.innerHTML = `<b>${m[0]} ${esc(m[1])}</b><span>${esc(range(item, meta))}${homeAmtRange(item.f[0], item.f[1], meta.cur) ? ` · ${esc(homeAmtRange(item.f[0], item.f[1], meta.cur))}` : ""}</span>`;
    };
    const amt = $("#lgAmt"); if (amt) amt.addEventListener("input", paintBadge);
    const name = $("#lgName"); if (name) name.addEventListener("input", () => { st.name = name.value; });
    const memo = $("#lgMemo"); if (memo) memo.addEventListener("input", () => { st.memo = memo.value; });
    body.querySelectorAll("[data-lg-cat]").forEach(b => b.onclick = () => {
      st.cat = b.dataset.lgCat;
      body.querySelectorAll("[data-lg-cat]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    });
    body.querySelectorAll("[data-lg-pay]").forEach(b => b.onclick = () => {
      st.pay = b.dataset.lgPay;
      body.querySelectorAll("[data-lg-pay]").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    });
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    paintBadge();
    if (amt) setTimeout(() => { try { amt.focus({ preventScroll: true }); } catch (e) { } }, 120);
    const save = $("#lgSave");
    if (save) save.onclick = () => {
      const a = numVal(($("#lgAmt") || {}).value || "");
      if (!(a > 0)) { toast(ko ? "금액을 먼저 넣어 주세요" : "Enter the amount first"); return; }
      const trip = lgEnsureTrip({ cur, slug: (meta && meta.slug) || "", name: undefined });
      const e = lgRecord(trip.id, {
        slug: (meta && meta.slug) || trip.slug, cur, amount: a, qty: st.qty,
        name: st.name || (item ? L(item.n) : ""), itemId: item ? item.id : "",
        cat: st.cat, pay: st.pay, memo: memo ? memo.value : st.memo, verdict: st.verdict,
      });
      if (!e) { toast(ko ? "여행을 먼저 만들어 주세요" : "Create a trip first"); return; }
      closeSheet();
      toast(ko ? "기록했어요 · 내 여행 가계부" : "Saved to My trip ledger");
      if (state.view === "ledger") renderLedger();
    };
  }

  /* ---------- 5. the ledger screen ---------- */
  async function renderLedger() {
    const ko = state.lang === "ko";
    const box = $("#ledgerBody"); if (!box) return;
    const trip = lgCurrent();
    if (!trip) {
      box.innerHTML = `
        <section class="lg-empty">
          <h2>${ko ? "여행 가계부" : "Trip ledger"}</h2>
          <p>${ko ? "여행을 만들고 오늘 쓴 돈을 기록하세요. 예산과 남은 날로 하루에 쓸 수 있는 돈을 계산합니다. 기록은 이 기기에만 남습니다." : "Create a trip, then record what you spend. The budget and the days left give you today's allowance. Entries stay on this device."}</p>
          <button type="button" class="btn-primary" id="lgStart">${ko ? "여행 만들고 시작" : "Create a trip"}</button>
          <button type="button" class="btn-ghost" id="lgToPlan">${ko ? "먼저 예상 경비 계산하기" : "Estimate the cost first"}</button>
        </section>`;
      const st = $("#lgStart"); if (st) st.onclick = () => { lgEnsureTrip(); renderLedger(); };
      const tp = $("#lgToPlan"); if (tp) tp.onclick = () => go("#/trip/plan");
      return;
    }
    const t = lgTotals(trip);
    const pace = lgPace(trip, t);
    const meta = (state.list || []).find(c => c.slug === trip.slug);
    const h = homeC();
    const budgetTxt = pace.budget > 0 ? homeExact(pace.budget) : (ko ? "예산 없음" : "no budget");
    const leftTxt = pace.budget > 0 ? homeExact(Math.max(0, pace.left)) : "—";
    const pct = pace.budget > 0 ? Math.min(100, Math.round(t.spent / pace.budget * 100)) : 0;
    const days = trip.start && trip.end ? spanDays(trip.start, trip.end) : null;
    const groups = {};
    t.list.forEach(e => { const k = lgDayKey(e.ts); (groups[k] = groups[k] || []).push(e); });
    const dayKeys = Object.keys(groups).sort().reverse();
    const rowHTML = (e) => {
      const v = e.verdict === "fair" ? "🟢" : e.verdict === "nego" ? "🟡" : e.verdict === "rip" ? "🔴" : "";
      return `<div class="lg-row" data-lge="${esc(e.id)}">
        <span class="lgr-t"><b>${esc(e.name || lgCatLabel(e.cat))}</b><em>${esc(lgCatLabel(e.cat))} · ${e.pay === "card" ? (ko ? "카드" : "card") : (ko ? "현금" : "cash")}${e.memo ? " · " + esc(e.memo) : ""}</em></span>
        <span class="lgr-p"><b>${v} ${esc(money(e.amount, (meta && e.cur === meta.cur && meta.sym) || e.cur, e.cur))}</b><em>${esc(homeExact(lgCost(e)))}</em></span>
        <button type="button" class="lgr-x" data-lgx="${esc(e.id)}" aria-label="${ko ? "이 기록 지우기" : "Delete this entry"}">✕</button>
      </div>`;
    };
    box.innerHTML = `
      ${lgTrips().length > 1 ? `<div class="lg-switch" id="lgSwitch">${lgTrips().slice().sort((a, b) => b.createdAt - a.createdAt).map(t => `<button type="button" class="chip${t.id === trip.id ? " on" : ""}" data-lg-trip="${esc(t.id)}">${esc(t.name)}</button>`).join("")}</div>` : ""}
      <section class="lg-head">
        <div class="lg-top"><b>${esc(trip.name)}</b><em>${esc(meta ? L(meta.name) : trip.slug || "")}${days ? ` · ${ko ? days - 1 + "박 " + days + "일" : days + " days"}` : ""}${trip.start ? ` · ${mmdd(trip.start)}${trip.end ? "–" + mmdd(trip.end) : ""}` : ""}</em></div>
        <div class="lg-figs">
          <div><span>${ko ? "예산" : "Budget"}</span><b>${esc(budgetTxt)}</b></div>
          <div><span>${ko ? "쓴 돈" : "Spent"}</span><b>${esc(homeExact(t.spent))}</b></div>
          <div><span>${ko ? "남은 돈" : "Left"}</span><b class="${pace.budget > 0 && pace.left < 0 ? "bad" : ""}">${esc(leftTxt)}</b></div>
          <div><span>${ko ? "오늘 쓸 수 있는 돈" : "Today's allowance"}</span><b>${pace.budget > 0 && pace.daysLeft ? esc(homeExact(Math.max(0, pace.perDay - t.todaySpent))) : "—"}</b></div>
        </div>
        ${pace.budget > 0 ? `<div class="lg-bar"><i style="width:${pct}%;background:${t.spent > pace.budget ? "var(--rip)" : "var(--brand)"}"></i></div>
        <p class="lg-note">${ko ? `예산의 ${pct}% · 오늘 ${homeExact(t.todaySpent)} · 남은 ${pace.daysLeft}일` : `${pct}% of budget · today ${homeExact(t.todaySpent)} · ${pace.daysLeft} days left`}</p>` : `<p class="lg-note">${ko ? "예산 없이 기록만 하고 있어요. 여행 계획에서 예산을 잡으면 남은 돈을 계산합니다." : "Recording without a budget — set one in the trip plan to see what is left."}</p>`}
      </section>
      <div class="lg-acts-top">
        <button type="button" class="btn-primary" id="lgAdd">＋ ${ko ? "지출 기록" : "Add spend"}</button>
      </div>
      ${dayKeys.length ? dayKeys.map(k => `
        <section class="lg-day">
          <div class="lg-dayhead"><b>${esc(lgDayLbl(k))}</b><span>${esc(homeExact(groups[k].reduce((a, e) => a + lgCost(e), 0)))}</span></div>
          ${groups[k].map(rowHTML).join("")}
        </section>`).join("") : `<section class="lg-day"><p class="lg-empty-line">${ko ? "아직 기록이 없습니다. 3초 판정이나 영수증에서도 바로 넣을 수 있어요." : "No entries yet — the verdict and receipt screens can add one in a tap."}</p></section>`}
      <section class="lg-acts">
        <button type="button" class="btn-ghost" id="lgSettle">${ko ? "여행 결산 카드" : "Trip summary card"}</button>
        <button type="button" class="btn-ghost" id="lgCsv">${ko ? "CSV 내보내기" : "Export CSV"}</button>
        <button type="button" class="btn-ghost" id="lgNew">${ko ? "새 여행" : "New trip"}</button>
      </section>
      <p class="cmp-note">${ko ? "모든 기록은 이 기기의 브라우저에만 저장됩니다. 로그인·서버 전송 없음." : "Every entry stays in this browser. No sign-in, no upload."}</p>`;
    box.querySelectorAll("[data-lg-trip]").forEach(b => b.onclick = () => { lgSetCurrent(b.dataset.lgTrip); renderLedger(); });
    const add = $("#lgAdd"); if (add) add.onclick = () => openLedgerQuick({ slug: trip.slug, cur: trip.cur });
    const set = $("#lgSettle"); if (set) set.onclick = () => openSettle(trip);
    const csv = $("#lgCsv"); if (csv) csv.onclick = () => lgExportCSV(trip);
    const nw = $("#lgNew"); if (nw) nw.onclick = () => {
      const def = ko ? "새 여행" : "New trip";
      let name = def;
      try { name = (window.prompt(ko ? "새 여행 이름" : "Trip name", def) || "").trim(); } catch (e) { name = def; }
      if (!name) return;
      lgCreateTrip({ name });
      renderLedger();
      toast(ko ? "새 여행을 열었어요" : "New trip opened");
    };
    box.querySelectorAll("[data-lgx]").forEach(b => b.onclick = (ev) => {
      ev.stopPropagation();
      if (b.dataset.arm !== "1") {
        b.dataset.arm = "1"; b.textContent = ko ? "삭제?" : "Sure?";
        setTimeout(() => { if (b.isConnected && b.dataset.arm === "1") { b.dataset.arm = ""; b.textContent = "✕"; } }, 4000);
        return;
      }
      lgDelEntry(b.dataset.lgx);
      renderLedger();
      toast(ko ? "기록을 지웠어요" : "Entry removed");
    });
  }

  /* ---------- 6. CSV and the trip summary card ---------- */
  function downloadText(name, text, mime) {
    try {
      const blob = new Blob([text], { type: mime || "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return true;
    } catch (e) { return false; }
  }
  function lgExportCSV(trip) {
    const ko = state.lang === "ko";
    const list = lgEntries(trip.id).slice().sort((a, b) => a.ts - b.ts);
    if (!list.length) { toast(ko ? "내보낼 기록이 없어요" : "No entries to export"); return; }
    const head = ["date", "time", "category", "name", "qty", "amount", "currency", "home_value", "pay", "verdict", "memo"];
    const esc2 = (v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const rows = list.map(e => {
      const d = new Date(e.ts);
      const date = lgDayKey(e.ts);
      const time = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      return [date, time, lgCatLabel(e.cat), e.name || lgCatLabel(e.cat), e.qty, e.amount, e.cur, Math.round(lgCost(e)), e.pay, e.verdict, e.memo].map(esc2).join(",");
    });
    // BOM so Korean Excel opens the file as UTF-8 instead of mojibake
    const csv = "\ufeff" + [head.join(",")].concat(rows).join("\r\n");
    const ok = downloadText(`localvible-ledger-${trip.id}.csv`, csv, "text/csv;charset=utf-8");
    toast(ok ? (ko ? "CSV를 저장했어요" : "CSV saved") : (ko ? "저장하지 못했어요" : "Could not save"));
  }
  async function buildSettleCanvas(trip, memo) {
    const ko = state.lang === "ko";
    const t = lgTotals(trip);
    const pace = lgPace(trip, t);
    const meta = (state.list || []).find(c => c.slug === trip.slug);
    const W = 1080, H = 1920, PAD = 88;
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d");
    const INK = "#0d1014", LINE = "rgba(255,255,255,.16)";
    x.fillStyle = INK; x.fillRect(0, 0, W, H);
    // photo band on top, fading into the panel — the numbers below stay legible
    const bandH = 720;
    const img = meta ? await loadImg(meta.im) : null;
    if (img) {
      x.save();
      x.beginPath(); x.rect(0, 0, W, bandH); x.clip();
      coverDraw(x, img, W, bandH);
      x.restore();
      const g = x.createLinearGradient(0, bandH * 0.35, 0, bandH);
      g.addColorStop(0, "rgba(13,16,20,0.30)");
      g.addColorStop(0.72, "rgba(13,16,20,0.86)");
      g.addColorStop(1, INK);
      x.fillStyle = g; x.fillRect(0, 0, W, bandH);
    }
    x.textAlign = "left";
    x.fillStyle = "rgba(255,255,255,.62)";
    x.font = "700 26px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
    x.fillText(ko ? "여행 결산" : "TRIP SUMMARY", PAD, 132);
    x.fillStyle = "#ffffff";
    x.font = "800 54px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
    x.fillText(String(trip.name || "").slice(0, 22), PAD, 206);
    const span = trip.start ? `${mmdd(trip.start)}${trip.end ? "–" + mmdd(trip.end) : ""}` : "";
    const days = trip.start && trip.end ? spanDays(trip.start, trip.end) : 0;
    x.fillStyle = "rgba(255,255,255,.66)";
    x.font = "500 28px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
    x.fillText([span, days ? (ko ? `${days - 1}박 ${days}일` : `${days} days`) : "", meta ? L(meta.name) : ""].filter(Boolean).join(" · "), PAD, 252);
    // the one big number
    x.fillStyle = "#ffffff";
    x.font = "800 104px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
    x.fillText(homeExact(t.spent), PAD, 430);
    x.fillStyle = "rgba(255,255,255,.66)";
    x.font = "500 28px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
    x.fillText(`${ko ? "총지출" : "total"} · ${t.n}${ko ? "건" : " entries"}${days ? ` · ${ko ? "하루 평균" : "per day"} ${homeExact(t.spent / days)}` : ""}`, PAD, 486);
    if (pace.budget > 0) {
      const diff = Math.round((t.spent - pace.budget) / (pace.budget || 1) * 100);
      x.fillStyle = diff > 0 ? "#F0785A" : "rgba(255,255,255,.66)";
      x.font = "600 28px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
      x.fillText(`${ko ? "계획" : "plan"} ${homeExact(pace.budget)} · ${diff >= 0 ? "+" : ""}${diff}%`, PAD, 540);
    }
    // the split by category, as bars with the amount on the line below
    const byCat = {};
    t.list.forEach(e => { byCat[e.cat] = (byCat[e.cat] || 0) + lgCost(e); });
    const cats = Object.keys(byCat).sort((a, b) => byCat[b] - byCat[a]).slice(0, 5);
    let y = 690;
    x.fillStyle = "rgba(255,255,255,.5)";
    x.font = "700 24px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
    x.fillText(ko ? "항목 비중" : "WHERE IT WENT", PAD, y);
    y += 42;
    cats.forEach(k => {
      const share = t.spent > 0 ? byCat[k] / t.spent : 0;
      x.fillStyle = "rgba(255,255,255,.13)";
      canvasRound(x, PAD, y, W - PAD * 2, 14, 7); x.fill();
      x.fillStyle = "#F5A25D";
      canvasRound(x, PAD, y, Math.max(14, (W - PAD * 2) * share), 14, 7); x.fill();
      x.fillStyle = "#ffffff";
      x.font = "600 27px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
      x.fillText(lgCatLabel(k), PAD, y + 58);
      x.textAlign = "right";
      x.fillStyle = "rgba(255,255,255,.78)";
      x.font = "700 27px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
      x.fillText(`${Math.round(share * 100)}%  ${homeExact(byCat[k])}`, W - PAD, y + 58);
      x.textAlign = "left";
      y += 104;
    });
    // the traveller's own line, inside a rule
    if (memo) {
      y += 24;
      x.strokeStyle = LINE; x.lineWidth = 2;
      x.beginPath(); x.moveTo(PAD, y); x.lineTo(W - PAD, y); x.stroke();
      y += 62;
      x.fillStyle = "rgba(255,255,255,.92)";
      x.font = "500 36px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
      let line = "";
      const lines = [];
      String(memo).slice(0, 90).split("").forEach(ch => {
        if (x.measureText(line + ch).width > W - PAD * 2 - 40) { lines.push(line); line = ch; } else line += ch;
      });
      lines.push(line);
      const shown = Math.min(3, lines.length);
      lines.slice(0, shown).forEach((ln, i) => {
        const txt = (i === 0 ? "“" : "") + ln + (i === shown - 1 ? "”" : "");
        x.fillText(txt, PAD, y + i * 50);
      });
      y += shown * 50;
    }
    // a card this tall needs something below the numbers; the city's own name,
    // set low and quiet, carries the picture upward without adding a claim
    if (meta && y < H - 520) {
      x.save();
      x.globalAlpha = 0.07;
      x.fillStyle = "#ffffff";
      x.textAlign = "center";
      x.font = "800 132px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
      x.fillText(L(meta.name).slice(0, 12), W / 2, H - 330);
      x.restore();
      x.textAlign = "left";
    }
    x.fillStyle = "rgba(255,255,255,.42)";
    x.font = "500 22px 'Noto Sans','Apple SD Gothic Neo',system-ui,sans-serif";
    x.fillText("LocalVible · worldlifepedia.github.io/Scamcheck", PAD, H - 92);
    return c;
  }

  function openSettle(trip) {
    const ko = state.lang === "ko";
    const t = lgTotals(trip);
    if (!t.n) { toast(ko ? "결산할 기록이 없어요" : "No entries to summarise"); return; }
    const body = $("#sheetBody");
    body.innerHTML = `
      <div class="sheet-head"><span class="sh-ico" style="--ac:#C8431E"><svg><use href="#i-star"/></svg></span>
        <div class="sh-txt"><h2 id="sheetTitle">${ko ? "여행 결산 카드" : "Trip summary card"}</h2><p>${ko ? "한 줄만 남기면 9:16 카드가 됩니다" : "One line, then a 9:16 card"}</p></div>
        <button class="iconbtn" data-close aria-label="${ko ? "닫기" : "Close"}"><svg><use href="#i-close"/></svg></button></div>
      <div class="rec-form">
        <div class="st-figs">
          <div><span>${ko ? "총지출" : "Total"}</span><b>${esc(homeExact(t.spent))}</b></div>
          <div><span>${ko ? "기록" : "Entries"}</span><b>${t.n}${ko ? "건" : ""}</b></div>
          <div><span>${ko ? "바가지 판정" : "Rip-offs"}</span><b>${t.rip}${ko ? "건" : ""}</b></div>
        </div>
        <label class="lgq-name"><span>${ko ? "한 줄 메모" : "One line"}</span>
          <input id="stMemo" type="text" autocomplete="off" placeholder="${ko ? "예: 야시장이 제일 좋았다" : "e.g. the night markets won"}"></label>
        <button type="button" class="btn-primary" id="stMake">${ko ? "카드 만들기" : "Make the card"}</button>
        <p class="cmp-note">${ko ? "도시·금액·기간만 담습니다. 이름·연락처는 들어가지 않아요." : "City, amounts and dates only — no name or contact."}</p>
      </div>
      <div id="stOut"></div>`;
    openSheet();
    body.querySelectorAll("[data-close]").forEach(b => b.onclick = closeSheet);
    const make = $("#stMake");
    if (make) make.onclick = async () => {
      const memo = ($("#stMemo") || {}).value || "";
      const canvas = await buildSettleCanvas(trip, memo);
      const out = $("#stOut");
      out.innerHTML = `<div class="rec-prev"><img src="${canvas.toDataURL("image/png")}" alt=""></div>
        <div class="rec-acts"><button type="button" class="btn-primary" id="stShare">${ko ? "공유" : "Share"}</button>
        <button type="button" class="btn-ghost" id="stSave">${ko ? "이미지 저장" : "Save image"}</button></div>`;
      const name = `localvible-settle-${trip.id}.png`;
      const ss = $("#stSave"); if (ss) ss.onclick = () => saveCanvas(canvas, name);
      const sh = $("#stShare"); if (sh) sh.onclick = () => shareCanvas(canvas, name, ko ? `${trip.name} 여행 결산 · 총 ${homeExact(t.spent)}` : `${trip.name} · total ${homeExact(t.spent)}`);
      out.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" });
    };
  }

  /* ---------- 7. lodging and district price data (loaded once) ---------- */
  const LODGE = { data: null, loading: null };
  async function loadLodging() {
    if (LODGE.data) return LODGE.data;
    if (!LODGE.loading) LODGE.loading = fetch("data/lodging.json", { cache: "no-cache" })
      .then(r => r.json()).then(j => { LODGE.data = j; return j; }).catch(() => null);
    return LODGE.loading;
  }
  const AREAP = { data: null, loading: null };
  async function loadAreaPrices() {
    if (AREAP.data) return AREAP.data;
    if (!AREAP.loading) AREAP.loading = fetch("data/area_prices.json", { cache: "no-cache" })
      .then(r => r.json()).then(j => { AREAP.data = j; return j; }).catch(() => null);
    return AREAP.loading;
  }
  function lgCreateTrip(f) {
    const today = todayIn("Asia/Seoul");
    const trip = {
      id: "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 4),
      name: f.name || (state.lang === "ko" ? "내 여행" : "My trip"),
      start: f.start || today, end: f.end || "",
      slug: f.slug || state.city || S.prefs().lastCity || "",
      cur: f.cur || (toolsCity() || {}).cur || "USD",
      budget: Math.round(Number(f.budget) || 0),
      budgetCur: f.budgetCur || homeC().cur,
      style: f.style || "mid",
      createdAt: Date.now(), closedAt: 0,
    };
    const all = lgTrips(); all.push(trip); lgSaveTrips(all); lgSetCurrent(trip.id);
    return trip;
  }

  /* ---------- 8. N nights, M days: the trip budget ---------- */
  const PLAN_DEF = { slug: "", days: 4, people: 1, style: "mid", stayManual: "", tourist: false, reserve: true };
  function planDraft() { return Object.assign({}, PLAN_DEF, S.prefs().planDraft || {}); }
  function planSave(o) { S.setPref("planDraft", o); }
  const PLAN_STYLE = [["budget", "알뜰", "Lean"], ["mid", "보통", "Mid"], ["luxury", "여유", "Comfort"]];
  // What one traveller spends in a day, from this city's own benchmark rows.
  // The basket is per person, so a couple sharing a room pays half the room.
  function planCalc(meta, o) {
    const v = v9City(meta.slug);
    if (!v || !v.bench) return null;
    const b = v.bench;
    const d = Math.max(1, Math.min(30, Math.round(Number(o.days)) || 1));
    const people = Math.max(1, Math.min(8, Math.round(Number(o.people)) || 1));
    const nights = Math.max(0, d - 1);
    const rooms = Math.ceil(people / 2);
    const style = PLAN_STYLE.some(s => s[0] === o.style) ? o.style : "mid";
    const tier = style === "budget" ? "hostel" : style === "luxury" ? "high" : "mid";
    const lod = LODGE.data && LODGE.data.cities[meta.slug];
    let stayPer = 0, staySrc = "none", stayRange = null;
    const manual = Number(o.stayManual) || 0;
    if (manual > 0) {
      stayPer = manual * rooms / people; staySrc = "manual"; stayRange = [stayPer, stayPer];
    } else if (lod && lod[tier]) {
      const lo = lod[tier][0], hi = lod[tier][1];
      stayPer = ((lo + hi) / 2) * (tier === "hostel" ? 1 : rooms / people);
      stayRange = [lo * (tier === "hostel" ? 1 : rooms / people), hi * (tier === "hostel" ? 1 : rooms / people)];
      staySrc = "data";
    }
    const mult = o.tourist ? 1.15 : 1;
    const foodPer = style === "budget" ? b.meal_local * 2 : style === "luxury" ? b.meal_good * 2.5 : b.meal_local * 2 + b.meal_good;
    const cafePer = style === "budget" ? b.coffee : style === "luxury" ? b.coffee * 3.5 : b.coffee * 3;
    const waterPer = b.water * 2;
    const transPer = style === "budget" ? b.transit * 2 : style === "luxury" ? b.taxi5 * 3 : b.transit * 2 + b.taxi5 * 2;
    const sightPer = style === "budget" ? b.attraction * 0.6 : style === "luxury" ? b.attraction * 3.5 : b.attraction * 3;
    const lines = [
      { k: "stay", v: stayPer * nights },
      { k: "food", v: foodPer * d * mult },
      { k: "cafe", v: cafePer * d * mult },
      { k: "water", v: waterPer * d },
      { k: "trans", v: transPer * d * mult },
      { k: "sight", v: sightPer * d * mult },
    ];
    // A city whose median attraction is expensive (London, Bali) would take
    // 40% of the budget on "two sights a day", which nobody spends. The sight
    // line is capped at 40% of the rest, and the screen says so.
    const other = lines.filter(l => l.k !== "sight").reduce((a, l) => a + l.v, 0);
    const sightLine = lines.find(l => l.k === "sight");
    let capped = false;
    if (sightLine.v > other * 0.4) { sightLine.v = other * 0.4; capped = true; }
    const subtotal = lines.reduce((a, l) => a + l.v, 0);
    const fee = subtotal * feePct() / 100;
    const reserve = o.reserve ? subtotal * 0.10 : 0;
    return {
      d, nights, people, rooms, style, tier, lines, subtotal, fee, reserve,
      total: subtotal + fee + reserve, staySrc, stayRange, capped,
      perDay: (subtotal + fee + reserve) / d,
    };
  }
  const PLAN_ROW = {
    stay: ["숙소", "Lodging"], food: ["식비", "Food"], cafe: ["카페·간식", "Cafe"],
    water: ["생수", "Water"], trans: ["교통", "Transport"], sight: ["관광·체험", "Sights & activities"],
  };
  function paintPlanOut(meta, o) {
    const box = $("#planOut"); if (!box) return;
    const ko = state.lang === "ko";
    const r = planCalc(meta, o);
    if (!r) { box.innerHTML = `<p class="cmp-note">${ko ? "이 도시의 기준 물가가 없어 계산할 수 없어요." : "No benchmark rows for this city."}</p>`; return; }
    const h = homeC();
    const lod = LODGE.data && LODGE.data.cities[meta.slug];
    const local = (v) => money(v, meta.sym, meta.cur);
    const home = (v) => homeLabel(conv(v, meta.cur, h.cur));
    const rows = r.lines.map(l => `<div class="po-row"><span>${esc(ko ? PLAN_ROW[l.k][0] : PLAN_ROW[l.k][1])}</span><b>${esc(local(l.v))}</b><em>${esc(home(l.v))}</em></div>`);
    if (r.fee > 0) rows.push(`<div class="po-row sub"><span>${ko ? `결제 수수료 ${feeLbl()}` : `Card fee ${feeLbl()}`}</span><b>${esc(local(r.fee))}</b><em>${esc(home(r.fee))}</em></div>`);
    if (r.reserve > 0) rows.push(`<div class="po-row sub"><span>${ko ? "예비비 10%" : "Contingency 10%"}</span><b>${esc(local(r.reserve))}</b><em>${esc(home(r.reserve))}</em></div>`);
    const stayLine = r.staySrc === "none"
      ? `<p class="po-warn">${ko ? "이 도시는 숙소 1박 데이터가 아직 없어요. ‘숙소 1박 직접 입력’에 금액을 넣으면 숙소까지 포함해 계산합니다." : "No nightly rate for this city yet — type your own per-night rate to include lodging."}</p>`
      : r.staySrc === "manual"
        ? `<p class="po-note">${ko ? "숙소는 직접 입력한 1박 요금으로 계산했어요." : "Lodging uses the nightly rate you typed."}</p>`
        : `<p class="po-note">${ko ? `숙소는 ${r.style === "budget" ? "호스텔(1인 1베드)" : r.style === "luxury" ? "4성" : "3성"} 1박 ${money(r.stayRange[0], meta.sym, meta.cur)}–${money(r.stayRange[1], meta.sym, meta.cur)} 추정 범위의 중간값입니다. ${esc((lod && lod.src) || "")}` : `Lodging uses the midpoint of the estimated ${r.style === "budget" ? "hostel bed" : r.style === "luxury" ? "4-star" : "3-star"} range.`}</p>`;
    box.innerHTML = `
      <div class="po-total">
        <span>${ko ? `총 예상 경비 · 1인 · ${r.nights}박 ${r.d}일` : `Total per person · ${r.d} days`}</span>
        <b>${esc(home(r.total))}</b>
        <em>${esc(local(r.total))} · ${ko ? "하루 평균" : "per day"} ${esc(home(r.perDay))}</em>
      </div>
      <div class="po-lines">${rows.join("")}</div>
      ${stayLine}
      <p class="po-note">${ko ? `식비는 ${r.style === "budget" ? "로컬 2끼" : r.style === "luxury" ? "맛집 2.5끼" : "로컬 2끼 + 맛집 1끼"} 기준, 관광은 ${r.style === "budget" ? "입장료 1곳" : r.style === "luxury" ? "하루 3.5곳" : "하루 두 곳 + 체험 몫"} 기준입니다.${r.capped ? " 이 도시는 입장료가 높아 관광 항목에 상한(다른 항목의 40%)을 두었어요." : ""}${o.tourist ? " 관광지 위주 +15%를 적용했어요." : ""}` : `Food assumes ${r.style === "budget" ? "two local meals" : r.style === "luxury" ? "2.5 good meals" : "two local meals and one good meal"} a day.`}</p>
      <p class="po-note">${ko ? `환율 ${fxLine(meta.cur) || "기준"} · 기준가 데이터 ${updatedTxt()} · 실제 지출은 날짜·동네·환율에 따라 달라집니다.` : `Rates ${fxLine(meta.cur) || "reference"} · data ${updatedTxt()}.`}</p>`;
  }
  async function renderPlan() {
    const ko = state.lang === "ko";
    const box = $("#planBody"); if (!box) return;
    box.innerHTML = `<div class="loading">${ko ? "불러오는 중…" : "Loading…"}</div>`;
    try { await Promise.all([loadLodging(), loadV9()]); } catch (e) { }
    if (state.view !== "plan") return;
    const o = planDraft();
    const curTrip = lgCurrent();
    const meta = (o.slug && (state.list || []).find(c => c.slug === o.slug))
      || (curTrip && (state.list || []).find(c => c.slug === curTrip.slug)) || toolsCity();
    if (!meta) { box.innerHTML = `<p class="cmp-note">${ko ? "도시 목록을 불러오지 못했어요." : "Could not load the city list."}</p>`; return; }
    o.slug = meta.slug;
    const top = $("#planTopName"); if (top) top.textContent = ko ? "여행 계획" : "Trip plan";
    const lod = LODGE.data && LODGE.data.cities[meta.slug];
    box.innerHTML = `
      <section class="plan-card">
        <label class="fld tool-city"><span>${ko ? "도시" : "City"}</span>
          <select id="planCity">${state.list.map(x => `<option value="${esc(x.slug)}"${x.slug === meta.slug ? " selected" : ""}>${esc(L(x.name))} · ${esc(x.cur)}</option>`).join("")}</select></label>
        <div class="plan-steps">
          <div class="plan-step"><span>${ko ? "일수" : "Days"}</span>
            <div class="split-stepper"><button type="button" class="ss-b" data-plan="days" data-d="-1" aria-label="−">−</button><b id="planDaysTxt">${o.days}${ko ? "일" : "d"}</b><button type="button" class="ss-b" data-plan="days" data-d="1" aria-label="+">+</button></div></div>
          <div class="plan-step"><span>${ko ? "인원" : "People"}</span>
            <div class="split-stepper"><button type="button" class="ss-b" data-plan="people" data-d="-1" aria-label="−">−</button><b id="planPeopleTxt">${o.people}${ko ? "명" : ""}</b><button type="button" class="ss-b" data-plan="people" data-d="1" aria-label="+">+</button></div></div>
        </div>
        <p class="po-note" id="planStayHint">${lod ? (ko ? `숙소 추정: 호스텔 ${esc(meta.sym + shortNum(lod.hostel[0], meta.cur))}–${esc(shortNum(lod.hostel[1], meta.cur))} · 3성 ${esc(meta.sym + shortNum(lod.mid[0], meta.cur))}–${esc(shortNum(lod.mid[1], meta.cur))} · 4성 ${esc(meta.sym + shortNum(lod.high[0], meta.cur))}–${esc(shortNum(lod.high[1], meta.cur))} (1박, 2인 1실)` : `Lodging estimate: hostel ${esc(meta.sym + shortNum(lod.hostel[0], meta.cur))}–${esc(shortNum(lod.hostel[1], meta.cur))}, 3-star ${esc(meta.sym + shortNum(lod.mid[0], meta.cur))}–${esc(shortNum(lod.mid[1], meta.cur))}, 4-star ${esc(meta.sym + shortNum(lod.high[0], meta.cur))}–${esc(shortNum(lod.high[1], meta.cur))} per room.`) : (ko ? "이 도시는 숙소 1박 데이터가 아직 없습니다 — 아래에 직접 넣어 주세요." : "No nightly rate for this city — enter one below.")}</p>
      </section>
      <section class="plan-card">
        <div class="secthead"><h2>${ko ? "어떻게 다닐까요" : "How you travel"}</h2><span>${ko ? "숙소·식비·교통이 함께 바뀝니다" : "lodging, food and transport move together"}</span></div>
        <div class="chips plan-styles" id="planStyles">
          ${PLAN_STYLE.map(s => `<button type="button" class="chip${o.style === s[0] ? " on" : ""}" data-style="${s[0]}">${esc(ko ? s[1] : s[2])}</button>`).join("")}
        </div>
        <label class="plan-manual"><span>${ko ? "숙소 1박 직접 입력 (선택)" : "Your nightly rate (optional)"}</span>
          <div class="split-in"><b>${esc(meta.sym)}</b><input id="planStay" type="text" inputmode="decimal" autocomplete="off" placeholder="${ko ? "1박 1실 금액" : "per room per night"}" value="${esc(o.stayManual || "")}" aria-label="${ko ? "숙소 1박 금액" : "Nightly rate"}"><em>${esc(meta.cur)}</em></div></label>
        <div class="plan-toggles">
          <button type="button" class="chip${o.tourist ? " on" : ""}" id="planTourist" aria-pressed="${o.tourist ? "true" : "false"}">${ko ? "관광지 위주 +15%" : "Sight-heavy +15%"}</button>
          <button type="button" class="chip${o.reserve ? " on" : ""}" id="planReserve" aria-pressed="${o.reserve ? "true" : "false"}">${ko ? "예비비 10%" : "Contingency 10%"}</button>
        </div>
      </section>
      <section class="plan-out" id="planOut"></section>
      <section class="plan-acts">
        <button type="button" class="btn-primary" id="planStart">${ko ? "이 계획으로 가계부 시작" : "Start a ledger with this plan"}</button>
        <p class="cmp-note">${ko ? "여행 전 예상이고, 기록은 이 기기에만 저장됩니다. 시작하면 예산으로 잡아 하루에 쓸 수 있는 돈을 계산합니다." : "A pre-trip estimate. Starting a ledger keeps the budget on this device and works out today's allowance."}</p>
      </section>`;
    paintPlanOut(meta, o);
    const citySel = $("#planCity");
    if (citySel) citySel.onchange = () => { o.slug = citySel.value; planSave(o); renderPlan(); };
    box.querySelectorAll("[data-plan]").forEach(b => b.onclick = () => {
      const key = b.dataset.plan, dd = Number(b.dataset.d);
      o[key] = Math.max(key === "people" ? 1 : 1, Math.min(key === "people" ? 8 : 30, (Number(o[key]) || 1) + dd));
      planSave(o);
      const el = $("#" + (key === "days" ? "planDaysTxt" : "planPeopleTxt"));
      if (el) el.textContent = key === "days" ? `${o.days}${ko ? "일" : "d"}` : `${o.people}${ko ? "명" : ""}`;
      paintPlanOut(meta, o);
    });
    box.querySelectorAll("[data-style]").forEach(b => b.onclick = () => {
      o.style = b.dataset.style; planSave(o);
      box.querySelectorAll("[data-style]").forEach(x => x.classList.toggle("on", x === b));
      paintPlanOut(meta, o);
    });
    const stay = $("#planStay");
    if (stay) stay.addEventListener("input", () => { o.stayManual = stay.value; planSave(o); paintPlanOut(meta, o); });
    const tt = $("#planTourist");
    if (tt) tt.onclick = () => { o.tourist = !o.tourist; planSave(o); tt.classList.toggle("on", o.tourist); tt.setAttribute("aria-pressed", o.tourist ? "true" : "false"); paintPlanOut(meta, o); };
    const rr = $("#planReserve");
    if (rr) rr.onclick = () => { o.reserve = !o.reserve; planSave(o); rr.classList.toggle("on", o.reserve); rr.setAttribute("aria-pressed", o.reserve ? "true" : "false"); paintPlanOut(meta, o); };
    const start = $("#planStart");
    if (start) start.onclick = () => {
      const r = planCalc(meta, o);
      if (!r) { toast(ko ? "계산할 수 없어요" : "Nothing to calculate"); return; }
      const h = homeC();
      const today = todayIn(meta.tz || "Asia/Seoul");
      const trip = lgCreateTrip({
        name: `${L(meta.name)} ${r.nights}${ko ? "박" : "n"}${r.d}${ko ? "일" : "d"}`,
        start: today, end: addDays(today, r.d - 1),
        slug: meta.slug, cur: meta.cur, budget: conv(r.total, meta.cur, h.cur), budgetCur: h.cur, style: r.style,
      });
      toast(ko ? "가계부를 열었어요 — 예산을 잡았습니다" : "Ledger created with the budget");
      go("#/trip/ledger");
      return trip;
    };
  }

  /* ---------- 9. tools: what the money really costs ---------- */
  function fxCardHTML(meta, ko) {
    const f = feePct();
    const custom = !FEE_PRESETS.some(v => Math.abs(f - v) < 0.01);
    const amt = state.fxAmt || "";
    return `<section class="tool-card fx-card" id="fxCard">
        <div class="secthead"><h2>${ko ? "체감 환산" : "What it really costs"}</h2><span>${ko ? `수수료 ${feeLbl()} 포함` : `incl. ${feeLbl()}`}</span></div>
        <label class="split-amt"><span>${ko ? "현지 금액" : "Local amount"}</span>
          <div class="split-in"><b>${esc(meta.sym)}</b><input id="fxAmt" type="text" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(amt)}" aria-label="${ko ? "현지 금액" : "Local amount"}"><em>${esc(meta.cur)}</em></div></label>
        <div class="fx-fee"><span>${ko ? "해외결제 수수료" : "Exchange fee"}</span>
          <div class="chips fx-fee-chips" id="fxFeeChips">
            ${FEE_PRESETS.map(v => `<button type="button" class="chip${Math.abs(f - v) < 0.01 ? " on" : ""}" data-fee="${v}">${v ? feeLbl(v) : (ko ? "없음" : "0")}</button>`).join("")}
            <button type="button" class="chip${custom ? " on" : ""}" data-fee="custom">${ko ? "직접" : "Custom"}</button>
            <input id="fxFeeIn" class="split-pct-in" type="text" inputmode="decimal" value="${custom ? f : ""}" placeholder="%" aria-label="${ko ? "직접 입력한 수수료율" : "Custom fee percent"}"${custom ? "" : " hidden"}>
          </div>
        </div>
        <div class="fx-out">
          <div class="fx-row"><span>${ko ? "내 돈" : "In your money"}</span><b id="fxHome">—</b></div>
          <div class="fx-row"><span>${ko ? "실제 나가는 돈" : "Actually charged"}</span><b id="fxSpend">—</b><em id="fxSpendNote">${ko ? "수수료 포함" : "fee included"}</em></div>
          <div class="fx-row"><span>${ko ? "체감 무게" : "Feels like at home"}</span><b id="fxFeel">—</b><em id="fxFeelNote"></em></div>
          <div class="fx-buys" id="fxBuys"></div>
        </div>
        <div class="fx-acts">
          <button type="button" class="btn-ghost" id="fxJudge">${ko ? "이 금액 판정" : "Judge this amount"}</button>
          <button type="button" class="btn-ghost" id="fxLedger">${ko ? "가계부에 기록" : "Add to ledger"}</button>
        </div>
        <p class="cmp-note">${ko ? "수수료는 카드·ATM·환전에 붙는 비용을 하나로 묶은 값입니다. 판정 기준가에는 넣지 않아요." : "One number for card, ATM and exchange costs. It never touches the fair range."}</p>
      </section>`;
  }
  function wireFxCard(meta, v, ko) {
    const amt = $("#fxAmt"); if (!amt) return;
    const h = homeC();
    const hb = (v9HomeEntry() || {}).bench;
    const cb = v && v.bench;
    // A fixed basket is the only honest cross-city yardstick: meal medians in this
    // data are a street bowl in Bangkok and a restaurant plate in Seoul, so a meal
    // ratio read as "feels like 12x". The Big Mac index is the same item everywhere.
    const homeCity = (state.list || []).find(x => x.country && x.country[1] === h.name[1]);
    const hv = homeCity ? v9City(homeCity.slug) : null;
    const hBm = hv && hv.bigmac ? Number(hv.bigmac.local) : 0;
    const cBm = v && v.bigmac ? Number(v.bigmac.local) : 0;
    const paint = () => {
      state.fxAmt = amt.value;
      const raw = numVal(amt.value);
      const a = isFinite(raw) && raw > 0 ? raw : 0;
      const set = (id, txt) => { const el = $("#" + id); if (el) el.textContent = txt; };
      set("fxHome", a ? homeLabel(conv(a, meta.cur, h.cur)) : "—");
      set("fxSpend", a ? homeExact(spendValue(a, meta.cur)) : "—");
      set("fxSpendNote", a ? (ko ? `수수료 ${feeLbl()} 더한 값` : `+ ${feeLbl()} fee`) : (ko ? "수수료 포함" : "fee included"));
      const homeVal = conv(a, meta.cur, h.cur);
      if (a && homeCity && homeCity.slug === meta.slug) {
        set("fxFeel", homeLabel(homeVal));
        set("fxFeelNote", ko ? "같은 도시예요" : "same city");
      } else if (a && hBm > 0 && cBm > 0) {
        // both Big Macs read in the home currency before dividing: 5,700 KRW over
        // 135 THB is not a ratio until the baht is turned into won
        const cBmHome = conv(cBm, meta.cur, h.cur);
        set("fxFeel", homeLabel(homeVal * (hBm / cBmHome)));
        set("fxFeelNote", ko ? "빅맥값 기준 · 내 동네 물가로" : "at home Big Mac prices");
      } else if (a && hb && cb && hb.meal_local > 0 && cb.meal_local > 0) {
        const cMealHome = conv(cb.meal_local, meta.cur, h.cur);
        set("fxFeel", homeLabel(homeVal * (hb.meal_local / cMealHome)));
        set("fxFeelNote", ko ? "밥값 기준 · 내 동네 물가로" : "at home meal prices");
      } else {
        set("fxFeel", a ? homeLabel(homeVal) : "—");
        set("fxFeelNote", a ? (ko ? "환율 그대로" : "at the rate") : "");
      }
      const buys = [];
      if (a && cb) {
        [["로컬 한 끼", "local meals", cb.meal_local], ["커피", "coffees", cb.coffee], ["택시 5km", "5km taxis", cb.taxi5], ["입장권", "entries", cb.attraction]].forEach(([kk, ke, p]) => {
          if (!(p > 0)) return;
          const n = Math.floor(a / p);
          if (n >= 1) buys.push(`<span><b>${n}</b>${ko ? " " + kk : " " + ke}</span>`);
        });
      }
      const bx = $("#fxBuys");
      if (bx) bx.innerHTML = a
        ? (buys.length ? `<em>${ko ? "이 돈이면" : "This buys"}</em>${buys.join("")}` : `<em>${ko ? "현지 품목 하나에도 못 미쳐요" : "Not enough for one local item"}</em>`)
        : `<em>${ko ? "금액을 넣으면 이 돈으로 뭘 살 수 있는지 보여드려요" : "Enter an amount to see what it buys"}</em>`;
    };
    amt.addEventListener("input", paint);
    $$("#fxFeeChips [data-fee]").forEach(b => b.onclick = () => {
      if (b.dataset.fee === "custom") {
        const inp = $("#fxFeeIn");
        if (inp) { inp.hidden = false; inp.focus(); inp.select(); }
        return;
      }
      setFeePct(Number(b.dataset.fee));
      renderTools();
    });
    const fi = $("#fxFeeIn");
    if (fi) fi.addEventListener("change", () => { setFeePct(numVal(fi.value)); renderTools(); });
    const jb = $("#fxJudge");
    if (jb) jb.onclick = () => { const a = numVal(amt.value); openQuickJudge(meta.slug, null, a > 0 ? a : 0); };
    const lb = $("#fxLedger");
    if (lb) lb.onclick = () => { const a = numVal(amt.value); openLedgerQuick({ slug: meta.slug, amount: a > 0 ? a : 0 }); };
    paint();
  }

  /* ---------- 10. hub: the weight of money and how hard the city is ---------- */
  function hubLensHTML(meta, v, ko) {
    const h = homeC();
    const cb = v && v.bench;
    if (!cb) return "";
    const base = h.cur === "KRW" ? 100000 : conv(100000, "KRW", h.cur);
    const local = conv(base, h.cur, meta.cur);
    const items = [
      [ko ? "로컬 한 끼" : "local meals", cb.meal_local],
      [ko ? "커피" : "coffees", cb.coffee],
      [ko ? "택시 5km" : "5km taxis", cb.taxi5],
      [ko ? "입장권" : "entries", cb.attraction],
    ].filter(x => x[1] > 0).map(([k, p]) => `<span><b>${Math.floor(local / p)}</b>${ko ? " " + k : " " + k}</span>`);
    return `<section class="hub-lens">
        <div class="hle-top"><span>${ko ? "이 돈이면" : "This much buys"}</span><b>${esc(homeExact(base))}</b><em>${esc(money(local, meta.sym, meta.cur))}</em></div>
        <div class="hle-buys">${items.join("")}</div>
        <p class="hle-note">${ko ? "도시 중위값 기준 · 환율·계절에 따라 달라집니다." : "At city median prices; rates and seasons move."}</p>
      </section>`;
  }
  // Language ease is the one axis a price file cannot carry: it is a country-level
  // reading of how far English goes in tourist areas, not a test score.
  const LANG_EASE = {
    "united-kingdom": 1, "united-states": 1, usa: 1, australia: 1, canada: 1, "new-zealand": 1, guam: 1,
    netherlands: 1.5, singapore: 1.5, philippines: 2, malaysia: 2, india: 2, "hong-kong": 2, macau: 2.5,
    germany: 2.5, austria: 2.5, switzerland: 2.5, portugal: 2.5, greece: 3, spain: 3, italy: 3,
    france: 3, japan: 3.5, korea: 3.5, "south-korea": 3.5, taiwan: 3.5, china: 4, thailand: 3.5,
    vietnam: 4, indonesia: 3.5, turkey: 3.5, "united-arab-emirates": 2.5, qatar: 2.5, morocco: 3.5,
    egypt: 3.5, mexico: 3.5, "czech-republic": 3, hungary: 3.5,
  };
  function difficultyOf(meta, pack) {
    const ko = state.lang === "ko";
    const items = (pack && pack.items) || [];
    const clamp = (v) => Math.max(1, Math.min(5, Math.round(v * 2) / 2));
    const ngShare = items.length ? items.filter(i => i.ng).length / items.length : 0.2;
    const fare = (pack && pack.fare) || meta.fare || "nego";
    const haggle = clamp(1.6 + ngShare * 7 + (fare === "nego" ? 0.8 : fare === "meter" ? -0.8 : -1));
    const lang = clamp(LANG_EASE[meta.countrySlug] || 3);
    const airs = ((meta.m || []).filter(x => x.k === "air")).length;
    const transitRows = items.filter(i => /지하철|버스|메트로|기차|전철|metro|subway|bus|train|rail/i.test(i.n[0] + " " + (i.n[1] || ""))).length;
    const move = clamp(4.4 - Math.min(2.6, airs * 0.55 + transitRows / 26));
    const cashTxt = (((pack && pack.guide && pack.guide.cash) || []).join(" "));
    const cashOnly = /현금만|현금 위주|현금이|cash only|only cash/i.test(cashTxt);
    const cardOk = /어디서나 카드|카드 .*가능|cards everywhere|card is fine|카드 결제가/i.test(cashTxt);
    const pay = clamp(2.6 + (cashOnly ? 1.4 : 0) - (cardOk ? 0.8 : 0));
    const lvl = { "매우 양호": 1, "안전": 1.5, "양호": 2, "보통": 3.5, "주의": 4.5 }[meta.level] || 3;
    const payWhy = cashOnly ? (ko ? "현금 위주 — 잔돈·ATM 준비" : "mostly cash — carry small notes")
      : cardOk ? (ko ? "카드·QR이 넓게 통해요" : "cards and QR work widely")
        : (ko ? "현금·카드 섞임 — 소액 현금" : "cash and card mixed — carry some cash");
    return [
      { k: "haggle", l: ko ? "흥정" : "Haggling", v: haggle, why: ko ? `품목 ${Math.round(ngShare * 100)}%가 흥정·현지가 협상 대상` : `${Math.round(ngShare * 100)}% of rows are open to a local price` },
      { k: "lang", l: ko ? "말" : "Language", v: lang, why: ko ? "관광지에서 영어가 통하는 정도(높을수록 어려움)" : "How far English goes in tourist areas (higher is harder)" },
      { k: "move", l: ko ? "이동" : "Getting around", v: move, why: ko ? `공항 이동 ${airs}가지 · 대중교통 품목 ${transitRows}개` : `${airs} airport options · ${transitRows} transit rows` },
      { k: "pay", l: ko ? "결제" : "Paying", v: pay, why: cashTxt ? payWhy : (ko ? "결제 안내 없음" : "no payment note") },
      { k: "safety", l: ko ? "안전" : "Safety", v: clamp(lvl), why: ko ? `안전 등급: ${meta.level || "—"}` : `safety level: ${meta.level || "—"}` },
    ];
  }
  function hubDistHTML(meta, pack, ko) {
    const axes = difficultyOf(meta, pack);
    const avg = axes.reduce((a, x) => a + x.v, 0) / axes.length;
    const word = avg <= 1.8 ? (ko ? "처음 가도 편해요" : "easy for a first trip")
      : avg <= 2.6 ? (ko ? "익숙해지면 편해요" : "easy once you land")
        : avg <= 3.4 ? (ko ? "조금 준비가 필요해요" : "a little preparation helps")
          : (ko ? "준비를 넉넉히 하세요" : "come prepared");
    return `<section class="hub-dist">
        <div class="hs-head"><h2>${ko ? "여행 난이도 5축" : "Trip difficulty, five axes"}</h2><span>${ko ? "막대가 길수록 어려움" : "longer bar = harder"}</span></div>
        <p class="hd-lead"><b>${esc(word)}</b> ${ko ? `· 다섯 축 평균 ${avg.toFixed(1)}` : `· average ${avg.toFixed(1)}`}</p>
        <div class="hd-axes">${axes.map(a => `<div class="hd-axis">
          <span class="hda-l">${esc(a.l)}</span>
          <span class="hda-bar">${[1, 2, 3, 4, 5].map(n => `<i class="${a.v >= n ? "on" : ""}${n >= 4 ? " hi" : ""}"></i>`).join("")}</span>
          <em>${esc(a.why)}</em></div>`).join("")}</div>
        <p class="hle-note">${ko ? "안전 등급·결제 안내·공항 이동 수단·흥정 품목 비중에 영어 사용 감각을 더해 계산한 편집 점수입니다." : "An editorial score from the safety level, payment notes, airport options and the share of haggle-able rows, plus language ease."}</p>
      </section>`;
  }
  async function paintHubLens(meta, v, ko) {
    const box = $("#hubLens"); if (!box) return;
    const html = hubLensHTML(meta, v, ko);
    if (!html) return;
    box.innerHTML = html; box.hidden = false;
  }
  async function paintHubDist(meta, pack, ko) {
    const box = $("#hubDist"); if (!box) return;
    let p = pack;
    if (!p) { try { p = await loadCity(meta.slug); } catch (e) { p = null; } }
    if (!box.isConnected || state.city !== meta.slug) return;
    box.innerHTML = hubDistHTML(meta, p, ko);
    box.hidden = false;
  }
  async function paintHubAreaPrices(meta, ko) {
    const box = $("#hubAreaP"); if (!box) return;
    const data = await loadAreaPrices();
    const city = data && data.cities && data.cities[meta.slug];
    if (!city) return;
    if (!box.isConnected || state.city !== meta.slug) return;
    const base = Number(city.meal_base) || 0;
    const rows = Object.keys(city.areas).map(id => Object.assign({ id }, city.areas[id]));
    const hasMeal = rows.filter(r => r.meal);
    if (hasMeal.length < 2) return;
    const midOf = (r) => (r.meal[0] + r.meal[1]) / 2;
    rows.sort((a, b) => (a.meal ? midOf(a) : 1e12) - (b.meal ? midOf(b) : 1e12));
    const rngTxt = (r) => `${esc(meta.sym)}${esc(shortNum(r[0], meta.cur))}–${esc(shortNum(r[1], meta.cur))}`;
    box.innerHTML = `<section class="hub-areap">
        <div class="hs-head"><h2>${ko ? "동네 물가 한눈에" : "Prices by district"}</h2><span>${ko ? "맛집 표본 · 한 끼" : "listed food spots"}</span></div>
        <div class="hap-head"><span>${ko ? "동네" : "District"}</span><b>${ko ? "한 끼" : "Meal"}</b><b>${ko ? "커피(추정)" : "Coffee (est.)"}</b><em>${ko ? "도시 표본 대비" : "vs. city"}</em></div>
        ${rows.map(r => {
      if (!r.meal) {
        return `<div class="hap-row static empty">
            <span class="hap-n"><b>${esc(L(r.n))}</b><em>${esc(L(r.char))}</em></span>
            <b class="hap-none">${ko ? "—" : "—"}</b>
            <b>${rngTxt(r.coffee)}</b>
            <em class="mid">${ko ? "표본 없음" : "no sample"}</em></div>`;
      }
      const d = base > 0 ? Math.round((midOf(r) / base - 1) * 100) : 0;
      const tone = d >= 8 ? "bad" : d <= -8 ? "good" : "mid";
      return `<button type="button" class="hap-row" data-hap="${esc(r.id)}">
            <span class="hap-n"><b>${esc(L(r.n))}</b><em>${esc(L(r.char))} · ${ko ? `맛집 ${r.meal_n}곳` : `${r.meal_n} spots`}</em></span>
            <b>${rngTxt(r.meal)}</b>
            <b>${rngTxt(r.coffee)}</b>
            <em class="${tone}">${d > 0 ? "▲" : d < 0 ? "▼" : "＝"}${Math.abs(d)}%</em></button>`;
    }).join("")}
        <p class="hle-note">${ko ? "한 끼는 그 동네 맛집 스팟의 공개 가격 표본 중위이고, 비교는 같은 방식으로 계산한 도시 맛집 표본 중위입니다. 커피는 도시 중위 × 동네 성격 계수 추정. 맛집 표본이 2곳 미만인 동네는 값을 만들지 않습니다." : "A meal is the median of that district's listed food spots, compared with the city median of the same kind. Coffee is the city median times a district coefficient; districts with fewer than two food spots get no meal figure."}</p>
      </section>`;
    box.hidden = false;
    box.querySelectorAll("[data-hap]").forEach(b => b.onclick = () => go("#/c/" + meta.slug + "/hood/" + b.dataset.hap));
  }
  async function paintHoodAreaPrice(meta, areaId, ko) {
    const box = $("#hoodAreaP"); if (!box) return;
    const data = await loadAreaPrices();
    const city = data && data.cities && data.cities[meta.slug];
    const a = city && city.areas && city.areas[areaId];
    if (!a) return;
    if (!box.isConnected || state.city !== meta.slug || state.view !== "hood") return;
    const base = Number(city.meal_base) || 0;
    const rngTxt = (r) => `${esc(meta.sym)}${esc(shortNum(r[0], meta.cur))}–${esc(shortNum(r[1], meta.cur))}`;
    const rel = (v, b) => {
      if (!(b > 0)) return "";
      const d = Math.round((v / b - 1) * 100);
      return `<em class="${d >= 8 ? "bad" : d <= -8 ? "good" : "mid"}">${d > 0 ? "▲" : d < 0 ? "▼" : "＝"}${Math.abs(d)}%</em>`;
    };
    const midOf = (r) => (r[0] + r[1]) / 2;
    box.innerHTML = `<section class="hd-sec hood-price">
        <div class="secthead"><h2>${ko ? "이 동네 시세" : "What things cost here"}</h2><span>${esc(L(a.char))}</span></div>
        <div class="hap-table">
          ${a.meal ? `<div class="hap-row static">
            <span class="hap-n"><b>${ko ? "한 끼" : "A meal"}</b><em>${ko ? `맛집 ${a.meal_n}곳 표본` : `${a.meal_n} food spots`}</em></span>
            <b>${rngTxt(a.meal)}</b>${rel(midOf(a.meal), base)}</div>`
        : `<div class="hap-row static empty">
            <span class="hap-n"><b>${ko ? "한 끼" : "A meal"}</b><em>${ko ? "맛집 가격 표본이 아직 없어요" : "no listed food spots yet"}</em></span>
            <b class="hap-none">—</b><em class="mid"></em></div>`}
          <div class="hap-row static">
            <span class="hap-n"><b>${ko ? "커피" : "Coffee"}</b><em>${ko ? "추정" : "estimate"}</em></span>
            <b>${rngTxt(a.coffee)}</b><em class="mid"></em></div>
          <div class="hap-row static">
            <span class="hap-n"><b>${ko ? "생수 500ml" : "Water 500ml"}</b><em>${ko ? "추정" : "estimate"}</em></span>
            <b>${rngTxt(a.water)}</b><em class="mid"></em></div>
        </div>
        <p class="hle-note">${ko
        ? (a.meal ? `한 끼는 이 동네 맛집 ${a.meal_n}곳의 공개 가격 표본 중위를 도시 맛집 표본 중위와 비교한 값. ` : "이 동네는 맛집 가격 표본이 2곳 미만이라 한 끼 값을 만들지 않았습니다. ")
        + "커피·생수는 도시 중위 × 동네 성격 계수 추정이며, 같은 동네에서도 가게마다 다릅니다."
        : (a.meal ? `Meal from ${a.meal_n} listed food spots here, against the city's food-spot median. ` : "Fewer than two food spots here, so no meal figure. ")
        + "Coffee and water are estimates; shops differ within a district."}</p>
      </section>`;
    box.hidden = false;
  }

  /* ---------- top bar & inputs ---------- */
  $("#brandBtn").onclick = () => go("#/");
  $("#homeBtn").onclick = openHomeSheet;
  $$("#langSw button").forEach(b => b.onclick = () => setLang(b.dataset.lang));
  $("#homeSearch").onclick = openSearch;
  { const tb = $("#tripBtnDesk"); if (tb) tb.onclick = () => openTripSheet(state.city); }
  $("#allCitiesBtn").onclick = openAllCities;
  $("#hubBack").onclick = () => go("#/");
  $$("[data-back]").forEach(b => b.onclick = () => go(state.city ? "#/c/" + state.city : "#/"));
  $$("#cityTopHome, #pricesTopHome, #tipsTopHome, #spotsTopHome, #planTopHome, #ledgerTopHome").forEach(b => b.onclick = openHomeSheet);
  { const pb = $("#planBack"); if (pb) pb.onclick = () => go("#/trip"); }
  { const lb = $("#ledgerBack"); if (lb) lb.onclick = () => go("#/trip"); }
  $("#searchWrap").querySelectorAll("[data-close]").forEach(b => b.onclick = () => { $("#searchWrap").hidden = true; document.body.classList.remove("locked", "sheet-open"); });

  // iOS: the sheet is 100dvh but the keyboard shrinks only the visual viewport.
  // Mirror that height and pull the focused field into view.
  (function keyboardGuard() {
    const vv = window.visualViewport;
    if (!vv) return;
    const apply = () => {
      const h = Math.round(vv.height);
      document.documentElement.style.setProperty("--vvh", h + "px");
      const wrap = $("#sheetWrap");
      if (wrap && !wrap.hidden) wrap.style.height = h + "px";
      const ae = document.activeElement;
      if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)) {
        setTimeout(() => { try { ae.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (_) { } }, 60);
      }
    };
    vv.addEventListener("resize", apply);
    vv.addEventListener("scroll", apply);
    apply();
  })();

  boot();
})();
