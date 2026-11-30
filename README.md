# ScamCheck

**Real Street Prices & Scam Alerts** — 여행지에서 "이 가격, 내도 되나?"를 3초 안에 판정하는 웹앱.

- 18개 도시 · 도시별 🚨 바가지 / 🎁 특산품 / 🥤 생활물가 3계층 가격 데이터
- 숫자 입력 → 🟢 정상 / 🟡 흥정 / 🔴 바가지 + 적정 반격가
- 치안·소매치기 수법(도시별 실제 수법)과 대응
- 내 나라 기준 통화(33개국) + 실시간 환율(open.er-api.com) + 내 나라 물가 대비 배지
- 가격 제보는 localStorage에 저장 (`store.js` 어댑터 → 백엔드 교체 가능)

정적 파일 3종 + 데이터: `index.html` · `styles.css` · `app.js` · `data.js` · `store.js`. 빌드 없음.

데이터 기준일 2026-11-30. 출처는 각 품목 시트에 표기.

As an Amazon Associate I earn from qualifying purchases.
