/**
 * 운영 감시 (ADR-0043 2.6). 읽기 요청만 보내고 되돌리지는 않는다. 되돌림은 `runRelease` 가 맡는다.
 */

import type { Clock } from "../../server/time.ts";

export const WATCH_WINDOW_MS = 600_000;
export const WATCH_INTERVAL_MS = 30_000;
export const WATCH_MAX_5XX_RATIO = 0.05;
export const WATCH_MIN_REQUESTS = 6;
/**
 * 오류가 이 수 이상이어야 넘은 것으로 센다. 요청 하나의 일시 오류는 창 초반(요청 6~12건)에는
 * 비율이 8~17% 라 상한을 넘기므로(2026-11-21 운영 배포가 12건 중 1건으로 되돌림에 들어갔다)
 * 비율만으로는 ADR-0043 2.6 이 말한 「일시 오류 하나는 넘지 않는다」 를 지키지 못한다.
 */
export const WATCH_MIN_ERRORS = 2;

/** 감시 요청 하나의 시간 제한(ms)이다. 스텁 값 0 이라 아직 쓰지 않는다. TASK-1 이 10_000 과 시간 제한 동작을 함께 채운다. */
export const WATCH_REQUEST_TIMEOUT_MS = 0;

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

function isServerError(sample: WatchSample): boolean {
  return sample.status === null || sample.status >= 500;
}

/** status 가 null 이거나 500 이상인 비율이다. 표본 0 이면 0 이다. */
export function serverErrorRatio(samples: readonly WatchSample[]): number {
  if (samples.length === 0) return 0;
  return samples.filter(isServerError).length / samples.length;
}

export async function watchProduction(deps: {
  probe: WatchProbe;
  clock: Clock;
  sleep(ms: number): Promise<void>;
  origin: string;
}): Promise<WatchResult> {
  const samples: WatchSample[] = [];
  const startedAt = deps.clock.now().getTime();
  let breachedAt: string | null = null;

  // 시계가 sleep 에 따라 가지 않는 대역이어도 끝나도록 바퀴 수에도 상한을 둔다.
  const maxLaps = Math.ceil(WATCH_WINDOW_MS / WATCH_INTERVAL_MS);
  for (let lap = 1; ; lap += 1) {
    for (const path of WATCH_PATHS) {
      let status: number | null;
      try {
        status = await deps.probe.get(`${deps.origin}${path}`);
      } catch {
        status = null;
      }
      samples.push({ at: deps.clock.now().toISOString(), path, status });
    }

    // 바퀴가 끝날 때마다 본다. 요청이 모자라거나 오류가 하나뿐이면 비율이 커도 넘은 것으로 세지 않는다.
    if (
      samples.length >= WATCH_MIN_REQUESTS &&
      samples.filter(isServerError).length >= WATCH_MIN_ERRORS &&
      serverErrorRatio(samples) > WATCH_MAX_5XX_RATIO
    ) {
      breachedAt = deps.clock.now().toISOString();
      break;
    }

    const elapsed = deps.clock.now().getTime() - startedAt;
    if (lap >= maxLaps || elapsed + WATCH_INTERVAL_MS >= WATCH_WINDOW_MS) break;
    await deps.sleep(WATCH_INTERVAL_MS);
  }

  return {
    requests: samples.length,
    serverErrors: samples.filter(isServerError).length,
    ratio: serverErrorRatio(samples),
    breached: breachedAt !== null,
    breachedAt,
    endedAt: deps.clock.now().toISOString(),
  };
}
