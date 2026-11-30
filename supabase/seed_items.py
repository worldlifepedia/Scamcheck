#!/usr/bin/env python3
"""data/cities/*.json -> supabase/items_seed.sql (공식 시세 카탈로그 적재)

사용:
    python3 supabase/seed_items.py                # SQL 파일만 생성
    python3 supabase/seed_items.py --out -         # 표준출력

생성된 items_seed.sql 은 Supabase SQL Editor 에 붙여넣어 실행한다.
가격을 조정한 뒤에는 이 스크립트를 다시 돌려 같은 방식으로 덮어쓰면 된다(on conflict update).
"""
import argparse
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def q(v):
    """SQL 문자열 리터럴"""
    if v is None:
        return "null"
    return "'" + str(v).replace("'", "''") + "'"


def num(v):
    if v is None:
        return "null"
    return repr(float(v))


def rows():
    out = []
    for path in sorted(glob.glob(os.path.join(ROOT, "data", "cities", "*.json"))):
        with open(path, encoding="utf-8") as f:
            c = json.load(f)
        slug = c["slug"]
        country = c.get("countrySlug") or ""
        cur = c["cur"]
        for it in c.get("items", []):
            f0, f1 = it.get("f") or [None, None]
            if not f0 or not f1:
                continue
            out.append((
                slug, it["id"], country, cur, f0, f1,
                it.get("cau"), it.get("rip"), it.get("c"),
            ))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default=os.path.join(ROOT, "supabase", "items_seed.sql"))
    a = ap.parse_args()

    data = rows()
    lines = [
        "-- 자동 생성 파일: python3 supabase/seed_items.py (직접 고치지 말 것)",
        f"-- 도시 {len({r[0] for r in data})}곳 · 품목 {len(data)}개",
        "begin;",
        "create temp table _items (city_slug text, item_id text, country_slug text, cur text,",
        "  fair_low numeric, fair_high numeric, caution numeric, rip_off numeric, cat text) on commit drop;",
    ]
    CHUNK = 200
    for i in range(0, len(data), CHUNK):
        chunk = data[i:i + CHUNK]
        vals = ",\n  ".join(
            "(" + ", ".join([
                q(r[0]), q(r[1]), q(r[2]), q(r[3]), num(r[4]), num(r[5]), num(r[6]), num(r[7]), q(r[8]),
            ]) + ")" for r in chunk)
        lines.append("insert into _items values\n  " + vals + ";")
    lines += [
        "insert into public.items (city_slug, item_id, country_slug, cur, fair_low, fair_high, caution, rip_off, cat, updated_at)",
        "select city_slug, item_id, country_slug, cur, fair_low, fair_high, caution, rip_off, cat, now() from _items",
        "on conflict (city_slug, item_id) do update set",
        "  country_slug = excluded.country_slug, cur = excluded.cur,",
        "  fair_low = excluded.fair_low, fair_high = excluded.fair_high,",
        "  caution = excluded.caution, rip_off = excluded.rip_off,",
        "  cat = excluded.cat, updated_at = now();",
        "commit;",
    ]
    text = "\n".join(lines) + "\n"
    if a.out == "-":
        sys.stdout.write(text)
    else:
        with open(a.out, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"wrote {a.out} ({len(data)} items, {len(text)} bytes)")


if __name__ == "__main__":
    main()
