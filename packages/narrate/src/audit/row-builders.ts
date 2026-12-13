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
  AuditEvidence,
  AuditSentence,
  AuditSource,
  AuditValue,
  CodeRuleRef,
  JudgmentAuditRow,
} from "./judgment-audit";

/** 사주 규칙 파일(ADR-0063 2.2). 범위 안 행의 `codeRule.file` 은 모두 이 파일이다. */
export const SAJU_RULE_FILE = "packages/axes/src/rules/saju.ts";

/**
 * 소축 하나의 사주 점수를 내는 심볼. 그 소축 규칙(`SAJU_RULES.<id>` 속성)과 점수를 내는 도움 함수 `diff` 다.
 * 근거 글만 만드는 `term`·`list`·`vs`·`countOf` 는 점수에 쓰이지 않아 넣지 않는다.
 */
function sajuSymbols(ids: readonly SubAxisId[]): string[] {
  return [...ids.map((id) => `SAJU_RULES.${id}`), "diff"];
}

/** 소축 행의 코드 규칙. 그 소축의 사주 규칙이다. */
function axisCodeRule(id: SubAxisId): CodeRuleRef {
  return { file: SAJU_RULE_FILE, symbols: sajuSymbols([id]) };
}

/** 영역 행의 코드 규칙. 그 영역이 읽는 소축들의 사주 규칙이다. */
function domainCodeRule(subAxes: readonly SubAxisId[]): CodeRuleRef {
  return { file: SAJU_RULE_FILE, symbols: sajuSymbols(subAxes) };
}

/**
 * 문헌을 정한 행의 대조 칸. `meanings` 는 판정 값마다 출처가 그 값에 주는 뜻이고
 * `opposite` 는 뜻이 출처와 반대인 문장(언어·slot)과 고친 글이다.
 */
export interface LiteratureAudit {
  sourceRef: string;
  sourceRule: string;
  verdict: "match" | "mismatch";
  meanings: Readonly<Record<string, string>>;
  opposite?: readonly { value: string; locale: NarrateLocale; slot: number; after: string }[];
  evidence: readonly AuditEvidence[];
}

/** 문헌 행이면 대조 칸을 채우고 아니면 자체 해석 행으로 둔다. */
function auditedRow(init: UnverifiableRowInit, literature: LiteratureAudit | undefined): JudgmentAuditRow {
  if (init.source.kind === "none") {
    if (literature !== undefined) throw new Error(`${init.system} 은 출처가 none 인데 대조 칸이 있다`);
    return unverifiableRow(init);
  }
  if (literature === undefined) throw new Error(`${init.system} 은 문헌 행인데 대조 칸이 없다`);
  const values = init.values.map((value) => ({
    ...value,
    sourceMeaning: literature.meanings[value.value] ?? "",
    sentences: value.sentences.map((sentence) => {
      const flip = literature.opposite?.find(
        (o) => o.value === value.value && o.locale === sentence.locale && o.slot === sentence.slot,
      );
      return flip === undefined ? sentence : { ...sentence, opposite: true, after: flip.after };
    }),
  }));
  return {
    ...init,
    values,
    sourceRef: literature.sourceRef,
    sourceRule: literature.sourceRule,
    verdict: literature.verdict,
    evidence: literature.evidence,
  };
}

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
  nameEn: string;
  source: AuditSource;
  codeRule: CodeRuleRef;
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

/** 언어별 문장 목록. */
export interface SideTexts {
  ko: readonly string[];
  en: readonly string[];
}

export interface AxisRowInit {
  id: SubAxisId;
  area: AuditArea;
  name: string;
  nameEn: string;
  source: AuditSource;
  /** 그 소축 `points` 의 앞 둘이다. 결과 화면이 이 둘만 쓴다. */
  positive: SideTexts;
  negative: SideTexts;
  /** 출처가 문헌이면 대조 칸. 자체 해석 행이면 없다. */
  literature?: LiteratureAudit;
}

/**
 * 소축 행. 값은 `<id>_positive`·`<id>_negative` 이고 문장은 slot 0·1 이다.
 * 입력은 엔진 값이라 다른 판정을 읽지 않는다(`inputsFrom` 이 빈 목록).
 */
export function axisRow(init: AxisRowInit): JudgmentAuditRow {
  return auditedRow({
    system: `axis:${init.id}`,
    area: init.area,
    subAxis: init.id,
    name: init.name,
    nameEn: init.nameEn,
    source: init.source,
    codeRule: axisCodeRule(init.id),
    codeRuleBefore:
      `${SAJU_RULE_FILE} SAJU_RULES.${init.id} 가 사주 점수를 낸다(diff 로 두 쪽 차이를 -2~2 로 자른다). ` +
      "사주 판정 값은 그 점수 하나를 packages/axes/src/verdict.ts judge 에 넣은 방향이고 0 이면 판정하지 않는다. " +
      "화면 판정 값은 packages/axes/src/index.ts scoresFor 가 네 체계 점수를 모아 judge 가 평균 방향을 정한다(92f6902a 기준)",
    inputsFrom: [],
    values: [
      auditValue(`${init.id}_positive`, keptBilingual(init.positive.ko, init.positive.en)),
      auditValue(`${init.id}_negative`, keptBilingual(init.negative.ko, init.negative.en)),
    ],
  }, init.literature);
}

/** 영역 문장 한 방향의 묶음. `headline`·`copy`·`points` 순서로 slot 0·1·2~ 이다. */
export interface DomainSideTexts {
  headline: string;
  copy: string;
  points: readonly string[];
}

export interface DomainRowInit {
  domain: "A" | "B" | "D";
  area: AuditArea;
  name: string;
  nameEn: string;
  source: AuditSource;
  /** 영역 평균에 드는 소축. 영역 행의 `inputsFrom` 이 된다. */
  subAxes: readonly SubAxisId[];
  positive: { ko: DomainSideTexts; en: DomainSideTexts };
  negative: { ko: DomainSideTexts; en: DomainSideTexts };
  /** 체계가 갈리는 영역에 덧붙이는 한 줄. slot 0 이다. */
  nuance: { ko: string; en: string };
  /** 출처가 문헌이면 대조 칸. 자체 해석 행이면 없다. */
  literature?: LiteratureAudit;
}

function domainTexts(side: DomainSideTexts): string[] {
  return [side.headline, side.copy, ...side.points];
}

/**
 * 영역 행. 값은 `<영역>_positive`·`<영역>_negative`·`<영역>_nuance` 이다.
 * 영역 평균이 소축 평균이라 `inputsFrom` 은 그 영역 소축 행들이다.
 */
export function domainRow(init: DomainRowInit): JudgmentAuditRow {
  const { domain } = init;
  return auditedRow({
    system: `domain:${domain}`,
    area: init.area,
    subAxis: null,
    name: init.name,
    nameEn: init.nameEn,
    source: init.source,
    codeRule: domainCodeRule(init.subAxes),
    codeRuleBefore:
      `${SAJU_RULE_FILE} SAJU_RULES 의 ${init.subAxes.join("·")} 가 소축마다 사주 점수를 낸다. ` +
      "사주 판정 값은 그 점수들의 평균이 0 이상인지다. " +
      "화면은 packages/narrate/src/profile.ts:257-294 domainCopy(영역, 소축 평균 >= 0) 가 headline·copy·points 를 고르고 " +
      "갈림이 있는 영역에는 domainNuance 한 줄을 덧붙인다(92f6902a 기준)",
    inputsFrom: init.subAxes.map((id) => `axis:${id}`),
    values: [
      auditValue(
        `${domain}_positive`,
        keptBilingual(domainTexts(init.positive.ko), domainTexts(init.positive.en)),
      ),
      auditValue(
        `${domain}_negative`,
        keptBilingual(domainTexts(init.negative.ko), domainTexts(init.negative.en)),
      ),
      auditValue(
        `${domain}_nuance`,
        keptBilingual([init.nuance.ko], [init.nuance.en]),
      ),
    ],
  }, init.literature);
}
