/**
 * 요청 헤더와 런타임 환경에서 연기 테스트 표지를 읽는 유일한 곳이다 (ADR-0031 6절).
 *
 * 시험은 이 모듈을 `vi.mock` 으로 바꿔 헤더와 시크릿만 넣는다. 지금은 스텁이라 항상 표지 없음이다.
 */
import type { SmokeMarker } from "./marker";

/** 스텁이다. 몸체는 `SMOKE_MARKER_TOKEN` 을 읽고 비었으면 null 을 낸다. */
export function getSmokeMarkerSecret(): string | null {
  return null;
}

/** 스텁이다. 몸체는 `resolveSmokeMarker(await headers(), getSmokeMarkerSecret())` 를 낸다. */
export async function getRequestSmokeMarker(): Promise<SmokeMarker | null> {
  return null;
}
