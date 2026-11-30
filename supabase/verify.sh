#!/usr/bin/env bash
# Supabase 프로젝트가 생긴 뒤 실제 동작을 확인하는 스크립트.
#   SUPABASE_URL=https://xxxx.supabase.co SUPABASE_KEY=<anon key> bash supabase/verify.sh
set -u
: "${SUPABASE_URL:?SUPABASE_URL 을 넣어주세요}"
: "${SUPABASE_KEY:?SUPABASE_KEY(anon) 을 넣어주세요}"
BASE="${SUPABASE_URL%/}"
PASS=0; FAIL=0
ok()   { PASS=$((PASS+1)); printf '  ok   %s\n' "$1"; }
bad()  { FAIL=$((FAIL+1)); printf 'FAIL   %s  -> %s\n' "$1" "${2:-}"; }

rpc() { # rpc <name> <json>
  curl -sS -m 15 -w '\n%{http_code}' -X POST "$BASE/rest/v1/rpc/$1" \
    -H "apikey: $SUPABASE_KEY" -H "Authorization: Bearer $SUPABASE_KEY" \
    -H 'Content-Type: application/json' -d "$2"
}
body() { printf '%s' "$1" | sed '$d'; }
code() { printf '%s' "$1" | tail -n1; }

CID="verify$(date +%s)$RANDOM"
# 1) 정상 제보 (방콕 공항 택시, 공식 350~580 THB)
R=$(rpc submit_report "{\"p_city\":\"bangkok\",\"p_item\":\"bkk-airport-asok\",\"p_price\":420,\"p_client\":\"$CID\",\"p_place\":\"airport\",\"p_tag\":\"fair\"}")
B=$(body "$R"); C=$(code "$R"); echo "  submit/verified $C $B"
case "$B" in *'"status":"verified"'*) ok "정상가 → verified";; *) bad "정상가 → verified" "$B";; esac

# 2) 30초 내 재제보 → rate_limited_30s
R=$(rpc submit_report "{\"p_city\":\"bangkok\",\"p_item\":\"bkk-airport-asok\",\"p_price\":430,\"p_client\":\"$CID\"}")
B=$(body "$R")
case "$B" in *rate_limited_30s*) ok "30초 제한 동작";; *) bad "30초 제한" "$B";; esac

# 3) 이상치 (3.5x 초과) — 다른 기기 ID
CID2="verify2$(date +%s)$RANDOM"
R=$(rpc submit_report "{\"p_city\":\"bangkok\",\"p_item\":\"bkk-airport-asok\",\"p_price\":99999,\"p_client\":\"$CID2\"}")
B=$(body "$R")
case "$B" in *'"status":"unverified"'*) ok "이상치 → unverified";; *) bad "이상치 → unverified" "$B";; esac

# 4) 없는 품목
R=$(rpc submit_report "{\"p_city\":\"bangkok\",\"p_item\":\"nope-xxx\",\"p_price\":1,\"p_client\":\"$CID2\"}")
B=$(body "$R")
case "$B" in *unknown_item*) ok "없는 품목 거부";; *) bad "없는 품목 거부" "$B";; esac

# 5) 통계
R=$(rpc report_stats '{"p_city":"bangkok","p_item":"bkk-airport-asok"}')
B=$(body "$R")
case "$B" in *'"median"'*) ok "report_stats 응답 $B";; *) bad "report_stats" "$B";; esac

# 6) 허위신고: 3대 → flagged
RID=$(printf '%s' "$B" >/dev/null; rpc submit_report "{\"p_city\":\"bangkok\",\"p_item\":\"bkk-airport-asok\",\"p_price\":450,\"p_client\":\"verify3$(date +%s)a\"}" | sed '$d' | sed -n 's/.*"id":"\([^"]*\)".*/\1/p')
if [ -n "${RID:-}" ]; then
  for i in 1 2 3; do R=$(rpc flag_report "{\"p_report\":\"$RID\",\"p_client\":\"flagger${i}x$RANDOM\"}"); done
  B=$(body "$R")
  case "$B" in *'"status":"flagged"'*) ok "허위신고 3건 → flagged";; *) bad "허위신고 3건" "$B";; esac
else
  bad "허위신고 테스트용 제보 id 확보" "id를 못 받음"
fi

# 7) anon 직접 INSERT 는 거부되어야 한다
R=$(curl -sS -m 15 -w '\n%{http_code}' -X POST "$BASE/rest/v1/reports" \
  -H "apikey: $SUPABASE_KEY" -H "Authorization: Bearer $SUPABASE_KEY" \
  -H 'Content-Type: application/json' \
  -d "{\"city_slug\":\"bangkok\",\"item_id\":\"bkk-airport-asok\",\"price\":1,\"client_id\":\"$CID\"}")
C=$(code "$R"); B=$(body "$R")
case "$C" in 401|403) ok "anon 직접 INSERT 차단 ($C)";; *) bad "anon 직접 INSERT 차단" "$C $B";; esac

echo
echo "$PASS passed, $FAIL failed"
[ "$FAIL" -eq 0 ]
