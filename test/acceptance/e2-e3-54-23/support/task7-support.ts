/**
 * TASK-7 의 widget TC(022·023·025·026·018·028·029·027·031·032)가 함께 쓰는 도우미다. jsdom 파일에서만 부른다.
 *
 * - `memoryTypeSeenStore`: 읽기·쓰기 횟수를 세는 `TypeSeenStore` 대역이다. 주입한 기록을 그대로 돌려준다.
 * - `switchableReactionStore`: 반응 저장소를 감싸 쓰기만 중간에 실패시켰다가 되돌릴 수 있게 한다.
 * - `buildReactionFixture`: 한 입력의 결과 읽기에서 반응 묶음이 받는 항목과 시기 항목을 만든다.
 * - `recordEvents`: GA4 대역의 `window.gtag` 를 감싸 이벤트가 나간 순간의 눌림 상태를 함께 적는다.
 * - `installGa4Block`: GA4 로 가는 통로(gtag·dataLayer·fetch·sendBeacon·Image·script)가 모두 던지게 한다.
 *
 * apps/web 모듈은 모두 늦게 불러온다. 부르는 시험 파일이 머리에 `server-only` 대체 줄을 둔다.
 */

import { act, fireEvent, waitFor } from "@testing-library/react";
import { expect } from "vitest";

import type { SubAxisId } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import type { TypeSeenRecord, TypeSeenStore } from "@/lib/analytics/type-change";
import type { ReactionStore } from "@/server/reactions/reaction-store";

import { loadAxes } from "../../../../integration_test/acceptance/e2-e3-54-23/support/axes-access";
import { P1, P3, P5, P6, R0 } from "../../../../integration_test/acceptance/e2-e3-54-23/support/fixtures";
import { epicKey } from "../../../../integration_test/acceptance/e2-e3-54-23/support/keys";
import { customParams } from "./ga4-probe";

/**
 * 결제 화면 시험 진입점(`sale-screens`)은 불러오는 순간 접속 나라 읽기를 대체한다. 그 뒤 결과 페이지는 정해 둔 나라가 없으면 던진다.
 * 불러오는 차례에 기대지 않으려고 한국으로 먼저 정한다. 이 호출이 낸 요소는 쓰지 않는다.
 */
export async function pinKoreanSaleContext(resultId: string): Promise<void> {
  const sale = await import("@/components/global-launch/__tests__/sale-screens");
  await sale.resultPageElement({ locale: "ko", country: "KR", id: resultId });
}

/** effect 와 이어진 비동기 갱신이 끝나도록 한 번 비운다. */
export async function flush(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

/** `data-ux-key` 가 `key` 인 요소다. 없으면 null 이다. */
export const keyed = (key: string): Element | null => document.querySelector(`[data-ux-key="${key}"]`);

/** 요소를 누른 뒤 반응 진행 표시(`02.timing_progress`)가 사라질 때까지 기다린다. 요소가 없으면 assertion 으로 멈춘다. */
export async function pressAndSettle(element: Element | null, what: string): Promise<void> {
  expect(element, `${what} 버튼`).not.toBeNull();
  if (element !== null) fireEvent.click(element);
  await flush();
  await waitFor(() => expect(keyed(epicKey("02.timing_progress")), `${what} 뒤 진행 표시`).toBeNull(), { timeout: 3000 });
  await flush();
}

type SeenRecords = Readonly<Record<string, TypeSeenRecord>>;

export interface MemoryTypeSeenStore {
  store: TypeSeenStore;
  /** 지금 든 기록이다. 읽기가 null 을 내게 만든 저장소에서는 마지막으로 쓴 값이다. */
  records(): SeenRecords | null;
  reads(): number;
  writes(): number;
}

/** 읽기·쓰기 횟수를 세는 메모리 저장소다. `initial` 이 null 이면 읽기는 null 을 낸다. */
export function memoryTypeSeenStore(initial: SeenRecords | null = {}): MemoryTypeSeenStore {
  let current: SeenRecords | null = initial;
  let reads = 0;
  let writes = 0;
  return {
    store: {
      read: () => {
        reads += 1;
        return initial === null ? null : current;
      },
      write: (records) => {
        writes += 1;
        current = records;
      },
    },
    records: () => current,
    reads: () => reads,
    writes: () => writes,
  };
}

export interface SwitchableReactionStore {
  store: ReactionStore;
  failWrites(): void;
  restoreWrites(): void;
}

/** 쓰기 둘(`saveReaction`·`clearReaction`)만 실패시키고 되돌릴 수 있는 저장소다. 읽기는 늘 원본이 답한다. */
export function switchableReactionStore(base: ReactionStore): SwitchableReactionStore {
  let failing = false;
  const down = () => Promise.reject(new Error("db down"));
  return {
    store: {
      listReactions: (resultId) => base.listReactions(resultId),
      listReactionRows: () => base.listReactionRows(),
      saveReaction: (...args) => (failing ? down() : base.saveReaction(...args)),
      clearReaction: (...args) => (failing ? down() : base.clearReaction(...args)),
    },
    failWrites: () => {
      failing = true;
    },
    restoreWrites: () => {
      failing = false;
    },
  };
}

export interface ReactionFixture {
  input: BirthInput;
  reading: Awaited<ReturnType<typeof import("@/server/result-view/result-reading").buildResultReading>>;
  items: { itemKey: string; text: string; axis: string; variant?: string }[];
  timingItem: { itemKey: string; text: string; axis: "E2" };
}

/** 한 입력의 결과 읽기에서 반응 묶음이 받는 항목들을 만든다. 시기 칸이 없으면 assertion 으로 멈춘다. */
export async function buildReactionFixture(input: BirthInput): Promise<ReactionFixture> {
  const { buildResultReading } = await import("@/server/result-view/result-reading");
  const { selectReactionItems } = await import("@/server/result-view/reaction-items");
  const { variantOfSource } = await import("@/server/result-view/subtypes");
  const { timingItemKey, traitAxisOfSource } = await import("@/server/result-view/timing-item");

  const reading = await buildResultReading(input, "ko", R0());
  expect(reading.timing, `${input.date} 결과 읽기의 timing 칸`).toBeDefined();
  const timing = reading.timing as NonNullable<typeof reading.timing>;

  return {
    input,
    reading,
    items: selectReactionItems(reading.personality.features).map(({ itemKey, text, source }) => {
      const variant = variantOfSource(source);
      return { itemKey, text, axis: traitAxisOfSource(source), ...(variant === undefined ? {} : { variant }) };
    }),
    timingItem: { itemKey: timingItemKey(timing.band), text: timing.text, axis: "E2" },
  };
}

/** 소축 항목 가운데 E2·E3 밖 소축을 가진 항목이다. 없으면 undefined 다. */
export function subAxisItemOf(fixture: ReactionFixture, subAxisIds: readonly SubAxisId[]) {
  const at = fixture.items.findIndex((item) => (subAxisIds as readonly string[]).includes(item.axis) && item.axis !== "E2" && item.axis !== "E3");
  return at < 0 ? undefined : { at, item: fixture.items[at] as ReactionFixture["items"][number] };
}

/** P1 부터 P3·P5·P6 순서로 E2·E3 밖 소축 항목이 있는 첫 픽스처를 낸다. 하나도 없으면 assertion 으로 멈춘다. */
export async function firstFixtureWithSubAxisItem(): Promise<ReactionFixture & { chosen: { at: number; item: ReactionFixture["items"][number] } }> {
  const { SUB_AXIS_IDS } = await loadAxes();
  const tried: string[] = [];
  for (const input of [P1, P3, P5, P6]) {
    const fixture = await buildReactionFixture(input);
    const chosen = subAxisItemOf(fixture, SUB_AXIS_IDS);
    if (chosen !== undefined) return { ...fixture, chosen };
    tried.push(input.date);
  }
  expect(tried, "E2·E3 밖 소축 항목이 없는 픽스처만 남았다").toEqual([]);
  throw new Error("도달할 수 없다");
}

export interface RecordedEvent {
  name: string;
  /** GA4 기본 칸을 뺀 사용자 정의 매개변수다. */
  params: Record<string, unknown>;
  /** 모든 매개변수다. 기본 칸을 포함한다. */
  allParams: Record<string, unknown>;
  /** 이벤트가 나간 순간 `aria-pressed="true"` 였던 요소의 `data-ux-key` 목록이다. */
  pressedKeys: string[];
}

/** 이미 놓인 gtag 대역을 감싸 이벤트마다 그 순간의 눌림 상태를 적는다. 대역을 거두면 이 기록기도 사라진다. */
export function recordEvents(): RecordedEvent[] {
  const events: RecordedEvent[] = [];
  const host = window as unknown as { gtag: (...args: unknown[]) => void };
  const inner = host.gtag;
  host.gtag = (...args: unknown[]) => {
    if (args[0] === "event") {
      const allParams = (args[2] ?? {}) as Record<string, unknown>;
      events.push({
        name: String(args[1]),
        params: customParams({ command: "event", params: allParams }),
        allParams,
        pressedKeys: Array.from(document.querySelectorAll('[aria-pressed="true"]')).map((element) => element.getAttribute("data-ux-key") ?? ""),
      });
    }
    inner(...args);
  };
  return events;
}

/** 값 안의 문자열을 모두 모은다. 키 이름은 모으지 않는다. */
export function leafStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value === "number" || typeof value === "boolean") return [String(value)];
  if (Array.isArray(value)) return value.flatMap(leafStrings);
  if (typeof value === "object" && value !== null) return Object.values(value).flatMap(leafStrings);
  return [];
}

/** `window.dataLayer` 항목들이다. 없으면 빈 목록이다. */
export function dataLayerItems(): unknown[] {
  const layer = (window as unknown as { dataLayer?: unknown }).dataLayer;
  return Array.isArray(layer) ? layer.map((item) => Array.from(item as ArrayLike<unknown>)) : [];
}

const GA4_HOSTS = ["googletagmanager.com", "google-analytics.com"] as const;

function isGa4Url(arg: unknown): boolean {
  const url = typeof arg === "string" ? arg : arg instanceof URL ? arg.href : typeof arg === "object" && arg !== null && "url" in arg ? String((arg as { url: unknown }).url) : "";
  return GA4_HOSTS.some((host) => url.includes(host));
}

export interface Ga4Block {
  /** 막힌 통로로 간 호출 수다. */
  attempts(): number;
  restore(): void;
}

/**
 * GA4 로 가는 통로를 모두 던지게 한다. gtag·dataLayer.push 는 늘 던지고 fetch·sendBeacon·Image.src·script.src 는 GA4 주소일 때만 던진다.
 * 이미 놓인 `fetch`(반응 요청 대역 등)는 GA4 주소가 아닐 때 그대로 부른다. 거두면 놓기 전 상태로 돌아간다.
 */
export function installGa4Block(): Ga4Block {
  let attempts = 0;
  const restores: Array<() => void> = [];
  const hit = (): never => {
    attempts += 1;
    throw new Error("GA4 통로가 막혔다");
  };
  const host = window as unknown as { gtag?: unknown; dataLayer?: unknown[] };

  const previousGtag = host.gtag;
  host.gtag = () => hit();
  restores.push(() => {
    if (previousGtag === undefined) delete host.gtag;
    else host.gtag = previousGtag;
  });

  const previousLayer = host.dataLayer;
  const layer: unknown[] = [];
  layer.push = () => hit();
  host.dataLayer = layer;
  restores.push(() => {
    if (previousLayer === undefined) delete host.dataLayer;
    else host.dataLayer = previousLayer;
  });

  const innerFetch = globalThis.fetch;
  globalThis.fetch = ((input: unknown, init?: unknown) => {
    if (isGa4Url(input)) {
      attempts += 1;
      return Promise.reject(new TypeError("Failed to fetch"));
    }
    return (innerFetch as (a: unknown, b?: unknown) => Promise<Response>)(input, init);
  }) as typeof fetch;
  restores.push(() => {
    globalThis.fetch = innerFetch;
  });

  const nativeBeacon = Object.getOwnPropertyDescriptor(navigator, "sendBeacon");
  Object.defineProperty(navigator, "sendBeacon", {
    configurable: true,
    writable: true,
    value: (url: unknown) => (isGa4Url(url) ? hit() : true),
  });
  restores.push(() => {
    if (nativeBeacon) Object.defineProperty(navigator, "sendBeacon", nativeBeacon);
    else Reflect.deleteProperty(navigator, "sendBeacon");
  });

  for (const proto of [HTMLImageElement.prototype, HTMLScriptElement.prototype]) {
    const native = Object.getOwnPropertyDescriptor(proto, "src");
    Object.defineProperty(proto, "src", {
      configurable: true,
      get: native?.get,
      set(value: unknown) {
        if (isGa4Url(value)) hit();
        native?.set?.call(this, value);
      },
    });
    restores.push(() => {
      if (native) Object.defineProperty(proto, "src", native);
    });
  }

  return {
    attempts: () => attempts,
    restore: () => {
      for (const restore of restores.splice(0).reverse()) restore();
    },
  };
}

export interface ErrorCounters {
  consoleErrors(): number;
  windowErrors(): number;
  unhandledRejections(): number;
  restore(): void;
}

/** 던져진 오류가 새어 나가는 통로 넷(`console.error`·`error`·`unhandledrejection`·프로세스 `unhandledRejection`)을 센다. */
export function countErrors(consoleError: { mock: { calls: unknown[][] } }): ErrorCounters {
  let windowErrors = 0;
  let rejections = 0;
  let processRejections = 0;
  const onError = () => {
    windowErrors += 1;
  };
  const onRejection = () => {
    rejections += 1;
  };
  const onProcessRejection = () => {
    processRejections += 1;
  };
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  process.on("unhandledRejection", onProcessRejection);
  return {
    consoleErrors: () => consoleError.mock.calls.length,
    windowErrors: () => windowErrors,
    unhandledRejections: () => rejections + processRejections,
    restore: () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      process.off("unhandledRejection", onProcessRejection);
    },
  };
}

/** 이벤트 이름으로 거른 이벤트 목록이다. */
export function namedEvents(events: readonly RecordedEvent[], name: string): RecordedEvent[] {
  return events.filter((event) => event.name === name);
}
