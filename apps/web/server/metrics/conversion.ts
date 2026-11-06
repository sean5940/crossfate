/**
 * 개인 결과 대비 결제 확인된 luck-deep 구매의 전환 대조를 세는 계산 모듈이다 (ADR-0018 6절).
 *
 * 계산 함수는 결과 행·구매 행·기간만 받는 순수 함수다. 출력 함수는 사람이 읽는 줄과 끝의 JSON 한 줄을 만든다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다.
 */
import { formatKst } from "../time.ts";
import type { LuckDeepPurchaseRow, PersonalResultRow } from "./conversion-source.ts";
import { inPeriod, ratePercent } from "./period.ts";
import type { Period } from "./period.ts";
import { isTestPayment } from "./test-payment.ts";

export interface ConversionResult {
  period: Period;
  results: number;
  convertedResults: number;
  ratePercent: number | null;
  orphanPaid: number;
}

/**
 * `results` 는 기간 안에 만든 결과 수다. 결제 확인된 구매는 `settled` 이고 환불되지 않았고 테스트 결제가 아닌 구매다.
 * `convertedResults` 는 기간 안 결과 가운데 결제 확인된 구매가 하나라도 딸린 결과 수라서 구매가 둘이어도 한 번만 센다.
 * `orphanPaid` 는 결제 확인된 구매 가운데 `targetId` 가 (기간과 무관하게) 전체 결과에 없는 구매 수다.
 */
export function computeConversion(
  results: readonly PersonalResultRow[],
  purchases: readonly LuckDeepPurchaseRow[],
  period: Period,
): ConversionResult {
  const allResultIds = new Set(results.map((result) => result.id));
  const periodResultIds = new Set(results.filter((result) => inPeriod(result.createdAt, period)).map((result) => result.id));

  const paid = purchases.filter(
    (purchase) =>
      purchase.settled &&
      purchase.refundedAt === null &&
      !isTestPayment({ amount: purchase.amount, currency: purchase.currency }),
  );
  const paidTargetIds = new Set(paid.map((purchase) => purchase.targetId));

  let convertedResults = 0;
  for (const id of periodResultIds) if (paidTargetIds.has(id)) convertedResults += 1;
  const orphanPaid = paid.filter((purchase) => !allResultIds.has(purchase.targetId)).length;

  return {
    period,
    results: periodResultIds.size,
    convertedResults,
    ratePercent: ratePercent(convertedResults, periodResultIds.size),
    orphanPaid,
  };
}

/** 기간 줄, 결과 수, 결제 확인된 결과 수, 비율, 결과 없는 결제 수 줄, 끝에 JSON 한 줄이다. */
export function formatConversion(result: ConversionResult): string[] {
  const from = formatKst(result.period.from);
  const to = formatKst(result.period.to);
  const rate = result.ratePercent === null ? "계산 불가" : `${result.ratePercent}%`;
  return [
    `기간 ${from} ~ ${to} (끝 제외)`,
    `결과 ${result.results}건`,
    `결제 확인된 결과 ${result.convertedResults}건`,
    `전환 비율 ${rate}`,
    `결과가 없는 결제 ${result.orphanPaid}건`,
    JSON.stringify({
      from,
      to,
      results: result.results,
      convertedResults: result.convertedResults,
      ratePercent: result.ratePercent,
      orphanPaid: result.orphanPaid,
    }),
  ];
}
