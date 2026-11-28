/**
 * TC-004·009 가 함께 쓰는 실제 브라우저 측정 도움이다(ADR-0054 6절 `measureResultLayoutForTest`).
 * 시험용 앱 서버 픽스처 가운데 사지 않은 결과는 `p2ResultId` 다(`p1ResultId` 는 결제만 하고 열지 않은 결과라 TC 전제와 다르다).
 */
import type { AppLocale } from "@/i18n/config";
import type { ResultLayoutMeasure, ResultLayoutRect } from "@/test-support/result-layout-browser";

export const FORTUNE_SUMMARY = "ux.result_expectation_gap.01.fortune_summary";
export const PAID_SLOT = "ux.result_expectation_gap.01.paid_slot";
export const TYPE_NAME = "ux.result_expectation_gap.01.type_name";
export const RESULT_LAYOUT = "ux.result_expectation_gap_2.01.result_layout";

export const CONTEXTS = [
  { label: "결과를 만든 브라우저", creator: true },
  { label: "다른 브라우저", creator: false },
] as const;

export async function unpurchasedResultId(): Promise<string> {
  const { resultLayoutFixtures } = await import("@/test-support/result-layout-browser");
  return (await resultLayoutFixtures()).p2ResultId;
}

export async function measure(locale: AppLocale, resultId: string, width: number, creator: boolean, keys: readonly string[]): Promise<ResultLayoutMeasure> {
  const { measureResultLayoutForTest } = await import("@/test-support/result-layout-browser");
  return measureResultLayoutForTest({ locale, resultId, width, creator, keys });
}

export function rectText(rect: ResultLayoutRect | null | undefined): string {
  return rect == null ? "null" : `top ${rect.top} left ${rect.left} right ${rect.right} bottom ${rect.bottom}`;
}
