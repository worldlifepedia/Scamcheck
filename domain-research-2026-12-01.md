# ScamCheck 커스텀 도메인 후보·가격·애드센스 요건 조사

조사일 2026-12-01 (KST) · 대상 사이트 `https://worldlifepedia.github.io/Scamcheck/` · 조사만 수행, 결제·가입·DNS 변경 없음
환율 1 USD = **1,334.28원** (open.er-api.com, 2026-11-30 00:02 UTC 기준. 사이트가 쓰는 같은 API)

---

## 0. 결론 먼저

1. **`scamcheck` 계열은 `.com/.net/.org/.info/.co/.app/.dev/.world`가 이미 전부 등록됐다.** `.com`과 `.co`는 같은 파킹 랜더(`/lander`)로 넘어간다(등록 2004년, 만료 2027-05-04, GoDaddy). 브랜드 이름을 그대로 지키려면 새 gTLD 아니면 `.com` 두 단어 조합뿐이다.
2. **첫해 2~3달러짜리 프로모션은 전부 갱신 폭탄이다.** 실제 조회값 기준 `.co` 2.37→31.20달러(13배), `.wiki` 2.06→26.26(12.7배), `.site` 1.96→28.84(14.7배), `.reviews` 4.63→56.13(12배), `.travel` 15.96→129.25(8배). **갱신가가 처음부터 같은 값인 `.com`(연 11.17~11.81달러)과 `.guide`(32.20달러 정액)만 후보로 남긴다.**
3. **추천 1순위 `scamcheck.guide` — 연 $32.20 정액(약 43,000원), 3년 128,891원.** 지금 파는 곳 중 브랜드가 정확하고, "가이드"라는 의미가 론리플래닛 성격과 맞고, 갱신가가 첫해와 같다. **예산 우선이면 2순위 `scamcheckguide.com` 연 $11.17(3년 44,712원)** — 3년에 84,179원 싸다. **한국 사용자 비중을 우선하면 3순위 `scamcheck.co.kr` 연 24,200원(가비아, 부가세 포함).**
4. 애드센스는 **도메인만 바꿔선 안 되고 정적 페이지 3종(About 확장·Privacy 재작성·Contact/이용약관 신설)과 `ads.txt`, 새 서치콘솔 등록, EEA 동의(CMP) 설정**이 같이 가야 한다. 현재 사이트는 도시 페이지가 1,000~1,300단어로 알찬 반면 About 151단어·Privacy 102단어·Contact 없음이라 그대로 신청하면 또 "콘텐츠 부족" 계열로 걸릴 위험이 크다.

---

## 1. 지금 상태 (조사 시작 시점 사실)

| 항목 | 상태 | 근거 |
|---|---|---|
| 사이트 | `worldlifepedia.github.io/Scamcheck/` (프로젝트 페이지, 저장소 `worldlifepedia/Scamcheck`) | `git remote -v`, `README.md` |
| 정적 페이지 | en/ko × 28개 도시 = 54개 페이지(각 1,014~1,314단어) + about·privacy·affiliate·methodology | 로컬 `en/`, `ko/`, 단어수 실측 |
| 색인용 URL | `build.py` 17행 `SITE = "https://worldlifepedia.github.io/Scamcheck"` 한 곳에서 canonical·hreflang·sitemap·robots 전부 생성 | `build.py` |
| 내부 링크 | 전부 상대경로(`rel="../../../"`) → 루트 도메인으로 옮겨도 링크 안 깨짐 | `build.py` 658~676행 |
| 애드센스 코드 | **없음** (`adsbygoogle`·`ca-pub` 0건), `ads.txt` **없음** | `index.html`, `en/index.html` |
| 서치콘솔 | `google8fc6caaba4cb4712.html` 소유확인 파일이 저장소 루트에 있음(경로 단위 속성) | 파일 존재 |
| 애드센스 계정 | `ca-pub-8979690570392720` = **[메인 계정]**, 3차 재심사 2026-11-26 06:02 제출, 결과 미확인(11-27 21:37까지 메일 없음) | `memory/topics/tistory-blogspot-adsense/TOPIC.md` |

---

## 2. 도메인 후보 실측 (등록 가능 여부 포함)

확인 방법: ① IANA RDAP 부트스트랩으로 각 TLD의 **레지스트리 RDAP**에 직접 질의(404=미등록) ② DNS A 조회(NXDOMAIN=미등록) ③ 최종 후보는 **Cloudflare 도메인 검색에서 실제 판매가·"Renews at" 문구까지 화면 확인**. 원본 결과 `_research/dns/availability-2026-12-01.json`, 스크립트 `_research/dns/final_check.py`.

### 2-1. 후보 6개 (실제로 살 수 있는 것만)

| # | 도메인 | 상태(2026-12-01) | 첫해 | 갱신 | 3년 합계 | 5년 합계 | 한 줄 평가 |
|---|---|---|---|---|---|---|---|
| A | **scamcheck.guide** | **가능** (RDAP 404 · DNS NXDOMAIN · Cloudflare "Buy now $32.20") | $32.20 | **$32.20** | $96.60 (128,891원) | $161.00 (214,819원) | 브랜드 정확 + "여행 가이드" 의미. 갱신 동일가. **추천** |
| B | **scamcheckguide.com** | **가능** (RDAP 404 · Cloudflare 확인) | $11.17 | **$11.17** | $33.51 (44,712원) | $55.85 (74,520원) | 가장 싸고 갱신 안정. 이름이 길고 'guide'가 겹침 |
| C | **scamcheck.place** | **가능** (Cloudflare 확인) | $17.20 | **$17.20** | $51.60 (68,849원) | $86.00 (114,748원) | 브랜드 유지 + 저렴. "place"가 가격·스캠 의미를 못 담음 |
| D | **scamcheck.wiki** | **가능** (RDAP 404 · Cloudflare 확인) | $25.20 | **$25.20** | $75.60 (100,872원) | $126.00 (168,119원) | 사전·백과 성격에 맞음. 연 3.4만원대 |
| E | **scamcheck.co.kr** | **가능** (KRNIC RDAP 404) | 17,600원 | **24,200원** | 66,000원 | 114,400원 | 한국 사용자 신뢰·원화 결제. 해외 유입엔 불리 |
| F | **scamcheckhq.com** | **가능** (RDAP 404) | $11.17 | **$11.17** | $33.51 (44,712원) | $55.85 (74,520원) | .com 최저가 대안. "HQ"는 브랜드 느낌 약함 |

가격 출처: A·C·D·F는 Cloudflare Registrar 공식 가격표(`pricing.registrar.cloudflare.com`, 2026-12-01 파싱) 및 도메인 검색 화면. B는 검색 화면에서 "Buy now: scamcheckguide.com for $11.17. Renews at $11.17 per year." 직접 확인. E는 가비아 검색 기준값(2026-11-03, 부가세 포함, 11-01 인상 반영).

### 2-2. 이미 등록된 이름 (후보에서 탈락, 근거 포함)

| 도메인 | 등록일 | 만료 | 현재 모습 |
|---|---|---|---|
| scamcheck.com | 2004-05-04 | 2027-05-04 | GoDaddy 등록, `/lander` 파킹(판매용으로 보임) |
| scamcheck.net | 2002-10-31 | 2027-10-31 | 응답 있음 |
| scamcheck.org | 2025-12-27 | 2027-12-27 | 응답 있음 |
| scamcheck.info | 2015-11-23 | 2027-11-23 | 응답 있음 |
| scamcheck.co | — (.co는 RDAP 미제공) | — | DNS 76.223.54.146 = 파킹 IP, `/lander` 랜더. **미등록 아님** |
| scamcheck.app | 2024-01-01 | 2027-01-01 | Cloudflare 등록 |
| scamcheck.dev | 2026-04-07 | 2027-04-07 | 응답 있음 |
| scamcheck.world | 2026-02-09 | 2027-02-09 | 응답 있음 |
| scamcheck.site | 2026-10-14 | 2027-10-14 | 응답 있음 |
| scamcheck.online | 2025-10-29 | 2027-10-29 | 응답 있음 |
| getscamcheck.com | 2026-07-10 | 2027-07-10 | 응답 있음(최근 등록 — 경쟁자 가능성) |
| scamcheck.kr | 2026-10-05 | 2027-10-05 | DNS 응답 있음 |

> `.kr` 주의: 첫 자동 점검에서 `scamcheck.kr`가 "미등록"으로 나왔으나, KRNIC RDAP을 직접 다시 조회하니 2026-10-05 등록된 실제 레코드였다(스크립트가 레이트리밋에 걸려 404를 받은 것으로 보임). **`scamcheck.kr`은 등록됨, `scamcheck.co.kr`만 미등록**이다. 최종 판단은 이 재확인값을 쓴다.

부수 확인: `fairprice.guide`·`realprice.guide`·`streetprice.guide`·`travelprice.guide`(각 $32.20 정액), `payfairprice.com`·`pricetravelcheck.com`($11.17)도 미등록. 브랜드를 버리고 확장성을 택할 때만 쓸 후보.

### 2-3. 갱신 폭탄 실측 (피해야 할 것)

Porkbun 가격 API 실시간 조회(`api.porkbun.com/api/json/v3/pricing/get`, 2026-12-01, 원본 `_research/dns/porkbun-pricing-2026-12-01.json`). "배수"는 갱신÷첫해.

| TLD | 첫해 | 갱신 | 배수 | 3년 비용 |
|---|---|---|---|---|
| .co | $2.37 | $31.20 | **13.2배** | $64.77 |
| .reviews | $4.63 | $56.13 | 12.1배 | $116.89 |
| .site | $1.96 | $28.84 | 14.7배 | $59.64 |
| .wiki | $2.06 | $26.26 | 12.7배 | $54.58 |
| .store | $2.57 | $43.77 | 17.0배 | $90.11 |
| .world | $2.57 | $37.59 | 14.6배 | $77.75 |
| .info | $3.60 | $22.14 | 6.2배 | $47.88 |
| .travel | $15.96 | $129.25 | 8.1배 | $274.46 |
| .guide | $6.18 | $34.50 | 5.6배 | $75.18 |
| **.com** | **$11.81** | **$11.81** | **1.0배** | **$35.43** |

즉 **Porkbun에서 `.guide`를 첫해 6.18달러에 사면 3년 75.18달러, Cloudflare에서 정액 32.20달러에 사면 3년 96.60달러** — 3년만 보면 Porkbun이 21.42달러 싸고, 5년이면 Porkbun 144.18 vs Cloudflare 161.00으로 역전된다(4년째부터 손해). **2년 이상 쓸 생각이면 갱신가로 비교해야 한다**는 것만 확인하면 된다.

참고로 Namecheap `.com`은 첫해 프로모션 11.28달러·갱신 18.48달러(2026-10-27 보도 기준, 오늘 화면 미확인), IONOS는 첫해 1달러·갱신 20달러로 알려져 있다. 가비아 `.com`은 첫해 20,900원·정가 27,500원, `.co.kr`은 첫해 17,600원·정가 24,200원(부가세 포함).

### 2-4. 등록처 선택 — 왜 Cloudflare인가

| | Cloudflare Registrar | Porkbun | 가비아 |
|---|---|---|---|
| 과금 방식 | 레지스트리 원가 + ICANN 수수료 그대로(마진 0) | 자체 마진, TLD별 프로모션 | 국내 정가 + 부가세 |
| `.com` | $11.17 (등록=갱신) | $11.81 (등록=갱신) | 20,900 / 27,500원 |
| `.guide` | $32.20 (등록=갱신) | $6.18 → $34.50 | 취급(별도 문의) |
| WHOIS 비공개 | 무료 | 무료 | .com 확인 안 됨, .kr 3,300원 |
| 대가 | **DNS를 Cloudflare로 강제**, 환불 불가 | 없음 | 한국어 지원·세금계산서 |
| `.co.kr`/`.kr` | 취급 안 함 | 취급 안 함 | **취급(유일한 선택)** |

- 장기 보유 전제라면 Cloudflare가 가장 싸고, 갱신가가 첫해와 같아 "2년차 폭탄"이 원천적으로 없다. 대신 반드시 Cloudflare 계정 + 네임서버 이전이 따라온다.
- 단, **`.co.kr`을 고르면 가비아(또는 호스팅케이알·카페24)** — KRNIC 인증 등록대행자만 가능하고 대한민국 주소지가 필요하다(프라임은 충족).

---

## 3. 추천 시나리오 (비용·효과 비교)

| 시나리오 | 도메인 | 연 비용 | 3년 | 얻는 것 | 잃는 것 |
|---|---|---|---|---|---|
| **A (추천)** | scamcheck.guide | 42,964원 | 128,891원 | 브랜드 100% 일치, "가이드" 의미, 갱신 고정 | 연 2.9만원을 .com 대비 더 냄 |
| **B (예산)** | scamcheckguide.com | 14,904원 | 44,712원 | .com 신뢰 + 최저가, 갱신 고정 | 이름이 길고 "scamcheck guide" 중복, 오타 유입 |
| **C (한국)** | scamcheck.co.kr | 24,200원 | 66,000원 | 한국 사용자 신뢰, 원화 결제·부가세 처리 | 해외(EN) 유입에 불리, 국가 도메인이라 확장성 낮음 |

- **A와 B의 3년 차액은 84,179원**이다. 그 돈으로 ①짧은 이름의 기억성 ②`scamcheck.` 브랜드 일관성(티스토리·블로그스팟·인스타 소개글에 같은 이름)을 산다고 보면 A가 합리적이고, 애드센스 승인 전 단계라 지출을 아끼고 싶으면 B가 맞다.
- **A+B 병행(추천 상위안)**: `scamcheck.guide`를 대표로 사고, `scamcheckguide.com`을 연 14,904원에 함께 사서 301로 넘기면 오타·`.com` 습관 유입까지 잡는다. 3년 173,603원.
- **D(scamcheck.wiki)·C(scamcheck.place)**는 "가격·스캠"보다 "여행 정보 사전" 쪽으로 확장할 계획이 확실해질 때만. 지금 단계에서 브랜드 의미가 약해 1순위로 두지 않는다.

### 구매 시 실행 체크리스트 (사용자 승인 후)

1. Cloudflare 계정 준비 → Registrar에서 도메인 검색 → **연 $32.20 (또는 선택안) 결제**. 결제는 사용자 승인 사항이라 대신 누르지 않는다.
2. 등록자 정보는 **WHOIS 비공개 기본값** 유지(주소·전화 노출 금지 원칙).
3. 도메인을 Cloudflare DNS에 두고, 아래 GitHub Pages 레코드 설정.
4. `.co.kr`을 고를 경우 가비아에서 등록(개인, 부가세 포함 17,600원), KRNIC 정보보호 서비스 3,300원 선택 검토.

---

## 4. GitHub Pages 연결 — 실제 작업 순서

프로젝트 저장소(`worldlifepedia/Scamcheck`)에 커스텀 도메인을 붙이면 **사이트가 `도메인/` 루트로 올라간다**(현재 `/Scamcheck/` 하위 경로 → 이후 `/`). 내부 링크는 상대경로라 안 깨지지만, 아래는 반드시 같이 바뀐다.

1. **`build.py` 17행** `SITE = "https://scamcheck.guide"` 로 교체 → `python3 build.py` 재생성. canonical·hreflang·JSON-LD·`sitemap.xml`·`robots.txt`가 한 번에 갱신된다.
2. `index.html` 등 루트 문서에 `/Scamcheck/` 절대경로가 남아 있는지 `grep -rn "Scamcheck" .` 로 확인(현재 루트 `index.html`엔 없음, 생성 페이지만 해당).
3. GitHub 저장소 **Settings → Pages → Custom domain**에 도메인 입력 → 저장(`CNAME` 파일 자동 생성).
4. DNS(Cloudflare):
   - apex: `A 185.199.108.153 / .109.153 / .110.153 / .111.153` (+ `AAAA 2606:50c0:8000::153` 등)
   - `www`: `CNAME worldlifepedia.github.io`(저장소 이름 제외)
   - Cloudflare 프록시(주황 구름)는 켜지 말고 **DNS only**로 두는 편이 안전(캐시·HTTPS 충돌 회피). 켤 경우 SSL 모드를 Full로.
   - 와일드카드 레코드 금지(도메인 탈취 위험).
5. **Enforce HTTPS** 체크(인증서 발급까지 최대 24시간).
6. **서치콘솔**: 새 속성(`scamcheck.guide`) 추가. 기존 `google…html` 파일 검증은 경로 속성이라 이전되지 않으므로 **도메인 속성(DNS TXT)**으로 잡는 게 깔끔. `sitemap.xml` 제출, 주요 URL 색인 요청.
7. 예전 주소 정리: `worldlifepedia.github.io/Scamcheck/`는 그대로 살아 있으므로, 새 사이트의 canonical이 새 도메인을 가리키게 두고(이미 1번에서 처리) 가능하면 저장소 루트에 안내 페이지를 두거나 GitHub Pages가 자동 리다이렉트하지 않는다는 점을 감안. 서치콘솔에서 "주소 변경" 도구는 도메인 단위 이동 시 사용 가능.
8. `ads.txt`를 **저장소 루트**에 추가(도메인 루트 `/ads.txt`로 서빙됨):
   ```
   google.com, pub-8979690570392720, DIRECT, f08c47fec0942fa0
   ```

---

## 5. 애드센스 최단 승인 요건

### 5-1. 공식 요건 (문서 원문 기준)

| 요건 | 내용 | 출처 |
|---|---|---|
| 소유·HTML 접근 | 사이트 HTML 소스를 수정해 `<head>`에 코드를 넣을 수 있어야 함. 남의 사이트(예: google.com)로는 계정 개설 불가 | AdSense 고객센터 "Owning the site"(answer/91205) |
| 콘텐츠 | 독창적이고 흥미로운 콘텐츠, 명확한 내비게이션, 스크랩·저작권 침해 콘텐츠 금지 | "Make sure your site's pages are ready"(answer/7299563), 프로그램 정책(answer/48182) |
| 만 18세 이상 | 신청자 본인 | "Eligibility requirements"(answer/9724) |
| **개인정보처리방침** | 데이터 수집·공유·사용, 쿠키·웹비콘·IP 등 기술, **제3자가 쿠키를 놓고 읽는다는 사실**을 명시. "How Google uses data when you use our partners' sites or apps" 링크 허용 | Google Publisher Policies "Privacy disclosures"(publisherpolicies/answer/10437794) |
| 동의(CMP) | EEA·영국은 2024-01-16부터, 스위스는 2024-07-31부터 **Google 인증 CMP + IAB TCF** 없으면 맞춤 광고 불가 | answer/13554116 |
| 사이트 연결 | 사이트 URL 추가 → 코드 스니펫/ads.txt/메타태그 중 하나로 소유 확인 → 검토 요청. 이때 CMP 선택 단계가 나옴 | "Connect your site to AdSense"(answer/7584263) |
| 심사 기간 | 보통 며칠, 길면 2~4주. 코드를 넣은 페이지에 정기 방문이 없으면 지연 | 같은 문서 |

### 5-2. 지금 사이트에서 반드시 손봐야 할 것

| 페이지 | 현재 | 필요한 것 |
|---|---|---|
| About | 151단어 (`/en/about/`) | 운영 주체(익명 브랜드 유지), 데이터 수집·검증 방법, 갱신 주기(2026-11-30 기준), 광고와 데이터의 분리 원칙, 편집 책임. **600단어 이상으로 확장** |
| Privacy | 102단어 (`/en/privacy/`) | 쿠키·제3자(Google) 쿠키·맞춤광고·IP·로그, Google 광고 설정 opt-out 링크(`adssettings.google.com`), `google.com/policies/privacy/partners/` 링크, localStorage 가격 제보 데이터, EEA 동의, **한국 개인정보 보호법 제30조 처리방침 공개**, 문의 이메일. 현재 문구로는 정책 미충족 |
| Contact | **없음** | 이메일 1개(개인정보 격리 원칙상 `worldlifepedia@gmail.com`), 제보·정정 요청 방법, 응답 기한 |
| Terms | **없음** | 가격은 참고용·현장 확인 필요 면책, 데이터 정확성 한계, 금지행위, 지재권 |
| Affiliate disclosure | 있음(Amazon 문구) | 쿠팡 파트너스 문구 병기 |
| Methodology | 있음 | 데이터 출처·기준일·갱신 절차 보강(E-E-A-T) |

### 5-3. 기술 체크

- [x] 모바일 대응·명확한 상단 내비게이션(도시/기준/소개) — 있음
- [ ] `ads.txt` 루트 배치 — 없음
- [ ] 애드센스 코드(또는 `google-adsense-account` 메타태그) 전 페이지 `<head>` — 없음
- [ ] 새 도메인 기준 서치콘솔 등록·사이트맵 제출·색인 확인 — 없음
- [ ] `robots.txt`가 크롤러를 막지 않는지 — 현재 `Allow: /`라 문제 없음
- [ ] 404 페이지 — 없음(권장)
- [ ] EEA 동의: AdSense "개인정보 및 메시지"의 Google 자체 메시지 또는 인증 CMP 선택 — 미설정(검토 요청 화면에서 선택)

### 5-4. 승인 확률을 올리는 순서 (현실적 시간표)

1. **0일**: 도메인 연결 + HTTPS + About/Privacy/Contact/Terms 게시 + `ads.txt` + 사이트맵. (canonical이 새 도메인인 상태로)
2. **1~3일**: 서치콘솔 색인 확인(`site:scamcheck.guide`), 애드센스에 사이트 추가·소유 확인·검토 요청·CMP 선택.
3. **3일~2주**: 심사. 반려되면 사유 문구(대개 "low value content" 또는 "site not ready")에 맞춰 페이지 보강 후 재요청.

**주의 1 — 계정 심사와 사이트 심사는 다르다.** 현재 `ca-pub-8979690570392720`은 계정 자체가 3차 반려·재심사 상태다. ScamCheck는 "새 사이트 추가 → 그 사이트로 검토 요청" 경로를 타므로, 블로그스팟·티스토리와 별개 사이트로 판정된다. 어느 사이트가 반려 사유였는지는 메일에 사유가 없어 확정할 수 없다.
**주의 2 — 경로 단위 등록은 안 된다.** AdSense는 "사이트 URL"을 받고, 실무 안내는 루트 도메인 또는 서브도메인을 넣고 경로·쿼리는 넣지 말라고 한다. 즉 지금 상태로는 `worldlifepedia.github.io`(모든 레포 사이트가 한 사이트로 묶임)로만 등록 가능하고 `/Scamcheck/`만 따로 등록할 수 없다. **커스텀 도메인이 필요한 가장 실질적인 이유가 이것**이다. (공식 문서는 "사이트 URL"이라고만 적고 경로 금지를 명문화하지 않는다 — 커뮤니티·안내 기준, 추론 포함)
**주의 3 — 템플릿 대량 페이지 리스크.** 도시 54개 페이지가 같은 틀에서 데이터만 바뀌는 구조라, 내용이 얇아지면 구글 검색 스팸 정책의 **"scaled content abuse"**(검색 순위 조작 목적의 대량 생성 콘텐츠)에 걸릴 수 있다. 지금은 페이지당 1,000단어 이상 실데이터·출처가 있어 방어되지만, 도시·품목을 기계적으로 늘릴 때는 페이지별 고유 서술(현장 후기, 수법 사례)을 반드시 더해야 한다.

---

## 6. 리스크·주의

1. **GitHub Pages 이용 한도**: 사이트 1GB, **소프트 대역폭 100GB/월**, 빌드 10회/시간. 또 약관에 "온라인 사업·전자상거래·SaaS 목적의 무료 호스팅으로 쓰지 말 것" 문구가 있다. 광고 수익 사이트는 당장 위반은 아니지만, 애드센스로 트래픽이 붙어 월 10만 PV를 넘기면 대역폭이 문제된다. **대비책: 도메인을 Cloudflare에서 사면 이후 Cloudflare Pages(무료·대역폭 무제한·HTTPS 자동)로 옮기기 쉽다.** GitHub Pages는 지금 단계의 호스팅으로 충분하다.
2. **선점 도메인**: `scamcheck.com`(2004년 등록, 만료 2027-05-04)·`scamcheck.co`는 파킹 상태. 브랜드가 커지면 `.com` 오타 유입을 뺏긴다. 지금 사는 건 예산 밖(프리미엄 시세)이라 권하지 않고, `.com` 습관 유입은 `scamcheckguide.com` 병행으로 방어하는 편이 싸다.
3. **갱신가 인상 리스크**: `.com`은 Verisign이 2026-11-01 도매가를 $10.26→$10.97로 올렸고(그래서 지금 $11.17), new gTLD도 레지스트리가 올리면 그대로 반영된다. Cloudflare는 원가 그대로 넘기므로 **인상분만 오르고 마진은 안 붙는다.**
4. **법적 문구**: 가격 데이터는 "정상 범위" 판정이므로 특정 상점 실명 지목은 피하고(현재 데이터는 지역 단위), About/Terms에 참고용·현장 확인 필요 면책을 넣는다. 개인정보처리방침은 한국법(개인정보 보호법)과 애드센스 정책을 동시에 만족해야 한다.
5. **환율**: 달러 결제라 원화 환산은 월별로 흔들린다(오늘 1,334.28원). 카드 해외결제 수수료(보통 1~2%) 별도.

---

## 7. 확인 시각·출처

| 자료 | 시각 | 링크/경로 |
|---|---|---|
| Cloudflare Registrar 공식 TLD 가격표(440행 파싱) | 2026-12-01 | `https://pricing.registrar.cloudflare.com/` |
| Cloudflare 도메인 검색 실화면(구매가·갱신가) | 2026-12-01 | `https://www.cloudflare.com/domains/search?q=…` (scamcheck.guide $32.20/$32.20, scamcheckguide.com $11.17/$11.17, scamcheck.place $17.20/$17.20, scamcheck.wiki $25.20/$25.20, scamcheck.co·.com "Unavailable") |
| Porkbun 공개 가격 API | 2026-12-01 | API 응답 원본 `_research/dns/porkbun-pricing-2026-12-01.json` |
| 레지스트리 RDAP 일괄 조회 결과 | 2026-12-01 | `_research/dns/availability-2026-12-01.json`, `_research/dns/final_check.py` |
| KRNIC RDAP 재확인(.kr/.co.kr) | 2026-12-01 | `https://rdap.nic.or.kr/domain/scamcheck.kr`(등록 2026-10-05), `…/scamcheck.co.kr`(404) |
| 가비아 가격 인상 공지(2026-10-01) 및 11-03 반영값 | 2026-11-03 | `.com` 정가 27,500원, `.kr/.co.kr` 24,200원(부가세 포함) |
| AdSense 자격·페이지 준비 | 2026-12-01 조회 | answer/9724, answer/7299563, answer/91205, answer/7584263, answer/48182 |
| 개인정보 고지 의무 | 2026-12-01 조회 | publisherpolicies/answer/10437794 |
| CMP(EEA·영국·스위스) | 2026-12-01 조회 | answer/13554116 |
| GitHub Pages 커스텀 도메인·한도 | 2026-12-01 조회 | docs.github.com "Managing a custom domain…", "GitHub Pages limits" |
| 검색 스팸 정책(scaled content abuse) | 2026-11-23 갱신본 | developers.google.com/search/docs/essentials/spam-policies |
| 환율 | 2026-11-30 00:02 UTC | open.er-api.com/v6/latest/USD → 1,334.28원 |

## 8. 다음 단계 (누가 무엇을)

- **사용자 결정 1**: A(`scamcheck.guide`) / B(`scamcheckguide.com`) / C(`scamcheck.co.kr`) 중 선택. 결제라서 대신 누르지 않았다.
- **사용자 결정 2(선택)**: A+B 병행으로 `.com` 오타 유입 방어 여부(+연 14,904원).
- **그 다음 자동 진행 가능**: 도메인 연결 후 `build.py` SITE 교체·재빌드, CNAME, DNS 레코드, `ads.txt`, About/Privacy/Contact/Terms 작성, 서치콘솔 등록, 애드센스 사이트 추가까지 — 도메인 구매만 승인되면 나머지는 붙여서 끝낼 수 있다.
