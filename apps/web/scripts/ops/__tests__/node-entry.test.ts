/**
 * 운영 스크립트 셋을 진짜 Node 프로세스로 돌려 본다. vitest 와 tsc 는 확장자 없는 상대 경로, `import type` 이 아닌 타입 가져오기,
 * `@/` 별칭을 모두 통과시킨다. Node 가 import 그래프를 실제로 읽는지는 이 시험으로 처음 확인한다.
 *
 * 인자 없이 돌리므로 인자 오류로 끝나 저장소와 wrangler 에 닿지 않는다.
 * 대상 인자와 배포 시각을 줘서 저장소를 여는 곳까지 가는 호출은 넣지 않는다.
 * `--experimental-strip-types` 를 항상 앞에 줘서 22.6~22.17 에서도 22.18 이상과 같은 방식으로 파일을 읽는다.
 */

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const SCRIPT_NAMES = ["backfill-opened-at", "unopened-rate", "refunded-after-open"];

describe("운영 스크립트를 Node 로 직접 실행", () => {
  it.each(SCRIPT_NAMES)("%s 를 인자 없이 돌리면 표준 출력에 사용법 줄을 내고 종료 코드 1 로 끝난다", (name) => {
    const run = spawnSync(process.execPath, ["--experimental-strip-types", `apps/web/scripts/ops/${name}.ts`], {
      cwd: REPO_ROOT,
      encoding: "utf8",
      timeout: 20_000,
    });

    // 모듈을 읽지 못해 죽어도 종료 코드는 1 이다. 사용법 줄이 표준 출력에 있어야 파일을 끝까지 읽고 인자 검사까지 간 것이다.
    expect(run.stdout, `Node 표준 오류: ${run.stderr}`).toMatch(
      new RegExp(`^사용: node apps/web/scripts/ops/${name}\\.ts `, "m"),
    );
    expect(run.status).toBe(1);
  });
});
