/**
 * 판매 자리 기준 TC(017·018·019)가 함께 쓰는 도우미다 (테스트 계획 1절 「판매 자리와 판매 갈래」).
 *
 * epic-20261104 가 결과 화면의 결제 구획과 유료 안내 자리 구매 버튼(`OfferArea` `buy_button`)을 걷고
 * 판매가 열린 사지 않은 결과의 유료 안내 자리에 결제 안내 카드를 둔다. 카드 버튼(`guide_button`)과 시기 특징 뒤 진입이
 * 같은 결제 화면 주소를 연다(ADR-0029 2.1 의 3·2.3, 「다른 에픽 시험 맞추기」 2.9). 그래서 테스트 계획의 `BUY_BUTTON`
 * (유료 안내 자리의 결제 진입)은 이제 카드 버튼이고 판매 자리는 국내·국내 밖 갈래 모두 카드(`checkout_section`)나
 * 성별 고르기다. 진입 Key 만 옮기고 단언의 뜻은 그대로다(epic-20261104 테스트 계획 5절, N절 3 마지막 줄).
 *
 * - `FOREIGN_SALE_COUNTRY` 는 국내 밖 판매 갈래의 접속 나라다. 그 나라·`ko`·판매 열림·구매 없음 렌더가
 *   유료 안내 자리 결제 진입을 판매 자리로 그리지 않으면 나라 고르기가 틀린 것이라 머리 단언이 실패한다.
 * - `buyButtonsOf` 는 문서에서 luck-deep 결과 화면 유료 안내 자리의 결제 진입(테스트 계획의 `BUY_BUTTON`, 지금은 카드 버튼)만 고른다.
 * - 머리 단언 함수는 017·018·019 시험 몸체 첫머리에서만 부른다. 파일 머리·`beforeAll`·`describe` 머리에 두지 않는다.
 *   같은 파일의 다른 TC 가 판매 자리 값을 채우는 task 몫 때문에 함께 빨개지지 않게 하려는 것이다(TASK-20 2절).
 * - 스텁이 내는 `null` 은 `?? null` 로 읽어 값 비교로만 실패한다.
 */

import { expect } from "vitest";

import { GUIDE_BUTTON_KEY } from "./keys";
import { seedPurchaseState } from "./purchase-doubles";
import { followInContext, readSaleInContext } from "./render-in-context";

/** 국내 밖 판매 갈래의 접속 나라다. 어긋나면 이 상수만 바꾼다(테스트 계획 N절 2). */
export const FOREIGN_SALE_COUNTRY = "US" as const;

/**
 * 같은 문서에서 luck-deep 결과 화면 유료 안내 자리의 결제 진입 요소다.
 * 옛 판은 `OfferArea` 의 `buy_button`(Key 화면 번호 `offerScreenOf('luck-deep')`)이었고 지금은 결제 안내 카드 버튼
 * `ux.epic_20261104.03.guide_button` 이다(화면 번호 03 이 luck-deep 결과 화면, 07 은 궁합 화면이라 고르지 않는다).
 */
export function buyButtonsOf(root: ParentNode): Element[] {
  return Array.from(root.querySelectorAll(`[data-ux-key="${GUIDE_BUTTON_KEY}"]`));
}

/**
 * 구매 없음·`ko`·판매 열림·`FOREIGN_SALE_COUNTRY` 렌더가 유료 안내 자리 결제 진입 1개를 그리고 그 판매 자리가 결제 안내 카드인지 본다.
 * 옛 판의 기대 판매 자리 `offer_buy_button` 은 결과 화면에서 걷혀(ADR-0029 2.1 의 3) `followLuckDeepEntryForTest` 가
 * 카드를 `checkout_section` 으로 낸다(apps/web/test-support/luck-deep-entry-flow.ts 머리 주석). 나라 고르기가 틀리면
 * (판매를 막은 나라 등) 카드가 없어 여전히 실패한다.
 * 시험 세계(`openResultWorld`)와 기준 시각이 정해진 뒤 결과 `resultId` 로 부른다.
 */
export async function assertForeignSaleHead(resultId: string): Promise<void> {
  await seedPurchaseState("none", resultId);

  const buttonCount = await readSaleInContext("other", { locale: "ko", country: FOREIGN_SALE_COUNTRY, salesOpen: true, resultId }, (document) => buyButtonsOf(document).length);
  expect(buttonCount, `머리: ${FOREIGN_SALE_COUNTRY}·ko·판매 열림·구매 없음 렌더의 BUY_BUTTON 수`).toBe(1);

  const observed = await followInContext("other", { locale: "ko", resultId, country: FOREIGN_SALE_COUNTRY, salesOpen: true });
  expect(observed.saleSpot ?? null, `머리: ${FOREIGN_SALE_COUNTRY}·ko·판매 열림·구매 없음 렌더의 판매 자리`).toBe("checkout_section");
}

/**
 * 테스트 계획 1절 「진입 글의 금액」 머리 단언이다. 성별 있는 결과(P1) `resultId` 의 `KR`·`FOREIGN_SALE_COUNTRY` ko·판매 열림·구매 없음 렌더에서
 * 결제 화면 가격 칸 금액 글 `salePriceLabel` 이 둘 다 null 이 아니고 서로 다른지 본다.
 * 두 값이 같으면 언어 판 가격을 읽는 진입도 그대로 통과하므로 판매가가 국내와 다른 나라로 `FOREIGN_SALE_COUNTRY` 를 바꾼다(테스트 계획 N절 2).
 * 파일 머리·`beforeAll`·`describe` 머리에 두지 않고 TC-e2-e3-54-23-017 시험 몸체 첫머리에서만 부른다(TASK-23 2절).
 */
export async function assertEntryPriceHead(resultId: string): Promise<void> {
  await seedPurchaseState("none", resultId);

  const domestic = await followInContext("other", { locale: "ko", resultId, country: "KR", salesOpen: true });
  const foreign = await followInContext("other", { locale: "ko", resultId, country: FOREIGN_SALE_COUNTRY, salesOpen: true });
  const domesticLabel = domestic.salePriceLabel ?? null;
  const foreignLabel = foreign.salePriceLabel ?? null;

  expect(domesticLabel, "머리: KR·ko·판매 열림·구매 없음 렌더의 salePriceLabel").not.toBeNull();
  expect(foreignLabel, `머리: ${FOREIGN_SALE_COUNTRY}·ko·판매 열림·구매 없음 렌더의 salePriceLabel`).not.toBeNull();
  expect(foreignLabel, `머리: ${FOREIGN_SALE_COUNTRY} 와 KR 의 ko salePriceLabel 이 달라야 한다`).not.toBe(domesticLabel);
}
