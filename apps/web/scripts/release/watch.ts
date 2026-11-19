/**
 * 운영 감시 (ADR-0043 2.6). 상수는 실제 값이고 함수는 스텁이다. 본문은 TASK-1 이 채운다.
 */

import type { Clock } from "../../server/time.ts";

export const WATCH_WINDOW_MS = 600_000;
export const WATCH_INTERVAL_MS = 30_000;
export const WATCH_MAX_5XX_RATIO = 0.05;
export const WATCH_MIN_REQUESTS = 6;

/**
 * 감시가 돌아가며 요청하는 공개 경로다. `/result/<없는 아이디>` 는 `getReading`(D1)을 읽은 뒤 404 를 낸다.
 * 감시는 5xx 만 세므로 404 는 정상이고 D1 이 죽으면 5xx 로 드러난다.
 */
export const WATCH_PATHS: readonly string[] = ["/", "/guides", "/result/release-watch-probe"];

export interface WatchSample {
  at: string;
  path: string;
  status: number | null;
}

/** 상태 코드를 돌려준다. 응답 없음은 null 이다. */
export interface WatchProbe {
  get(url: string): Promise<number | null>;
}

export interface WatchResult {
  requests: number;
  serverErrors: number;
  ratio: number;
  breached: boolean;
  breachedAt: string | null;
  endedAt: string;
}

/** status 가 null 이거나 500 이상인 비율이다. 표본 0 이면 0 이다. 스텁은 0 이다. */
export function serverErrorRatio(_samples: readonly WatchSample[]): number {
  return 0;
}

/** 스텁은 요청 0 인 결과를 돌려준다. */
export function watchProduction(deps: {
  probe: WatchProbe;
  clock: Clock;
  sleep(ms: number): Promise<void>;
  origin: string;
}): Promise<WatchResult> {
  return Promise.resolve({
    requests: 0,
    serverErrors: 0,
    ratio: 0,
    breached: false,
    breachedAt: null,
    endedAt: deps.clock.now().toISOString(),
  });
}
