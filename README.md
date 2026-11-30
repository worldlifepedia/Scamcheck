# ScamCheck

**Real Street Prices & Scam Alerts** — 여행지에서 "이 가격, 내도 되나?"를 3초 안에 판정하는 웹앱.

- 28개 도시 3,209개 품목 · 공항 교통 / 야시장·과일 / 로컬 식당(장소 등급) / 기념품·특산품 / 마사지·투어·입장권
- 숫자 입력 → 🟢 정상 / 🟡 흥정 / 🔴 바가지 + 적정 반격가
- 치안·소매치기 수법(도시별 실제 수법)과 대응
- 현장 쇼카드: 식당 주문 5문장(안 맵게·고수 빼고·얼음 빼고·물·계산서)과 응급 번호(경찰·구급·영사콜센터 0404 — 탭하면 발신, 옆 버튼으로 번호 복사), 도시별 숙소 메모 — 오프라인에서도 큰 글씨로 제시
- 내 나라 기준 통화(33개국) + 실시간 환율(open.er-api.com) + 내 나라 물가 대비 배지 — 환산값은 100원·1,000원 단위로 반올림
- 영문 페이지/EN 모드는 달러(USD) 기준 참고 환산, 원화는 통화를 직접 고를 때만
- 하단 퀵바: 홈 검색·카드 결제·오프라인 / 도시 검색·쇼카드·가이드·카드 (시트가 열리면 숨김)
- 가격 메모는 이 기기(localStorage)에만 저장 — 공유 DB는 연동 예정 (`store.js` 어댑터)

정적 파일: `index.html` · `styles.css` · `app.js` · `data.js` · `store.js`. 데이터는 `data/cities/*.json` 하나에서 `build.py`가 앱 팩과 정적 페이지를 함께 만든다.

데이터 기준일 2026-11-30 · 갱신 2026-12-01. 검사: `python3 build.py && python3 _build/audit.py && python3 _build/verify.py`.

As an Amazon Associate I earn from qualifying purchases.
