/**
 * 단계 표지의 스텁이다 (ADR-0008 6절 `release.ts`). TASK-10 이 채운다. 테스트가 모듈을 바꿔 끼우는 지점이기도 하다.
 *
 * Source 배치 확인(impl 문서 N절 행 17): `wrangler.jsonc` 에 `vars` 가 없고 `keep_vars: true` 다 (`wrangler.jsonc:27-30,43-44`).
 * 기존 코드는 Worker 환경 값을 `getCloudflareContext().env` 로 먼저 읽고 그다음 `process.env` 를 본다 (`lib/payment/env.ts:15-23`).
 * Worker 에서 `process.env` 가 채워지는지는 확인하지 못했으므로 TASK-10 이 두 곳을 다 읽는다.
 */

import type { PeriodProduct } from "@/server/purchases/purchase-store";

export type FortuneCalendarPhase = "week" | "year" | "group";

/** `process.env.FORTUNE_CALENDAR_PHASES` 를 요청마다 읽는다. 모르는 이름은 버린다. 값이 없으면 빈 집합 */
export function releasedPhases(): ReadonlySet<FortuneCalendarPhase> {
  return new Set();
}

export function isPhaseReleased(_phase: FortuneCalendarPhase): boolean {
  return false;
}

/** week-deep -> week, year-deep -> year, group-deep -> group */
export function phaseOf(_product: PeriodProduct): FortuneCalendarPhase {
  return "week";
}
