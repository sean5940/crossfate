/* eslint-disable @typescript-eslint/no-unused-vars -- 판정 몸체는 TASK-1 이 채우는 스텁 */
/**
 * 연기 테스트가 끝에 부르는 표지 확인 경로의 판정이다 (ADR-0031 6절).
 *
 * 토큰·시크릿 판정이 거짓이면 저장소를 부르지 않고 404 를 낸다. 지금은 스텁이라 항상 404 다.
 */
import type { SmokeMarkerStore } from "./smoke-marker-store";

export const SMOKE_MARKER_CHECK_ENDPOINT = "/api/smoke-markers/check";
export const SMOKE_MARKER_CHECK_MAX_IDS = 200;

export type SmokeMarkerCheckResult =
  | { status: 200; unmarked: string[] }
  | { status: 400 }
  | { status: 404 }
  | { status: 500 };

export interface SmokeMarkerCheckDeps {
  store: SmokeMarkerStore;
  secret: string | null;
}

/** 스텁이다. `deps` 를 빼면 몸체가 `getSmokeMarkerStore()`·`getSmokeMarkerSecret()` 기본값을 쓴다. */
export async function handleSmokeMarkerCheck(
  request: Request,
  deps?: SmokeMarkerCheckDeps,
): Promise<SmokeMarkerCheckResult> {
  return { status: 404 };
}
