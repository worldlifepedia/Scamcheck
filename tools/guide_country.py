#!/usr/bin/env python3
"""v7.0 — country-level foundations for the city guide (KO/EN).

Everything here is a *shared* fact for every city in that country: entry rules,
money on arrival, plugs, what to do in an emergency, and the departure / tax-refund
sequence. City specifics live in guide_city.py.

Checked 2026-12-01. Where a rule changes often (refund minimums), the row says to
confirm at the counter instead of inventing a number.
"""

C = {}

C["thailand"] = {
 "prep": [
  ["한국 여권 무비자 60일(2024-07 확대). 여권 잔여 6개월 이상, 귀국 항공권 지참.",
   "Koreans get 60 days visa-free (extended July 2024); passport valid 6 months, carry a return ticket."],
  ["TDAC(태국 디지털 입국카드) 의무 — 도착 3일 전부터 tdac.immigration.go.th 에서 무료 제출. $20~90 받는 사칭 사이트가 입국자의 10%를 잡습니다.",
   "Thailand Digital Arrival Card (TDAC) is mandatory — submit free at tdac.immigration.go.th within 3 days of arrival. Copycat sites charging $20–90 catch about 10% of arrivals."],
  ["연중 27~35℃, 5~10월 우기. 실내 냉방이 강해 얇은 긴팔이 필요합니다. 220V, A/B/C형 콘센트 — 한국 플러그 그대로 꽂힙니다.",
   "27–35°C all year with rain May–Oct; air conditioning is fierce, so bring a light long-sleeve. 220V, type A/B/C sockets take Korean plugs as-is."],
  ["여행자보험은 팁·자릿세·렌터카 면책까지 확인. 병원비는 선불이 원칙이라 보험사 직불보증을 받아두면 편합니다.",
   "Check that travel insurance covers moped rentals and hospital deposits; Thai hospitals ask for payment up front, so get a guarantee-of-payment letter."],
 ],
 "emergency": [
  ["경찰 191 · 구급 1669 · 관광경찰 1155(영어). 사고 시 현장 사진과 상대 차량 번호부터.",
   "Police 191 · ambulance 1669 · tourist police 1155 (English). Photograph the scene and the other vehicle's plate first."],
  ["영사 도움은 외교부 영사콜센터 +82-2-3210-0404(24시간) 또는 주태국 한국대사관. 여권 분실 시 경찰 신고서가 먼저입니다.",
   "Consular help: Korean Consular Call Center +82-2-3210-0404 (24h) or the Korean Embassy in Bangkok. For a lost passport, file a police report first."],
  ["국제진료: 방콕 병원(Bangkok Hospital), 범룽랏(Bumrungrad) — 통역·보험 청구 데스크 있음.",
   "International care: Bangkok Hospital and Bumrungrad both have interpreters and insurance desks."],
 ],
 "depart": [
  ["VAT 7% 환급: 같은 매장에서 2,000밧 이상, 총 5,000밧 이상, 여권 제시. 공항 VAT 환급 카운터에서 여권·영수증·물품 확인 후 수령.",
   "7% VAT refund: 2,000 baht minimum per store and 5,000 total with your passport. At the airport refund counter show passport, receipts and goods."],
  ["수하물 위탁 전에 VAT 환급 카운터(세관 확인)를 먼저 들러야 합니다. 확인 도장이 없으면 환급 불가.",
   "Visit the customs/refund desk before checking bags — without the stamp there is no refund."],
  ["공항은 국제선 3시간 전 도착. 수완나품은 출국장이 넓어 보안·출국심사에 40~60분 잡으세요.",
   "Arrive 3 hours before an international flight; Suvarnabhumi security and immigration take 40–60 minutes."],
  ["한국 반입 면세: 1인 US$800, 주류 2L·$400, 담배 200개비, 향수 100㎖. 육류·과일·종자는 검역 대상.",
   "Korea duty-free allowance: US$800 per person, 2 L / $400 alcohol, 200 cigarettes, 100 ml perfume. Meat, fruit and seeds are quarantine items."],
 ],
}

C["japan"] = {
 "prep": [
  ["한국 여권 무비자 90일. Visit Japan Web(vjw.digital.go.jp)에 여권·항공편·숙소를 등록하면 입국심사·세관 QR이 한 번에 나옵니다(무료).",
   "Koreans are visa-free for 90 days. Register passport, flight and hotel on Visit Japan Web (vjw.digital.go.jp) for immigration and customs QR codes in one go — free."],
  ["겨울 0~10℃·여름 30℃+ 습함. 100V, A형 콘센트 — 한국 플러그는 모양이 같지만 100V라 고출력 기기는 약합니다.",
   "Winters 0–10°C, summers 30°C+ and humid. 100V type A sockets — Korean plugs fit, but high-wattage devices run weak on 100V."],
  ["현금 사회가 여전히 강합니다(소규모 식당·신사·시장). 7-Eleven ATM이 해외카드에 가장 안정적.",
   "Cash still matters (small eateries, shrines, markets). 7-Eleven ATMs are the most reliable for foreign cards."],
  ["여행자보험 + 렌터카·스키 장비 면책 확인. 병원은 외국인 진료 가능한 대학병원이 안전합니다.",
   "Travel insurance should cover rental cars and ski gear; university hospitals with international clinics are safest for care."],
 ],
 "emergency": [
  ["경찰 110 · 화재·구급 119(영어 통역 연결). 여권 분실은 가까운 파출소(고반)에서 유실 신고서.",
   "Police 110 · fire/ambulance 119 (English interpretation available). For a lost passport file a report at the nearest koban."],
  ["영사콜센터 +82-2-3210-0404(24시간), 주일 한국대사관(도쿄)·총영사관(오사카·후쿠오카·나고야).",
   "Consular Call Center +82-2-3210-0404 (24h); Korean Embassy in Tokyo and consulates in Osaka, Fukuoka and Nagoya."],
  ["대형병원: 도쿄 세인트루크스·준텐도, 오사카 대학병원, 후쿠오카 규슈대학병원 — 외국인 창구 운영.",
   "Major hospitals: St. Luke's and Juntendo (Tokyo), Osaka University Hospital, Kyushu University Hospital (Fukuoka) — all have international desks."],
 ],
 "depart": [
  ["2026-11-01 구매분부터 면세 방식 변경: 매장에서 세금 포함 결제 → 출국 때 세관 확인 후 환급. 위탁 전에 키오스크/세관에 들러야 합니다.",
   "From purchases on 1 Nov 2026 tax-free works as a departure refund: pay tax in store, then get customs clearance at the airport before checking bags."],
  ["세관 키오스크에서 여권·구매 기록을 스캔하면 초록(통과)/빨강(검사)으로 나뉩니다. 빨강이면 물품 제시.",
   "Scan passport and purchase record at the customs kiosk; green means cleared, red means inspection with the goods."],
  ["공항 3시간 전 도착. 나리타·간사이는 출국심사 대기가 길어 환급까지 40분을 잡으세요.",
   "Arrive 3 hours before departure; Narita and Kansai immigration queues plus the refund step need about 40 minutes."],
  ["한국 반입 면세 US$800, 주류 2L·$400, 담배 200개비, 향수 100㎖. 일본산 과일·육류 반입 금지.",
   "Korea allows US$800 duty-free, 2 L / $400 alcohol, 200 cigarettes, 100 ml perfume; Japanese fruit and meat are banned."],
 ],
}

C["vietnam"] = {
 "prep": [
  ["한국 여권 무비자 45일(2023-08 확대), 여권 잔여 6개월 이상. 45일 초과·재입국은 e-비자 필요.",
   "Koreans get 45 days visa-free (since Aug 2023) with 6 months' passport validity; longer stays or re-entry need an e-visa."],
  ["e-비자: evisa.gov.vn 공식만 — 90일 단수 $25·복수 $50, 처리 3영업일. 대행 사이트가 2~3배 받습니다.",
   "E-visa: evisa.gov.vn only — 90 days, US$25 single / $50 multiple, 3 working days. Agent sites charge 2–3×."],
  ["220V, A/C형. 연중 25~35℃, 북부는 12~2월 10~20℃까지 내려가 겨울 옷이 필요합니다.",
   "220V type A/C. 25–35°C most of the year, but the north drops to 10–20°C December–February — bring a jacket."],
  ["달러 소액권이 유용(입국 팁·투어). 동은 시장·노점에서 현금, 호텔·몰은 카드.",
   "Small US dollar notes help (tips, tours); dong is cash for markets and stalls, cards work at hotels and malls."],
 ],
 "emergency": [
  ["경찰 113 · 구급 115 · 소방 114. 관광지 경찰은 영어 가능.",
   "Police 113 · ambulance 115 · fire 114; tourist-area police speak some English."],
  ["영사콜센터 +82-2-3210-0404, 주베트남 한국대사관(하노이)·총영사관(호치민·다낭).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Hanoi and consulates in Ho Chi Minh City and Da Nang."],
  ["국제진료: 하노이 Vinmec·Family Medical Practice, 호치민 FV Hospital, 다낭 Family Medical Practice.",
   "International clinics: Vinmec and Family Medical Practice (Hanoi), FV Hospital (HCMC), Family Medical Practice (Da Nang)."],
 ],
 "depart": [
  ["VAT 10% 환급: 한 매장 2,000,000동 이상, 총 5,000,000동 이상, 여권 제시. 공항 세관 확인 후 환급 카운터.",
   "10% VAT refund: 2,000,000 dong minimum per store, 5,000,000 total, passport required; customs first, then the refund counter."],
  ["환급률은 8.5% 선(수수료 차감). 영수증과 물품을 위탁 전에 보여줘야 합니다.",
   "The effective refund is about 8.5% after fees; show receipts and goods before checking bags."],
  ["공항 3시간 전. 하노이 노이바이·호치민 떤선녓 모두 출국심사 30~50분.",
   "Arrive 3 hours early; immigration at Noi Bai and Tan Son Nhat takes 30–50 minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 베트남 커피·과일은 검역 신고 대상.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; Vietnamese coffee and fruit must be declared."],
 ],
}

C["taiwan"] = {
 "prep": [
  ["한국 여권 무비자 90일, 여권 6개월 이상 + 귀국 항공권.",
   "Koreans are visa-free for 90 days with 6 months' validity and a return ticket."],
  ["TWAC(온라인 입국신고)를 도착 3일 전부터 twac.immigration.gov.tw 에서 무료 제출. 종이 신고서도 가능.",
   "Submit the free TWAC online at twac.immigration.gov.tw from 3 days before arrival; paper forms still work."],
  ["110V, A/B형 — 한국 220V 기기는 변압기 필요. 연중 20~33℃, 6~9월 태풍 시즌.",
   "110V type A/B — Korean 220V devices need a converter. 20–33°C year-round with typhoons June–September."],
  ["편의점·야시장은 현금, 대부분 카드·모바일 결제 가능. 이지카드가 교통·편의점 공용.",
   "Cash for night markets and some stalls; cards and mobile pay work widely. EasyCard covers transport and convenience stores."],
 ],
 "emergency": [
  ["경찰 110 · 구급·소방 119. 영어 통역 연결 가능.",
   "Police 110 · ambulance/fire 119, with English interpretation."],
  ["영사콜센터 +82-2-3210-0404, 주타이베이 한국대표부.",
   "Consular Call Center +82-2-3210-0404; Korean Mission in Taipei."],
  ["대만대학병원(NTU)·마창기념병원 — 외국인 진료 창구 운영.",
   "NTU Hospital and Mackay Memorial Hospital have international patient desks."],
 ],
 "depart": [
  ["VAT 5% 환급: 같은 날 같은 매장 2,000대만달러 이상, 여권 제시, 90일 내 반출. 공항 환급 카운터 또는 시내 환급(4%).",
   "5% VAT refund: NT$2,000+ in one store on one day, passport, goods out within 90 days; airport counter or downtown refund at 4%."],
  ["환급 카운터는 출국장 안쪽, 위탁 전 세관 확인이 필요할 수 있습니다.",
   "The refund desk is airside; customs may want to see goods before you check bags."],
  ["공항 2.5~3시간 전. 타오위안 MRT로 시내까지 35분.",
   "Arrive 2.5–3 hours early; the Taoyuan MRT reaches town in 35 minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 파인애플케이크는 육류·유제품 없으면 대개 OK.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; pineapple cakes are usually fine without meat or dairy."],
 ],
}

C["singapore"] = {
 "prep": [
  ["한국 여권 무비자 90일, 여권 6개월 이상.",
   "Koreans are visa-free for 90 days with 6 months' validity."],
  ["SG Arrival Card(SGAC)를 도착 3일 이내 eservices.ica.gov.sg 또는 MyICA 앱에서 무료 제출 — 비자가 아닙니다.",
   "Submit the free SG Arrival Card within 3 days of arrival at eservices.ica.gov.sg or the MyICA app — it is not a visa."],
  ["230V, G형(영국식) — 한국 플러그 안 맞음, 어댑터 필수. 연중 26~32℃, 11~1월 우기.",
   "230V type G (UK) — Korean plugs need an adapter. 26–32°C all year, wettest November–January."],
  ["벌금 국가: 지하철 음식·음료 반입, 껌 판매, 흡연 구역 위반 과태료가 큽니다. 리쿼 콘트롤로 22:30 이후 주류 판매 제한.",
   "Fines are real: no food or drink on the MRT, no gum sales, strict smoking zones. Liquor control stops alcohol sales after 22:30."],
 ],
 "emergency": [
  ["경찰 999 · 구급·소방 995. 신고 시 위치(건물명·층)를 먼저.",
   "Police 999 · ambulance/fire 995; give the building name and floor first."],
  ["영사콜센터 +82-2-3210-0404, 주싱가포르 한국대사관.",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Singapore."],
  ["라플스 병원·마운트 엘리자베스 — 외국인 응급실 운영, 비용은 높은 편(보험 확인).",
   "Raffles Hospital and Mount Elizabeth run foreigner-friendly ERs; costs are high — call your insurer."],
 ],
 "depart": [
  ["GST 9% 환급: 같은 매장 100싱가포르달러 이상, 여권 제시, 2개월 내 반출. 공항 eTRS 키오스크에서 여권 스캔 후 환급.",
   "9% GST refund: S$100+ per store, passport, goods out within 2 months; scan your passport at the airport eTRS kiosk."],
  ["환급은 카드 또는 공항 현금으로. 물품은 위탁 전 제시 요구될 수 있습니다.",
   "Refunds go to card or airport cash; goods may need to be shown before baggage drop."],
  ["창이공항은 출국 3시간 전. 보안검색이 게이트에서 이뤄져 면세 쇼핑 후에도 액체 규정 확인.",
   "Arrive 3 hours early at Changi; security is at the gate, so liquid rules still apply after duty-free shopping."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes."],
 ],
}

C["indonesia"] = {
 "prep": [
  ["한국 여권은 e-VOA 필요: evisa.imigrasi.gov.id 에서 500,000루피아(약 $32), 30일·1회 연장. 도착비자 창구도 가능.",
   "Koreans need an e-VOA: IDR 500,000 (about US$32) at evisa.imigrasi.gov.id, 30 days, extendable once; visa-on-arrival desks also work."],
  ["발리 관광세 150,000루피아를 lovebali.baliprov.go.id 또는 Love Bali 앱에서 사전 납부 — 바우처 저장.",
   "Bali levy IDR 150,000, prepay at lovebali.baliprov.go.id or the Love Bali app and keep the voucher."],
  ["입국카드+세관신고는 allindonesia.imigrasi.gov.id 에서 무료(통합). 220V, C/F형.",
   "Arrival card plus customs is one free form at allindonesia.imigrasi.gov.id. 220V type C/F."],
  ["연중 26~32℃, 11~3월 우기. 자외선이 강해 자외선차단제·모기 기피제 필수.",
   "26–32°C all year, rainy November–March; sunscreen and mosquito repellent are essentials."],
 ],
 "emergency": [
  ["경찰 110 · 구급 118. 발리 관광경찰 (0361) 754599.",
   "Police 110 · ambulance 118; Bali tourist police (0361) 754599."],
  ["영사콜센터 +82-2-3210-0404, 주인도네시아 한국대사관(자카르타)·발리 분관.",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Jakarta with a Bali office."],
  ["BIMC 병원(쿠타·누사두아), 실로암 병원(자카르타) — 외국인 응급 대응.",
   "BIMC Hospital (Kuta, Nusa Dua) and Siloam (Jakarta) handle foreign emergencies."],
 ],
 "depart": [
  ["VAT 11% 환급: 같은 매장 500,000루피아 이상, 여권 제시. 공항 환급 카운터에서 1회 5,000,000루피아 한도.",
   "11% VAT refund: IDR 500,000+ per store with passport; the airport counter caps one refund at IDR 5,000,000."],
  ["발리 출국은 응우라라이 공항 — 국제선 3시간 전. 저녁 출발편은 보안 대기가 깁니다.",
   "Bali departs from Ngurah Rai — 3 hours before an international flight; evening departures queue long at security."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 커피·향신료는 1kg 이내 권장.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; keep coffee and spices under 1 kg."],
 ],
}

C["spain"] = {
 "prep": [
  ["솅겐 무비자 90일(180일 중), 여권 잔여 3개월 이상. ETIAS는 2026-12 기준 미시행 — 지금 돈 받는 사이트는 사기.",
   "Schengen visa-free 90 days in any 180, passport valid 3 months beyond stay. ETIAS is not operating as of Dec 2026 — any site charging now is a scam."],
  ["EES 생체등록(지문·얼굴)이 2026-04부터 전면 시행 — 첫 입국 때 줄이 길어질 수 있습니다. 사전 신청은 없습니다.",
   "EES biometric registration (fingerprints, face) has been fully live since April 2026 — expect slower first entry. There is no pre-registration."],
  ["220V, C/F형. 지중해성 기후로 7~8월 35℃+, 겨울 10℃ 내외. 낮잠(시에스타) 시간대에 상점이 닫습니다.",
   "220V type C/F. Mediterranean: 35°C+ in July–August, around 10°C in winter. Shops close for the afternoon siesta."],
  ["소매치기가 유럽 최다 수준 — 지하철·람블라스·관광지에서 가방 앞으로. 여권 사본을 따로 보관.",
   "Pickpocketing is among Europe's worst — bag in front on the metro and Las Ramblas; keep a passport copy separate."],
 ],
 "emergency": [
  ["통합 긴급 112(영어 가능). 관광지 도난 신고는 경찰서 또는 온라인 denuncia.",
   "Unified emergency 112 (English spoken); report theft at a police station or online denuncia."],
  ["영사콜센터 +82-2-3210-0404, 주스페인 한국대사관(마드리드)·바르셀로나 분관.",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Madrid with a Barcelona office."],
  ["바르셀로나 Hospital Clínic·Hospital del Mar — 외국인 응급 진료.",
   "Hospital Clínic and Hospital del Mar in Barcelona treat foreigners in emergency."],
 ],
 "depart": [
  ["VAT(IVA) 21% 환급: 매장 최소 구매액(브랜드별 상이, 대개 90유로 선) 이상, 여권 제시, 3개월 내 반출. 공항 DIVA 키오스크에서 전자 확인.",
   "21% IVA refund: store minimum (often around €90) with passport, goods out within 3 months; validate at the airport DIVA kiosk."],
  ["키오스크 통과 후 환급 창구에서 현금/카드 수령. 물품은 위탁 전에 제시해야 합니다.",
   "After the kiosk, collect cash or card refund at the desk; show goods before checking bags."],
  ["공항 3시간 전. 바르셀로나 엘 프랫은 보안 대기가 길어 2시간 30분 이상 잡으세요.",
   "Arrive 3 hours early; El Prat security queues are long — allow 2.5 hours minimum."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 하몽·치즈는 검역 신고 대상(육류 반입 금지).",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes. Ham and cheese are quarantine items — meat cannot enter."],
 ],
}

C["france"] = {
 "prep": [
  ["솅겐 무비자 90일, 여권 3개월 이상 + 귀국 항공권. ETIAS 미시행(2026-12).",
   "Schengen visa-free 90 days, passport valid 3 months beyond stay plus a return ticket. ETIAS not operating (Dec 2026)."],
  ["EES 생체등록 2026-04 전면 — 첫 입국 지문·얼굴 등록. 파리 관광세는 1박 €1~5 별도.",
   "EES biometrics fully live since April 2026 at first entry; Paris adds a city tax of €1–5 a night."],
  ["220V, C/E형. 6~8월 25~30℃, 겨울 3~8℃·비 잦음. 8월 초중순 현지인 휴가로 동네 식당이 닫습니다.",
   "220V type C/E. 25–30°C in June–August, 3–8°C and wet in winter. Many neighbourhood restaurants close in early-mid August."],
  ["지하철 소매치기 주의(1호선·샤틀레). 박물관은 온라인 시간 지정 예약이 사실상 필수.",
   "Watch for pickpockets on line 1 and at Châtelet; timed online museum bookings are effectively mandatory."],
 ],
 "emergency": [
  ["통합 112 · SAMU(의료) 15 · 경찰 17. 영어 통역 연결 가능.",
   "112 unified · SAMU medical 15 · police 17, with English interpretation."],
  ["영사콜센터 +82-2-3210-0404, 주프랑스 한국대사관(파리).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Paris."],
  ["American Hospital of Paris, Hôpital Lariboisière — 외국인 응급 진료.",
   "American Hospital of Paris and Lariboisière treat foreign emergencies."],
 ],
 "depart": [
  ["VAT 20% 환급: 같은 매장 100.01유로 이상, 여권 제시, 3개월 내 반출. 공항 PABLO 키오스크에서 스캔 후 환급.",
   "20% VAT refund: €100.01+ in one store, passport, goods out within 3 months; scan at the airport PABLO kiosk, then collect."],
  ["키오스크가 빨간불이면 세관 창구로. 물품은 위탁 전 제시.",
   "If the kiosk shows red, go to the customs desk; show goods before baggage drop."],
  ["CDG는 출국 3시간 전. 2E 터미널은 보안·출국심사에 50분 이상.",
   "At CDG arrive 3 hours early; Terminal 2E security and immigration take 50+ minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 치즈·육류는 검역 신고.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; declare cheese and meat."],
 ],
}

C["italy"] = {
 "prep": [
  ["솅겐 무비자 90일, 여권 3개월 이상. ETIAS 미시행(2026-12), EES 생체등록 2026-04 시행.",
   "Schengen visa-free 90 days, passport valid 3 months beyond stay. ETIAS not yet operating (Dec 2026); EES biometrics live since April 2026."],
  ["로마 숙박세 1박 €3~7(호텔 등급별) 별도. 성당·바티칸은 어깨·무릎 가리기 필수.",
   "Rome adds a city tax of €3–7 a night by hotel class; churches and the Vatican require covered shoulders and knees."],
  ["220V, C/F/L형. 7~8월 32~38℃, 겨울 8~12℃. 8월 중순 Ferragosto에 상점이 닫습니다.",
   "220V type C/F/L. 32–38°C in July–August, 8–12°C in winter; shops close around Ferragosto in mid-August."],
  ["관광지 소매치기·가짜 경찰 주의. 버스는 승차 전 표 개찰 필수(미개찰 과태료).",
   "Beware pickpockets and fake police; validate bus tickets before boarding or face a fine."],
 ],
 "emergency": [
  ["통합 112 · 구급 118 · 경찰 113.",
   "112 unified · ambulance 118 · police 113."],
  ["영사콜센터 +82-2-3210-0404, 주이탈리아 한국대사관(로마).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Rome."],
  ["Policlinico Gemelli, Ospedale Fatebenefratelli — 외국인 응급 진료.",
   "Policlinico Gemelli and Fatebenefratelli handle foreign emergencies."],
 ],
 "depart": [
  ["VAT 22% 환급: 매장 최소 154.95유로 이상, 여권, 3개월 내 반출. 공항 세관 도장 후 환급 창구.",
   "22% VAT refund: €154.95+ per store, passport, goods out within 3 months; customs stamp first, then the refund desk."],
  ["로마 피우미치노는 환급 창구가 붐비니 3시간 30분 전 도착 권장.",
   "Fiumicino refund desks get crowded — arrive 3.5 hours early."],
  ["공항 3시간 전. 출국심사 30~50분.",
   "Arrive 3 hours early; immigration takes 30–50 minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 올리브오일은 위탁, 액체 100㎖ 규정 확인.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; check olive oil in checked bags and the 100 ml liquid rule."],
 ],
}

C["netherlands"] = {
 "prep": [
  ["솅겐 무비자 90일, 여권 3개월 이상. ETIAS 미시행, EES 2026-04 시행.",
   "Schengen visa-free 90 days, passport valid 3 months beyond stay. ETIAS not operating; EES live since April 2026."],
  ["암스테르담 관광세가 유럽 최고 수준 — 1박 €12~15 별도. 숙소 요금에 포함 여부 확인.",
   "Amsterdam's tourist tax is among Europe's highest at €12–15 a night; check whether it is already in the room rate."],
  ["220V, C/F형. 7~8월 20~25℃, 겨울 2~7℃·비 많음. 자전거 도로에 절대 서지 마세요.",
   "220V type C/F. 20–25°C in July–August, 2–7°C and wet in winter; never stand in a bike lane."],
  ["'coffeeshop'은 대마 판매점, 커피는 'café'. 마트는 알버트 하인.",
   "A coffeeshop sells cannabis — coffee is at a café; Albert Heijn is the supermarket."],
 ],
 "emergency": [
  ["통합 112. 비응급은 huisartsenpost(야간 의사).",
   "112 unified; for non-emergency use the huisartsenpost (out-of-hours GP)."],
  ["영사콜센터 +82-2-3210-0404, 주네덜란드 한국대사관(헤이그).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in The Hague."],
  ["OLVG 병원, Amsterdam UMC — 외국인 응급 진료.",
   "OLVG and Amsterdam UMC treat foreign emergencies."],
 ],
 "depart": [
  ["VAT 21% 환급: 같은 매장 50유로 이상, 여권, 3개월 내 반출. 스키폴 환급 데스크에서 수령.",
   "21% VAT refund: €50+ per store, passport, goods out within 3 months; collect at the Schiphol refund desk."],
  ["스키폴은 보안 후 환급 데스크가 있습니다. 물품은 위탁 전 세관 확인.",
   "Schiphol's refund desk is after security; customs may inspect goods before baggage drop."],
  ["공항 3시간 전. 스키폴 보안 대기가 길어 2시간 30분 잡으세요.",
   "Arrive 3 hours early; Schiphol security queues are long — allow 2.5 hours."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 치즈는 검역 신고.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; declare cheese."],
 ],
}

C["portugal"] = {
 "prep": [
  ["솅겐 무비자 90일, 여권 3개월 이상. ETIAS 미시행, EES 2026-04 시행.",
   "Schengen visa-free 90 days, passport valid 3 months beyond stay. ETIAS not operating; EES live since April 2026."],
  ["리스본 관광세 1박 €2~4 별도. 포르투는 €2.",
   "Lisbon adds a city tax of €2–4 a night; Porto €2."],
  ["220V, C/F형. 6~9월 25~32℃, 겨울 10~15℃·비. 언덕이 많아 편한 신발 필수.",
   "220V type C/F. 25–32°C June–September, 10–15°C and wet in winter; the hills demand comfortable shoes."],
  ["트램 28번은 소매치기 최다 노선. 신트라·벨렝은 온라인 예약이 사실상 필수.",
   "Tram 28 is the pickpocket hotspot; Sintra and Belém are effectively reservation-only in season."],
 ],
 "emergency": [
  ["통합 112. 관광 경찰(PSP)은 영어 가능.",
   "112 unified; the PSP tourist police speak English."],
  ["영사콜센터 +82-2-3210-0404, 주포르투갈 한국대사관(리스본).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Lisbon."],
  ["Hospital da Luz, Hospital de Santa Maria — 외국인 응급 진료.",
   "Hospital da Luz and Santa Maria treat foreign emergencies."],
 ],
 "depart": [
  ["VAT 23% 환급: 매장 최소 61.5유로 이상, 여권, 3개월 내 반출. 공항 전자 키오스크 후 세관 확인.",
   "23% VAT refund: €61.5+ per store, passport, goods out within 3 months; electronic kiosk then customs at the airport."],
  ["리스본 공항은 환급 데스크가 출국장 안쪽 — 위탁 전 세관 확인을 먼저.",
   "At Lisbon the refund desk is airside — get customs clearance before checking bags."],
  ["공항 3시간 전. 보안 대기 30~50분.",
   "Arrive 3 hours early; security takes 30–50 minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 정어리 통조림은 위탁 수하물로.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; put sardine tins in checked bags."],
 ],
}

C["czechia"] = {
 "prep": [
  ["솅겐 무비자 90일. ETIAS 미시행, EES 2026-04 시행.",
   "Schengen visa-free 90 days. ETIAS not operating; EES live since April 2026."],
  ["체코는 유로 미사용 — CZK 필요. 시내 '0% 수수료' 환전소는 실제 환율이 나쁩니다. ATM·은행 이용.",
   "Czechia uses CZK, not euros; '0% commission' exchanges give poor rates — use an ATM or bank."],
  ["220V, C/E형. 6~8월 20~28℃, 겨울 -3~3℃. 프라하 관광세 1박 약 50CZK.",
   "220V type C/E. 20–28°C June–August, -3–3°C in winter; Prague's city tax is about 50 CZK a night."],
  ["관광지 환전·택시 바가지가 유명합니다. Bolt 앱이 택시보다 30% 쌉니다.",
   "Tourist-area exchange and taxi overcharging are notorious; Bolt is 30% under street taxis."],
 ],
 "emergency": [
  ["통합 112 · 구급 155 · 경찰 158.",
   "112 unified · ambulance 155 · police 158."],
  ["영사콜센터 +82-2-3210-0404, 주체코 한국대사관(프라하).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Prague."],
  ["Motol 대학병원, Na Homolce — 외국인 응급 진료.",
   "Motol University Hospital and Na Homolce treat foreign emergencies."],
 ],
 "depart": [
  ["VAT 21% 환급: 같은 매장 2,001CZK 이상, 여권, 3개월 내 반출. 공항 세관 도장 후 환급.",
   "21% VAT refund: 2,001 CZK+ per store, passport, goods out within 3 months; customs stamp then refund."],
  ["프라하 공항은 환급 창구가 작아 3시간 전 도착 권장.",
   "Prague's refund desk is small — arrive 3 hours early."],
  ["공항 3시간 전. 시내→공항 버스 119번+지하철 40CZK.",
   "Arrive 3 hours early; bus 119 plus metro costs 40 CZK from town."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 체코 맥주는 위탁 20kg 한도 확인.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; keep Czech beer within the 20 kg checked limit."],
 ],
}

C["hungary"] = {
 "prep": [
  ["솅겐 무비자 90일. ETIAS 미시행, EES 2026-04 시행.",
   "Schengen visa-free 90 days. ETIAS not operating; EES live since April 2026."],
  ["헝가리는 유로 미사용 — HUF. '0% 수수료' 환전소도 환율이 나빠 ATM이 안전.",
   "Hungary uses HUF, not euros; even '0% commission' exchanges are poor — use an ATM."],
  ["220V, C/F형. 6~8월 25~30℃, 겨울 -2~5℃. 부다페스트 관광세는 숙소에 포함되는 경우가 많습니다.",
   "220V type C/F. 25–30°C June–August, -2–5°C in winter; Budapest's city tax is often included in the room rate."],
  ["국회의사당·온천은 온라인 예약이 현장보다 20~30% 쌉니다.",
   "Book Parliament and the baths online for 20–30% less than the gate."],
 ],
 "emergency": [
  ["통합 112 · 구급 104 · 경찰 107.",
   "112 unified · ambulance 104 · police 107."],
  ["영사콜센터 +82-2-3210-0404, 주헝가리 한국대사관(부다페스트).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Budapest."],
  ["Semmelweis 대학병원, Péterfy 병원 — 외국인 응급 진료.",
   "Semmelweis University Hospital and Péterfy treat foreign emergencies."],
 ],
 "depart": [
  ["VAT 27% 환급: 같은 매장 55,001HUF 이상, 여권, 3개월 내 반출. 공항 세관 도장 후 환급.",
   "27% VAT refund: 55,001 HUF+ per store, passport, goods out within 3 months; customs stamp then refund."],
  ["부다페스트 공항 환급 창구는 2A·2B 사이 — 위탁 전 세관 확인.",
   "The refund desk sits between terminals 2A and 2B; get customs clearance before checking bags."],
  ["공항 3시간 전. 100E 버스로 시내 40분.",
   "Arrive 3 hours early; bus 100E reaches town in 40 minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 파프리카·토카이 와인은 위탁.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; pack paprika and Tokaji in checked bags."],
 ],
}

C["united-kingdom"] = {
 "prep": [
  ["한국 여권은 ETA 필수: gov.uk/eta 또는 UK ETA 앱에서 £20, 2년 유효. 대행 사이트가 £80~100 받습니다.",
   "Koreans need an ETA: £20 via gov.uk/eta or the UK ETA app, valid two years. Agent sites charge £80–100."],
  ["환승이라도 입국심사를 통과하면 ETA 필요, 어린이도 각자 신청.",
   "You need an ETA even for a landside transit, and every child needs one."],
  ["230V, G형(영국식) — 어댑터 필수. 6~8월 18~24℃, 겨울 2~8℃·비.",
   "230V type G — bring an adapter. 18–24°C June–August, 2–8°C and wet in winter."],
  ["컨택리스 카드로 지하철·버스 탑승, 1일 상한 자동. 여행자보험은 NHS 부담금(£) 확인.",
   "Tap a contactless card for Tube and bus with an automatic daily cap; check your insurance for NHS charges."],
 ],
 "emergency": [
  ["999 또는 112. 비응급 의료는 111.",
   "999 or 112; for non-emergency medical advice call 111."],
  ["영사콜센터 +82-2-3210-0404, 주영국 한국대사관(런던).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in London."],
  ["St Thomas' Hospital, UCLH — 관광지에서 가까운 응급실.",
   "St Thomas' and UCLH are the closest major ERs to the sights."],
 ],
 "depart": [
  ["VAT 20% 환급: 2021년부터 공항 현금 환급 폐지 — 매장의 retail export(세금 제외 판매) 또는 우편 환급만 가능.",
   "20% VAT refund: airport cash refunds ended in 2021 — use retail export (tax-free sale) at the shop or postal refund."],
  ["면세점 구매는 출국장에서 수령. 액체 100㎖ 규정은 면세품에도 적용될 수 있습니다.",
   "Duty-free purchases are collected airside; the 100 ml liquid rule can still apply."],
  ["히드로는 출국 3시간 전. 보안 대기 30~60분.",
   "At Heathrow arrive 3 hours early; security takes 30–60 minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 육류·유제품 반입 금지.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; meat and dairy are banned."],
 ],
}

C["turkiye"] = {
 "prep": [
  ["한국 여권 무비자 90일(180일 중 90일), 여권 6개월 이상.",
   "Koreans are visa-free for 90 days in any 180, with 6 months' validity."],
  ["입국 시 여권 스탬프, 숙소 주소를 물을 수 있습니다. 이스탄불 공항 입국 줄이 길어 환승은 3시간 여유.",
   "Expect a stamp and a hotel address question; Istanbul immigration is slow, so allow 3 hours for connections."],
  ["220V, C/F형. 6~8월 25~30℃, 겨울 5~10℃. 라마단 기간 낮 시간 식음료 제한(공공장소).",
   "220V type C/F. 25–30°C June–August, 5–10°C in winter; during Ramadan eating in public by day is restricted."],
  ["그랜드바자르는 일요일 휴무. 관광지 '가이드'가 여권을 요구하면 거절.",
   "The Grand Bazaar closes Sundays; refuse any 'guide' who asks for your passport."],
 ],
 "emergency": [
  ["통합 112 · 관광경찰 +90 212 527 4503.",
   "112 unified · tourist police +90 212 527 4503."],
  ["영사콜센터 +82-2-3210-0404, 주튀르키예 한국대사관(앙카라)·이스탄불 총영사관.",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Ankara and Consulate in Istanbul."],
  ["Acıbadem, American Hospital Istanbul — 외국인 응급 진료.",
   "Acıbadem and American Hospital Istanbul treat foreign emergencies."],
 ],
 "depart": [
  ["VAT 20% 환급: 매장 최소 100TL 이상, 여권, 3개월 내 반출. 공항 세관 확인 후 환급.",
   "20% VAT refund: 100 TL+ per store, passport, goods out within 3 months; customs check then refund."],
  ["이스탄불 공항은 환급 카운터가 출국장 안쪽 — 위탁 전 세관 확인.",
   "At Istanbul the refund desk is airside; get customs clearance before checking bags."],
  ["공항 3시간 전. IST는 매우 넓어 게이트 이동 20분.",
   "Arrive 3 hours early; IST is huge and gate walks take 20 minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 터키 차·향신료는 검역 신고.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; declare Turkish tea and spices."],
 ],
}

C["uae"] = {
 "prep": [
  ["한국 여권 무비자 90일, 여권 6개월 이상.",
   "Koreans are visa-free for 90 days with 6 months' validity."],
  ["두바이 입국은 눈 스캔·생체등록 자동 — 여권만 제시.",
   "Dubai does an automatic iris scan; just present your passport."],
  ["220V, G형. 5~9월 40℃+, 11~3월 20~28℃ — 야외 활동은 겨울이 적기.",
   "220V type G. 40°C+ May–September, 20–28°C November–March — winter is the outdoor season."],
  ["라마단 기간 낮 시간 공공장소 식음료 제한. 공공장소 흡연·촬영(사람) 예절 주의.",
   "During Ramadan eating and drinking in public by day is restricted; mind smoking and photographing people."],
 ],
 "emergency": [
  ["경찰 999 · 구급 998 · 소방 997.",
   "Police 999 · ambulance 998 · fire 997."],
  ["영사콜센터 +82-2-3210-0404, 주아랍에미리트 한국대사관(아부다비)·두바이 총영사관.",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Abu Dhabi and Consulate in Dubai."],
  ["Mediclinic, American Hospital Dubai — 외국인 응급 진료(보험 직불 가능).",
   "Mediclinic and American Hospital Dubai treat foreigners and bill insurers directly."],
 ],
 "depart": [
  ["VAT 5% 환급: 매장 최소 250AED 이상, 여권, 2개월 내 반출. 공항 Planet 환급 키오스크.",
   "5% VAT refund: 250 AED+ per store, passport, goods out within 2 months; Planet kiosk at the airport."],
  ["키오스크에서 여권 스캔 후 카드 환급. 물품은 위탁 전 제시.",
   "Scan your passport at the kiosk for a card refund; show goods before baggage drop."],
  ["DXB는 출국 3시간 전. 3터미널이 매우 넓어 게이트까지 20~30분.",
   "At DXB arrive 3 hours early; Terminal 3 is vast — 20–30 minutes to the gate."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 대추야자·향신료는 검역 신고.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; declare dates and spices."],
 ],
}

C["morocco"] = {
 "prep": [
  ["한국 여권 무비자 90일, 여권 6개월 이상.",
   "Koreans are visa-free for 90 days with 6 months' validity."],
  ["입국카드는 기내에서 받아 미리 작성. 메디나에서 여권을 요구하는 '가이드'는 거절.",
   "Fill the paper arrival card on the plane; refuse any 'guide' in the medina who asks for your passport."],
  ["220V, C/E형. 3~5월·9~11월이 적기(20~28℃), 7~8월 마라케시 40℃+, 겨울 밤 5℃.",
   "220V type C/E. March–May and September–November are best (20–28°C); Marrakech hits 40°C+ in July–August and 5°C at night in winter."],
  ["현금(MAD)이 기본 — 시장·택시·리야드 팁. ATM은 시내 은행 앞이 안전.",
   "Cash (MAD) is the norm for souks, taxis and riad tips; use ATMs at banks in town."],
 ],
 "emergency": [
  ["경찰 190 · 구급 15 · 왕립헌병 177.",
   "Police 190 · ambulance 15 · royal gendarmerie 177."],
  ["영사콜센터 +82-2-3210-0404, 주모로코 한국대사관(라바트).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Rabat."],
  ["Polyclinique du Sud(마라케시), CHU Ibn Rochd(카사블랑카) — 응급 진료.",
   "Polyclinique du Sud (Marrakech) and CHU Ibn Rochd (Casablanca) handle emergencies."],
 ],
 "depart": [
  ["VAT 20% 환급: 같은 매장 2,000MAD 이상, 여권, 3개월 내 반출. 공항 세관 확인 후 환급.",
   "20% VAT refund: 2,000 MAD+ per store, passport, goods out within 3 months; customs check then refund."],
  ["마라케시 공항은 환급 창구가 작아 3시간 전 도착 권장. 환전 영수증 보관.",
   "Marrakech's refund desk is small — arrive 3 hours early and keep exchange receipts."],
  ["공항 3시간 전. 시내→공항 택시 100~150MAD.",
   "Arrive 3 hours early; a taxi to the airport is 100–150 MAD."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 아르간 오일은 액체 규정(위탁).",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; argan oil counts as liquid — check it in."],
 ],
}

C["egypt"] = {
 "prep": [
  ["한국 여권: e-비자 visa2egypt.gov.eg 단수 $30·복수 $65, 또는 도착비자 $30 현금. 여권 6개월 이상.",
   "Koreans need an e-visa at visa2egypt.gov.eg (US$30 single / $65 multiple) or a US$30 visa on arrival, passport valid 6 months."],
  ["카이로 공항 도착비자 자동발급기 $36(카드) — 공항 대행업자에게 돈 주지 마세요.",
   "Cairo's visa machines take cards for $36 — do not pay airport agents."],
  ["220V, C/F형. 10~4월 20~28℃(적기), 5~9월 35~40℃. 사막·야간은 쌀쌀.",
   "220V type C/F. 20–28°C October–April (best), 35–40°C May–September; desert nights are cold."],
  ["현금(EGP) 필수 — 입장권·팁·택시. 달러 소액권도 유용. 수돗물·얼음 금지.",
   "Cash (EGP) is essential for tickets, tips and taxis; small dollar notes help. Avoid tap water and ice."],
 ],
 "emergency": [
  ["경찰 122 · 구급 123 · 관광경찰 126.",
   "Police 122 · ambulance 123 · tourist police 126."],
  ["영사콜센터 +82-2-3210-0404, 주이집트 한국대사관(카이로).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Cairo."],
  ["Dar Al Fouad, Cleopatra Hospital — 외국인 응급 진료.",
   "Dar Al Fouad and Cleopatra Hospital treat foreign emergencies."],
 ],
 "depart": [
  ["VAT 14% 환급: 같은 매장 1,500EGP 이상, 여권, 3개월 내 반출. 공항 환급 카운터(출국장 안).",
   "14% VAT refund: 1,500 EGP+ per store, passport, goods out within 3 months; refund desk airside."],
  ["환급은 카드 또는 현금, 처리에 30분 이상. 물품은 위탁 전 제시.",
   "Refunds take 30+ minutes by card or cash; show goods before baggage drop."],
  ["공항 3시간 전. 카이로 공항 보안·출국심사 60분 이상.",
   "Arrive 3 hours early; Cairo security and immigration take 60+ minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 향신료·견과는 검역 신고.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; declare spices and nuts."],
 ],
}

C["mexico"] = {
 "prep": [
  ["한국 여권 단독으로는 비자 필요 — 미국 유효 비자·영주권, 캐나다·일본·영국·솅겐 영주권, APEC 카드 중 하나가 있으면 무비자.",
   "Koreans need a visa unless holding a valid US visa, residency in Canada/Japan/UK/Schengen, or an APEC card."],
  ["무비자 입국도 FMM(입국신고서) 작성 — 출국까지 보관, 분실 시 벌금.",
   "Even visa-free visitors complete an FMM arrival form and keep it until departure; losing it brings a fine."],
  ["127V, A/B형 — 한국 220V 기기는 변압기 필요. 11~4월 25~30℃(적기), 5~10월 우기·허리케인.",
   "127V type A/B — Korean 220V devices need a transformer. 25–30°C November–April (best); rain and hurricanes May–October."],
  ["칸쿤은 관광세 Visitax(킨타나로오주) 별도 요구 가능. 수돗물 금지.",
   "Cancún may also charge the Quintana Roo Visitax; do not drink tap water."],
 ],
 "emergency": [
  ["통합 911. 관광지 경찰(관광 보조)은 영어 가능.",
   "911 unified; tourist police in resort areas speak English."],
  ["영사콜센터 +82-2-3210-0404, 주멕시코 한국대사관(멕시코시티).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Mexico City."],
  ["Hospiten Cancún, Hospital Galenia — 외국인 응급 진료(보험 직불).",
   "Hospiten Cancún and Hospital Galenia treat foreigners and bill insurers directly."],
 ],
 "depart": [
  ["VAT(IVA) 16% 환급: 매장 1,200MXN 이상, 여권, 3개월 내 반출. 공항 환급 카운터.",
   "16% IVA refund: 1,200 MXN+ per store, passport, goods out within 3 months; airport refund desk."],
  ["FMM을 잃으면 출국 시 벌금 — 여권과 함께 보관하세요.",
   "A lost FMM means a fine at departure — keep it with your passport."],
  ["공항 3시간 전. 칸쿤 공항은 출국장이 붐비니 3시간 30분 권장.",
   "Arrive 3 hours early; Cancún's departure hall is crowded — 3.5 hours is safer."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 테킬라 1L까지 기내 반입 가능(면세).",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; up to 1 L of tequila can be carried duty-free."],
 ],
}

C["india"] = {
 "prep": [
  ["한국 여권: e-투어리스트 비자 indianvisaonline.gov.in — 30일 $25(4~6월 $10), 1년 $40, 5년 $80. 출발 4일 전까지 신청.",
   "Koreans need an e-tourist visa at indianvisaonline.gov.in — 30 days $25 ($10 Apr–Jun), 1 year $40, 5 years $80; apply 4+ days ahead."],
  ["승인(GRANTED) 상태를 출력해 지참. 대행 사이트가 2~3배 받습니다.",
   "Print the GRANTED status; agent sites charge 2–3×."],
  ["230V, C/D/M형 — 어댑터 필수, 전압 변동 잦음. 10~3월 20~28℃(적기), 4~6월 40℃+.",
   "230V type C/D/M — adapter needed and voltage fluctuates. 20–28°C October–March (best), 40°C+ April–June."],
  ["수돗물·얼음 금지, 생수만. 델리 메트로는 여성 전용 칸 운영.",
   "No tap water or ice — bottled only. Delhi Metro runs women-only carriages."],
 ],
 "emergency": [
  ["통합 112 · 경찰 100 · 구급 102.",
   "112 unified · police 100 · ambulance 102."],
  ["영사콜센터 +82-2-3210-0404, 주인도 한국대사관(뉴델리).",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in New Delhi."],
  ["Max Saket, Medanta — 외국인 응급 진료.",
   "Max Saket and Medanta treat foreign emergencies."],
 ],
 "depart": [
  ["GST 환급: 매장에서 환급 서류 발급(여권 필요), 공항 GST 환급 카운터에서 처리. 최소 금액은 매장 안내 확인.",
   "GST refund: get the refund form in store with your passport and process it at the airport GST counter; confirm the store minimum."],
  ["환급은 카드 결제분만 가능한 경우가 많습니다.",
   "Refunds often apply only to card payments."],
  ["공항 3시간 전. 델리 IGI는 보안·출국심사 60분 이상.",
   "Arrive 3 hours early; Delhi IGI security and immigration take 60+ minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 향신료·차는 검역 신고.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; declare spices and tea."],
 ],
}

C["united-states"] = {
 "prep": [
  ["한국 여권은 ESTA 필수: esta.cbp.dhs.gov 공식만, 2026년 1월부터 약 $40. 대행 사이트가 $80~100 받습니다.",
   "Koreans need ESTA from the official esta.cbp.dhs.gov only, about $40 from January 2026; agent sites charge $80–100."],
  ["여권 6개월 이상, 왕복 항공권, 숙소 주소. 입국심사에서 방문 목적·체류비를 질문합니다.",
   "Passport valid 6 months, return ticket, hotel address; expect questions on purpose and funds."],
  ["120V, A/B형 — 한국 220V 기기 변압기 필요. 뉴욕 겨울 -5~5℃, 여름 25~32℃.",
   "120V type A/B — Korean 220V devices need a transformer. New York winters -5–5°C, summers 25–32°C."],
  ["팁 문화: 레스토랑 18~20%, 바 1잔 $1~2, 택시 15%. 세일즈택스는 가격에 별도로 붙습니다.",
   "Tipping: 18–20% in restaurants, $1–2 a drink, 15% in taxis. Sales tax is added on top of shelf prices."],
 ],
 "emergency": [
  ["통합 911. 여권 분실은 경찰 리포트 후 영사관.",
   "911 unified; for a lost passport file a police report, then contact the consulate."],
  ["영사콜센터 +82-2-3210-0404, 주미 한국대사관(워싱턴)·뉴욕 총영사관.",
   "Consular Call Center +82-2-3210-0404; Korean Embassy in Washington and Consulate in New York."],
  ["Mount Sinai, NYU Langone — 맨해튼 응급실(보험 확인 필수).",
   "Mount Sinai and NYU Langone are Manhattan ERs — confirm insurance first."],
 ],
 "depart": [
  ["미국은 연방 VAT가 없어 택스리펀 대상이 아닙니다. 주(州) 세일즈택스 환급은 루이지애나 등 일부만.",
   "The US has no federal VAT, so there is no tax refund; only a few states (e.g. Louisiana) refund sales tax."],
  ["면세 한도: 미국 출국 시 $0, 한국 도착 기준 US$800.",
   "Duty-free: nothing on US exit; the Korean allowance of US$800 applies on arrival."],
  ["공항 3시간 전(JFK 3시간, 국내선 2시간). TSA 보안 30~60분.",
   "Arrive 3 hours before international flights (2 for domestic); TSA takes 30–60 minutes."],
  ["한국 반입 면세 US$800·주류 2L·담배 200개비. 육류·과일 반입 금지.",
   "Korea: US$800 duty-free, 2 L alcohol, 200 cigarettes; meat and fruit are banned."],
 ],
}

C["south-korea"] = {
 "prep": [
  ["외국인은 e-Arrival Card(e-arrivalcard.go.kr) 무료 제출(도착 3일 전부터). K-ETA는 비자면제 국가만 별도.",
   "Foreign visitors submit the free e-Arrival Card from 3 days before arrival; K-ETA is separate and applies to visa-waiver countries."],
  ["220V, C/F형. 서울 여름 25~33℃·장마, 겨울 -8~3℃. 미세먼지 심한 날은 마스크.",
   "220V type C/F. Seoul summers 25–33°C with monsoon rain, winters -8–3°C; wear a mask on bad air days."],
  ["카드·모바일 결제가 거의 전부. 티머니 카드가 지하철·버스·편의점 공용.",
   "Cards and mobile pay work almost everywhere; a T-money card covers subway, bus and convenience stores."],
  ["관광지 식당은 대개 정찰·부가세 포함. 팁은 없습니다.",
   "Restaurant prices are fixed and include VAT; there is no tipping."],
 ],
 "emergency": [
  ["경찰 112 · 구급·소방 119(영어·중국어 통역).",
   "Police 112 · ambulance/fire 119 with English and Chinese interpretation."],
  ["외국인종합안내센터 1345(24시간, 다국어).",
   "Korea Travel Hotline 1345 (24h, multilingual)."],
  ["세브란스·아산병원·서울대병원 — 외국인 진료 센터.",
   "Severance, Asan and Seoul National University hospitals run international clinics."],
 ],
 "depart": [
  ["외국인 택스리펀: 1회 15,000원 이상, 즉시환급 100만원 미만·총 500만원, 시내환급 600만원, 3개월 내 반출.",
   "Foreign visitor tax refund: ₩15,000+ per purchase, immediate refund under ₩1 M per receipt and ₩5 M total, downtown refund up to ₩6 M, goods out within 3 months."],
  ["공항 키오스크에서 여권·영수증 스캔 후 환급. 물품은 위탁 전 제시.",
   "Scan passport and receipts at the airport kiosk; show goods before baggage drop."],
  ["인천공항 3시간 전. 출국장 보안·출국심사 40~60분.",
   "Arrive 3 hours early at Incheon; security and immigration take 40–60 minutes."],
  ["한국 출국 시 별도 면세 한도 없음, 도착지 규정을 따릅니다.",
   "Korea imposes no exit duty-free limit; the destination's rules apply."],
 ],
}
