/**
 * 유료 상품 정의.
 *
 * 무료로 이미 준 것을 뒤늦게 잠그지 않는다. 참고한 서비스들도 개인 결과는
 * 통째로 무료로 주고 심화만 판다. 값을 받는 자리는 무료 결과 다음에 오는
 * 것이어야 하고, 사지 않아도 서비스가 온전히 쓸모 있어야 한다.
 *
 * 가격은 고민 없이 긁을 수 있는 자리에 둔다. 마진이 아니라 사람 수로 버는
 * 구조다. 참고한 서비스들은 1,900원에서 6,900원 사이를 받는데, 우리는 아직
 * 아무도 이 서비스를 모르므로 그보다 낮은 자리에서 시작한다.
 */

export type ProductId = "match-deep" | "luck-deep";

export interface Product {
  id: ProductId;
  name: string;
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

export const PRODUCTS: Record<ProductId, Product> = {
  "match-deep": {
    id: "match-deep",
    name: "연인 궁합 상세 리포트",
    tagline: "두 사람이 어디서 부딪히고 언제 편해지는지",
    price: 1000,
    priceLabel: "1,000원 (부가세 포함)",
    includes: [
      "여섯 축을 하나씩 깊게 푼 해설",
      "두 사람의 시기가 어떻게 맞물리는지",
      "다툼이 나는 자리와 그때 할 말",
      "두 사람에게 함께 맞는 색과 방향",
      "결제 즉시 열람하고 이미지로 저장",
    ],
    freeAlready: [
      "궁합 점수와 등급",
      "잘 맞는 자리와 부딪히는 자리",
      "관계 조언 세 가지",
    ],
    delivery: "결제 완료 즉시 화면에서 열람하고 이미지로 저장할 수 있습니다.",
  },
  "luck-deep": {
    id: "luck-deep",
    name: "인생 흐름 상세 리포트",
    tagline: "열 해 단위 구간마다 무엇이 오고 무엇을 해야 하는지",
    price: 1000,
    priceLabel: "1,000원 (부가세 포함)",
    includes: [
      "여덟 구간을 하나씩 푼 해설",
      "구간마다 재물과 관계와 일이 어떻게 움직이는지",
      "흐름이 크게 바뀌는 전환점",
      "지금 구간에서 해야 할 것과 미룰 것",
      "결제 즉시 열람하고 이미지로 저장",
    ],
    freeAlready: [
      "열 해 단위 구간과 각 구간의 성격 한 줄",
      "지금 지나는 구간 표시",
      "올해의 흐름",
    ],
    delivery: "결제 완료 즉시 화면에서 열람하고 이미지로 저장할 수 있습니다.",
  },
};

export const PRODUCT_LIST = Object.values(PRODUCTS);

export function findProduct(id: string): Product | undefined {
  return PRODUCTS[id as ProductId];
}
