/* eslint-disable @typescript-eslint/no-unused-vars -- 판정 몸체는 TASK-1 이 채우는 스텁 */
/**
 * 연기 테스트가 만든 결과에 표지를 붙일지 가르는 상수와 판정 (ADR-0031 6절).
 *
 * 상수와 타입은 값이 정해져 있고 `tokenMatches`·`resolveSmokeMarker` 는 TASK-1 이 몸체를 채운다.
 * 운영자가 Node 로 직접 읽는 파일이라 값 import 에 `@/` 별칭을 쓰지 않는다.
 */

export const SMOKE_TOKEN_HEADER = "x-crossfate-smoke-token";
export const SMOKE_RUN_HEADER = "x-crossfate-smoke-run";
/** Worker 시크릿 이름이자 연기 테스트 환경 변수 이름. */
export const SMOKE_MARKER_SECRET_ENV = "SMOKE_MARKER_TOKEN";
export const SMOKE_MARKER_MIN_SECRET_LENGTH = 32;
export const SMOKE_RUN_ID_PATTERN: RegExp = /^[A-Za-z0-9._-]{1,64}$/;
export const SMOKE_MARKER_COLUMNS = ["result_id", "marked_at", "run_id"] as const;

export interface SmokeMarker {
  runId: string;
}

/** 스텁이다. 몸체는 SHA-256 다이제스트를 XOR 로 모아 견준다. */
export async function tokenMatches(given: string, secret: string): Promise<boolean> {
  return false;
}

/** 스텁이다. 판정 1~3 이 거짓이면 null 이다. */
export async function resolveSmokeMarker(
  headers: Headers,
  secret: string | null,
): Promise<SmokeMarker | null> {
  return null;
}
