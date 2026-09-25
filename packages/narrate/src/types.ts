/**
 * 서술 레이어의 타입.
 *
 * 판정은 숫자로 나오지만 사람이 읽는 것은 문장이다. 이 패키지가 그 사이를
 * 잇는다. 축과 방향이 정해지면 어떤 문장을 쓸지도 정해지므로, 같은 판정에는
 * 언제나 같은 문장이 나온다.
 */

import type { AxisId } from "@crossfate/axes";

export interface DirectionCopy {
  /** 한 문장으로 끊어 말하는 결론. */
  headline: string;
  /** 부연. 두세 개를 넘기지 않는다. */
  points: string[];
}

export interface AxisCopy {
  /** 축을 소개하는 한 줄. 축 이름만으로는 무슨 얘긴지 모른다. */
  about: string;
  positive: DirectionCopy;
  negative: DirectionCopy;
  /**
   * 체계가 엇갈릴 때 그 사람이 실제로 어떻게 보이는지.
   *
   * "~라는 뜻입니다"로 설명하지 않고 장면으로 쓴다. "이건 조심하세요"
   * 카드와 "실제의 나"에 그대로 들어가므로 한두 문장으로 홀로 서야 한다.
   */
  split: string;
  /**
   * 엇갈릴 때 "이건 조심하세요" 카드에 다는 제목.
   *
   * 축 이름("에너지 방향")은 심리검사 문항처럼 읽혀서 생활어로 따로 둔다.
   */
  splitTitle: string;
}

export type AxisCopyBook = Record<AxisId, AxisCopy>;
