/**
 * 시험 세계(`release.ts`)가 쓰는 미리보기 스모크·운영 감시 대역이다. 네트워크와 브라우저를 쓰지 않는다.
 * `tick` 은 세계의 대역 시계를 앞으로 보내는 함수다.
 */

import type { MeasurementEvent, MeasurementSender } from "../scripts/release/measurement.ts";
import type { SmokeDriver } from "../scripts/release/preview-smoke.ts";
import type { WatchProbe } from "../scripts/release/watch.ts";

/** GA4 대신 받은 측정 이벤트를 담는 대역이다(ADR-0058 6절). 네트워크에 나가지 않는다. */
export interface FakeMeasurementCollector extends MeasurementSender {
  /** 받은 이벤트 전부다. `env` 와 상관없이 받은 차례대로 담는다. */
  events(): readonly MeasurementEvent[];
  /**
   * 이벤트 이름별 수다. 이벤트의 기준 시각이 창 `[start, end]`(두 끝 포함) 안인 것만 센다.
   * 기준 시각은 끝난 시각 `live_at` 이고 `live_at` 이 `none` 이면 대역이 이벤트를 받은 시각(기록 시각)이다.
   */
  snapshot(window: { start: string; end: string }): { events: Record<string, number> };
}

/** `now` 는 세계의 대역 시계가 가리키는 지금(ISO)이다. 받은 시각을 적는 데 쓴다. */
export function createFakeMeasurementCollector(now: () => string): FakeMeasurementCollector {
  const received: Array<{ event: MeasurementEvent; recordedAt: string }> = [];
  return {
    send(events) {
      const recordedAt = now();
      for (const event of events) received.push({ event, recordedAt });
      return Promise.resolve({ sent: true, reason: null });
    },
    events: () => received.map((entry) => entry.event),
    snapshot({ start, end }) {
      const from = Date.parse(start);
      const to = Date.parse(end);
      const counts: Record<string, number> = {};
      for (const { event, recordedAt } of received) {
        const liveAt = event.params.live_at;
        const at = Date.parse(liveAt === "none" ? recordedAt : liveAt);
        if (Number.isNaN(at) || at < from || at > to) continue;
        counts[event.name] = (counts[event.name] ?? 0) + 1;
      }
      return { events: counts };
    },
  };
}

export interface SmokeFakeValues {
  home: number | null;
  result: number | null;
  checkout: number | null;
  purchaseButtonVisible: boolean;
}

export function createFakeSmokeDriver(values: SmokeFakeValues, tick: () => void): SmokeDriver {
  return {
    observe() {
      tick();
      return Promise.resolve({
        home: { status: values.home },
        result: { status: values.result },
        checkout: { status: values.checkout, purchaseButtonVisible: values.purchaseButtonVisible },
      });
    },
  };
}

function pathOf(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return url;
  }
}

/** `round` 는 그 경로를 요청한 번호다. 0부터 센다. */
export function createFakeWatchProbe(
  prodStatus: ((path: string, round: number) => number | null) | undefined,
  tick: () => void,
): WatchProbe {
  const rounds = new Map<string, number>();
  return {
    get(url) {
      tick();
      const path = pathOf(url);
      const round = rounds.get(path) ?? 0;
      rounds.set(path, round + 1);
      return Promise.resolve(prodStatus ? prodStatus(path, round) : 200);
    },
  };
}
