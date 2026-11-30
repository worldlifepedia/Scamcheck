# ScamCheck 수요 조사 — 여행자는 무엇을 궁금해하고, 현장에서 무엇이 필요한가

조사일 2026-11-30 · 대상 `https://worldlifepedia.github.io/Scamcheck/` (v1.0, 18개 도시) · v1.1 설계 입력용
추가 지시 반영: ① 사람들이 구체적으로 무엇을 묻는가 ② 현장에서 필요한 기능 ③ 다국어(EN/KO 우선, JA/ES 확장) + 언어 자동 제안

---

## 0. 한 줄 결론

수요는 "도시별 관광지 물가 목록"이 아니라 **"지금 이 순간 이 금액·이 상황이 정상인가"라는 판단**에 몰려 있다. 검색어는 거의 전부 `how much is a taxi from X airport to Y`, `<city> scams to avoid`, `should I pay in USD or local currency`처럼 **상황·경로·결제 순간** 단위로 들어오고, 지금 ScamCheck의 18개 도시 구성은 **한국인 실제 목적지 1~3위(후쿠오카·다낭·나트랑)를 빼고 영어권 배낭여행 도시를 넣은 상태**다. v1.1의 승부처는 ① 색인되는 정적 도시·품목 페이지 ② 공항 루트 요금 판정 ③ DCC(원화 결제) 계산 ④ 오프라인 ⑤ 다국어다.

---

## 1. 조사 방법 (재현 가능)

| 채널 | 무엇을 봤나 | 규모/기간 | 산출물 |
|---|---|---|---|
| Google 자동완성 (EN, gl=us) | 질문 문형, 도시별 `scam`·`taxi`·`expensive` 완성어 | 100+ 시드 × 60개 도시 | `_research/suggest.json`, `suggest2.json` |
| Google 자동완성 (KO, gl=kr) | 한국어 여행자 문형 | 46개 시드 | `suggest.json`, `suggest3.json` |
| Google 실검색 SERP | People Also Ask, 연관검색어, AI Overview, 상위 경쟁 페이지 | 방콕·카이로 공항 택시, `site:` 색인 확인 | 본문 인용 |
| Reddit (PullPush 아카이브 API) | 서브레딧별 `q=scam` 상위 글·댓글 수, DCC 스레드 | 2025-01-01~2026-11, 8개 서브레딧 | 3장 표 |
| 웹 검색·원문 | Numbeo/BudgetYourTrip 불만, 칸쿤 Visitax, 마라케시 택시 단속, 푸켓 요금 사례 | 2026 | 6~7장 |
| 경쟁 사이트 | SpendSanity 사이트맵 1,383 URL 구조 분석 | 2026-11-30 | 7장 |
| 한국인 목적지 통계 | 스카이스캐너 2026 상반기 검색 점유, 아고다 재방문 순위 | 2026 상반기 | 5장 |

한계: 자동완성은 **검색량 순위가 아니라 "그 검색어가 존재한다"는 신호**다. PullPush 글 수는 삭제·수집 누락이 있을 수 있어 **서브레딧 간 상대 비교**로만 쓴다. 스카이스캐너/아고다는 검색·예약 데이터이지 입국자 수가 아니다.

---

## 2. 핵심 발견 5

1. **질문의 단위는 "도시"가 아니라 "경로"와 "순간"이다.** 영어 자동완성은 거의 모든 도시에서 `how much is a taxi in <city>` → `how much is a taxi from <city> airport to <지역>`으로 이어진다(방콕·하노이·호치민·타이베이·리스본·부다페스트·프라하·마라케시·메데시나…). 도시 단위 평균가만 있으면 이 수요를 못 받는다.
2. **"이거 사기인가"의 절반은 결제 화면에서 발생한다.** 스페인·멕시코·포르투에서 DCC(원화/달러 결제) 강요가 반복 보고되고, 한국어 검색에는 `해외 결제 원화 차단`, `해외 카드 원화 결제` 클러스터가 형성돼 있다. 지금 ScamCheck에는 DCC 개념 자체가 없다.
3. **한국어 시장과 현재 도시 목록이 어긋난다.** 2026 상반기 한국인 항공권 검색 1위 후쿠오카(14.2%), 6위 다낭(5.7%), 7위 나트랑(5.3%) — 셋 다 미포함. 반면 뉴욕·런던·파리·암스테르담은 한국어 검색에서 `공항 택시 요금` 수요가 상대적으로 얇다.
4. **경쟁자는 이미 "국가/도시/품목" 정적 URL 1,383개로 색인을 깔았다(SpendSanity).** 반면 우리 사이트는 **구글·네이버 모두 `site:` 결과 0건** — JS 단일 페이지라 색인 자체가 안 된다. 애드센스 이전에 유입이 0인 구조다.
5. **AI Overview가 단순 가격 질문을 이미 먹고 있다.** "방콕 공항 택시"·"카이로 공항 택시" 모두 AI가 즉답(300–500 THB / $12–22)을 제시한다. 남는 자리는 ①판정·계산 같은 **도구** ②오프라인 ③최신 제보 ④AI가 잘 못하는 한국어/일본어 롱테일에 있다.

---

## 3. 사람들이 실제로 치는 검색어 (실측 문자열)

### 3-1. 영어 — 가격·요금
- `how much is a taxi in <도시>` (거의 모든 도시에서 성립)
- `how much is a taxi from suvarnabhumi airport to ...` / `how much is a taxi from hanoi airport to old quarter` / `how much is a taxi from cairo airport to giza` / `how much is a taxi from cancun airport to hotel zone` / `how much is a taxi from cdg to paris`
- `how much is a 20 minute taxi in <도시>` — 마라케시·프라하·부다페스트·암스테르담·석가포르·이스탄불 등에서 반복 → **시간/거리 기반 추정 수요**
- `how much is a taxi in <도시> per km`, `taxi price per km`
- `how much is a beer in thailand / prague / vietnam`, `how much is a coffee in japan / vietnam / korea`
- `is <도시> expensive`, `is <도시> expensive for tourists`
- `cheapest way from airport to <도시>`, `airport transfer price comparison`

### 3-2. 영어 — 사기·바가지
- `bangkok scams to avoid`, `bali scams to avoid`, `phuket scams to watch out for`, `vietnam scams to avoid`, `morocco scam city`, `prague scam city`
- `hanoi airport taxi scam`, `hanoi airport grab scam`, `cancun taxi scam`, `mexico city airport taxi scam`, `istanbul taxi scams`, `prague taxi scams`, `budapest taxi scams`, `lisbon taxi scam`, `dubrovnik taxi scam`, `marrakech taxi scam`
- `phuket jetski scam`, `tulum gas station scam`, `rome bracelet scam`, `barcelona bird poop scam`, `istanbul shoe shine scam`, `prague ham scam`, `shanghai teahouse scam`, `visitax cancun scam`
- `avoid scams in egypt`, `avoid scams in vietnam`, `how to avoid scams in morocco`
- `is grab safe in <도시>`, `bolt or grab in thailand/bangkok/phuket`

### 3-3. 영어 — 결제·현금
- `should i pay in usd or euro`, `should i pay in euros or dollars on credit card`, `should i pay in yen or usd`
- `dynamic currency conversion fees / atm / example`
- `atm fee abroad`, `card payment abroad`

### 3-4. 한국어 — 지금 비어 있는 수요
- `해외 결제 원화 차단`, `해외 카드 원화 결제 차단` (삼성·현대·신한 등 카드사별로 완성) → **DCC 차단 방법 수요가 명확**
- `그랩 요금 계산기`, `베트남 택시비 계산기`, `일본 택시비 계산기`, `태국 택시비`, `베트남 다낭 택시비` → **계산기** 수요
- `공항 택시 요금` → `파리 공항 택시 요금`, `로마 공항 택시 요금`, `바르셀로나 공항 택시 요금`, `후쿠오카 공항 택시 요금`
- `다낭 바가지`, `나트랑 바가지`, `세부 바가지`, `발리 바가지`, `오사카 바가지`, `후쿠오카 바가지`, `도쿄 바가지`, `그랩 바가지`, `택시 바가지`
- `현지 물가` → 베트남·태국·필리핀·일본·대만·중국
- `여행 경비 계산 어플/사이트`, `이심 가격 비교`, `공항 환전 수수료`, `소매치기 방지 가방`

> 해석: 한국어 사용자는 "바가지"보다 **"물가 / 택시비 / 계산기"**로 검색한다. KO 페이지의 제목·H1은 `바가지`보다 `택시비·물가·요금`을 앞세우는 편이 유입에 맞다(단, 본문에는 두 단어 모두).

### 3-5. Google PAA(People Also Ask) 실측
- 방콕 공항 택시: "Is it cheaper to book a taxi in advance or at the airport?" / "How much is a Grab from Bangkok Airport to city?" / "Is a taxi expensive in Bangkok?" / "Which taxi is cheaper in Bangkok?"
- 카이로 공항 택시: "How much is a taxi from Cairo Airport to city?" / "Is Uber or taxi cheaper in Cairo?" / "How expensive are taxis in Cairo?" / "How much is Uber from Cairo Airport to downtown?"
- 연관검색: `bangkok taxi fare calculator`, `taxi from Suvarnabhumi Airport to Bangkok price`, `cairo airport to pyramids uber cost`

→ PAA는 전부 **"얼마 + 뭐가 더 싼가 + 미리 예약이 나은가"** 3종이다. v1.1 페이지는 이 3문항에 숫자로 즉답하는 블록을 첫 화면 300자 안에 넣어야 한다.

---

## 4. 상황별로 사람들이 실제로 궁금해하는 것 (질문 지도)

Reddit 제목·본문·댓글에서 반복되는 질문을 "여행 단계"로 묶었다. 괄호는 실제 글.

**A. 출발 전 (예약·준비)**
1. 공항에서 시내까지 얼마가 정상인가, 미리 예약이 나은가 (PAA 3문항)
2. 택시 vs 그랩/볼트/우버 중 뭐가 싸고 안전한가 (`bolt or grab in thailand`, "Is Uber or taxi cheaper in Cairo?")
3. 공항 심/이심을 어디서 사야 하나 (`sim card at airport bali`, "Arrival card and eSIM scam")
4. 관광세·입장료를 공식 사이트에서 내야 하나 (`visitax cancun scam`, "What is the real Visitax price?")
5. 이 도시가 비싼 도시인가 (`is <city> expensive for tourists`)

**B. 도착 직후 (공항·택시 승강장)**
6. 호객이 부르는 값이 사기인가 ("Taxi scam at DMK airport", "How I Finally Escaped Cancun Airport Without Paying Scam Taxi Prices")
7. 미터를 켜라고 어떻게 말하나 (`compteur, s'il vous plaît`, "insist on the meter")
8. 짐·야간 할증이 정당한가 (마라케시: 합법 야간 50%, 그 이상은 불법)
9. 공항 와이파이·결제가 안 될 때 (카이로: SMS 인증 필요 → eSIM/현금)

**C. 이동 중 (택시·툭툭·기사)**
10. 이 거리 20분에 이 값이 맞나 (`how much is a 20 minute taxi in ...`)
11. 기사가 "미터 고장"이라고 한다 ("meter broken")
12. 목적지 대신 상점에 데려간다 (보석상·카펫·허브 상점 커미션)
13. "왕궁 오늘 문 닫았다"며 다른 곳으로 유도 ("the palace is closed today")
14. 그랩/볼트 기사가 취소하고 현금을 요구한다 ("Grab scam in Pattaya", "Bolt scam Bangla road")

**D. 시장·상점 (물건)**
15. 외국인 가격과 현지인 가격이 다른가 (2중 가격, "tourist price")
16. 100g 단위로 부르고 kg로 계산서를 주는 trick (터키 로쿰)
17. 무게·개수를 속이는가 (광장시장 정량)
18. 환전소에서 세다가 돈이 사라진다 ("SCAM ALERT in Bali – Please Read Before Exchanging Money", 댓글 164)
19. "0% 수수료" 환전이 실제로 더 손해인가

**E. 결제 순간 (카드·ATM)**
20. 단말기가 원화(달러)로 결제하자고 한다 — 눌러도 되나 (DCC, 바르셀로나 택시 $32→$47, 멕시코 5% 초과, 마데이라 영수증)
21. 내 카드에서 DCC를 아예 막을 수 있나 (`해외 결제 원화 차단`)
22. ATM 수수료·현지 은행 수수료는 얼마인가 (`atm fee abroad`)

**F. 티켓·투어**
23. 공식 사이트가 어디인가 (콜로세움 €18, 사그라다 €26, 루브르, Visitax `.gob.mx`)
24. 리셀·스킵더라인은 사기인가 ("리셀 €90·스킵라인 없음")
25. 투어 예약금만 받고 사라지는 업체 ("Got scammed by Park Royal Holidays")
26. "투어리스트 오피스"가 정부 기관인가 (델리 Connaught Place)

**G. 사기 당한 뒤**
27. 이거 사기였나 (판정 요청: "Was I scammed? Ao Nang taxi mafia")
28. 신고·환불이 되나 (마라케시 택시 번호 신고, 관광경찰)
29. 카드사에 이의제기(chargeback)가 되나

**H. 안전**
30. 이 구역·이 노선에서 소매치기를 어떻게 피하나 (`rome bracelet scam`, `barcelona bird poop scam`)
31. 가짜 경찰이 지갑을 검사하자고 한다
32. 밤에 이 동네가 안전한가 (`is <city> safe at night`)

---

## 5. 스캠·바가지 유형 Top 10 (빈도 근거 포함)

| # | 유형 | 대표 지역 | 실제 수법·숫자 | 근거 |
|---|---|---|---|---|
| 1 | 공항 택시 과청구·미터 거부 | 방콕·하노이·호치민·칸쿤·카이로·발리·프라하·이스탄불·로마·파리 | 방콕 미터 300–500 + 톨 50–75, 호객 1,000+ / 푸켓 공항 3,500밧 요구(정상 800밧, 환불 2,700) | r/ThailandTourism "Taxi scam at DMK airport"(48), r/mexicotravel 칸쿤 공항 스레드(댓글 73), Phuket 2026-11 보도 |
| 2 | 택시 카르텔(구역 고정요금) | 푸켓·코팡안·끄라비·칸쿤·툴룸 | 미터 없이 구역당 200–500밧/1,000–1,500페소, 앱 차량 승차 거부 | r/ThailandTourism "taximafia on Koh Phangan"(235/댓글 187) |
| 3 | 투어·툭툭 → 상점 커미션 | 방콕·델리·이스탄불·마라케시 | "20밧 투어"=보석상, "무료 가이드"=카펫/허브 상점 | 자동완성 `istanbul shoe shine scam`, `shanghai teahouse scam`; r/india_tourism "Elaborate TOURIST OFFICE SCAM in Connaught Place" |
| 4 | "오늘 문 닫았다" 유도 | 방콕 왕궁·델리 | 휴장 멘트 후 다른 투어로 유인 | r/ThailandTourism 상위권, 자동완성 `bangkok scams to avoid` |
| 5 | 환전 사기(세다가 사라짐·지폐 바꿔치기) | 발리·하노이·이스탄불 | 500k→20k 교체, "0% 수수료" 후 수수료 폭탄 | r/Bali "SCAM ALERT in Bali – Please Read Before Exchanging Money"(댓글 164) |
| 6 | 카드 DCC(원화·달러 결제) | 스페인·멕시코·포르투갈·튀르키예 | $32→$47, 5% 초과, 영수증에 "선택했다"고 허위 기재 | r/travel "The DCC scam in Barcelona"(48/댓글 75), "Mexico: getting frustrated with DCC"(댓글 36), Porto PSA |
| 7 | 렌터카·스쿠터·젯스키 파손 보증금 | 발리·푸켓·칸쿤·멕시코 | 반납 때 흠집 이유 보증금 차감, 젯스키 수리비 수백 달러 | 자동완성 `phuket jetski scam`, `tulum ...`, r/mexicotravel "4k USD for 10 days rental van?" |
| 8 | 티켓 리셀·가짜 공식 사이트 | 로마·바르셀로나·파리·칸쿤·방콕 | 콜로세움 €18→€90, Visitax 285페소→500~550, 가짜 QR | 칸쿤 주정부(2025-12): 가짜 20곳; 2026-11 공항 550페소 보도 |
| 9 | 식당 계산서 조작·커버차지 | 로마·파리·프라하·리스본·이스탄불 | 주문 안 한 빵·올리브(couvert), 테라스 값 3배, 메뉴판과 계산서 불일치 | r/Europetravel "Are there other YouTube channels like HONEST GUIDE...", 자동완성 `prague ham scam` |
| 10 | 인파 소매치기·가짜 경찰 | 로마·파리·바르셀로나·리스본·런던 | 문 닫힐 때 낚아채기, 새똥·케첩 작전, 청원서 클립보드, "지갑 검사" | r/Europetravel·r/travel 반복, 유럽 경찰 수법 명칭(la mancha, el tapón) |

차순위(10위 밖이지만 볼륨 큼): 야간 유흥 바 과청구·강제 팁(도쿄 가부키초, 방콕 나나, 서울), "walking ATM" 상시 접근·봉사료 요구(이집트·인도·모로코), 마사지 업셀(베트남·발리), 투어 예약금 먹튀, 도착카드·eSIM 사칭 사이트(태국), 택시 앱 기사 취소·현금 요구.

---

## 6. 도시 수요 — 현재 18개 진단과 추가 후보

### 6-1. 진단: 목록이 "영어권 배낭여행" 기준으로 짜여 있다

한국인 2026 상반기 항공권 검색 점유(스카이스캐너): 후쿠오카 14.2% · 제주 13.6% · 오사카 13.5% · 도쿄 13.0% · **다낭 5.7% · 나트랑 5.3%** · 타이베이 4.9% · 방콕 4.6% · 상하이 4.3%
아고다 2026 상반기 **한국인 재방문 1위 나트랑**, 이어 도쿄·다낭·후쿠오카·발리·오키나와·방콕·삿포로·푸꾸옥·타이베이

현재 18개에 있는 것: 방콕·도쿄·오사카·서울·발리·타이베이·싱가포르·하노이·로마·파리·바르셀로나·런던·암스테르담·프라하·리스본·이스탄불·뉴욕·두바이
**빠진 것: 후쿠오카·다낭·나트랑·푸꾸옥·삿포로·오키나와** — 한국어 사용자 상위권의 절반이 비어 있다.
반대로 뉴욕·런던·암스테르담·두바이는 영어권 수요 대비 한국어 수요가 얇다(자동완성에 `뉴욕 공항 택시 요금` 계열이 거의 없음).

### 6-2. Reddit `q=scam` 글 수 (2025-01~2026-11, 상한 100)

| 서브레딧 | 글 수 | 상위 글(점수/댓글) |
|---|---|---|
| r/travel | 100+ | "Is Egypt even worth it? …walking ATM" (1,834/273) · Croatia airport watch scam (400/353) · Morocco during Ramadan (316) · "After 6 nights in Istanbul" (190) |
| r/ThailandTourism | 100+ | taxi mafia Koh Phangan (235/187) · "Can I see your country's currency?" (220/180) · Nana Plaza forced tip (91/59) · DMK airport taxi (48) · Arrival card and eSIM scam (40) |
| r/Bali | 100+ | money exchange scam (43/164) · "Lempuyang is the most scam place" (38) · Pepito scam (33) |
| r/VietNam | 100+ | "The only true scam in Vietnam" (601/110) · massage scam (241/58) · "Scammed in Saigon" (185/67) |
| r/india_tourism | 100+ | Connaught Place tourist office scam (45/20) · "I'm an India guide. Here's the stuff that costs me money to tell you." (122/20) · tuk-tuk scam (38/51) |
| r/Europetravel | 77 | Honest Guide 대체 채널 질문(9/9) — "도시별 정직한 가격" 콘텐츠 수요의 직접 증거 |
| r/Egypt | 72 | "gets rid of the scammer culture" (59/20) · Hurghada/Luxor scams (48/80) · KFC/McDonald's scam (22/47) |
| r/JapanTravel | 66 | Kyoto Airbnb 사기(389/220) — 일본은 **거리 사기 볼륨이 낮고 숙소·결제 리스크가 중심** |
| r/mexicotravel | 29 | 칸쿤 공항 스캠 택시 탈출기(53/73) · Xochimilco 사기(40) · Cancún "conservation fee"(30) · TAPO 터미널 택시(11) |

해석:
- **사기 빈도 1군**: 태국·베트남·인도·발리·이집트·모로코·멕시코(칸쿤/툴룸) — 가격 판정 수요가 가장 두껍다.
- **가격 질문 1군, 사기 2군**: 일본(후쿠오카·오사카·도쿄) — "얼마가 정상"은 많지만 "사기"는 적다. → 일본 페이지는 `정가·교통패스·관광세` 중심.
- 유럽은 사기 글 수는 적지만 소매치기·DCC·커버차지가 결합돼 **결제·안전 기능** 수요가 크다.

### 6-3. v1.1 추가 도시 우선순위 (권고 10 + 차순위)

| 순위 | 도시 | 왜 | 우선 품목 | 언어 |
|---|---|---|---|---|
| 1 | **후쿠오카** | 한국인 검색 1위(14.2%), `후쿠오카 바가지`·`후쿠오카 공항 택시 요금` 자동완성. 현재 도쿄·오사카만 있음 | 하카타/텐진↔공항 택시·지하철, 야타이 값, 관광세 안내 | KO 먼저, 그다음 EN |
| 2 | **다낭(+호이안)** | 검색 6위(5.7%), `다낭 바가지`, `베트남 다낭 택시비`; 그랩·공항 픽업·호이안 셔틀 | 공항→미케/한강, 그랩 vs 택시, 호이안 왕복, 마사지 | KO 먼저 |
| 3 | **나트랑** | 재방문 1위, 검색 7위(5.3%), `나트랑 바가지` | 깜란 공항→시내, 스파·마사지, 야시장 | KO 먼저 |
| 4 | **호치민** | `ho chi minh airport taxi scam`, 벤탄시장·택시 미터 | 공항→1군, 벤탄시장, 그랩 vs 택시 | EN/KO |
| 5 | **푸켓** | `phuket jetski scam`·`taxi scam phuket`, 공항 3,500밧 사례 | 공항→파통/카타, 젯스키·스쿠터 보증금, 방라 로드 | EN/KO |
| 6 | **카이로(기자)** | r/travel 최고 반응(1,834), `cairo airport scams`, 피라미드·낙타 | 공항→시내/기자, 피라미드 입장·낙타, 우버 vs 택시 | EN 먼저 |
| 7 | **마라케시** | `marrakech scam city`, 공항 정가 70 vs 요구 400디르함(2023년 단속·면허 46건 정지) | 공항→메디나, 쁘띠택시 미터, 메디나 투어 | EN |
| 8 | **칸쿤(+툴룸)** | `cancun taxi scam`, Visitax 가짜 사이트 20곳 | 공항 셔틀·택시, Visitax(285페소), 식당 커버차지 | EN |
| 9 | **델리·아그라** | 인도 사기 글 100+, Connaught Place 오피스 사기 | 타지마할 입장(외국인/내국인), 투크투크, 기차표 | EN |
| 10 | **부다페스트** | `budapest taxi scams`, HUF 자릿수 혼동 | 공항→시내, 택시, 야간 보트 | EN |
| 차순위 | 치앙마이, 쿠알라룸푸르, 세부/보홀, 시엠립, 아테네·산토리니, 푸꾸옥, 사푸로(삿포로), 하바나, 쿠스코 | KR 검색·재방문 상위(푸꾸옥·삿포로), EN 사기 볼륨 | — | — |

> 18→28개로 늘리면 도시 페이지 28 + 품목 180~220개. 정적 생성 필수(7장).

---

## 7. 기존 서비스가 실패하는 지점 = 우리가 이길 자리

| 서비스 | 구조 | 유저 불만·약점 | 우리가 가져갈 것 |
|---|---|---|---|
| **Numbeo** | 도시 평균가(주거·장바구니) | "사용자 제보 미검증", "샘플 작음(나이로비 교통 3년간 29명)", "단위가 현지와 다름", 21개 리뷰 평균 2.9/5 | **관광객이 실제 마주치는 품목·경로·순간**, 검증일·출처 표기, 현지인/관광객 가격 분리 |
| **BudgetYourTrip** | 여행자 지출 평균(1일 단위) | "일일 예산"만 있고 품목 단가 없음, 오래된 데이터 인정, 제휴 링크 | **품목 단가 + 판정 게이지** |
| **SpendSanity** (직접 경쟁) | `/{국가}/{도시}/{품목}` 1,383 URL, 93도시, 127품목, 통화 선택, Airalo/Klook/Welcome Pickups 제휴, $2.99 가격표 판매 | 도시당 "18 price checks"로 얇음, 툴·판정 없음, 한국어 없음, 지역감·AI 문체 | **URL 구조는 검증된 정답** → 그대로 채택. 우리는 ①판정 도구 ②최신 제보 ③한/일 언어 ④DCC·오프라인으로 차별화 |
| **travelscams.org류** | 국가별 수법 목록 | 가격 숫자 없음, 갱신 낡음 | "수법 + 정상가 + 대응 문장" 3종 세트 |
| **Honest Guide(프라하 유튜브)** | 도시 1곳 정직 가격 | 도시가 1곳뿐, 영상·영어 | "도시별 Honest Guide" 수요가 실제로 있다(r/Europetravel 질문) → **도시 페이지가 그 역할** |
| **Google AI Overview** | 즉답 | 출처 불안, 내 카드·내 통화·지금 가격은 모름 | 계산기·판정·오프라인·최근 제보 |

**SERP 현실(방콕·카이로 공항 택시)**: 상위는 ①AI Overview ②공항 픽업 업체(welcomepickups, intui, sabairides, cairoairportride) ③Reddit/Tripadvisor ④SpendSanity. 즉 **"공식 요금 + 사기 수법 + 예약 대안"을 한 페이지에 담은 곳이 비어 있다.**

---

## 8. 현장에서 필요한 기능 — 수요 근거와 v1.1 우선순위

표기: **P0 = v1.1 필수**, P1 = 다음, P2 = 이후.

| 순위 | 기능 | 무엇을 하나 | 수요 근거 | 판정 |
|---|---|---|---|---|
| P0-1 | **공항 루트 판정** | 공항 선택 → 시내 주요 지구 선택 → 정상 범위·할증·톨 포함 총액 표시, 숫자 입력 시 판정 | 거의 모든 도시의 `how much is a taxi from X airport to Y`; PAA 1번 문항 | 필수 |
| P0-2 | **DCC 계산기 + 차단 안내** | 단말기 두 금액(현지 통화/원화) 입력 → 초과율·손해액 표시, "현지 통화로" 문장, 카드사별 원화결제 차단 경로 | Barcelona $32→$47, Mexico 5%, `해외 결제 원화 차단` 클러스터 | 필수 |
| P0-3 | **오프라인(PWA) + 여행 전 저장** | 도시 팩 다운로드, 비행기 모드에서 판정·요금표·문장 카드 사용 | 공항 와이파이 인증 실패(카이로), 로밍 전 도착 직후 사용 | 필수 |
| P0-4 | **정적 도시·품목 페이지** | 색인되는 URL, 페이지마다 요금표·FAQ·수법·출처 | `site:` 결과 0건(구글·네이버) | 필수(선행) |
| P0-5 | **다국어(EN/KO) + 언어 제안** | 언어 전환, 국가 선택 시 언어 추천, 언어별 URL·hreflang | 한국어 수요와 영어 수요가 문형·품목이 다름(3장) | 필수 |
| P1-1 | **"지금 이 상황" 체크리스트** | 5문항(미터 켰나/영수증/공식 창구/추가금 요구/안내문 밖 유도) → 사기 가능성·대응 1줄 | "Was I scammed?", "Is this a scam sign?" | 다음 |
| P1-2 | **거리·시간 기반 요금 추정** | km/분 입력 → 예상 요금(기본요금+구간단가+할증) | `how much is a 20 minute taxi in X`, `per km` | 다음 |
| P1-3 | **최근 제보 표시** | 도시·품목별 "최근 30일 N건, 중앙값" + 제보 | Numbeo 최대 약점(갱신·검증) | 다음 |
| P1-4 | **공식 사이트 검증 카드** | 티켓·관광세 공식 도메인과 정가, 가짜 사이트 특징 | Visitax 가짜 20곳, 콜로세움 리셀 | 다음 |
| P1-5 | **렌터카·스쿠터·젯스키 보증금 가이드** | 촬영 체크리스트(전후 4면+연료+주행거리), 분쟁 대응 | jetski scam, 4k USD van | 다음 |
| P1-6 | **대응 문장 카드** | "미터 켜주세요"를 현지어+영어(한국어)로 크게 표시 | "insist on the meter", 언어장벽 | 다음 |
| P2-1 | **결과 공유 카드** | 판정 결과 이미지 저장·공유 | 커뮤니티 확산 | 이후 |
| P2-2 | JA/ES 번역, 음성 안내, 메뉴판 OCR | — | 일본·스페인권 확장 시 | 이후 |

설계 원칙(사용자 기준 반영): 첫 화면 3초 안에 **"얼마가 정상 + 지금 내가 낼 값 판정"**, 광고·설명은 그 아래. 숫자 입력은 키패드만, 오프라인에서도 동작.

---

## 9. v1.1 정보구조·URL·SEO·애드센스

### 9-1. 현재 문제(실측)
- `site:worldlifepedia.github.io` → 구글 0건, 네이버 0건. 페이지 소스는 11KB HTML + `app.js`가 전부 그림.
- URL이 `/Scamcheck/` 하나 → 도시·품목별 검색 유입 불가, 애드센스 심사용 콘텐츠 페이지 없음.
- 경쟁 SpendSanity는 같은 콘텐츠를 1,383개 URL로 쪼개 색인 중.

### 9-2. 권고 구조 (정적 생성)
```
/                         랜딩(언어 자동 제안)
/en/  /ko/                언어 홈: 도시 그리드 + 판정기
/{lang}/{country}/{city}/                     도시 허브 (요금 요약표 + 수법 + FAQ)
/{lang}/{country}/{city}/{item}/              품목 페이지 (예: /ko/vietnam/da-nang/airport-taxi/)
/{lang}/compare/{a}-vs-{b}/                  도시 비교 (SpendSanity 검증 패턴)
```
- **빌드**: `data.js`(현재 원본) → `build.py`가 도시 허브·품목 페이지를 정적 HTML로 생성. `app.js` 판정 위젯은 페이지 안에 하이드레이션. GitHub Pages 그대로 사용 가능(서버 불필요).
- **페이지 최소 요건**(얇은 콘텐츠 방지): 품목당 ①정상 범위 표(현지인/관광객) ②즉답 3문장 ③FAQ 3개(숫자 포함) ④수법 2~3개 + 대응 문장 ⑤출처 2개 + 검증일 ⑥인접 품목·인접 도시 내부 링크 4개. 500~800자 이상 실데이터.
- **구조화 데이터**: `FAQPage`(PAA 3문항), `BreadcrumbList`, `ItemList`(요금표), `Dataset`? — FAQ가 AI Overview 인용에 직접 유리.
- **사이트맵·색인**: `sitemap.xml`(hreflang 교차), `robots.txt`, Google Search Console + **네이버 서치어드바이저** 등록(한국어 유입은 네이버 비중 큼). 색인 후 2~4주 뒤 색인 수 확인.
- **도메인**: `*.github.io`는 다른 사이트와 신뢰를 공유하고 소유확인 절차가 필요 → **커스텀 도메인**(예: scamcheck.app, fairprice.wiki) 권장. 애드센스·검색 모두에 유리.
- **애드센스**: 색인 30~50페이지 이후 신청. 필수 페이지 — 소개, 문의, 개인정보처리방침, 면책(가격은 참고·변동), **데이터 검증 방법(Editorial policy)**, 제휴 고지. 광고는 본문 중간 1~2개, 판정기 위·버튼 옆 금지. "사기 조장" 표현 금지, 정보 제공 톤 유지(정책 리스크 낮음).
- **AI Overview 대응**: 각 페이지 첫 300자에 "수완나품→시내 미터 택시 350–580밧(톨 포함), 호객 1,000밧은 바가지" 같은 **숫자 즉답**. 표·출처·검증일을 넣어 인용되게 하고, 클릭은 계산기·판정·최신 제보로 받는다.

### 9-3. 광고 배치·수익화 연결점 (수요 근거 있는 것만)

| 지점 | 제휴 | 배치 | 근거 |
|---|---|---|---|
| 공항 도착 섹션 | Welcome Pickups·Klook·Viator 공항 픽업 | 루트 페이지 하단 "미리 고정가로 예약" | SERP 상위가 전부 이 모델, `airport transfer price` 수요 |
| 데이터·SIM | Airalo 등 eSIM | 도착 직후 섹션 | `sim card at airport <city>`, `이심 가격 비교`, "Arrival card and eSIM scam" |
| 티켓·투어 | Klook·GetYourGuide | "공식 정가 vs 리셀" 섹션 | 콜로세움·사그라다·루브르 리셀 |
| 환전·카드 | 트래블카드/환전 우대 비교(가능 시) | DCC·환전 페이지 | `해외 결제 수수료 없는 카드`, `원화 차단` |
| 보험 | 여행자 보험 | 치안·소매치기 페이지 | 유럽 소매치기 볼륨 |
| 장비 | 아마존(현행 유지) | 치안 섹션 문맥 내 | 기존 구성 유지 |

주의: 공항 호객·비공식 업체 광고는 금지(신뢰 훼손). 모든 제휴는 "가격은 우리 데이터와 무관"을 명시(SpendSanity도 같은 문구 사용).

---

## 10. 다국어 설계 (EN/KO → JA/ES)

### 10-1. 원칙
- **언어 ≠ 통화.** 한국어 UI + 베트남 동→원화 환산이 기본값. 언어를 바꿔도 통화 선택은 유지.
- **강제 리다이렉트 금지.** IP/브라우저 언어로 **배너 제안**(“베트남에서 접속 중 — 한국어로 볼까요?”)만. 자동 리다이렉트는 색인·공유에 불리.
- **URL 분리 + hreflang.** `/ko/...` ↔ `/en/...` 상호 hreflang, `x-default`는 `/en/`. 언어별 canonical 자기 참조.
- **콘텐츠 모델 분리.** 숫자·통화·출처는 공통, 문장(이름·설명·수법·팁·주의문구·FAQ)은 로케일 JSON. 도시명은 로케일별 표기(EN `Da Nang`, KO `다낭`, JA `ダナン`).
- **번역투 금지.** KO는 담백한 일상어(토스·당근 톤), EN은 plain English. "AI 티" 나는 문장·억지 유행어 금지(사용자 기준).

### 10-2. 언어 제안 UX
1. 첫 방문: 브라우저 언어 → 해당 언어, 없으면 EN.
2. 국가(내 나라 기준가) 선택 시: KR→KO, US/GB/AU/CA→EN, JP→JA(준비 시), ES/MX/AR/CO/CL/PE→ES(준비 시) 권장 배너 1회.
3. 상단에 `KO · EN · (JA · ES)` 스위처 상시 노출, 선택은 저장.
4. 도시 페이지에서 언어 바꾸면 같은 품목 페이지로 이동(경로 유지).

### 10-3. SEO 메타(언어별)
- title 예: KO `다낭 공항 택시비 2026 — 그랩 vs 택시 정상 요금`, EN `Da Nang Airport Taxi Price 2026: Grab vs Metered Taxi`
- description: 숫자 포함(“공항→한강 25만~40만동, 호객 70만동은 바가지”).
- og:locale, `<html lang>`, hreflang 3종(en/ko/x-default).
- 언어별 색인 대상 키워드가 다르므로 **KO는 ‘택시비·물가·계산기’, EN은 ‘how much / scams to avoid’**를 제목 축으로.

---

## 11. v1.1 우선순위 5 (바로 반영)

1. **정적 도시·품목 페이지 + 사이트맵**(색인 0 → 유입·애드센스의 전제). 데이터는 이미 충분하니 빌드 스크립트가 먼저다.
2. **공항 루트 단위 요금 데이터·판정**(공항→주요 지구, 정액/미터/할증/톨 포함). 현재 데이터 모델에 `route` 축 추가.
3. **DCC 계산기 + 원화결제 차단 안내**(EN/KO). 지금 0인데 수요·차별화·수익화가 동시에 걸린 기능.
4. **도시 팩 확장 1차: 후쿠오카·다낭·나트랑(한국어 우선) + 푸켓·호치민·카이로·마라케시·칸쿤(영어 우선)** 8곳.
5. **PWA 오프라인 + 언어 전환/제안**. 도착 직후 와이파이 없이 쓰는 것이 이 제품의 존재 이유.

### 실행 순서(권고)
- 1주: `data.js` 스키마 확장(route, dualPrice, officialSite, dcc) + `build.py` + 도시 허브 28개 생성 → Search Console·네이버 등록.
- 2주: 품목 페이지 1차 80개(도시당 3개 핵심: 공항 이동·대표 바가지·대표 물가) → 애드센스 신청 준비(정적 페이지·필수 페이지).
- 3주: DCC 계산기·오프라인·문장 카드 → 색인·유입 측정 후 품목 페이지 확대.

---

## 12. 리스크와 한계

- **자동완성 ≠ 검색량.** 우선순위는 “검색어 존재 + 커뮤니티 볼륨 + 목적지 통계”3중 신호로 정했다. 실제 볼륨은 Search Console 데이터가 쌓인 뒤 재조정해야 한다.
- **AI Overview 잠식.** 단순 가격 질문 클릭은 계속 줄어든다. 도구·오프라인·최신 제보·한국어 롱테일에 무게.
- **얇은 콘텐츠·자동생성 리스크.** 품목 페이지를 기계적으로 찍어내면 애드센스·검색 모두 불리. 페이지별 고유 수치·출처·검증일 필수.
- **가격 신선도.** 2026년 인플레이션·환율 변동(이집트·튀르키예·아르헨티나)이 커서 “검증일” 표기가 신뢰의 핵심. 3개월 주기 재검증 규칙 필요.
- **사기 콘텐츠의 정책·표현.** 수법 설명은 정보 제공으로 유지하되, 실행 가능한 “방법” 서술은 피한다.

---

## 부록 A. 원자료·재현
- 자동완성 수집: `_research/gs.py`, `gs2.py`, `gs3.py` → `suggest.json`, `suggest2.json`, `suggest3.json`
- Reddit: PullPush `https://api.pullpush.io/reddit/search/submission/?subreddit=<sub>&q=scam&size=100&sort_type=score&sort=desc&after=1735689600`
- 경쟁 분석: `https://spendsanity.com/sitemap.xml` (2026-11-30 기준 1,383 URL / 93도시 / 127품목)
- 색인 확인: 구글·네이버 `site:worldlifepedia.github.io` → 2026-11-30 양쪽 0건

## 부록 B. 인용 링크(검증됨)
- r/travel DCC 바르셀로나: https://www.reddit.com/r/travel/comments/1mgcy85/the_dcc_scam_in_barcelonapervasive_fraud/
- r/travel 멕시코 DCC: https://www.reddit.com/r/travel/comments/1r247sb/mexico_getting_frustrated_with_dcc_dynamic/
- r/travel 이집트 자유여행 팁(공항·우버·DCC): https://www.reddit.com/r/travel/comments/1jmth0g/my_assorted_tips_after_a_mostly_selfguided_trip/
- 칸쿤 Visitax 공식: https://www.visitax.gob.mx/sitio/ · 가짜 20곳 보도: https://www.clicnoticias.com.mx/detectan-20-paginas-web-falsas-que-estafan-a-turistas-con-cobros-excesivos-del-visitax/
- 마라케시 택시 단속·정가(2023년 400 vs 70디르함, 면허 46건 정지 포함): https://carhiremarrakech.com/blog/marrakech-taxi-scams · https://telquel.ma/2026/05/14/taxis-in-marrakech-moroccans-arent-worth-the-fare_1988791
- 푸켓 오토바이 택시 500→300밧, 공항 3,500밧 환불 사례: https://www.wochenblitz.com/patong-motorradtaxi-verlangt-500-baht/
- 한국인 목적지: https://www.skyedaily.com/news/news_view.html?ID=307844 · https://www.discoverynews.kr/news/articleView.html?idxno=1100818
- Numbeo 불만: https://www.smartcustomer.com/reviews/numbeo.com · https://www.africacheck.org/fact-checks/reports/nairobi-traffic-worlds-second-worst-29-people-say-yes
