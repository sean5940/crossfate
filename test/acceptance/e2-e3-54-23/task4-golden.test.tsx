// @vitest-environment jsdom
/**
 * TASK-4 의 TC-012: 같은 기준 시각이면 올해 운세 문장과 운세 달력이 바꾸기 전 커밋에서 뽑은 골든과 같다.
 *
 * 머리 단언은 두 골든 파일의 `source_commit`(HG)과 영어 켬(HEN)이다. 문구 단언과 GA4 머리는 두지 않는다.
 * 달력은 연 문장·세 섹션·「달마다 흐름」 열두 칸이다. 달력 함수에 로캘 인자가 없어 ko·en 골든의 달력 부분은 같다.
 * 시험은 git 을 부르지 않고 커밋된 골든만 읽는다.
 */

import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { assertEnglishLocaleOn, assertGoldenHead, once } from "../../../integration_test/acceptance/e2-e3-54-23/support/headers";
import { calendarOf, type YearCalendar } from "../../../integration_test/acceptance/e2-e3-54-23/support/year-calendar";
import enGolden from "./__golden__/year-calendar.en.json";
import koGolden from "./__golden__/year-calendar.ko.json";
import { P1, P2, P3, P4, P5, P6, R0, T_2027_01_01, T_2027_09_06, loadNarrate } from "./support/shared";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) =>
  (await import("../../../integration_test/acceptance/result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()),
);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const headers = once(async () => {
  assertGoldenHead("year-calendar.ko.json", koGolden);
  assertGoldenHead("year-calendar.en.json", enGolden);
  await assertEnglishLocaleOn();
});

beforeEach(() => headers());

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

interface GoldenYearEntry {
  label: string;
  input: BirthInput;
  sentence: string;
  calendar: YearCalendar;
}

const PERSONS: readonly { label: string; input: BirthInput }[] = [
  { label: "P1", input: P1 },
  { label: "P2", input: P2 },
  { label: "P3", input: P3 },
  { label: "P4", input: P4 },
  { label: "P5", input: P5 },
  { label: "P6", input: P6 },
];

describe("TASK-4 골든", () => {
  it("TC-e2-e3-54-23-012 같은 기준 시각이면 올해 운세 문장과 운세 달력이 바꾸기 전과 같고 해를 바꾸면 그해 값이 된다", async () => {
    const { yearFortuneText } = await loadNarrate();
    const goldens = [
      { locale: "ko", entries: koGolden.inputs as GoldenYearEntry[] },
      { locale: "en", entries: enGolden.inputs as GoldenYearEntry[] },
    ] as const;

    for (const { locale, entries } of goldens) {
      expect(
        entries.map((entry) => entry.label),
        `${locale} 골든의 입력 라벨`,
      ).toEqual(PERSONS.map((person) => person.label));
      expect(
        entries.map((entry) => entry.input),
        `${locale} 골든의 입력`,
      ).toEqual(PERSONS.map((person) => person.input));
    }

    const differentSentences: string[] = [];
    const differentCalendars: string[] = [];
    const yearChanged: string[] = [];
    let changedFromGolden = 0;

    for (const { locale, entries } of goldens) {
      for (const entry of entries) {
        const where = `${locale} ${entry.label}`;
        if (yearFortuneText(entry.input, locale, R0()) !== entry.sentence) differentSentences.push(where);
        if (JSON.stringify(await calendarOf(entry.input, R0())) !== JSON.stringify(entry.calendar)) differentCalendars.push(where);

        const nextSeptember = yearFortuneText(entry.input, locale, T_2027_09_06());
        if (nextSeptember !== yearFortuneText(entry.input, locale, T_2027_01_01())) yearChanged.push(where);
        if (nextSeptember !== entry.sentence) changedFromGolden += 1;
      }
    }

    expect(differentSentences, "골든과 다른 올해 운세 문장").toEqual([]);
    expect(differentCalendars, "골든과 다른 운세 달력").toEqual([]);
    expect(yearChanged, "2027-09-06 문장이 2027-01-01 문장과 다른 입력").toEqual([]);
    expect(changedFromGolden, "2027 문장이 2026 골든과 다른 입력 수").toBeGreaterThanOrEqual(1);
  });
});
