-- ScamCheck 공유 제보 DB — Supabase (Postgres 15+) 스키마
-- 실행 위치: Supabase Dashboard → SQL Editor → 전체 붙여넣고 Run (여러 번 실행해도 안전)
--
-- 원칙
--  1) 앱은 anon 키만 갖는다(공개 웹). 그래서 테이블 직접 쓰기는 전면 차단하고,
--     쓰기는 SECURITY DEFINER RPC(submit_report / flag_report)로만 허용한다.
--  2) 정상가 범위(0.4x~3.5x) 검증, 중복·도배 제한, IP 해시는 모두 서버(트리거/함수)에서 한다.
--  3) 공개로 읽히는 것은 공식 범위(items)와 살아있는 제보(reports)뿐. 원본 IP는 저장하지 않는다.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 0. 비공개 스키마 (IP 해시 salt 등)
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin noinherit bypassrls; end if;
end $$;

create table if not exists private.app_secrets (
  name text primary key,
  val  text not null
);
insert into private.app_secrets (name, val)
values ('ip_salt', encode(gen_random_bytes(32), 'hex'))
on conflict (name) do nothing;

-- ---------------------------------------------------------------------------
-- 1. 공식 시세 카탈로그 — data/cities/*.json 에서 생성(seed_items.py)
-- ---------------------------------------------------------------------------
create table if not exists public.items (
  city_slug    text not null,
  item_id      text not null,
  country_slug text not null,
  cur          text not null,
  fair_low     numeric not null check (fair_low > 0),
  fair_high    numeric not null check (fair_high >= fair_low),
  caution      numeric,          -- 노란 경고 시작값 (city JSON 의 cau)
  rip_off      numeric,          -- 빨간 바가지 시작값 (city JSON 의 rip)
  cat          text,             -- taxi | food | basic | gift | scam | ticket
  updated_at   timestamptz not null default now(),
  primary key (city_slug, item_id)
);

-- ---------------------------------------------------------------------------
-- 2. 제보
-- ---------------------------------------------------------------------------
create table if not exists public.reports (
  id             uuid primary key default gen_random_uuid(),
  city_slug      text not null,
  item_id        text not null,
  price          numeric not null,
  cur            text,
  place          text not null default 'other',
  place_name     text,
  unit           text,
  tag            text not null default 'fair',
  memo           text,
  status         text not null default 'unverified',
  flags          int  not null default 0,
  want_item_name text,           -- 카탈로그에 없는 '내 품목' 제보일 때만
  want_item_cat  text,
  client_id      text not null,  -- 브라우저가 만든 익명 기기 ID (localStorage)
  ip_hash        text,           -- sha256(ip + private.app_secrets.ip_salt)
  created_at     timestamptz not null default now(),
  constraint reports_price_range check (price > 0 and price < 1e9),
  constraint reports_tag_chk     check (tag in ('fair', 'nego', 'rip', 'scam')),
  constraint reports_status_chk  check (status in ('verified', 'unverified', 'flagged')),
  constraint reports_place_chk   check (place in ('airport','station','market','street','mall','restaurant','hotel','tour','other')),
  constraint reports_memo_len    check (memo is null or char_length(memo) <= 90),
  constraint reports_name_len    check (place_name is null or char_length(place_name) <= 60),
  constraint reports_unit_len    check (unit is null or char_length(unit) <= 20),
  constraint reports_client_chk  check (client_id ~ '^[A-Za-z0-9_-]{8,64}$'),
  constraint reports_want_name   check (want_item_name is null or char_length(want_item_name) between 2 and 40)
);

create index if not exists reports_item_recent on public.reports (city_slug, item_id, created_at desc);
create index if not exists reports_client_time on public.reports (client_id, created_at desc);
create index if not exists reports_ip_time     on public.reports (ip_hash, created_at desc);

-- 같은 기기가 같은 품목에 같은 금액을 하루에 두 번 못 넣는다.
create unique index if not exists reports_dedupe_day
  on public.reports (client_id, item_id, price, ((created_at at time zone 'UTC')::date));

-- ---------------------------------------------------------------------------
-- 3. 허위 신고
-- ---------------------------------------------------------------------------
create table if not exists public.report_flags (
  report_id  uuid not null references public.reports(id) on delete cascade,
  client_id  text not null,
  ip_hash    text,
  created_at timestamptz not null default now(),
  primary key (report_id, client_id)
);

-- ---------------------------------------------------------------------------
-- 4. BEFORE INSERT 트리거 — 서버 측 검증·도배 방지의 핵심
-- ---------------------------------------------------------------------------
create or replace function public.reports_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public, private, pg_temp
as $$
declare
  v_ip     text;
  v_salt   text;
  v_low    numeric;
  v_high   numeric;
  v_cur    text;
  v_cnt    int;
begin
  -- 클라이언트가 보낸 값은 절대 신뢰하지 않는다: 서버가 정한다.
  new.id         := gen_random_uuid();
  new.created_at := now();
  new.flags      := 0;
  new.status     := 'unverified';

  if new.city_slug !~ '^[a-z0-9-]{2,40}$' or new.item_id !~ '^[a-z0-9-]{2,60}$' then
    raise exception 'bad_item_id' using errcode = '22023';
  end if;

  select fair_low, fair_high, cur
    into v_low, v_high, v_cur
    from public.items
   where city_slug = new.city_slug and item_id = new.item_id;

  if found then
    new.cur := v_cur;
    -- 0.4x 미만 · 3.5x 초과는 '검증 대기'로만 남는다 (중앙값·공식 범위에 영향 없음)
    if new.price >= v_low * 0.4 and new.price <= v_high * 3.5 then
      new.status := 'verified';
    end if;
  else
    -- 카탈로그에 없는 품목: 이름이 있는 제안만 허용, 항상 검증 대기
    if new.want_item_name is null or char_length(new.want_item_name) < 2 then
      raise exception 'unknown_item' using errcode = '22023';
    end if;
  end if;

  select val into v_salt from private.app_secrets where name = 'ip_salt';
  v_ip := split_part(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ''), ',', 1);
  v_ip := btrim(coalesce(nullif(v_ip, ''), coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'cf-connecting-ip', '')));
  if v_ip <> '' then
    new.ip_hash := encode(digest(v_ip || coalesce(v_salt, ''), 'sha256'), 'hex');
  else
    new.ip_hash := null;
  end if;

  -- 도배 방지: 같은 기기 30초 1건 / 1시간 5건, 같은 IP 1시간 15건
  select count(*) into v_cnt from public.reports
   where client_id = new.client_id and created_at > now() - interval '30 seconds';
  if v_cnt > 0 then raise exception 'rate_limited_30s' using errcode = 'P0001'; end if;

  select count(*) into v_cnt from public.reports
   where client_id = new.client_id and created_at > now() - interval '1 hour';
  if v_cnt >= 5 then raise exception 'rate_limited_hour' using errcode = 'P0001'; end if;

  if new.ip_hash is not null then
    select count(*) into v_cnt from public.reports
     where ip_hash = new.ip_hash and created_at > now() - interval '1 hour';
    if v_cnt >= 15 then raise exception 'rate_limited_ip' using errcode = 'P0001'; end if;

    -- 같은 IP에서 서로 다른 기기 ID로 같은 품목·같은 금액 반복 → 중복으로 본다
    select count(*) into v_cnt from public.reports
     where ip_hash = new.ip_hash and item_id = new.item_id and price = new.price
       and created_at > now() - interval '10 minutes';
    if v_cnt > 0 then raise exception 'duplicate' using errcode = 'P0001'; end if;
  end if;

  return new;
end $$;

drop trigger if exists reports_before_insert_trg on public.reports;
create trigger reports_before_insert_trg
  before insert on public.reports
  for each row execute function public.reports_before_insert();

-- ---------------------------------------------------------------------------
-- 5. RPC — 앱이 유일하게 쓰는 쓰기 경로
-- ---------------------------------------------------------------------------
create or replace function public.submit_report(
  p_city       text,
  p_item       text,
  p_price      numeric,
  p_client     text,
  p_place      text default 'other',
  p_place_name text default null,
  p_unit       text default null,
  p_tag        text default 'fair',
  p_memo       text default null,
  p_new_name   text default null,
  p_new_cat    text default null
) returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  r public.reports;
begin
  insert into public.reports (city_slug, item_id, price, place, place_name, unit, tag, memo,
                              client_id, want_item_name, want_item_cat)
  values (p_city, p_item, p_price, coalesce(p_place, 'other'), p_place_name, p_unit,
          coalesce(p_tag, 'fair'), p_memo, p_client, p_new_name, p_new_cat)
  returning * into r;

  return jsonb_build_object(
    'id', r.id, 'status', r.status, 'price', r.price, 'cur', r.cur,
    'flags', r.flags, 'created_at', r.created_at);
exception
  when unique_violation then
    raise exception 'duplicate' using errcode = 'P0001';
end $$;

create or replace function public.flag_report(p_report uuid, p_client text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_flags  int;
  v_status text;
  v_salt   text;
  v_ip     text;
  v_hash   text;
begin
  if p_client !~ '^[A-Za-z0-9_-]{8,64}$' then
    raise exception 'bad_client' using errcode = '22023';
  end if;

  select val into v_salt from private.app_secrets where name = 'ip_salt';
  v_ip := btrim(split_part(coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-forwarded-for', ''), ',', 1));
  if v_ip <> '' then v_hash := encode(digest(v_ip || coalesce(v_salt, ''), 'sha256'), 'hex'); end if;

  insert into public.report_flags (report_id, client_id, ip_hash)
  values (p_report, p_client, v_hash)
  on conflict do nothing;

  select count(*) into v_flags from public.report_flags where report_id = p_report;

  update public.reports
     set flags  = v_flags,
         status = case when v_flags >= 3 then 'flagged' else status end
   where id = p_report
  returning status into v_status;

  if v_status is null then
    raise exception 'no_report' using errcode = '22023';
  end if;

  return jsonb_build_object('flags', v_flags, 'status', v_status);
end $$;

-- 한 품목의 집계(중앙값·사분위·최근 제보 수). 앱이 행 전체를 받지 않아도 되게 한다.
create or replace function public.report_stats(p_city text, p_item text)
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'n',          count(*),
    'verified_n', count(*) filter (where status = 'verified'),
    'median',     round(percentile_cont(0.5) within group (order by price) filter (where status = 'verified')::numeric, 2),
    'p25',        round(percentile_cont(0.25) within group (order by price) filter (where status = 'verified')::numeric, 2),
    'p75',        round(percentile_cont(0.75) within group (order by price) filter (where status = 'verified')::numeric, 2),
    'last_at',    max(created_at)
  )
  from public.reports
  where city_slug = p_city and item_id = p_item and status <> 'flagged' and flags < 3;
$$;

-- ---------------------------------------------------------------------------
-- 6. RLS — 읽기만 공개, 쓰기는 RPC로만
-- ---------------------------------------------------------------------------
alter table public.items        enable row level security;
alter table public.reports      enable row level security;
alter table public.report_flags enable row level security;

drop policy if exists items_read on public.items;
create policy items_read on public.items
  for select to anon, authenticated using (true);

drop policy if exists reports_read on public.reports;
create policy reports_read on public.reports
  for select to anon, authenticated
  using (status <> 'flagged' and flags < 3);

-- 테이블 직접 쓰기 차단 (Supabase 기본 권한을 명시적으로 회수)
revoke insert, update, delete, truncate on public.reports from anon, authenticated;
revoke all on public.report_flags from anon, authenticated;
revoke insert, update, delete, truncate on public.items from anon, authenticated;
grant select on public.reports to anon, authenticated;
grant select on public.items to anon, authenticated;
grant all on public.reports, public.report_flags, public.items to service_role;

revoke all on function public.reports_before_insert() from public;
grant execute on function public.submit_report(text, text, numeric, text, text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.flag_report(uuid, text) to anon, authenticated;
grant execute on function public.report_stats(text, text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 7. 운영용 뷰 — 신규 품목 제안 검토 (service_role/대시보드에서만)
-- ---------------------------------------------------------------------------
create or replace view public.suggested_items as
  select city_slug, want_item_name, want_item_cat,
         count(*) as reports, count(distinct client_id) as devices,
         round(percentile_cont(0.5) within group (order by price)::numeric, 2) as median_price,
         max(created_at) as last_at
    from public.reports
   where want_item_name is not null and status <> 'flagged'
   group by city_slug, want_item_name, want_item_cat
  having count(*) >= 3 and count(distinct client_id) >= 3
   order by count(*) desc;
revoke all on public.suggested_items from anon, authenticated;
