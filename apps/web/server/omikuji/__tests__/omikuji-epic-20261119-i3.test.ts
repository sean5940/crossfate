// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  ACCEPTANCE_SELF_EXCLUDE,
  OMIKUJI_ACCEPTANCE_BASELINE,
  acceptanceDirOf,
  acceptanceFilterArgs,
} from "@/test-support/acceptance-run";

// 구현 상수를 읽지 않고 ADR-0052 6절의 여덟 키를 따로 적는다.
const EIGHT_DIRS = [
  "test/acceptance/omikuji-draw-i2",
  "test/acceptance/omikuji-draw-i3",
  "test/acceptance/omikuji-draw-i4",
  "test/acceptance/omikuji-draw-i5",
  "test/acceptance/omikuji-draw",
  "test/acceptance/epic-20261119",
  "test/acceptance/epic-20261119-i2",
  "integration_test/acceptance/omikuji-draw",
];

describe("epic-20261119-i3 앞 증분 인수 시험 기준 (ADR-0052 2.1)", () => {
  it("omikuji acceptance baseline lists eight directories", () => {
    expect(Object.keys(OMIKUJI_ACCEPTANCE_BASELINE).sort()).toEqual([...EIGHT_DIRS].sort());
    for (const value of Object.values(OMIKUJI_ACCEPTANCE_BASELINE)) {
      expect(Number.isInteger(value) && value >= 1).toBe(true);
    }
  });

  it("omikuji acceptance dirs keep their boundary", () => {
    expect(ACCEPTANCE_SELF_EXCLUDE).toBe("**/acceptance/epic-20261119-i3/**");
    expect(acceptanceFilterArgs(EIGHT_DIRS)).toEqual([
      ...EIGHT_DIRS.map((dir) => `${dir}/`),
      "--exclude",
      "**/acceptance/epic-20261119-i3/**",
    ]);

    const root = "/r/apps/web";
    for (const dir of EIGHT_DIRS) {
      expect(acceptanceDirOf(`${root}/${dir}/a.test.tsx`, EIGHT_DIRS)).toBe(dir);
    }
    expect(acceptanceDirOf(`${root}/test/acceptance/epic-20261119-i3/c.test.ts`, EIGHT_DIRS)).toBeNull();
    // 이름 앞머리만 같은 디렉터리로 새지 않는다.
    expect(acceptanceDirOf(`${root}/test/acceptance/epic-20261119-i2/b.test.ts`, ["test/acceptance/epic-20261119"])).toBeNull();
    expect(
      acceptanceDirOf(`${root}/integration_test/acceptance/omikuji-draw/b.test.ts`, ["test/acceptance/omikuji-draw"]),
    ).toBeNull();
    // 한 파일이 두 키에 맞으면 던진다.
    expect(() =>
      acceptanceDirOf(`${root}/test/acceptance/omikuji-draw/a.test.ts`, ["test/acceptance/omikuji-draw", "acceptance/omikuji-draw"]),
    ).toThrow();
  });
});
