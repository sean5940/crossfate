/**
 * `axes-keys.json` 과 `birth-time-default.json` 을 기준 커밋에서 뽑는다.
 *
 * vitest 시험 파일 꼴이지만 이름에 `.test.` 가 없어 CIC-0002 가 집지 않는다. `extract-vitest.config.ts` 로만 돈다.
 * 기준 worktree 에 같은 상대 경로로 사본을 두고 돌린다. 출력은 이 파일 위치 기준 `../` 에 쓴다.
 */

import { describe, expect, it } from "vitest";

import { AXES } from "../../../../../packages/axes/src/definitions";
import { computeSaju } from "../../../../../packages/engines/src/saju/index";
import { luckDirection } from "../../../../../packages/engines/src/saju/luck";
import { TYPE_KEYS } from "../../../../../packages/narrate/src/typeNames";

import { NO_TIME_PERSONS, R0, R0_ISO, SOURCE_COMMIT, extractedBy, writeGolden } from "./inputs";

const SCRIPT = "extract-axes-and-birth.ts";

describe("골든 뽑기: 축 키와 출생 시각 기본 처리", () => {
  it("axes-keys.json 을 쓴다", () => {
    const subAxisIds = AXES.map((axis) => axis.id as string);
    const typeKeys = [...TYPE_KEYS];

    expect(subAxisIds).toHaveLength(19);
    expect(new Set(subAxisIds).size).toBe(19);
    expect(subAxisIds).toContain("E2");
    expect(subAxisIds).toContain("E3");
    expect(typeKeys).toHaveLength(32);
    expect(new Set(typeKeys).size).toBe(32);

    writeGolden("axes-keys.json", {
      source_commit: SOURCE_COMMIT,
      extracted_by: extractedBy(SCRIPT),
      subAxisIds,
      typeKeys,
    });
  });

  it("birth-time-default.json 을 쓴다", () => {
    expect(R0.toISOString()).toBe(R0_ISO);
    const inputs = NO_TIME_PERSONS.map(({ label, input }) => {
      expect(input.time, `${label} 는 출생 시각이 없어야 한다`).toBeUndefined();
      const raw = computeSaju(input, R0).raw;
      if (input.gender === undefined) {
        expect(raw.luck, `${label} 는 성별이 없어 대운이 없어야 한다`).toBeNull();
        return { label, input, luckStartAge: null, luckDirection: null };
      }
      const start = raw.luck?.[0]?.fromAge;
      expect(typeof start, `${label} 의 대운 시작 나이`).toBe("number");
      return {
        label,
        input,
        luckStartAge: start ?? null,
        luckDirection: luckDirection(raw.year.stem, input.gender),
      };
    });

    expect(inputs).toHaveLength(5);
    expect(inputs.filter((row) => row.luckStartAge !== null).length).toBeGreaterThan(0);
    expect(inputs.filter((row) => row.luckStartAge === null).length).toBeGreaterThan(0);

    writeGolden("birth-time-default.json", {
      source_commit: SOURCE_COMMIT,
      extracted_by: extractedBy(SCRIPT),
      reference_time: R0_ISO,
      inputs,
    });
  });
});
