/**
 * 열어보기 요청을 처리하는 서비스다 (ADR-0001 6절 `openReport`·`httpStatusOf`).
 *
 * 지금은 스텁이다. 실수로 연결돼도 본문이 나가지 않도록 `openReport` 는 늘 `store_failed` 를 돌려주고
 * `httpStatusOf` 는 늘 500 을 돌려준다.
 * 접근 확인과 구매 기록의 열기 갱신과 `loadReportSections` 호출은 구현 task 가 채운다.
 * `deps` 를 빼면 `getPurchaseStore()`·`systemClock`·`getReportAccess()` 를 쓴다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { ReportAccess } from "./report-access";
import type { ReportSection } from "./report-content";

export type OpenReportErrorCode = "invalid_input" | "forbidden" | "not_found" | "not_openable" | "store_failed";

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
