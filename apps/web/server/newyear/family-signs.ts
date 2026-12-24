/**
 * 가족 띠·삼재 화면에 넘기는 열두 띠의 글이다.
 * 신년 글 묶음은 144괘까지 담고 있어 브라우저 번들에 싣지 않고 서버가 필요한 줄만 골라 넘긴다.
 */
import { DDI_SLUGS, NEWYEAR_TARGET_YEAR, targetYearStage } from "./constants";
import type { FamilySign } from "./family";
import { newyearTexts, oneLineSummary, type NewyearLocale } from "./texts";

/** 지지 번호 0(자)부터 11(해) 차례다. */
export function familySigns(locale: NewyearLocale): readonly FamilySign[] {
  const texts = newyearTexts(locale);
  return DDI_SLUGS.map((slug, branch) => {
    const stage = targetYearStage(branch);
    const reading = texts.ddiYearReading(branch, NEWYEAR_TARGET_YEAR, stage, false);
    if (!reading.ok) throw new Error(`${NEWYEAR_TARGET_YEAR}년 띠 글이 없다: ${slug}`);
    // 표에는 자르지 않은 첫 문장을 둔다.
    return { name: texts.ddiName(branch), stage, line: oneLineSummary(reading.yearText, Infinity) };
  });
}
