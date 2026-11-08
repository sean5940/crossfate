// @vitest-environment node
/**
 * TASK-3 의 TC-015: E2·E3 특징 문장·시기 문장·시기 유형 이름에 현재 국면 낱말이 하나도 없다.
 *
 * 머리 단언은 지원하는 언어 판(HL)과 시기 문장 여섯(HS)이다. 진입 문구와 GA4 머리는 두지 않는다(task 2절 「파일 나누기」).
 * 화면 유형 이름 앞말(`TYPE_NAME_PREFIXES`)도 검사 대상이다. 앞말 목록이 비어 거짓 통과하지 않게 언어 판과 개수를 먼저 견준다.
 * 낱말 목록이 비어 있어 검사가 아무것도 못 거르는 일을 막으려고 목록 두 개와 거짓 통과 막기 입력 여섯을 먼저 견준다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadNarrate } from "./support/axes-access";
import { assertSupportedLocales, assertTimingSentences, once } from "./support/headers";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

const headers = once(async () => {
  // 머리: TIMING_SENTENCES·지원 언어 판(TASK-3)
  await assertSupportedLocales();
  await assertTimingSentences();
});

beforeEach(() => headers());

const KO_WORDS = ["현재", "지금", "올해", "요즘", "국면"];
const EN_WORDS = ["now", "current", "this year", "these days", "phase"];

/** 낱말 경계로 걸리는지 보려고 일부러 섞은 입력이다. `know` 의 now 와 `currently` 는 걸리면 안 된다. */
const TRAP_INPUTS = [
  { locale: "ko", text: "지금 국면이 열려요", expected: ["지금", "국면"] },
  { locale: "ko", text: "요즘 들어", expected: ["요즘"] },
  { locale: "en", text: "Right now you are in a phase", expected: ["now", "phase"] },
  { locale: "en", text: "This year matters", expected: ["this year"] },
  { locale: "en", text: "You know it", expected: [] },
  { locale: "en", text: "currently", expected: [] },
] as const;

describe("TASK-3 현재 국면 낱말", () => {
  it("TC-e2-e3-54-23-015 E2·E3 특징 문장과 시기 문장과 시기 유형 이름에 현재 국면 낱말이 0번이다", async () => {
    const {
      CURRENT_PHASE_WORDS,
      E2_E3_TRAIT_SENTENCES,
      TIMING_SENTENCES,
      TIMING_TYPE_NAME_KEYS,
      TYPE_KEYS,
      TYPE_NAME_PREFIXES,
      findCurrentPhaseWords,
      typeName,
    } = await loadNarrate();

    // 앞말도 화면 유형 이름의 일부다(ADR-0026 2.11·UXDR-0021 N절). 앞말 목록이 언어 판마다 있고 비어 있지 않은지 먼저 본다.
    expect(Object.keys(TYPE_NAME_PREFIXES).sort(), "TYPE_NAME_PREFIXES 의 언어 판").toEqual(Object.keys(TIMING_SENTENCES).sort());
    for (const locale of Object.keys(TIMING_SENTENCES) as (keyof typeof TYPE_NAME_PREFIXES)[]) {
      expect((TYPE_NAME_PREFIXES[locale] ?? []).length, `${locale} 앞말 수`).toBeGreaterThan(0);
    }

    expect([...CURRENT_PHASE_WORDS.ko].sort(), "ko 낱말 목록").toEqual([...KO_WORDS].sort());
    expect([...CURRENT_PHASE_WORDS.en].sort(), "en 낱말 목록").toEqual([...EN_WORDS].sort());

    for (const { locale, text, expected } of TRAP_INPUTS) {
      expect([...findCurrentPhaseWords(text, locale)].sort(), `${locale} ${JSON.stringify(text)} 에서 걸린 낱말`).toEqual([...expected].sort());
    }

    expect(TYPE_KEYS, "시기 유형 이름 키가 유형 키 집합에 든다").toEqual(expect.arrayContaining([...TIMING_TYPE_NAME_KEYS]));

    const locales = Object.keys(TIMING_SENTENCES) as (keyof typeof TIMING_SENTENCES)[];
    const found: string[] = [];
    const check = (locale: (typeof locales)[number], label: string, text: string): void => {
      const words = findCurrentPhaseWords(text, locale);
      if (words.length > 0) found.push(`${locale} ${label} ${JSON.stringify(text)}: ${words.join(", ")}`);
    };

    for (const locale of locales) {
      const { e2, e3 } = E2_E3_TRAIT_SENTENCES[locale];
      for (const band of ["early", "mid", "late"] as const) {
        expect(e2[band].length, `${locale} E2 ${band} 문장 수`).toBeGreaterThan(0);
        e2[band].forEach((text, i) => check(locale, `E2 ${band} ${i}`, text));
      }
      for (const sign of ["positive", "negative"] as const) {
        expect(e3[sign].length, `${locale} E3 ${sign} 문장 수`).toBeGreaterThan(0);
        e3[sign].forEach((text, i) => check(locale, `E3 ${sign} ${i}`, text));
      }
      for (const band of ["early", "mid", "late"] as const) check(locale, `시기 문장 ${band}`, TIMING_SENTENCES[locale][band]);
      for (const key of TIMING_TYPE_NAME_KEYS) check(locale, `유형 이름 ${key}`, typeName(key, locale));
      (TYPE_NAME_PREFIXES[locale] ?? []).forEach((text, i) => check(locale, `앞말 ${i}`, text));
    }

    expect(found, "현재 국면 낱말이 걸린 문장과 이름").toEqual([]);
  });
});
