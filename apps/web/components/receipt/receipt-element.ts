/**
 * 영수증 시험 진입점 (ADR-0029 6절). 스텁이라 빈 Fragment 를 낸다.
 * 영수증은 결과 페이지 유료 안내 자리 안의 `PurchaseReceipt` 가 그리며 이 요소를 읽는 화면은 아직 없다.
 */
import { Fragment, createElement } from "react";
import type { JSX } from "react";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

export async function receiptElement(input: {
  product: PremiumProduct;
  subjectId: string;
  locale: string;
  opened: boolean;
}): Promise<JSX.Element> {
  void input;
  return createElement(Fragment);
}
