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

export interface WatchTarget {
  path: string;
  /** 참이면 앞단이 저장본을 내지 않고 뒤로 넘긴다. */
  live: boolean;
}

/**
 * 한 바퀴에 부르는 요청이다. 앞단(`front/`)이 받는 화면은 두 번 부른다. 저장본만 보면 뒤가 죽어도 200 이기 때문이다.
 * `/api/release-probe` 는 D1 을 한 번 읽어 200 이나 503 을 낸다. 앞단을 지나지 않는다.
 */
export const WATCH_TARGETS: readonly WatchTarget[] = [
  { path: "/", live: true },
  { path: "/", live: false },
  { path: "/guides", live: true },
  { path: "/guides", live: false },
  { path: "/api/release-probe", live: true },
];

/** 한 바퀴에 부르는 경로다. 두 번 부르는 경로는 두 번 적힌다. */
export const WATCH_PATHS: readonly string[] = WATCH_TARGETS.map((target) => target.path);

export interface WatchSample {
  at: string;
  path: string;
  status: number | null;
}

/** 앞단이 스스로 낸 오류까지 알려 주는 답이다. */
export interface WatchReply {
  status: number | null;
  frontError: boolean;
}

/** 상태 코드를 돌려준다. 응답 없음은 null 이다. */
export interface WatchProbe {
  get(url: string, options?: { live: boolean }): Promise<number | null | WatchReply>;
}

export interface WatchResult {
  requests: number;
  serverErrors: number;
  /** 앞단이 낸 오류다. 뒤의 잘못이 아니라서 비율에 넣지 않는다. */
  frontErrors: number;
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
  /** 앞단 오류를 처음 봤을 때 한 번 부른다. 던져도 감시는 이어 간다. */
  onFrontError?(): Promise<void>;
}): Promise<WatchResult> {
  const samples: WatchSample[] = [];
  const startedAt = deps.clock.now().getTime();
  let breachedAt: string | null = null;
  let frontErrors = 0;

  // 시계가 sleep 에 따라 가지 않는 대역이어도 끝나도록 바퀴 수에도 상한을 둔다.
  const maxLaps = Math.ceil(WATCH_WINDOW_MS / WATCH_INTERVAL_MS);
  for (let lap = 1; ; lap += 1) {
    for (const { path, live } of WATCH_TARGETS) {
      let reply: number | null | WatchReply;
      try {
        reply = await deps.probe.get(`${deps.origin}${path}`, { live });
      } catch {
        reply = null;
      }
      if (typeof reply === "object" && reply?.frontError) {
        frontErrors += 1;
        if (frontErrors === 1) await deps.onFrontError?.().catch(() => undefined);
        continue;
      }
      const status = typeof reply === "object" ? (reply?.status ?? null) : reply;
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
    frontErrors,
    ratio: serverErrorRatio(samples),
    breached: breachedAt !== null,
    breachedAt,
    endedAt: deps.clock.now().toISOString(),
  };
}
