// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";

import { TEN_GOD_LABEL_KO, dailyIljin, todayKst } from "../../../packages/engines/src/date-tools";

import {
  D10,
  DISCLAIMER_MARKS,
  DM10,
  KASI_2027,
  S01_INPUT,
  TEN_GOD_KO_REF,
  assertDayMasterInputs,
  assertIljinDates,
  assertKasi2027Fixture,
  assertTenGodReference,
  dayMasterOf,
  engineTenGod,
  expectedTenGod,
  forbiddenHits,
  ganji,
  missingMarks,
} from "./helpers";

beforeAll(() => {
  assertKasi2027Fixture();
  assertTenGodReference();
  assertDayMasterInputs();
  assertIljinDates();
});

describe("오늘의 일진", () => {
  it('TC-manse-daily-taekil-004 2027년 날마다 오늘의 일진이 공개 기준값과 같고 오늘은 한국 시각 자정에 바뀐다', () => {
    // (1) 365일 일진
    const mismatched = KASI_2027.flatMap(({ date, iljin }) => {
      const result = dailyIljin(S01_INPUT, date);
      const actual = result.ok ? `${result.date} ${ganji(result.iljin)}` : result.error;
      return actual === `${date} ${iljin}` ? [] : [`${date} 기대 ${iljin}, 실제 ${actual}`];
    });
    expect(mismatched.length, `다른 날 ${mismatched.length}일: ${mismatched.slice(0, 5).join(" / ")}`).toBe(0);

    // (2) 한국 시각 자정에 날이 바뀌고 23시대는 그날 그대로다.
    expect(todayKst(Date.UTC(2026, 11, 31, 14, 59, 59, 999))).toBe("2026-12-31");
    expect(todayKst(Date.UTC(2026, 11, 31, 15, 0, 0, 0))).toBe("2027-01-01");
    expect(todayKst(Date.UTC(2027, 0, 1, 14, 30))).toBe("2027-01-01");
  });

  it('TC-manse-daily-taekil-005 일간과 일진 천간 조합 100개마다 관계 이름이 든 하루 글이 하나 나오고 다시 넣어도 같다', () => {
    expect(new Set(Object.values(TEN_GOD_LABEL_KO))).toEqual(new Set(TEN_GOD_KO_REF));

    const combos = new Set<string>();
    for (const input of DM10) {
      for (const date of D10) {
        const label = `${input.date} × ${date}`;
        const result = dailyIljin(input, date);
        expect(result.ok, `${label} ${JSON.stringify(result)}`).toBe(true);
        if (!result.ok) return;
        expect(dailyIljin(input, date), label).toStrictEqual(result);

        const { dayMaster, iljin, relation, relationLabel, text, disclaimer } = result;
        combos.add(dayMaster + iljin.stem);
        expect(dayMaster, label).toBe(dayMasterOf(input));
        expect(relation, label).toBe(engineTenGod(dayMaster, iljin.stem));
        expect(relationLabel, label).toBe(expectedTenGod(dayMaster, iljin.stem));
        expect(text.trim(), label).not.toBe("");
        expect(text, label).toContain(relationLabel);
        expect(missingMarks(disclaimer, DISCLAIMER_MARKS), `${label} 참고용 문장`).toEqual([]);
        expect(forbiddenHits([text, disclaimer]), label).toEqual([]);
      }
    }
    expect(combos.size).toBe(100);
  });
});
