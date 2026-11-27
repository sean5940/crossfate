/**
 * epic-20261116-i4 인수 시험(integration)이 함께 쓰는 상수와 읽기 도움이다(테스트 계획 1절 공통 규칙).
 *
 * - 이 모듈 안에서는 단언하지 않는다. 머리 단언은 각 시험 파일의 `beforeAll` 에서 부른다.
 * - apps/web 모듈은 함수 안에서 동적 import 한다. 시험 파일의 `vi.mock` 이 먼저 걸리게 하려는 것이다.
 *   워크스페이스 패키지 값은 저장소 안 소스 경로로 읽는다(루트 `node_modules` 에 `@crossfate/*` 가 없다).
 */

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

export const loadAxes = () => import("../../../../packages/axes/src/index");
export const loadNarrate = () => import("../../../../packages/narrate/src/index");

/** 기준 시각 R0(테스트 계획 1절). 기준 시각을 받는 함수에는 늘 인자로 넘긴다. */
export const R0 = (): Date => new Date("2026-11-17T00:00:00+09:00");

export const LOCALES = ["ko", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** 유형 페이지 다섯 절이다. 화면 순서(성격·애정·직업·재물·흐름)다. 시험이 손으로 적은 기대값이다. */
export const EXPECTED_SECTIONS = ["personality", "love", "career", "wealth", "flow"] as const;
export type Section = (typeof EXPECTED_SECTIONS)[number];

/**
 * 절 제목 문구다. 로캘별 값은 TASK-0a 확인 9(`impl/TASK-0a.md`)가 B 의 렌더에서 읽은 것이다
 * (`domainCopy` 의 `title`, 쪽과 무관). 성격·재물 제목은 Key 요소 밖에 있다는 것을 보는 데 쓴다.
 */
export const SECTION_TITLES: Readonly<Record<Locale, Readonly<Record<Section, string>>>> = {
  ko: { personality: "성격 설명", love: "애정운", career: "직업운", wealth: "재물운", flow: "운의 흐름" },
  en: { personality: "Your nature", love: "Love", career: "Career", wealth: "Money", flow: "How your luck unfolds" },
};

/** 이 에픽 레지스트리 값 하나다(ADR-0053 6절 `SHARED_SENTENCES_UX_KEY`). */
export const SHARED_SENTENCES_KEY_REG = "ux.epic_20261116_i4.02.shared_sentences";

const INTRO_PREFIX = "ux.type_intro_pages_32.01.";
const I2_PREFIX = "ux.epic_20261116_i2.02.";
const INTRO_ELEMENTS = [
  "page_title", "cta_top", "systems_section", "systems_heading", "system_item", "system_name", "system_value", "system_body",
  "cta_systems", "example_section", "example_heading", "example_item", "faq_section", "faq_heading", "faq_item", "faq_question",
  "faq_answer", "cta_bottom", "hub_link",
] as const;
const I2_ELEMENTS = ["personality_section", "wealth_section"] as const;

/**
 * TC-007 의 앞 에픽 레지스트리 값 21개다. Product 레지스트리 파일은 시험이 읽지 못해(앞 증분 2026-11-23 scope_violation)
 * 시험 안 상수로 둔다. 값은 `context/TASK-0d.md` 3절 끝 「S4a 덧붙임」의 접두와 요소 이름이다.
 */
export const REG: ReadonlySet<string> = new Set([
  ...INTRO_ELEMENTS.map((name) => INTRO_PREFIX + name),
  ...I2_ELEMENTS.map((name) => I2_PREFIX + name),
]);
export { INTRO_PREFIX, I2_PREFIX, INTRO_ELEMENTS, I2_ELEMENTS };

/** 결과 아이디는 `fx-<inputId>` 다(테스트 계획 1절 「픽스처 결과 F」). */
export const fixtureResultId = (inputId: string): string => `fx-${inputId}`;

/** 한 문장을 시험 쪽에서 정규화해 이어 붙일 때 쓴다. 공백까지 지워 절 안 이은 글을 견준다. */
export async function squash(text: string, locale: Locale): Promise<string> {
  const { normalizeSentenceForOverlap } = await loadNarrate();
  return normalizeSentenceForOverlap(text, locale).replace(/\s+/g, "");
}
