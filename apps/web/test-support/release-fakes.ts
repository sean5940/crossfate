/**
 * 시험 세계(`release.ts`)가 쓰는 미리보기 스모크·운영 감시 대역이다. 네트워크와 브라우저를 쓰지 않는다.
 * `tick` 은 세계의 대역 시계를 앞으로 보내는 함수다.
 */

import type { SmokeDriver } from "../scripts/release/preview-smoke.ts";
import type { WatchProbe } from "../scripts/release/watch.ts";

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
