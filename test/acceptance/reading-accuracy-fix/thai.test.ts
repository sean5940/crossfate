/** 태국 요일 경계(TC-006·007). 기대값은 이 파일의 표와 fixture 에서만 읽는다. */

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { ReadingBaseDump, ReferenceSet } from "@/test-support/reading-accuracy";

import { loadEngines, loadReadingAccuracy, thaiDayMismatches, type ThaiDayRow } from "./support/reference";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** TC-006 경계 표다. 하루는 6시에 바뀌고 수요일 18시부터 다음 날 6시 전까지가 수요일 밤이다. */
const BOUNDARY_TABLE: readonly ThaiDayRow[] = [
  { date: "2025-01-01", time: "17:59", key: "wed" },
  { date: "2025-01-01", time: "18:00", key: "wedNight" },
  { date: "2025-01-02", time: "00:00", key: "wedNight" },
  { date: "2025-01-02", time: "05:59", key: "wedNight" },
  { date: "2025-01-02", time: "06:00", key: "thu" },
  { date: "2025-01-01", time: "00:00", key: "tue" },
  { date: "2025-01-01", time: "05:59", key: "tue" },
  { date: "2025-01-01", time: "06:00", key: "wed" },
  { date: "2025-01-02", time: "18:00", key: "thu" },
  { date: "2025-01-03", time: "05:59", key: "thu" },
  { date: "2025-01-03", time: "06:00", key: "fri" },
  { date: "2025-01-04", time: "05:59", key: "fri" },
  { date: "2025-01-04", time: "06:00", key: "sat" },
  { date: "2025-01-05", time: "05:59", key: "sat" },
  { date: "2025-01-05", time: "06:00", key: "sun" },
  { date: "2025-01-06", time: "05:59", key: "sun" },
  { date: "2025-01-06", time: "06:00", key: "mon" },
  { date: "2024-12-31", time: "05:59", key: "mon" },
  { date: "2024-12-31", time: "06:00", key: "tue" },
  { date: "2024-12-31", time: "23:59", key: "tue" },
];

const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;
const calendarWeekday = (date: string) => WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];

let restoreNetwork: () => void = () => undefined;
let baseDump: ReadingBaseDump;
let reference: ReferenceSet<ThaiDayRow>;

beforeAll(async () => {
  const support = await loadReadingAccuracy();
  restoreNetwork = support.blockNetwork();
  baseDump = await support.loadBaseDump();
  reference = await support.loadReferenceSet<ThaiDayRow>("thai-day-boundaries");
});

afterAll(() => restoreNetwork());

describe("태국 요일", () => {
  it("TC-reading-accuracy-fix-006 태국 요일 경계 표의 모든 행이 정한 요일로 나온다", async () => {
    expect(reference.values, "묶음이 시험 파일의 표와 같다").toEqual(BOUNDARY_TABLE);
    expect(await thaiDayMismatches(BOUNDARY_TABLE), "표와 다른 행").toEqual([]);
  });

  it("TC-reading-accuracy-fix-007 출생 시각을 모르는 표본은 태국 요일이 바꾸기 전과 같다", async () => {
    const { computeBirthReadings } = await loadEngines();
    const { auditSample } = await loadReadingAccuracy();
    const before = new Map(baseDump.samples.map(({ id, thaiDayKey }) => [id, thaiDayKey]));
    const untimed = auditSample().filter(({ input }) => input.time === undefined);
    expect(untimed, "출생 시각이 없는 표본 수").toHaveLength(300);

    const problems = untimed.flatMap(({ id, input }) => {
      const key = computeBirthReadings(input).thai.raw.day.key;
      return key === before.get(id) && key === calendarWeekday(input.date)
        ? []
        : [`${id}: 덤프 ${before.get(id)}, 달력 ${calendarWeekday(input.date)}, 실제 ${key}`];
    });
    expect(problems, "덤프나 달력 요일과 다른 표본").toEqual([]);
  });
});
