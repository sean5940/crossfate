/**
 * 연기 테스트가 만든 결과에 표지를 붙일지 가르는 상수와 판정 (ADR-0031 6절).
 *
 * 운영자가 Node 로 직접 읽는 파일이라 값 import 에 `@/` 별칭을 쓰지 않는다.
 */

export const SMOKE_TOKEN_HEADER = "x-crossfate-smoke-token";
export const SMOKE_RUN_HEADER = "x-crossfate-smoke-run";
/** Worker 시크릿 이름이자 연기 테스트 환경 변수 이름. */
export const SMOKE_MARKER_SECRET_ENV = "SMOKE_MARKER_TOKEN";
export const SMOKE_MARKER_MIN_SECRET_LENGTH = 32;
export const SMOKE_RUN_ID_PATTERN: RegExp = /^[A-Za-z0-9._-]{1,64}$/;
export const SMOKE_MARKER_COLUMNS = ["result_id", "marked_at", "run_id"] as const;
/** 과거분 표지의 실행 아이디 접두다(ADR-0038 6절). `smoke-backfill.ts` 가 이 값을 그대로 다시 내보낸다. */
export const BACKFILL_RUN_ID_PREFIX = "backfill-";

export interface SmokeMarker {
  runId: string;
}

async function sha256(value: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

/** 두 값의 SHA-256 다이제스트를 바이트마다 XOR 로 모아 견준다. 길이가 달라도 같은 32바이트끼리 본다. */
export async function tokenMatches(given: string, secret: string): Promise<boolean> {
  const [a, b] = await Promise.all([sha256(given), sha256(secret)]);
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return diff === 0;
}

/**
 * 시크릿이 없거나 짧으면, 토큰이 틀리면, 실행 아이디 꼴이 틀리거나 `backfill-` 로 시작하면 null 이다.
 * 토큰 헤더가 왔는데 토큰이나 실행 아이디가 틀리면 값 없이 이유만 한 줄 남긴다.
 */
export async function resolveSmokeMarker(
  headers: Headers,
  secret: string | null,
): Promise<SmokeMarker | null> {
  if (secret === null || secret.length < SMOKE_MARKER_MIN_SECRET_LENGTH) return null;
  const token = headers.get(SMOKE_TOKEN_HEADER);
  if (token === null) return null;
  if (!(await tokenMatches(token, secret))) {
    console.warn("smoke_marker_rejected reason=token");
    return null;
  }
  const runId = headers.get(SMOKE_RUN_HEADER);
  if (runId === null || !SMOKE_RUN_ID_PATTERN.test(runId) || runId.startsWith(BACKFILL_RUN_ID_PREFIX)) {
    console.warn("smoke_marker_rejected reason=run_id");
    return null;
  }
  return { runId };
}
