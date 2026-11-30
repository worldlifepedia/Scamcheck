# ScamCheck 공유 제보 DB (Supabase) — 준비물과 연동 순서

지금 ScamCheck의 제보·허위신고는 **브라우저 localStorage에만** 남고, 앱 화면에도 "이 브라우저에만 저장됩니다"라고 적혀 있다.
이 폴더는 그것을 다중 사용자 공유 DB로 바꾸기 위한 **스키마·시드·클라이언트·검증 스크립트**를 미리 만들어 둔 것이다.
계정/프로젝트 생성만 사용자 승인이 필요하고, 그 뒤로는 아래 순서대로 실행하면 된다.

```
supabase/
  schema.sql      테이블·트리거·RPC·RLS 전체 (여러 번 실행해도 안전)
  items_seed.sql  data/cities/*.json 28도시 · 524품목 자동 생성 시세 카탈로그
  seed_items.py   위 파일 생성기 (가격 수정 후 다시 돌린다)
  verify.sh       프로젝트 생성 후 실제 RPC 동작을 확인하는 테스트
../cloud.js       앱에서 쓰는 클라이언트 (의존성 없음, 설정 없으면 자동으로 꺼짐)
../test/cloud.test.mjs  cloud.js 단위 테스트 21건
```

## 1. 무료 티어로 되는가 — 조건과 한계 (supabase.com/pricing, 2026-11-30 확인)

| 항목 | 무료 플랜 | 이 기능에 미치는 영향 |
|---|---|---|
| 프로젝트 수 | 활성 2개 | ScamCheck 1개면 충분 |
| DB 용량 | 500MB | 제보 1건 ≈ 0.5KB → **약 100만 건**. 당분간 무관 |
| API 요청 | 무제한 | 조회·제출 모두 무제한 |
| Egress | 5GB/월 | 제보 조회는 작아서 문제 없음. 도시 팩은 지금처럼 GitHub Pages에서 받는다 |
| Edge Functions | 50만 호출/월 | **쓰지 않는 설계** (검증·도배 방지는 전부 Postgres 트리거) |
| **프로젝트 일시정지** | **7일간 활동이 적으면 자동 일시정지** | ⚠️ 방문자가 없으면 DB가 잠들어 제보가 안 올라간다. 정지 후 1년 내 대시보드에서 재개 가능 |

**일시정지 대응**: ① 방문이 하루 몇 건만 있어도 정지되지 않는다(공식 문서: "a few user requests to the database each day over the previous week is enough"). ② 그래도 불안하면 `report_stats`를 하루 1회 호출하는 GitHub Actions cron을 두면 된다(무료). ③ 정지되면 앱은 저장 실패를 큐에 쌓아 두므로, 재개 후 자동으로 올라간다 — 데이터가 사라지지는 않는다.

## 2. 계정·프로젝트 만들기 (사용자 승인 필요)

1. https://supabase.com/dashboard → **Continue with GitHub** → `worldlifepedia` 계정으로 로그인 (또는 `worldlifepedia@gmail.com` 이메일 가입 + 메일 인증).
2. New project: 이름 `scamcheck`, 리전은 **Seoul 또는 Tokyo**(가까운 곳), DB 비밀번호는 자동 생성값을 **볼트에 저장**한다.
3. Project Settings → API 에서 **Project URL** 과 **anon public key** 를 복사한다.

> anon 키는 공개되어도 되는 키다. 테이블 직접 쓰기는 `schema.sql`에서 전면 차단했고, 쓰기는 검증 RPC 두 개로만 가능하다.

## 3. 스키마·시드 넣기

```sql
-- Supabase Dashboard → SQL Editor
-- 1) supabase/schema.sql 전체 실행
-- 2) supabase/items_seed.sql 전체 실행
```
시세를 고칠 때는 `python3 supabase/seed_items.py` 로 `items_seed.sql`을 다시 만들고 다시 실행하면 된다(업서트).

## 4. 앱에 연결 (config만 넣으면 켜진다)

`index.html` 의 `<head>` 안, `app.js` 앞에:

```html
<script>window.SC_CLOUD = { url: "https://<project>.supabase.co", key: "<anon key>" };</script>
<script src="cloud.js" defer></script>
```
`cloud.js`는 `window.SC_CLOUD`가 비어 있으면 **아무 동작도 하지 않으므로**, 설정을 지우면 곧바로 지금의 로컬 전용 동작으로 돌아간다.

### app.js 에서 바꿀 지점 (3곳)

| 위치 | 지금 | 바꿀 것 |
|---|---|---|
| `openReport()` 의 `$("#rSubmit").onclick` (제보 저장) | `S.addReport(...)` 만 | 로컬 저장은 그대로 두고 `FPCloud.submit({ city: city.slug, item: it.id, price: v, place: sel.place, placeName, unit: sel.unit, tag: sel.tag, memo })` 를 함께 호출. 응답이 `queued:true` 면 토스트에 "오프라인 · 연결되면 자동 전송"을 덧붙인다 |
| `reportRows()` / 판정 카드의 중앙값 | 로컬 제보만으로 median 계산 | `FPCloud.stats(city.slug, it.id)` 로 서버 중앙값·건수를 받아 **로컬이 0건일 때도** 표시. 서버 값이 있으면 "최근 N건 중앙값"으로 표기 |
| `[data-flag]` 허위신고 버튼 | `S.flagReport(it.id, rid)` | `FPCloud.flag(serverReportId)` 도 호출. 서버 RPC가 3건에서 자동으로 `flagged` 처리하고 그 행은 이후 조회에서 사라진다 |

추가로 손볼 카피: `openReport()` 하단 안내문 `"이 브라우저에만 저장됩니다 · 서버 전송 없음"` → `"익명으로 공유됩니다 · IP는 해시로만 저장"`(EN: `"Shared anonymously · IP stored only as a hash"`). 제보 폼의 `rep-guide` 문구도 "내 브라우저" 기준이 아니라 서버 기준으로 다듬는다.

## 5. 서버가 보장하는 것 (앱을 믿지 않는다)

- **정상가 검증**: `items` 의 공식 범위(`f[0]`~`f[1]`)를 기준으로 `0.4x ~ 3.5x` 안이면 `verified`, 밖이면 `unverified`. 클라이언트가 보낸 `status`·`cur`·`created_at`·`id`·`flags` 는 **전부 무시하고 서버가 다시 채운다**.
- **금액·문자 검증**: `price` 0 초과 10억 미만, `memo` 90자, `place_name` 60자, `tag`/`place` 화이트리스트, `client_id` 형식 검사.
- **도배 방지**: 같은 기기 30초 1건 / 1시간 5건, 같은 IP 1시간 15건, 같은 기기·같은 품목·같은 금액은 하루 1건(유니크 인덱스), 같은 IP에서 기기 ID만 바꿔 같은 금액 반복은 10분간 차단.
- **허위신고**: `(report_id, client_id)` 유니크 → 한 기기가 같은 제보를 여러 번 신고해도 1회. 3건에서 자동 `flagged`, 이후 `reports_read` 정책에서 조회 불가.
- **읽기**: `status <> 'flagged' and flags < 3` 행만 anon 에게 공개. 원본 IP는 저장하지 않고 `sha256(ip + 비공개 salt)`만 남긴다(salt는 `private.app_secrets`, anon 접근 불가).

## 6. 프로젝트 만든 직후 검증

```bash
SUPABASE_URL=https://<project>.supabase.co SUPABASE_KEY=<anon key> bash supabase/verify.sh
```
확인 항목: 정상가 제보 → `verified` / 이상치 제보 → `unverified` / 30초 내 재제보 → `rate_limited_30s` / 없는 품목 → `unknown_item` / `report_stats` 응답 / 허위신고 3회 → `flagged` 후 조회에서 사라짐 / anon 키로 `reports` 직접 INSERT → 거부.

> 이 SQL은 PostgreSQL 파서(libpg_query)로 **문법·PL/pgSQL 본문 검증까지 통과**했다. 다만 실제 실행은 프로젝트가 생긴 뒤에만 가능하므로, 위 `verify.sh`로 한 번 돌려 확인하는 것이 마지막 단계다.

## 7. 나중에 손볼 것

- 카탈로그에 없는 **'내 품목' 제보**는 지금 항상 `unverified`로만 쌓인다. `suggested_items` 뷰에서 서로 다른 기기 3대 이상이 같은 이름을 제보하면 검토 후 `items`에 정식 등록하는 흐름이 자연스럽다.
- 제보 목록의 표시 이름·메모는 사용자 입력이라 **모더레이션 수단**이 필요하다(대시보드에서 `status='flagged'` 처리 또는 금칙어 트리거). 지금 스키마는 길이 제한만 건다.
- 트래픽이 커지면 `reports`의 오래된 행을 월 단위로 `report_archive`로 옮기고 `report_stats`는 사전집계 테이블을 보게 한다(500MB 안에서 수년 쓸 수 있지만 조회 비용이 먼저 는다).
