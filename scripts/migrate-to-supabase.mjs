/**
 * 파일에 쌓인 것을 Supabase 로 옮긴다.
 *
 * 파일로 돌리며 만든 결과가 있으면 옮겨준다. 없으면 할 일이 없다.
 * 여러 번 돌려도 같은 것이 두 번 들어가지 않는다.
 *
 * 사용법: node scripts/migrate-to-supabase.mjs [--dry]
 */

import { readFile } from "node:fs/promises";
import path from "node:path";

const dryRun = process.argv.includes("--dry");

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
  } catch {
    // 없으면 환경 변수에 이미 있다고 본다.
  }
}

await loadEnv();

const url = process.env.SUPABASE_URL;
// 새 프로젝트는 sb_secret_ 로 시작하는 열쇠를, 예전 프로젝트는
// service_role JWT 를 준다. 둘 다 받되 새 이름을 먼저 본다.
const key =
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error(
    "SUPABASE_URL 과 비밀 열쇠(SUPABASE_SECRET_KEY)가 있어야 합니다.",
  );
  process.exit(1);
}

/** 파일 저장소를 읽는다. 예전 이름으로 저장된 것도 받아들인다. */
async function loadFileStore() {
  const dir = path.join(process.cwd(), "apps", "web", ".data");
  for (const name of ["store.json", "readings.json"]) {
    try {
      const parsed = JSON.parse(await readFile(path.join(dir, name), "utf8"));
      return {
        source: name,
        readings: parsed.readings ?? {},
        matches: parsed.matches ?? {},
        purchases: parsed.purchases ?? {},
      };
    } catch {
      // 다음 후보.
    }
  }
  return null;
}

const file = await loadFileStore();
if (!file) {
  console.log("옮길 파일이 없습니다. 할 일이 없습니다.");
  process.exit(0);
}

const readings = Object.values(file.readings);
const matches = Object.values(file.matches);
const purchases = Object.values(file.purchases);

console.log(`\n${file.source} 에서 읽었습니다.`);
console.log(`  결과 ${readings.length}건`);
console.log(`  궁합 ${matches.length}건`);
console.log(`  구매 ${purchases.length}건`);

if (dryRun) {
  console.log("\n--dry 라 실제로 옮기지 않았습니다.\n");
  process.exit(0);
}

const { createClient } = await import("@supabase/supabase-js");
const db = createClient(url, key, { auth: { persistSession: false } });

/** 결과를 먼저 넣어야 궁합이 참조할 수 있다. */
async function push(table, rows, label) {
  if (rows.length === 0) {
    console.log(`  ${label} 없음`);
    return;
  }
  const { error } = await db.from(table).upsert(rows, { onConflict: "id" });
  if (error) {
    console.error(`  ${label} 실패 — ${error.message}`);
    process.exitCode = 1;
    return;
  }
  console.log(`  ${label} ${rows.length}건 옮김`);
}

console.log("\n옮기는 중");

await push(
  "readings",
  readings.map((r) => ({
    id: r.id,
    nickname: r.nickname ?? null,
    input: r.input,
    created_at: r.createdAt,
  })),
  "결과",
);

await push(
  "matches",
  matches.map((m) => ({
    id: m.id,
    reading_a: m.a,
    reading_b: m.b,
    created_at: m.createdAt,
  })),
  "궁합",
);

await push(
  "purchases",
  purchases.map((p) => ({
    id: p.id,
    product_id: p.productId,
    target_id: p.targetId,
    transaction_id: p.transactionId,
    settled: p.settled,
    paid_at: p.paidAt,
  })),
  "구매",
);

console.log(
  "\n옮겼습니다. 파일은 그대로 두었으니 확인한 뒤에 지우세요.\n",
);
