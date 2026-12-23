/**
 * 유형 키의 영역별 가르는 값.
 *
 * 지금은 모든 영역이 옛 규칙(0 이상이 양 글자)이다. 재생성 스크립트가 점검 표본에서 정한 값으로 덮어쓴다.
 */

import type { DomainCuts } from "./type-cuts";

export const TYPE_DOMAIN_CUTS: DomainCuts = {
  A: { cut: 0, tieTo: "positive" },
  B: { cut: 0, tieTo: "positive" },
  C: { cut: 0, tieTo: "positive" },
  D: { cut: 0, tieTo: "positive" },
  E: { cut: 0, tieTo: "positive" },
};
