/**
 * 만 14세 미만 결과 수를 세는 순수 집계다 (ADR-0036 2.8). 함수는 아직 뼈대이고 0 을 돌려준다.
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다.
 */
import type { PaymentStartRow, PersonalResultBirthRow } from "./judgment-tally-source.ts";
import type { Period } from "./period.ts";

export const CHILD_AGE_LIMIT = 14;

/** luck-deep 은 결제 확인 전 행을 만들지 않고 year-deep 은 만든다. */
export const PAYMENT_START_ROW_PRODUCTS: readonly string[] = ["luck-deep", "year-deep"];

/** luck-deep 이 결제 확인 전 행을 만들지 않아 결제를 시작한 수는 잴 수 없다. */
export const PAYMENT_START_MEASURABLE = false;

export interface JudgmentTallyResult {
  period: Period;
  personalResults: number;
  childResults: number;
  /** null 은 잴 수 없다는 뜻이다. */
  childResultsWithPaymentStart: number | null;
}

export function computeJudgmentTally(
  input: {
    results: readonly PersonalResultBirthRow[];
    paymentStarts: readonly PaymentStartRow[];
    marked: ReadonlySet<string>;
    paymentStartMeasurable: boolean;
  },
  period: Period,
): JudgmentTallyResult {
  void input;
  return { period, personalResults: 0, childResults: 0, childResultsWithPaymentStart: 0 };
}

export function formatJudgmentTally(result: JudgmentTallyResult): string[] {
  void result;
  return [];
}
