/**
 * TASK-0b 시험 파일이 머리에서 부르는 공통 단언이다 (테스트 계획 1절 「공통 규칙」).
 *
 * - 머리 단언은 `beforeAll` 이 아니라 `once` 로 감싼 약속 하나를 `beforeEach` 에서 부른다.
 *   `beforeAll` 이 던지면 vitest 는 그 파일의 시험을 실패가 아니라 건너뜀(skip)으로 바꾼다.
 *   `beforeEach` 로 부르면 머리가 어긋난 파일의 시험 하나하나가 AssertionError 로 실패한다.
 * - `once` 는 같은 약속을 돌려준다. 시험마다 다시 계산하지 않고 실패도 같은 오류로 되풀이된다.
 * - 문구 단언은 시기 문장과 진입 문구를 따로 둔다. 시기 문장(`assertTimingSentences`)과 지원 언어 판(`assertSupportedLocales`)은
 *   TASK-3 뒤 시험 파일만, 진입 문구(`assertEntryLabels`)는 TASK-6 뒤 시험 파일만 부른다.
 *   그 값을 채우는 task 보다 앞선 task 의 시험이 거기에 묶이면 끝까지 빨갛게 남기 때문이다.
 * - GA4 머리 단언은 이 모듈에 두지 않는다.
 */

import { expect } from "vitest";

import { loadAxes, loadNarrate } from "./axes-access";
import { ENTRY_LABEL_EXPECTED, TIMING_SENTENCES_EXPECTED } from "./copy";

/** 골든 파일을 뽑은 기준 커밋이다. epic root 가 main 에서 갈라진 커밋이고 시험은 git 을 부르지 않는다. */
export const GOLDEN_SOURCE_COMMIT = "7734b7f6a19685e34d3bdad4f0d56bcdd0e89255";

/** 같은 약속을 한 번만 만든다. 던졌다면 그 오류가 부를 때마다 되풀이된다. */
export function once(run: () => Promise<void> | void): () => Promise<void> {
  let promise: Promise<void> | null = null;
  return () => {
    promise ??= Promise.resolve().then(run);
    return promise;
  };
}

/** 기준 시각 셋이 한국 시각 2026-09-06·2027-01-01·2031-01-01 0시를 가리키는지 본다. */
export async function assertBoundaryReferenceTimes(): Promise<void> {
  const { BOUNDARY_REFERENCE_TIMES } = await import("@/test-support/timing-sample");

  expect(BOUNDARY_REFERENCE_TIMES.map((at) => at.toISOString())).toEqual([
    "2026-09-05T15:00:00.000Z",
    "2026-12-31T15:00:00.000Z",
    "2030-12-31T15:00:00.000Z",
  ]);
}

/**
 * 테스트 계획 1절 「화면 유형 이름」 머리 단언이다(ADR-0026 2.11).
 *
 * 파일 머리·`beforeAll`·`describe` 머리에 두지 않고 그 심볼을 쓰는 TC(001·020·021·033) 몸체 첫머리에서만 부른다.
 * 같은 파일의 다른 TC 가 앞말 심볼을 채우는 task 몫 값에 묶여 함께 red 가 되지 않게 하려는 것이다.
 * 스텁의 `null`·`''`·빈 배열에서도 예외 없이 `expect` 불일치로만 실패하게 쓴다.
 */
export async function assertShownTypeNameHead(): Promise<void> {
  const { TYPE_KEYS, TYPE_NAME_PREFIXES, TYPE_NAME_PREFIX_MIN_SPLITS, shownTypeName, typeName, typeNamePrefix } = await loadNarrate();
  const { splitCountOf } = await loadAxes();

  expect(TYPE_NAME_PREFIX_MIN_SPLITS, "TYPE_NAME_PREFIX_MIN_SPLITS").toBe(5);
  expect(splitCountOf.length, "splitCountOf 인자 수(기준 시각 인자가 없다)").toBe(1);

  const key = TYPE_KEYS[0] ?? "";
  for (const locale of ["ko", "en"] as const) {
    const plain = typeName(key, locale);
    expect(typeNamePrefix(TYPE_NAME_PREFIX_MIN_SPLITS - 1, locale), `${locale} 갈림 ${TYPE_NAME_PREFIX_MIN_SPLITS - 1} 의 앞말`).toBeNull();

    const prefix = typeNamePrefix(TYPE_NAME_PREFIX_MIN_SPLITS, locale);
    expect(typeof prefix === "string" && prefix.length > 0, `${locale} 갈림 ${TYPE_NAME_PREFIX_MIN_SPLITS} 의 앞말이 빈 글이 아닌 글`).toBe(true);
    expect(TYPE_NAME_PREFIXES[locale] ?? [], `${locale} TYPE_NAME_PREFIXES 에 든 앞말`).toContain(prefix);

    expect(shownTypeName(key, 0, locale), `${locale} 갈림 0 의 화면 유형 이름`).toBe(plain);
    const prefixed = shownTypeName(key, TYPE_NAME_PREFIX_MIN_SPLITS, locale);
    expect(prefixed, `${locale} 앞말이 붙은 화면 유형 이름에 든 유형 이름`).toContain(plain);
    expect(prefixed, `${locale} 앞말이 붙은 화면 유형 이름에 든 앞말`).toContain(prefix ?? "\u0000");
    expect(prefixed, `${locale} 앞말이 붙은 화면 유형 이름`).not.toBe(plain);
  }
}

/** 골든 파일 머리의 기준 커밋과 뽑은 명령 칸을 본다. */
export function assertGoldenHead(name: string, golden: { source_commit: string; extracted_by: string }): void {
  expect(golden.source_commit, `${name} 의 source_commit`).toBe(GOLDEN_SOURCE_COMMIT);
  expect(golden.extracted_by, `${name} 의 extracted_by`).not.toBe("");
}

/** 켜진 언어에 영어가 든 것을 본다. jsdom 파일도 부를 수 있게 서버 모듈을 끌어오지 않는다. */
export async function assertEnglishLocaleOn(): Promise<void> {
  const { enabledLocales } = await import("@/i18n/config");
  expect(enabledLocales(), "영어가 켜져 있어야 한다").toContain("en");
}

/** 지원하는 언어 판 목록이 시기 문장·현재 국면 낱말·특징 문장에서 같고 ko·en 을 담는지 본다. TASK-3 뒤 시험 파일만 부른다. */
export async function assertSupportedLocales(): Promise<void> {
  const { CURRENT_PHASE_WORDS, E2_E3_TRAIT_SENTENCES, TIMING_SENTENCES } = await loadNarrate();
  const locales = Object.keys(TIMING_SENTENCES).sort();

  expect(Object.keys(CURRENT_PHASE_WORDS).sort(), "CURRENT_PHASE_WORDS 의 언어 판").toEqual(locales);
  expect(Object.keys(E2_E3_TRAIT_SENTENCES).sort(), "E2_E3_TRAIT_SENTENCES 의 언어 판").toEqual(locales);
  expect(locales, "지원하는 언어 판").toEqual(expect.arrayContaining(["ko", "en"]));
}

/** 시기 특징 문장 여섯이 화면 명세 3절 문구와 글자 그대로 같은지 본다. 어긋난 칸을 모아 한 번에 보인다. TASK-3 뒤 시험 파일만 부른다. */
export async function assertTimingSentences(): Promise<void> {
  const { TIMING_SENTENCES } = await loadNarrate();
  const mismatches: string[] = [];

  for (const locale of ["ko", "en"] as const) {
    for (const band of ["early", "mid", "late"] as const) {
      const actual = TIMING_SENTENCES[locale]?.[band];
      const expected = TIMING_SENTENCES_EXPECTED[locale][band];
      if (actual !== expected) mismatches.push(`TIMING_SENTENCES.${locale}.${band}: 기대 ${JSON.stringify(expected)} / 실제 ${JSON.stringify(actual)}`);
    }
  }

  expect(mismatches, "시기 특징 문장이 화면 명세와 다른 칸").toEqual([]);
}

/**
 * `getTimingMessages` 가 내는 진입 문구 틀이다. 값은 context/TASK-6.md 의 화면 명세 3절 문구를 글자 그대로 옮겼다.
 * ko 의 `{price}` 는 가격 표기로 채우기 전 틀이다. copy.ts 의 `ENTRY_LABEL_EXPECTED` 는 채운 뒤의 글이다.
 */
export const TIMING_MESSAGES_ENTRY_TEMPLATE_EXPECTED = {
  ko: "10년 단위 인생 흐름 상세 보기 ({price})",
  en: "See your life flow in 10-year steps",
} as const;

/**
 * luck-deep 진입 문구가 화면 명세 3절 문구와 글자 그대로 같은지 본다. TASK-6 뒤 시험 파일만 부른다.
 * 문구 사전의 틀(`getTimingMessages`)과 그 틀에 금액 글을 채운 글(`luckDeepEntryLabel`)을 둘 다 견준다.
 * 화면 명세 3절의 ko 줄 `(1,000원)` 은 ko 판 가격 예시라서 틀에 `1,000원` 을 채운 글이 그 줄과 같은지만 본다(테스트 계획 1절 「문구」).
 * 언어 판 가격표 문구(`1,000원 (부가세 포함)`)로 기대값을 만들지 않는다. 화면에 보이는 금액은 TC-017 이 그 접속의 `salePriceLabel` 과 견준다.
 */
export async function assertEntryLabels(): Promise<void> {
  const { getTimingMessages, luckDeepEntryLabel } = await import("@/components/result-layout/timing-messages");
  const mismatches: string[] = [];

  for (const locale of ["ko", "en"] as const) {
    const template = getTimingMessages(locale).entryLabel;
    if (template !== TIMING_MESSAGES_ENTRY_TEMPLATE_EXPECTED[locale]) {
      mismatches.push(`진입 문구 틀 ${locale}: 기대 ${JSON.stringify(TIMING_MESSAGES_ENTRY_TEMPLATE_EXPECTED[locale])} / 실제 ${JSON.stringify(template)}`);
    }
  }

  const ko = luckDeepEntryLabel("ko", "1,000원");
  if (ko !== ENTRY_LABEL_EXPECTED.ko) mismatches.push(`진입 문구 ko: 기대 ${JSON.stringify(ENTRY_LABEL_EXPECTED.ko)} / 실제 ${JSON.stringify(ko)}`);
  const en = luckDeepEntryLabel("en", null);
  if (en !== ENTRY_LABEL_EXPECTED.en) mismatches.push(`진입 문구 en: 기대 ${JSON.stringify(ENTRY_LABEL_EXPECTED.en)} / 실제 ${JSON.stringify(en)}`);

  expect(mismatches, "진입 문구가 화면 명세와 다른 칸").toEqual([]);
}
