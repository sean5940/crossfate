// @vitest-environment node
/** 신년 화면 값과 영어 글 묶음의 인수 시험이다. 화면을 그리지 않고 입력 액션의 값만 본다. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  BASIS_SPLIT_TEXT_EN,
  DDI_BASIS_TEXT_EN,
  DDI_YEAR_READINGS_EN,
  listNewyearTextsEn,
  NEWYEAR_DISCLAIMER_EN,
  SAMJAE_STAGE_TEXTS_EN,
  TOJEONG_BASIS_TEXT_EN,
  TOJEONG_READINGS_EN,
} from "@/content/newyear/readings.en";
import { DDI_NAMES_EN } from "@/server/newyear/constants";
import { newyearTexts } from "@/server/newyear/texts";
import type { DdiCard } from "@/server/newyear/view";

import { ALL_GUA_KEYS, computeDdi, computeTojeongGua, type SamjaeStage } from "../../../packages/engines/src/index";
import { ddiYearReading, tojeongReading } from "../../../packages/narrate/src/index";
import { DDI, ddiRow, EN_DISCLAIMER, LOCALES, SAMPLES, stageOf, type Locale, type Sample } from "./fixtures/samples";
import { HANGUL, stubNewyearEnv, viewOf } from "./support/reading";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);

vi.setConfig({ testTimeout: 60_000 });

beforeEach(stubNewyearEnv);
afterEach(() => vi.unstubAllEnvs());

/** 한국어는 문장 패키지를 직접 부르고 영어는 영어 글 묶음을 읽는다. */
const textsFor = (locale: Locale) => (locale === "ko" ? { tojeongReading, ddiYearReading } : newyearTexts("en"));

function birthOf({ input }: Sample) {
  if (input.mode === "year") return { calendar: "solar" as const, birth: { year: Number(input.year), month: 3, day: 1 } };
  const birth = { year: Number(input.year), month: Number(input.month), day: Number(input.day) };
  return input.calendar === "lunar"
    ? { calendar: "lunar" as const, birth: { ...birth, leap: input.leap } }
    : { calendar: "solar" as const, birth };
}

function expectCard(card: DdiCard | null, branch: number, locale: Locale, where: string): void {
  const row = ddiRow(branch);
  expect(card, where).toMatchObject({ branch, slug: row.slug, hanja: row.hanja, stage: stageOf(branch) });
  expect(card?.name, `${where}: 띠 이름`).toBe(newyearTexts(locale).ddiName(branch));
  expect(card?.name, `${where}: 띠 이름`).toContain(locale === "ko" ? row.ko : row.en);
}

describe("신년 화면 값과 글", () => {
  it("TC-newyear-screens-003 기준 표본마다 화면 값이 같은 입력으로 신년 계산을 직접 부른 값과 글자까지 같고 입력에 맞는 칸만 있다", async () => {
    for (const locale of LOCALES) {
      const texts = textsFor(locale);
      for (const sample of SAMPLES) {
        const where = `${locale} ${sample.name}`;
        const view = await viewOf(locale, sample);
        const born = birthOf(sample);

        const ddi = computeDdi({
          birth: born.calendar === "lunar" ? { ...born.birth, calendar: "lunar" } : born.birth,
          targetYear: 2027,
        });
        expect(ddi.ok, `${where}: 띠 계산`).toBe(true);
        if (!ddi.ok) continue;
        // 손셈과 계산이 먼저 같아야 아래 대조가 뜻을 갖는다.
        expect([ddi.ipchun.ddi.branch, ddi.seol.ddi.branch], `${where}: 손셈 띠`).toEqual([sample.ipchun, sample.seol]);

        expect(view.locale, where).toBe(locale);
        expectCard(view.ddi.ipchun, sample.ipchun, locale, `${where} 입춘 띠`);
        expect(view.ddi.split, `${where}: 갈림`).toBe(sample.ipchun !== sample.seol);
        if (sample.ipchun === sample.seol) expect(view.ddi.seol, `${where}: 설 띠`).toBeNull();
        else expectCard(view.ddi.seol, sample.seol, locale, `${where} 설 띠`);

        const stage: SamjaeStage = stageOf(sample.ipchun);
        const reading = texts.ddiYearReading(sample.ipchun, 2027, stage, ddi.split);
        expect(reading.ok, `${where}: 띠 글`).toBe(true);
        if (!reading.ok) continue;
        expect(view.ddiText, `${where}: 띠 글`).toBe(reading.yearText);
        expect(view.samjaeText, `${where}: 삼재 글`).toBe(reading.samjaeText);
        expect(view.splitText, `${where}: 갈림 글`).toBe(reading.splitText);
        expect(view.basisText, `${where}: 기준 글`).toBe(reading.basisText);
        expect(view.disclaimer, `${where}: 참고용 글`).toBe(reading.disclaimer);

        if (sample.input.mode === "year") {
          expect(view.input, where).toBe("birth_year");
          expect(view.tojeong, `${where}: 토정비결`).toBeNull();
          continue;
        }
        expect(view.input, where).toBe("birth_date");
        expect(view.ddi.timeCheckNeeded, `${where}: 시각 확인`).toBe(ddi.timeCheckNeeded);
        const gua = computeTojeongGua({ ...born, targetYear: 2027 } as Parameters<typeof computeTojeongGua>[0]);
        expect(gua.ok, `${where}: 괘 계산`).toBe(true);
        if (!gua.ok) continue;
        const tojeong = texts.tojeongReading(gua.gua.key);
        expect(tojeong.ok, `${where}: 괘 글`).toBe(true);
        if (!tojeong.ok) continue;
        expect(view.tojeong, `${where}: 토정비결`).toEqual({
          guaKey: gua.gua.key,
          overview: tojeong.reading.overview,
          months: tojeong.reading.months,
          basisText: tojeong.basisText,
        });
        expect(view.tojeong?.months.length, `${where}: 달 글 수`).toBe(12);
      }
    }
  });

  it("TC-newyear-screens-021 영어 글 묶음이 144괘·열두 띠·삼재 단계를 모두 덮고 한글이 하나도 없다", () => {
    const listed = listNewyearTextsEn();
    expect(listed.length, "모은 글 수").toBeGreaterThan(0);

    expect(ALL_GUA_KEYS.length).toBe(144);
    expect(Object.keys(TOJEONG_READINGS_EN).sort(), "괘 키").toEqual([...ALL_GUA_KEYS].sort());
    const years = DDI_YEAR_READINGS_EN[2027] ?? [];
    expect(years.length, "띠 글 수").toBe(12);
    expect(DDI_NAMES_EN.length, "영어 띠 이름 수").toBe(12);
    expect(Object.keys(SAMJAE_STAGE_TEXTS_EN).sort(), "삼재 단계").toEqual(["deul", "nal", "none", "nul"]);
    expect(NEWYEAR_DISCLAIMER_EN).toBe(EN_DISCLAIMER);

    const all: [where: string, text: string][] = [
      ...listed.map((text, at): [string, string] => [`목록 ${at}`, text]),
      ...Object.entries(TOJEONG_READINGS_EN).flatMap(([key, reading]): [string, string][] => {
        expect(reading.months.length, `${key} 달 글 수`).toBe(12);
        return [[`${key} 총평`, reading.overview], ...reading.months.map((text, at): [string, string] => [`${key} ${at + 1}월`, text])];
      }),
      ...years.map((text, at): [string, string] => [`띠 ${at}`, text]),
      ...Object.entries(SAMJAE_STAGE_TEXTS_EN).map(([stage, text]): [string, string] => [`삼재 ${stage}`, text]),
      ["갈림", BASIS_SPLIT_TEXT_EN],
      ["토정비결 기준", TOJEONG_BASIS_TEXT_EN],
      ["띠 기준", DDI_BASIS_TEXT_EN],
      ["참고용", NEWYEAR_DISCLAIMER_EN],
    ];
    const inList = new Set(listed);
    for (const [where, text] of all) {
      expect(text.trim().length, `${where}: 빈 글`).toBeGreaterThan(0);
      expect(HANGUL.exec(text)?.[0] ?? null, `${where}: 한글`).toBeNull();
      expect(inList.has(text), `${where}: 모은 글에 있다`).toBe(true);
    }

    const texts = newyearTexts("en");
    for (const key of ALL_GUA_KEYS) expect(texts.tojeongReading(key).ok, `괘 ${key}`).toBe(true);
    for (const row of DDI) {
      expect(DDI_NAMES_EN[row.branch], `${row.en} 이름`).toContain(row.en);
      expect(years[row.branch], `${row.en} 글의 띠 이름`).toContain(row.en);
      expect(years[row.branch], `${row.en} 글의 해`).toContain("2027");
      for (const stage of ["none", "deul", "nul", "nal"] as const) {
        for (const split of [true, false]) {
          expect(texts.ddiYearReading(row.branch, 2027, stage, split).ok, `${row.en} ${stage} ${split}`).toBe(true);
        }
      }
    }
  });
});
