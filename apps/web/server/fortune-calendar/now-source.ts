import "server-only";

/**
 * 페이지·opengraph 이미지·route handler 가 요청마다 한 번 부르는 기준 시각이다 (ADR-0005 6절 `now-source.ts`).
 * 테스트가 `vi.mock` 으로 바꿔 끼우는 지점이다. 시각은 `systemClock.now()` 에서 읽는다.
 *
 * Source 배치 확인(impl 문서 N절 행 4): 기존 생성(luck-deep·match-deep 본문, 6축)은 이 모듈을 쓰지 않는다.
 * 그쪽 시계는 `server/reading-reference-time.ts` 의 `FIXED_READING_REFERENCE_TIME`(2026-09-06 한국 시간 0시)이 고정한다.
 */

import { systemClock } from "@/server/time";

export function getNow(): Date {
  return systemClock.now();
}
