/**
 * 소축 id 목록과 유형 키 목록.
 *
 * 유형 키는 narrate 가 먼저 들고 있었지만 axes 가 narrate 를 import 할 수 없어
 * (의존 방향 engines → axes → match → narrate) 목록을 여기 두고 narrate 가 읽어 간다.
 * 순서는 narrate `typeNames.ts` 의 그림 표 삽입 순서와 같다.
 */

import { AXES } from "./definitions";
import { alignedTimingValue, subAxisValuesOf, timingDirectionOf } from "./timing/sign";
import type { AxisId, AxisVerdict, DomainId } from "./types";

export type SubAxisId = AxisId;

/** 열쇠는 한국어 다섯 방향을 `-` 로 이은 문자열이다. 리터럴 합집합으로 좁히지 않는다. */
export type TypeKey = string;

/** 19소축의 id. */
export const SUB_AXIS_IDS: readonly SubAxisId[] = AXES.map((axis) => axis.id);

/** 유형 키 서른두 개. */
export const TYPE_KEYS: readonly TypeKey[] = [
  "발산-순환-속전-확장-만기",
  "발산-순환-속전-확장-조기",
  "발산-순환-속전-심화-만기",
  "발산-순환-속전-심화-조기",
  "발산-순환-만전-확장-만기",
  "발산-순환-만전-확장-조기",
  "발산-순환-만전-심화-만기",
  "발산-순환-만전-심화-조기",
  "발산-축적-속전-확장-만기",
  "발산-축적-속전-확장-조기",
  "발산-축적-속전-심화-만기",
  "발산-축적-속전-심화-조기",
  "발산-축적-만전-확장-만기",
  "발산-축적-만전-확장-조기",
  "발산-축적-만전-심화-만기",
  "발산-축적-만전-심화-조기",
  "축적-순환-속전-확장-만기",
  "축적-순환-속전-확장-조기",
  "축적-순환-속전-심화-만기",
  "축적-순환-속전-심화-조기",
  "축적-순환-만전-확장-만기",
  "축적-순환-만전-확장-조기",
  "축적-순환-만전-심화-만기",
  "축적-순환-만전-심화-조기",
  "축적-축적-속전-확장-만기",
  "축적-축적-속전-확장-조기",
  "축적-축적-속전-심화-만기",
  "축적-축적-속전-심화-조기",
  "축적-축적-만전-확장-만기",
  "축적-축적-만전-확장-조기",
  "축적-축적-만전-심화-만기",
  "축적-축적-만전-심화-조기",
];

/**
 * 영역 하나의 평균. 유형 키와 결과 문장이 함께 쓴다. 판정이 없는 영역은 0 이다.
 * 시기 영역(E)은 소축마다 양수의 뜻이 달라 부호를 늦은 쪽에 맞춘 값을 낸다(ADR-0073 2.1).
 */
export function domainAverage(verdicts: readonly AxisVerdict[], domain: DomainId): number {
  const items = verdicts.filter((v) => v.axis.domain === domain);
  if (items.length === 0) return 0;
  if (domain === "E") return alignedTimingValue(subAxisValuesOf(items));
  return items.reduce((sum, v) => sum + v.average, 0) / items.length;
}

/**
 * 다섯 영역 평균의 부호로 유형 키를 만든다. 칸 순서는 A-B-C-D-E 이고
 * 평균이 정확히 0 이면 양수 쪽(발산·순환·속전·확장·만기)이다.
 */
export function typeKeyOf(verdicts: readonly AxisVerdict[]): TypeKey {
  const side = (domain: DomainId, positive: string, negative: string) =>
    domainAverage(verdicts, domain) >= 0 ? positive : negative;

  return [
    side("A", "발산", "축적"),
    side("B", "순환", "축적"),
    side("C", "속전", "만전"),
    side("D", "확장", "심화"),
    timingDirectionOf(domainAverage(verdicts, "E")) === "late" ? "만기" : "조기",
  ].join("-");
}
