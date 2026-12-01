// @vitest-environment node
/**
 * 뽑기 계보 앞 증분 인수 시험 디렉터리를 자식 vitest 로 한 번 돌리는 인수 시험이다. TC-three-js-bucket-011 을 본다
 * (oracle: integration; observes: EVT-three-js-bucket-02~05; baseline: green).
 *
 * ADR-0052 `runAcceptanceDirs` 가 저장소 루트에서 자식 `corepack pnpm test` 를 띄워 JSON 리포트를 센다.
 * 자식은 300초까지 걸릴 수 있어 이 시험에만 제한 시간 330000ms 를 준다(테스트 계획 4절).
 * 실패는 이 에픽 전 main 부터 red 인 연출 시각 시험 둘(KNOWN_RED) 안에만 있어야 한다.
 * 판정 지표가 기대는 이벤트 시험 앞머리(WATCH)가 파일 텍스트에 있고 실패·건너뜀 이름에 없는지도 본다.
 */

import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { OMIKUJI_ACCEPTANCE_BASELINE, runAcceptanceDirs } from "@/test-support/acceptance-run";

/** 테스트 안 독립 상수다. 구현의 목록을 읽어 견주지 않는다. */
const DIRS = ["test/acceptance/epic-20261119-i2"];
const WATCH = ["TC-epic-20261119-i2-003", "TC-epic-20261119-i2-007", "TC-epic-20261119-i2-010"];
/** 이 에픽 전 main 부터 red 인 연출 시각 시험 둘이다(svg-css-8-280ms 의 시간 값 고침 PR #935 가 머지되지 않았다). */
const KNOWN_RED = ["TC-epic-20261119-i2-014", "TC-epic-20261119-i2-015"];

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/** 디렉터리 아래 `.ts`·`.tsx` 파일 텍스트 전부다. */
function readSources(dir: string): string[] {
  const texts: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) texts.push(...readSources(full));
    else if (/\.tsx?$/.test(name)) texts.push(readFileSync(full, "utf8"));
  }
  return texts;
}

function countOf(texts: readonly string[], needle: string): number {
  return texts.reduce((sum, text) => sum + text.split(needle).length - 1, 0);
}

describe("TC-three-js-bucket-011 뽑기 계보 앞 증분 인수 시험", () => {
  it(
    "TC-three-js-bucket-011 뽑기 계보 앞 증분 인수 시험 디렉터리를 한 번 돌리면 실패가 이 에픽 전부터 red 인 연출 시각 시험 둘 안에만 있고 로딩 실패가 0건이며 판정 지표가 기대는 뽑기·본편·결제 이벤트 시험이 통과한 쪽에 있다",
    async () => {
      // 머리
      expect(process.env.OMIKUJI_NESTED_RUN ?? "", "머리: OMIKUJI_NESTED_RUN 이 비어 있다").toBe("");
      for (const dir of DIRS) {
        const floor = OMIKUJI_ACCEPTANCE_BASELINE[dir];
        expect(floor, `머리: ${dir} 기준 시험 수`).toBeDefined();
        expect(Number.isInteger(floor) && (floor ?? 0) >= 1, `머리: ${dir} 기준 시험 수는 1 이상 정수`).toBe(true);
      }
      expect(KNOWN_RED, "머리: KNOWN_RED 는 정확히 둘").toEqual(["TC-epic-20261119-i2-014", "TC-epic-20261119-i2-015"]);
      expect(KNOWN_RED.filter((prefix) => WATCH.includes(prefix)), "머리: KNOWN_RED 와 WATCH 가 겹치지 않는다").toEqual([]);
      const texts = DIRS.flatMap((dir) => readSources(join(REPO_ROOT, dir)));

      // (가)
      const run = await runAcceptanceDirs(DIRS, { timeoutMs: 300_000 });
      const detail = `failedNames=${JSON.stringify(run.failedNames)} skippedNames=${JSON.stringify(run.skippedNames)}`;
      expect(Object.keys(run.perDir).sort(), "(가) perDir 키").toEqual([...DIRS].sort());
      for (const dir of DIRS) {
        const count = run.perDir[dir];
        expect(count?.failedFiles, `(가) ${dir} failedFiles 0. ${detail}`).toBe(0);
        expect(count?.total ?? 0, `(가) ${dir} total 이 기준 이상`).toBeGreaterThanOrEqual(OMIKUJI_ACCEPTANCE_BASELINE[dir] ?? Number.POSITIVE_INFINITY);
      }
      const outside = run.failedNames.filter((name) => !KNOWN_RED.some((prefix) => name.startsWith(prefix)));
      expect(outside, `(가) KNOWN_RED 밖 실패 0. ${detail}`).toEqual([]);
      expect(run.failed, `(가) failed 가 failedNames 길이와 같다. ${detail}`).toBe(run.failedNames.length);

      // (나)
      for (const prefix of WATCH) {
        expect(countOf(texts, prefix), `(나) ${prefix} 가 파일 텍스트에 1번 이상`).toBeGreaterThanOrEqual(1);
        expect(run.failedNames.filter((name) => name.startsWith(prefix)), `(나) ${prefix} 실패 이름 0. ${detail}`).toEqual([]);
        expect(run.skippedNames.filter((name) => name.startsWith(prefix)), `(나) ${prefix} 건너뜀 이름 0. ${detail}`).toEqual([]);
      }
    },
    330_000,
  );
});
