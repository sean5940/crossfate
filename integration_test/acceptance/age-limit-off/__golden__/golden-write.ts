/**
 * 골든 JSON 을 쓴다. 머리 셋(`source_commit`·`extracted_by`·`selector_basis`)을 앞에 두고 본문 키는 넘긴 순서 그대로다.
 * 들여쓰기는 2칸이고 끝에 개행을 둔다.
 * 원천 커밋 뒤 앱 코드가 바뀐 작업트리에서는 쓰지 않고 던진다. 다른 판에서 뽑은 값에 원천 커밋을 적는 거짓을 막는다.
 * 꼴은 epic-20261104 `__golden__/golden-write.ts` 와 같다.
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

/** `git merge-base origin/main origin/epic/age-limit-off` 의 출력이다. */
export const GOLDEN_SOURCE_COMMIT = "bf5ee4443f35ec68ce1816fbc0e92e5e3a72edac";

export const EXTRACTED_BY =
  "git worktree add --detach <작업트리 경로> bf5ee4443f35ec68ce1816fbc0e92e5e3a72edac 로 원천 커밋만 꺼내고 " +
  "그 작업트리에서 corepack pnpm install --frozen-lockfile --prefer-offline 를 돌린 뒤, " +
  "integration_test/acceptance/age-limit-off/support/world.ts·world-db.ts 와 같은 폴더 __golden__ 의 *.extract.tsx·golden-write.ts·vitest.extract.config.ts 를 같은 상대 경로로 복사해 " +
  "그 작업트리 루트에서 corepack pnpm exec vitest run --config integration_test/acceptance/age-limit-off/__golden__/vitest.extract.config.ts 를 돌려 얻었다. " +
  "에픽 작업트리의 apps/web·packages 는 바꾸지 않았다";

/**
 * 원천 커밋에서 뽑는지 확인한다. HEAD 가 원천 커밋이거나, 원천 커밋에 있던 앱 코드·패키지·의존성 파일 가운데
 * 바뀌거나 지워진 것이 없어야 한다. 인수 시험과 `.planning` 은 렌더에 들지 않아 원천 커밋 뒤에 바뀌어도 된다.
 */
function assertAtSourceCommit(): void {
  const head = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
  if (head === GOLDEN_SOURCE_COMMIT) return;
  const changed = execFileSync(
    "git",
    ["diff", "--name-only", "--diff-filter=MD", GOLDEN_SOURCE_COMMIT, "--", "apps/web", "packages", "package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml", "tsconfig.json", "vitest.config.ts"],
    { encoding: "utf8" },
  ).trim();
  if (changed !== "") throw new Error(`골든 추출은 ${GOLDEN_SOURCE_COMMIT} 에서만 한다. 원천 커밋 뒤 바뀐 파일: ${changed}`);
}

/** `name` 은 `__golden__` 폴더 안 파일 이름이다. */
export function writeGolden(name: string, body: Record<string, unknown>): void {
  assertAtSourceCommit();
  const file = { source_commit: GOLDEN_SOURCE_COMMIT, extracted_by: EXTRACTED_BY, ...body };
  writeFileSync(fileURLToPath(new URL(name, import.meta.url)), `${JSON.stringify(file, null, 2)}\n`);
}
