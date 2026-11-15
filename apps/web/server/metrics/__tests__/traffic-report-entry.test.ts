/**
 * 보고 스크립트를 진짜 Node 프로세스로 읽어 import 그래프가 끝까지 풀리는지 본다.
 * 인자 없이 돌려 인자 오류로 끝나므로 네트워크와 Cloudflare 계정에 닿지 않는다.
 * `--experimental-strip-types` 를 항상 앞에 줘서 22.6~22.17 에서도 22.18 이상과 같은 방식으로 파일을 읽는다.
 */

import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

const REPO_ROOT = fileURLToPath(new URL("../../../../../", import.meta.url));

describe("보고 스크립트를 Node 로 직접 실행", () => {
  it(
    "인자 없이 돌리면 표준 출력에 사용법 줄을 내고 종료 코드 2 로 끝난다",
    () => {
      const run = spawnSync(process.execPath, ["--experimental-strip-types", "apps/web/scripts/ops/traffic-report.ts"], {
        cwd: REPO_ROOT,
        encoding: "utf8",
        timeout: 20_000,
      });

      // 모듈을 읽지 못해 죽으면 사용법 줄이 없다. 줄이 있어야 파일을 끝까지 읽고 인자 검사까지 간 것이다.
      expect(run.stdout, `Node 표준 오류: ${run.stderr}`).toMatch(/^사용: node apps\/web\/scripts\/ops\/traffic-report\.ts /m);
      expect(run.status).toBe(2);
    },
    20_000,
  );
});
