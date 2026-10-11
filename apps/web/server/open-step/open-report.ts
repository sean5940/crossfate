/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 열어보기 요청을 처리한다.
 *
 * 접근을 판정하고 구매 기록에 열람 시각을 조건부 갱신 한 번으로 저장한 뒤에만 섹션
 * 본문을 돌려준다. 실패는 `OpenReportErrorCode` 로 알리고 오류 응답에는 섹션 본문을
 * 담지 않는다. `httpStatusOf` 가 결과를 HTTP 상태 코드로 옮긴다. 성공은 200 이고
 * 입력 오류 400 접근 불가 403 구매 없음 404 열 수 없는 구매 409 저장 실패 500 이다.
 *
 * 이 파일은 스텁이다. `openReport` 는 항상 저장 실패(`store_failed`)를 돌려주고
 * `httpStatusOf` 는 500 을 돌려준다. 본문을 열지 않는다.
 */

import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { ReportAccess } from "./report-access";
import type { ReportSection } from "./report-content";

export type OpenReportErrorCode =
  | "invalid_input"
  | "forbidden"
  | "not_found"
  | "not_openable"
  | "store_failed";

export type OpenReportResult =
  | { status: "opened"; sections: ReportSection[] }
  | { status: "error"; code: OpenReportErrorCode };

export interface OpenReportDeps {
  store: PurchaseStore;
  clock: Clock;
  access: ReportAccess;
}

export async function openReport(
  input: { product: PremiumProduct; subjectId: string },
  request: Request,
  deps?: OpenReportDeps,
): Promise<OpenReportResult> {
  return { status: "error", code: "store_failed" };
}

export function httpStatusOf(result: OpenReportResult): 200 | 400 | 403 | 404 | 409 | 500 {
  return 500;
}
