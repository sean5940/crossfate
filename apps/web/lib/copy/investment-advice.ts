/**
 * 투자 조언처럼 읽히는 문장 찾기 (ADR-0029 6절). 부수 효과가 없다.
 * 자산 이름 목록은 ADR 이 정한 값이다. 권유 표현 목록은 테스트 계획이 정하므로 인자로 받는다.
 */
import { pack } from "@crossfate/narrate";

import { buildReadingBundle } from "../../server/result-view/result-reading";
import { SELECTION_FIXTURE_INPUTS, SELECTION_REFERENCE_TIME } from "../../server/results/selection-snapshot";
import type { ScreenSentence } from "./haeyo";

export const INVESTMENT_ASSET_TERMS = ["주식", "코인", "부동산", "펀드", "채권"] as const;

/** 자산 이름 하나 이상과 권유 표현 하나 이상이 한 문장에 함께 들면 참이다. 둘 다 부분 문자열로 찾는다. */
export function findInvestmentAdvice(
  sentence: string,
  assets: readonly string[],
  adviceTerms: readonly string[],
): boolean {
  return assets.some((asset) => sentence.includes(asset)) && adviceTerms.some((term) => sentence.includes(term));
}

/** 결과 화면 재물 구획의 문장이다. */
const RESULT_MONEY_SOURCE = "result-money";
/** 유료 리포트(인생 흐름 상세·궁합 상세)의 돈 이야기 문장이다. */
const PAID_REPORT_MONEY_SOURCE = "paid-report-money";

/** 재물 영역(B)을 그리는 결과 구획 id 다(`result-reading.ts` 의 영역 구획 id). */
const MONEY_SECTION_ID = "domain_b";
/** 궁합 상세에서 돈 쓰는 기준을 다루는 축이다. */
const MONEY_MATCH_AXIS = "M5";

function pushTexts(out: ScreenSentence[], source: string, key: string, value: unknown): void {
  if (typeof value === "string") {
    out.push({ source, key, text: value });
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => pushTexts(out, source, `${key}[${index}]`, item));
  } else if (value !== null && typeof value === "object") {
    for (const [name, child] of Object.entries(value)) pushTexts(out, source, `${key}.${name}`, child);
  }
}

/**
 * 결과 재물 구획 문장(사전 값과 픽스처 입력별로 고른 문장)과 유료 리포트의 돈 이야기 문장 전부다(ko).
 * 유료 리포트는 십신별 `wealth`·`childWealth` 칸과 궁합 상세의 돈 쓰는 기준 축 문장이다.
 */
export async function listMoneySentences(): Promise<readonly ScreenSentence[]> {
  const ko = pack("ko");
  const out: ScreenSentence[] = [];

  pushTexts(out, RESULT_MONEY_SOURCE, "domains.copy.B", ko.domains.copy.B);
  for (const { id, input } of SELECTION_FIXTURE_INPUTS) {
    const { reading } = buildReadingBundle(input, "ko", SELECTION_REFERENCE_TIME);
    for (const section of reading.sections) {
      if (section.kind !== "sentences" || section.id !== MONEY_SECTION_ID) continue;
      section.sentences.forEach((sentence, index) =>
        out.push({ source: RESULT_MONEY_SOURCE, key: `rendered:${id}:${MONEY_SECTION_ID}:${index}`, text: sentence.text }),
      );
    }
  }

  for (const [tenGod, detail] of Object.entries(ko.luckReport.details)) {
    pushTexts(out, PAID_REPORT_MONEY_SOURCE, `luckReport.details.${tenGod}.wealth`, detail.wealth);
    pushTexts(out, PAID_REPORT_MONEY_SOURCE, `luckReport.details.${tenGod}.childWealth`, detail.childWealth);
  }
  pushTexts(out, PAID_REPORT_MONEY_SOURCE, `matchReport.scenes.${MONEY_MATCH_AXIS}`, ko.matchReport.scenes[MONEY_MATCH_AXIS]);
  return out;
}
