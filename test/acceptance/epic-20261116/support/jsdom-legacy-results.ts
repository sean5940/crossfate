/**
 * `@/test-support/legacy-results` 의 jsdom 용 대체 모듈 값이다.
 *
 * 원본은 모듈을 읽는 순간 `fileURLToPath(new URL("../../..", import.meta.url))` 로 저장소 뿌리를 푼다.
 * jsdom 환경에서는 vite 가 이 꼴을 http 주소로 바꿔 `fileURLToPath` 가 「The URL must be of scheme file」 로 던진다
 * (epic-20261115-i2 `support/jsdom-legacy-results.ts` 와 같은 사정). 원본은 엔지니어 소유라 고치지 않는다.
 * 이 모듈은 같은 일을 하되 저장소 뿌리를 `dirname(fileURLToPath(import.meta.url))` 에서 올라가 푼다. 원본을 import 하지 않는다.
 * 경로 상수와 넣는 SQL 은 원본과 같다. 이 에픽 L 덤프 경로 `LEGACY_SUBTYPE_RESULTS_PATH` 는 원본이
 * `@/test-support/subtype-regression` 에 있어 따로 내보낸다. 세 경로 상수가 원본과 같은지는 node env 시험
 * (`integration_test/acceptance/epic-20261116/env.test.ts`)이 지킨다.
 *
 * 쓰는 시험 파일은 머리에 아래 줄을 더한다(상대 경로는 `test/acceptance/epic-20261116/` 바로 아래 시험 파일 기준).
 *
 *   vi.mock("@/test-support/legacy-results", async () => (await import("./support/jsdom-legacy-results")).legacyResultsModuleForJsdom);
 */

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import type { BirthInput } from "@crossfate/engines";

import type { D1Database } from "@/lib/db/d1";

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

export const LEGACY_RESULT_FIXTURES_PATH = "test/acceptance/e2-e3-54-23/__golden__/legacy-results.json";
export const LEGACY_JUDGMENT_RESULTS_PATH = "apps/web/test-support/__fixtures__/legacy-judgment-results.json";
export const LEGACY_SUBTYPE_RESULTS_PATH = "apps/web/test-support/__fixtures__/legacy-subtype-results.json";

interface LegacyRow {
  id: string;
  input: BirthInput;
  createdAt: string;
}

async function seedLegacyResults(
  db: D1Database,
  path: string = LEGACY_RESULT_FIXTURES_PATH,
): Promise<readonly { resultId: string; input: BirthInput }[]> {
  // 시험 안 임시 덤프는 절대 경로로 온다. resolve 는 절대 경로를 그대로 둔다.
  const dump = JSON.parse(readFileSync(resolve(REPO_ROOT, path), "utf8")) as { rows: LegacyRow[] };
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

export const legacyResultsModuleForJsdom = { LEGACY_RESULT_FIXTURES_PATH, LEGACY_JUDGMENT_RESULTS_PATH, seedLegacyResults };
