// @vitest-environment node
import { beforeAll, describe, expect, it } from "vitest";

import { computeManseTable } from "../../../packages/engines/src/date-tools";
import { computePillars, computeSajuBirth, type BirthInput } from "../../../packages/engines/src/index";

import {
  DISCLAIMER_MARKS,
  HIDDEN_STEMS_REF,
  MANSE_RULE_MARKS,
  RANGE_FROM,
  RANGE_TO,
  SAMPLES,
  addDays,
  assertSamplesFixture,
  assertTenGodReference,
  birth,
  countElements,
  engineTenGod,
  forbiddenHits,
  ganji,
  mainStemOf,
  missingMarks,
  sampleInput,
  sampleLabel,
  samplesWithTag,
  shiftGanji,
  sum,
} from "./helpers";

beforeAll(() => {
  assertSamplesFixture();
  assertTenGodReference();
});

/** 결과가 `ok` 인지 단언하고 만세력 표로 좁힌다. */
function manseTable(input: BirthInput, label: string) {
  const result = computeManseTable(input);
  expect(result.ok, `${label} ${JSON.stringify(result)}`).toBe(true);
  if (!result.ok) throw new Error("닿지 않는다");
  return result;
}

describe("만세력", () => {
  it('TC-manse-daily-taekil-001 기준 표본의 연·월·일주는 공개 기준값과, 시주는 보정 규칙으로 손으로 낸 값과 같다', () => {
    for (const sample of SAMPLES) {
      const label = sampleLabel(sample);
      const table = manseTable(sampleInput(sample), label);
      expect(
        {
          year: ganji(table.year.pillar),
          month: ganji(table.month.pillar),
          day: ganji(table.day.pillar),
          hour: table.hour === null ? null : ganji(table.hour.pillar),
        },
        label,
      ).toEqual(sample.expected);
    }
  });

  it('TC-manse-daily-taekil-002 만세력 표 자료가 기존 결과 계산의 값과 같고 두 번 넣어도 같다', () => {
    for (const sample of SAMPLES) {
      const label = sampleLabel(sample);
      const input = sampleInput(sample);
      const table = manseTable(input, label);
      const again = computeManseTable(input);
      expect(again, label).toStrictEqual(table);
      expect(JSON.stringify(again), label).toBe(JSON.stringify(table));

      // 네 기둥과 일간
      const pillars = computePillars(input);
      const existing = computeSajuBirth(input).raw;
      expect(ganji(table.year.pillar), label).toBe(pillars.year);
      expect(ganji(table.month.pillar), label).toBe(pillars.month);
      expect(ganji(table.day.pillar), label).toBe(pillars.day);
      expect(table.hour === null ? null : ganji(table.hour.pillar), label).toBe(pillars.hour);
      expect(table.dayMaster, label).toBe(existing.day.stem);

      // 기둥마다 십신과 지장간
      const dm = existing.day.stem;
      const columns = [table.year, table.month, table.day, ...(table.hour ? [table.hour] : [])];
      for (const column of columns) {
        const at = `${label} ${ganji(column.pillar)}`;
        expect(column.stemTenGod, at).toBe(
          column === table.day ? "day_master" : engineTenGod(dm, column.pillar.stem),
        );
        expect(column.branchTenGod, at).toBe(engineTenGod(dm, mainStemOf(column.pillar.branch)));
        expect(column.hiddenStems, at).toEqual(
          HIDDEN_STEMS_REF[column.pillar.branch].map((stem) => ({ stem, tenGod: engineTenGod(dm, stem) })),
        );
      }

      // 오행 분포
      expect(table.elements, label).toEqual(existing.elements);
      expect(sum(Object.values(table.elements)), label).toBe(sample.input.time === undefined ? 6 : 8);

      // 대운
      if (sample.input.gender === undefined) continue;
      const luck = existing.luck!;
      const daewoon = table.daewoon;
      expect(daewoon, label).not.toBeNull();
      const { direction, rows } = daewoon!;
      expect(direction, label).toBe(existing.luckDirection);
      expect(rows, label).toHaveLength(10);
      expect(rows.map((r) => r.index), label).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      expect(luck.length, label).toBeGreaterThan(0);
      expect(
        rows.slice(0, luck.length).map((r) => ({ startAge: r.startAge, pillar: ganji(r.pillar) })),
        label,
      ).toEqual(luck.map((p) => ({ startAge: p.fromAge, pillar: ganji(p.pillar) })));
      const step = direction === "forward" ? 1 : -1;
      for (let i = 1; i < rows.length; i += 1) {
        const prev = rows[i - 1]!;
        expect(ganji(rows[i]!.pillar), `${label} 대운 ${i}`).toBe(shiftGanji(prev.pillar, step));
        expect(rows[i]!.startAge, `${label} 대운 ${i}`).toBe(prev.startAge + 10);
      }
    }
  });

  it('TC-manse-daily-taekil-003 출생 시각·성별이 없거나 날짜가 잘못된 입력에 빈 칸과 까닭이 나오고 예외가 없다', () => {
    const call = (input: BirthInput) => {
      expect(() => computeManseTable(input), JSON.stringify(input)).not.toThrow();
      return computeManseTable(input);
    };

    // 범위 경계 안쪽은 실제로 통한다.
    for (const date of [RANGE_FROM, RANGE_TO]) {
      expect(call(birth(date, "12:00", "male")).ok, date).toBe(true);
    }

    // (가) 출생 시각 없음
    const noTime = samplesWithTag("no_time");
    expect(noTime.map((s) => s.id)).toEqual(["S27", "S28", "S31"]);
    for (const sample of noTime) {
      call(sampleInput(sample));
      const table = manseTable(sampleInput(sample), sample.id);
      expect(table.hour, sample.id).toBeNull();
      expect(sum(Object.values(table.elements)), sample.id).toBe(6);
      expect(table.elements, sample.id).toEqual(
        countElements([table.year.pillar, table.month.pillar, table.day.pillar]),
      );
    }

    // (나) 성별 없음. 성별이 있는 표본에는 까닭이 붙지 않는다.
    expect(samplesWithTag("no_gender").map((s) => s.id)).toEqual(["S29", "S30", "S31"]);
    for (const sample of SAMPLES) {
      call(sampleInput(sample));
      const table = manseTable(sampleInput(sample), sample.id);
      if (sample.input.gender === undefined) {
        expect(table.daewoon, sample.id).toBeNull();
        expect(table.daewoonMissingReason, sample.id).toBe("no_gender");
      } else {
        expect(table.daewoonMissingReason, sample.id).toBeNull();
      }
    }

    // (다) 없는 날짜
    for (const date of ["2027-02-30", "2023-02-29", "2027-04-31", "2027-13-01"]) {
      expect(call(birth(date, "12:00", "male")), date).toEqual({ ok: false, error: "invalid_date" });
    }

    // (라) 지원 범위 밖
    for (const date of [addDays(RANGE_FROM, -1), addDays(RANGE_TO, 1)]) {
      expect(call(birth(date, "12:00", "male")), date).toEqual({ ok: false, error: "out_of_range" });
    }
  });

  it('TC-manse-daily-taekil-010 만세력 결과마다 쓴 규칙 글과 참고용 문장이 있고 금지 낱말이 없다', () => {
    for (const sample of SAMPLES) {
      const table = manseTable(sampleInput(sample), sample.id);
      expect(missingMarks(table.rules, MANSE_RULE_MARKS), `${sample.id} 규칙 글`).toEqual([]);
      expect(missingMarks(table.disclaimer, DISCLAIMER_MARKS), `${sample.id} 참고용 문장`).toEqual([]);
      expect(forbiddenHits([table.rules, table.disclaimer]), sample.id).toEqual([]);
    }
  });
});
