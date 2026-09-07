/**
 * 체계 비교.
 *
 * "사주와 별자리는 뭐가 다른가" 같은 물음이 검색으로 들어온다. 한 체계만
 * 쓰는 서비스는 이런 글을 쓸 이유가 없다. 자기 방식과 남의 방식을 나란히
 * 놓고 견주는 일이 곧 우리 제품 설명이기도 하다.
 */

import { findGuide } from "./systemGuide";

export interface CompareGuide {
  slug: string;
  /** 비교하는 두 체계. */
  left: string;
  right: string;
  /** 한 줄 요약. */
  tagline: string;
  /** 무엇이 근본적으로 다른가. */
  difference: string[];
  /** 항목별 대조표. */
  table: Array<{ aspect: string; left: string; right: string }>;
  /** 어느 쪽을 언제 보면 좋은가. */
  whenLeft: string;
  whenRight: string;
  /** 함께 보면 무엇이 나오는가. */
  together: string;
}

export const COMPARE_GUIDES: CompareGuide[] = [
  {
    slug: "saju-vs-thai",
    left: "saju",
    right: "thai",
    tagline: "같은 동아시아 전통이지만 출발점이 다릅니다",
    difference: [
      "사주는 태어난 해와 달과 날과 시각을 모두 씁니다. 네 기둥 여덟 글자가 서로 맺는 관계에서 결론이 나오기 때문에, 시각 하나만 달라져도 읽는 내용이 바뀝니다.",
      "태국 점성술은 태어난 요일 하나에서 출발합니다. 요일이 정해지면 여덟 자리에 나머지 요일이 자동으로 배치되고, 각 자리가 재물과 명예와 사람 관계를 맡습니다.",
      "그래서 사주는 사람마다 결과가 잘게 갈리고, 태국 점성술은 같은 요일에 태어난 사람끼리 큰 틀을 공유합니다. 세밀함과 뚜렷함을 맞바꾼 셈입니다.",
    ],
    table: [
      { aspect: "출발점", left: "태어난 연월일시", right: "태어난 요일" },
      { aspect: "경우의 수", left: "매우 많음", right: "여덟 가지 큰 틀" },
      { aspect: "시각의 무게", left: "시주가 통째로 바뀜", right: "수요일만 낮과 밤을 가름" },
      { aspect: "시기 판단", left: "열 해 단위 흐름을 봄", right: "나이대별 기운을 봄" },
      { aspect: "실용 조언", left: "적음", right: "색과 방향과 숫자" },
      { aspect: "성별", left: "흐름 방향에 필요", right: "쓰지 않음" },
    ],
    whenLeft:
      "언제 무엇이 오는지 시기를 알고 싶을 때. 사주는 나이 구간으로 말할 수 있는 몇 안 되는 방식입니다.",
    whenRight:
      "타고난 기질을 한마디로 알고 싶을 때, 또는 태어난 시각을 모를 때. 날짜만으로도 대부분을 볼 수 있습니다.",
    together:
      "사주가 잘게 나눈 결과를 태국 점성술이 큰 틀로 묶어줍니다. 둘이 같은 방향을 가리키면 그만큼 뚜렷한 성향이고, 엇갈리면 상황에 따라 다른 얼굴이 나오는 부분으로 읽습니다.",
  },
  {
    slug: "saju-vs-western",
    left: "saju",
    right: "western",
    tagline: "둘 다 태어난 순간을 보지만 재료가 다릅니다",
    difference: [
      "사주는 하늘을 직접 보지 않습니다. 연월일시를 간지라는 부호로 바꾼 뒤 그 부호끼리의 관계를 따집니다. 계산에 별의 위치가 들어가지 않아요.",
      "서양 점성술은 실제 하늘을 봅니다. 그 순간 해와 달이 어디 있었고 동쪽 지평선에 무엇이 떠오르고 있었는지를 각도로 계산합니다.",
      "그래서 서양 점성술은 태어난 장소가 필요하고 사주는 필요하지 않습니다. 지평선은 위치마다 다르지만 간지는 어디서 태어나도 같기 때문입니다.",
    ],
    table: [
      { aspect: "계산 재료", left: "간지 부호", right: "실제 천체 위치" },
      { aspect: "장소", left: "쓰지 않음", right: "상승궁에 필요" },
      { aspect: "영역 구분", left: "재물과 직업과 관계를 나눠 봄", right: "기질과 태도를 층으로 나눠 봄" },
      { aspect: "시기 판단", left: "열 해 단위 흐름", right: "이 계산만으로는 어려움" },
      { aspect: "익숙함", left: "한국에서 널리 쓰임", right: "별자리로 널리 알려짐" },
    ],
    whenLeft:
      "영역별로 나눠 보고 싶을 때. 재물은 잘 풀리는데 관계가 막힌다는 식으로 구분해 말할 수 있습니다.",
    whenRight:
      "겉으로 보이는 모습과 속의 모습을 나눠 보고 싶을 때. 해와 달과 상승궁이 각각 다른 층을 맡습니다.",
    together:
      "사주가 영역을 나누고 서양 점성술이 층을 나눕니다. 축이 서로 겹치지 않아 함께 보면 한 사람을 가로세로로 훑게 됩니다.",
  },
  {
    slug: "thai-vs-western",
    left: "thai",
    right: "western",
    tagline: "둘 다 별을 보지만 보는 방식이 다릅니다",
    difference: [
      "태국 점성술은 인도에서 건너온 별 보는 법이 뿌리라 서양 점성술과 먼 친척뻘입니다. 다만 태국에서는 별의 위치를 직접 재기보다 요일에 별을 배정하는 방식으로 굳었습니다.",
      "서양 점성술은 지금도 실제 각도를 계산합니다. 같은 날 태어나도 시각이 다르면 상승궁이 달라집니다.",
      "그래서 태국 점성술은 날짜만으로 결론이 나오고, 서양 점성술은 시각과 장소를 알수록 깊어집니다.",
    ],
    table: [
      { aspect: "별을 다루는 법", left: "요일에 배정", right: "각도를 계산" },
      { aspect: "필요한 정보", left: "날짜", right: "날짜와 시각과 장소" },
      { aspect: "결과의 폭", left: "여덟 가지 큰 틀", right: "세 요소의 조합" },
      { aspect: "실용 조언", left: "색과 방향과 숫자", right: "적음" },
    ],
    whenLeft: "간단하게 바로 쓸 것을 얻고 싶을 때.",
    whenRight: "태어난 시각을 정확히 알고 세밀하게 보고 싶을 때.",
    together:
      "뿌리가 같아 겹치는 자리가 있지만, 태국 쪽은 실용에 서양 쪽은 심리에 기웁니다. 둘이 같은 말을 하면 겉과 속이 어긋나지 않는다는 뜻으로 읽습니다.",
  },
  {
    slug: "saju-vs-numerology",
    left: "saju",
    right: "numerology",
    tagline: "복잡함과 단순함의 차이입니다",
    difference: [
      "사주는 여덟 글자가 서로 맺는 관계를 따지느라 계산이 깊습니다. 그만큼 사람마다 결과가 갈리고 영역을 나눠 볼 수 있습니다.",
      "수비학은 숫자를 더해 한 자리로 줄이는 것이 전부입니다. 계산이 단순한 대신 결과도 단순합니다.",
      "수비학의 결론은 아홉 가지 남짓이라 같은 수를 받는 사람이 많습니다. 인생의 큰 방향을 잡는 데는 쓸모가 있지만 세밀한 판단에는 근거가 얕습니다.",
    ],
    table: [
      { aspect: "계산 깊이", left: "여덟 글자의 관계", right: "자릿수 합" },
      { aspect: "결과의 수", left: "매우 많음", right: "아홉 가지 남짓" },
      { aspect: "영역 구분", left: "재물과 직업과 관계를 나눔", right: "나누기 어려움" },
      { aspect: "필요한 정보", left: "날짜와 시각", right: "날짜만" },
    ],
    whenLeft: "구체적으로 어느 영역이 어떤지 알고 싶을 때.",
    whenRight: "인생의 큰 방향을 한 낱말로 잡고 싶을 때.",
    together:
      "수비학이 큰 방향을 잡고 사주가 그 안을 채웁니다. 다만 수비학은 근거가 얕은 축에서는 빠지는 편이 낫다고 봅니다.",
  },
  {
    slug: "thai-vs-numerology",
    left: "thai",
    right: "numerology",
    tagline: "둘 다 날짜만으로 보지만 다루는 결이 다릅니다",
    difference: [
      "둘 다 태어난 시각이 없어도 결론이 나옵니다. 태국 점성술은 요일에서, 수비학은 자릿수 합에서 출발하기 때문입니다.",
      "태국 점성술은 여덟 자리에 요일을 배치해 재물과 명예와 관계를 각각 다르게 읽습니다. 수비학은 수 하나가 전반을 뜻합니다.",
      "그래서 태국 점성술 쪽이 영역을 나누는 힘이 더 큽니다.",
    ],
    table: [
      { aspect: "출발점", left: "태어난 요일", right: "자릿수 합" },
      { aspect: "영역 구분", left: "여덟 자리로 나눔", right: "나누기 어려움" },
      { aspect: "실용 조언", left: "색과 방향과 숫자", right: "적음" },
      { aspect: "시각 없이", left: "대부분 볼 수 있음", right: "전부 볼 수 있음" },
    ],
    whenLeft: "날짜만 알아도 영역별로 나눠 보고 싶을 때.",
    whenRight: "가장 간단하게 큰 방향만 알고 싶을 때.",
    together:
      "둘 다 날짜만으로 서므로 태어난 시각을 모르는 사람에게 특히 쓸모가 있습니다. 시각이 없을 때 이 둘이 결과를 버텨줍니다.",
  },
  {
    slug: "western-vs-numerology",
    left: "western",
    right: "numerology",
    tagline: "같은 서양 전통이지만 계산이 딴판입니다",
    difference: [
      "서양 점성술은 하늘의 각도를 재고, 수비학은 숫자를 더합니다. 뿌리는 둘 다 서양이지만 계산에 공통점이 없습니다.",
      "서양 점성술은 태어난 시각과 장소를 알수록 깊어지고, 수비학은 아무리 정보를 더해도 결과가 더 깊어지지 않습니다.",
    ],
    table: [
      { aspect: "계산 재료", left: "천체 위치", right: "숫자" },
      { aspect: "정보가 늘면", left: "더 깊어짐", right: "그대로" },
      { aspect: "결과의 수", left: "세 요소의 조합", right: "아홉 가지 남짓" },
    ],
    whenLeft: "태어난 시각을 알고 층을 나눠 보고 싶을 때.",
    whenRight: "생년월일만 알 때, 그리고 큰 방향만 필요할 때.",
    together:
      "겹치는 재료가 없어 서로를 검산하는 데 쓰기 좋습니다. 전혀 다른 계산에서 같은 결론이 나오면 그만큼 뚜렷한 성향입니다.",
  },
];

export function findCompare(slug: string): CompareGuide | undefined {
  return COMPARE_GUIDES.find((c) => c.slug === slug);
}

/** 비교 페이지 제목에 쓸 이름 쌍. */
export function compareNames(guide: CompareGuide): { left: string; right: string } {
  return {
    left: findGuide(guide.left)?.name ?? guide.left,
    right: findGuide(guide.right)?.name ?? guide.right,
  };
}
