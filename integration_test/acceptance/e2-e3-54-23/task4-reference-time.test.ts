// @vitest-environment node
/**
 * TASK-4 의 TC-008·009·011: 기준 시각은 인자로만 들어오고 연도는 한국 시각으로 센다.
 *
 * 머리 단언은 기준 시각 셋(H0)이다. 문구 단언과 GA4 머리는 두지 않는다(task 2절 「파일 나누기」).
 * 008 은 임시 디렉터리 T 로 거짓 통과를 막고 011 은 `TZ` 를 준 자식 프로세스를 두 번 띄운다(`tz-probe.ts`).
 * 009 는 운세 달력 묶음 `yearCalendarSnapshot` 을 부른다. `pair` 는 1절 「운세 달력 묶음」 대로 만든다(`support/year-calendar.ts`).
 */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { loadAxes, loadNarrate } from "./support/axes-access";
import { P1, P2, P3, P4, P5, P6, R0, T1, T2, T_2027_06_15, restoreClock, useFakeDate } from "./support/fixtures";
import { assertBoundaryReferenceTimes, once } from "./support/headers";
import { fortunePairOf } from "./support/year-calendar";
import { runInTimezone } from "./support/tz-runner";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 180_000, hookTimeout: 180_000 });

const headers = once(assertBoundaryReferenceTimes);

beforeEach(() => headers());

afterEach(restoreClock);

const INPUTS: readonly { label: string; input: BirthInput }[] = [
  { label: "P1", input: P1 },
  { label: "P2", input: P2 },
  { label: "P3", input: P3 },
  { label: "P4", input: P4 },
  { label: "P5", input: P5 },
  { label: "P6", input: P6 },
];

const PACKAGES_DIR = fileURLToPath(new URL("../../../packages", import.meta.url));
const PROBE = "integration_test/acceptance/e2-e3-54-23/tz-probe.ts";

interface ProbeOut {
  offset: number;
  tz: string | null;
  kstYears: number[];
  sentences: Record<string, string[]>;
}

describe("TASK-4 기준 시각", () => {
  it("TC-e2-e3-54-23-008 패키지 소스에 고정 기준 시각과 인자 없는 현재 시각 읽기가 0곳이다", async () => {
    const { findClockReads } = await import("@/test-support/clock-scan");

    const dir = mkdtempSync(join(tmpdir(), "clock-scan-"));
    try {
      mkdirSync(join(dir, "src", "__tests__"), { recursive: true });
      writeFileSync(join(dir, "src", "a.ts"), "const REF = new Date('2026-09-06T00:00:00+09:00');\n");
      writeFileSync(join(dir, "src", "b.ts"), "export const now = () => new Date();\n");
      writeFileSync(join(dir, "src", "c.ts"), "export const t = Date.now();\n");
      writeFileSync(join(dir, "src", "d.test.ts"), "export const d = new Date();\n");
      writeFileSync(join(dir, "src", "__tests__", "e.ts"), "export const e = new Date();\n");
      writeFileSync(join(dir, "src", "f.ts"), "export const f = (at: Date) => new Date(at.getTime() + 1);\n");

      const planted = (await findClockReads(dir)).map((read) => ({ file: basename(read.file), kind: read.kind }));
      planted.sort((a, b) => a.file.localeCompare(b.file));

      expect(planted, "임시 디렉터리에서 찾은 시각 읽기").toEqual([
        { file: "a.ts", kind: "fixed_reference" },
        { file: "b.ts", kind: "new_date_no_arg" },
        { file: "c.ts", kind: "date_now" },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }

    const reads = await findClockReads(PACKAGES_DIR);
    expect(
      reads.map((read) => `${read.file}:${read.line} ${read.kind}`),
      "packages 소스에 남은 시각 읽기",
    ).toEqual([]);
  });

  it("TC-e2-e3-54-23-009 실행 시각을 바꿔도 같은 기준 시각 인자면 올해 운세 문장과 운세 달력이 같다", async () => {
    const { yearFortuneText } = await loadNarrate();
    const { yearCalendarSnapshot } = await import("@/test-support/timing-sample");
    const { kstWeekKey } = await import("@/server/fortune-calendar/kst-period");

    // 거짓 통과를 막는다. 기준 시각이 문장에 실제로 닿는 입력이 하나 이상 있어야 한다.
    const differing = INPUTS.filter(({ input }) => yearFortuneText(input, "ko", R0()) !== yearFortuneText(input, "ko", T_2027_06_15()));
    expect(differing.length, "R0 와 2027-06-15 의 올해 운세 문장이 다른 입력 수").toBeGreaterThanOrEqual(1);

    expect(yearFortuneText.length, "yearFortuneText 인자 수").toBe(3);

    const clocks = [new Date("2026-09-06T12:00:00+09:00"), new Date("2031-03-01T12:00:00+09:00")];
    const mismatches: string[] = [];
    for (const referenceTime of [R0(), T_2027_06_15()]) {
      for (const { label, input } of INPUTS) {
        const where = `${label} ${referenceTime.toISOString()}`;
        const pair = await fortunePairOf(label, input);
        const seen = clocks.map((clock) => {
          useFakeDate(clock);
          try {
            return yearCalendarSnapshot({ person: input, pair }, "ko", referenceTime);
          } finally {
            restoreClock();
          }
        });
        const [first, second] = seen;
        if (!isDeepStrictEqual(first, second)) mismatches.push(`${where} 두 시계의 스냅숏`);
        if (first?.yearText !== yearFortuneText(input, "ko", referenceTime)) {
          mismatches.push(`${where} yearText ${JSON.stringify(first?.yearText)} 기대 yearFortuneText`);
        }
        if (first?.week !== kstWeekKey(referenceTime)) mismatches.push(`${where} week ${JSON.stringify(first?.week)} 기대 ${kstWeekKey(referenceTime)}`);
      }
    }

    expect(mismatches, "시험 시계에 따라 달라졌거나 기대와 다른 칸").toEqual([]);
  });

  it("TC-e2-e3-54-23-011 한국 시각 0시 앞뒤로 올해 값이 갈리고 실행 시간대와 상관없다", async () => {
    const { kstYear } = await loadAxes();
    const { yearFortuneText } = await loadNarrate();
    const { kstYear: appKstYear } = await import("@/server/fortune-calendar/kst-period");

    const kstYearTimes = [T1(), T2(), new Date("2026-12-31T23:59:59.999+09:00"), new Date("2027-01-01T00:00:00+09:00")];
    const sentenceTimes = [T1(), T2(), new Date("2026-07-01T00:00:00+09:00"), new Date("2027-07-01T00:00:00+09:00")];

    const inProcess = {
      kstYears: kstYearTimes.map((at) => kstYear(at)),
      appKstYears: kstYearTimes.map((at) => appKstYear(at)),
      sentences: Object.fromEntries(INPUTS.map(({ label, input }) => [label, sentenceTimes.map((at) => yearFortuneText(input, "ko", at))])),
    };
    const utc = runInTimezone<ProbeOut>({ probe: PROBE, tz: "UTC" });
    const seoul = runInTimezone<ProbeOut>({ probe: PROBE, tz: "Asia/Seoul" });

    // 거짓 통과를 막는다. 2026-07-01 과 2027-07-01 문장이 다른 입력이 하나 이상 있어야 한다.
    const differing = INPUTS.filter(({ label }) => inProcess.sentences[label]?.[2] !== inProcess.sentences[label]?.[3]);
    expect(differing.length, "2026-07-01 과 2027-07-01 문장이 다른 입력 수").toBeGreaterThanOrEqual(1);

    expect(inProcess.kstYears, "kstYear").toEqual([2026, 2027, 2026, 2027]);
    expect(inProcess.appKstYears, "앱의 kstYear").toEqual([2026, 2027, 2026, 2027]);

    const crossings: string[] = [];
    for (const { label } of INPUTS) {
      const [beforeNewYear, atNewYear, midYear2026, midYear2027] = inProcess.sentences[label] ?? [];
      if (beforeNewYear !== midYear2026) crossings.push(`${label} t1 문장이 2026-07-01 문장과 다르다`);
      if (atNewYear !== midYear2027) crossings.push(`${label} t2 문장이 2027-07-01 문장과 다르다`);
    }
    expect(crossings, "해 경계 앞뒤 문장").toEqual([]);

    expect([utc.offset, seoul.offset], "자식 프로세스의 시간대 오프셋").toEqual([0, -540]);
    expect(utc.kstYears, "UTC 자식의 kstYear").toEqual(inProcess.kstYears);
    expect(seoul.kstYears, "Asia/Seoul 자식의 kstYear").toEqual(inProcess.kstYears);
    expect(utc.sentences, "UTC 자식의 문장").toEqual(inProcess.sentences);
    expect(seoul.sentences, "Asia/Seoul 자식의 문장").toEqual(inProcess.sentences);
  });
});
