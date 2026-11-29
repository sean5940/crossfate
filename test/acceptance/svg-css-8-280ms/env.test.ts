// @vitest-environment node
/**
 * 테스트 실행 환경 확인(node, plan-qa-05)이다. TC 가 아니라서 이름에 TC-ID 를 쓰지 않는다. TASK-0a 스텁 위에서도 green 이어야 한다.
 *
 * vitest 가 이 디렉터리의 node 시험을 줍는지, TC-010 이 쓰는 ADR-0052 `runAcceptanceDirs`·`OMIKUJI_ACCEPTANCE_BASELINE` 을
 * import 할 수 있는지, 기준 파일이 node 에서 읽히는지 본다. 스텁 반환값은 견주지 않는다.
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OMIKUJI_ACCEPTANCE_BASELINE, runAcceptanceDirs } from "@/test-support/acceptance-run";

const HERE = dirname(fileURLToPath(import.meta.url));

describe("env: svg-css-8-280ms node 실행 환경", () => {
  it("env: runAcceptanceDirs 를 import 하고 앞 증분 디렉터리 기준 수가 있다", () => {
    expect(typeof runAcceptanceDirs).toBe("function");
    expect(OMIKUJI_ACCEPTANCE_BASELINE["test/acceptance/epic-20261119-i2"]).toBeGreaterThanOrEqual(1);
  });

  it("env: node 환경에는 window 가 없고 기준 파일 JSON 을 읽는다", () => {
    expect(typeof (globalThis as { window?: unknown }).window).toBe("undefined");
    const raw = JSON.parse(readFileSync(join(HERE, "disclaimer-baseline.json"), "utf8")) as { sourceCommit?: unknown };
    expect(typeof raw.sourceCommit).toBe("string");
  });
});
