/**
 * 기간 상품 행의 저장소 계약 시험 사례를 한 번에 등록하는 진입점이다 (TASK-3 V2·V3).
 * 사례는 만들기(`period-create-cases.ts`)와 읽기(`period-read-cases.ts`)로 나뉘어 있다.
 */

import type { PurchaseStore } from "@/server/purchases/purchase-store";

import type { PeriodCaseOptions } from "./period-case-helpers";
import { registerPeriodCreateCases } from "./period-create-cases";
import { registerPeriodReadCases } from "./period-read-cases";

export type { PeriodCaseOptions };

export function registerPeriodCases(label: string, empty: () => Promise<PurchaseStore>, options: PeriodCaseOptions = {}): void {
  registerPeriodCreateCases(label, empty, options);
  registerPeriodReadCases(label, empty);
}
