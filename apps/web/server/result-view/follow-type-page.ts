import type { TypeKey } from "@crossfate/axes";
import type { TypePageSection } from "@crossfate/narrate";

import type { ResultReading } from "./result-reading-source";

export type ResultSectionId = string;

/**
 * 결과 구획 id 가 같은 자료를 읽는 유형 페이지 절이다. 여기에 없는 구획은 유형 페이지와 문장을 나누지 않는다.
 * 성격 구획 id 는 `assemble.ts` 의 `PERSONALITY_SECTION_ID` 이고 나머지는 `result-reading.ts` 의 영역 구획 id 다.
 */
export const RESULT_SECTION_TYPE_PAGE_SECTION: Readonly<Partial<Record<ResultSectionId, TypePageSection>>> = {
  personality_features: "personality",
  domain_c: "love",
  domain_d: "career",
  domain_b: "wealth",
  domain_e: "flow",
};

/** 나눌 수 없는 대유형 결과의 공용 문장을 유형 페이지 문장으로 바꾼다. 지금은 읽기를 그대로 돌려준다(TASK-2 가 채운다). */
export function followTypePageSentences(reading: ResultReading, typeKey: TypeKey): ResultReading {
  void typeKey;
  return reading;
}
