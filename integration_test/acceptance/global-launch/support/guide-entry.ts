/**
 * epic-20261104 가 결과·궁합 화면의 결제 칸을 결제 화면으로 옮긴 뒤 global-launch TC 가 함께 쓰는 Key 와 도우미다.
 *
 * - 결과 화면의 결제 화면 진입은 옛 `ux.global_launch.02.buy_button`·`ux.result_expectation_gap.01.paid_checkout_entry` 대신
 *   안내 카드 버튼(`guide_button`)과 고정 구매 막대 버튼(`sticky_buy_button`)이다. 옛 Key 를 찾는 시험은 새 Key 로 옮긴다
 *   (Product epics/epic-20261104/ux/keys.md 97줄, UXDR-0022 3절 Negative).
 * - 안내 자리 가격 줄은 안내 카드 가격 줄(`guide_price`)이고 결제 화면은 상품별 결제 화면 route
 *   (`/[locale]/result/[id]/checkout`, `/[locale]/match/[id]/checkout`, ADR-0029 2.3)가 그리는 `checkoutPageContent` 다.
 *   그 화면의 가격 줄 Key 는 `ux.epic_20261104.04.price` 다.
 * - Key 문자열은 keys.md 레지스트리 값을 글자 그대로 옮겼다. 구현의 Key 함수를 부르지 않는다.
 *
 * 결제 화면 렌더 도우미는 페이지 모듈을 함수 안에서만 불러온다. 대체 줄이 없는 파일이 이 모듈만 불러와도 수집이 깨지지 않는다.
 * 부르는 시험 파일은 render.ts 머리 주석의 대체 줄을 그대로 둔다(`sale-screens` 가 `getSaleContext` 를 대체한다).
 */

import { vi } from "vitest";

import type { JSX } from "react";

/** epic-20261104 Key 레지스트리(keys.md) 문자열이다. 화면 03 은 결과, 07 은 잠긴 궁합, 04 는 결제 화면이다. */
export const EPIC_KEYS = {
  resultGuideCard: "ux.epic_20261104.03.guide_card",
  resultGuidePrice: "ux.epic_20261104.03.guide_price",
  resultGuideButton: "ux.epic_20261104.03.guide_button",
  resultStickyButton: "ux.epic_20261104.03.sticky_buy_button",
  matchGuideCard: "ux.epic_20261104.07.guide_card",
  matchGuidePrice: "ux.epic_20261104.07.guide_price",
  matchGuideButton: "ux.epic_20261104.07.guide_button",
  matchStickyButton: "ux.epic_20261104.07.sticky_buy_button",
  checkoutPrice: "ux.epic_20261104.04.price",
} as const;

/** result-expectation-gap 의 유료 안내 자리 Key 다. 그 안을 무엇으로 채울지는 접속 나라·판매 판이 정한다(ADR-0029 2.1 3). */
export const PAID_SLOT_KEY = "ux.result_expectation_gap.01.paid_slot";

const ENTRY_KEYS = [
  EPIC_KEYS.resultGuideButton,
  EPIC_KEYS.resultStickyButton,
  EPIC_KEYS.matchGuideButton,
  EPIC_KEYS.matchStickyButton,
] as const;

/** 결과·잠긴 궁합 화면에서 결제 화면으로 가는 진입 요소 수(안내 카드 버튼과 고정 구매 막대 버튼)다. */
export function guideEntryCount(root: ParentNode): number {
  return ENTRY_KEYS.reduce((sum, key) => sum + root.querySelectorAll(`[data-ux-key="${key}"]`).length, 0);
}

/** 상품별 결제 화면 route 주소(`…/result/<id>/checkout`, `…/match/<id>/checkout`)로 가는 링크인지 본다. 쿼리·해시는 떼고 본다. */
export function isCheckoutPagePath(href: string): boolean {
  const path = href.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+/i, "").split(/[?#]/)[0] ?? "";
  return /^(?:\/[a-z]{2})?\/(?:result|match)\/[^/]+\/checkout\/?$/.test(path);
}

export interface CheckoutPageInput {
  product: "luck-deep" | "match-deep";
  subjectId: string;
  locale: "en" | "ko";
  country: string | null;
  salesOpen?: boolean;
  overseasSales?: boolean;
}

/**
 * 상품별 결제 화면 route 의 본문을 그 접속 나라의 판매 문맥으로 그린다. route 와 같은 `checkoutPageContent` 를 쓴다.
 * 판매 문맥은 결과 페이지 진입점과 같은 `saleContextOfInput` 값이고 이 호출 동안만 `getSaleContext` 가 그 값을 낸다.
 */
export async function checkoutPageElement(input: CheckoutPageInput): Promise<JSX.Element> {
  const source = await import("@/server/global-launch/access-country-source");
  const { saleContextOfInput } = await import("@/components/global-launch/__tests__/sale-screens");
  const { checkoutPageContent } = await import("@/components/checkout/checkout-page");
  const { withI18nProvider } = await import("@/components/open-step/refund-policy-page");

  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  if (input.salesOpen !== false) vi.stubEnv("GLOBAL_LAUNCH", "on");
  const ctx = saleContextOfInput(input);
  const spy = vi.spyOn(source, "getSaleContext").mockResolvedValue(ctx);
  try {
    const content = await checkoutPageContent({ product: input.product, id: input.subjectId, locale: input.locale, now: new Date() });
    return withI18nProvider(input.locale, content);
  } finally {
    spy.mockRestore();
  }
}
