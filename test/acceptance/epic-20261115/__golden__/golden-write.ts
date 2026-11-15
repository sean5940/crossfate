/**
 * epic-20261115 시험 골든 JSON 을 쓴다. 머리 둘(`source_commit`·`extracted_by`)을 앞에 두고 본문 키는 넘긴 순서 그대로다.
 * 들여쓰기는 2칸이고 끝에 개행을 둔다.
 *
 * 골든 원천은 epic root 가 갈라진 main 커밋 `bf5ee444` 다(테스트 계획 4절 S4a 주).
 * TASK-0a 는 판정 코드를 바꾸지 않았으므로 epic root 에서 뽑아도 그 커밋의 판정과 같다.
 * 그래서 HEAD 가 원천 커밋과 달라도, 판정을 정하는 경로(`JUDGMENT_CODE_PATHS`)가 원천 커밋과 같을 때만 쓴다.
 * 그 경로가 바뀌었으면 다른 판정 값에 원천 커밋을 적는 거짓이 되므로 쓰지 않고 던진다.
 * 경로 목록은 TASK-0a 가 회귀 기준을 뽑을 때 쓴 목록(impl/TASK-0a.md 1절 A8)과 같다.
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const GOLDEN_SOURCE_COMMIT = "bf5ee4443f35ec68ce1816fbc0e92e5e3a72edac";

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
  "epic root(origin/epic/epic-20261115) 작업트리 루트에서 " +
  "corepack pnpm exec vitest run --config test/acceptance/epic-20261115/__golden__/vitest.extract.config.ts 를 돌려 얻었다. " +
  "쓰기 전에 git diff --name-only bf5ee4443f35ec68ce1816fbc0e92e5e3a72edac -- <판정 코드 경로> 가 비었는지 확인한다(golden-write.ts JUDGMENT_CODE_PATHS). " +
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
