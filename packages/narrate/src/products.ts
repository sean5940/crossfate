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
 */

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

export const PRODUCTS: Record<ProductId, Product> = {
  "match-deep": {
    id: "match-deep",
    name: "궁합 풀이",
    eyebrow: "궁합",
    unlockLabel: "궁합 열어보기",
    tagline: "두 사람이 어디서 편하고 어디서 부딪히는지",
    price: 1000,
    priceLabel: "1,000원 (부가세 포함)",
    includes: [
      "궁합 점수와 한 줄 총평",
      "잘 맞는 데와 부딪히는 데 여섯 가지",
      "다툼이 났을 때 할 말",
      "두 사람의 운이 언제 엇갈리는지",
      "둘이 같이 쓰면 좋은 색과 방향",
      "한 사람이 열면 같은 링크로 둘 다 봄",
    ],
    freeAlready: [
      "두 사람 각자의 유형",
      "각자의 개인 풀이 전체",
    ],
    delivery: "결제하면 바로 이 화면에서 볼 수 있습니다.",
  },
  "luck-deep": {
    id: "luck-deep",
    name: "인생 흐름 상세 리포트",
    eyebrow: "상세 리포트",
    unlockLabel: "리포트 열어보기",
    tagline: "열 해 단위 구간마다 무엇이 오고 무엇을 해야 하는지",
    price: 1000,
    priceLabel: "1,000원 (부가세 포함)",
    includes: [
      "여덟 구간을 하나씩 푼 해설",
      "구간마다 재물과 관계와 일이 어떻게 움직이는지",
      "흐름이 크게 바뀌는 전환점",
      "지금 구간에서 해야 할 것과 미룰 것",
    ],
    freeAlready: [
      "열 해 단위 구간과 각 구간의 성격 한 줄",
      "지금 지나는 구간 표시",
      "올해의 흐름",
    ],
    delivery: "결제하면 바로 이 화면에서 볼 수 있습니다.",
  },
};

export const PRODUCT_LIST = Object.values(PRODUCTS);

export function findProduct(id: string): Product | undefined {
  return PRODUCTS[id as ProductId];
}
