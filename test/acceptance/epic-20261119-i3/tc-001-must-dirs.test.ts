// @vitest-environment node
/**
 * 앞 증분 인수 시험 네 디렉터리 자식 실행 인수 시험이다. TC-epic-20261119-i3-001 을 다룬다(oracle: integration, baseline: green).
 * `omikuji-draw-i2`~`i5` 를 한 번 돌려 실패·로딩 실패·건너뜀·todo 가 0건이고 시험 수가 기준보다 줄지 않았는지 본다.
 * 이 에픽의 디렉터리는 자식 실행에 넘기지 않는다(자기 자신을 다시 돌리지 않는다).
 *
 * 자식 실행이 1분 안팎 걸려 시험 제한 시간을 330000ms 로 준다. `timeoutMs`(300000)보다 길어야 자식이 먼저 끊긴다.
 */

import { describe, expect, it } from "vitest";

import { OMIKUJI_ACCEPTANCE_BASELINE, runAcceptanceDirs } from "@/test-support/acceptance-run";

/** 테스트 안 독립 상수다. 구현의 목록을 읽어 견주지 않는다. */
const MUST = [
  "test/acceptance/omikuji-draw-i2",
  "test/acceptance/omikuji-draw-i3",
  "test/acceptance/omikuji-draw-i4",
  "test/acceptance/omikuji-draw-i5",
];

describe("TC-epic-20261119-i3-001 앞 증분 인수 시험 디렉터리 넷", () => {
  it(
    "TC-epic-20261119-i3-001 앞 증분 인수 시험 디렉터리 넷을 한 번 돌리면 실패·로딩 실패·건너뜀·todo 가 모두 0건이고 시험 수가 기준보다 줄지 않았다",
    async () => {
      // 머리 단언: 자식 안에서 다시 자식을 띄우지 않고 기준 시험 수가 네 키 모두 1 이상의 정수다.
      expect(process.env.OMIKUJI_NESTED_RUN ?? "", "머리: OMIKUJI_NESTED_RUN").toBe("");
      for (const dir of MUST) {
        const base = OMIKUJI_ACCEPTANCE_BASELINE[dir];
        expect(Number.isInteger(base) && (base ?? 0) >= 1, `머리: OMIKUJI_ACCEPTANCE_BASELINE[${dir}] = ${String(base)}`).toBe(true);
      }

      const run = await runAcceptanceDirs(MUST, { timeoutMs: 300000 });
      const detail = `failedNames=${JSON.stringify(run.failedNames)} skippedNames=${JSON.stringify(run.skippedNames)}`;

      // (1) 디렉터리 집합이 MUST 와 같다.
      expect([...run.dirs], "(1) run.dirs").toEqual(MUST);
      expect(Object.keys(run.perDir).sort(), "(1) run.perDir 의 키").toEqual([...MUST].sort());

      // (2) 디렉터리마다 실패·로딩 실패·건너뜀·todo 가 0이고 전부 통과했으며 시험 수가 기준 이상이다.
      for (const dir of MUST) {
        const count = run.perDir[dir];
        const label = `(2) ${dir} ${JSON.stringify(count)} ${detail}`;
        expect(count?.failed, `${label} failed`).toBe(0);
        expect(count?.failedFiles, `${label} failedFiles`).toBe(0);
        expect(count?.skipped, `${label} skipped`).toBe(0);
        expect(count?.todo, `${label} todo`).toBe(0);
        expect(count?.passed, `${label} passed === total`).toBe(count?.total);
        expect(count?.total ?? 0, `${label} total 이 기준 ${String(OMIKUJI_ACCEPTANCE_BASELINE[dir])} 이상`).toBeGreaterThanOrEqual(OMIKUJI_ACCEPTANCE_BASELINE[dir] ?? 1);
      }

      // (3) 합계도 0이고 이름 목록이 비었다.
      expect(run.failed, `(3) run.failed ${detail}`).toBe(0);
      expect(run.failedFiles, `(3) run.failedFiles ${detail}`).toBe(0);
      expect(run.skipped, `(3) run.skipped ${detail}`).toBe(0);
      expect(run.todo, `(3) run.todo ${detail}`).toBe(0);
      expect([...run.failedNames], "(3) run.failedNames").toEqual([]);
      expect([...run.skippedNames], "(3) run.skippedNames").toEqual([]);
    },
    330000,
  );
});
