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
  AuditSource,
  AuditValue,
  CodeRuleRef,
  JudgmentAuditRow,
} from "./judgment-audit";

/** 소축 판정의 코드 규칙. 체계별 점수를 내는 `scoresFor` 와 그 점수를 모으는 `crossRead` 다. */
const AXIS_CODE_RULE: CodeRuleRef = {
  file: "packages/axes/src/index.ts",
  symbols: ["scoresFor", "crossRead"],
};

/** 영역 판정의 코드 규칙. 영역 평균의 부호로 문장을 고르는 `domainCopy` 와 갈림 한 줄을 고르는 `domainNuance` 다. */
const DOMAIN_CODE_RULE: CodeRuleRef = {
  file: "packages/narrate/src/domainCopy.ts",
  symbols: ["domainCopy", "domainNuance"],
};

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
}

/**
 * 소축 행. 값은 `<id>_positive`·`<id>_negative` 이고 문장은 slot 0·1 이다.
 * 입력은 엔진 값이라 다른 판정을 읽지 않는다(`inputsFrom` 이 빈 목록).
 */
export function axisRow(init: AxisRowInit): JudgmentAuditRow {
  return unverifiableRow({
    system: `axis:${init.id}`,
    area: init.area,
    subAxis: init.id,
    name: init.name,
    nameEn: init.nameEn,
    source: init.source,
    codeRule: AXIS_CODE_RULE,
    codeRuleBefore:
      `packages/axes/src/index.ts:44-73 scoresFor 가 packages/axes/src/rules/<체계>.ts 의 ${init.id} 규칙으로 체계별 점수를 내고 ` +
      "judge 가 평균 방향을 정한다. 문장은 packages/narrate/src/profile.ts:269-280 이 영역 평균과 같은 쪽으로 기운 소축에서 points 앞 둘을 고른다(bf5ee444 기준)",
    inputsFrom: [],
    values: [
      auditValue(`${init.id}_positive`, keptBilingual(init.positive.ko, init.positive.en)),
      auditValue(`${init.id}_negative`, keptBilingual(init.negative.ko, init.negative.en)),
    ],
  });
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
  return unverifiableRow({
    system: `domain:${domain}`,
    area: init.area,
    subAxis: null,
    name: init.name,
    nameEn: init.nameEn,
    source: init.source,
    codeRule: DOMAIN_CODE_RULE,
    codeRuleBefore:
      "packages/narrate/src/profile.ts:257-294 domainCopy(영역, 소축 평균 >= 0) 가 headline·copy·points 를 고르고 " +
      "소축 문장 뒤에 채운다. 갈림이 있는 영역에는 domainNuance 한 줄을 덧붙인다. " +
      "packages/axes/src/keys.ts:56 domainAverage 가 영역 평균이다(bf5ee444 기준)",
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
  });
}
