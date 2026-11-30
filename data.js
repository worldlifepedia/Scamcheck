/* FairPrice Wiki — data v1.0 (2026-11-30)
 * cat: scam(🚨) | local(🎁) | basic(🥤)
 * fair:[정상 하한, 정상 상한] · caution(노랑 시작) · rip(빨강 시작)
 * cmp: 내 나라 기준가와 비교 가능한 카테고리 (transfer|taxi|coffee|meal)
 * 금액은 현지 통화. src = 확인 출처. seed = 출처에 적힌 관측값.
 */
window.FP_DATA = {
  meta: { updated: "2026-11-30" },

  /* 내 나라 기준가 — Numbeo 2026.11 / 각국 공식 요금. 없는 항목은 비교 배지 생략 */
  homeCountries: [
    { code:"KR", name:"대한민국", short:"서울", flag:"🇰🇷", cur:"KRW", sym:"₩", base:{taxi:4800, coffee:5381, meal:12000, transfer:70000}, src:"Numbeo 2026.11·서울시" },
    { code:"US", name:"United States", short:"뉴욕", flag:"🇺🇸", cur:"USD", sym:"$", base:{taxi:3, coffee:6.74, meal:30, transfer:70}, src:"Numbeo 2026.11·NYC TLC" },
    { code:"GB", name:"United Kingdom", short:"런던", flag:"🇬🇧", cur:"GBP", sym:"£", base:{taxi:4.4, coffee:4.22, meal:20}, src:"Numbeo 2026.11" },
    { code:"CA", name:"Canada", short:"토론토", flag:"🇨🇦", cur:"CAD", sym:"C$", base:{taxi:4.25, coffee:5.5, meal:25}, src:"Numbeo 2026.11" },
    { code:"AU", name:"Australia", short:"시드니", flag:"🇦🇺", cur:"AUD", sym:"A$", base:{taxi:5.17, coffee:5.6, meal:25}, src:"Numbeo 2026.11" },
    { code:"NZ", name:"New Zealand", short:"오클랜드", flag:"🇳🇿", cur:"NZD", sym:"NZ$", base:{taxi:4.5, coffee:5.8, meal:25}, src:"Numbeo 2026.11" },
    { code:"DE", name:"Deutschland", short:"베를린", flag:"🇩🇪", cur:"EUR", sym:"€", base:{taxi:4.3, coffee:3.8, meal:15}, src:"Numbeo 2026.11" },
    { code:"FR", name:"France", short:"파리", flag:"🇫🇷", cur:"EUR", sym:"€", base:{taxi:4.48, coffee:4.62, meal:17, transfer:56}, src:"2026 파리 관보·Numbeo" },
    { code:"IT", name:"Italia", short:"로마", flag:"🇮🇹", cur:"EUR", sym:"€", base:{taxi:3.5, coffee:1.35, meal:18}, src:"로마시 요금·Numbeo" },
    { code:"ES", name:"España", short:"마드리드", flag:"🇪🇸", cur:"EUR", sym:"€", base:{taxi:3, coffee:2.3, meal:15}, src:"Numbeo 2026.11" },
    { code:"NL", name:"Nederland", short:"암스테르담", flag:"🇳🇱", cur:"EUR", sym:"€", base:{taxi:4.2, coffee:3.9, meal:18}, src:"Numbeo 2026.11" },
    { code:"CH", name:"Schweiz", short:"취리히", flag:"🇨🇭", cur:"CHF", sym:"Fr", base:{taxi:7, coffee:5.2, meal:28}, src:"Numbeo 2026.11" },
    { code:"SE", name:"Sverige", short:"스톡홀름", flag:"🇸🇪", cur:"SEK", sym:"kr", base:{taxi:60, coffee:45, meal:140}, src:"Numbeo 2026.11" },
    { code:"NO", name:"Norge", short:"오슬로", flag:"🇳🇴", cur:"NOK", sym:"kr", base:{taxi:90, coffee:52, meal:200}, src:"Numbeo 2026.11" },
    { code:"PL", name:"Polska", short:"바르샤바", flag:"🇵🇱", cur:"PLN", sym:"zł", base:{taxi:8, coffee:13, meal:40}, src:"Numbeo 2026.11" },
    { code:"PT", name:"Portugal", short:"리스본", flag:"🇵🇹", cur:"EUR", sym:"€", base:{taxi:3.5, coffee:1.2, meal:12}, src:"Numbeo 2026.11" },
    { code:"CZ", name:"Česko", short:"프라하", flag:"🇨🇿", cur:"CZK", sym:"Kč", base:{taxi:40, coffee:70, meal:200}, src:"Numbeo 2026.11" },
    { code:"JP", name:"日本", short:"도쿄", flag:"🇯🇵", cur:"JPY", sym:"¥", base:{taxi:500, coffee:464, meal:1000}, src:"국토교통국·Numbeo" },
    { code:"SG", name:"Singapore", short:"싱가포르", flag:"🇸🇬", cur:"SGD", sym:"S$", base:{taxi:4.6, coffee:6.75, meal:15}, src:"Numbeo 2026.11" },
    { code:"TW", name:"台灣", short:"타이베이", flag:"🇹🇼", cur:"TWD", sym:"NT$", base:{taxi:85, coffee:104, meal:150}, src:"Numbeo 2026.11" },
    { code:"HK", name:"Hong Kong", short:"홍콩", flag:"🇭🇰", cur:"HKD", sym:"HK$", base:{taxi:29, coffee:38, meal:75}, src:"Numbeo 2026.11" },
    { code:"TH", name:"ไทย", short:"방콕", flag:"🇹🇭", cur:"THB", sym:"฿", base:{taxi:35, coffee:70, meal:70}, src:"AOT·Numbeo" },
    { code:"VN", name:"Việt Nam", short:"하노이", flag:"🇻🇳", cur:"VND", sym:"₫", base:{taxi:15000, coffee:49700, meal:52500}, src:"Numbeo 2026.11" },
    { code:"ID", name:"Indonesia", short:"자카르타", flag:"🇮🇩", cur:"IDR", sym:"Rp", base:{taxi:8000, coffee:30000, meal:45000}, src:"Numbeo 2026.11" },
    { code:"PH", name:"Philippines", short:"마닐라", flag:"🇵🇭", cur:"PHP", sym:"₱", base:{taxi:45, coffee:150, meal:250}, src:"Numbeo 2026.11" },
    { code:"MY", name:"Malaysia", short:"쿠알라룸푸르", flag:"🇲🇾", cur:"MYR", sym:"RM", base:{taxi:5, coffee:11, meal:15}, src:"Numbeo 2026.11" },
    { code:"IN", name:"India", short:"뭄바이", flag:"🇮🇳", cur:"INR", sym:"₹", base:{taxi:100, coffee:180, meal:300}, src:"Numbeo 2026.11" },
    { code:"CN", name:"中国", short:"베이징", flag:"🇨🇳", cur:"CNY", sym:"¥", base:{taxi:13, coffee:30, meal:35}, src:"Numbeo 2026.11" },
    { code:"AE", name:"UAE", short:"두바이", flag:"🇦🇪", cur:"AED", sym:"Dh", base:{taxi:5, coffee:21.7, meal:47, transfer:20}, src:"RTA·Numbeo" },
    { code:"SA", name:"Saudi Arabia", short:"리야드", flag:"🇸🇦", cur:"SAR", sym:"﷼", base:{taxi:12, coffee:16, meal:30}, src:"Numbeo 2026.11" },
    { code:"BR", name:"Brasil", short:"상파울루", flag:"🇧🇷", cur:"BRL", sym:"R$", base:{taxi:6, coffee:12, meal:40}, src:"Numbeo 2026.11" },
    { code:"MX", name:"México", short:"멕시코시티", flag:"🇲🇽", cur:"MXN", sym:"MX$", base:{taxi:20, coffee:50, meal:180}, src:"Numbeo 2026.11" },
    { code:"TR", name:"Türkiye", short:"이스탄불", flag:"🇹🇷", cur:"TRY", sym:"₺", base:{taxi:71.94, coffee:95, meal:450}, src:"이스탄불시·Numbeo" }
  ],

  products: [
    { id:"sling", asin:"B0FX8D9TLS", name:"WATERFLY RFID 안티씨프 슬링백", price:28.49, rating:4.4, reviews:187, why:"앞으로 메고 잠금 지퍼", tags:["잠금 지퍼","RFID"] },
    { id:"belt", asin:"B01N6C04KB", name:"MoKo 여행용 머니벨트 (RFID)", price:8.99, rating:4.4, reviews:5766, why:"여권·현금을 옷 안에", tags:["숨김 벨트","RFID"] },
    { id:"beltpro", asin:"B0C5Y18ZSG", name:"Boxiki RFID 머니벨트", price:19.16, rating:4.2, reviews:2566, why:"수납 넉넉·물 저항", tags:["숨김 벨트","넉넉"] },
    { id:"wrist", asin:"B0DKS5W4H6", name:"TENOC 메탈 폰 손목 스트랩", price:4.19, rating:4.4, reviews:541, why:"문 닫힐 때 폰 낚아채기 방지", tags:["손목","메탈"] },
    { id:"wrist3", asin:"B0FCY59SBZ", name:"SURPHY 폰 손목 스트랩 3팩", price:11.19, rating:4.6, reviews:1366, why:"테더 탭 3개", tags:["3팩","테더"] }
  ],

  cities: [
    { id:"bangkok", region:"asia", name:"방콕", en:"Bangkok", flag:"TH", cur:"THB", sym:"฿", accent:"#f5a524",
      warn:"왕궁 앞 “오늘 문 닫았다” = 100% 스캠",
      safety:{ level:"주의", note:"오토바이 날치기가 실제로 있다. 밤엔 도로 쪽으로 메지 마라.",
        methods:[
          {t:"오토바이 날치기", how:"툭툭 탄 채 도로 쪽 가방·목걸이", fix:"가방은 도로 반대쪽"},
          {t:"보석상 투어", how:"20밧 투어 = 보석상 커미션", fix:"투어 제안 즉시 하차"},
          {t:"왕궁 휴장 멘트", how:"“문 닫았다”며 다른 곳 유인", fix:"공식 8:30–15:30"}],
        products:["belt","wrist3"],
        src:[{t:"GOV.UK 태국",d:"2026",u:"https://www.gov.uk/foreign-travel-advice/thailand/safety-and-security"},{t:"Thairath",d:"2026.02.25",u:"https://en.thairath.co.th/news/crime/2916478"}] },
      items:[
        {id:"bkk-airport",cat:"scam",top:1,icon:"taxi",name:"공항 택시",sub:"수완나품 → 시내",cmp:"transfer",fair:[350,580],caution:700,rip:1000,ripNote:"호객 1,000–2,000",tag:"미터 켜라",tip:"1층 4~7번 게이트 큐. 미터+50밧+톨",
          src:[{t:"AOT 공식",d:"2026.10",u:"https://suvarnabhumi.airportthai.co.th/service/transportation/detail/211"},{t:"2026 실측",d:"2026.10.12",u:"https://bangkok-airport-transfers.com/bangkok-airport-taxi/"}],seed:[{d:"2026.10",p:480,v:"fair"}]},
        {id:"bkk-tuktuk",cat:"scam",icon:"taxi",name:"툭툭 1~2km",sub:"카오산·차이나타운",fair:[60,120],caution:200,rip:300,ripNote:"300+ 요구",tag:"타기 전 흥정",tip:"20밧 “투어”는 보석상 쇼핑行",
          src:[{t:"Thaiger",d:"2025.10",u:"https://thethaiger.com/travel/thailand-travel/riding-thailands-iconic-tuk-tuks-a-local-guide-for-foreigners"}],seed:[{d:"2025.03",p:200,v:"over"}]},
        {id:"bkk-grandpalace",cat:"scam",top:3,icon:"temple",name:"왕궁 입장료",sub:"왓 프라깨우 포함",fair:[500,500],caution:600,rip:800,ripNote:"투어 1,500+",tag:"정가 500",tip:"8:30–15:30. “문 닫음” 무시",
          src:[{t:"왕궁 공식",d:"2026",u:"https://www.royalgrandpalace.th/en/visit/practical-information"}],seed:[{d:"2026",p:500,v:"fair"}]},
        {id:"bkk-boat",cat:"scam",icon:"boat",name:"짜오프라야 보트",sub:"사톤 ↔ 왕궁",fair:[18,18],caution:60,rip:400,ripNote:"롱테일 1,500–2,000",tag:"주황 깃발 18밧",tip:"Tha Chang(N9) 하차",
          src:[{t:"짜오프라야 공식",d:"2026.11.20",u:"https://www.chaophrayaexpressboat.com/chaophrayaexpressboat?lang=en"}],seed:[{d:"2026.11",p:18,v:"fair"}]},
        {id:"bkk-mango",cat:"local",top:2,icon:"food",name:"망고 스티키 라이스",sub:"야시장·거리",cmp:"meal",fair:[50,80],caution:120,rip:150,ripNote:"관광가 150–250",tag:"80 넘으면 아웃",tip:"로컬 골목 50~60",
          src:[{t:"2026 가격",d:"2026.02",u:"https://www.chiangraitimes.com/food/bangkok-street-food-prices/"}],seed:[{d:"2026.02",p:80,v:"fair"}]},
        {id:"bkk-massage",cat:"basic",icon:"massage",name:"타이 마사지 1시간",sub:"카오산·수쿰빗",fair:[250,400],caution:550,rip:800,ripNote:"호텔 1,000+",tag:"가격표 먼저",tip:"왓포 학교 520 / 체인 400~700",
          src:[{t:"왓포 공식",d:"2026.11.05",u:"https://watpho.com/en/contact/plan"}],seed:[{d:"2026.11",p:520,v:"fair"}]},
        {id:"bkk-meal",cat:"basic",icon:"food",name:"로컬 한 끼",sub:"팟타이·솜땀",cmp:"meal",fair:[50,80],caution:100,rip:150,ripNote:"관광가 180",tag:"40~80밧",tip:"푸드코트·골목 50~60",
          src:[{t:"2026 스냅샷",d:"2026.02",u:"https://www.chiangraitimes.com/food/bangkok-street-food-prices/"}],seed:[{d:"2026.02",p:60,v:"fair"}]}
      ]},

    { id:"tokyo", region:"asia", name:"도쿄", en:"Tokyo", flag:"JP", cur:"JPY", sym:"¥", accent:"#ff5d8f",
      warn:"가부키초 호객 = 차지 폭탄 (2026 신고 3배)",
      safety:{ level:"양호", note:"소매치는 드물다. 리스크는 밤 유흥과 택시뿐.",
        methods:[
          {t:"가부키초 호객", how:"길에서 말 거는 바는 전부 위험", fix:"따라가지 않기"},
          {t:"오토시·차지", how:"앉으면 자동 안주+좌석비", fix:"“차지 있나요?” 먼저"},
          {t:"카드 시야 밖", how:"탭 대신 카드 들고 사라짐", fix:"직접 결제"}],
        products:[],
        src:[{t:"경시청",d:"2026.11.12",u:"https://japanecho.com/guides/shinjuku-overcharging-scams/"}] },
      items:[
        {id:"tyo-narita",cat:"scam",top:1,icon:"train",name:"나리타 → 도쿄",sub:"1인",cmp:"transfer",fair:[2580,3140],caution:5000,rip:20000,ripNote:"정액 택시 31,500",tag:"스카이라이너",tip:"2,580엔 41분",
          src:[{t:"공식 정액",d:"2026.04.20",u:"https://www.narita-airport.jp/en/access/taxi/"},{t:"2026 비교",d:"2026.11.04",u:"https://tourli.com/guides/japan/tokyo/narita-airport-to-tokyo"}],seed:[{d:"2026.11",p:2580,v:"fair"}]},
        {id:"tyo-kabukicho",cat:"scam",top:3,icon:"bar",name:"가부키초 바",sub:"1인 2~3잔",fair:[3000,4500],caution:8000,rip:20000,ripNote:"피해 최대 960만엔",tag:"호객 무시",tip:"오토시 값 먼저 질문",
          src:[{t:"경시청",d:"2026.11.12",u:"https://japanecho.com/guides/shinjuku-overcharging-scams/"}],seed:[]},
        {id:"tyo-taxi",cat:"basic",icon:"taxi",name:"택시 기본요금",sub:"1km · 22시+20%",cmp:"taxi",fair:[500,2200],caution:2600,rip:3500,ripNote:"할증 두 번",tag:"기본 500엔",tip:"232m당 100엔",
          src:[{t:"국토교통국",d:"2026.04.20",u:"https://taxifare.org/jp/tokyo/"}],seed:[{d:"2026.11",p:500,v:"fair"}]},
        {id:"tyo-tsukiji",cat:"local",top:2,icon:"food",name:"츠키지 해산물덮밥",sub:"장외시장",cmp:"meal",fair:[1500,3000],caution:4500,rip:6000,ripNote:"우니덮밥 22,000",tag:"3,000 상한",tip:"골목 카운터가 싸고 좋다",
          src:[{t:"현지 취재",d:"2025.12.24",u:"https://soranews24.com/2025/12/24/disillusionment-at-tsukijis-tourist-target-prices-led-us-to-a-great-ramen-restaurant-in-tokyo/"}],seed:[{d:"2025.12",p:2400,v:"fair"}]},
        {id:"tyo-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"레귤러",cmp:"coffee",fair:[400,600],caution:750,rip:1000,ripNote:"관광지 900",tag:"400~600엔",tip:"체인 400, 관광지 750+",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Tokyo"}],seed:[{d:"2026.11",p:500,v:"fair"}]}
      ]},

    { id:"osaka", region:"asia", name:"오사카", en:"Osaka", flag:"JP", cur:"JPY", sym:"¥", accent:"#ff8fab",
      warn:"도톤보리 호객 식당은 메뉴판 가격과 계산서가 다르다",
      safety:{ level:"양호", note:"치안 양호. 리스크는 유흥가 호객과 택시 요금.",
        methods:[
          {t:"도톤보리 호객", how:"길에서 붙잡는 식당은 값이 다르다", fix:"2층·골목 간판집으로"},
          {t:"이자카야 오토시", how:"자동 안주·좌석비", fix:"차지 확인"}],
        products:[],
        src:[{t:"경시청·현지",d:"2026.11",u:"https://japanecho.com/guides/shinjuku-overcharging-scams/"}] },
      items:[
        {id:"osa-meal",cat:"basic",top:1,icon:"food",name:"로컬 한 끼",sub:"라멘·오코노미야키",cmp:"meal",fair:[700,1200],caution:1600,rip:2500,ripNote:"관광지 2,500",tag:"1,000엔",tip:"점심 정식 800~1,000",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Osaka"}],seed:[{d:"2026.11",p:1000,v:"fair"}]},
        {id:"osa-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"레귤러",cmp:"coffee",fair:[300,500],caution:650,rip:900,ripNote:"관광지 900",tag:"400엔",tip:"체인 300~450",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Osaka"}],seed:[{d:"2026.11",p:464,v:"fair"}]},
        {id:"osa-beer",cat:"basic",icon:"beer",name:"맥주 1잔",sub:"생맥",fair:[300,600],caution:800,rip:1200,ripNote:"관광지 1,200",tag:"425엔",tip:"이자카야 300~500",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Osaka"}],seed:[{d:"2026.11",p:425,v:"fair"}]},
        {id:"osa-taxi",cat:"scam",icon:"taxi",name:"난바 → 우메다 택시",sub:"약 4km",cmp:"taxi",fair:[1500,2000],caution:2600,rip:3500,ripNote:"미터 거부",tag:"기본 500엔",tip:"밤 22시 이후 +20%",
          src:[{t:"국토교통국",d:"2026.04.20",u:"https://taxifare.org/jp/tokyo/"}],seed:[{d:"2026.11",p:1800,v:"fair"}]}
      ]},

    { id:"seoul", region:"asia", name:"서울", en:"Seoul", flag:"KR", cur:"KRW", sym:"₩", accent:"#2dd4bf",
      warn:"광장시장은 ‘가격’보다 ‘정량’이 함정",
      safety:{ level:"양호", note:"소매치는 거의 없다. 리스크는 심야 택시와 관광지 가격뿐.",
        methods:[
          {t:"심야 할증 이중", how:"미터에 40% 포함인데 또 요구", fix:"미터·영수증 확인"},
          {t:"콜밴 호객", how:"터미널 안 “택시?” = 불법", fix:"지정 승강장만"},
          {t:"시장 정량", how:"가격표는 있는데 양이 다름", fix:"조각 수·g 확인"}],
        products:[],
        src:[{t:"서울시",d:"2026.10.14",u:"https://news.seoul.go.kr/traffic/archives/1659"}] },
      items:[
        {id:"sel-icn-taxi",cat:"scam",top:1,icon:"taxi",name:"인천공항 → 서울",sub:"미터·통행료 별도",cmp:"transfer",fair:[55000,75000],caution:90000,rip:110000,ripNote:"콜밴 130,000+",tag:"터미널 호객 무시",tip:"지정 승강장·미터만",
          src:[{t:"서울시",d:"2026.10.14",u:"https://news.seoul.go.kr/traffic/archives/1659"},{t:"공항",d:"2026.11.30",u:"https://airport.kr/ap_en/1514/subview.do"}],seed:[{d:"2026.10",p:70000,v:"fair"}]},
        {id:"sel-night-taxi",cat:"scam",top:3,icon:"taxi",name:"심야 택시 강남 → 홍대",sub:"23~02시 40%",cmp:"taxi",fair:[16000,21000],caution:25000,rip:30000,ripNote:"미터 위 재할증",tag:"미터에 포함",tip:"“40% 더”는 이중징수",
          src:[{t:"서울시",d:"2026.10.14",u:"https://news.seoul.go.kr/traffic/archives/1659"}],seed:[{d:"2026.11",p:18500,v:"fair"}]},
        {id:"sel-gwangjang",cat:"local",top:2,icon:"market",name:"광장시장 모둠전",sub:"빈대떡+완자",cmp:"meal",fair:[12000,15000],caution:18000,rip:22000,ripNote:"정량 미표기",tag:"조각 수 확인",tip:"600g 정량 표시",
          src:[{t:"서울시·언론",d:"2026.11.18",u:"https://seoulpin.com/ko/food-drink/gwangjang-market-street-food/"}],seed:[{d:"2026.10",p:15000,v:"fair"}]},
        {id:"sel-yukhoe",cat:"local",icon:"food",name:"광장시장 육회",sub:"200~300g",cmp:"meal",fair:[19000,28000],caution:32000,rip:38000,ripNote:"중량 속이기",tag:"g 먼저",tip:"부촌육회 21,000",
          src:[{t:"식신",d:"2025.11.15",u:"https://www.siksinhot.com/theme/magazine/6790"}],seed:[{d:"2025.11",p:21000,v:"fair"}]},
        {id:"sel-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"아메리카노",cmp:"coffee",fair:[2000,4500],caution:6000,rip:8000,ripNote:"관광지 7,000",tag:"2,000~4,500",tip:"프랜차이즈 2,000~3,000",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Seoul"}],seed:[{d:"2026.11",p:4500,v:"fair"}]},
        {id:"sel-water",cat:"basic",icon:"coin",name:"생수 500ml",sub:"편의점",fair:[700,1200],caution:1500,rip:2500,ripNote:"노점 1,500–2,000",tag:"1,000원",tip:"편의점 800~1,000",
          src:[{t:"2026 보도",d:"2026.08",u:"https://seoulpin.com/ko/food-drink/gwangjang-market-street-food/"}],seed:[{d:"2026.08",p:1000,v:"fair"}]}
      ]},

    { id:"bali", region:"asia", name:"발리", en:"Bali", flag:"ID", cur:"IDR", sym:"Rp", accent:"#7ee787",
      warn:"그랩은 도착층 못 온다 — 주차장 픽업존",
      safety:{ level:"보통", note:"오토바이 날치기와 환전소 카운트가 실제 다발 수법.",
        methods:[
          {t:"오토바이 스낵", how:"도로 쪽 가방·목걸이", fix:"가방은 도로 반대쪽"},
          {t:"환전 카운트", how:"세다가 지폐가 사라짐", fix:"직접 세고 손 떼게"},
          {t:"스쿠터 흠집", how:"반납 때 보증금 깎기", fix:"타기 전 영상"}],
        products:["sling","beltpro"],
        src:[{t:"현지 보도",d:"2026.11.10",u:"https://destinedforbali.com/blog/bali-snatch-theft-2026/"}] },
      items:[
        {id:"bli-airport",cat:"scam",top:1,icon:"taxi",name:"공항 → 쿠타/스미냑",sub:"1대",cmp:"transfer",fair:[100000,250000],caution:350000,rip:450000,ripNote:"호객 500,000+",tag:"그랩 픽업존",tip:"도착홀 카운터 또는 P2",
          src:[{t:"2026 요금",d:"2026.10.23",u:"https://baliarchives.com/guides/bali-airport-taxi-prices/"}],seed:[{d:"2026.10",p:110000,v:"fair"}]},
        {id:"bli-lempuyang",cat:"scam",top:3,icon:"photo",name:"렘푸양 천국의 문",sub:"입장+셔틀",fair:[150000,180000],caution:250000,rip:400000,ripNote:"패키지 400,000+",tag:"현금 15만",tip:"입장 100k+셔틀 50k",
          src:[{t:"2026 입장료",d:"2026.11.11",u:"https://destinedforbali.com/blog/lempuyang-temple-gate-of-heaven-2026/"}],seed:[{d:"2026.11",p:150000,v:"fair"}]},
        {id:"bli-massage",cat:"basic",top:2,icon:"massage",name:"우붓 마사지 1시간",sub:"발리니즈",fair:[240000,325000],caution:450000,rip:600000,ripNote:"++ 세금 폭탄",tag:"++ 확인",tip:"240k+15% = 276k",
          src:[{t:"2026 우붓",d:"2026.11.22",u:"https://baliafisha.com/guides/massage-spa-ubud/"}],seed:[{d:"2026.11",p:276000,v:"fair"}]},
        {id:"bli-levy",cat:"basic",icon:"coin",name:"관광세",sub:"1인 1회",fair:[150000,150000],caution:200000,rip:300000,ripNote:"대행 수수료",tag:"정가 15만",tip:"lovebali.baliprov.go.id",
          src:[{t:"Love Bali",d:"2026.11.08",u:"https://balitravelhandbook.com/guides/bali-tourist-levy/"}],seed:[{d:"2026.11",p:150000,v:"fair"}]}
      ]},

    { id:"taipei", region:"asia", name:"타이베이", en:"Taipei", flag:"TW", cur:"TWD", sym:"NT$", accent:"#ffd166",
      warn:"야시장은 가격표 있는 노점만. 택시는 미터 확인",
      safety:{ level:"양호", note:"치안 양호. 야시장 소매치기와 택시 미터만 주의.",
        methods:[
          {t:"야시장 소매치기", how:"인파에서 가방 지퍼", fix:"가방 앞으로"},
          {t:"택시 미터 거부", how:"“정액” 요구", fix:"미터 켜달라고"}],
        products:[],
        src:[{t:"현지 안내",d:"2026.10",u:"https://www.taipeitravelgeek.com/best-souvenirs-from-taipei"}] },
      items:[
        {id:"tpe-pineapple",cat:"local",top:1,icon:"food",name:"펑리수 6개",sub:"치아더·선니힐스",fair:[228,345],caution:420,rip:550,ripNote:"공항 550",tag:"개당 38元",tip:"치아더 6개 228元",
          src:[{t:"치아더 공식가",d:"2026.11",u:"https://holiplo.com/en/taipei/p/chia-te-bakery"}],seed:[{d:"2026.11",p:228,v:"fair"}]},
        {id:"tpe-meal",cat:"basic",top:2,icon:"food",name:"로컬 한 끼",sub:"牛肉麵·덮밥",cmp:"meal",fair:[100,180],caution:250,rip:350,ripNote:"관광지 350",tag:"150元",tip:"야시장 100~150",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Taipei"}],seed:[{d:"2026.11",p:150,v:"fair"}]},
        {id:"tpe-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"카푸치노",cmp:"coffee",fair:[60,120],caution:150,rip:200,ripNote:"관광지 200",tag:"104元",tip:"편의점 45~60",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Taipei"}],seed:[{d:"2026.11",p:104,v:"fair"}]},
        {id:"tpe-water",cat:"basic",icon:"coin",name:"생수 600ml",sub:"편의점",fair:[16,25],caution:35,rip:50,ripNote:"관광지 50",tag:"22元",tip:"편의점 20元",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Taipei"}],seed:[{d:"2026.11",p:22,v:"fair"}]},
        {id:"tpe-taxi",cat:"scam",icon:"taxi",name:"타오위안 공항 → 시내",sub:"약 40km",cmp:"transfer",fair:[1000,1400],caution:1800,rip:2500,ripNote:"“정액” 2,500",tag:"미터 기본 85",tip:"공항 MRT 160元이면 충분",
          src:[{t:"Numbeo·현지",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Taipei"}],seed:[{d:"2026.11",p:1200,v:"fair"}]}
      ]},

    { id:"singapore", region:"asia", name:"싱가포르", en:"Singapore", flag:"SG", cur:"SGD", sym:"S$", accent:"#f78fb3",
      warn:"호커센터는 S$5, 관광지 레스토랑은 S$25",
      safety:{ level:"양호", note:"치안 최상위. 리스크는 관광지 식당 가격과 택시 할증.",
        methods:[
          {t:"관광지 식당", how:"물·봉사료 10%+9% 붙음", fix:"호커센터로"},
          {t:"택시 할증", how:"러시아워·CBD 할증", fix:"앱 요금 확인"}],
        products:[],
        src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Singapore"}] },
      items:[
        {id:"sin-meal",cat:"basic",top:1,icon:"food",name:"호커센터 한 끼",sub:"치킨라이스",cmp:"meal",fair:[4,8],caution:12,rip:18,ripNote:"관광지 20",tag:"S$5~8",tip:"호커센터가 정답",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Singapore"}],seed:[{d:"2026.11",p:6,v:"fair"}]},
        {id:"sin-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"카푸치노",cmp:"coffee",fair:[4,7],caution:9,rip:12,ripNote:"호텔 13",tag:"S$6.75",tip:"코피티암 1.5~2",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Singapore"}],seed:[{d:"2026.11",p:6.75,v:"fair"}]},
        {id:"sin-beer",cat:"basic",icon:"beer",name:"맥주 1파인트",sub:"바",fair:[8,14],caution:16,rip:22,ripNote:"클럽 22",tag:"S$12",tip:"호커센터 6~8",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Singapore"}],seed:[{d:"2026.11",p:12,v:"fair"}]},
        {id:"sin-taxi",cat:"scam",icon:"taxi",name:"창이공항 → 시내",sub:"약 20km",cmp:"transfer",fair:[25,40],caution:50,rip:70,ripNote:"정액 70 요구",tag:"미터+할증",tip:"공항 할증 S$8 포함",
          src:[{t:"Numbeo·LTA",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Singapore"}],seed:[{d:"2026.11",p:32,v:"fair"}]}
      ]},

    { id:"hanoi", region:"asia", name:"하노이", en:"Hanoi", flag:"VN", cur:"VND", sym:"₫", accent:"#ffa94d",
      warn:"공항 “택시” 호객은 3배 — 그랩만",
      safety:{ level:"보통", note:"폭력은 드물고, 대부분 몇 달러 과청구. 오토바이 가방 낚아채기 주의.",
        methods:[
          {t:"공항 택시 호객", how:"고속 미터·정액 3배", fix:"그랩·Xanh SM"},
          {t:"환전·지폐 바꿔치기", how:"500k를 20k로 바꿔 “부족”", fix:"금액 소리 내어 세기"},
          {t:"오토바이 스낵", how:"도로 쪽 폰·가방", fix:"안쪽으로 들기"}],
        products:["sling","wrist"],
        src:[{t:"현지 가이드",d:"2026.10.29",u:"https://thedylanharris.com/hanoi-first-time/"}] },
      items:[
        {id:"han-airport",cat:"scam",top:1,icon:"taxi",name:"노이바이 → 구시가지",sub:"약 35km",cmp:"transfer",fair:[250000,400000],caution:500000,rip:700000,ripNote:"호객 700,000+",tag:"그랩 25~40만",tip:"버스 86번 45,000동",
          src:[{t:"공항 가이드",d:"2026.10",u:"https://hanoiauthority.com/en/articles/hanoi-prices-2027"}],seed:[{d:"2026.10",p:300000,v:"fair"}]},
        {id:"han-banhmi",cat:"local",top:2,icon:"food",name:"반미 1개",sub:"바인미 25",cmp:"meal",fair:[25000,50000],caution:70000,rip:100000,ripNote:"관광가 100,000",tag:"35~50k",tip:"줄 서는 로컬 집",
          src:[{t:"현지 가이드",d:"2026.10.29",u:"https://thedylanharris.com/hanoi-first-time/"}],seed:[{d:"2026.10",p:40000,v:"fair"}]},
        {id:"han-eggcoffee",cat:"local",icon:"coffee",name:"에그커피",sub:"카페 장",cmp:"coffee",fair:[25000,50000],caution:65000,rip:90000,ripNote:"관광가 90,000",tag:"35~45k",tip:"카페 장 35,000동",
          src:[{t:"현지 가이드",d:"2026.10.29",u:"https://thedylanharris.com/hanoi-first-time/"}],seed:[{d:"2026.10",p:40000,v:"fair"}]},
        {id:"han-beer",cat:"basic",icon:"beer",name:"맥주 1잔",sub:"생맥·병맥",fair:[15000,40000],caution:60000,rip:90000,ripNote:"관광가 90,000",tag:"30,000동",tip:"비아 호이 15~25k",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Hanoi"}],seed:[{d:"2026.11",p:30000,v:"fair"}]},
        {id:"han-water",cat:"basic",icon:"coin",name:"생수 500ml",sub:"편의점",fair:[5000,13000],caution:20000,rip:30000,ripNote:"관광가 30,000",tag:"7,600동",tip:"씨클로 앞 10,000",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Hanoi"}],seed:[{d:"2026.11",p:7600,v:"fair"}]}
      ]},

    { id:"rome", region:"europe", name:"로마", en:"Rome", flag:"IT", cur:"EUR", sym:"€", accent:"#ff7a45",
      warn:"서서 마시면 €1.2, 앉으면 €4 — 같은 커피",
      safety:{ level:"높음", note:"이탈리아 소매치기 1위 도시. 테르미니와 64번 버스는 작전 지역.",
        methods:[
          {t:"발권기 도와주기", how:"테르미니 발권기 조작·핀 훔쳐봄", fix:"혼자, 키패드 가리기"},
          {t:"64번 버스 압박", how:"문 앞 3인조가 밀고 지갑", fix:"A선 오타비아노+도보"},
          {t:"A선 문 닫힐 때", how:"키프로~테르미니 밀치기", fix:"문에서 떨어져"}],
        products:["belt","sling"],
        src:[{t:"GOV.UK·현지",d:"2026.08",u:"https://www.tripguards.com/blog/pickpocketing-in-rome"},{t:"로마 스캠",d:"2026.11.02",u:"https://blog.fizen.io/rome-italy-scams-2026/"}] },
      items:[
        {id:"rom-fco",cat:"scam",top:1,icon:"taxi",name:"피우미치노 → 시내",sub:"성벽 안 정액",cmp:"transfer",fair:[55,55],caution:65,rip:80,ripNote:"€80+ 요구",tag:"정액 €55",tip:"모든 할증 포함·영수증",
          src:[{t:"로마시 공식",d:"2026.07.14",u:"https://romamobilita.it/muoversi-a-roma/taxi/"}],seed:[{d:"2026.07",p:55,v:"fair"}]},
        {id:"rom-colosseum",cat:"scam",top:3,icon:"ticket",name:"콜로세움 입장권",sub:"포로 로마노 포함",fair:[18,18],caution:24,rip:50,ripNote:"리셀 €90·스킵라인 없음",tag:"공식 €18",tip:"ticketing.colosseo.it만",
          src:[{t:"콜로세움 공식",d:"2026.10",u:"https://colosseo.it/en/tickets/colosseum-roman-forum-palatine/"}],seed:[{d:"2026.10",p:18,v:"fair"}]},
        {id:"rom-espresso",cat:"local",top:2,icon:"coffee",name:"에스프레소",sub:"바 vs 테이블",cmp:"coffee",fair:[1.2,1.5],caution:2.5,rip:4,ripNote:"테라스 €5–8",tag:"서서 마셔라",tip:"banco €1.19 평균",
          src:[{t:"가격 관측",d:"2026.06",u:"https://maxinrome.com/coffee-culture/"},{t:"Corriere",d:"2026.10.01",u:"https://roma.corriere.it/notizie/cronaca/26_ottobre_01/caffe-e-caro-prezzi-fipe-confcommercio-roma-dopo-milano-con-il-costo-medio-di-un-espresso-a-1-35-euro-0d91bad7-fb15-45a7-9af0-ea9d25d54xlk.shtml"}],seed:[{d:"2026.09",p:1.5,v:"fair"}]},
        {id:"rom-gelato",cat:"local",icon:"ice",name:"젤라토 스몰컵",sub:"2가지 맛",fair:[2.5,4],caution:5,rip:6.5,ripNote:"광장 앞 €5–7",tag:"광장서 두 블록",tip:"뚜껑 덮인 강철 통이 진짜",
          src:[{t:"2026 조사",d:"2026.08.24",u:"https://getromantours.com/blog/best-gelato-in-rome-12-spots-worth-walking-for-in-2026"}],seed:[{d:"2026.08",p:3.5,v:"fair"}]},
        {id:"rom-coffee2",cat:"basic",icon:"coffee",name:"카푸치노",sub:"바",cmp:"coffee",fair:[1.4,1.8],caution:2.6,rip:3.5,ripNote:"테라스 4",tag:"€1.5",tip:"바에서 마시면 €1.5",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Rome"}],seed:[{d:"2026.11",p:1.6,v:"fair"}]},
        {id:"rom-meal",cat:"basic",icon:"food",name:"로컬 한 끼",sub:"트라토리아",cmp:"meal",fair:[12,20],caution:25,rip:35,ripNote:"관광지 35",tag:"€15",tip:"점심 메뉴가 답",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Rome"}],seed:[{d:"2026.11",p:18,v:"fair"}]}
      ]},

    { id:"paris", region:"europe", name:"파리", en:"Paris", flag:"FR", cur:"EUR", sym:"€", accent:"#6ea8ff",
      warn:"공항 택시는 무조건 정액 €56/€65",
      safety:{ level:"높음", note:"메트로 문 닫힐 때 폰·지갑이 가장 많이 사라진다.",
        methods:[
          {t:"문 닫힐 때 낚아채기", how:"1·4·9호선 폰 들고 서 있으면", fix:"문에서 떨어져"},
          {t:"청원서 클립보드", how:"루브르·에펠 서명 유도", fix:"멈추지 말고 지나가기"},
          {t:"RER B 짐 랙", how:"공항선 문 닫히며 캐리어", fix:"캐리어 무릎 사이"}],
        products:["wrist","belt"],
        src:[{t:"파리 관광청",d:"2026.09",u:"https://www.paristourism.org/paris-pickpockets/"}] },
      items:[
        {id:"par-cdg",cat:"scam",top:1,icon:"taxi",name:"CDG → 파리",sub:"우안 €56·좌안 €65",cmp:"transfer",fair:[56,65],caution:75,rip:90,ripNote:"€100+ 요구",tag:"정액 고정",tip:"짐·인원 할증 없음",
          src:[{t:"2026 관보",d:"2025.12.24",u:"https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000053228231"}],seed:[{d:"2026.01",p:56,v:"fair"}]},
        {id:"par-louvre",cat:"scam",top:3,icon:"museum",name:"루브르",sub:"비EU 성인",fair:[22,32],caution:40,rip:55,ripNote:"리셀 수수료",tag:"비EU €32",tip:"공식 ticket.louvre.fr",
          src:[{t:"루브르 공식",d:"2026.09.14",u:"https://www.louvre.fr/en/visit/tickets-and-prices"}],seed:[{d:"2026.09",p:32,v:"fair"}]},
        {id:"par-seine",cat:"local",top:2,icon:"boat",name:"세느강 유람선",sub:"1시간",fair:[15,20],caution:25,rip:35,ripNote:"현장 재판매",tag:"온라인 €18",tip:"바토 파리지앵 €18",
          src:[{t:"2026 비교",d:"2026.10.17",u:"https://seine.boats/en/tickets-prices/"}],seed:[{d:"2026.10",p:18,v:"fair"}]},
        {id:"par-baguette",cat:"local",icon:"food",name:"바게트 트라디숑",sub:"1개",fair:[1.1,1.5],caution:2,rip:3,ripNote:"관광지 3",tag:"€1.25",tip:"빵집 정가 1.2~1.4",
          src:[{t:"바게트 지수",d:"2026.10",u:"https://parisauthority.com/en/articles/prix-a-paris"}],seed:[{d:"2026.10",p:1.25,v:"fair"}]},
        {id:"par-cafe",cat:"basic",icon:"coffee",name:"카페 커피",sub:"바 vs 테라스",cmp:"coffee",fair:[1.5,2.5],caution:5,rip:6.5,ripNote:"테라스 €4.5–6",tag:"바에 서서",tip:"물은 카라프 무료",
          src:[{t:"2026 물가",d:"2026.11.13",u:"https://parisauthority.com/en/articles/prix-a-paris"}],seed:[{d:"2026.11",p:2,v:"fair"}]},
        {id:"par-meal",cat:"basic",icon:"food",name:"로컬 한 끼",sub:"비스트로 점심",cmp:"meal",fair:[13,20],caution:25,rip:35,ripNote:"관광지 35",tag:"€17",tip:"메뉴 뒤 주르 15~20",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Paris"}],seed:[{d:"2026.11",p:17,v:"fair"}]}
      ]},

    { id:"barcelona", region:"europe", name:"바르셀로나", en:"Barcelona", flag:"ES", cur:"EUR", sym:"€", accent:"#ff6b6b",
      warn:"람블라스 사진 메뉴 = 냉동 파에야",
      safety:{ level:"높음", note:"유럽 최고 수준 소매치기. 수법마다 경찰 애칭이 있다.",
        methods:[
          {t:"la mancha", how:"케첩·새똥 묻히고 닦아주는 척", fix:"가방 먼저 잡고 보기"},
          {t:"el tapón", how:"에스컬레이터 앞 갑자기 멈춤", fix:"간격 두기"},
          {t:"el tirón", how:"메트로 문 닫힐 때 가방", fix:"가방 앞으로"}],
        products:["sling","wrist"],
        src:[{t:"경찰 수법 명칭",d:"2026.10.06",u:"https://barcelonapickpocket.com/stories/barcelona-pickpocket-tricks/"}] },
      items:[
        {id:"bcn-taxi",cat:"scam",top:1,icon:"taxi",name:"엘 프랫 → 시내",sub:"미터·최소 €21",cmp:"transfer",fair:[27,40],caution:50,rip:70,ripNote:"정액 €70 요구",tag:"미터만",tip:"공항 할증 €4.60",
          src:[{t:"IMET 2026",d:"2026",u:"https://taxi.amb.cat/usuaris/tarifes-del-taxi"}],seed:[{d:"2026.11",p:27.65,v:"fair"}]},
        {id:"bcn-sagrada",cat:"scam",top:3,icon:"ticket",name:"사그라다 파밀리아",sub:"성인 기본",fair:[26,26],caution:36,rip:60,ripNote:"리셀 €70–100",tag:"공식 €26",tip:"이름 기재·리셀 취소",
          src:[{t:"성당 공식",d:"2026.11.10",u:"https://sagradafamilia.org/en/sagrada-familia-ticket"}],seed:[{d:"2026.11",p:26,v:"fair"}]},
        {id:"bcn-paella",cat:"local",top:2,icon:"food",name:"파에야 1인",sub:"람블라스 vs 골목",cmp:"meal",fair:[18,25],caution:30,rip:35,ripNote:"빵·커버 €3–5",tag:"사진 메뉴 피해",tip:"30분 걸려야 진짜",
          src:[{t:"2026 트랩",d:"2026.10.27",u:"https://www.barcelona-trip.com/guides/paella-sangria-traps/"}],seed:[{d:"2026.10",p:25,v:"over"}]},
        {id:"bcn-beer",cat:"basic",icon:"beer",name:"카냐 맥주",sub:"200ml 생맥",fair:[2.5,3.5],caution:5,rip:6,ripNote:"람블라스 €6–8",tag:"카냐 주문",tip:"두 블록 들어가면 €2.5",
          src:[{t:"2026 맥주",d:"2026.10.19",u:"https://barcelonapubcrawl.es/beer-price-barcelona/"}],seed:[{d:"2026.10",p:3,v:"fair"}]},
        {id:"bcn-metro",cat:"basic",icon:"train",name:"지하철 1회",sub:"T-casual 10회",fair:[1.3,2.9],caution:5.9,rip:10,ripNote:"택시 흥정 €12",tag:"T-casual €13",tip:"10회권 개당 €1.30",
          src:[{t:"TMB 2026",d:"2026.10.25",u:"https://www.traveldojo.com/barcelona/costs/"}],seed:[{d:"2026.10",p:1.3,v:"fair"}]},
        {id:"bcn-meal",cat:"basic",icon:"food",name:"메뉴 델 디아",sub:"점심 3코스",cmp:"meal",fair:[12,18],caution:22,rip:30,ripNote:"관광지 30",tag:"€15",tip:"평일 점심만",
          src:[{t:"2026 물가",d:"2026.10.25",u:"https://www.traveldojo.com/barcelona/costs/"}],seed:[{d:"2026.10",p:15,v:"fair"}]}
      ]},

    { id:"london", region:"europe", name:"런던", en:"London", flag:"GB", cur:"GBP", sym:"£", accent:"#8b93ff",
      warn:"택시는 블랙캡 미터만. “정액 £80”은 바가지",
      safety:{ level:"보통", note:"소매치기 다발. 폰은 손에 들지 말고 가방은 앞으로.",
        methods:[
          {t:"폰 낚아채기", how:"오토바이·러시아워 문 앞", fix:"폰 주머니, 가방 앞"},
          {t:"가짜 경찰", how:"지갑 검사 요구", fix:"신분증 보여달라"}],
        products:["wrist","sling"],
        src:[{t:"Met Police",d:"2026",u:"https://www.met.police.uk/advice/advice-and-information/robbery-theft/pickpocketing/"}] },
      items:[
        {id:"lon-taxi",cat:"scam",top:1,icon:"taxi",name:"히드로 → 시내",sub:"블랙캡 미터",cmp:"transfer",fair:[60,90],caution:110,rip:140,ripNote:"정액 £150",tag:"미터만",tip:"히드로 익스프레스 £27",
          src:[{t:"TfL",d:"2026",u:"https://tfl.gov.uk/modes/taxis-and-minicabs/"}],seed:[{d:"2026.11",p:75,v:"fair"}]},
        {id:"lon-beer",cat:"basic",top:2,icon:"beer",name:"맥주 1파인트",sub:"펍",fair:[5,8],caution:9,rip:12,ripNote:"관광지 12",tag:"£7",tip:"펍 £5~7",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/London"}],seed:[{d:"2026.11",p:7,v:"fair"}]},
        {id:"lon-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"카푸치노",cmp:"coffee",fair:[3,4.5],caution:5,rip:6.5,ripNote:"관광지 6",tag:"£4.22",tip:"체인 £3.5",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/London"}],seed:[{d:"2026.11",p:4.22,v:"fair"}]},
        {id:"lon-meal",cat:"basic",icon:"food",name:"로컬 한 끼",sub:"펍·캐주얼",cmp:"meal",fair:[12,22],caution:28,rip:40,ripNote:"관광지 40",tag:"£20",tip:"펍 점심 12~15",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/London"}],seed:[{d:"2026.11",p:20,v:"fair"}]},
        {id:"lon-tube",cat:"basic",icon:"train",name:"지하철 1회",sub:"존1",fair:[2.8,3.8],caution:5,rip:7,ripNote:"관광지 셔틀",tag:"£3",tip:"컨택트리스 £2.8~3.4",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/London"}],seed:[{d:"2026.11",p:3,v:"fair"}]}
      ]},

    { id:"amsterdam", region:"europe", name:"암스테르담", en:"Amsterdam", flag:"NL", cur:"EUR", sym:"€", accent:"#ff9f68",
      warn:"Damrak 기념품점 = 스트룹와플 €12",
      safety:{ level:"보통", note:"도시는 안전. 지갑이 문제 — 센트럴~Damrak, 레이드세플레인.",
        methods:[
          {t:"관광 스트리트 가격", how:"노점·기념품점 3~6배", fix:"시장·마트로"},
          {t:"공항 택시 정액", how:"“정액 €60”", fix:"미터 또는 기차"}],
        products:["sling"],
        src:[{t:"현지 가이드",d:"2026.11.19",u:"https://www.hiddenholland.com/amsterdam-tourist-traps/"}] },
      items:[
        {id:"ams-stroop",cat:"local",top:1,icon:"food",name:"스트룹와플 1개",sub:"시장 vs Damrak",fair:[1.5,3],caution:5,rip:7,ripNote:"Damrak €10–13",tag:"시장 2~3",tip:"알버트 카윕 시장",
          src:[{t:"2026 가격 조사",d:"2026.06.09",u:"https://stroopwafelworkshop.com/stroopwafel-prices-amsterdam/"}],seed:[{d:"2026.06",p:2.5,v:"fair"}]},
        {id:"ams-cheese",cat:"local",icon:"food",name:"기념품 치즈 1kg",sub:"관광점 vs 치즈상",fair:[18,30],caution:35,rip:45,ripNote:"관광점 45",tag:"치즈 상점",tip:"De Kaaskamer 등 전문점",
          src:[{t:"현지 가이드",d:"2026.07.29",u:"https://www.hiddenholland.com/amsterdam-tourist-traps/"}],seed:[{d:"2026.07",p:25,v:"fair"}]},
        {id:"ams-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"카푸치노",cmp:"coffee",fair:[3,4.5],caution:5.5,rip:7,ripNote:"관광지 7",tag:"€3.5",tip:"동네 카페 3~4",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Amsterdam"}],seed:[{d:"2026.11",p:3.9,v:"fair"}]},
        {id:"ams-beer",cat:"basic",icon:"beer",name:"맥주 1잔",sub:"250ml",fair:[2.5,4.5],caution:6,rip:8,ripNote:"관광지 8",tag:"€4",tip:"브라운 카페 3",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Amsterdam"}],seed:[{d:"2026.11",p:4,v:"fair"}]},
        {id:"ams-taxi",cat:"scam",icon:"taxi",name:"스키폴 → 시내",sub:"약 17km",cmp:"transfer",fair:[45,60],caution:75,rip:95,ripNote:"정액 €100",tag:"미터 확인",tip:"기차 €6이면 15분",
          src:[{t:"Numbeo·현지",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Amsterdam"}],seed:[{d:"2026.11",p:52,v:"fair"}]}
      ]},

    { id:"prague", region:"europe", name:"프라하", en:"Prague", flag:"CZ", cur:"CZK", sym:"Kč", accent:"#c084fc",
      warn:"광장 테라스 맥주 3배 — 한 블록만 벗어나라",
      safety:{ level:"보통", note:"소매치기 다발 지역은 구시가지 광장·카를교·트램 22번.",
        methods:[
          {t:"환전 사기", how:"0% 수수료라더니 수수료 폭탄", fix:"카드 결제·공식 환전소"},
          {t:"택시·광장 값", how:"“유로만” 요구·3배 요금", fix:"Bolt·앱"}],
        products:["sling"],
        src:[{t:"프라하 맥주 가이드",d:"2026.07.12",u:"https://pragueguide.beer/blog/how-much-does-beer-cost-in-prague-2026/"}] },
      items:[
        {id:"prg-beer",cat:"local",top:1,icon:"beer",name:"맥주 0.5L",sub:"광장 vs 동네",fair:[39,80],caution:110,rip:140,ripNote:"광장 120–189",tag:"60~80",tip:"한 블록 뒤 60~80",
          src:[{t:"2026 가격",d:"2026.07.12",u:"https://pragueguide.beer/blog/how-much-does-beer-cost-in-prague-2026/"}],seed:[{d:"2026.11",p:65,v:"fair"}]},
        {id:"prg-tram",cat:"basic",icon:"train",name:"트램 1회",sub:"30분",fair:[30,40],caution:50,rip:80,ripNote:"차내 80",tag:"30분권",tip:"앱·기계 30~40",
          src:[{t:"DPP 2026",d:"2026",u:"https://www.dpp.cz/en/fares"}],seed:[{d:"2026.11",p:35,v:"fair"}]},
        {id:"prg-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"카푸치노",cmp:"coffee",fair:[55,85],caution:100,rip:130,ripNote:"관광지 130",tag:"70 Kč",tip:"동네 60~70",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Prague"}],seed:[{d:"2026.11",p:70,v:"fair"}]},
        {id:"prg-meal",cat:"basic",icon:"food",name:"로컬 한 끼",sub:"체스카 호스포다",cmp:"meal",fair:[150,250],caution:320,rip:450,ripNote:"광장 450",tag:"200 Kč",tip:"점심 정식 150~200",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Prague"}],seed:[{d:"2026.11",p:200,v:"fair"}]},
        {id:"prg-taxi",cat:"scam",icon:"taxi",name:"공항 → 구시가지",sub:"약 17km",cmp:"transfer",fair:[400,650],caution:800,rip:1100,ripNote:"호객 1,200",tag:"Bolt 400",tip:"공식 택시·Bolt",
          src:[{t:"현지",d:"2026",u:"https://visit-czechia.com/travel-guides/food-drinks/best-beer-bars-in-prague"}],seed:[{d:"2026.11",p:500,v:"fair"}]}
      ]},

    { id:"lisbon", region:"europe", name:"리스본", en:"Lisbon", flag:"PT", cur:"EUR", sym:"€", accent:"#ffb703",
      warn:"트램 28번은 소매치기 성지 — 앞으로 메라",
      safety:{ level:"보통", note:"가격 사기는 적고 소매치기가 문제. 트램 28·산타주스타 엘리베이터.",
        methods:[
          {t:"트램 28 팀 소매치기", how:"문 앞 압박·가방 지퍼", fix:"가방 앞, 앞좌석"},
          {t:"couvert 청구", how:"주문 안 한 빵·올리브 값", fix:"안 먹으면 돌려보내기"}],
        products:["sling","wrist"],
        src:[{t:"GOV.UK·현지",d:"2026.10",u:"https://bonaventura.app/en/lisbon/tips/"}] },
      items:[
        {id:"lis-nata",cat:"local",top:1,icon:"food",name:"파스텔 드 나타",sub:"1개",fair:[1.3,1.6],caution:2.2,rip:3.5,ripNote:"관광지 3.5",tag:"€1.30~1.60",tip:"알로마·Manteigaria",
          src:[{t:"2026 가격",d:"2026.10",u:"https://www.traveldojo.com/lisbon/costs/"}],seed:[{d:"2026.10",p:1.4,v:"fair"}]},
        {id:"lis-bifana",cat:"local",icon:"food",name:"비파나",sub:"돼지고기 샌드위치",cmp:"meal",fair:[3,5],caution:7,rip:10,ripNote:"관광지 10",tag:"€3~5",tip:"타스카 3~4",
          src:[{t:"2026 물가",d:"2026.10",u:"https://www.traveldojo.com/lisbon/costs/"}],seed:[{d:"2026.10",p:4,v:"fair"}]},
        {id:"lis-tram",cat:"basic",top:2,icon:"train",name:"트램 28",sub:"1회",fair:[1.9,3.3],caution:5,rip:8,ripNote:"차내 3.3",tag:"차내 €3.30",tip:"24시간권 €7.25",
          src:[{t:"2026 요금",d:"2026.10",u:"https://www.traveldojo.com/lisbon/costs/"}],seed:[{d:"2026.10",p:1.9,v:"fair"}]},
        {id:"lis-coffee",cat:"basic",icon:"coffee",name:"비스파초",sub:"에스프레소",cmp:"coffee",fair:[0.8,1.3],caution:2,rip:3,ripNote:"관광지 3",tag:"€1",tip:"바에서 1유로",
          src:[{t:"2026 물가",d:"2026.10",u:"https://www.traveldojo.com/lisbon/costs/"}],seed:[{d:"2026.10",p:1,v:"fair"}]},
        {id:"lis-taxi",cat:"scam",icon:"taxi",name:"공항 → 시내",sub:"약 7km",cmp:"transfer",fair:[12,20],caution:25,rip:35,ripNote:"정액 40",tag:"미터 12~20",tip:"메트로 €1.9",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Lisbon"}],seed:[{d:"2026.11",p:15,v:"fair"}]}
      ]},

    { id:"istanbul", region:"europe", name:"이스탄불", en:"Istanbul", flag:"TR", cur:"TRY", sym:"₺", accent:"#4dd6c1",
      warn:"로쿰은 ‘100g 가격’으로 부른다 — kg로 물어라",
      safety:{ level:"보통", note:"T1 트램과 바자르 좁은 골목이 주 무대. 폭력은 드물다.",
        methods:[
          {t:"T1 트램 밀치기", how:"문 열 때 밀고 지갑", fix:"문에서 떨어져"},
          {t:"구두닦이 브러시", how:"떨어뜨린 붓 주우면 유료", fix:"줍지 말고 지나가기"},
          {t:"바자르 압박", how:"좁은 골목 인파 압박", fix:"지퍼 앞으로"}],
        products:["sling","beltpro"],
        src:[{t:"FCDO·현지",d:"2026.11.14",u:"https://istanbulauthority.com/en/articles/arnaques-securite-istanbul"}] },
      items:[
        {id:"ist-taxi",cat:"scam",top:1,icon:"taxi",name:"IST → 술탄아흐메트",sub:"약 50km",cmp:"transfer",fair:[2000,2800],caution:3300,rip:4500,ripNote:"정액 4,000+",tag:"71.94 시작",tip:"심야 할증 없음",
          src:[{t:"이스탄불시",d:"2026.07.20",u:"https://calculatetaxifare.com/taxi/istanbul/"}],seed:[{d:"2026.09",p:2600,v:"fair"}]},
        {id:"ist-lokum",cat:"local",top:2,icon:"market",name:"터키쉬 딜라이트 1kg",sub:"그랜드바자르",fair:[400,700],caution:900,rip:1500,ripNote:"100g 단위 트릭",tag:"kg로 물어라",tip:"시식 후 100g 계산서",
          src:[{t:"2026 구매",d:"2026.11.18",u:"https://getistanbultours.com/blog/best-turkish-delight-in-istanbul-2027"}],seed:[{d:"2026.11",p:600,v:"fair"}]},
        {id:"ist-pistachio",cat:"local",icon:"food",name:"안테프 피스타치오 1kg",sub:"스파이스 바자르",fair:[900,1200],caution:1500,rip:1800,ripNote:"박스 2~3배",tag:"벌크로 사라",tip:"250g 단위 OK",
          src:[{t:"2026 바자르",d:"2026.07.05",u:"https://uniqueistanbulexperiences.com/blog/top-attractions/spice-bazaar-istanbul-what-to-buy"}],seed:[{d:"2026.07",p:1050,v:"fair"}]},
        {id:"ist-bosphorus",cat:"basic",icon:"boat",name:"보스포루스 크루즈",sub:"2시간",fair:[340,640],caution:900,rip:1500,ripNote:"디너 €55+",tag:"시립 페리",tip:"Şehir Hatları 14:40",
          src:[{t:"시립 요율",d:"2026.10.28",u:"https://nomadistanbul.com/kb/bosphorus-cruise/"}],seed:[{d:"2026.10",p:340,v:"fair"}]},
        {id:"ist-tea",cat:"basic",icon:"coffee",name:"심it + 차",sub:"거리 아침",cmp:"coffee",fair:[55,95],caution:150,rip:250,ripNote:"해안 90–115",tag:"심it 30TL",tip:"동네 차 25~35",
          src:[{t:"2026 물가",d:"2026.11.24",u:"https://sini.istanbul/guides/istanbul-food-prices-guide"}],seed:[{d:"2026.11",p:60,v:"fair"}]},
        {id:"ist-esnaf",cat:"basic",icon:"food",name:"에스나프 점심",sub:"수프+메인+밥",cmp:"meal",fair:[300,650],caution:900,rip:1500,ripNote:"광장 뷰 2배",tag:"골목 식당",tip:"블루모스크 뷰=2배",
          src:[{t:"2026 식당",d:"2026.11.24",u:"https://sini.istanbul/guides/istanbul-food-prices-guide"}],seed:[{d:"2026.11",p:450,v:"fair"}]}
      ]},

    { id:"newyork", region:"americas", name:"뉴욕", en:"New York", flag:"US", cur:"USD", sym:"$", accent:"#4dabf7",
      warn:"JFK 택시는 정액 $70 + 톨 — “$150”은 사기",
      safety:{ level:"보통", note:"지하철 소매치기·폰 낚아채기. 밤엔 사람 많은 역 이용.",
        methods:[
          {t:"지하철 문 앞 폰", how:"문 닫힐 때 낚아채기", fix:"폰 주머니에"},
          {t:"가짜 티켓 판매", how:"공연·관광 티켓 리셀", fix:"공식 사이트"}],
        products:["wrist","sling"],
        src:[{t:"NYPD·MTA",d:"2026",u:"https://www.nyc.gov/site/tlc/passengers/taxi-fare.page"}] },
      items:[
        {id:"nyc-jfk",cat:"scam",top:1,icon:"taxi",name:"JFK → 맨해튼",sub:"정액+톨",cmp:"transfer",fair:[70,90],caution:110,rip:140,ripNote:"호객 $150+",tag:"정액 $70",tip:"공식 택시 승강장만",
          src:[{t:"NYC TLC",d:"2026",u:"https://www.nyc.gov/site/tlc/passengers/taxi-fare.page"}],seed:[{d:"2026.11",p:70,v:"fair"}]},
        {id:"nyc-meal",cat:"basic",top:2,icon:"food",name:"로컬 한 끼",sub:"델리·캐주얼",cmp:"meal",fair:[15,25],caution:32,rip:45,ripNote:"관광지 45",tag:"$20",tip:"델리 $12~18",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/New-York"}],seed:[{d:"2026.11",p:30,v:"fair"}]},
        {id:"nyc-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"카푸치노",cmp:"coffee",fair:[4,6],caution:8,rip:10,ripNote:"관광지 10",tag:"$6.74",tip:"보데가 $3",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/New-York"}],seed:[{d:"2026.11",p:6.74,v:"fair"}]},
        {id:"nyc-water",cat:"basic",icon:"coin",name:"생수 500ml",sub:"편의점",fair:[2,3],caution:4,rip:6,ripNote:"관광지 6",tag:"$2.97",tip:"보데가 $2",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/New-York"}],seed:[{d:"2026.11",p:2.97,v:"fair"}]},
        {id:"nyc-subway",cat:"basic",icon:"train",name:"지하철 1회",sub:"OMNY",fair:[2.9,3.5],caution:5,rip:8,ripNote:"관광 셔틀",tag:"$3",tip:"OMNY $2.90",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/New-York"}],seed:[{d:"2026.11",p:3,v:"fair"}]}
      ]},

    { id:"dubai", region:"mena", name:"두바이", en:"Dubai", flag:"AE", cur:"AED", sym:"Dh", accent:"#e9c46a",
      warn:"공항 택시는 시작요금 Dh20 — “정액 Dh150”은 바가지",
      safety:{ level:"높음", note:"치안은 최상이지만 사기·과청구는 있다. 사막투어·금 거래 주의.",
        methods:[
          {t:"사막투어 저가 미끼", how:"투어비는 싸고 추가금 폭탄", fix:"포함 항목 서면 확인"},
          {t:"택시 정액 요구", how:"미터 대신 “정액”", fix:"미터·앱"}],
        products:["beltpro"],
        src:[{t:"RTA",d:"2026",u:"https://www.rta.ae/wps/portal/rta/ae/home/promotion/taxi-fare"}] },
      items:[
        {id:"dxb-taxi",cat:"scam",top:1,icon:"taxi",name:"DXB → 마리나",sub:"약 35km",cmp:"transfer",fair:[90,130],caution:160,rip:200,ripNote:"정액 Dh250",tag:"시작 Dh20",tip:"살릭·공항요금 별도",
          src:[{t:"RTA 공식",d:"2026",u:"https://www.rta.ae/wps/portal/rta/ae/home/promotion/taxi-fare"},{t:"공항",d:"2026",u:"https://dubaiairports.ae/transport/taxi"}],seed:[{d:"2026.11",p:110,v:"fair"}]},
        {id:"dxb-meal",cat:"basic",top:2,icon:"food",name:"로컬 한 끼",sub:"몰 푸드코트",cmp:"meal",fair:[25,60],caution:80,rip:120,ripNote:"호텔 120",tag:"Dh47",tip:"푸드코트 Dh30~",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Dubai"}],seed:[{d:"2026.11",p:47,v:"fair"}]},
        {id:"dxb-coffee",cat:"basic",icon:"coffee",name:"카페 커피",sub:"카푸치노",cmp:"coffee",fair:[14,25],caution:32,rip:45,ripNote:"호텔 45",tag:"Dh21.7",tip:"몰 카페 Dh18~",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Dubai"}],seed:[{d:"2026.11",p:21.72,v:"fair"}]},
        {id:"dxb-water",cat:"basic",icon:"coin",name:"생수 500ml",sub:"편의점",fair:[2,5],caution:8,rip:12,ripNote:"호텔 12",tag:"Dh3.21",tip:"마트 Dh1~2",
          src:[{t:"Numbeo 2026.11",d:"2026.11",u:"https://www.numbeo.com/cost-of-living/in/Dubai"}],seed:[{d:"2026.11",p:3.21,v:"fair"}]},
        {id:"dxb-metro",cat:"basic",icon:"train",name:"메트로 1회",sub:"1존",fair:[3,8],caution:10,rip:15,ripNote:"관광 패스",tag:"Dh3~",tip:"Nol 카드 Dh25(잔액 포함)",
          src:[{t:"RTA",d:"2026",u:"https://www.rta.ae/"}],seed:[{d:"2026.11",p:4,v:"fair"}]}
      ]}
  ]
};
