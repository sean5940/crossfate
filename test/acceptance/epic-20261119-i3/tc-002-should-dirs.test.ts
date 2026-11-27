// @vitest-environment node
/**
 * 뽑기 계보의 나머지 인수 시험 디렉터리 넷 자식 실행 인수 시험이다. TC-epic-20261119-i3-002 를 다룬다(oracle: integration).
 * (가) 네 디렉터리를 한 번 돌려 실패와 로딩 실패가 0건인지 본다. 건너뜀 수는 0 을 요구하지 않는다(AC-002 는 실패 0건이다).
 * (나) 판정 기준이 기대는 앞 증분 이벤트 시험 셋(`WATCH`)이 파일에 있고 실패·건너뜀 이름에 없는지 본다.
 * 쓰는 시점에는 기준 커밋에서 `TC-epic-20261119-001` 이 실패하므로 (가) 의 실패 0건 단언이 깨진다(red-first).
 *
 * 자식 실행이 1분 안팎 걸려 시험 제한 시간을 330000ms 로 준다. `timeoutMs`(300000)보다 길어야 자식이 먼저 끊긴다.
 * 이 에픽의 디렉터리는 자식 실행에 넘기지 않는다.
 */

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OMIKUJI_ACCEPTANCE_BASELINE, runAcceptanceDirs } from "@/test-support/acceptance-run";

/** 테스트 안 독립 상수다. 구현의 목록을 읽어 견주지 않는다. */
const SHOULD = [
  "test/acceptance/omikuji-draw",
  "test/acceptance/epic-20261119",
  "test/acceptance/epic-20261119-i2",
  "integration_test/acceptance/omikuji-draw",
];

/** 판정 기준이 기대는 이벤트 시험 앞머리다(앞 증분 계획의 omikuji_draw·공유·구매 이벤트 TC). */
const WATCH = ["TC-epic-20261119-i2-003", "TC-epic-20261119-i2-005", "TC-epic-20261119-i2-007"];

const REPO_ROOT = fileURLToPath(new URL("../../../", import.meta.url));

/** 앞 증분(i2) 인수 시험 디렉터리 아래 `.ts`·`.tsx` 파일의 글을 이어 붙인다. */
function readI2Sources(): string {
  const dir = join(REPO_ROOT, "test/acceptance/epic-20261119-i2");
  const files = readdirSync(dir, { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".ts") || name.endsWith(".tsx"));
  return files.map((name) => readFileSync(join(dir, name), "utf8")).join("\n");
}

/** 글에 `needle` 이 나온 횟수다. */
function countOf(text: string, needle: string): number {
  return text.split(needle).length - 1;
}

describe("TC-epic-20261119-i3-002 뽑기 계보의 나머지 인수 시험 디렉터리 넷", () => {
  it(
    "TC-epic-20261119-i3-002 뽑기 계보의 나머지 인수 시험 디렉터리 넷을 한 번 돌리면 실패와 로딩 실패가 0건이고 판정 기준이 기대는 이벤트 시험이 통과한 쪽에 있다",
    async () => {
      // 머리 단언: 자식 안에서 다시 자식을 띄우지 않고 기준 시험 수가 네 키 모두 1 이상의 정수다.
      expect(process.env.OMIKUJI_NESTED_RUN ?? "", "머리: OMIKUJI_NESTED_RUN").toBe("");
      for (const dir of SHOULD) {
        const base = OMIKUJI_ACCEPTANCE_BASELINE[dir];
        expect(Number.isInteger(base) && (base ?? 0) >= 1, `머리: OMIKUJI_ACCEPTANCE_BASELINE[${dir}] = ${String(base)}`).toBe(true);
      }

      // (가) 네 디렉터리를 한 번 돌린다.
      const run = await runAcceptanceDirs(SHOULD, { timeoutMs: 300000 });
      const detail = `failedNames=${JSON.stringify(run.failedNames)} skippedNames=${JSON.stringify(run.skippedNames)}`;

      expect(Object.keys(run.perDir).sort(), "(가) run.perDir 의 키").toEqual([...SHOULD].sort());
      for (const dir of SHOULD) {
        const count = run.perDir[dir];
        const label = `(가) ${dir} ${JSON.stringify(count)} ${detail}`;
        expect(count?.failed, `${label} failed`).toBe(0);
        expect(count?.failedFiles, `${label} failedFiles`).toBe(0);
        expect(count?.total ?? 0, `${label} total 이 기준 ${String(OMIKUJI_ACCEPTANCE_BASELINE[dir])} 이상`).toBeGreaterThanOrEqual(OMIKUJI_ACCEPTANCE_BASELINE[dir] ?? 1);
      }
      expect([...run.failedNames], `(가) run.failedNames ${detail}`).toEqual([]);

      // (나) 이벤트 시험 앞머리가 파일에 있고 실패·건너뜀 이름에 없다. 이름은 vitest fullName 이라 describe 이름이 앞에 붙으므로 includes 로 견준다.
      const sources = readI2Sources();
      for (const prefix of WATCH) {
        expect(countOf(sources, prefix), `(나) ${prefix} 가 epic-20261119-i2 파일 글에 나온 횟수`).toBeGreaterThanOrEqual(1);
        expect(run.failedNames.filter((name) => name.includes(prefix)), `(나) ${prefix} 가 든 실패 이름 ${detail}`).toEqual([]);
        expect(run.skippedNames.filter((name) => name.includes(prefix)), `(나) ${prefix} 가 든 건너뜀 이름 ${detail}`).toEqual([]);
      }
    },
    330000,
  );
});
