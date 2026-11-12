// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 바꾸기 전 커밋으로 만든 결과 행 덤프를 시험 D1 에 넣는다(ADR-0027 6절). 저장 행은 입력만 담아 요청마다 다시 계산하므로 행만 넣으면 새 정의로 보인다.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

import type { BirthInput } from "@crossfate/engines";

import type { D1Database } from "@/lib/db/d1";

/** 덤프 JSON 경로. 저장소 뿌리 기준이다. */
export const LEGACY_RESULT_FIXTURES_PATH: string = "test/acceptance/e2-e3-54-23/__golden__/legacy-results.json";

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

interface LegacyRow {
  id: string;
  input: BirthInput;
  createdAt: string;
}

export async function seedLegacyResults(db: D1Database): Promise<readonly { resultId: string; input: BirthInput }[]> {
  const dump = JSON.parse(readFileSync(resolve(REPO_ROOT, LEGACY_RESULT_FIXTURES_PATH), "utf8")) as { rows: LegacyRow[] };
  const seeded: { resultId: string; input: BirthInput }[] = [];
  for (const row of dump.rows) {
    await db
      .prepare("insert into readings (id, nickname, input, created_at) values (?, ?, ?, ?)")
      .bind(row.id, null, JSON.stringify(row.input), row.createdAt)
      .run();
    seeded.push({ resultId: row.id, input: row.input });
  }
  return seeded;
}
