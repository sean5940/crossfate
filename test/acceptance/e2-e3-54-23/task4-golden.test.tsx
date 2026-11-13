// @vitest-environment jsdom
/**
 * TASK-4 의 TC-012: 같은 기준 시각이면 올해 운세 문장과 운세 달력이 바꾸기 전 커밋에서 뽑은 골든과 같다.
 *
 * 머리 단언은 두 골든 파일의 `source_commit`(HG)과 영어 켬(HEN)이다. 문구 단언과 GA4 머리는 두지 않는다.
 * 운세 달력 묶음 `yearCalendarSnapshot` 을 골든의 `yearText`·`week`·`weeklyLine`·`days` 와 견준다. `pair` 는 1절 「운세 달력 묶음」 대로 만든다.
 * 주간 계산 함수에 로캘 인자가 없어 ko·en 골든의 `week`·`weeklyLine`·`days` 는 같다.
 * 시험은 git 을 부르지 않고 커밋된 골든만 읽는다.
 */

import { isDeepStrictEqual } from "node:util";

import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { assertEnglishLocaleOn, assertGoldenHead, once } from "../../../integration_test/acceptance/e2-e3-54-23/support/headers";
import { fortunePairOf, partnerLabelOf } from "../../../integration_test/acceptance/e2-e3-54-23/support/year-calendar";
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

/** 골든 한 줄. 칸 이름은 `YearCalendarSnapshot` 과 같고 `pair_with` 는 묶은 짝의 라벨이다. */
interface GoldenYearEntry {
  label: string;
  input: BirthInput;
  pair_with: string;
  yearText: string;
  week: string;
  weeklyLine: string;
  days: unknown[];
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
    const { yearCalendarSnapshot } = await import("@/test-support/timing-sample");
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
      expect(
        entries.map((entry) => entry.pair_with),
        `${locale} 골든의 짝(1절 「운세 달력 묶음」)`,
      ).toEqual(PERSONS.map((person) => partnerLabelOf(person.label)));
    }

    const differentSentences: string[] = [];
    const differentCalendars: string[] = [];
    const yearChanged: string[] = [];
    let changedFromGolden = 0;

    for (const { locale, entries } of goldens) {
      for (const entry of entries) {
        const where = `${locale} ${entry.label}`;
        const pair = await fortunePairOf(entry.label, entry.input);
        const snapshot = yearCalendarSnapshot({ person: entry.input, pair }, locale, R0());
        if (snapshot.yearText !== entry.yearText) differentSentences.push(where);
        // 키 순서에 기대지 않는 깊은 비교다. 구현이 칸 객체를 다시 만들어도 값이 같으면 같다.
        const calendar = JSON.parse(JSON.stringify({ week: snapshot.week, weeklyLine: snapshot.weeklyLine, days: snapshot.days })) as unknown;
        if (!isDeepStrictEqual(calendar, { week: entry.week, weeklyLine: entry.weeklyLine, days: entry.days })) differentCalendars.push(where);

        const nextSeptember = yearFortuneText(entry.input, locale, T_2027_09_06());
        if (nextSeptember !== yearFortuneText(entry.input, locale, T_2027_01_01())) yearChanged.push(where);
        if (nextSeptember !== entry.yearText) changedFromGolden += 1;
      }
    }

    expect(differentSentences, "골든과 다른 올해 운세 문장(yearText)").toEqual([]);
    expect(differentCalendars, "골든과 다른 운세 달력 칸(week·weeklyLine·days)").toEqual([]);
    expect(yearChanged, "2027-09-06 문장이 2027-01-01 문장과 다른 입력").toEqual([]);
    expect(changedFromGolden, "2027 문장이 2026 골든과 다른 입력 수").toBeGreaterThanOrEqual(1);
  });
});
