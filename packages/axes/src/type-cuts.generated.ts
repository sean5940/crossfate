/**
 * 유형 글자를 가르는 값. `node apps/web/scripts/regenerate-reading-data.ts` 가 만든다. 손으로 고치지 않는다.
 * 합성 1,200명 표본으로 정한 값이다(`deriveDomainCuts`, ADR-0079 2.1).
 */
import type { DomainCuts } from "./type-cuts";

export const TYPE_DOMAIN_CUTS: DomainCuts = {
  A: { cut: 0.34375, tieTo: "positive" },
  B: { cut: 0.1666666667, tieTo: "positive" },
  C: { cut: 0.1770833333, tieTo: "positive" },
  D: { cut: 0.28125, tieTo: "positive" },
  E: { cut: -0.1232638889, tieTo: "positive" },
};
