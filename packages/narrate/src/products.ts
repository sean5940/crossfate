/**
 * 유료 상품 정의.
 *
 * 개인 기본 결과는 통째로 무료다. 값을 받는 것은 두 가지다.
 *
 * - 인생 흐름 상세 리포트: 무료 결과 다음에 오는 심화.
 * - 궁합: 점수부터 통째로 유료. 2026-09-25 운영자가 정했다. 처음에는
 *   궁합 점수까지 무료로 주고 상세만 팔았는데, 궁합을 사람들이 가장 궁금해
 *   하는 자리라 여기서 값을 받기로 했다. 초대받은 사람이 들어오자마자
 *   결제 화면을 보게 되므로 링크가 퍼지는 힘은 약해질 수 있다.
 *
 * 가격은 고민 없이 긁을 수 있는 자리에 둔다. 마진이 아니라 사람 수로 버는
 * 구조다. 참고한 서비스들은 1,900원에서 6,900원 사이를 받는데, 우리는 아직
 * 아무도 이 서비스를 모르므로 그보다 낮은 자리에서 시작한다.
 *
 * 없는 기능은 적지 않는다. 돈을 받는 상품 설명은 표시·광고 기준을 받는다.
 * 상품 설명 문장은 언어별 locales/<언어>/products.json 에 있다. 나라별 가격과
 * 통화는 결제를 붙일 때 정한다.
 */

import type { Locale } from "./locale";
import { pack } from "./packs";

/**
 * "match-deep" 은 처음 궁합 상세 리포트였을 때 붙인 이름이다. 궁합 전체를
 * 파는 상품으로 바뀌었지만, 구매 기록이 이 값으로 저장되므로 그대로 둔다.
 */
export type ProductId = "match-deep" | "luck-deep";

export interface Product {
  id: ProductId;
  name: string;
  /** 결제 안내 맨 위의 작은 제목. */
  eyebrow: string;
  /** 결제 수단이 없는 동안 여는 버튼에 쓰는 말. */
  unlockLabel: string;
  /** 무엇을 파는지 한 줄로. */
  tagline: string;
  price: number;
  /** 화면에 찍는 값. 부가세 포함임을 밝힌다. */
  priceLabel: string;
  /** 이 상품에 담기는 것. */
  includes: string[];
  /** 무료로도 볼 수 있는 것. 헷갈리지 않게 나란히 적는다. */
  freeAlready: string[];
  /** 청약철회 안내에 쓰는 상품 성격. */
  delivery: string;
}

/** 상품별 원화 가격. 언어와 상관없다. */
const PRICES: Record<ProductId, number> = {
  "match-deep": 1000,
  "luck-deep": 1000,
};

export const PRODUCT_IDS = Object.keys(PRICES) as ProductId[];

export function products(locale: Locale): Record<ProductId, Product> {
  const texts = pack(locale).products as Record<ProductId, Omit<Product, "id" | "price">>;
  return Object.fromEntries(
    PRODUCT_IDS.map((id) => [id, { id, price: PRICES[id], ...texts[id] }]),
  ) as Record<ProductId, Product>;
}

export function productList(locale: Locale): Product[] {
  return Object.values(products(locale));
}

export function findProduct(id: string, locale: Locale): Product | undefined {
  return products(locale)[id as ProductId];
}
