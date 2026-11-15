/**
 * 운영 스크립트 셋을 진짜 Node 프로세스로 돌려 본다. vitest 와 tsc 는 확장자 없는 상대 경로, `import type` 이 아닌 타입 가져오기,
 * `@/` 별칭을 모두 통과시킨다. Node 가 import 그래프를 실제로 읽는지는 이 시험으로 처음 확인한다.
 *
 * 인자 없이 돌리므로 인자 오류로 끝나 저장소와 wrangler 에 닿지 않는다.
 * 대상 인자와 배포 시각을 줘서 저장소를 여는 곳까지 가는 호출은 넣지 않는다.
 * `--experimental-strip-types` 를 항상 앞에 줘서 22.6~22.17 에서도 22.18 이상과 같은 방식으로 파일을 읽는다.
 * 심볼릭 링크를 낀 경로로 부르는 호출은 `runAsEntry` 가 실경로로 맞춰 견주는지 본다.
 * 각 케이스의 시험 시간 제한은 `spawnSync` 에 준 20초에 맞춘다. vitest 기본 5초면 Node 시작이 느린 기계에서 시험이 먼저 끊긴다.
 */

import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));
const SCRIPT_NAMES = [
  "backfill-opened-at",
  "unopened-rate",
  "refunded-after-open",
  "reaction-tally",
  "conversion-rate",
  "backfill-smoke-markers",
];

describe("운영 스크립트를 Node 로 직접 실행", () => {
  it.each(SCRIPT_NAMES)(
    "%s 를 인자 없이 돌리면 표준 출력에 사용법 줄을 내고 종료 코드 1 로 끝난다",
    (name) => {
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
    },
    20_000,
  );

  it(
    "yearly-revisit 이 받지 않는 인자(--week)를 받으면 표준 출력에 사용법 줄을 내고 종료 코드 1 로 끝난다",
    () => {
      // 인자 없이 돌리면 앱 저장소 길로 정상 종료(0)해서 사용법 줄이 안 나온다. 받지 않는 인자로 인자 오류 길을 탄다.
      const run = spawnSync(
        process.execPath,
        ["--experimental-strip-types", "apps/web/scripts/ops/yearly-revisit.ts", "--week", "2026-10-19"],
        { cwd: REPO_ROOT, encoding: "utf8", timeout: 20_000 },
      );

      expect(run.stdout, `Node 표준 오류: ${run.stderr}`).toMatch(
        /^사용: node apps\/web\/scripts\/ops\/yearly-revisit\.ts /m,
      );
      expect(run.status).toBe(1);
    },
    20_000,
  );

  it(
    "심볼릭 링크 경로로 unopened-rate 를 인자 없이 돌려도 표준 출력에 사용법 줄을 내고 종료 코드 1 로 끝난다",
    () => {
      const linkDir = mkdtempSync(join(tmpdir(), "ops-link-"));
      try {
        // 링크를 만들 수 없는 환경이면 skip 하지 않고 여기서 던져 실패하게 둔다.
        const link = join(linkDir, "unopened-rate.ts");
        symlinkSync(join(REPO_ROOT, "apps/web/scripts/ops/unopened-rate.ts"), link);

        const run = spawnSync(process.execPath, ["--experimental-strip-types", link], {
          cwd: REPO_ROOT,
          encoding: "utf8",
          timeout: 20_000,
        });

        // 링크 경로를 그대로 견주면 main 이 돌지 않아 표준 출력이 비고 종료 코드 0 으로 끝난다.
        expect(run.stdout, `Node 표준 오류: ${run.stderr}`).toMatch(
          /^사용: node apps\/web\/scripts\/ops\/unopened-rate\.ts /m,
        );
        expect(run.status).toBe(1);
      } finally {
        rmSync(linkDir, { recursive: true, force: true });
      }
    },
    20_000,
  );
});
