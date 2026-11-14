/**
 * e2-e3-54-23 인수 테스트가 함께 쓰는 Key 상수다. 구현 상수를 import 하지 않는다.
 *
 * - `EPIC_KEY_NAMES`: 이 에픽 Key 열하나다. brief 5.1·5.2절 표에서 `uxkey:ux.e2_e3_54_23.` 를 뗀 `NN.요소` 꼴이다.
 * - 기존 Key 넷: result-expectation-gap 이 단 값이다. 이 에픽 Key 와 겹치면 안 된다.
 * - Key 로 요소를 찾는 도우미는 result-expectation-gap `html-reading.ts` 를 쓰므로 여기 다시 만들지 않는다.
 * - `assertTimingUxKeysMatch` 는 TASK-0a 스텁에서 실패하는 것이 정상이다. 그래서 `env:` 테스트는 이 함수를 부르지 않는다.
 */

import { expect } from "vitest";

export const EPIC_KEY_PREFIX = "ux.e2_e3_54_23.";

export const EPIC_KEY_NAMES = [
  // 01 결과 페이지의 시기 특징 자리
  "01.timing_block",
  "01.timing_text",
  "01.luck_deep_entry",
  // 02 시기 특징 반응 항목
  "02.timing_item",
  "02.timing_item_text",
  "02.timing_yes",
  "02.timing_no",
  "02.timing_saved",
  "02.timing_clear_hint",
  "02.timing_progress",
  "02.timing_error",
] as const;

export type EpicKeyName = (typeof EPIC_KEY_NAMES)[number];

/** `"01.timing_block"` 꼴 이름에서 레지스트리 문자열로 가는 표다. */
export const EPIC_KEYS = Object.fromEntries(EPIC_KEY_NAMES.map((name) => [name, `${EPIC_KEY_PREFIX}${name}`])) as Record<EpicKeyName, string>;

export function epicKey(name: EpicKeyName): string {
  return EPIC_KEYS[name];
}

// 앞 에픽이 단 Key
export const REACTION_LIST_KEY = "ux.result_expectation_gap.03.reaction_list";
export const REACTION_ITEM_KEY = "ux.result_expectation_gap.03.reaction_item";
export const PAID_CHECKOUT_ENTRY_KEY = "ux.result_expectation_gap.01.paid_checkout_entry";
export const TYPE_NAME_KEY = "ux.result_expectation_gap.01.type_name";
export const SECTION_LIST_KEY = "ux.result_expectation_gap.02.section_list";

// epic-20261104 가 단 Key. 결과 화면 유료 안내 자리의 결제 화면 진입이 옛 `paid_checkout_entry`·`OfferArea` 구매 버튼에서
// 결제 안내 카드 버튼으로 옮겨 갔다(Product epics/epic-20261104/ux/keys.md 48줄·N절, ADR-0029 2.3·2.9).
export const GUIDE_BUTTON_KEY = "ux.epic_20261104.03.guide_button";

/** 이 에픽 밖 Key 전부다. 이 에픽 Key 가 어느 것과도 겹치지 않는지 볼 때 쓴다. */
export const EXISTING_KEYS: readonly string[] = [REACTION_LIST_KEY, REACTION_ITEM_KEY, PAID_CHECKOUT_ENTRY_KEY, TYPE_NAME_KEY];

/**
 * 구현의 `timingUxKey` 가 낸 문자열이 이 파일의 Key 상수와 같은지 단언한다.
 * 어긋난 이름을 `이름: 기대 / 실제` 로 모아 한 번에 보여 준다.
 */
export async function assertTimingUxKeysMatch(): Promise<void> {
  const { timingUxKey } = await import("@/components/result-layout/ux-key");
  const mismatches: string[] = [];

  for (const name of EPIC_KEY_NAMES) {
    const [screen, element] = name.split(".") as ["01" | "02", string];
    const actual = (timingUxKey as (screen: "01" | "02", element: string) => string)(screen, element);
    if (actual !== EPIC_KEYS[name]) mismatches.push(`${name}: 기대 ${JSON.stringify(EPIC_KEYS[name])} / 실제 ${JSON.stringify(actual)}`);
  }

  expect(mismatches, "timingUxKey 가 Key 상수와 다른 이름").toEqual([]);
}
