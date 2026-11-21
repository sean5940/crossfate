/**
 * 만 14세 미만 결과 수를 세는 순수 집계다 (ADR-0036 2.8).
 * 운영자가 Node 로 직접 읽는 파일이라 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다.
 */
import { ageOnKst } from "../age-gate/age.ts";
import { formatKst } from "../time.ts";
import type { PaymentStartRow, PersonalResultBirthRow } from "./judgment-tally-source.ts";
import { inPeriod } from "./period.ts";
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

/**
 * 개인 결과는 표지가 붙지 않고 기간 안에 만든 결과다. 만 나이는 지금이 아니라 결과를 만든 시각의 KST 날짜로 센다.
 * 결제 시작은 결과마다 한 번만 센다. 결제 확인 여부와 구매 시각은 보지 않는다.
 */
export function computeJudgmentTally(
  input: {
    results: readonly PersonalResultBirthRow[];
    paymentStarts: readonly PaymentStartRow[];
    marked: ReadonlySet<string>;
    paymentStartMeasurable: boolean;
  },
  period: Period,
): JudgmentTallyResult {
  const personal = input.results.filter((row) => !input.marked.has(row.id) && inPeriod(row.createdAt, period));
  // 만든 시각보다 뒤의 생년월일은 만 나이가 없어 child 로 세지 않는다. 개인 결과 수에는 남는다.
  const children = personal.filter((row) => {
    const age = ageOnKst(row.birthDate, row.createdAt);
    return age >= 0 && age < CHILD_AGE_LIMIT;
  });

  let childResultsWithPaymentStart: number | null = null;
  if (input.paymentStartMeasurable) {
    const started = new Set(
      input.paymentStarts.filter((row) => PAYMENT_START_ROW_PRODUCTS.includes(row.product)).map((row) => row.targetId),
    );
    childResultsWithPaymentStart = children.filter((row) => started.has(row.id)).length;
  }

  return { period, personalResults: personal.length, childResults: children.length, childResultsWithPaymentStart };
}

/** 기간 줄, 숫자 줄 셋, 끝에 JSON 한 줄이다. 생년월일·아이디·닉네임은 싣지 않는다. */
export function formatJudgmentTally(result: JudgmentTallyResult): string[] {
  const from = formatKst(result.period.from);
  const to = formatKst(result.period.to);
  const withPaymentStart = result.childResultsWithPaymentStart === null ? "잴 수 없음" : String(result.childResultsWithPaymentStart);
  return [
    `기간 ${from} ~ ${to}`,
    `개인 결과 ${result.personalResults}`,
    `만 ${CHILD_AGE_LIMIT}세 미만 결과 ${result.childResults}`,
    `결제 시작이 있는 만 ${CHILD_AGE_LIMIT}세 미만 결과 ${withPaymentStart}`,
    JSON.stringify({
      record: "judgment_tally",
      from,
      to,
      personalResults: result.personalResults,
      childResults: result.childResults,
      childResultsWithPaymentStart: result.childResultsWithPaymentStart,
    }),
  ];
}
