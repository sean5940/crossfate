// @vitest-environment node
/**
 * 띠와 삼재 셈의 인수 시험(TC-newyear-tojeong-ddi-005·006).
 * 기대 띠는 `fixtures/newyear-reference.ts` 의 입춘·설 기준값과 이 파일의 규칙으로만 정한다.
 */
import { describe, expect, it, vi } from "vitest";

import { computeDdi, DDI_NAMES, SAMJAE_TABLE, samjaeStage } from "../../../packages/engines/src/index";
import type { DdiInput, DdiResult, SamjaeStage } from "../../../packages/engines/src/index";
import { IPCHUN_SEOL_REFERENCE } from "./fixtures/newyear-reference";
import type { IpchunSeolReference } from "./fixtures/newyear-reference";
import { addDays, toDayNumber } from "./support/calendar-days";
import type { SolarYmd } from "./support/calendar-days";

vi.setConfig({ testTimeout: 60_000 });

const MINUTES_PER_DAY = 24 * 60;

/** `(해 - 4) mod 12`. 자가 0 이다. */
const yearBranch = (year: number) => (year - 4) % 12;

type BirthTime = { hour: number; minute: number };

type DdiSample = {
  name: string;
  /** 엔진에 넣는 출생일. */
  birth: DdiInput["birth"];
  /** 기대 띠를 셈할 때 쓰는 같은 날의 양력 날짜. */
  solarBirth: SolarYmd;
  birthTime?: BirthTime;
};

function parseDate(text: string): SolarYmd {
  const [year, month, day] = text.split("-").map(Number) as [number, number, number];
  return { year, month, day };
}

function parseIpchun(text: string): { date: SolarYmd; time: BirthTime } {
  const [date, time] = text.split("T") as [string, string];
  const [hour, minute] = time.split(":").map(Number) as [number, number];
  return { date: parseDate(date), time: { hour, minute } };
}

const minuteNumber = (date: SolarYmd, time: BirthTime) =>
  toDayNumber(date) * MINUTES_PER_DAY + time.hour * 60 + time.minute;

/** 입춘과 설 앞뒤의 출생 표본. */
function samplesOf(reference: IpchunSeolReference): DdiSample[] {
  const { date: ipchunDate, time: ipchunTime } = parseIpchun(reference.ipchun);
  const seol = parseDate(reference.seol);
  const seolEve = addDays(seol, -1);
  const minutes = ipchunTime.hour * 60 + ipchunTime.minute;
  expect(minutes, `${reference.year}: 1분 전이 같은 날이어야 한다`).toBeGreaterThan(0);
  const oneMinuteBefore = { hour: Math.floor((minutes - 1) / 60), minute: (minutes - 1) % 60 };

  const solarSample = (name: string, solarBirth: SolarYmd, birthTime?: BirthTime): DdiSample => ({
    name: `${reference.year} ${name}`,
    birth: solarBirth,
    solarBirth,
    ...(birthTime === undefined ? {} : { birthTime }),
  });
  return [
    solarSample("입춘 전날", addDays(ipchunDate, -1)),
    solarSample("입춘 다음 날", addDays(ipchunDate, 1)),
    solarSample("입춘 당일, 시각 없음", ipchunDate),
    solarSample("입춘 절입 1분 전", ipchunDate, oneMinuteBefore),
    solarSample("입춘 절입 시각", ipchunDate, ipchunTime),
    solarSample("설 전날(양력)", seolEve),
    solarSample("설 당일(양력)", seol),
    {
      name: `${reference.year} 설 전날(음력)`,
      birth: { calendar: "lunar", year: reference.year - 1, month: 12, day: reference.prevYearLastDay, leap: false },
      solarBirth: seolEve,
    },
    {
      name: `${reference.year} 설 당일(음력)`,
      birth: { calendar: "lunar", year: reference.year, month: 1, day: 1, leap: false },
      solarBirth: seol,
    },
  ];
}

/** 고정값으로만 정한 기대 결과. 표본의 출생일은 모두 그해 입춘이나 설의 앞뒤라 띠가 그해 아니면 전해다. */
function expectedOf(reference: IpchunSeolReference, sample: DdiSample) {
  const { date: ipchunDate, time: ipchunTime } = parseIpchun(reference.ipchun);
  const onIpchunDay = toDayNumber(sample.solarBirth) === toDayNumber(ipchunDate);
  const afterIpchun =
    sample.birthTime === undefined
      ? toDayNumber(sample.solarBirth) >= toDayNumber(ipchunDate)
      : minuteNumber(sample.solarBirth, sample.birthTime) >= minuteNumber(ipchunDate, ipchunTime);
  const afterSeol = toDayNumber(sample.solarBirth) >= toDayNumber(parseDate(reference.seol));
  const ipchunBranch = yearBranch(afterIpchun ? reference.year : reference.year - 1);
  const seolBranch = yearBranch(afterSeol ? reference.year : reference.year - 1);
  return {
    ok: true,
    ipchunBranch,
    ipchunName: DDI_NAMES[ipchunBranch],
    seolBranch,
    seolName: DDI_NAMES[seolBranch],
    split: ipchunBranch !== seolBranch,
    timeCheckNeeded: onIpchunDay && sample.birthTime === undefined,
  };
}

const flatten = (result: DdiResult) =>
  result.ok
    ? {
        ok: true,
        ipchunBranch: result.ipchun.ddi.branch,
        ipchunName: result.ipchun.ddi.name,
        seolBranch: result.seol.ddi.branch,
        seolName: result.seol.ddi.name,
        split: result.split,
        timeCheckNeeded: result.timeCheckNeeded,
      }
    : result;

const inputOf = (sample: DdiSample): DdiInput => ({
  birth: sample.birth,
  targetYear: 2027,
  ...(sample.birthTime === undefined ? {} : { birthTime: sample.birthTime }),
});

/** 삼합 규칙 표. 띠 무리마다 들·눌·날 해의 지지를 적는다(자 0 ~ 해 11). */
const SAMJAE_RULES: readonly { ddi: readonly number[]; deul: number; nul: number; nal: number }[] = [
  { ddi: [8, 0, 4], deul: 2, nul: 3, nal: 4 }, // 신자진
  { ddi: [5, 9, 1], deul: 11, nul: 0, nal: 1 }, // 사유축
  { ddi: [2, 6, 10], deul: 8, nul: 9, nal: 10 }, // 인오술
  { ddi: [11, 3, 7], deul: 5, nul: 6, nal: 7 }, // 해묘미
];

function expectedStage(ddi: number, year: number): SamjaeStage {
  const rule = SAMJAE_RULES.find((candidate) => candidate.ddi.includes(ddi))!;
  if (year === rule.deul) return "deul";
  if (year === rule.nul) return "nul";
  if (year === rule.nal) return "nal";
  return "none";
}

const BRANCHES = Array.from({ length: 12 }, (_, branch) => branch);

describe("띠와 삼재 셈", () => {
  it("TC-newyear-tojeong-ddi-005 1950~2027 해마다 입춘·설 앞뒤 출생의 두 기준 띠가 공개 기준값으로 정한 띠와 같고 갈림·시각 확인 표지가 맞는 표본에만 붙는다", () => {
    expect(IPCHUN_SEOL_REFERENCE.map((reference) => reference.year)).toEqual(
      Array.from({ length: 78 }, (_, index) => 1950 + index),
    );

    const mismatches = IPCHUN_SEOL_REFERENCE.flatMap((reference) =>
      samplesOf(reference).flatMap((sample) => {
        expect(() => computeDdi(inputOf(sample)), `${sample.name}: 던지지 않는다`).not.toThrow();
        const actual = JSON.stringify(flatten(computeDdi(inputOf(sample))));
        const expected = JSON.stringify(expectedOf(reference, sample));
        return actual === expected ? [] : [`${sample.name}: 기대 ${expected}, 실제 ${actual}`];
      }),
    );
    expect(mismatches.length, mismatches.slice(0, 10).join("\n")).toBe(0);

    // 2027년 입춘(2/4)과 설(2/7) 사이의 출생은 두 띠가 갈린다.
    for (const day of [4, 5, 6]) {
      const result = computeDdi({ birth: { year: 2027, month: 2, day }, targetYear: 2027 });
      expect(flatten(result), `2027-02-0${day}`).toEqual({
        ok: true,
        ipchunBranch: 7,
        ipchunName: DDI_NAMES[7],
        seolBranch: 6,
        seolName: DDI_NAMES[6],
        split: true,
        timeCheckNeeded: day === 4,
      });
    }
  });

  it("TC-newyear-tojeong-ddi-006 띠 12개와 해 지지 12개 조합 144개의 삼재 단계가 삼합 규칙 표와 같고 2027 에는 토끼·양·돼지띠만 날삼재다", () => {
    const mismatches = BRANCHES.flatMap((ddi) =>
      BRANCHES.flatMap((year) => {
        const expected = expectedStage(ddi, year);
        const fromFunction = samjaeStage(ddi, year);
        const fromTable = SAMJAE_TABLE[ddi]?.[year];
        return fromFunction === expected && fromTable === expected
          ? []
          : [`띠 ${ddi}, 해 ${year}: 기대 ${expected}, 함수 ${fromFunction}, 표 ${String(fromTable)}`];
      }),
    );
    expect(mismatches).toEqual([]);

    const seen = new Set<number>();
    for (let year = 2015; year <= 2026; year += 1) {
      const name = `${year}-07-01 출생`;
      const result = computeDdi({ birth: { year, month: 7, day: 1 }, targetYear: 2027 });
      const branch = yearBranch(year);
      const samjae = [3, 7, 11].includes(branch) ? "nal" : "none";
      expect(result, name).toMatchObject({
        ok: true,
        ipchun: { ddi: { branch }, samjae },
        seol: { ddi: { branch }, samjae },
      });
      seen.add(branch);
    }
    expect(seen.size).toBe(12);

    expect(DDI_NAMES[3]).toContain("토끼");
    expect(DDI_NAMES[7]).toContain("양");
    expect(DDI_NAMES[11]).toContain("돼지");
  });
});
