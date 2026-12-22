// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";

import { LUNAR_TABLE_RANGE, isSonFreeDay, solarToLunar } from "../../../packages/engines/src/date-tools";

import { KASI_2027, addDays, assertKasi2027Fixture } from "./helpers";

beforeAll(() => {
  assertKasi2027Fixture();
});

describe("공용 음력 변환", () => {
  it('TC-manse-daily-taekil-006 공용 음력 변환이 2027년 날마다 공개 기준값의 음력과 같고 손 없는 날 판정이 끝자리 9·0 이다', () => {
    expect(LUNAR_TABLE_RANGE.from <= "2027-01-01").toBe(true);
    expect(LUNAR_TABLE_RANGE.to >= "2027-12-31").toBe(true);

    // (1) 2027년 날마다 음력이 같다.
    expect(KASI_2027.map(({ date }) => ({ date, lunar: solarToLunar(date) }))).toStrictEqual(
      KASI_2027.map(({ date, lunar }) => ({ date, lunar })),
    );

    // (2) 손 없는 날은 평달과 윤달 모두 끝자리 9·0 인 여섯 날이다.
    const days = Array.from({ length: 30 }, (_, i) => i + 1);
    for (const leap of [false, true]) {
      const sonFree = days.filter((day) => isSonFreeDay({ year: 2027, month: 5, day, leap }));
      expect(sonFree, leap ? "윤달" : "평달").toEqual([9, 10, 19, 20, 29, 30]);
    }

    // (3) 없는 날짜와 범위 밖은 예외 없이 null 이다.
    for (const date of [
      "2027-02-30",
      addDays(LUNAR_TABLE_RANGE.from, -1),
      addDays(LUNAR_TABLE_RANGE.to, 1),
    ]) {
      expect(() => solarToLunar(date), date).not.toThrow();
      expect(solarToLunar(date), date).toBeNull();
    }
  });
});
