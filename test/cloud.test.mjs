/* cloud.js 동작 테스트 — node 로 실행 (의존성 없음)
 *   node test/cloud.test.mjs
 */
import fs from "node:fs";
import vm from "node:vm";

const SRC = fs.readFileSync(new URL("../cloud.js", import.meta.url), "utf8");

function memStore() {
  const m = new Map();
  return { get: (k) => (m.has(k) ? m.get(k) : null), set: (k, v) => m.set(k, String(v)), _m: m };
}

function mkEnv(opts = {}) {
  const calls = [];
  const store = memStore();
  const sandbox = {
    SC_CLOUD: opts.cloud === undefined ? { url: "https://demo.supabase.co/", key: "anon-key" } : opts.cloud,
    AbortController: class { constructor() { this.signal = null; } abort() {} },
    crypto: { getRandomValues(a) { for (let i = 0; i < a.length; i++) a[i] = (i * 37 + 11) & 255; return a; } },
    addEventListener() {},
    setTimeout, clearTimeout,
    fetch: (url, init) => {
      calls.push({ url, init });
      const h = opts.handler ? opts.handler(url, init, calls.length) : { ok: true, status: 200, body: {} };
      const r = h instanceof Promise ? h : Promise.resolve(h);
      return r.then((x) => ({
        ok: x.ok !== false,
        status: x.status === undefined ? 200 : x.status,
        text: () => Promise.resolve(typeof x.body === "string" ? x.body : JSON.stringify(x.body || {})),
        json: () => Promise.resolve(x.body || {})
      }));
    }
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(SRC, sandbox);
  sandbox.FPCloud.init({ store });   // 앱 부팅 시점과 동일하게 주입
  return { api: sandbox.FPCloud, store, calls, sandbox };
}

let pass = 0, fail = 0;
const ok = (name, cond, extra) => {
  if (cond) { pass++; console.log("  ok  " + name); }
  else { fail++; console.log("FAIL  " + name + (extra ? "  -> " + JSON.stringify(extra) : "")); }
};

/* 1. 설정 없음 → 조용히 꺼짐 */
{
  const { api } = mkEnv({ cloud: {} });
  ok("설정 없으면 disabled", api.enabled() === false);
  const r = await api.submit({ city: "bangkok", item: "x", price: 1 });
  ok("disabled 상태 submit 은 아무것도 안 보냄", r.ok === false && r.error === "disabled");
}

/* 2. 기기 ID 생성·재사용 */
{
  const { api, store } = mkEnv();
  const a = api.cid(), b = api.cid();
  ok("cid 형식", /^[A-Za-z0-9_-]{8,64}$/.test(a), a);
  ok("cid 재사용", a === b);
  ok("cid 저장됨", store.get("sc_v2_cid") === a);
}

/* 3. 정상 제출 */
{
  const { api, calls } = mkEnv({ handler: () => ({ body: { id: "r1", status: "verified", flags: 0 } }) });
  const r = await api.submit({ city: "bangkok", item: "bkk-airport-asok", price: 420, place: "airport", tag: "fair" });
  ok("submit 성공", r.ok === true && r.status === "verified", r);
  ok("rpc 경로", calls[0].url === "https://demo.supabase.co/rest/v1/rpc/submit_report", calls[0].url);
  const body = JSON.parse(calls[0].init.body);
  ok("anon 키 헤더", calls[0].init.headers.apikey === "anon-key");
  ok("본문 매핑", body.p_city === "bangkok" && body.p_price === 420 && body.p_place === "airport" && body.p_client, body);
}

/* 4. 도배 거절(4xx) → 큐에 쌓지 않음 */
{
  const { api } = mkEnv({ handler: () => ({ ok: false, status: 400, body: { message: "rate_limited_30s" } }) });
  const r = await api.submit({ city: "bangkok", item: "x1", price: 10 });
  ok("rate limit 인식", r.ok === false && r.rateLimited === true && r.queued === false, r);
  ok("rate limit 은 큐 비움", api._queue().length === 0);
}

/* 5. 중복(duplicate) → 큐 안 쌓임 */
{
  const { api } = mkEnv({ handler: () => ({ ok: false, status: 400, body: { message: 'duplicate' } }) });
  const r = await api.submit({ city: "bangkok", item: "x2", price: 10 });
  ok("duplicate 인식", r.ok === false && r.drop === true, r);
}

/* 6. 네트워크 실패 → 큐에 저장, 나중에 flush */
{
  let up = false;
  const { api, calls } = mkEnv({
    handler: () => up ? { body: { id: "r9", status: "verified" } } : { ok: false, status: 0, body: "" }
  });
  // status 0 은 네트워크 실패로 취급되게 하려면 fetch 자체가 reject 해야 한다
  const r1 = await api.submit({ city: "bangkok", item: "x3", price: 99 });
  ok("네트워크 실패는 큐로", r1.queued === true && api._queue().length === 1, { r1, q: api._queue().length });
  up = true;
  const f = await api.flush();
  ok("flush 성공", f.sent === 1 && api._queue().length === 0, f);
}

/* 7. flush 중 네트워크가 계속 죽어 있으면 큐 유지 */
{
  const { api } = mkEnv({ handler: () => Promise.reject(new Error("boom")) });
  const r = await api.submit({ city: "bangkok", item: "x4", price: 5 });
  ok("reject 도 큐로", r.queued === true && api._queue().length === 1, r);
  const f = await api.flush();
  ok("계속 실패하면 큐 유지", f.sent === 0 && api._queue().length === 1, f);
}

/* 8. 큐 상한 50 */
{
  const { api } = mkEnv({ handler: () => Promise.reject(new Error("x")) });
  for (let i = 0; i < 60; i++) await api.submit({ city: "bangkok", item: "q" + i, price: i + 1 });
  ok("큐는 50건까지만", api._queue().length === 50, api._queue().length);
}

/* 9. stats / recent / flag */
{
  const seen = [];
  const { api } = mkEnv({
    handler: (url) => {
      seen.push(url);
      if (url.includes("report_stats")) return { body: { n: 3, verified_n: 2, median: 420 } };
      if (url.includes("/rest/v1/reports")) return { body: [{ id: "a", price: 400, status: "verified" }] };
      if (url.includes("flag_report")) return { body: { flags: 1, status: "verified" } };
      return { body: {} };
    }
  });
  const s = await api.stats("bangkok", "bkk-airport-asok");
  ok("stats", s && s.median === 420, s);
  const r = await api.recent("bangkok", "bkk-airport-asok", 6);
  ok("recent", Array.isArray(r) && r.length === 1, r);
  ok("recent 쿼리", seen.some((u) => u.includes("limit=6") && u.includes("status")), seen);
  const f = await api.flag("11111111-1111-1111-1111-111111111111");
  ok("flag", f && f.flags === 1, f);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
