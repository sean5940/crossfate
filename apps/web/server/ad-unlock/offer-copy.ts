/**
 * 광고 모드 결과·궁합 화면에서 결제를 전제로 쓴 문장을 덜어 낸다 (ADR-0037, 구현 문서 TASK-3 판정 2).
 *
 * 광고로 연 브라우저에 가격이나 「한 사람만 결제하면」 같은 문장을 보이면 살 수 있거나 사야 한다고 읽힌다.
 * 결제 모드와 갈래 `unchanged` 에서는 부르지 않는다. 그때는 상품 문장을 그대로 둔다.
 */
import type { PremiumProduct } from "@/server/purchases/purchase-store";

/** 원화(`1,000원`·`₩1,000`)와 달러(`$1`) 가격 꼴이다. */
const PRICE_PATTERN = /\d[\d,]*\s*원|₩|\$\s?\d/;

/**
 * 광고 열기 카드의 「받는 것」 목록이다. match-deep 은 마지막 줄(한 사람만 결제하면 같은 링크로 둘 다 본다)을 뺀다.
 * 광고로 열면 브라우저마다 따로 열려서 그 문장이 사실이 아니다. 원본 배열은 바꾸지 않는다.
 */
export function adOfferIncludes(product: PremiumProduct, includes: readonly string[]): readonly string[] {
  return product === "match-deep" ? includes.slice(0, -1) : includes;
}

/** ` · ` 로 나눈 조각 가운데 가격 꼴이 든 조각을 뺀다. 모든 조각이 가격이면 빈 문자열이다. */
export function withoutPriceSegments(text: string): string {
  return text
    .split(" · ")
    .filter((segment) => !PRICE_PATTERN.test(segment))
    .join(" · ");
}
