/**
 * epic-20261115-i2 시험 골든 JSON 을 쓴다. 머리 둘(`source_commit`·`extracted_by`)을 앞에 두고 본문 키는 넘긴 순서 그대로다.
 * 들여쓰기는 2칸이고 끝에 개행을 둔다.
 *
 * 골든 원천은 이 증분의 바꾸기 전 커밋 `JUDGMENT_BASE_COMMIT`(80fa6060, ADR-0040 2.5)이다.
 * 1증분 `test/acceptance/epic-20261115/__golden__/golden-write.ts` 를 잇고 기준 커밋만 바꿨다.
 * HEAD 가 원천 커밋과 달라도 판정을 정하는 경로(`JUDGMENT_CODE_PATHS`)가 원천 커밋과 같을 때만 쓴다.
 * 그 경로가 바뀌었으면 다른 판정 값에 원천 커밋을 적는 거짓이 되므로 쓰지 않고 던진다.
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** `apps/web/test-support/judgment-base.ts` 의 `JUDGMENT_BASE_COMMIT` 과 같은 값이다. 머리 단언은 TC-005 파일이 한다. */
export const GOLDEN_SOURCE_COMMIT = "80fa60607fa6aa78bce6471148ce53bc44e4c267";

/** 판정 값과 소축·유형 목록을 정하는 경로다. 원천 커밋 뒤 이 경로에 바뀐 것이 있으면 쓰지 않는다. */
export const JUDGMENT_CODE_PATHS: readonly string[] = [
  "packages/axes",
  "packages/match",
  "packages/engines/src/saju",
  "packages/narrate/src/locales",
  "packages/narrate/src/profile.ts",
  "apps/web/server/results",
  "apps/web/server/result-view/result-reading.ts",
  "apps/web/server/fortune-calendar",
];

export const EXTRACTED_BY =
  "epic root(origin/epic/epic-20261115-i2) 위 TASK-0d 작업트리 루트에서 " +
  "corepack pnpm exec vitest run --config test/acceptance/epic-20261115-i2/__golden__/vitest.extract.config.ts 를 돌려 얻었다. " +
  "쓰기 전에 git diff --name-only 80fa60607fa6aa78bce6471148ce53bc44e4c267 -- <판정 코드 경로> 가 비었는지 확인한다(golden-write.ts JUDGMENT_CODE_PATHS). " +
  "apps/web·packages 는 바꾸지 않았다";

function assertJudgmentCodeUnchanged(): void {
  const changed = execFileSync("git", ["diff", "--name-only", GOLDEN_SOURCE_COMMIT, "--", ...JUDGMENT_CODE_PATHS], {
    encoding: "utf8",
  }).trim();
  if (changed !== "") {
    throw new Error(`판정 코드가 ${GOLDEN_SOURCE_COMMIT} 뒤에 바뀌어 골든을 쓰지 않는다. 바뀐 파일 = ${changed}`);
  }
}

/** `name` 은 `__golden__` 폴더 안 파일 이름이다. */
export function writeGolden(name: string, body: Record<string, unknown>): void {
  assertJudgmentCodeUnchanged();
  const file = { source_commit: GOLDEN_SOURCE_COMMIT, extracted_by: EXTRACTED_BY, ...body };
  writeFileSync(fileURLToPath(new URL(name, import.meta.url)), `${JSON.stringify(file, null, 2)}\n`);
}
