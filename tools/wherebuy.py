#!/usr/bin/env python3
"""v6.4 — "어디서 살까" (where to buy) tips per city.

The price range says what is fair; this says *where* to pay it. Rules are matched
against the Korean + English item name, first match wins, so the order inside a
city matters: put the specific goods before the broad categories.

Rules must name a real, checkable place (a chain, a market, a station) and the
price structure behind the advice. No "shop around" filler.
"""

import re

RULES = {}

# ---------------------------------------------------------------- Bangkok
RULES["bangkok"] = [
    (r"망고|mango ?sticky|망고밥|mango", "야시장·노점과 마트(Big C·Tops) 가격이 비슷합니다. 관광지 노점만 2배 — 숙소 근처 노점이나 Big C 라차담에서 사세요. 망고밥은 마트 60~90밧, 야시장 80~120밧.", "Night stalls and Big C/Tops charge about the same; only sightseeing stalls double it. Buy near your hotel or at Big C Ratchadamri — mango sticky rice is 60–90 baht at the mart, 80–120 at a night market."),
    (r"두리안|durian|람부탄|rambutan|망고스틴|mangosteen|리치|lychee|용과|dragon ?fruit", "짜뚜짝·오르또르꼬 시장이 야시장보다 20~30% 쌉니다. 호텔 조식용은 Big C·맥스밸류(MaxValu)에서 잘라 파는 팩이 편합니다.", "Chatuchak and Or Tor Kor run 20–30% cheaper than night markets; for hotel breakfast the cut packs at Big C or MaxValu are easiest."),
    (r"생수|water|콜라|soda|컵라면|ramen|과자|snack|요거트|yogurt|우유|milk", "7-Eleven이 전국 정찰가(생수 7~14밧). 호텔 미니바는 3~4배이니 첫날 편의점에서 한 번에 채우세요.", "7-Eleven is the same price nationwide (water 7–14 baht); hotel minibars are 3–4×, so stock up at a convenience store on day one."),
    (r"맥주|beer|창|singha|레오|leo", "7-Eleven 병맥주 60~75밧(17시 전 판매 제한 있음). 바·루프탑은 150~250밧 — 편의점에서 사서 숙소에서 마시는 게 가장 쌉니다.", "Bottled beer is 60–75 baht at 7-Eleven (afternoon sales are restricted). Bars and rooftops charge 150–250 — buy at the store and drink at your hotel."),
    (r"커피|coffee|아메리카노|americano|라떼|latte|아이스커피", "카페 아메리카노 60~90밧. 편의점 컵커피 25~35밧, 아마존·카페아마존이 체인 중 무난합니다. 호텔 조식 커피는 대개 인스턴트.", "Cafe americano 60–90 baht; convenience-store cup coffee 25–35 baht, with Amazon and Café Amazon the reliable chains. Hotel breakfast coffee is usually instant."),
    (r"팟타이|pad ?thai|쏨땀|som ?tam|카오만가이|chicken ?rice|푸팟퐁|boat ?noodle|국수|noodle", "터미널21 '피어21' 푸드코트가 40~70밧 쿠폰제·에어컨·정찰제라 초행자에게 가장 안전. 길거리 50~80밧, 관광지 식당 150밧+.", "The Pier 21 food court at Terminal 21 is coupon-based, air-conditioned and fixed-price at 40–70 baht — safest for a first trip. Street stalls 50–80, tourist restaurants 150+."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b|발마사지|foot", "관광지(카오산·수쿰빗 초입) 300~400밧, 동네 상점 200~250밧. 1시간 기준 가격표를 보고 들어가세요. 왓포 마사지스쿨이 기준점.", "Tourist strips (Khao San, lower Sukhumvit) charge 300–400 baht an hour; neighbourhood shops 200–250. Check the posted hourly price — Wat Pho school is the benchmark."),
    (r"택시|taxi|툭툭|tuk|그랩|grab|bolt|공항", "그랩·볼트가 호객가보다 30~50% 싸고 정찰. 미터 택시는 35밧 시작 + 톨 별도. 툭툭은 흥정이고 밤엔 3배.", "Grab and Bolt run 30–50% under tout quotes and are fixed. Meter taxis start at 35 baht plus tolls; tuk-tuks are negotiated and triple at night."),
    (r"기념품|souvenir|자석|magnet|향|incense|실크|silk|비누|soap", "짜뚜짝 주말시장(토·일)이 최저가, 공항 면세점은 2배. 아이콘시암 '솜분'은 고급 비누·향이 정찰제라 선물용으로 안전.", "Chatuchak weekend market is cheapest; airport duty-free is double. IconSiam's Somboon area is fixed-price for nicer soaps and incense — safer for gifts."),
    (r"유심|sim|이심|esim", "공항 유심 299~599밧. 시내 AIS·트루 매장은 199~399밧이고 여권만 있으면 즉시 개통. eSIM은 도착 전 설치가 가장 빠릅니다.", "Airport SIMs are 299–599 baht; AIS/True shops in town sell 199–399 with passport activation. A pre-installed eSIM is fastest."),
    (r"입장권|ticket|투어|tour|왕궁|palace|왓포|왓아룬|왓차이", "왕궁·왓포는 매표소 정가(500·200밧). 수상시장·아유타야 투어는 온라인 예약이 20~30% 싸고 픽업이 확실합니다.", "The Grand Palace and Wat Pho are fixed at the gate (500/200 baht). Floating-market and Ayutthaya tours are 20–30% cheaper online with confirmed pickup."),
]

# ---------------------------------------------------------------- Tokyo
RULES["tokyo"] = [
    (r"규동|gyudon|스키야(?!키)|sukiya(?!ki)|요시노야|yoshinoya|마쓰야|matsuya", "스키야·요시노야·마쓰야 규동 400~500엔, 24시간. 맛·위생 평타 이상이라 아침·야식은 체인이 합리적. 전문점은 900엔+.", "Sukiya, Yoshinoya and Matsuya serve gyudon for ¥400–500, 24 hours, with dependable quality — chains are the sensible breakfast or late-night choice; specialist shops start at ¥900."),
    (r"회전초밥|sushi|스시로|sushiro|쿠라|kura|하마즈시|hama", "스시로·쿠라초밥 1접시 120~180엔, 앱 예약하면 대기 없음. 관광지 노점 초밥은 2배. 백화점 지하 식당가는 1.5배.", "Sushiro and Kura-zushi run ¥120–180 a plate; book in-app to skip the queue. Sightseeing stalls are double, department-store restaurants 1.5×."),
    (r"편의점|convenience|도시락|bento|오니기리|onigiri|샌드위치|sandwich|우유|milk", "세븐일레븐·로손·패밀리마트 가격 동일. 오니기리 130~180엔, 도시락 500~700엔. 관광지보다 주택가 점포가 한산합니다.", "7-Eleven, Lawson and FamilyMart price the same everywhere: onigiri ¥130–180, bento ¥500–700. Residential branches are quieter than tourist ones."),
    (r"돈키호테|don ?quijote|donki|기념품|souvenir|과자|snack|말차|matcha|센베이|senbei", "돈키호테가 과자·기념품 최저가(면세 카운터). 공항 면세점은 1.2~1.5배. 슈퍼 '이토요카도'가 과자류는 더 쌉니다.", "Don Quijote is cheapest for snacks and souvenirs, with a tax-free counter; airport shops run 1.2–1.5×. Ito-Yokado supermarkets undercut it on snacks."),
    (r"라멘|ramen|우동|udon|소바|soba|텐동|tempura|돈카쓰|tonkatsu|카레|curry", "역 앞 체인(요시노야·후지소바·마루가메)은 400~700엔 정찰. 줄 서는 유명점은 1,200엔+지만 대기 40분 — 첫 끼는 체인으로.", "Station chains (Yoshinoya, Fuji Soba, Marugame) are fixed at ¥400–700. Famous queue spots charge ¥1,200+ for a 40-minute wait — use a chain for the first meal."),
    (r"커피|coffee|아메리카노|americano|라떼|latte|말차라떼", "도토루 250엔, 스타벅스 400엔. 편의점 컵커피 120~160엔이 가장 쌉니다. 카페 '베로체'는 아메리카노 200엔대.", "Doutor ¥250, Starbucks ¥400; convenience-store cup coffee is ¥120–160. Caffè Veloce keeps americanos in the low ¥200s."),
    (r"교통|train|지하철|subway|jr|패스|pass|스이카|suica|공항|airport", "스이카·파스모 IC카드 한 장이면 지하철·버스·편의점 결제까지 됩니다. 나리타→시내는 게이세이 스카이라이너 2,580엔, 리무진버스 1,300엔.", "One Suica or PASMO covers subways, buses and convenience stores. Narita to town: Keisei Skyliner ¥2,580, limousine bus ¥1,300."),
    (r"택시|taxi|타쿠시", "택시 기본요금 500엔, 심야 20% 할증. 3km 이내는 지하철이 3배 쌉니다. GO·S.RIDE 앱 호출이 길에서 잡는 것보다 정찰.", "Taxi flagfall ¥500 with a 20% late-night surcharge — the subway is a third of the price under 3 km. GO and S.RIDE app hails are fixed."),
    (r"사케|sake|맥주|beer|하이볼|highball|위스키|whisky", "편의점 사케 700~1,500엔, 이자카야 2~3배. 돈키호테·마트가 면세 대상이면 가장 쌉니다(면세는 5,000엔 이상).", "Convenience-store sake is ¥700–1,500; izakaya charge 2–3×. Don Quijote or a supermarket is cheapest, and tax-free applies over ¥5,000."),
    (r"입장권|ticket|투어|tour|전망대|observation|스카이|sky", "시청 전망대(도쿄도청)는 무료, 시부야스카이 2,500엔. 온라인 사전 예매가 현장보다 200~300엔 싸고 시간 지정으로 대기를 줄입니다.", "The Tokyo Metropolitan Government observatory is free; Shibuya Sky is ¥2,500. Booking online saves ¥200–300 and a timed slot cuts the wait."),
    (r"마사지|massage|온천|sauna|사우나", "온천·센토는 500~1,000엔, 관광지 스파는 3,000엔+. 수건 대여 200엔 별도인 곳이 많습니다.", "Public baths (sento) cost ¥500–1,000; tourist spas ¥3,000+. Many charge ¥200 extra for a towel."),
]

# ---------------------------------------------------------------- Osaka
RULES["osaka"] = [
    (r"타코야키|takoyaki|오코노미야키|okonomiyaki|쿠시카쓰|kushikatsu|우동|udon", "도톤보리 노점 타코야키 400~600엔은 관광 프리미엄. 신세카이 쿠시카쓰·우메다 지하 식당가가 30% 쌉니다. 점심 세트를 노리세요.", "Dotonbori takoyaki at ¥400–600 carries a tourist premium; Shinsekai kushikatsu and Umeda basement dining run 30% less. Go at lunch for sets."),
    (r"회전초밥|sushi|스시로|sushiro|쿠라", "스시로·쿠라 1접시 120~180엔. 구로몬시장 노점 초밥은 2배이니 시장에서는 시식만.", "Sushiro and Kura are ¥120–180 a plate; Kuromon market stalls charge double, so taste there rather than dine."),
    (r"편의점|convenience|도시락|bento|오니기리|onigiri", "로손·세븐일레븐 오니기리 130~180엔, 도시락 500엔. 난바·우메다 점포는 밤에 도시락 할인이 붙습니다.", "Lawson and 7-Eleven: onigiri ¥130–180, bento ¥500. Namba and Umeda branches discount bento late at night."),
    (r"기념품|souvenir|과자|snack|타코야키믹스|센베이", "신사이바시 스지 상점가가 도톤보리보다 20~30% 쌉니다. 공항 면세는 1.3배. 돈키호테 도톤보리점은 24시간.", "Shinsaibashi-suji shops are 20–30% under Dotonbori; the airport is 1.3×. The Dotonbori Don Quijote is open 24 hours."),
    (r"커피|coffee|아메리카노|라떼", "도토루·베로체 200~300엔. 우메다·난바 지하가 카페가 관광지보다 100엔 쌉니다.", "Doutor and Veloce are ¥200–300; cafes in the Umeda/Namba underground malls run ¥100 cheaper than tourist spots."),
    (r"교통|train|지하철|subway|패스|pass|공항|airport|난카이|nankai", "간사이공항→난바 난카이 라피트 1,490엔, 공항급행 970엔(45분). 오사카 주유패스 1일 3,500엔은 지하철 4회 이상이면 이득.", "Kansai Airport to Namba: Nankai Rapi:t ¥1,490, airport express ¥970 (45 min). The Osaka Amazing Pass at ¥3,500 pays off after four subway rides."),
    (r"택시|taxi", "기본 680엔, 1.8km부터 가산. 미나미(난바·신사이바시)는 도보권이라 택시는 심야에만.", "Flagfall ¥680 with distance increments; Minami (Namba/Shinsaibashi) is walkable, so taxis are for late night only."),
    (r"사케|맥주|beer|하이볼|highball", "편의점 맥주 250엔, 이자카야 500~600엔. 슈퍼 '타마데이'가 가장 쌉니다.", "Convenience-store beer ¥250, izakaya ¥500–600; supermarket Tamade is cheapest."),
    (r"입장권|ticket|투어|tour|유니버설|universal|usj", "USJ·가이유칸은 온라인 사전권이 현장보다 500~1,000엔 싸고 입장 줄이 짧습니다. 주유패스 가맹 시설은 패스로.", "USJ and Kaiyukan online tickets are ¥500–1,000 cheaper than the gate and skip a queue; Amazing Pass partners are covered by the pass."),
    (r"마사지|massage|온천|spa", "센토 500엔, 관광지 마사지 4,000엔+. 난바 주택가 센토가 가장 저렴합니다.", "Sento ¥500; tourist massage ¥4,000+. Residential sento in Namba are the cheapest."),
]

# ---------------------------------------------------------------- Fukuoka
RULES["fukuoka"] = [
    (r"라멘|ramen|돈코쓰|tonkotsu", "하카타역·텐진 라멘 800~1,000엔. 이치란은 관광객 가격(1,200엔+), 현지 체인 '신신' 700엔대가 가성비.", "Hakata Station and Tenjin ramen run ¥800–1,000; Ichiran is tourist-priced (¥1,200+), while local chain Shin-Shin is around ¥700."),
    (r"야타이|yatai|포장마차|屋台", "나카스 야타이는 1인 3,000~4,000엔(자릿세 포함). 하카타·텐진 야타이가 관광객 덜 붐빕니다.", "Nakasu yatai run ¥3,000–4,000 a head with seating charges; Hakata and Tenjin stalls are less crowded with tourists."),
    (r"명란|mentaiko|기념품|souvenir|과자|snack", "하카타역 데이토스·텐진 이와타야가 명란·과자 정찰. 공항 면세는 1.2배. 냉장 명란은 보냉팩 필수.", "Hakata Station's Deitos and Tenjin's Iwata-ya are fixed-price for mentaiko and snacks; the airport is 1.2×. Chilled mentaiko needs a cold pack."),
    (r"편의점|convenience|도시락|bento|오니기리|onigiri", "세븐일레븐·로손 가격 동일. 하카타·텐진 점포가 24시간이라 야식은 여기서.", "7-Eleven and Lawson price the same; the Hakata and Tenjin branches are 24 hours for late food."),
    (r"커피|coffee|라떼|아메리카노", "도토루 250엔. 텐진 카페는 400~500엔, 하카타역 지하가 300엔대.", "Doutor ¥250; Tenjin cafes ¥400–500, Hakata Station basement around ¥300."),
    (r"교통|지하철|subway|공항|airport|버스|bus", "후쿠오카공항→하카타역 지하철 2정거장 260엔(5분). 시내는 지하철 1일권 640엔이 3회부터 이득.", "Fukuoka Airport to Hakata Station is two subway stops, ¥260 (5 min). A ¥640 subway day pass pays off after three rides."),
    (r"택시|taxi", "기본 680엔. 공항→텐진 1,500~2,000엔이지만 지하철이 260엔.", "Flagfall ¥680; airport to Tenjin is ¥1,500–2,000 versus ¥260 by subway."),
    (r"이자카야|izakaya|사케|맥주|beer|술", "텐진·나카스 이자카야 1인 3,000엔. 편의점 맥주 250엔. '요빗코' 같은 현지 체인이 가성비.", "Tenjin and Nakasu izakaya average ¥3,000 a head; convenience beer ¥250. Local chains like Yobiko are good value."),
    (r"입장권|ticket|투어|tour|온천|spa", "온천(센토) 500엔, 관광지 스파 2,500엔+. 유후인·벳푸 당일 투어는 온라인 예약이 버스 직판보다 10~20% 쌉니다.", "Sento ¥500, tourist spas ¥2,500+. Yufuin/Beppu day tours booked online run 10–20% under counter bus tickets."),
    (r"마사지|massage", "텐진 마사지 60분 5,000엔, 나카스는 7,000엔+. 한국어 메뉴 있는 곳은 대개 비쌉니다.", "Tenjin massage is ¥5,000 an hour, Nakasu ¥7,000+; places with Korean menus usually charge more."),
]

# ---------------------------------------------------------------- Taipei
RULES["taipei"] = [
    (r"버블티|bubble ?tea|珍珠|밀크티|milk ?tea", "50嵐·코코·마차 55~75대만달러. 관광지(시먼딩) 90~120. 편의점 밀크티는 40대만달러지만 맛은 평범.", "50 Lan, CoCo and Macha charge NT$55–75; Ximending tourist shops NT$90–120. Convenience milk tea is NT$40 but plain."),
    (r"지파이|chicken ?cutlet|치킨|鸡排|훠궈|hot ?pot|딤섬|dim ?sum|샤오롱바오|xiaolongbao", "스린야시장 지파이 80~100대만달러, 딤섬 전문점(딘타이펑) 200~300. 야시장이 30% 쌉니다.", "Shilin night market chicken cutlet NT$80–100; Din Tai Fung dim sum NT$200–300. Night markets are 30% cheaper."),
    (r"망고|mango|과일|fruit|파인애플|pineapple|두리안", "과일은 전통시장(난먼·둥먼)이 야시장보다 20% 쌉니다. 컵에 잘라 파는 야시장 과일은 100대만달러 선.", "Traditional markets (Nanmen, Dongmen) run 20% under night markets; cut-fruit cups at night markets are around NT$100."),
    (r"편의점|convenience|도시락|bento|우유|milk", "7-Eleven·패밀리마트 도시락 65~95대만달러. '푸런' 슈퍼가 과자·음료 최저가.", "7-Eleven and FamilyMart bento NT$65–95; PX Mart supermarkets are cheapest for snacks and drinks."),
    (r"커피|coffee|라떼|아메리카노", "카페 아메리카노 60~90대만달러, 편의점 45. 루이사·카마 커피가 체인 중 무난.", "Cafe americano NT$60–90, convenience NT$45; Louisa and Cama are the reliable chains."),
    (r"교통|mrt|지하철|공항|airport|버스|bus", "타오위안공항→타이베이역 MRT 150대만달러(35분). 이지카드 100대만달러 보증금, 편의점 충전.", "Taoyuan Airport to Taipei Main by MRT is NT$150 (35 min); EasyCard needs a NT$100 deposit, top up at any convenience store."),
    (r"택시|taxi|우버|uber", "기본 85대만달러, 공항→시내 1,000~1,300. 우버가 미터와 비슷하고 호객이 없습니다.", "Flagfall NT$85; airport to town NT$1,000–1,300. Uber matches the meter and avoids touts."),
    (r"기념품|souvenir|파인애플케이크|pineapple ?cake|차|tea|우롱|oolong", "치아더·이지팡이 파인애플케이크 정찰(300~400대만달러). 관광지 노점은 2배. 우롱차는 마오콩 찻집이 샘플 제공.", "Chia Te and EasyPang sell fixed-price pineapple cakes (NT$300–400); tourist stalls double it. Maokong tea houses offer samples."),
    (r"입장권|ticket|투어|tour|101|전망대", "타이베이101 전망대 600대만달러, 온라인 550. 국립고궁박물원 350. 야시장 투어는 불필요 — 스스로 도보.", "Taipei 101 observatory NT$600 (NT$550 online); National Palace Museum NT$350. Skip paid night-market tours — they are walkable."),
    (r"마사지|massage|발마사지|foot", "발마사지 60분 600~900대만달러, 시먼딩은 1,200+. 주택가 상점이 30% 쌉니다.", "Foot massage is NT$600–900 an hour, NT$1,200+ in Ximending; residential shops are 30% cheaper."),
]

# ---------------------------------------------------------------- Seoul
RULES["seoul"] = [
    (r"김치|kimchi|기념품|souvenir|과자|snack|라면|ramen", "대형마트(이마트·롯데마트)가 편의점보다 30~40% 쌉니다. 공항 면세점은 1.5배. 김치는 마트 김치 코너가 가성비.", "Hypermarkets (E-Mart, Lotte Mart) are 30–40% under convenience stores; the airport is 1.5×. Supermarket kimchi is the value pick."),
    (r"삼겹살|pork|고기|bbq|한우|galbi|갈비", "고기는 마장동·경동시장 정육식당이 관광지보다 30~40% 쌉니다. 1인 150g 기준으로 주문하세요.", "For beef and pork, the butcher-restaurants at Majang and Gyeongdong markets run 30–40% under tourist areas; order by 150 g a person."),
    (r"치킨|chicken|떡볶이|tteokbokki|분식", "치킨은 체인(BBQ·교촌) 18,000~23,000원, 배달앱 할인을 확인하세요. 분식은 시장 노점이 30% 쌉니다.", "Chicken chains (BBQ, Kyochon) run ₩18,000–23,000 — check delivery-app coupons; market snack stalls are 30% cheaper for tteokbokki and the like."),
    (r"커피|coffee|라떼|아메리카노", "메가커피·컴포즈 1,500~2,500원, 스타벅스 4,500원. 편의점 캔커피 1,500원.", "Mega Coffee and Compose run ₩1,500–2,500; Starbucks ₩4,500; canned convenience coffee ₩1,500."),
    (r"교통|지하철|subway|버스|bus|공항|airport|택시|taxi", "인천공항→서울역 공항철도 직통 11,000원(43분), 일반 4,150원(66분). 택시 65,000~80,000원. 티머니 카드 편의점 구매.", "Incheon to Seoul Station: AREX express ₩11,000 (43 min), all-stop ₩4,150 (66 min); taxi ₩65,000–80,000. Buy a T-money card at any convenience store."),
    (r"편의점|convenience|도시락|bento|우유|milk", "CU·GS25 도시락 4,500~6,500원, 1+1 행사가 잦습니다. 관광지 점포가 10~20% 비쌉니다.", "CU and GS25 bento are ₩4,500–6,500 with frequent 1+1 deals; tourist-area branches charge 10–20% more."),
    (r"화장품|cosmetic|스킨|로션|마스크팩", "올리브영이 정찰·세일 모두 유리, 명동은 관광객 가격. 면세점은 30% 저렴하지만 인도장 대기.", "Olive Young is best for both fixed prices and sales; Myeongdong is tourist-priced. Duty-free is 30% cheaper but has pickup queues."),
    (r"입장권|ticket|투어|tour|궁|palace|전망대", "경복궁 3,000원, 창덕궁 후원 별도 5,000원. 서울패스·디스커버서울패스는 3곳 이상이면 이득.", "Gyeongbokgung ₩3,000; Changdeokgung secret garden ₩5,000 extra. Seoul/Discover Seoul passes pay off from three attractions."),
    (r"마사지|massage|찜질방|sauna", "찜질방 12,000~15,000원, 스파랜드가 기준. 관광지 마사지는 60분 60,000원+.", "Jjimjilbang ₩12,000–15,000 (Spa Land is the benchmark); tourist massage is ₩60,000+ an hour."),
]

# ---------------------------------------------------------------- Singapore
RULES["singapore"] = [
    (r"호커|hawker|칙센|chicken ?rice|락사|laksa|칠리크랩|chili ?crab|사테|satay", "호커센터가 식당보다 40~60% 쌉니다. 맥스웰·라우파삿이 관광지 호커보다 20% 저렴. 칠리크랩만 식당 가격(60~90S$).", "Hawker centres are 40–60% under restaurants; Maxwell and Lau Pa Sat run 20% below tourist hawkers. Chilli crab is the exception at S$60–90 in restaurants."),
    (r"편의점|convenience|마트|supermarket|생수|water|맥주|beer", "7-Eleven은 비싸고(생수 2S$), 페어프라이스·콜드스토리지가 0.6~1S$. 리쿼 콘트롤로 22:30 이후 주류 판매 제한.", "7-Eleven is pricey (water S$2); FairPrice and Cold Storage sell at S$0.6–1. Alcohol sales stop at 22:30 under liquor control rules."),
    (r"커피|coffee|코피|kopi|라떼", "코피티암 '코피' 1.2~1.6S$가 현지 표준. 스타벅스 6~7S$. 호커센터 커피가 가장 쌉니다.", "Kopitiam kopi is S$1.2–1.6, the local benchmark; Starbucks S$6–7. Hawker coffee is cheapest."),
    (r"교통|mrt|지하철|공항|airport|버스|bus|택시|taxi|그랩|grab", "창이공항→시내 MRT 2.5S$(50분), 그랩 20~30S$. MRT는 컨택리스 카드로 바로 탑승, 현금 불필요.", "Changi to town by MRT is S$2.5 (50 min) versus S$20–30 by Grab. Contactless bank cards work directly on the MRT — no cash needed."),
    (r"기념품|souvenir|차|tea|TWG|바쿠테|bak ?kut ?teh", "TWG는 백화점 정가, 공항도 동일. 야쿤 카야잼·바쿠테 스파이스는 무스타파·FairPrice가 30% 쌉니다.", "TWG is fixed-price in department stores and the airport alike; Ya Kun kaya and bak kut teh spices are 30% cheaper at Mustafa or FairPrice."),
    (r"입장권|ticket|투어|tour|유니버설|universal|동물원|zoo|가든|garden", "가든스바이더베이 온실 32S$(온라인 28), 유니버설 88S$. 클룩·공식 사이트가 현장보다 10~15% 쌉니다.", "Gardens by the Bay conservatories S$32 (S$28 online), Universal S$88. Klook or the official site beats the gate by 10–15%."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "풋마사지 60분 35~50S$, 관광지(클락키) 70S$+. 주택가(HDB) 상점이 절반.", "Foot massage S$35–50 an hour; Clarke Quay tourist shops S$70+. HDB neighbourhood shops are half that."),
]

# ---------------------------------------------------------------- Bali
RULES["bali"] = [
    (r"나시고렝|nasi ?goreng|미고렝|mie ?goreng|사테|satay|바비굴링|babi", "와룽(로컬 식당) 25,000~45,000루피아, 관광지 레스토랑 90,000+. 우붓·찌앙구 와룽이 가장 저렴.", "Warung meals are IDR 25,000–45,000 versus IDR 90,000+ at tourist restaurants; Ubud and Canggu warungs are cheapest."),
    (r"과일|fruit|망고|mango|두리안|durian|코코넛|coconut|스네이크|snake", "전통시장(파사르 우붓·바둥) 1kg 20,000~35,000루피아. 슈퍼마켓(코코마트)은 20% 비싸지만 잘라 파는 팩이 편합니다.", "Traditional markets (Ubud, Badung) sell fruit at IDR 20,000–35,000 a kilo; Coco Mart is 20% more but sells cut packs."),
    (r"편의점|convenience|인도마렛|indomaret|알파마트|alfamart|생수|water|맥주|beer", "인도마렛·알파마트가 정찰(생수 5,000루피아, 빈탕 35,000). 관광지 미니마트는 2배.", "Indomaret and Alfamart are fixed-price (water IDR 5,000, Bintang 35,000); tourist minimarts double it."),
    (r"커피|coffee|코피|kopi|라떼", "발리 커피(코피 발리) 25,000~35,000루피아, 스페셜티 카페 45,000+. 우붓 카페가 관광지보다 20% 쌉니다.", "Balinese coffee is IDR 25,000–35,000, specialty cafes 45,000+; Ubud cafes run 20% under beach areas."),
    (r"교통|택시|taxi|그랩|grab|고젝|gojek|공항|airport|스쿠터|scooter", "그랩·고젝이 호객의 절반. 공항→스미냑 150,000~250,000루피아. 스쿠터 렌탈 70,000~100,000/일(국제면허 필수).", "Grab and Gojek cost half of touts; airport to Seminyak IDR 150,000–250,000. Scooter rental IDR 70,000–100,000 a day with an international licence."),
    (r"기념품|souvenir|수공예|handicraft|바틱|batik|목각|wood", "우붓 시장은 흥정 필수(첫 값의 40~50%부터). 스미냑 부티크는 정찰이지만 2~3배. 수까와티 시장이 최저가.", "Ubud market requires bargaining (start at 40–50% of the ask); Seminyak boutiques are fixed but 2–3×. Sukawati market is cheapest."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "발리 마사지 60분 100,000~200,000루피아. 우붓·찌앙구가 스미냑보다 30% 쌉니다. 5성급 스파는 800,000+.", "Balinese massage is IDR 100,000–200,000 an hour — Ubud/Canggu 30% under Seminyak; five-star spas start at IDR 800,000."),
    (r"입장권|ticket|투어|tour|사원|temple|우붓|ubud", "사원 입장 50,000~75,000루피아(사롱 대여 포함). 우붓·키나마니 투어는 온라인 예약이 20% 싸고 기사 포함.", "Temple entry is IDR 50,000–75,000 including sarong hire; Ubud and Kintamani tours booked online are 20% cheaper with a driver included."),
]

# ---------------------------------------------------------------- Da Nang
RULES["da-nang"] = [
    (r"반미|banh ?mi|포|pho|분짜|bun ?cha|까오러우|cao ?lau", "로컬 식당 25,000~45,000동, 관광지(한시장 앞) 60,000+. 미케비치 쪽은 관광가, 시내 하이쩌우가 현지가.", "Local eateries VND 25,000–45,000; tourist spots near Han market VND 60,000+. My Khe is tourist-priced, Hai Chau local-priced."),
    (r"해산물|seafood|조개|clams|새우|shrimp|랍스터|lobster|게|crab", "해산물은 무게·시세 확인 후 주문 — 미케비치 해변 식당은 30~50% 비쌉니다. 시내 '박미안'·'벱헨' 노점이 반값.", "Confirm weight and market price first: My Khe beach restaurants charge 30–50% more; local stalls in town are half."),
    (r"과일|fruit|망고|mango|두리안|durian|코코넛|coconut|용과|dragon", "한시장·꼰시장이 로컬가(망고 1kg 40,000~60,000동). 호이안 노점은 2배. 잘라 파는 컵 20,000동.", "Han and Con markets are local-priced (mango VND 40,000–60,000 a kilo); Hoi An stalls double it. Cut-fruit cups VND 20,000."),
    (r"편의점|convenience|윈마트|winmart|씨엔마트|vinmart|생수|water|맥주|beer", "윈마트·씨엔마트가 정찰(생수 5,000동, 맥주 15,000). 관광지 미니마트는 20~30% 비쌉니다.", "WinMart and Co.op Mart are fixed-price (water VND 5,000, beer 15,000); tourist minimarts add 20–30%."),
    (r"커피|coffee|카페|cà ?phê|라떼|코코넛커피", "카페 커피 25,000~40,000동. '카페 콩' 체인은 35,000동 정찰. 호이안 카페는 50,000동+.", "Cafe coffee is VND 25,000–40,000; the Cong chain is fixed at 35,000. Hoi An cafes charge 50,000+."),
    (r"교통|택시|taxi|그랩|grab|공항|airport|버스|bus", "공항→시내 그랩 150,000~250,000동, 공항 택시 300,000+ 호객 주의. 시내 그랩바이크 20,000~30,000동.", "Airport to town by Grab is VND 150,000–250,000; airport touts ask 300,000+. GrabBike in town is VND 20,000–30,000."),
    (r"기념품|souvenir|커피빈|코코넛오일|라탄|등불|lantern", "한시장이 기념품 최저가(흥정 필수). 호이안 등불은 거리보다 시장이 30% 쌉니다. 공항은 2배.", "Han market is cheapest for souvenirs (bargain); Hoi An lanterns are 30% less in the market than on the street, and the airport is double."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "마사지 60분 200,000~350,000동, 관광지 500,000+. 시내 상점이 30~40% 쌉니다.", "Massage is VND 200,000–350,000 an hour; tourist areas 500,000+. Town shops are 30–40% cheaper."),
    (r"입장권|ticket|투어|tour|바나힐|ba ?na|호이안|hoi ?an", "바나힐 케이블카 900,000동(온라인 850,000). 호이안·후에 투어는 온라인 예약이 15~20% 싸고 픽업 확실.", "Ba Na Hills cable car VND 900,000 (850,000 online). Hoi An/Hue tours are 15–20% cheaper online with reliable pickup."),
]

# ---------------------------------------------------------------- Hanoi
RULES["hanoi"] = [
    (r"(?<![가-힣])포(?![가-힣])|(?<![A-Za-z])pho(?![A-Za-z])|분짜|bun ?cha|반미|banh ?mi|짜까|cá", "구시가지 노점·로컬 식당 30,000~50,000동, 관광지(호안끼엠 앞) 80,000+. '포 자 쿠옹' 같은 줄 서는 집이 기준.", "Old Quarter stalls and local diners VND 30,000–50,000; Hoan Kiem tourist spots 80,000+. Queue-worthy shops like Pho Gia Truyen set the standard."),
    (r"과일|fruit|망고|mango|두리안|durian|롱안|longan|리치|lychee", "동쑤언 시장이 현지가, 관광지 노점은 2배. 여름 리치·롱안은 1kg 30,000~50,000동.", "Dong Xuan market is local-priced and tourist stalls double it; summer lychee and longan run VND 30,000–50,000 a kilo."),
    (r"편의점|convenience|윈마트|winmart|씨엔마트|생수|water|맥주|beer", "윈마트·서클K가 정찰. 생수 5,000동, 맥주 15,000동. 구시가지 미니마트는 20% 비쌉니다.", "WinMart and Circle K are fixed-price: water VND 5,000, beer 15,000. Old Quarter minimarts add 20%."),
    (r"커피|coffee|cà ?phê|에그커피|egg ?coffee|라떼", "에그커피 35,000~50,000동, 카페 콩 35,000동. 호안끼엠 호수변 카페는 60,000동+.", "Egg coffee VND 35,000–50,000; Cong chain 35,000. Cafes facing Hoan Kiem lake charge 60,000+."),
    (r"교통|택시|taxi|그랩|grab|공항|airport|버스|bus", "노이바이공항→시내 그랩 350,000~450,000동, 공항버스 86번 45,000동. 공항 택시 호객은 2배.", "Noi Bai to town by Grab is VND 350,000–450,000; bus 86 costs 45,000. Airport taxi touts charge double."),
    (r"기념품|souvenir|실크|silk|라탄|도자기|커피빈", "동쑤언 시장·항가이 거리(실크)가 최저가. 공항은 2배. 커피빈은 시내 로스터리(카페 콩)가 신선.", "Dong Xuan market and Hang Gai (silk) are cheapest; the airport is double. Coffee beans are freshest at town roasters like Cong."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "마사지 60분 250,000~400,000동, 구시가지 500,000+. 호안끼엠 바깥 상점이 30% 쌉니다.", "Massage is VND 250,000–400,000 an hour, 500,000+ in the Old Quarter; shops outside Hoan Kiem are 30% cheaper."),
    (r"입장권|ticket|투어|tour|하롱|halong|사파|sapa", "하롱베이 1박 크루즈 2,500,000동부터 — 저가(1,200,000)는 식사·입장 별도. 온라인 예약이 10~15% 싸고 픽업 포함.", "Halong Bay overnight cruises start at VND 2,500,000; cheap 1,200,000 deals exclude meals and entry. Online booking is 10–15% less with pickup."),
]

# ---------------------------------------------------------------- Ho Chi Minh
RULES["ho-chi-minh"] = [
    (r"포|pho|반미|banh ?mi|분리우|bun ?rieu|꽌|com ?tam", "1군 관광지 60,000~90,000동, 3·5군 로컬 30,000~45,000동. 벤탄시장 안은 관광가.", "District 1 tourist spots VND 60,000–90,000; Districts 3 and 5 local shops VND 30,000–45,000. Inside Ben Thanh market is tourist-priced."),
    (r"과일|fruit|망고|mango|두리안|durian|코코넛|coconut|용과", "벤탄시장보다 동바 시장·빈탄 마켓이 30% 쌉니다. 길거리 컵과일 20,000동.", "Dong Ba and Binh Thanh markets are 30% under Ben Thanh; street fruit cups VND 20,000."),
    (r"편의점|convenience|씨엔마트|윈마트|생수|water|맥주|beer", "씨엔마트·서클K 정찰(생수 6,000동, 맥주 18,000). 1군 미니마트는 20% 비쌉니다.", "Co.op Mart and Circle K are fixed-price (water VND 6,000, beer 18,000); District 1 minimarts add 20%."),
    (r"커피|coffee|cà ?phê|라떼|코코넛커피", "카페 커피 30,000~45,000동, 카페 콩 35,000동. 호텔 커피는 3배.", "Cafe coffee VND 30,000–45,000; Cong chain 35,000. Hotel coffee is triple."),
    (r"교통|택시|taxi|그랩|grab|공항|airport|버스|bus|비스", "떤선녓공항→1군 그랩 120,000~180,000동, 109번 버스 20,000동. 공항 택시 호객은 3배.", "Tan Son Nhat to District 1 by Grab is VND 120,000–180,000; bus 109 costs 20,000. Airport touts charge triple."),
    (r"기념품|souvenir|실크|silk|라탄|커피빈|도자기", "벤탄시장은 흥정 필수(첫 값의 반), 안동시장·러우본 사거리 상점이 정찰 가까움. 공항 2배.", "Ben Thanh requires bargaining (start at half); An Dong market and Le Loi shops are closer to fixed price. Airport 2×."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "마사지 60분 250,000~400,000동, 1군은 500,000+. 3군 상점이 30% 쌉니다.", "Massage VND 250,000–400,000 an hour, 500,000+ in District 1; District 3 shops are 30% cheaper."),
    (r"입장권|ticket|투어|tour|메콩|mekong|꾸찌|cu ?chi", "메콩·꾸찌 투어는 온라인 예약이 20% 싸고 픽업 포함. 1일 투어 350,000~600,000동이 적정.", "Mekong and Cu Chi tours are 20% cheaper online with pickup; a fair day tour is VND 350,000–600,000."),
]

# ---------------------------------------------------------------- Nha Trang
RULES["nha-trang"] = [
    (r"해산물|seafood|조개|clams|새우|shrimp|게|crab|랍스터|lobster", "해산물은 1kg 시세 확인 후 주문. 관광객 거리 쩐푸 식당은 2배, 현지인 시장(쩌담)이 반값.", "Weigh and price by the kilo first: Tran Phu tourist restaurants double it, while Xom Moi market is half."),
    (r"반미|banh ?mi|(?<![가-힣])포(?![가-힣])|(?<![A-Za-z])pho(?![A-Za-z])|분|bun|짜까", "로컬 식당 25,000~45,000동, 해변 식당 70,000+. 시내 안쪽 지역이 현지가.", "Local diners VND 25,000–45,000; beachfront restaurants 70,000+. The inner districts are local-priced."),
    (r"과일|fruit|망고|mango|두리안|durian|코코넛|coconut|용과", "쩌담 시장이 최저가, 해변 노점은 2배. 망고 1kg 40,000동 선.", "Xom Moi market is cheapest; beach stalls double it. Mango is around VND 40,000 a kilo."),
    (r"편의점|convenience|윈마트|씨엔마트|생수|water|맥주|beer", "윈마트·씨엔마트 정찰(생수 5,000동). 관광지 미니마트 20% 비쌉니다.", "WinMart and Co.op Mart are fixed (water VND 5,000); tourist minimarts add 20%."),
    (r"커피|coffee|라떼|cà ?phê", "카페 25,000~40,000동. 해변 카페는 50,000동+.", "Cafes VND 25,000–40,000; beachfront 50,000+."),
    (r"교통|택시|taxi|그랩|grab|공항|airport|버스|bus", "깜란공항→시내 그랩 300,000~400,000동, 셔틀버스 65,000동. 공항 호객 2배.", "Cam Ranh Airport to town by Grab is VND 300,000–400,000; the shuttle is 65,000. Airport touts double it."),
    (r"기념품|souvenir|라탄|커피빈|요술|주산|진주", "쩌담 시장이 최저가. 해변 상점은 1.5~2배. 공항 2배.", "Xom Moi market is cheapest; beach shops 1.5–2×; airport 2×."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "마사지 60분 200,000~300,000동, 관광지 400,000+. 시내 상점이 30% 쌉니다.", "Massage VND 200,000–300,000 an hour, 400,000+ in tourist areas; town shops 30% less."),
    (r"입장권|ticket|투어|tour|섬|island|스노클|snorkel|빈펄|vinpearl", "빈펄 케이블카 왕복 650,000동, 빈원더스 포함 950,000동(온라인 850,000). 섬 투어는 온라인 15% 싸고 장비 포함 확인.", "Vinpearl cable car is VND 650,000 return, or 950,000 with VinWonders (850,000 online); island tours are 15% cheaper online — confirm gear is included."),
]

# ---------------------------------------------------------------- Phuket
RULES["phuket"] = [
    (r"해산물|seafood|랍스터|lobster|새우|shrimp|조개|clams|게|crab", "해변 식당(파통·라와이)은 방콕의 1.5~2배. 라와이 해산물 시장에서 사서 조리 맡기면 반값 — 무게 확인 필수.", "Beach restaurants (Patong, Rawai) run 1.5–2× Bangkok. Buy at Rawai seafood market and have it cooked — half price, but watch the scale."),
    (r"팟타이|pad ?thai|쏨땀|som ?tam|망고밥|mango", "야시장(나카·카론) 60~100밧, 해변 식당 200밧+. 파통 푸드코트(정찰제)가 초행자에게 안전.", "Night markets (Naka, Karon) 60–100 baht; beach restaurants 200+. The fixed-price Patong food court is safest for beginners."),
    (r"과일|fruit|망고|mango|두리안|durian|코코넛|coconut|파인애플", "현지 시장(사쿠·카론)이 관광지보다 30% 쌉니다. 망고 1kg 80~120밧.", "Local markets (Sakhu, Karon) are 30% under tourist spots; mango 80–120 baht a kilo."),
    (r"편의점|convenience|생수|water|맥주|beer", "7-Eleven·패밀리마트 정찰. 해변 미니마트는 20% 비쌉니다.", "7-Eleven and FamilyMart are fixed-price; beach minimarts add 20%."),
    (r"커피|coffee|라떼", "카페 70~110밧, 스타벅스 140밧. 편의점 컵커피 35밧.", "Cafes 70–110 baht, Starbucks 140; convenience cup coffee 35."),
    (r"교통|택시|taxi|그랩|grab|공항|airport|버스|bus|툭툭", "공항→파통 공식 택시 800~1,000밧, 공항버스 100~170밧. 툭툭은 파통 내 200밧부터 — 그랩이 30% 쌉니다.", "Airport to Patong: official taxi 800–1,000 baht, airport bus 100–170. Tuk-tuks start at 200 baht around Patong; Grab is 30% less."),
    (r"기념품|souvenir|자석|magnet|비치|beach", "나카 야시장·올드타운이 최저가, 리조트 상점은 2~3배. 공항 면세 2배.", "Naka night market and Old Town are cheapest; resort shops charge 2–3×; airport duty-free doubles it."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "해변 마사지 300~400밧, 상점 400~600밧, 리조트 스파 2,500밧+. 상점이 리조트의 1/4.", "Beach massage 300–400 baht, shops 400–600, resort spas 2,500+. Shops cost a quarter of resorts."),
    (r"입장권|ticket|투어|tour|피피|phi ?phi|제임스본드|james ?bond", "피피섬·제임스본드 투어는 온라인 20% 싸고 픽업 포함. 현장 판매는 호객과 섞입니다.", "Phi Phi and James Bond tours are 20% cheaper online with pickup; walk-up sellers blur into touts."),
]

# ---------------------------------------------------------------- Paris
RULES["paris"] = [
    (r"바게트|baguette|크루아상|croissant|빵|bread|마카롱|macaron", "동네 제과점(불랑제리)이 관광지보다 30% 쌉니다. 바게트 1.2~1.5유로, 관광지 3유로. 마카롱은 피에르 에르메 2.5유로.", "Neighbourhood boulangeries run 30% under tourist spots: baguette €1.2–1.5 versus €3; Pierre Hermé macarons €2.5."),
    (r"치즈|cheese|하몽|jambon|와인|wine|올리브", "마트(모노프리·프랑프리)가 시장보다 20~30% 쌉니다. 라파예트 식품관은 2배. 치즈는 모노프리 냉장 코너가 무난.", "Supermarkets (Monoprix, Franprix) are 20–30% under markets; Galeries Lafayette food hall is double. Monoprix's chilled cheese is reliable."),
    (r"커피|coffee|에스프레소|espresso|카페|café", "에스프레소 바 1.5~2.5유로, 테라스 자리 4~6유로. 서서 마시면 30% 쌉니다.", "Espresso at the bar €1.5–2.5, terrace table €4–6 — standing at the counter saves 30%."),
    (r"식당|restaurant|비스토|bistro|스테이크|steak|프렌치|french", "점심 '포뮬(코스)'가 저녁보다 30~40% 쌉니다. 관광지(샹젤리제)는 2배 — 11구·20구 비스토가 가성비.", "The lunch formule is 30–40% under dinner; Champs-Élysées doubles it. Bistros in the 11th and 20th are the value pick."),
    (r"교통|metro|지하철|공항|airport|버스|bus|택시|taxi", "CDG→시내 RER B 11.8유로, 버스 16유로, 택시 정찰 56~65유로. 나비고 이지 1일 12유로.", "CDG to town: RER B €11.8, bus €16, fixed taxi €56–65. A Navigo Easy day pass is €12."),
    (r"기념품|souvenir|에펠|eiffel|자석|magnet|엽서|postcard", "에펠탑 아래 노점이 가장 싸지만(1~3유로) 질은 낮음. 박물관 샵은 정찰·품질 좋음. 공항 2배.", "Stalls under the Eiffel Tower are cheapest (€1–3) but poor quality; museum shops are fixed-price and better. Airport 2×."),
    (r"입장권|ticket|투어|tour|루브르|louvre|베르사유|versailles|오르세|orsay", "루브르 22유로, 오르세 16유로 — 공식 사이트 사전 예약 필수(현장 매표 줄 1시간+). 베르사유 RER 포함 32유로.", "Louvre €22, Orsay €16 — book on the official site (gate queues run an hour). Versailles including RER is €32."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "관광지 마사지 80유로+, 동네 60유로. 호텔 스파 150유로+.", "Tourist massage €80+, neighbourhood €60; hotel spas €150+."),
]

# ---------------------------------------------------------------- Barcelona
RULES["barcelona"] = [
    (r"하몽|jamon|jambon|올리브|olive|치즈|cheese|타파스|tapas", "보케리아 시장은 관광가(하몽 100g 12유로+), 메르카도나 마트는 반값. 현지인은 라 보케리아 대신 산트 안토니 시장을 갑니다.", "La Boqueria is tourist-priced (jamón €12+ per 100 g); Mercadona is half. Locals use Sant Antoni market instead."),
    (r"빠에야|paella|감바스|gambas|빈초|pincho|초로|churro", "람블라스 식당 빠에야 1인 20유로+(냉동인 경우 많음), 그라시아·보른 지구 12~15유로. 점심 세트(메누 델 디아) 12~16유로가 정답.", "Las Ramblas paella is €20+ a head (often frozen); Gràcia and El Born charge €12–15. The menú del día at lunch, €12–16, is the answer."),
    (r"커피|coffee|café|cortado|라떼", "카페 Cortado 1.5~2유로, 관광지 3.5유로. 바에서 서서 마시면 20~30% 쌉니다.", "A cortado is €1.5–2, €3.5 in tourist spots; standing at the bar saves 20–30%."),
    (r"교통|metro|지하철|공항|airport|버스|bus|택시|taxi", "공항→시내 에어로버스 7.25유로(35분), R2 기차 4.6유로, 택시 35~45유로. T-casual 10회권 12.55유로.", "Airport to town: Aerobús €7.25 (35 min), R2 train €4.6, taxi €35–45. A T-casual 10-ride card is €12.55."),
    (r"기념품|souvenir|가우디|gaudi|자석|magnet|에스파드리유|espadrille", "람블라스 노점은 2배. 고딕지구 상점·산트 안토니 시장이 정찰. 에스파드리유는 라 마누엘 등 전문점이 20~35유로.", "Ramblas stalls double it; Gothic Quarter shops and Sant Antoni market are fixed. Espadrilles at specialists like La Manual run €20–35."),
    (r"입장권|ticket|투어|tour|사그라다|sagrada|구엘|guell|가우디", "사그라다 파밀리아 26유로(온라인 필수, 매진 잦음). 구엘공원 18유로. 현장 매표는 1시간+ 대기.", "Sagrada Família €26 (online only in practice, often sold out); Park Güell €18. Gate tickets mean an hour-plus wait."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "관광지 70유로+, 동네 50유로. 해변 마사지 20유로(불법 노점, 피할 것).", "Tourist massage €70+, neighbourhood €50. Beach massage at €20 is unlicensed — skip it."),
]

# ---------------------------------------------------------------- Madrid not a city here; Amsterdam next
RULES["amsterdam"] = [
    (r"커피숍|coffeeshop|카페|coffee|라떼", "여기서 'coffeeshop'은 대마 판매점입니다. 커피는 'café' 또는 'koffiehuis' — 아메리카노 2.5~3.5유로.", "Here a coffeeshop sells cannabis; for coffee look for a café or koffiehuis — americano €2.5–3.5."),
    (r"치즈|cheese|스트룹와플|stroopwafel|기념품|souvenir", "알버트 카위프 시장이 관광지보다 30% 쌉니다. 스트룹와플은 슈퍼(알버트 하인) 2유로, 관광지 5유로.", "Albert Cuyp market is 30% under tourist shops; stroopwafels are €2 at Albert Heijn versus €5 in tourist stores."),
    (r"패스트푸드|fries|프라이|감자|haring|청어|비터발|bitterbal", "감자튀김('프리트') 3~4유로, 청어 샌드위치 4~5유로. 관광지 광장 6유로+.", "Fries €3–4, herring sandwich €4–5; on tourist squares €6+."),
    (r"교통|트램|tram|metro|지하철|공항|airport|버스|bus|택시|taxi", "스키폴→중앙역 기차 6.6유로(17분). GVB 1일권 9유로, 3일 21유로. 시내는 자전거가 가장 빠릅니다.", "Schiphol to Centraal by train is €6.6 (17 min). GVB day pass €9, three days €21 — a bike is fastest in town."),
    (r"입장권|ticket|투어|tour|박물관|museum|안네|anne ?frank|고흐|van ?gogh", "국립미술관 25유로, 고흐 24유로 — 온라인 시간 지정 필수. 안네 프랑크의 집은 6주 전 오픈에 매진.", "Rijksmuseum €25, Van Gogh €24 — timed online booking is mandatory in practice. Anne Frank House sells out when tickets open six weeks ahead."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "60분 60~80유로. 관광지(붉은등거리) 100유로+.", "€60–80 an hour; €100+ around the Red Light District."),
    (r"맥주|beer|하이네켄|heineken", "카페 생맥주 0.25L 3~4유로, 관광지 6유로. 슈퍼 맥주 6캔 5유로.", "Draft beer 0.25 L is €3–4, €6 in tourist bars; supermarket six-packs €5."),
]

# ---------------------------------------------------------------- London
RULES["london"] = [
    (r"피시|fish ?and ?chips|쳐치|churchill|파이|pie|브런치|brunch", "펍 피시앤칩스 12~16파운드, 관광지 20+. 점심 세트(런치 스페셜)가 30% 쌉니다.", "Pub fish and chips £12–16, tourist areas £20+; lunch specials are 30% cheaper."),
    (r"커피|coffee|라떼|아메리카노", "프리토 3.5파운드, 관광지 4.5. 프리토·그레그스가 가장 저렴한 체인.", "Pret £3.5, tourist spots £4.5; Pret and Greggs are the cheapest chains."),
    (r"마트|supermarket|테스코|tesco|세인즈버리|sainsbury|생수|water|샌드위치|sandwich", "테스코 익스프레스·세인즈버리 로컬이 편의점보다 30% 쌉니다. 식사 세트(메인+음료) 5파운드.", "Tesco Express and Sainsbury's Local run 30% under convenience stores; the meal deal is £5."),
    (r"교통|tube|지하철|버스|bus|공항|airport|택시|taxi", "히드로→시내 지하철 5.6파운드(1시간), 히드로 익스프레스 25파운드(15분). 컨택리스 카드로 바로 탑승, 1일 상한 자동 적용.", "Heathrow to town: Tube £5.6 (1 hr), Heathrow Express £25 (15 min). Tap a contactless card — the daily cap applies automatically."),
    (r"기념품|souvenir|해러즈|harrods|자석|magnet|티|tea", "슈퍼 티백이 기념품 티보다 3배 쌉니다. 해러즈는 정찰이지만 비쌉니다. 캠든·포트벨로 시장이 저렴.", "Supermarket tea bags are a third of gift-shop prices; Harrods is fixed but costly. Camden and Portobello markets are cheap."),
    (r"입장권|ticket|투어|tour|박물관|museum|타워|tower|아이|eye", "대영박물관·테이트·내셔널갤러리 무료. 런던아이 33파운드(온라인 29). 타워브리지 33파운드.", "The British Museum, Tate and National Gallery are free; the London Eye is £33 (online £29), Tower Bridge £33."),
    (r"맥주|beer|펍|pub", "펍 생맥주 1파인트 5~6.5파운드, 관광지 8. 슈퍼 4캔 5파운드.", "A pub pint is £5–6.5, £8 in tourist areas; supermarket four-cans £5."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "60분 60~80파운드, 호텔 스파 120+.", "£60–80 an hour, hotel spas £120+."),
]

# ---------------------------------------------------------------- Rome
RULES["rome"] = [
    (r"파스타|pasta|카르보나라|carbonara|아마트리치아나|amatriciana|피자|pizza", "관광지(콜로세오 앞) 15~20유로, 트라스테베레 10~13유로. 코페르토(자릿세) 2~3유로 별도 — 메뉴에 적혀 있습니다.", "Colosseum-area pasta is €15–20; Trastevere €10–13. Coperto (cover charge) of €2–3 is separate and should be on the menu."),
    (r"젤라토|gelato|아이스크림|ice ?cream", "관광지 젤라토 5~7유로(색이 형광이면 피할 것). 동네 젤라테리아 2.5~3.5유로. 콘보다 컵이 양이 많습니다.", "Tourist gelato €5–7 (avoid neon colours); neighbourhood gelaterie €2.5–3.5. Cups give more than cones."),
    (r"커피|coffee|에스프레소|espresso|cappuccino", "바에서 서서 에스프레소 1.2유로, 테이블 3~5유로. 광장 카페는 7유로+.", "Standing at the bar: espresso €1.2; seated €3–5; piazza cafes €7+."),
    (r"교통|지하철|metro|버스|bus|공항|airport|택시|taxi", "피우미치노→테르미니 레오나르도 익스프레스 14유로(32분), 공항버스 7유로. 시내 100분권 1.5유로.", "Fiumicino to Termini: Leonardo Express €14 (32 min), airport bus €7. A 100-minute city ticket is €1.5."),
    (r"기념품|souvenir|자석|magnet|올리브오일|olive ?oil|파스타", "관광지 상점 2배. 시내 슈퍼(코프·코나드)가 올리브오일·파스타 반값. 캄포 데 피오리 시장은 관광가.", "Tourist shops double it; supermarkets (Coop, Conad) halve olive oil and pasta. Campo de' Fiori is tourist-priced."),
    (r"입장권|ticket|투어|tour|콜로세오|colosseum|바티칸|vatican|포로", "콜로세오 18유로, 바티칸 박물관 20유로 — 공식 사이트 예약 필수. 현장 줄 2시간.", "Colosseum €18, Vatican Museums €20 — book on the official sites; walk-up queues run two hours."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "60분 50~70유로, 관광지 90+.", "€50–70 an hour; €90+ in tourist areas."),
]

# ---------------------------------------------------------------- Prague
RULES["prague"] = [
    (r"맥주|beer|필스너|pilsner|코젤|koz", "펍 생맥주 0.5L 39~80CZK, 관광지(구시가지 광장) 150CZK+. 현지인은 라들리체·주지코프 지역 펍.", "Pub beer 0.5 L is 39–80 CZK, 150+ on Old Town Square; locals drink in Radlice and Žižkov."),
    (r"굴라시|goulash|스비치|svickova|트르들로|trdelnik|굴레", "굴라시 200~280CZK, 관광지 350+. 트르들니크는 80~150CZK — 관광지 200. 시장(하벨)이 저렴.", "Goulash 200–280 CZK, 350+ in tourist spots; trdelník 80–150 (200 tourist). Havelské market is cheaper."),
    (r"커피|coffee|라떼|카페|cafe", "카페 60~90CZK, 관광지 120+. 체코 카페 문화는 오래 앉아도 추가 요금 없음.", "Cafes 60–90 CZK, 120+ tourist; Czech cafe culture lets you sit as long as you like."),
    (r"교통|지하철|metro|트램|tram|버스|bus|공항|airport|택시|taxi", "공항→시내 119번 버스+지하철 40CZK, 공항 익스프레스 100CZK, 택시 500~700CZK. 30분권 39CZK, 24시간권 150CZK, 72시간권 350CZK.", "Airport: bus 119 plus metro for 40 CZK, Airport Express 100, taxi 500–700. A 30-minute ticket is 39 CZK, 24 hours 150, 72 hours 350."),
    (r"환전|exchange|money", "시내 환전소 '0% 수수료'는 실제 환율이 나쁩니다. ATM 또는 은행 환전이 안전. 광장 환전은 피하세요.", "'0% commission' exchanges give poor rates; use an ATM or a bank. Avoid the square's exchange offices."),
    (r"기념품|souvenir|보헤미아|bohemia|크리스탈|crystal|마리오네트|marionette", "관광지 상점 2배. 하벨 시장·체코 전통 상점이 정찰. 크리스탈은 공식 브랜드샵이 안전.", "Tourist shops double it; Havel market and traditional shops are fixed. Buy crystal at official brand stores."),
    (r"입장권|ticket|투어|tour|성|castle|프라하성", "프라하성 회랑권 350~450CZK, 대성당 무료(입장). 야간 투어는 온라인 20% 쌉니다.", "Prague Castle circuit ticket 350–450 CZK; the cathedral is free to enter. Night tours are 20% cheaper online."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b|맥주스파", "60분 800~1,500CZK, 관광지 1,800+. 맥주 스파는 1인 1,500CZK부터.", "60 minutes 800–1,500 CZK, 1,800+ tourist; beer spas start at 1,500 CZK a person."),
]

# ---------------------------------------------------------------- Budapest
RULES["budapest"] = [
    (r"굴라시|goulash|랑고시|langos|파프리카|paprika|퇴퇴", "랑고시 1,200~1,800HUF, 관광지 2,500+. 중앙시장(바샤르차르나) 1층이 저렴, 2층은 관광가.", "Lángos 1,200–1,800 HUF, 2,500+ tourist. The Great Market Hall ground floor is cheap; upstairs is tourist-priced."),
    (r"커피|coffee|카페|cafe|도보슈|dobos", "카페 900~1,500HUF, 뉴욕카페 같은 유명 카페 3,000+. 동네 카페가 절반.", "Cafes 900–1,500 HUF; famous ones like New York Café 3,000+. Neighbourhood cafes are half."),
    (r"교통|지하철|metro|트램|tram|버스|bus|공항|airport|택시|taxi", "공항→시내 100E 버스 1,500HUF(40분), 택시 9,000~12,000HUF. 24시간권 2,500HUF.", "Airport: bus 100E 1,500 HUF (40 min), taxi 9,000–12,000. A 24-hour pass is 2,500 HUF."),
    (r"온천|thermal|bath|세체니|szechenyi|겔레르트|gellert", "세체니 온천 1일권 9,000HUF(주중), 주말 10,000+. 겔레르트 8,000HUF. 수건 대여 2,000HUF.", "Széchenyi day ticket 9,000 HUF weekdays, 10,000+ weekends; Gellért 8,000. Towel hire 2,000."),
    (r"기념품|souvenir|파프리카|paprika|토카이|tokaji|자석", "중앙시장 1층이 최저가, 바치 거리 관광 상점은 2배. 토카이는 와인숍이 정찰.", "Great Market Hall ground floor is cheapest; Váci utca shops double it. Buy Tokaji at a wine shop for fixed prices."),
    (r"입장권|ticket|투어|tour|국회|parliament|다뉴브|danube", "국회의사당 12,000HUF(EU 6,000) — 온라인 예약 필수. 다뉴브 야경 크루즈 5,000~8,000HUF.", "Parliament 12,000 HUF (6,000 for EU) — book online. Danube night cruises 5,000–8,000."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "60분 12,000~18,000HUF, 호텔 25,000+.", "60 minutes 12,000–18,000 HUF, hotels 25,000+."),
]

# ---------------------------------------------------------------- Istanbul
RULES["istanbul"] = [
    (r"케밥|kebab|도네르|doner|라흐마준|lahmacun|피데|pide", "술탄아흐메트 관광지 2배. 카라쾨이·카드쾨이 로컬 식당이 100~150TL, 관광지 250+.", "Sultanahmet doubles it; Karaköy and Kadıköy locals charge 100–150 TL versus 250+ in tourist spots."),
    (r"터키차|tea|차이|cay|커피|coffee|터키커피", "차이 1잔 15~25TL, 관광지 40. 터키커피 40~60TL. 그랜드바자르 찻집은 관광가.", "A glass of çay is 15–25 TL (40 tourist); Turkish coffee 40–60. Grand Bazaar tea houses are tourist-priced."),
    (r"그랜드바자르|bazaar|향신료|spice|기념품|souvenir|카펫|carpet|도자기", "그랜드바자르는 첫 값의 40~50%부터 흥정. 향신료는 이집션 바자르가 20% 쌉니다. 카펫은 정찰 매장 권장.", "Grand Bazaar: open at 40–50% of the ask. Spices are 20% less at the Spice Bazaar; buy carpets at fixed-price shops."),
    (r"교통|지하철|metro|트램|tram|공항|airport|택시|taxi|이스탄불카르트", "공항→시내 M11+메트로 40TL, 공항버스 60~90TL, 택시 2,000~2,800TL(호객 주의). 이스탄불카르트 편의점 구매.", "Airport: M11 plus metro 40 TL, Havaist bus 60–90, taxi 2,000–2,800 (touts). Buy an Istanbulkart at a kiosk."),
    (r"입장권|ticket|투어|tour|아야소피아|hagia|톱카프|topkapi|보스포루스|bosphorus", "톱카프 1,700TL, 아야소피아 25유로 — 온라인 예약. 보스포루스 크루즈 300~500TL(공식 선착장).", "Topkapı 1,700 TL, Hagia Sophia €25 — book online. Bosphorus cruises 300–500 TL from the official pier."),
    (r"마사지|massage|하맘|hamam|터키욕", "하맘 1,200~2,000TL, 관광지 2,500+. 수건·스크럽 별도 확인.", "Hamam 1,200–2,000 TL, 2,500+ tourist; confirm towel and scrub extras."),
    (r"맥주|beer|에페스|efes|라크|raki", "에페스 생맥주 0.5L 80~120TL, 관광지 180. 라크는 마트가 절반.", "Efes draft 0.5 L 80–120 TL, 180 tourist; raki at supermarkets is half."),
]

# ---------------------------------------------------------------- Dubai
RULES["dubai"] = [
    (r"샤와르마|shawarma|팔라펠|falafel|후무스|hummus|만디|mandi", "몰 푸드코트 25~40AED, 로컬 식당(데이라·카라마) 12~20AED. 관광지 60+.", "Mall food courts 25–40 AED, local restaurants (Deira, Karama) 12–20; tourist spots 60+."),
    (r"커피|coffee|라떼|아메리카노", "카페 15~22AED, 몰 25~30. 편의점 커피 8AED. 아랍식 카르다멈 커피 3~5AED.", "Cafes 15–22 AED, malls 25–30; convenience coffee 8. Arabic qahwa with cardamom 3–5."),
    (r"(?<![소현])금|gold|금수저|금값", "골드 수크가 국제 시세+수공임(8~15%). 몰 매장은 20%+ 비쌉니다. 무게·순도 확인 후 흥정.", "Gold Souk prices at international rate plus 8–15% making; mall shops add 20%+. Check weight and purity, then bargain."),
    (r"교통|지하철|metro|버스|bus|공항|airport|택시|taxi", "공항→시내 지하철 8AED(30분), 택시 60~80AED(마리나 90~130). NOL 카드 25AED(잔액 포함).", "Airport to town: metro 8 AED (30 min), taxi 60–80 (Marina 90–130). A NOL card is 25 AED including credit."),
    (r"기념품|souvenir|향수|perfume|오우드|oud|대추야자|dates", "골드 수크·스파이스 수크가 몰보다 30% 쌉니다. 공항 면세는 1.2배. 대추야자는 슈퍼가 신선.", "Gold and Spice souks are 30% under malls; the airport is 1.2×. Supermarket dates are fresher."),
    (r"입장권|ticket|투어|tour|부르즈|burj|사막|desert|프레임|frame", "부르즈 할리파 124층 169AED(온라인 149), 일몰대 2배. 사막 투어 150~250AED. 온라인 예약이 15% 쌉니다.", "Burj Khalifa floor 124 is 169 AED (149 online) and double at sunset; desert safari 150–250. Online booking saves 15%."),
    (r"맥주|beer|술|alcohol", "호텔 바에서만 판매(라이선스), 45~60AED. 주류 매장(MMI)은 30~40% 쌉니다 — 거주자 제한 확인.", "Alcohol is served in licensed hotel bars at 45–60 AED; MMI liquor stores are 30–40% less (residency rules apply)."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "호텔 스파 300~450AED, 동네 150~200. 관광지 저가 마사지는 피하세요.", "Hotel spas 300–450 AED, neighbourhood 150–200. Avoid cheap massage touts in tourist areas."),
]

# ---------------------------------------------------------------- Marrakech
RULES["marrakech"] = [
    (r"타진|tajine|쿠스쿠스|couscous|하리라|harira|민트티|mint ?tea", "광장(제마 엘 프나) 식당 2배. 메디나 골목 로컬 식당 40~70MAD. 민트티 10~15MAD, 광장 30.", "Jemaa el-Fna restaurants double it; medina back-street eateries 40–70 MAD. Mint tea 10–15, 30 on the square."),
    (r"향신료|spice|아르간|argan|기념품|souvenir|가죽|leather|랜턴|lantern", "수크 흥정은 첫 값의 30~40%부터. 아르간 오일은 협동조합 매장이 정품. 광장 상점은 2배.", "In the souks open at 30–40% of the ask; argan oil is genuine at cooperative shops; square-side shops double it."),
    (r"교통|택시|taxi|공항|airport|버스|bus|마차|caliche", "공항→메디나 게시 요금 80MAD(낮)·120MAD(밤). 150 이상 요구는 바가지. 시내 쁘띠 택시 20~40MAD—타기 전 합의.", "Airport to medina is a posted 80 MAD by day and 120 at night; anything from 150 up is overcharging. Petit taxis in town 20–40 MAD — agree first."),
    (r"리야드|riad|숙소|hotel", "리야드는 메디나 안이 분위기 좋지만 골목이 복잡 — 짐 들고 찾기 어려우면 도착 전 위치 확인 문자를 받으세요.", "Riads inside the medina have the atmosphere but tangled alleys — get a location message before arrival if carrying bags."),
    (r"입장권|ticket|투어|tour|사하라|sahara|정원|garden|마조렐|majorelle", "마조렐 정원 150MAD(온라인 200+ 대행 주의). 사하라 2박 투어 1,500~2,500MAD — 저가는 숙소·식사 별도.", "Majorelle Garden 150 MAD (agents charge 200+). Two-night Sahara tours run 1,500–2,500 MAD — cheap ones exclude lodging and meals."),
    (r"마사지|massage|하맘|hamam|스파|spa", "하맘+마사지 250~400MAD, 리야드 스파 600+. 수건·비누 포함 확인.", "Hammam plus massage 250–400 MAD, riad spas 600+; confirm towel and soap are included."),
]

# ---------------------------------------------------------------- Cairo
RULES["cairo"] = [
    (r"코샤리|koshari|타메야|falafel|풀|foul|샤와르마", "코샤리 40~70EGP, 관광지 120+. 현지 체인 '아부 타레크'가 기준. 나일변 식당은 3배.", "Koshari 40–70 EGP, 120+ tourist; the Abu Tarek chain is the benchmark. Nile-side restaurants triple it."),
    (r"향신료|spice|기념품|souvenir|파피루스|papyrus|향수|perfume", "칸 엘 칼릴리 시장은 첫 값의 30%부터 흥정. 관광지 상점 3배. 파피루스는 박물관 샵이 정품.", "Khan el-Khalili: open at 30% of the ask; tourist shops triple it. Museum shops sell genuine papyrus."),
    (r"교통|택시|taxi|우버|uber|공항|airport|버스|bus|지하철|metro", "우버·카림이 호객의 절반. 공항→시내 우버 300~450EGP, 공항 택시 400~600(호객 500+). 지하철 8~15EGP.", "Uber and Careem cost half of touts; airport to town 250–350 EGP versus 500+ for airport taxis. Metro 10 EGP."),
    (r"박물관|museum", "대이집트박물관 1,200EGP, 구관 550EGP — 카드 결제 가능, 온라인 예약 권장.", "Grand Egyptian Museum 1,200 EGP, old museum 550 — cards accepted, book online."),
    (r"피라미드|pyramid|기자|giza", "기자 피라미드 700EGP, 대이집트박물관 1,200EGP — 카드 결제 가능. 현장 가이드·낙타는 별도 흥정.", "Giza pyramids 700 EGP, Grand Egyptian Museum 1,200 — cards accepted. Guides and camels are negotiated separately."),
    (r"물|water|생수", "생수 5~10EGP. 수돗물은 마시지 말고, 얼음도 호텔·체인 카페만.", "Bottled water 5–10 EGP; don't drink tap water, and take ice only at hotels and chain cafes."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "호텔 스파 600~900EGP, 동네 300. 여성 전용 스파는 별도 확인.", "Hotel spas 600–900 EGP, neighbourhood 300; confirm women-only hours separately."),
]

# ---------------------------------------------------------------- New York
RULES["new-york"] = [
    (r"피자|pizza|slice|베이글|bagel|핫도그|hot ?dog|샌드위치|sandwich", "$1.5 슬라이스는 이제 $2~3.5, 베이글 $2~4. 관광지(타임스스퀘어) 2배 — 동네 델리가 정답.", "The $1.50 slice is now $2–3.50 and a bagel $2–4. Times Square doubles it; neighbourhood delis are the answer."),
    (r"커피|coffee|라떼|아메리카노", "보데가 커피 $1.5~2.5, 스타벅스 $4.5. 델리 커피가 가장 쌉니다.", "Bodega coffee $1.5–2.5, Starbucks $4.5; deli coffee is cheapest."),
    (r"마트|supermarket|트레이더|trader|생수|water|과일|fruit", "트레이더 조·알디가 이웃 마트보다 30% 쌉니다. 편의점 생수 $2.5, 마트 $1.", "Trader Joe's and Aldi run 30% under corner markets; convenience water $2.5 versus $1 at a supermarket."),
    (r"교통|지하철|subway|버스|bus|공항|airport|택시|taxi|우버|uber", "JFK→맨해튼 지하철+에어트레인 $11.5(60분), 택시 정찰 $70+톨. OMNY 컨택리스 탑승.", "JFK to Manhattan: subway plus AirTrain $11.5 (60 min); flat taxi $70 plus tolls. Tap OMNY contactless."),
    (r"입장권|ticket|투어|tour|자유의여신|statue|엠파이어|empire|전망대|observation", "엠파이어 스테이트 44달러, 톱오브더락 42달러 — 온라인 10% 쌉니다. 자유의여신 페리는 예약 필수.", "Empire State $44, Top of the Rock $42 — 10% less online. Statue of Liberty ferries must be booked ahead."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "60분 $80~120, 맨해튼 관광지 $150+. 퀸즈·브루클린이 30% 쌉니다.", "60 minutes $80–120, Manhattan tourist areas $150+; Queens and Brooklyn are 30% less."),
    (r"맥주|beer|바|bar", "바 생맥주 $8~10, 슈퍼 6팩 $12~16. 해피아워 $5~6.", "Bar draft $8–10; supermarket six-packs $12–16; happy hour $5–6."),
]

# ---------------------------------------------------------------- Cancun
RULES["cancun"] = [
    (r"타코|taco|엔칠라다|enchilada|과카몰리|guacamole|케사디아|quesadilla", "호텔존 250~350MXN, 시내(엘 센트로) 60~120MXN. 관광지 3배 — 시내 '타케리아'가 정답.", "Hotel zone 250–350 MXN; downtown El Centro 60–120. Tourist spots triple it — downtown taquerías are the answer."),
    (r"과일|fruit|망고|mango|파파야|papaya|수박|watermelon", "시내 시장(메르카도 28)이 호텔존보다 3배 쌉니다. 컵과일 40MXN, 호텔 120.", "Mercado 28 downtown is a third of hotel-zone prices; fruit cups 40 MXN versus 120 at hotels."),
    (r"교통|택시|taxi|버스|bus|공항|airport|\bADO\b", "공항→시내 ADO 130MXN, 호텔존 250~400MXN. 공항 택시 800~1,200, 호텔존 택시는 정찰제(250~400).", "Airport to downtown by ADO is 130 MXN, to the hotel zone 250–400; airport taxis 800–1,200, and hotel-zone taxis run fixed rates of 250–400."),
    (r"기념품|souvenir|테킬라|tequila|은|silver|자석", "시내 시장(메르카도 23·28)이 호텔존 상점의 절반. 테킬라는 슈퍼(체드라우이)가 정찰.", "Downtown markets (23, 28) are half of hotel-zone shops; tequila is fixed-price at Chedraui."),
    (r"입장권|ticket|투어|tour|치첸|chichen| cenote|セノーテ|세노테", "치첸이차 614MXN(온라인 550), 세노테 투어 1,200~1,800MXN. 공식 사이트 예약이 현장보다 쌉니다.", "Chichén Itzá 614 MXN (550 online); cenote tours 1,200–1,800. Online saves 15%."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "호텔 스파 1,500MXN+, 시내 600~900. 해변 마사지 400~600.", "Hotel spas 1,500+ MXN, downtown 600–900; beach massage 400–600."),
    (r"맥주|beer|술|alcohol", "슈퍼 맥주 25~35MXN, 바 60~90. 호텔 미니바 3배.", "Supermarket beer 25–35 MXN, bars 60–90; hotel minibars triple it."),
]

# ---------------------------------------------------------------- Delhi
RULES["delhi"] = [
    (r"카레|curry|버터치킨|butter ?chicken|탄두리|tandoori|비리아니|biryani|차트|chaat", "관광지(카나트 플레이스) 2배. 로컬 식당 150~300루피, 관광지 600+. 호텔 레스토랑 1,200+.", "Connaught Place doubles it; local diners 150–300 rupees versus 600+ tourist. Hotel restaurants 1,200+."),
    (r"차이|chai|라씨|lassi|커피|coffee", "차이 10~20루피, 라씨 40~60. 관광지 100+. 길거리 차이는 끓인 것만.", "Chai 10–20 rupees, lassi 40–60; tourist spots 100+. Only drink street chai that is boiled."),
    (r"향신료|spice|기념품|souvenir|(?<![가-힣])차(?![가-힣])|(?<![A-Za-z])tea(?![A-Za-z])|카슈미르|pashmina", "정부 엠포리움(델리 하트)이 정찰·정품. 카나트 플레이스 상점은 흥정. '카슈미르 양모' 사기는 흔합니다.", "Government emporiums (Delhi Haat) are fixed-price and genuine; Connaught Place shops bargain. 'Kashmiri pashmina' scams are common."),
    (r"교통|택시|taxi|우버|uber|올라|ola|공항|airport|지하철|metro", "공항→시내 에어포트 익스프레스 60루피(20분), 우버 400~600. 지하철 1일권 150루피. 공항 택시 호객 2배.", "Airport to town: Airport Express 60 rupees (20 min), Uber 400–600. A metro day pass is 150. Airport touts double it."),
    (r"입장권|ticket|투어|tour|타지|taj|아그라|agra|붉은요새|red ?fort", "타지마할 1,300루피(외국인) — 온라인 예약. 아그라 당일 투어 3,000~5,000루피, 기차가 편합니다.", "Taj Mahal 1,300 rupees for foreigners — book online. Agra day tours 3,000–5,000; the train is easier."),
    (r"물|water|생수", "생수 20루피. 수돗물·얼음 금지, 호텔 물만.", "Bottled water 20 rupees; avoid tap water and ice except at hotels."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b|아유르베다|ayurveda", "60분 1,500~2,500루피, 호텔 5,000+. 아유르베다 정식 센터는 예약제.", "60 minutes 1,500–2,500 rupees, hotels 5,000+; proper Ayurveda centres take bookings."),
]

# ---------------------------------------------------------------- Lisbon
RULES["lisbon"] = [
    (r"파스텔|pastel|나타|nata|디저트|dessert", "파스텔 드 나타 1.5~2유로, 관광지 3.5. 동네 파스타리아가 절반. 시나몬 추가는 무료.", "Pastel de nata €1.5–2, €3.5 tourist; neighbourhood pastelarias are half. Cinnamon is free."),
    (r"해산물|seafood|바칼라우|bacalhau|정어리|sardine|문어|octopus", "관광지(알파마) 25유로+, 동네 식당 12~18. 점심 '프라투 두 디아'가 30% 쌉니다.", "Alfama tourist spots €25+; neighbourhood restaurants €12–18. The prato do dia at lunch is 30% less."),
    (r"커피|coffee|비카|bica|에스프레소", "비카(에스프레소) 0.8~1.2유로. 관광지 2.5. 서서 마시면 기본가.", "A bica is €0.8–1.2, €2.5 in tourist spots; standing at the counter gets the base price."),
    (r"교통|지하철|metro|트램|tram|버스|bus|공항|airport|택시|taxi", "공항→시내 지하철 2유로(20분), 택시 12~18유로. 비바 비아지 24시간권 6.8유로. 28번 트램은 소매치기 주의.", "Airport to town: metro €2 (20 min), taxi €12–18. A 24-hour Viva Viagem pass is €6.8; watch for pickpockets on tram 28."),
    (r"기념품|souvenir|정어리|sardine|코르크|cork|자석", "관광지 상점 2배. 국립 코르크 상점·시장이 정찰. 정어리 통조림은 슈퍼가 절반.", "Tourist shops double it; cork shops and markets are fixed. Supermarket sardine tins are half."),
    (r"입장권|ticket|투어|tour|제로니무스|jeronimos|벨렝|belem|신트라|sintra", "제로니무스 수도원 18유로, 신트라 페냐궁 20유로 — 온라인 예약 필수. 신트라 기차 4.8유로 왕복.", "Jerónimos €18, Pena Palace €20 — book online. Sintra return train €4.8."),
    (r"마사지|massage|(?<![가-힣])스파|(?<![a-z])spa\b", "60분 50~70유로, 관광지 90+.", "€50–70 an hour, €90+ tourist."),
]

# ---------------------------------------------------------------- Amsterdam handled above; Turkey done; add Seoul done.
# ---------------------------------------------------------------- fallback (never used silently: build reports coverage)

def pick(text, slug):
    for pat, ko, en in RULES.get(slug, []):
        try:
            if __import__("re").search(pat, text, __import__("re").I):
                return [ko, en]
        except Exception:
            continue
    return None

# ---------------------------------------------------------------- city defaults
# For items the rules above did not name: still point at the local place where the
# category is cheapest, never a generic "shop around".
DEFAULTS = {
 "bangkok": {"fruit": ["과일은 숙소 근처 노점이나 Big C·맥스밸류에서. 관광지 노점만 2배입니다.", "Fruit: buy at a stall near your hotel or Big C/MaxValu; only sightseeing stalls double it."],
             "dining": ["로컬 식당·푸드코트(터미널21 피어21)가 정찰제로 안전합니다.", "Local restaurants and food courts like Pier 21 at Terminal 21 are fixed-price and safe."],
             "gift": ["짜뚜짝 주말시장이 최저가, 공항은 2배입니다.", "Chatuchak weekend market is cheapest; the airport is double."],
             "ticket": ["공식 매표소 정가, 온라인 투어는 20~30% 쌉니다.", "Official counters are fixed price; online tours run 20–30% less."]},
 "tokyo": {"fruit": ["과일은 슈퍼(이토요카도·세이유)나 백화점 지하. 관광지 과일 가게는 2배.", "Fruit: supermarkets (Ito-Yokado, Seiyu) or department-store basements; tourist fruit stands double it."],
           "dining": ["역 앞 체인(요시노야·마루가메)이 400~700엔 정찰로 안전합니다.", "Station chains (Yoshinoya, Marugame) are fixed at ¥400–700."],
           "gift": ["돈키호테·슈퍼가 최저가, 공항 면세는 1.2~1.5배.", "Don Quijote and supermarkets are cheapest; the airport runs 1.2–1.5×."],
           "ticket": ["공식 사이트 온라인 예약이 현장보다 200~300엔 쌉니다.", "Official online tickets are ¥200–300 under the gate."]},
 "osaka": {"fruit": ["과일은 타마데이·라이프 슈퍼. 구로몬시장은 관광가(2배).", "Fruit: Tamade or Life supermarkets; Kuromon market is tourist-priced (2×)."],
           "dining": ["우메다·난바 지하 식당가가 관광지보다 30% 쌉니다.", "Umeda and Namba basement dining run 30% under tourist strips."],
           "gift": ["신사이바시 스지 상점가가 도톤보리보다 20~30% 쌉니다.", "Shinsaibashi-suji shops are 20–30% under Dotonbori."],
           "ticket": ["온라인 사전권이 현장보다 500~1,000엔 쌉니다.", "Online tickets are ¥500–1,000 under the gate."]},
 "fukuoka": {"fruit": ["과일은 산큐·맥스밸류 슈퍼. 텐진 노점은 1.5배.", "Fruit: Sunkyu or MaxValu supermarkets; Tenjin stalls run 1.5×."],
             "dining": ["하카타역 지하·텐진 식당가가 관광지보다 20~30% 쌉니다.", "Hakata Station basement and Tenjin dining are 20–30% under tourist spots."],
             "gift": ["하카타역 데이토스·이와타야가 정찰. 공항 1.2배.", "Deitos at Hakata Station and Iwata-ya are fixed price; airport 1.2×."],
             "ticket": ["온라인 예약이 버스 직판보다 10~20% 쌉니다.", "Online booking is 10–20% under counter bus tickets."]},
 "seoul": {"fruit": ["과일은 이마트·롯데마트가 편의점보다 30~40% 쌉니다.", "Fruit: E-Mart and Lotte Mart are 30–40% under convenience stores."],
           "dining": ["동네 식당이 관광지보다 20~30% 쌉니다. 시장 먹거리(광장·통인)는 한 끼 5,000~9,000원.", "Neighbourhood diners run 20–30% under tourist spots; market food (Gwangjang, Tongin) is ₩5,000–9,000 a meal."],
           "gift": ["대형마트가 최저가, 공항 면세는 1.5배입니다.", "Hypermarkets are cheapest; the airport is 1.5×."],
           "ticket": ["공식 예매처·서울패스가 현장보다 유리합니다.", "Official booking and the Seoul pass beat the gate."]},
 "singapore": {"fruit": ["과일은 페어프라이스·콜드스토리지. 호커센터 과일은 20% 비쌉니다.", "Fruit: FairPrice or Cold Storage; hawker fruit runs 20% more."],
               "dining": ["호커센터(맥스웰·라우파삿)가 식당보다 40~60% 쌉니다.", "Hawker centres (Maxwell, Lau Pa Sat) are 40–60% under restaurants."],
               "gift": ["무스타파·야쿤이 관광지보다 30% 쌉니다.", "Mustafa and Ya Kun run 30% under tourist shops."],
               "ticket": ["클룩·공식 사이트가 현장보다 10~15% 쌉니다.", "Klook or official sites are 10–15% under the gate."]},
 "bali": {"fruit": ["과일은 파사르(우붓·바둥)에서. 관광지 미니마트 2배.", "Fruit: traditional markets (Ubud, Badung); tourist minimarts double it."],
          "dining": ["와룽(로컬 식당)이 관광지 레스토랑의 절반입니다.", "Warungs cost half of tourist restaurants."],
          "gift": ["우붓·수까와티 시장이 최저가 — 흥정 필수.", "Ubud and Sukawati markets are cheapest — bargain hard."],
          "ticket": ["온라인 투어가 20% 싸고 기사·픽업이 포함됩니다.", "Online tours are 20% less with driver and pickup included."]},
 "da-nang": {"fruit": ["과일은 한시장·꼰시장이 로컬가. 호이안 노점은 2배.", "Fruit: Han and Con markets are local-priced; Hoi An stalls double it."],
             "dining": ["시내 하이쩌우 로컬 식당이 미케비치보다 30% 쌉니다.", "Hai Chau local diners are 30% under My Khe."],
             "gift": ["한시장이 최저가(흥정), 공항은 2배.", "Han market is cheapest if you bargain; the airport is double."],
             "ticket": ["온라인 예약이 15~20% 싸고 픽업이 확실합니다.", "Online booking is 15–20% less with reliable pickup."]},
 "hanoi": {"fruit": ["과일은 동쑤언 시장. 관광지 노점은 2배.", "Fruit: Dong Xuan market; tourist stalls double it."],
           "dining": ["구시가지 로컬 식당이 호안끼엠 앞보다 40% 쌉니다.", "Old Quarter local diners are 40% under Hoan Kiem frontage."],
           "gift": ["동쑤언 시장·항가이 거리가 최저가.", "Dong Xuan market and Hang Gai are cheapest."],
           "ticket": ["온라인 투어가 10~15% 싸고 픽업이 포함됩니다.", "Online tours are 10–15% less with pickup."]},
 "ho-chi-minh": {"fruit": ["과일은 안동·빈탄 시장이 벤탄보다 30% 쌉니다.", "Fruit: An Dong and Binh Thanh markets are 30% under Ben Thanh."],
                 "dining": ["3·5군 로컬 식당이 1군보다 40% 쌉니다.", "District 3 and 5 local diners are 40% under District 1."],
                 "gift": ["벤탄시장은 흥정, 안동시장이 정찰에 가깝습니다.", "Bargain at Ben Thanh; An Dong is closer to fixed price."],
                 "ticket": ["온라인 투어가 20% 싸고 픽업이 포함됩니다.", "Online tours are 20% less with pickup."]},
 "nha-trang": {"fruit": ["과일은 쩌담 시장. 해변 노점은 2배.", "Fruit: Xom Moi market; beach stalls double it."],
               "dining": ["시내 로컬 식당이 쩐푸 해변보다 40% 쌉니다.", "Inner-district diners are 40% under Tran Phu beachfront."],
               "gift": ["쩌담 시장이 최저가, 공항은 2배.", "Xom Moi market is cheapest; airport double."],
               "ticket": ["온라인 15% 싸고 장비 포함을 확인하세요.", "Online is 15% less — confirm gear is included."]},
 "phuket": {"fruit": ["과일은 사쿠·카론 시장. 해변 노점 2배.", "Fruit: Sakhu and Karon markets; beach stalls double it."],
            "dining": ["야시장(나카·카론)이 해변 식당보다 40% 쌉니다.", "Night markets (Naka, Karon) are 40% under beach restaurants."],
            "gift": ["나카 야시장·올드타운이 최저가, 리조트 상점 2~3배.", "Naka market and Old Town are cheapest; resort shops 2–3×."],
            "ticket": ["온라인 투어가 20% 싸고 픽업이 포함됩니다.", "Online tours are 20% less with pickup."]},
 "taipei": {"fruit": ["과일은 난먼·둥먼 전통시장이 야시장보다 20% 쌉니다.", "Fruit: Nanmen and Dongmen markets are 20% under night markets."],
            "dining": ["야시장·로컬 식당이 관광지보다 30% 쌉니다.", "Night markets and local diners are 30% under tourist spots."],
            "gift": ["치아더·이지팡 정찰, 관광지 노점 2배.", "Chia Te and EasyPang are fixed; tourist stalls double it."],
            "ticket": ["현장 매표소 정가, 온라인 예약이 10~15% 쌉니다.", "Fixed at the gate; online booking saves 10–15%."]},
 "paris": {"fruit": ["과일은 모노프리·프랑프리, 시장(알리그르)이 신선합니다.", "Fruit: Monoprix or Franprix; Aligre market is freshest."],
           "dining": ["점심 포뮬 코스가 저녁보다 30~40% 쌉니다.", "The lunch formule is 30–40% under dinner."],
           "gift": ["박물관 샵이 정찰·품질 좋음, 에펠 노점은 1~3유로.", "Museum shops are fixed and better made; Eiffel stalls €1–3."],
           "ticket": ["공식 사이트 예약 필수 — 현장 줄 1시간+.", "Book on the official site; gate queues run an hour."]},
 "barcelona": {"fruit": ["과일은 메르카도나 마트가 보케리아의 반값.", "Fruit: Mercadona is half of La Boqueria."],
               "dining": ["점심 메누 델 디아(12~16유로)가 저녁보다 30% 쌉니다.", "The menú del día at lunch (€12–16) is 30% under dinner."],
               "gift": ["고딕지구 상점·산트 안토니 시장이 정찰.", "Gothic Quarter shops and Sant Antoni market are fixed price."],
               "ticket": ["사그라다 26유로·구엘 18유로 모두 온라인 필수(매진 잦음).", "Sagrada Família €26 and Park Güell €18 are both effectively online-only and sell out."]},
 "amsterdam": {"fruit": ["과일은 알버트 하인·알버트 카위프 시장.", "Fruit: Albert Heijn or Albert Cuyp market."],
               "dining": ["브라운 카페·스트리트 푸드가 관광지 광장보다 30% 쌉니다.", "Brown cafes and street food are 30% under tourist squares."],
               "gift": ["알버트 카위프 시장이 30% 쌉니다.", "Albert Cuyp market is 30% cheaper."],
               "ticket": ["온라인 시간 지정 예약이 필수입니다.", "Timed online booking is effectively required."]},
 "london": {"fruit": ["과일은 테스코·세인즈버리 로컬.", "Fruit: Tesco or Sainsbury's Local."],
            "dining": ["펍 런치 스페셜이 저녁보다 30% 쌉니다.", "Pub lunch specials are 30% under dinner."],
            "gift": ["슈퍼 티백이 기념품 티의 1/3 가격입니다.", "Supermarket tea bags cost a third of gift-shop tea."],
            "ticket": ["공식 사이트 온라인이 현장보다 10% 쌉니다. 인기 명소는 시간 지정 예약.", "Official online tickets run about 10% under the gate; popular sights use timed slots."]},
 "rome": {"fruit": ["과일은 코프(Coop)·코나드(Conad) 슈퍼, 캄포 데 피오리는 관광가.", "Fruit: Coop or Conad supermarkets; Campo de' Fiori is tourist-priced."],
          "dining": ["트라스테베레가 콜로세오 앞보다 30% 쌉니다(코페르토 별도).", "Trastevere is 30% under the Colosseum area, with coperto extra."],
          "gift": ["슈퍼가 올리브오일·파스타 반값.", "Supermarkets halve olive oil and pasta."],
          "ticket": ["공식 사이트 예약 필수 — 현장 줄 2시간.", "Book on the official site; walk-up queues run two hours."]},
 "prague": {"fruit": ["과일은 알버트·빌라 슈퍼.", "Fruit: Albert or Billa supermarkets."],
            "dining": ["주지코프·라들리체 펍이 구시가지의 절반.", "Žižkov and Radlice pubs are half of Old Town."],
            "gift": ["하벨 시장이 관광지 상점보다 30% 쌉니다.", "Havel market is 30% under tourist shops."],
            "ticket": ["온라인 투어가 20% 쌉니다.", "Online tours are 20% less."]},
 "budapest": {"fruit": ["과일은 그레이트 마켓 1층·알디.", "Fruit: Great Market Hall ground floor or Aldi."],
              "dining": ["유지부더·7구 로컬 식당이 관광지보다 30% 쌉니다.", "Újlipótváros and District 7 diners are 30% under tourist areas."],
              "gift": ["중앙시장 1층이 최저가, 바치 거리는 2배.", "Great Market Hall ground floor is cheapest; Váci utca doubles it."],
              "ticket": ["공식 사이트 온라인 예약이 현장보다 쌉니다.", "Booking on the official site beats the gate."]},
 "istanbul": {"fruit": ["과일은 카드쾨이 시장·현지 과일가게. 관광지 2배.", "Fruit: Kadıköy market and local greengrocers; tourist areas double it."],
              "dining": ["카라쾨이·카드쾨이 로컬 식당이 술탄아흐메트의 절반.", "Karaköy and Kadıköy locals are half of Sultanahmet."],
              "gift": ["이집션 바자르가 그랜드바자르보다 20% 쌉니다(흥정).", "Spice Bazaar is 20% under the Grand Bazaar, and you still bargain."],
              "ticket": ["온라인 예약이 줄을 줄입니다.", "Online booking cuts the queue."]},
 "dubai": {"fruit": ["과일은 카라마·데이라 시장, 몰은 2배.", "Fruit: Karama and Deira markets; malls double it."],
           "dining": ["카라마·데이라 로컬 식당이 몰 푸드코트보다 쌉니다.", "Karama and Deira locals undercut mall food courts."],
           "gift": ["골드·스파이스 수크가 몰보다 30% 쌉니다.", "Gold and Spice souks are 30% under malls."],
           "ticket": ["온라인 예약이 15% 쌉니다.", "Online booking saves 15%."]},
 "marrakech": {"fruit": ["과일은 메디나 시장(수크)이 광장보다 30% 쌉니다.", "Fruit: medina souk is 30% under the square."],
               "dining": ["메디나 골목 로컬 식당이 제마 엘 프나의 절반.", "Medina back-street eateries are half of Jemaa el-Fna."],
               "gift": ["수크에서 첫 값의 30~40%부터 흥정.", "In the souks, open at 30–40% of the ask."],
               "ticket": ["공식 창구가 정찰 — 리야드를 통한 예약이 픽업·가이드까지 안전합니다.", "Official counters are fixed price; booking through your riad adds pickup and a guide safely."]},
 "cairo": {"fruit": ["과일은 로컬 과일가게, 관광지 2배.", "Fruit: local greengrocers; tourist spots double it."],
           "dining": ["코샤리·풀 체인이 관광지 식당의 1/3.", "Koshari and foul chains cost a third of tourist restaurants."],
           "gift": ["칸 엘 칼릴리는 첫 값의 30%부터 흥정.", "At Khan el-Khalili, open at 30% of the ask."],
           "ticket": ["공식 매표소 카드 결제 가능, 가이드는 별도.", "Official ticket offices take cards; guides are separate."]},
 "new-york": {"fruit": ["과일은 트레이더 조·알디, 편의점은 2.5배.", "Fruit: Trader Joe's or Aldi; convenience stores cost 2.5×."],
              "dining": ["동네 델리·푸드트럭이 타임스스퀘어의 절반.", "Neighbourhood delis and food trucks are half of Times Square."],
              "gift": ["박물관 샵·동네 약국이 관광지보다 30% 쌉니다.", "Museum shops and neighbourhood pharmacies are 30% under souvenir stores."],
              "ticket": ["온라인 10% 쌉니다.", "Online tickets are 10% less."]},
 "cancun": {"fruit": ["과일은 메르카도 28이 호텔존의 1/3.", "Fruit: Mercado 28 is a third of the hotel zone."],
            "dining": ["시내 타케리아가 호텔존의 1/3.", "Downtown taquerías cost a third of the hotel zone."],
            "gift": ["메르카도 23·28이 호텔존 상점의 절반.", "Mercados 23 and 28 are half of hotel-zone shops."],
            "ticket": ["공식 포털(visitax.gob.mx) 사전 납부를 권장합니다. 온라인 10% 절약.", "Pay in advance at the official portal (visitax.gob.mx); online saves 10%."]},
 "delhi": {"fruit": ["과일은 로컬 과일가게, 호텔 3배.", "Fruit: local fruit carts; hotels triple it."],
           "dining": ["로컬 식당이 카나트 플레이스의 절반.", "Local diners are half of Connaught Place."],
           "gift": ["정부 엠포리움(델리 하트)이 정찰·정품.", "Government emporiums (Delhi Haat) are fixed and genuine."],
           "ticket": ["온라인 예약이 줄을 줄입니다.", "Online booking cuts the queue."]},
 "lisbon": {"fruit": ["과일은 핑고 도세·콘티넨테 슈퍼.", "Fruit: Pingo Doce or Continente."],
            "dining": ["동네 식당이 알파마 관광지의 절반.", "Neighbourhood restaurants are half of Alfama tourist spots."],
            "gift": ["시장·코르크 상점이 정찰, 관광지 2배.", "Markets and cork shops are fixed price; tourist shops double it."],
            "ticket": ["온라인 예약 필수(페냐궁·제로니무스).", "Book online for Pena and Jerónimos."]},
}

# ---------------------------------------------------------------- snack + grocery
# The street-food / deli bucket: a fruit line on a chicken skewer was the v7.2 bug.
# These are the neighbourhood places where the same snack is cheapest.
SNACK = {
 "bangkok": ["노점·야시장이 관광지 식당보다 30~50% 쌉니다. 터미널21 피어21 푸드코트는 쿠폰제 정찰이라 초행자에게 안전합니다.", "Street stalls and night markets run 30–50% under tourist restaurants; the Pier 21 food court at Terminal 21 is coupon-based and fixed-price."],
 "tokyo": ["야키토리·타코야키는 노점보다 상점가(아메요코 등)가 20~30% 쌉니다. 편의점 도시락이 가장 저렴합니다.", "Yakitori and takoyaki are 20–30% cheaper in shopping streets (Ameyoko) than at stalls; convenience-store bento is cheapest."],
 "osaka": ["도톤보리 노점은 관광 프리미엄입니다. 신세카이·우메다 지하가 30% 쌉니다.", "Dotonbori stalls carry a tourist premium; Shinsekai and Umeda basements are 30% less."],
 "fukuoka": ["야타이는 하카타·텐진 강변 노점. 관광지 식당보다 20~30% 쌉니다.", "Yatai are the riverside stalls in Hakata and Tenjin, 20–30% under tourist restaurants."],
 "seoul": ["광장시장·통인시장이 명동 노점보다 30% 쌉니다.", "Gwangjang and Tongin markets are 30% under Myeongdong stalls."],
 "singapore": ["호커센터(맥스웰·라우파삿)가 관광지 식당보다 40~60% 쌉니다.", "Hawker centres (Maxwell, Lau Pa Sat) are 40–60% under tourist restaurants."],
 "bali": ["와룽(로컬 식당) 노점이 관광지의 절반. 현지인이 줄 선 집이 기준입니다.", "Warung stalls cost half of tourist spots; queue where locals queue."],
 "phuket": ["야시장(나카·카론)이 해변 식당보다 30~50% 쌉니다.", "Night markets (Naka, Karon) are 30–50% under beach restaurants."],
 "da-nang": ["한시장·꼰시장 푸드코트가 미케비치 관광지의 절반입니다.", "The Han and Con market food courts cost half of My Khe tourist spots."],
 "hanoi": ["골목 노점이 관광지 식당의 절반. 30,000~50,000동대가 기준입니다.", "Back-street stalls cost half of tourist restaurants, around 30,000–50,000 dong."],
 "ho-chi-minh": ["동네 골목 식당이 벤탄시장 푸드코트보다 30% 쌉니다.", "Neighbourhood eateries are 30% under the Ben Thanh food court."],
 "nha-trang": ["야시장·시내 식당이 쩐푸 해변보다 30~40% 쌉니다.", "The night market and inner-district diners are 30–40% under Tran Phu beachfront."],
 "taipei": ["야시장(닝샤·스린)이 관광지 식당보다 30~50% 쌉니다.", "Night markets (Ningxia, Shilin) are 30–50% under tourist restaurants."],
 "cairo": ["코샤리·풀 체인이 관광지 식당의 1/3. 노점은 5~15파운드대입니다.", "Koshary and foul chains cost a third of tourist restaurants; stalls run 5–15 pounds."],
 "istanbul": ["카드쾨이·카라쾨이 노점이 술탄아흐메트의 절반입니다.", "Kadıköy and Karaköy stalls cost half of Sultanahmet."],
 "dubai": ["카라마·데이라 로컬 식당이 몰 푸드코트보다 30~50% 쌉니다.", "Karama and Deira local restaurants are 30–50% under mall food courts."],
 "marrakech": ["제마 엘 프나 노점은 관광가. 메디나 골목 식당이 절반입니다.", "Jemaa el-Fna stalls are tourist-priced; medina back-street eateries are half."],
 "barcelona": ["보케리아 안쪽·그라시아 동네 바가 람블라스의 절반입니다.", "Inside the Boqueria and Gràcia neighbourhood bars cost half of Las Ramblas."],
 "paris": ["동네 제과점·마르셰가 관광지 카페보다 30% 쌉니다.", "Neighbourhood bakeries and markets are 30% under tourist cafes."],
 "rome": ["트라스테베레·테스타치오가 콜로세오 앞보다 30% 쌉니다(코페르토 별도).", "Trastevere and Testaccio run 30% under the Colosseum area, with coperto extra."],
 "lisbon": ["동네 식당(타스카)이 알파마 관광지의 절반입니다.", "Neighbourhood tascas cost half of Alfama tourist spots."],
 "london": ["보로 마켓·동네 칩숍이 관광지보다 30% 쌉니다.", "Borough Market and neighbourhood chippies are 30% under tourist spots."],
 "amsterdam": ["알버트 카위프 시장·동네 스낵바가 다운타운보다 30% 쌉니다.", "Albert Cuyp market and neighbourhood snack bars are 30% under downtown."],
 "prague": ["주지코프·라들리치나 동네 펍이 구시가지의 절반입니다.", "Žižkov and Rådlicka pubs cost half of Old Town."],
 "budapest": ["유지부더·7구 로컬 식당이 관광지보다 30% 쌉니다.", "Újlipótváros and District 7 diners are 30% under tourist areas."],
 "new-york": ["동네 델리·푸드트럭이 타임스스퀘어의 절반입니다.", "Neighbourhood delis and food trucks cost half of Times Square."],
 "cancun": ["시내 타케리아가 호텔존의 1/3입니다.", "Downtown taquerias cost a third of the hotel zone."],
}
GENERIC_MARKET = ["관광지 상점보다 시장 안쪽·동네 마트가 20~30% 쌉니다.", "Markets and neighbourhood groceries run 20–30% under tourist shops."]

GOODS_RE = re.compile(r"치즈|올리브|하몽|살루미|피클|명란|건어물|원두|잼|건망고|건과|건해산물|통조림|cheese|olive|salami|pickle|roe\b|beans?\b|jam|dried", re.I)

FRUIT_RE = re.compile(r"망고|바나나|두리안|리치|람부탄|망고스틴|파파야|수박|파인애플|오렌지|사과|포도|딸기|복숭아|자두|귤|레몬|라임|석류|무화과|대추|코코넛|구아바|용과|잭프루트|잭푸룻|포멜로|사이우아|로즈애플|패션프룻|아보카도|키위|멜론|샤인머스캣|참외|자몽|롱안|스타프루트|카람볼라|타마린드|살락|mango|banana|durian|lychee|rambutan|mangosteen|papaya|watermelon|pineapple|orange|apple|grape|strawberry|peach|plum|pomegranate|fig\b|dates?\b|coconut|guava|dragon ?fruit|jack ?fruit|pomelo|rose ?apple|passion ?fruit|avocado|kiwi|melon|shinemuscat|longan|star ?fruit|tamarind|salak|fruit\b", re.I)
COOKED_RE = re.compile(r"아이스크림|빙수|주스|스무디|셰이크|잼|건망고|말랭이|칩\b|쿠키|케이크|파이\b|빵|아이스|젤라토|푸딩|커피|녹차|홍차|맥주|비어|와인|칵테일|구이|튀김|볶음|면\b|국수|밥\b|죽\b|전\b|떡|순대|김밥|꼬치|사테|만두|샌드위치|버거|피자|랩\b|토스트|핫도그|호떡|붕어빵|어묵|타코|세비체|케밥|샤와르마|비리야니|탈리|도사|카레|수프|스프|찌개|볶이|무침|절임|피클|치즈|올리브|하몽|살루미|소시지|베이컨|계란|달걀|오믈렛|아이스|컵밥|명란|건어물|누가|마수|로티|카놈|꽈배기|오뎅|부타만|도라야키|타이야키|크레페|와플|추로스|츄로스|서예|&#|ice ?cream|shaved|juice|smoothie|shake|jam|dried|cookie|cake|pie\b|bread|gelato|pudding|coffee|tea\b|beer|wine|cocktail|grill|fried|stir|noodle|rice\b|porridge|pancake|skewer|satay|dumpling|sandwich|burger|pizza|wrap\b|toast|hot ?dog|fish ?cake|taco|ceviche|kebab|shawarma|biryani|thali|dosa|curry|soup|stew|pickle|cheese|olive|ham\b|salami|sausage|bacon|egg|omelette|omelet", re.I)


# ---------------------------------------------------------------- topic guard
# A rule that matched a name is still wrong if the tip talks about another product:
# a ramen line on an airport taxi, a fruit line on a dessert, a souvenir line with
# haggling on a museum ticket. The guard sends those back to the category default.
GUARDS = [
    (re.compile(r"과일은|과일:|Fruit:", re.I),
     re.compile(r"망고|바나나|두리안|리치|람부탄|망고스틴|파파야|수박|파인애플|오렌지|사과|포도|딸기|복숭아|자두|귤|레몬|라임|석류|무화과|대추|코코넛|구아바|용과|잭프루트|포멜로|아보카도|키위|멜론|샤인머스캣|자몽|롱안|fruit|mango|banana|durian|lychee|rambutan|mangosteen|papaya|watermelon|pineapple|orange|apple|grape|strawberry|peach|plum|coconut|guava|pomelo|avocado|kiwi|melon|longan", re.I)),
    (re.compile(r"라멘|ramen|돈코쓰|tonkotsu", re.I),
     re.compile(r"라멘|ramen|돈코쓰|tonkotsu|츠케멘|tsukemen", re.I)),
    (re.compile(r"쌀국수|(?<![가-힣])포 자|Pho Gia|포보|pho bo|pho ga", re.I),
     re.compile(r"쌀국수|pho|퍼|포보|국수|noodle|면|분", re.I)),
    (re.compile(r"미술관|박물관|museum|gallery|의사당|parliament|수도원|monastery|전망대|observatory", re.I),
     re.compile(r"미술관|박물관|museum|gallery|의사당|parliament|수도원|monastery|전망대|observatory|타워|tower|전망|sky|미라클|가든|garden|궁|palace|성|castle", re.I)),
    (re.compile(r"^(?:공항|airport|\b[A-Z]{3}\b\s*(?:→|to))", re.I),
     re.compile(r"공항|airport|나리타|하네다|인천|김포|수완나품|돈므앙|노이바이|깜란|타오위안|창이|응우라라이|스키폴|히드로|엘프라트|다빈치|아타튀르크|JFK|라과디아|뉴어크|\b(?:IST|SAW|DXB|BKK|DMK|HKT|DPS|SGN|HAN|CXR|DAD|SIN|TPE|NRT|HND|KIX|ITM|FUK|ICN|GMP|CDG|ORY|BCN|LHR|LGW|FCO|CIA|LIS|PRG|BUD|AMS|LGA|EWR|CUN|DEL|CAI|RAK)\b|공항철도|공항버스", re.I)),
    (re.compile(r"센토|온천|spa\b|사우나", re.I),
     re.compile(r"온천|센토|spa|사우나|목욕|hot ?spring|bath", re.I)),
    (re.compile(r"케이블카|곤돌라|cable car|gondola", re.I),
     re.compile(r"케이블카|곤돌라|cable|gondola|로프웨이", re.I)),
    (re.compile(r"수상인형극|water puppet", re.I),
     re.compile(r"수상인형극|water puppet|인형극|puppet", re.I)),
    (re.compile(r"기모노|kimono|다도|tea ceremony", re.I),
     re.compile(r"기모노|kimono|다도|tea ceremony|유카타|yukata", re.I)),
    (re.compile(r"(?:흥정|bargain)[^.]*(?:시장|수크|souk|bazaar|market)|(?:시장|수크|souk|bazaar|market)[^.]*(?:흥정|bargain)", re.I),
     None),   # a market-bargaining line belongs to gift rows, not to a ticket or a bowl of noodles
    # a convenience-store line is for water, snacks and drinks — not for produce
    (re.compile(r"7-Eleven이|7-Eleven (is|sells)|편의점 컵커피|편의점 (도시락|오니기리|맥주|생수|컵|과자)", re.I),
     re.compile(r"생수|물\b|맥주|beer|과자|snack|라면|컵|도시락|bento|오니기리|onigiri|우유|milk|아이스|ice|초콜릿|chocolate|음료|drink|커피|coffee", re.I)),
]

# A handful of rows where the generic bucket is still the wrong shop or the wrong
# price. Keyed by (city, item id) so a rename elsewhere cannot move them.
OVERRIDE = {
    # Bangkok 2026-12 rows whose "공항" name would otherwise attract the airport-taxi tip
    ("bangkok", "bkk-new-040"): ["공항–숙소 짐 배송은 300~550밧, 접수 마감 뒤엔 당일 도착이 어렵습니다. 호텔 프런트 수령 가능 여부를 예약 전에 확인하세요.", "Airport-to-hotel bag delivery runs 300–550 baht and cannot make same-day after the cutoff; confirm hotel front-desk receipt before booking."],
    ("bangkok", "bkk-new-064"): ["패스트트랙은 1,200~2,800밧, 공식 라운지 업체(예: AOT) 예약이 가장 안전합니다. 출국 3시간 전 여유를 두세요.", "Fast-track service runs 1,200–2,800 baht; book an official operator (AOT) rather than a lobby tout, and arrive three hours before departure."],
    ("bangkok", "bkk-new-068"): ["BTS는 역 발권기에서 17~62밧 정찰, 공항철도 ARL은 별도 45밧입니다. 라빗 카드는 BTS·MRT를 함께 쓰지 못하니 주의하세요.", "BTS fares are a posted 17–62 baht at station machines and the Airport Rail Link is 45 baht separately; the Rabbit card does not cover the MRT."],
    ("bangkok", "bkk-new-077"): ["시내 공항버스·셔틀은 노선별 30~150밧 정찰입니다. 막차 시각과 짐 적재 크기를 정류장 안내판에서 확인하세요.", "City airport buses and shuttles are a posted 30–150 baht by route; check the last departure and luggage allowance on the stop sign."],
    ("fukuoka", "fukuoka-c043"): ["텐진·하카타 백화점 대여점 3,000~6,000엔, 반납 시간 확인. 다자이후 관광지 대여는 6,000엔+.", "Department-store rental in Tenjin and Hakata is ¥3,000–6,000 with a return time; Dazaifu tourist rentals start at ¥6,000."],
    ("fukuoka", "fukuoka-c044"): ["하카타·텐진 다도 교실 2,500~5,000엔(1시간). 관광지 체험은 2배.", "Tea-ceremony classes in Hakata and Tenjin are ¥2,500–5,000 an hour; tourist experiences double it."],
    ("fukuoka", "fuk-ohori"): ["오호리 공원 보트장에서 직접 1,000~1,500엔(30분). 주말은 30분 대기.", "Rent at the Ohori Park boathouse for ¥1,000–1,500 per 30 minutes; weekends queue about 30 minutes."],
    ("fukuoka", "fukuoka-fuk-umenohana"): ["다자이후 매화원 300엔, 2월 개화. 텐만구 본전 입장은 무료.", "The Dazaifu plum garden is ¥300 and blooms in February; Tenmangu itself is free."],
    ("fukuoka", "fukuoka-c049"): ["유후인 버스 투어 5,000~7,000엔. 하카타역 버스터미널 발, 온라인 예약이 10~20% 쌉니다.", "Yufuin bus tours run ¥5,000–7,000 from the Hakata bus terminal; online booking is 10–20% less."],
    ("fukuoka", "fukuoka-fuk-yufuin"): ["유후인 당일 버스 3,000~3,500엔, 하카타역 버스터미널 발. 좌석 지정은 현장 발권.", "The Yufuin day bus is ¥3,000–3,500 from the Hakata bus terminal; seats are sold on the day."],
    ("fukuoka", "fukuoka-fuk-marinewor"): ["마린월드 2,500엔, 온라인 2,300엔. 하카타역 버스 30분.", "Marine World is ¥2,500 (2,300 online), 30 minutes by bus from Hakata."],
    ("fukuoka", "fukuoka-c050"): ["팀랩 2,400엔 — 시간 지정 온라인 예약이 필수.", "TeamLab is ¥2,400; a timed online booking is required."],
    ("hanoi", "han-waterpuppet"): ["탕롱 수상인형극장 매표소 정찰가 150,000~200,000동. 1시간 전 매표, 온라인 대행은 수수료가 붙습니다.", "Thang Long theatre sells at the counter for VND 150,000–200,000; buy an hour ahead, and agent sites add a fee."],
    ("hanoi", "hanoi-c045"): ["항박·항마 상점가의 포스터 전문점이 정찰. 관광지 노점은 2배.", "Poster shops on Hang Bac and Hang Ma are fixed price; tourist stalls double it."],
    ("marrakech", "marrakech-c032"): ["자르댕 마조렐 150MAD(공식), 야간 200. 온라인 시간 지정이 필수입니다.", "Jardin Majorelle is 150 MAD official and 200 for the night slot; a timed online ticket is required."],
    ("bali", "bali-c022"): ["우붓·아융강 래프팅은 투어사 직판 350,000~650,000루피아. 호텔 데스크는 2배.", "Rafting on the Ayung is IDR 350,000–650,000 direct from operators; hotel desks double it."],
    ("bali", "bali-c084"): ["우붓 요가 스튜디오 1회 150,000~300,000루피아, 5회권이 20% 쌉니다.", "Ubud yoga drop-ins are IDR 150,000–300,000; a five-class pass saves 20%."],
    ("amsterdam", "amsterdam-c053"): ["GVB 1시간권 3.4유로, 24시간권 9유로. 컨택리스 카드로 개찰구 통과.", "GVB is €3.4 for an hour and €9 for a day; tap a contactless card at the gate."],
    ("amsterdam", "amsterdam-c051"): ["자전거 투어 2시간 25~35유로, 헬멧 포함. 시내 렌탈은 1일 12~18유로.", "A two-hour bike tour is €25–35 with helmet; shop rental is €12–18 a day."],
    ("budapest", "budapest-daypass"): ["24시간권 2,500HUF, 72시간권 5,500HUF. BKK 자동판매기·앱 구매.", "A 24-hour pass is 2,500 HUF and 72 hours 5,500; buy at BKK machines or in the app."],
    ("lisbon", "lisbon-c055"): ["24시간권 6.8유로, 비바 비아지 카드 0.5유로 별도. 지하철·트램·페리 공용.", "A 24-hour pass is €6.8 plus a €0.5 Viva Viagem card; it covers metro, tram and ferries."],
    ("cancun", "cancun-short2"): ["시내 2km 100~200MXN, 호텔존은 정찰제. 우버·디디가 택시보다 30% 쌉니다.", "Two kilometres downtown is 100–200 MXN; the hotel zone is fixed-rate. Uber and DiDi run 30% under taxis."],
    ("ho-chi-minh", "ho-chi-minh-c058"): ["수상버스 1A 노선 15,000동, 벤탄→투티엠 30분. 오후 10시 전 막차.", "Water bus 1A costs 15,000 dong, Ben Thanh to Thu Thiem in 30 minutes, last boat before 22:00."],
    ("istanbul", "istanbul-c031"): ["보스포루스 페리 1회 20~35TL(이스탄불카르트). 관광 유람선은 300~500TL.", "A commuter ferry is 20–35 TL on an Istanbulkart; tourist cruises run 300–500 TL."],
    ("tokyo", "tokyo-tyo-skyliner"): ["스카이라이너 2,570엔(41분), 나리타 익스프레스 3,250엔. 온라인 할인권이 200엔 쌉니다.", "Skyliner is ¥2,570 (41 min) and the N'EX ¥3,250; online discount tickets save about ¥200."],
    ("taipei", "taipei-c047"): ["공항 유심 5일 300~600대만달러, 시내 통신사 매장이 100대만달러 쌉니다. eSIM은 도착 전 설치.", "Airport SIMs run NT$300–600 for five days; carrier shops in town are NT$100 cheaper, and an eSIM can be installed before you fly."],
    ("taipei", "taipei-c055"): ["타이베이 동물원 100대만달러(정찰). 입장권은 현장·이지카드 모두 같습니다.", "Taipei Zoo is NT$100 flat, at the gate or by EasyCard."],
    ("taipei", "taipei-c058"): ["예류 지질공원 120대만달러 정찰. 버스 1815로 1시간 30분.", "Yehliu geopark is NT$120 flat; bus 1815 takes about 90 minutes."],
    ("taipei", "tpe-palace"): ["국립고궁박물원 350대만달러, 온라인 예약으로 입장 줄을 줄입니다.", "National Palace Museum is NT$350; booking online cuts the entry queue."],
    ("taipei", "tpe-101"): ["타이베이101 전망대 600대만달러, 온라인 550. 일몰 시간대는 2주 전 예약.", "Taipei 101 observatory is NT$600 (550 online); book the sunset slot two weeks ahead."],
    ("taipei", "taipei-tpe-maokong"): ["마오콩 곤돌라 120대만달러 정찰, 월요일 정기 점검 휴무. 수요일 오전이 한산.", "Maokong gondola is NT$120 flat and closes Mondays for maintenance; Wednesday mornings are quiet."],
    ("taipei", "taipei-c059"): ["핑시 천등 200~400대만달러, 4면 색상별 가격. 기차역 앞 상점이 정찰.", "Pingxi sky lanterns cost NT$200–400 by the number of sides; shops by the station are fixed price."],
    ("taipei", "taipei-tpe-shifen"): ["스펀 천등 250대만달러(4면). 철길 상점은 정찰, 사진 대행은 별도.", "Shifen lanterns are NT$250 for four sides; track-side shops are fixed price, photo help extra."],
    ("taipei", "tpe-hotspring"): ["베이터우 개인탕 1시간 500~900대만달러, 주말 1,200. 현장 결제가 대개 쌉니다.", "Beitou private baths are NT$500–900 an hour and 1,200 at weekends; paying on site is usually cheaper."],
    ("taipei", "taipei-tpe-beitou"): ["베이터우 공립 온천 200~400대만달러(개인탕은 별도). 수건 대여 50대만달러.", "Beitou's public baths are NT$200–400 with private tubs extra; towel rental NT$50."],
    ("taipei", "taipei-c066"): ["발마사지 60분 600~900대만달러, 시먼딩은 1,200+. 주택가 상점이 30% 쌉니다.", "Foot massage is NT$600–900 an hour, NT$1,200+ in Ximending; residential shops are 30% cheaper."],
    ("taipei", "tpe-massage"): ["마사지 60분 600~1,000대만달러, 호텔 스파는 1,500+. 주택가 상점이 30% 쌉니다.", "Massage is NT$600–1,000 an hour and 1,500+ in hotel spas; neighbourhood shops are 30% cheaper."],
    ("taipei", "taipei-c067"): ["차 체험 500~1,200대만달러, 마오콩 찻집은 1인 300대만달러부터. 예약이 확실합니다.", "Tea ceremonies run NT$500–1,200; Maokong teahouses start at NT$300 a head, and booking is safer."],
    ("taipei", "taipei-c068"): ["야시장 먹방 투어 800~1,500대만달러 — 혼자 다니면 300대만달러면 충분합니다.", "Night-market food tours cost NT$800–1,500, while eating your own way costs about NT$300."],
    ("rome", "rome-72h"): ["72시간권 18유로, 48시간권 12.5유로. 첫 탑승 때 개시, ATAC 앱·자판기 구매.", "A 72-hour pass is €18 and 48 hours €12.5; it starts at first validation — buy in the ATAC app or machines."],
    ("rome", "rome-c038"): ["48시간권 12.5유로, 24시간권 7유로. 첫 탑승 때 개시됩니다.", "A 48-hour pass is €12.5 and 24 hours €7; it starts at first validation."],
    ("rome", "rome-rome-atac"): ["100분권 1.5유로, 지하철 1회 포함. 자판기·탭 결제 모두 같은 값.", "A 100-minute ticket is €1.5 and includes one metro ride; machines and tap-to-pay charge the same."],
    ("budapest", "budapest-c063"): ["다뉴브 페리(11·12번) 1회 750HUF, BKK 승차권과 별도. 야경은 19시 이후.", "The Danube ferry (lines 11 and 12) is 750 HUF a ride, separate from BKK tickets; go after 19:00 for the lights."],
    ("da-nang", "dad-hoian-bus"): ["다낭→호이안 셔틀 60,000~120,000동, 다낭 버스터미널 발. 그랩 300,000동대.", "The Da Nang–Hoi An shuttle is VND 60,000–120,000 from the Da Nang bus station; Grab runs about 300,000."],
    ("delhi", "delhi-c066"): ["2S 기차 뉴델리→아그라 400~700루피, IRCTC 온라인 예약. 당일 표는 매진이 잦습니다.", "A 2S train from New Delhi to Agra is 400–700 rupees, booked on IRCTC; same-day seats often sell out."],
    ("lisbon", "lisbon-c050"): ["24시간권 6.8유로 + 비바 비아지 카드 0.5유로. 지하철·트램·페리 공용.", "A 24-hour pass is €6.8 plus a €0.5 Viva Viagem card, covering metro, tram and ferries."],
    ("lisbon", "lisbon-c054"): ["리스본→신트라 기차 왕복 4.8유로(40분), 로시우역 발. 신트라 시내 버스 434번 별도.", "Lisbon to Sintra is €4.8 return (40 min) from Rossio; Sintra bus 434 is separate."],
    ("taipei", "taipei-c061"): ["타이베이 관광패스 1일 150대만달러부터(3일 700). MRT·버스 무제한, 야시장 할인 없음.", "The Taipei tourist pass starts at NT$150 for one day (700 for three), with unlimited MRT and buses."],
    ("ho-chi-minh", "ho-chi-minh-c059"): ["수상버스 1A 노선 15,000동, 벤탄→투티엠 30분. 오후 10시 전 막차.", "Water bus 1A costs 15,000 dong, Ben Thanh to Thu Thiem in 30 minutes, last boat before 22:00."],
    ("seoul", "sel-myeongdong"): ["명동 노점 스테이크 8,000~12,000원. 값은 조리 전에 확인하고, 관광지 노점은 시장보다 2배입니다.", "Myeongdong street steak runs ₩8,000–12,000; agree the price before cooking, and tourist stalls are double the market."],
    ("marrakech", "marrakech-c043"): ["마차 30분 100~150MAD, 타기 전 총액과 코스(메디나·오아시스)를 합의.", "A 30-minute calèche is 100–150 MAD; agree the total and the route (medina or oasis) first."],
    ("cancun", "cancun-c017"): ["슈퍼 세르베사 20~30MXN, 바 40~70. 호텔 미니바는 3배.", "Supermarket beer is 20–30 MXN and a bar 40–70; hotel minibars triple it."],
    ("cancun", "cancun-c054"): ["아구아 프레스카 20~30MXN, 시장 주스 가게가 가장 쌉니다.", "Agua fresca is 20–30 MXN, cheapest at market juice stands."],
    ("london", "lon-eye"): ["런던아이 33파운드, 온라인 29. 시간 지정 예약이 줄을 줄입니다.", "The London Eye is £33, or £29 online; a timed slot cuts the queue."],
    ("budapest", "budapest-c026"): ["국회의사당 투어 12,000HUF(EU 6,000) — 온라인 예약 필수, 여권 지참.", "Parliament tours are 12,000 HUF (6,000 for EU) — book online and bring a passport."],
    ("lisbon", "lisbon-lis-sintra"): ["페냐궁 20유로, 무어인 성 8유로 — 온라인 시간 지정. 신트라 기차 왕복 5.5유로.", "Pena Palace is €20 and the Moorish Castle €8, both timed online; the Sintra train is €5.5 return."],
    ("tokyo", "tokyo-c069"): ["하코네 프리패스는 오다큐 역 창구·공식 사이트 정찰. 신주쿠발 로망스카는 별도 예약.", "The Hakone Free Pass is fixed price at Odakyu counters and online; the Romancecar from Shinjuku is booked separately."],
}


def _fits(tip, name, cat):
    txt = tip[0] + " " + tip[1]
    for clue, ok in GUARDS:
        if clue.search(txt):
            if ok is None:
                if cat != "gift" and not (cat == "ticket" and re.search(r"투어|tour|사파리|safari", name, re.I)):
                    return False
            elif not ok.search(name):
                return False
    return True


# A local ride/transit line for every city: without it a transport row that the
# airport rules do not fit would carry no advice at all.
TAXI = {
 "bangkok": ["그랩·볼트가 정찰이고 미터 택시는 35밧 시작. BTS·MRT는 17~62밧, 교통카드는 라빗카드.", "Grab and Bolt are fixed price; meter taxis start at 35 baht. BTS/MRT rides are 17–62 baht on a Rabbit card."],
 "tokyo": ["스이카·파스모 한 장이면 지하철·버스·편의점 결제까지. 택시 기본 500엔, 심야 20% 할증.", "One Suica or PASMO covers subways, buses and stores; taxi flagfall ¥500 with a 20% late-night surcharge."],
 "osaka": ["오사카 주유패스 1일 3,500엔은 지하철 4회 이상이면 이득. 택시 기본 680엔.", "The Osaka Amazing Pass at ¥3,500 pays off after four subway rides; taxi flagfall is ¥680."],
 "fukuoka": ["지하철 1일권 640엔은 3회부터 이득. 하야카켄 카드로 지하철·버스 공용.", "The ¥640 subway day pass pays off after three rides; the Hayakaken card covers subway and bus."],
 "seoul": ["티머니 한 장으로 지하철·버스 환승 할인. 택시 기본 4,800원, 심야 할증 20~40%.", "One T-money card gives the transfer discount across subway and bus; taxi flagfall ₩4,800 with a 20–40% late-night surcharge."],
 "singapore": ["컨택리스 카드로 MRT·버스 바로 탑승. 관광패스 1일 17S$, 3일 35S$.", "Tap a contactless card on the MRT and buses; the tourist pass is S$17 for one day and S$35 for three."],
 "bali": ["그랩·고젝이 정찰이고 호객의 절반. 스쿠터는 70,000~120,000루피아/일, 국제면허 필수.", "Grab and Gojek are fixed and half of touts; scooters cost IDR 70,000–120,000 a day with an international licence."],
 "phuket": ["툭툭은 파통 안에서 200밧부터, 그랩이 30% 쌉니다. 공항버스 100~170밧.", "Tuk-tuks start at 200 baht around Patong and Grab is 30% less; the airport bus is 100–170 baht."],
 "da-nang": ["그랩이 정찰이고 미터 택시보다 20% 쌉니다. 그랩바이크 20,000~30,000동.", "Grab is fixed and 20% under metered taxis; GrabBike runs VND 20,000–30,000."],
 "hanoi": ["그랩이 정찰이고 공항버스 86번은 45,000동. 시내버스 7,000동.", "Grab is fixed price, bus 86 to the airport is 45,000 dong, and city buses cost 7,000."],
 "ho-chi-minh": ["그랩이 정찰, 109번 버스 20,000동. 수상버스 1A는 15,000동.", "Grab is fixed price, bus 109 costs 20,000 dong and water bus 1A 15,000."],
 "nha-trang": ["그랩이 정찰이고 공항 셔틀 65,000동. 시내버스 8,000동.", "Grab is fixed price, the airport shuttle is 65,000 dong and city buses 8,000."],
 "taipei": ["이지카드 100대만달러 보증금 + 충전, MRT 25~65대만달러. 택시 기본 85.", "An EasyCard is NT$100 deposit plus top-up; MRT rides are NT$25–65 and taxi flagfall NT$85."],
 "cairo": ["우버·케림이 정찰, 지하철 8~15 EGP. 택시는 미터 요구.", "Uber and Careem are fixed price, the metro is 8–15 EGP, and in taxis insist on the meter."],
 "dubai": ["Nol 카드 25AED(잔액 포함)로 메트로·버스·트램. 메트로 1회 3~8AED.", "A Nol card is 25 AED including credit and covers metro, bus and tram; metro rides are 3–8 AED."],
 "istanbul": ["이스탄불카르트로 지하철·트램·페리 1회 20~35TL. 앱 택시가 미터와 비슷합니다.", "An Istanbulkart covers metro, tram and ferry at 20–35 TL a ride; app taxis track the meter."],
 "marrakech": ["쁘띠택시 20~40MAD, 타기 전 합의. 시내버스 4~6MAD.", "Petit taxis are 20–40 MAD, agreed before you ride; city buses 4–6 MAD."],
 "barcelona": ["T-casual 10회권 12.55유로, Hola BCN 48시간 17유로. 택시 기본 2.5유로.", "A T-casual 10-ride card is €12.55 and Hola BCN 48 hours €17; taxi flagfall €2.5."],
 "paris": ["나비고 이지 1일 12유로, t+ 10장 17.35유로. 택시 기본 4.4유로.", "Navigo Easy is €12 a day and ten t+ tickets €17.35; taxi flagfall €4.4."],
 "rome": ["100분권 1.5유로, 24시간권 7유로. 택시 기본 3.5유로, 공항 정액 별도.", "A 100-minute ticket is €1.5 and 24 hours €7; taxi flagfall €3.5, with airport flat fares separate."],
 "lisbon": ["비바 비아지 카드 0.5유로 + 24시간권 6.8유로. 트램 28번은 같은 승차권.", "A Viva Viagem card costs €0.5 and a 24-hour pass €6.8; tram 28 uses the same ticket."],
 "london": ["컨택리스 카드로 지하철·버스, 하루 상한이 자동 적용. 1회 3파운드.", "Tap a contactless card on the Tube and buses with the daily cap applied automatically; a ride is £3."],
 "amsterdam": ["GVB 1시간권 3.4유로, 24시간권 9유로. 컨택리스 카드로 개찰구 통과.", "GVB is €3.4 for an hour and €9 for a day; tap a contactless card at the gate."],
 "prague": ["30분권 39CZK, 24시간권 150CZK, 72시간권 350CZK. 앱·자판기 구매.", "A 30-minute ticket is 39 CZK, 24 hours 150 and 72 hours 350; buy in the app or machines."],
 "budapest": ["24시간권 2,500HUF, 72시간권 5,500HUF. BKK 앱·자판기 구매.", "A 24-hour pass is 2,500 HUF and 72 hours 5,500; buy in the BKK app or machines."],
 "new-york": ["OMNY 컨택리스로 지하철·버스 3달러, 주간 상한 34달러. 에어트레인은 별도 8.75달러.", "Tap OMNY for a $3 subway or bus ride with a $34 weekly cap; the AirTrain is $8.75 extra."],
 "cancun": ["시내버스 12~20MXN, 호텔존 택시는 정찰제. 우버·디디가 30% 쌉니다.", "City buses are 12–20 MXN and hotel-zone taxis charge fixed rates; Uber and DiDi run 30% less."],
 "delhi": ["델리 메트로 10~60루피, 공항 익스프레스 60루피. 우버·올라가 정찰.", "Delhi Metro rides are 10–60 rupees and the Airport Express 60; Uber and Ola are fixed price."],
}


def pick(text, slug, cat=None):
    """Specific rule first, then the bucket that actually matches the item."""
    import re as _re
    iid = text.get("id") if isinstance(text, dict) else None
    if isinstance(text, dict):
        name = text.get("n", ["", ""])
        text = (name[0] if name else "") + " " + (name[1] if len(name) > 1 else "")
    if _re.search(r"짐 보관|locker|라운지|lounge|보관함", text, _re.I):
        return None          # a locker has no "where to buy" cheaper — the box would be noise
    if iid and (slug, iid) in OVERRIDE:
        return list(OVERRIDE[(slug, iid)])
    out = None
    for pat, ko, en in RULES.get(slug, []):
        try:
            if _re.search(pat, text, _re.I) and _fits([ko, en], text, cat) and _cat_ok([ko, en], cat, text):
                out = [ko, en]
                break
        except Exception:
            continue
    d = DEFAULTS.get(slug, {})
    prepared = bool(COOKED_RE.search(text))
    is_fruit = bool(FRUIT_RE.search(text)) and not prepared
    if cat == "fruit":
        if out is None or _re.search(r"과일|fruit", out[0] + " " + out[1], _re.I):
            if is_fruit and d.get("fruit"):
                out = list(d["fruit"])
            elif prepared:
                out = list(d["snack"]) if d.get("snack") else (list(SNACK[slug]) if slug in SNACK else list(GENERIC_MARKET))
            elif out is None:
                out = list(GENERIC_MARKET)
    elif out is None and cat and d.get(cat):
        out = list(d[cat])
    if out is None and cat == "taxi" and slug in TAXI:
        out = list(TAXI[slug])
    # a fruit line never belongs on a cooked dish or a non-fruit good
    if out and _re.search(r"과일|fruit", out[0] + " " + out[1], _re.I) and not is_fruit:
        out = list(d["snack"]) if d.get("snack") else (list(SNACK[slug]) if slug in SNACK else list(GENERIC_MARKET))
    return out


TRANSIT_TIP = __import__("re").compile(r"스이카|파스모|IC카드|교통카드|지하철|전철|환승|Suica|PASMO|\bMRT\b|metro|subway|이지카드|EasyCard|승차", __import__("re").I)
CONV_TIP = __import__("re").compile(r"편의점|convenience store|7-Eleven|세븐일레븐", __import__("re").I)


def _cat_ok(tip, cat, name=""):
    """A subway/IC-card line is only for a ride row; elsewhere it is a copy-paste defect."""
    if cat != "taxi" and tip and TRANSIT_TIP.search(tip[0] + " " + tip[1]):
        return False
    if cat not in ("taxi", "mart", "dining", "fruit") and tip and CONV_TIP.search(tip[0] + " " + tip[1]):
        return False
    if cat == "fruit" and tip and CONV_TIP.search(tip[0] + " " + tip[1]) and not __import__("re").search(
            r"생수|\bwater\b|맥주|beer|과자|snack|라면|컵|우유|milk|아이스|ice|초콜릿|chocolate|음료|drink|커피|coffee", name, __import__("re").I):
        return False
    return True


def specific(text, slug, cat=None):
    """Only a named rule/override — no category default.

    The build prefers this, then the row's own curated tip, then pick()'s default, so a
    hand-written line is never replaced by the same generic sentence 40 times.
    """
    import re as _re
    iid = text.get("id") if isinstance(text, dict) else None
    if isinstance(text, dict):
        name = text.get("n", ["", ""])
        text = (name[0] if name else "") + " " + (name[1] if len(name) > 1 else "")
    if _re.search(r"짐 보관|locker|라운지|lounge|보관함", text, _re.I):
        return None
    if iid and (slug, iid) in OVERRIDE:
        return list(OVERRIDE[(slug, iid)])
    for pat, ko, en in RULES.get(slug, []):
        try:
            if _re.search(pat, text, _re.I) and _fits([ko, en], text, cat) and _cat_ok([ko, en], cat, text):
                return [ko, en]
        except Exception:
            continue
    return None
