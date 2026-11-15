/**
 * 요청 헤더와 런타임 환경에서 연기 테스트 표지를 읽는 유일한 곳이다 (ADR-0031 6절).
 *
 * 시험은 이 모듈을 `vi.mock` 으로 바꿔 헤더와 시크릿만 넣는다.
 * `server-only` 는 가져오지 않는다. 호출부 시험이 이 모듈을 그대로 지나가기 때문이다.
 */
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { headers } from "next/headers";

import { resolveSmokeMarker, SMOKE_MARKER_SECRET_ENV, type SmokeMarker } from "./marker";

/** Worker 환경을 먼저 보고 없으면 `process.env` 를 본다. 빈 문자열은 없는 것으로 친다. */
export function getSmokeMarkerSecret(): string | null {
  try {
    const env = getCloudflareContext().env as Record<string, string | undefined>;
    const value = env[SMOKE_MARKER_SECRET_ENV];
    if (value) return value;
  } catch {
    // Worker 밖(로컬 next dev)이다. 아래 환경 변수를 본다.
  }
  return process.env[SMOKE_MARKER_SECRET_ENV] || null;
}

/**
 * 이 요청의 표지다. 헤더를 읽지 못하거나 판정이 던지면 null 이다.
 * 표지를 읽다 실패한 것이 이용자 결과 만들기를 깨면 안 된다.
 */
export async function getRequestSmokeMarker(): Promise<SmokeMarker | null> {
  try {
    return await resolveSmokeMarker(await headers(), getSmokeMarkerSecret());
  } catch {
    return null;
  }
}
