/**
 * 판정 대조표.
 *
 * 결과 화면의 특징·재물·사업 문장을 내는 판정이 근거 보기가 가리키는 출처의
 * 규칙과 같은지 줄마다 적어 둔 표다. 이 표가 고친 판정 목록(`fixedSystems`)과
 * 고친 문장 목록의 정본이다. 규칙을 바꾸는 쪽이 이 표를 읽고 함수로 목록을
 * 끌어내므로 목록을 손으로 따로 적지 않는다.
 *
 * 행 열쇠(`system`)는 `auditSystemOf` 가 문장 출처에서 낸다. 문장 출처의
 * `system` 이 `axis`·`domain` 두 값뿐이라 판정 id 를 붙여 행마다 하나로 만든다.
 */

import type { SubAxisId } from "@crossfate/axes";

import type { NarrateLocale } from "../timing";
import { BUSINESS_ROWS } from "./rows-business";
import { PERSONALITY_ROWS } from "./rows-personality";
import { PILLAR_ROW } from "./rows-pillars";
import { WEALTH_ROWS } from "./rows-wealth";

export type AuditArea = "personality" | "wealth" | "business";

/** 근거 보기가 가리키는 출처의 규칙과 코드 규칙이 같은지. */
export type AuditVerdict = "match" | "mismatch" | "unverifiable";

/** `opposite` 가 false 면 `after` 는 `before` 와 같다. */
export interface AuditSentence {
  locale: NarrateLocale;
  slot: number;
  before: string;
  opposite: boolean;
  after: string;
}

/** `value` 는 `SentenceSource.verdict` 와 같다. */
export interface AuditValue {
  value: string;
  sourceMeaning: string;
  sentences: readonly AuditSentence[];
}

/** 근거 보기 문장. 고친 규칙과 같게 말하면 `after` 가 `before` 와 같다. */
export interface AuditEvidence {
  locale: NarrateLocale;
  before: string;
  after: string;
}

export interface JudgmentAuditRow {
  /** `auditSystemOf` 가 내는 열쇠. 표 안에서 하나뿐이다. 기둥 행은 `pillars` 다. */
  system: string;
  area: AuditArea | "pillars";
  /** 소축 판정이면 그 ID. 영역·기둥 판정이면 null. */
  subAxis: SubAxisId | null;
  name: string;
  /** 근거 보기가 가리키는 출처(책·장절이나 주소). 없으면 빈 문자열. */
  sourceRef: string;
  /** 출처에 적힌 규칙. */
  sourceRule: string;
  /** 바꾸기 전 코드 규칙(파일:줄과 식). */
  codeRuleBefore: string;
  verdict: AuditVerdict;
  /** 이 판정이 값을 읽는 다른 판정의 `system`. */
  inputsFrom: readonly string[];
  values: readonly AuditValue[];
  evidence: readonly AuditEvidence[];
}

/**
 * 문장 출처에서 대조표 행 열쇠를 낸다. `verdict` 의 첫 `_` 앞이 판정 id 다.
 * 예: `axis`·`A1_positive` 는 `axis:A1`, `domain`·`D_nuance` 는 `domain:D`.
 */
export function auditSystemOf(source: { system: string; verdict: string }): string {
  return `${source.system}:${source.verdict.split("_")[0]}`;
}

export const JUDGMENT_AUDIT: readonly JudgmentAuditRow[] = [
  PILLAR_ROW,
  ...PERSONALITY_ROWS,
  ...WEALTH_ROWS,
  ...BUSINESS_ROWS,
];

/** 규칙이 출처와 어긋나 고치는 판정의 `system`. */
export function fixedSystems(audit: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT): readonly string[] {
  return audit.filter((row) => row.verdict === "mismatch").map((row) => row.system);
}

/** 고친 판정의 값을 입력으로 읽는 행의 `system`. 고친 판정 자신은 뺀다. */
export function dependentSystems(
  audit: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT,
): readonly string[] {
  const fixed = new Set(fixedSystems(audit));
  return audit
    .filter((row) => !fixed.has(row.system) && row.inputsFrom.some((system) => fixed.has(system)))
    .map((row) => row.system);
}

/** 뜻이 반대인 문장 전부. 다음 증분이 고칠 문장 목록이다. */
export function oppositeSentences(
  audit: readonly JudgmentAuditRow[] = JUDGMENT_AUDIT,
): readonly { system: string; value: string; sentence: AuditSentence }[] {
  return audit.flatMap((row) =>
    row.values.flatMap((value) =>
      value.sentences
        .filter((sentence) => sentence.opposite)
        .map((sentence) => ({ system: row.system, value: value.value, sentence })),
    ),
  );
}
