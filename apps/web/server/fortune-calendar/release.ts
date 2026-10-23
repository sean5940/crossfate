/**
 * 단계 표지다 (ADR-0008 6절 `release.ts`). `FORTUNE_CALENDAR_PHASES` 를 요청마다 읽는다. 테스트가 모듈을 바꿔 끼우는 지점이기도 하다.
 *
 * Source 배치 확인(impl 문서 N절 행 17): `wrangler.jsonc` 에 `vars` 가 없고 `keep_vars: true` 다 (`wrangler.jsonc:27-30,43-44`).
 * 기존 코드는 Worker 환경 값을 `getCloudflareContext().env` 로 먼저 읽고 그다음 `process.env` 를 본다 (`lib/payment/env.ts:15-23`).
 * Worker 에서 `process.env` 가 채워지는지는 확인하지 못했으므로 `releasedPhases` 가 두 곳을 다 읽는다.
 */

import { getCloudflareContext } from "@opennextjs/cloudflare";

import type { PeriodProduct } from "@/server/purchases/purchase-store";

export type FortuneCalendarPhase = "week" | "year" | "group";

/** `process.env.FORTUNE_CALENDAR_PHASES` 를 요청마다 읽는다. 모르는 이름은 버린다. 값이 없으면 빈 집합 */
export function releasedPhases(): ReadonlySet<FortuneCalendarPhase> {
  let bound: { FORTUNE_CALENDAR_PHASES?: string } | null = null;
  try {
    bound = getCloudflareContext().env as { FORTUNE_CALENDAR_PHASES?: string };
  } catch {
    // Worker 밖이다. 환경 변수를 본다.
  }
  const raw = bound?.FORTUNE_CALENDAR_PHASES || process.env.FORTUNE_CALENDAR_PHASES || "";
  const phases = raw
    .split(",")
    .map((name) => name.trim())
    .filter((name): name is FortuneCalendarPhase => name === "week" || name === "year" || name === "group");
  return new Set(phases);
}

export function isPhaseReleased(phase: FortuneCalendarPhase): boolean {
  return releasedPhases().has(phase);
}

/** week-deep -> week, year-deep -> year, group-deep -> group */
export function phaseOf(product: PeriodProduct): FortuneCalendarPhase {
  if (product === "week-deep") return "week";
  return product === "year-deep" ? "year" : "group";
}
