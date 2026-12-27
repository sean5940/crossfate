/**
 * 결제 버튼을 누르는 TC 가 함께 쓰는 결제 흐름 대역과 이동 기록 대역이다 (테스트 계획 1절 「결제 흐름」·「이동」).
 *
 * - 결제창 대역은 앞 에픽 `scriptedOpener` 를 감싼다. 부른 인자는 `calls` 에 쌓고 `log` 가 있으면 `opener.open` 도 거기 쌓는다.
 * - 기록기(`createEventLog`)는 GA4 대역 호출·이동·결제창 열기를 한 배열에 쌓아 앞뒤를 묻는다.
 *   GA4 대역 호출은 TC 가 `log.add("gtag.event", …)` 로 직접 쌓는다.
 * - 이동 기록 대역은 `location.assign`·`reload`·`replace` 만 기록 함수로 바꾸고 나머지는 실제 `location` 에 맡긴다.
 *
 * `checkoutFlowScreenElement` 는 서버 모듈을 끌고 온다. 이 파일을 불러오는 것만으로 `server-only` 가 필요해지지 않게
 * `mountFlow` 안에서 늦게 불러온다. 부르는 TC 파일이 머리에 `server-only` 대체 줄을 둔다.
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { CheckoutFlowScreenInput } from "@/components/global-launch/__tests__/sale-screens";
import type { PaymentWindowOpener, PaymentWindowResult } from "@/components/global-launch/payment-window";
import { createMemoryPurchaseStore, type MemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PortOneCheckoutParams } from "@/server/payment/checkout-params";
import { recordLinkMoves } from "@/test-support/link-moves";

import { createStartCalls, scriptedOpener } from "../../global-launch/support/fixtures";

/** `{ kind: "paid", paymentId }` 를 내는 결제창 응답이다. */
export const PAID_RESULT = { kind: "paid", paymentId: "payment-test-1" } as const satisfies PaymentWindowResult;

export interface LogEntry {
  kind: string;
  detail?: unknown;
}

export interface EventLog {
  entries: LogEntry[];
  add(kind: string, detail?: unknown): void;
  /** `kind` 가 같은 항목 가운데 n 번째(0부터)의 위치다. 없으면 -1 이다. */
  indexOf(kind: string, nth?: number): number;
  /** a 의 첫 항목이 b 의 첫 항목보다 앞이다. 둘 가운데 하나라도 없으면 거짓이다. */
  isBefore(a: string, b: string): boolean;
  count(kind: string): number;
  clear(): void;
}

export function createEventLog(): EventLog {
  const entries: LogEntry[] = [];
  const indexOf = (kind: string, nth = 0): number => {
    let seen = 0;
    for (let i = 0; i < entries.length; i += 1) {
      if (entries[i]?.kind !== kind) continue;
      if (seen === nth) return i;
      seen += 1;
    }
    return -1;
  };
  return {
    entries,
    add: (kind, detail) => {
      entries.push(detail === undefined ? { kind } : { kind, detail });
    },
    indexOf,
    isBefore: (a, b) => {
      const first = indexOf(a);
      const second = indexOf(b);
      return first >= 0 && second >= 0 && first < second;
    },
    count: (kind) => entries.filter((entry) => entry.kind === kind).length,
    clear: () => {
      entries.length = 0;
    },
  };
}

export interface RecordingOpener extends PaymentWindowOpener {
  calls: PortOneCheckoutParams[];
}

/** `open` 호출과 인자를 기록하고 `results` 를 차례로 낸다. `log` 가 있으면 `opener.open` 항목도 쌓는다. */
export function recordingOpener(results: readonly PaymentWindowResult[], log?: EventLog): RecordingOpener {
  const inner = scriptedOpener(results);
  return {
    calls: inner.calls,
    open: (params) => {
      log?.add("opener.open");
      return inner.open(params);
    },
  };
}

/** 결제 시작 요청 수 카운터다. */
export function newStartCalls(): { count: number } {
  return createStartCalls();
}

/** 구매 기록이 빈 새 메모리 저장소다. */
export function newStore(): MemoryPurchaseStore {
  return createMemoryPurchaseStore([]);
}

export interface LocationRecorder {
  /** 옮겨 간 주소다. `location.assign` 으로 옮긴 것과 링크를 따라간 것을 함께 적는다. */
  assign: string[];
  replace: string[];
  /** `location.href = url` 대입으로 받은 주소다. 실제로 이동하지 않는다. */
  href: string[];
  reload: number;
  restore(): void;
}

const activeLocationRecorders: LocationRecorder[] = [];

/** 놓인 이동 기록 대역을 모두 걷는다. TC 가 `afterEach` 에서 부른다. */
export function resetLocationRecorder(): void {
  for (const recorder of activeLocationRecorders.slice().reverse()) recorder.restore();
  activeLocationRecorders.length = 0;
}

/**
 * 전역 `location` 을 `assign`·`reload`·`replace` 와 `href` 대입만 기록하는 대리 객체로 갈아 끼운다.
 * 화면이 막지 않은 링크 누름도 `assign` 으로 적는다. 앱 안에서 옮기는 링크는 `location.assign` 을 부르지 않는다.
 * 나머지 읽기·쓰기는 실제 `location` 에 맡긴다. 되돌리는 것은 반환값의 `restore` 나 `resetLocationRecorder` 다.
 * `log` 가 있으면 `location.assign`·`location.reload`·`location.replace`·`location.href` 항목도 쌓는다.
 */
export function installLocationRecorder(log?: EventLog): LocationRecorder {
  const host = globalThis as object;
  const original = Object.getOwnPropertyDescriptor(host, "location");
  const real = window.location;
  const recorder: LocationRecorder = { assign: [], replace: [], href: [], reload: 0, restore: () => undefined };

  const recorded: Record<string, (...args: unknown[]) => void> = {
    assign: (url) => {
      recorder.assign.push(String(url));
      log?.add("location.assign", String(url));
    },
    replace: (url) => {
      recorder.replace.push(String(url));
      log?.add("location.replace", String(url));
    },
    reload: () => {
      recorder.reload += 1;
      log?.add("location.reload");
    },
  };

  // 실제 `location` 의 속성은 바꿀 수 없는 속성이라 그것을 대상으로 삼으면 다른 값을 돌려주는 순간 프록시 규칙에 걸린다.
  // 빈 객체를 대상으로 삼고 읽기·쓰기를 실제 `location` 에 넘긴다.
  const proxy = new Proxy({} as Location, {
    get(_target, prop) {
      if (typeof prop === "string" && prop in recorded) return recorded[prop];
      const value = Reflect.get(real, prop, real) as unknown;
      return typeof value === "function" ? value.bind(real) : value;
    },
    set(_target, prop, value) {
      if (prop === "href") {
        recorder.href.push(String(value));
        log?.add("location.href", String(value));
        return true;
      }
      return Reflect.set(real, prop, value, real);
    },
  });

  Object.defineProperty(host, "location", { configurable: true, writable: true, value: proxy });
  const stopLinks = recordLinkMoves((href) => recorded.assign?.(href));
  let restored = false;
  recorder.restore = () => {
    if (restored) return;
    restored = true;
    stopLinks();
    if (original) Object.defineProperty(host, "location", original);
    else delete (host as { location?: unknown }).location;
    const at = activeLocationRecorders.indexOf(recorder);
    if (at >= 0) activeLocationRecorders.splice(at, 1);
  };
  activeLocationRecorders.push(recorder);
  return recorder;
}

export type MountFlowInput = Omit<CheckoutFlowScreenInput, "locale" | "renderCountry"> &
  Partial<Pick<CheckoutFlowScreenInput, "locale" | "renderCountry">>;

/** `checkoutFlowScreenElement` 로 결제 화면 요소를 만든다. 나라와 로캘은 한국어·KR 이 기본이다. */
export async function mountFlow(input: MountFlowInput) {
  const { checkoutFlowScreenElement } = await import("@/components/global-launch/__tests__/sale-screens");
  return checkoutFlowScreenElement({ locale: "ko", renderCountry: "KR", ...input });
}
