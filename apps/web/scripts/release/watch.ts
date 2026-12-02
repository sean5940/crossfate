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

/** 감시 요청 하나의 시간 제한(ms)이다. 넘으면 응답 없음(null)으로 센다(ADR-0058 2.7). */
export const WATCH_REQUEST_TIMEOUT_MS = 10_000;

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

/**
 * 상태 코드를 돌려준다. 응답 없음은 null 이다.
 * `read` 는 본문 글자까지 읽는 probe 만 둔다. 없으면 운영 확인 줄을 「확인 안 함」 으로 쓴다.
 */
export interface WatchProbe {
  get(url: string): Promise<number | null>;
  read?(url: string): Promise<{ status: number | null; text: string }>;
}

const TIMED_OUT = Symbol("watch-timeout");

/**
 * 요청 하나를 시간 제한과 경주시킨다. 늦거나 던지면 null 이다. `timer` 를 주면 그것이 시간 제한이고
 * (시험이 실제 시간을 기다리지 않게 한다) 없으면 `setTimeout` 을 쓰고 응답이 오면 지운다.
 */
async function getWithTimeout(probe: WatchProbe, url: string, timer?: (ms: number) => Promise<void>): Promise<number | null> {
  let handle: ReturnType<typeof setTimeout> | undefined;
  const limit: Promise<typeof TIMED_OUT> =
    timer !== undefined
      ? timer(WATCH_REQUEST_TIMEOUT_MS).then(() => TIMED_OUT)
      : new Promise((resolve) => {
          handle = setTimeout(() => resolve(TIMED_OUT), WATCH_REQUEST_TIMEOUT_MS);
        });
  try {
    const status = await Promise.race([probe.get(url), limit]);
    return status === TIMED_OUT ? null : status;
  } catch {
    return null;
  } finally {
    if (handle !== undefined) clearTimeout(handle);
  }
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
  /** 요청 시간 제한을 일으키는 타이머다. 없으면 `setTimeout` 이다. */
  timer?(ms: number): Promise<void>;
}): Promise<WatchResult> {
  const samples: WatchSample[] = [];
  const startedAt = deps.clock.now().getTime();
  let breachedAt: string | null = null;

  // 시계가 sleep 에 따라 가지 않는 대역이어도 끝나도록 바퀴 수에도 상한을 둔다.
  const maxLaps = Math.ceil(WATCH_WINDOW_MS / WATCH_INTERVAL_MS);
  for (let lap = 1; ; lap += 1) {
    for (const path of WATCH_PATHS) {
      const status = await getWithTimeout(deps.probe, `${deps.origin}${path}`, deps.timer?.bind(deps));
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
