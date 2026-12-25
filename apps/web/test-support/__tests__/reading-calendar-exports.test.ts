/**
 * 출생 시계·음력·태국 출처(ADR-0080 6절)가 이름을 정한 export 가 그 자리에 있고
 * 이력 표와 점검 표본과 시험 도움이 약속한 값을 내는지 본다.
 * 갈래를 모두 끄면 고치기 전 덤프와 같고 모두 켜면 공개 함수와 같은지도 함께 본다.
 */
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { computeAxes } from "@crossfate/axes";
import * as axesCorrections from "@crossfate/axes/internal/corrections";
import * as engines from "@crossfate/engines";
import { solarToLunar as solarToLunarByKey } from "@crossfate/engines/date-tools";
import * as corrections from "@crossfate/engines/internal/corrections";
import * as narrate from "@crossfate/narrate";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import * as dumpCalendar from "../../scripts/dump-calendar-base";
import * as regenerate from "../../scripts/regenerate-reading-data";
import * as support from "../reading-calendar";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({ host: "localhost" }),
  cookies: async () => ({ get: () => undefined, getAll: () => [], has: () => false }),
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  useRouter: () => ({ push() {}, replace() {}, refresh() {}, back() {}, forward() {}, prefetch() {} }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const LOCALES = ["ko", "en"] as const;
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const { koreaClockAt, KOREA_CLOCK_HISTORY } = engines;

function expectExports(module: object, names: readonly string[]) {
  const actual = Object.keys(module);
  for (const name of names) expect(actual, name).toContain(name);
}

describe("ADR-0080 6절 export 이름", () => {
  it("패키지 진입점이 새 심볼을 내보낸다", () => {
    expectExports(engines, [
      "KOREA_CLOCK_HISTORY", "KOREA_CLOCK_HISTORY_SOURCE", "koreaClockAt",
      "koreanBirthplaceOf", "birthplaceClassOf", "birthInstant",
      "PILLAR_CLOCK_MINUTES_PER_DEGREE", "LATE_ZI_HOUR_STEM", "pillarClock",
      "deltaTSeconds", "newMoonUtMs", "LUNAR_DAY_OFFSET_HISTORY", "lunarDayOffsetMinutes",
      "THAI_DAY_SOURCE_TABLE", "thaiSourceGaps",
    ]);
    expectExports(narrate, ["CALCULATION_BASIS_ITEM_IDS", "calculationBasisNotice"]);
  });

  it("갈래를 고르는 계산은 하위 경로로만 내보낸다", () => {
    const engineNames = [
      "CALC_CORRECTIONS", "ALL_CORRECTIONS", "NO_CORRECTIONS",
      "computeBirthReadingsWith", "computePillarsWith", "solarToLunarWith",
    ];
    expectExports(corrections, engineNames);
    for (const name of engineNames) expect(Object.keys(engines), name).not.toContain(name);
    expectExports(axesCorrections, ["computeAxesWith"]);
  });

  it("시험 도움과 스크립트가 약속한 이름을 내보낸다", () => {
    expectExports(support, [
      "CALENDAR_AUDIT_SAMPLE_SIZE", "calendarAuditSample", "KOREAN_BIRTHPLACES", "calendarInput",
      "loadCalendarBaseDump", "loadCalendarReferenceSet", "lunarMonthStarts",
      "renderPersonalResultHtml", "renderBirthInputFields", "regenerateTwiceWithReport",
      "findInternalCorrectionImports",
    ]);
    expectExports(regenerate, ["formatBranchLine", "formatImpactLine", "regenerateReadingData"]);
    expectExports(dumpCalendar, ["buildCalendarBaseDump", "main"]);
  });
});

describe("한국 시계 이력", () => {
  it("27행이 시작 오름차순이고 앞뒤 행의 오프셋이 다르거나 처음 행이다", () => {
    expect(KOREA_CLOCK_HISTORY).toHaveLength(27);
    expect(KOREA_CLOCK_HISTORY[0]?.startsAtWall).toBe("1912-01-01T00:00");
    expect(KOREA_CLOCK_HISTORY.at(-1)?.startsAtWall).toBe("1988-10-09T03:00");
    const starts = KOREA_CLOCK_HISTORY.map((row) => row.startsAtWall);
    expect([...starts].sort()).toEqual(starts);
    for (const row of KOREA_CLOCK_HISTORY) {
      expect(row.utcOffsetMinutes - row.standardOffsetMinutes, row.startsAtWall).toBe(row.dst ? 60 : 0);
    }
  });

  it.each([
    // 날짜, 시각, UTC 오프셋, 표준 오프셋, 서머타임, 없는 시각, 두 번 있는 시각
    ["1987-05-10", "01:59", 540, 540, false, false, false],
    ["1987-05-10", "02:30", 540, 540, false, true, false],
    ["1987-05-10", "03:00", 600, 540, true, false, false],
    ["1987-10-11", "01:59", 600, 540, true, false, false],
    ["1987-10-11", "02:30", 600, 540, true, false, true],
    ["1987-10-11", "03:00", 540, 540, false, false, false],
    ["1954-03-20", "23:29", 540, 540, false, false, false],
    ["1954-03-20", "23:30", 540, 540, false, false, true],
    ["1954-03-21", "00:00", 510, 510, false, false, false],
    ["1961-08-10", "00:29", 510, 510, false, true, false],
    ["1961-08-10", "00:30", 540, 540, false, false, false],
    ["1960-09-17", "23:00", 570, 510, true, false, true],
    ["2024-02-29", "12:00", 540, 540, false, false, false],
  ] as const)("%s %s 의 오프셋과 표지를 읽는다", (date, time, utcOffset, standard, dst, gap, overlap) => {
    const reading = koreaClockAt(date, time);
    expect(reading).toEqual({
      utcMs: Date.parse(`${date}T${time}:00Z`) - utcOffset * 60_000,
      utcOffsetMinutes: utcOffset,
      standardOffsetMinutes: standard,
      dst,
      gap,
      overlap,
    });
  });
});

describe("합삭의 세계시", () => {
  it("ΔT 는 구간 경계에서 0.5초 안으로 이어지고 2000년에 63.86초다", () => {
    expect(engines.deltaTSeconds(2000)).toBeCloseTo(63.86, 10);
    for (const year of [1941, 1961, 1986, 2005]) {
      expect(Math.abs(engines.deltaTSeconds(year) - engines.deltaTSeconds(year - 1e-9)), String(year)).toBeLessThan(0.5);
    }
  });

  it("2000년 1월 6일 합삭은 18:14 UT 와 2분 안으로 맞다", () => {
    expect(Math.abs(engines.newMoonUtMs(0) - Date.UTC(2000, 0, 6, 18, 14))).toBeLessThan(2 * 60_000);
  });

  it("날짜를 가르는 오프셋은 540분이다", () => {
    expect(engines.LUNAR_DAY_OFFSET_HISTORY).toEqual([{ from: "1900-01-01", offsetMinutes: 540 }]);
    expect(engines.lunarDayOffsetMinutes(Date.UTC(1956, 4, 20))).toBe(540);
  });
});

describe("고치기 전후의 계산", () => {
  const sample = support.calendarAuditSample();

  it("점검 표본은 1,200건이고 시각과 출생지가 정한 비율이다", () => {
    expect(support.CALENDAR_AUDIT_SAMPLE_SIZE).toBe(1200);
    expect(sample).toHaveLength(1200);
    expect(new Set(sample.map(({ id }) => id)).size).toBe(1200);
    expect(sample.filter(({ input }) => input.time !== undefined)).toHaveLength(900);
    expect(sample.filter(({ input }) => input.time === undefined)).toHaveLength(300);
    expect(sample.filter(({ input }) => input.place === undefined)).toHaveLength(240);
    expect(sample[0]).toMatchObject({
      id: "cal-0000",
      input: { date: "1920-01-01", time: "00:00", gender: "male", place: { country: "KR", city: 1835848 } },
    });
    expect(support.KOREAN_BIRTHPLACES[0]).toEqual({ id: "1835848", lat: 37.5665, lon: 126.978 });
  });

  it("갈래를 모두 끈 계산은 1,200건 모두 고치기 전 덤프와 같다", async () => {
    const dumped = new Map((await support.loadCalendarBaseDump()).samples.map((row) => [row.id, row]));
    for (const { id, input } of sample) {
      const before = dumped.get(id)!;
      expect(corrections.computePillarsWith(input, corrections.NO_CORRECTIONS), id).toEqual(before.pillars);
      expect(corrections.computeBirthReadingsWith(input, corrections.NO_CORRECTIONS).thai.raw.day.key, id).toBe(before.thaiDayKey);
    }
  });

  it("갈래를 모두 켠 계산은 공개 함수와 같다", () => {
    const now = new Date("2026-06-01T03:00:00Z");
    const all = corrections.ALL_CORRECTIONS;
    for (const { id, input } of sample.filter((_, i) => i % 30 === 0)) {
      expect(corrections.computePillarsWith(input, all), id).toEqual(engines.computePillars(input));
      expect(corrections.computeBirthReadingsWith(input, all), id).toEqual(engines.computeBirthReadings(input));
      expect(corrections.computeAllWith(input, now, all), id).toEqual(engines.computeAll(input, now));
      expect(axesCorrections.computeAxesWith(input, all), id).toEqual(computeAxes(input));
      const [year, month, day] = input.date.split("-").map(Number) as [number, number, number];
      const lunar = solarToLunarByKey(input.date);
      expect(corrections.solarToLunarWith(input.date, all), id).toEqual(lunar);
      expect(corrections.solarToLunarWith({ year, month, day }, all), id).toEqual(lunar);
    }
    expect(corrections.solarToLunarWith("1994-02-30", all)).toBeNull();
  });

  it("출생지를 비우면 출생 순간과 기둥 시계가 한국 시계 이력을 따르고 경도로 옮기지 않는다", () => {
    const input = { date: "1987-07-15", time: "00:30", tzOffsetMinutes: 600, dstMinutes: 60 };
    expect(engines.birthInstant(input)).toEqual({
      utcMs: Date.UTC(1987, 6, 14, 14, 30),
      utcOffsetMinutes: 600,
      basis: "korea_history",
      dst: true,
      gap: false,
      overlap: false,
    });
    expect(engines.pillarClock(input)).toEqual({
      date: "1987-07-14",
      time: "23:30",
      seconds: 0,
      basis: "standard",
      correctionMinutes: 0,
    });
    expect(engines.birthInstant({ date: "1987-07-15" })).toBeNull();
    expect(engines.pillarClock({ date: "1987-07-15" })).toBeNull();
    expect(engines.LATE_ZI_HOUR_STEM).toBe("next_day");
    expect(engines.PILLAR_CLOCK_MINUTES_PER_DEGREE).toBe(4);
  });

  it("출생지를 한국·빈칸·해외로 가른다", () => {
    const seoul = sample[0]!.input;
    expect(engines.birthplaceClassOf(seoul)).toBe("korea");
    expect(engines.koreanBirthplaceOf(seoul)).toEqual({ id: "1835848", lat: 37.5665, lon: 126.978 });
    const empty = sample.find(({ input }) => input.place === undefined)!.input;
    expect(engines.birthplaceClassOf(empty)).toBe("empty");
    expect(engines.koreanBirthplaceOf(empty)).toBeNull();
    const tokyo = support.calendarInput({
      id: "tokyo", date: "1990-01-01", time: "12:00", gender: "female", birthplace: { country: "JP", city: "1850147" },
    });
    expect(engines.birthplaceClassOf(tokyo)).toBe("foreign");
    expect(engines.koreanBirthplaceOf(tokyo)).toBeNull();
  });

  it("태국 세 요일의 피할 색에는 출처가 있고 행운 방향은 출처 없이 이전 값이다", () => {
    const days = ["tue", "wed", "wedNight"] as const;
    expect(engines.thaiSourceGaps()).toEqual(days.map((day) => ({ day, field: "direction" })));
    for (const day of days) {
      const { direction, avoidColor } = engines.THAI_DAY_SOURCE_TABLE[day];
      expect(direction).toEqual({ value: engines.THAI_DAYS[day].direction, source: "none" });
      expect(avoidColor.source).toMatchObject({ url: expect.stringMatching(/^https:/) });
    }
    expect(days.map((day) => engines.THAI_DAY_SOURCE_TABLE[day].avoidColor.value)).toEqual([
      "흰색·크림",
      "분홍·주황",
      "금색·주황",
    ]);
  });
});

describe("시험 도움", () => {
  it("운영 화면 코드는 갈래를 고르는 계산을 가져오지 않는다", async () => {
    expect(await support.findInternalCorrectionImports(REPO_ROOT)).toEqual([]);
  });

  it("갈래를 고르는 계산을 가져온 줄을 찾아낸다", async () => {
    const root = mkdtempSync(join(tmpdir(), "calendar-imports-"));
    try {
      mkdirSync(join(root, "apps/web/server/deep"), { recursive: true });
      writeFileSync(
        join(root, "apps/web/server/deep/a.ts"),
        'const x = 1;\nimport { computePillarsWith } from "@crossfate/engines/internal/corrections";\n',
      );
      writeFileSync(join(root, "apps/web/server/b.ts"), 'const y = await import("@crossfate/axes/internal/corrections");\n');
      expect(await support.findInternalCorrectionImports(root)).toEqual([
        { file: "apps/web/server/b.ts", line: 1 },
        { file: "apps/web/server/deep/a.ts", line: 2 },
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("음력 달의 초하루를 두 방향으로 같은 개수만큼 낸다", () => {
    const rows = support.lunarMonthStarts(2023, 2023);
    const via = (kind: string) =>
      rows
        .filter((row) => row.via === kind)
        .map(({ lunarYear, lunarMonth, leap, solarStart }) => ({ lunarYear, lunarMonth, leap, solarStart }));
    expect(via("solarToLunar")).toHaveLength(13);
    expect(via("lunarToSolar")).toEqual(via("solarToLunar"));
    expect(via("solarToLunar")[0]).toEqual({ lunarYear: 2023, lunarMonth: 1, leap: false, solarStart: "2023-01-22" });
    expect(via("solarToLunar")).toContainEqual({ lunarYear: 2023, lunarMonth: 2, leap: true, solarStart: "2023-03-22" });
  });

  it.each(LOCALES)("%s 생년월일 입력 화면의 칸과 이름표를 문서 순서로 읽는다", async (locale) => {
    const fields = await support.renderBirthInputFields(locale);
    const labelled = fields.filter(({ label }) => label !== "").map(({ name }) => name);
    const visible = ["date", "gender", "unknownTime", "time", "nickname"];
    expect(labelled.filter((name, i) => visible.includes(name) && labelled.indexOf(name) === i)).toEqual(visible);
    // 숨은 칸은 이름표 없이 이름만 남는다.
    expect(fields).toContainEqual({ name: "locale", label: "" });
  });

  it.each(LOCALES)("%s 개인 결과 화면을 같은 입력이면 같은 HTML 로 그린다", async (locale) => {
    const input = support.calendarAuditSample()[0]!.input;
    const html = await support.renderPersonalResultHtml(input, locale);
    expect(html).toContain("<main");
    expect(html.match(/data-calc-basis/g)).toHaveLength(1);
    expect(await support.renderPersonalResultHtml(input, locale)).toBe(html);
  });
});

describe("계산 기준 안내", () => {
  const ids = ["day_boundary", "late_zi_hour", "longitude", "clock_history", "lunar", "thai_source"];

  it.each(LOCALES)("%s 안내는 여섯 항목을 정한 순서로 담는다", async (locale) => {
    expect(narrate.CALCULATION_BASIS_ITEM_IDS).toEqual(ids);
    expect(narrate.calculationBasisNotice(locale).items.map((item) => item.id)).toEqual(ids);

    const { CalculationBasisNotice } = await import("../../components/result/CalculationBasisNotice");
    const html = renderToStaticMarkup(CalculationBasisNotice({ locale }));
    expect(html).toMatch(/^<section[^>]* data-calc-basis/);
    expect([...html.matchAll(/<dd[^>]* data-basis-item="([^"]+)"/g)].map((match) => match[1])).toEqual(ids);
    // 출처 이름은 새 탭으로 여는 링크다.
    const { url } = engines.THAI_DAY_SOURCE_TABLE.tue.avoidColor.source as { url: string };
    expect(html).toMatch(new RegExp(`<a[^>]* href="${url}"[^>]*>Wongnai</a>`));
  });
});

describe("고치기 전 판 덤프", () => {
  it("약속한 건수를 담고 두 번 써도 바이트까지 같은 파일이 나온다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "calendar-base-dump-"));
    try {
      const extraPath = join(dir, "extra.json");
      const extra: support.CalendarInputSpec = {
        id: "extra-1", date: "1988-07-01", time: "23:40", gender: "female", birthplace: null,
      };
      writeFileSync(extraPath, JSON.stringify([extra]));
      const write = async (name: string, ...more: string[]) => {
        const out = join(dir, name);
        const result = await dumpCalendar.main(["--out", out, "--base-commit", "0".repeat(40), ...more]);
        expect(result.exitCode, result.lines.join("\n")).toBe(0);
        return readFileSync(out, "utf8");
      };

      const first = await write("a.json");
      expect(await write("b.json")).toBe(first);
      expect(first.endsWith("}\n")).toBe(true);

      const dump = JSON.parse(first) as support.CalendarBaseDump;
      expect(dump.baseCommit).toBe("0".repeat(40));
      expect(dump.samples).toHaveLength(1200);
      expect(Object.keys(dump.thaiDays)).toHaveLength(8);
      for (const via of ["solarToLunar", "lunarToSolar"]) {
        expect(dump.lunarMonths.filter((row) => row.via === via).length, via).toBeGreaterThanOrEqual(1370);
      }
      expect(Object.keys(dump.inputFields).sort()).toEqual(["en", "ko"]);
      expect(new Set(dump.typePagePaths).size).toBe(32);

      const extended = JSON.parse(await write("c.json", "--extra-inputs", extraPath)) as support.CalendarBaseDump;
      expect(extended.samples.slice(0, 1200)).toEqual(dump.samples);
      expect(extended.samples.slice(1200).map(({ id }) => id)).toEqual(["extra-1"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("출력 경로나 기준 커밋이 없으면 사용법을 알리고 1 로 끝난다", async () => {
    const result = await dumpCalendar.main(["--out", "x.json"]);
    expect(result.exitCode).toBe(1);
    expect(result.lines.join("\n")).toContain("--base-commit <sha>");
  });
});

describe("재생성 스크립트의 갈래 줄", () => {
  it("갈래마다 결과와 유형 키가 바뀐 비율을 적는다", () => {
    const impact = { resultChanged: 0.5, typeKeyChanged: 0.125 };
    const zero = { resultChanged: 0, typeKeyChanged: 0 };
    const line = regenerate.formatBranchLine({
      sampleSize: 1200,
      typeKeyChangedRatio: 0,
      axisFlippedRatio: {} as regenerate.ReadingRegenImpact["axisFlippedRatio"],
      typePagePathsUnchanged: true,
      total: impact,
      branches: { thai_source: zero, lunar_ut: zero, clock_history: impact, longitude: zero, late_zi_rule: zero, term_table: zero, lunar_year_seam: zero },
    });
    expect(line).toBe(
      "READING_REGEN_BRANCHES sample=1200 all=0.5000/0.1250 thai_source=0.0000/0.0000 lunar_ut=0.0000/0.0000 clock_history=0.5000/0.1250 longitude=0.0000/0.0000 late_zi_rule=0.0000/0.0000 term_table=0.0000/0.0000 lunar_year_seam=0.0000/0.0000",
    );
  });
});
