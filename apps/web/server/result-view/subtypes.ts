/**
 * 세부형 코드와 문장 출처 판정(ADR-0039 6절).
 *
 * 클라이언트 이벤트 허용 값이 `SUBTYPE_CODES` 를 읽으므로 `server-only` 를 넣지 않는다.
 * 평 Node 스크립트도 이 파일을 읽는다. 그래서 `result-reading-source` 는 타입으로만 가져온다.
 * 패키지 쪽 새 모듈은 패키지 index 가 내보내기 전에도 쓰도록 상대 경로로 가져온다.
 */
import { TYPE_KEYS, type TypeKey } from "@crossfate/axes";
import { auditSystemOf } from "@crossfate/narrate";

import { isDividedType, type Subtype } from "../../../../packages/axes/src/subtypes";
import type { SubtypeSection } from "../../../../packages/narrate/src/subtypes/subtype-sentences";
import type { SentenceSource } from "./result-reading-source";

/** 세부형 문장 출처의 `system` 값. 항목 키는 `subtype32:<세부형 코드>:<slot>` 이 된다. */
export const SUBTYPE_SYSTEM = "subtype32";

/** `${typeCodeOf(typeKey)}-${n}` 꼴이다. */
export type SubtypeCode = string;

/**
 * 유형 열쇠의 다섯 방향을 영문 코드로 옮기는 고정 표다. narrate `profile.ts` 의 `TYPE_PART_CODE` 와
 * 같은 표인데 그쪽은 export 하지 않아 여기 한 벌 더 둔다. 시험이 32 유형에서 `type32` 와 같음을 본다.
 */
const TYPE_PART_CODE: Readonly<Record<string, string>> = {
  발산: "out",
  축적: "acc",
  순환: "cir",
  속전: "fast",
  만전: "slow",
  확장: "exp",
  심화: "dep",
  만기: "late",
  조기: "early",
};

/** 유형 키를 대유형 판정 항목 키의 판정 자리 값(예 `out-cir-fast-exp-late`)으로 옮긴다. 모르는 방향이면 던진다. */
export function typeCodeOf(typeKey: TypeKey): string {
  return typeKey
    .split("-")
    .map((part) => {
      const code = TYPE_PART_CODE[part];
      if (code === undefined) throw new Error(`유형 방향 코드가 없다: ${part}`);
      return code;
    })
    .join("-");
}

export function subtypeCodeOf(subtype: Pick<Subtype, "typeKey" | "n">): SubtypeCode {
  return `${typeCodeOf(subtype.typeKey)}-${subtype.n}`;
}

/** `TYPE_KEYS` 순서로 나눌 수 있는 대유형은 세부형 1·2, 나눌 수 없는 대유형은 1 만 붙인 목록이다. */
export const SUBTYPE_CODES: readonly SubtypeCode[] = TYPE_KEYS.flatMap((typeKey) =>
  isDividedType(typeKey)
    ? [subtypeCodeOf({ typeKey, n: 1 }), subtypeCodeOf({ typeKey, n: 2 })]
    : [subtypeCodeOf({ typeKey, n: 1 })],
);

/**
 * `SUBTYPE_CODES` 가운데 세부형 문장 묶음이 있는 코드(나눌 수 있는 대유형의 코드)다.
 * 반응 항목 키의 판정 자리와 `trait_feedback` 의 `variant` 에 나올 수 있는 값은 이 목록뿐이다.
 */
export const SUBTYPE_SENTENCE_CODES: readonly SubtypeCode[] = TYPE_KEYS.filter(isDividedType).flatMap((typeKey) => [
  subtypeCodeOf({ typeKey, n: 1 }),
  subtypeCodeOf({ typeKey, n: 2 }),
]);

/** 출처가 세부형 문장이면 그 세부형 코드를 내고 아니면 undefined 다. */
export function variantOfSource(source: SentenceSource): SubtypeCode | undefined {
  return source.system === SUBTYPE_SYSTEM ? source.verdict : undefined;
}

/** 문장 출처의 판정 열쇠다. `<system>:<판정 id>` 꼴이다(예 `axis:A1`·`domain:D`). */
export function sentenceJudgmentKeyOf(source: SentenceSource): string {
  return auditSystemOf(source);
}

/**
 * 절마다 유형 단위 판정의 열쇠다. 영역 문장 `domain:<영역>_<positive|negative>` 의 쪽은 그 영역 평균의
 * 부호와 같은 값이라 유형 키의 그 영역 칸(`typeKeyOf`)이 문장을 정한다.
 * 성격은 영역 A 이고 재물은 영역 B 다. 두 열쇠 모두 대조표(`JUDGMENT_AUDIT`)에서 `subAxis` 가 null 인 영역 행이다.
 */
export const TYPE_SENTENCE_JUDGMENTS: Readonly<{
  personality: readonly string[];
  wealth: readonly string[];
}> = {
  personality: ["domain:A"],
  wealth: ["domain:B"],
};

/**
 * 그 문장을 낸 판정이 유형 단위면 참이다. 열쇠가 절의 목록에 들고 판정 값이 `<영역>_positive` 나
 * `<영역>_negative` 일 때만 그렇다. `<영역>_nuance` 는 체계가 갈릴 때만 붙는 한 줄이라 유형 단위가 아니다.
 */
export function isTypeSentenceSource(source: SentenceSource, section: SubtypeSection): boolean {
  const key = sentenceJudgmentKeyOf(source);
  if (!TYPE_SENTENCE_JUDGMENTS[section].includes(key)) return false;
  const area = key.slice(key.indexOf(":") + 1);
  return source.verdict === `${area}_positive` || source.verdict === `${area}_negative`;
}

/** 항목 키 `<system>:<verdict>:<slot>` 을 출처로 되돌려 `isTypeSentenceSource` 로 판정한다. */
export function isTypeSentenceItemKey(itemKey: string, section: SubtypeSection): boolean {
  const parts = itemKey.split(":");
  if (parts.length !== 3) return false;
  const [system, verdict, slot] = parts as [string, string, string];
  if (!/^[0-9]{1,3}$/.test(slot)) return false;
  return isTypeSentenceSource({ system, verdict, slot: Number(slot) }, section);
}

/** 재물 문장이 든 구획의 id 다. 영역 B 구획이다(`result-reading.ts` 의 `DOMAIN_SECTION_IDS`). */
export const WEALTH_SECTION_ID = "domain_b";
