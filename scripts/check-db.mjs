/**
 * Supabase 연결 점검.
 *
 * 열쇠를 넣고도 제대로 붙었는지 알 수 없으면 화면을 열어 하나씩 눌러 봐야
 * 한다. 그 대신 여기서 한 번에 확인한다. 표가 있는지, 읽고 쓸 수 있는지,
 * 브라우저 열쇠로는 쓰기가 막히는지까지 본다.
 *
 * 사용법: node scripts/check-db.mjs
 */

import { readFile } from "node:fs/promises";
import path from "node:path";

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok });
  console.log(`  ${ok ? "통과" : "실패"}  ${name}${detail ? ` — ${detail}` : ""}`);
}

/** `.env.local` 을 직접 읽는다. Next 없이 도는 스크립트라서다. */
async function loadEnv() {
  const file = path.join(process.cwd(), "apps", "web", ".env.local");
  try {
    const text = await readFile(file, "utf8");
    for (const line of text.split("\n")) {
      const m = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)$/);
      if (!m) continue;
      const value = m[2].trim().replace(/^["']|["']$/g, "");
      if (value && !process.env[m[1]]) process.env[m[1]] = value;
    }
    return file;
  } catch {
    return null;
  }
}

const envFile = await loadEnv();
console.log(`\n[1] 설정`);
console.log(`  ${envFile ? `읽음: ${envFile}` : "apps/web/.env.local 이 없습니다"}`);

const url = process.env.SUPABASE_URL;
// 새 프로젝트는 sb_secret_ 로 시작하는 열쇠를, 예전 프로젝트는
// service_role JWT 를 준다. 둘 다 받되 새 이름을 먼저 본다.
const serviceKey =
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;

check("SUPABASE_URL 이 있다", Boolean(url), url ? url.replace(/https:\/\/([^.]{6}).*/, "https://$1...") : "");
check(
  "비밀 열쇠가 있다",
  Boolean(serviceKey),
  serviceKey
    ? serviceKey.startsWith("sb_secret_")
      ? "새 형식"
      : "예전 형식 (2026년 말 지원 종료)"
    : "",
);

if (!url || !serviceKey) {
  console.log(
    "\n둘 중 하나라도 없으면 파일 저장소로 돕니다. 그대로 두어도 서비스는 동작합니다.",
  );
  console.log("Supabase 를 쓰려면 apps/web/.env.example 을 복사해 채우세요.\n");
  process.exit(1);
}

const { createClient } = await import("@supabase/supabase-js");
const db = createClient(url, serviceKey, { auth: { persistSession: false } });

console.log(`\n[2] 표`);
for (const table of ["readings", "matches", "purchases"]) {
  const { error } = await db.from(table).select("*", { head: true, count: "exact" });
  check(
    `${table} 표가 있다`,
    !error,
    error ? error.message : "",
  );
}

console.log(`\n[3] 읽고 쓰기`);
const probeId = `check-${Date.now().toString(36)}`;
{
  const { error } = await db.from("readings").insert({
    id: probeId,
    nickname: "연결점검",
    input: { date: "1994-03-15" },
  });
  check("서버 열쇠로 쓸 수 있다", !error, error?.message ?? "");
}
{
  const { data, error } = await db
    .from("readings")
    .select()
    .eq("id", probeId)
    .maybeSingle();
  check("쓴 것을 다시 읽는다", !error && data?.nickname === "연결점검", error?.message ?? "");
}

console.log(`\n[4] 이어진 표`);
{
  // 결과를 지우면 그것을 쓴 궁합도 함께 사라져야 한다.
  const partnerId = `${probeId}-b`;
  await db.from("readings").insert({ id: partnerId, input: { date: "1991-08-23" } });
  const matchId = `${probeId}-m`;
  const { error: mErr } = await db
    .from("matches")
    .insert({ id: matchId, reading_a: probeId, reading_b: partnerId });
  check("궁합을 쓸 수 있다", !mErr, mErr?.message ?? "");

  await db.from("readings").delete().eq("id", probeId);
  const { data } = await db.from("matches").select().eq("id", matchId).maybeSingle();
  check("결과를 지우면 궁합도 사라진다", data === null);

  await db.from("readings").delete().eq("id", partnerId);
}

console.log(`\n[5] 브라우저 열쇠`);
const anonKey =
  process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY;
if (!anonKey) {
  console.log("  건너뜀 — 브라우저 열쇠가 없습니다 (없어도 서비스는 돕니다)");
} else {
  const { createClient: createAnon } = await import("@supabase/supabase-js");
  const anon = createAnon(url, anonKey, { auth: { persistSession: false } });
  const { error } = await anon
    .from("readings")
    .insert({ id: `anon-${Date.now().toString(36)}`, input: { date: "2000-01-01" } });
  // 정책이 없으므로 막혀야 정상이다.
  check("브라우저 열쇠로는 쓸 수 없다", Boolean(error), error ? "" : "쓰기가 뚫려 있습니다");
}

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} 통과`);
if (failed.length === 0) {
  console.log("Supabase 가 제대로 붙었습니다. 서버를 다시 띄우면 이쪽에 씁니다.\n");
}
process.exit(failed.length === 0 ? 0 : 1);
