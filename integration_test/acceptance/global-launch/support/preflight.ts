/**
 * TC 파일이 `beforeAll` 에서 부르는 셈 도우미 머리 단언이다 (테스트 계획 1절 공통 규칙).
 *
 * - `payButtonCount`: 손으로 만든 조각(`ux.open_to_unlock.04.pay_button` 하나, `ux.global_launch.02.buy_button` 하나, 다른 Key 둘)에서 2, 빈 조각에서 0.
 *   도우미가 늘 0 을 내면 EU·영국 TC 가 "결제창을 여는 요소 0개" 로 거짓 통과한다.
 * - `hangulCount`: `'Life 원 Flow'` 1, `'ㄱ'` 1, `'서울 Seoul'` 에서 `'서울'` 을 빼면 0.
 * - `isLocaleEnabled('en')` 이 true. 스위치 켬 대체가 먹지 않은 채 en 화면 TC 를 돌리지 않게 한다.
 *
 * 셋 다 지금 스텁에서는 실패한다(도우미가 0 이나 false 를 낸다). 그래서 `env:` 시험에는 넣지 않는다.
 * 도우미는 인자로 받는다. `payButtonCount`·`hangulCount` 가 든 시험 진입점 모듈은 페이지 트리를 통째로 불러와
 * `next/headers` 같은 대체가 먼저 서 있어야 한다. 그 대체는 TC 파일 머리가 건다.
 *
 *   import { payButtonCount } from "@/components/global-launch/__tests__/sale-screens";
 *   import { hangulCount } from "@/components/global-launch/__tests__/locale-screens";
 *   import { isLocaleEnabled } from "@/i18n/config";
 *   beforeAll(() => {
 *     stubGlobalLaunchEnv(); // switch.ts. beforeEach 보다 먼저 돌아서 여기서 먼저 켠다
 *     assertCounterHeads({ payButtonCount, hangulCount, isLocaleEnabled });
 *   });
 */

import { JSDOM } from "jsdom";
import { expect } from "vitest";

export interface CounterHelpers {
  payButtonCount?: (root: ParentNode) => number;
  hangulCount?: (text: string, exclude?: readonly string[]) => number;
  isLocaleEnabled?: (locale: string) => boolean;
}

/** 결제창을 여는 요소 둘과 그 밖의 Key 요소 둘이 든 조각이다. */
export const PAY_BUTTON_FRAGMENT = [
  '<div data-ux-key="ux.open_to_unlock.04.checkout_area">',
  '<button type="button" data-ux-key="ux.open_to_unlock.04.pay_button">Pay now</button>',
  '<a href="/en/checkout/luck-deep/x" data-ux-key="ux.global_launch.02.buy_button">Buy</a>',
  '<p data-ux-key="ux.global_launch.02.offer_price">US$1.99</p>',
  "</div>",
].join("");

function fragmentRoot(html: string): ParentNode {
  return new JSDOM(`<body>${html}</body>`).window.document.body;
}

/** 넘긴 도우미만 단언한다. TC 파일은 그 파일이 쓰는 도우미를 모두 넘긴다. */
export function assertCounterHeads(helpers: CounterHelpers): void {
  if (helpers.payButtonCount) {
    expect(helpers.payButtonCount(fragmentRoot(PAY_BUTTON_FRAGMENT)), "payButtonCount 손 조각").toBe(2);
    expect(helpers.payButtonCount(fragmentRoot("")), "payButtonCount 빈 조각").toBe(0);
  }
  if (helpers.hangulCount) {
    expect(helpers.hangulCount("Life 원 Flow"), "hangulCount('Life 원 Flow')").toBe(1);
    expect(helpers.hangulCount("ㄱ"), "hangulCount('ㄱ')").toBe(1);
    expect(helpers.hangulCount("서울 Seoul", ["서울"]), "hangulCount('서울 Seoul', ['서울'])").toBe(0);
  }
  if (helpers.isLocaleEnabled) {
    expect(helpers.isLocaleEnabled("en"), "isLocaleEnabled('en')").toBe(true);
  }
}
