/**
 * 대조표 행을 옮겨 적을 때 쓰는 보조 함수.
 *
 * 이 파일과 행 파일은 `judgment-audit.ts` 의 타입만 가져온다(`import type`).
 * 값은 가져오지 않아 모듈이 서로를 맞물고 돌지 않는다.
 */

import type { SubAxisId } from "@crossfate/axes";

import type { NarrateLocale } from "../timing";
import type {
  AuditArea,
  AuditSentence,
  AuditValue,
  JudgmentAuditRow,
} from "./judgment-audit";

/** 문장 목록을 `firstSlot` 부터 한 줄씩 옮긴다. 반대 뜻이 아니라서 `after` 는 `before` 와 같다. */
export function keptSentences(
  locale: NarrateLocale,
  texts: readonly string[],
  firstSlot = 0,
): AuditSentence[] {
  return texts.map((text, i) => ({
    locale,
    slot: firstSlot + i,
    before: text,
    opposite: false,
    after: text,
  }));
}

/** 한국어 문장 뒤에 영어 문장을 잇는다. slot 은 언어마다 `firstSlot` 부터 센다. */
export function keptBilingual(
  ko: readonly string[],
  en: readonly string[],
  firstSlot = 0,
): AuditSentence[] {
  return [...keptSentences("ko", ko, firstSlot), ...keptSentences("en", en, firstSlot)];
}

/** 출처 뜻을 적을 출처가 없어 `sourceMeaning` 은 빈 문자열이다. */
export function auditValue(value: string, sentences: readonly AuditSentence[]): AuditValue {
  return { value, sourceMeaning: "", sentences };
}

export interface UnverifiableRowInit {
  system: string;
  area: AuditArea;
  subAxis: SubAxisId | null;
  name: string;
  codeRuleBefore: string;
  inputsFrom: readonly string[];
  values: readonly AuditValue[];
}

/** 근거 보기가 출처를 가리키지 않는 행. 규칙을 바꾸지 않으므로 `unverifiable` 이다. */
export function unverifiableRow(init: UnverifiableRowInit): JudgmentAuditRow {
  return {
    ...init,
    sourceRef: "",
    sourceRule: "",
    verdict: "unverifiable",
    evidence: [],
  };
}
