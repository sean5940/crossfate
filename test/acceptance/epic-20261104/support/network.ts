/**
 * 네트워크 호출 기록 대역이다(테스트 계획 4절 「외부 호출」: 자동 TC 는 그 밖의 네트워크 호출을 막는다).
 *
 * `installNetworkRecorder(mode)` 가 `fetch`·`XMLHttpRequest.prototype.open`·`navigator.sendBeacon`·`EventSource` 호출을 `requests` 에 쌓는다.
 * 실제 네트워크에 닿지 않는다.
 *
 * - `record`: 호출을 기록하고 성공처럼 답한다. `fetch` 는 빈 `Response`, `sendBeacon` 은 true 를 낸다.
 * - `fail`: 호출을 기록하고 실패로 답한다. `fetch` 는 `TypeError` 로 reject, `XMLHttpRequest.open` 은 throw,
 *   `sendBeacon` 은 false, `EventSource` 는 생성 직후 마이크로태스크에서 `onerror` 를 부른다.
 * - `XMLHttpRequest.prototype.send` 는 기록 대상이 아니지만 `record` 판에서 실제 전송이 나가지 않게 아무것도 하지 않는 함수로 바꾼다.
 * - `sendBeacon`·`EventSource` 는 jsdom 에 없어 대역이 정의한다. 되돌릴 때는 다시 없앤다.
 * - 위치 이동 기록 대역은 새로 만들지 않는다. `checkout-flow` 의 `installLocationRecorder` 를 `shared.ts` 가 다시 내보낸다.
 * - 되돌리는 것은 반환값의 `restore` 나 `resetNetworkRecorder` 다. 겹쳐 놓은 대역까지 걷는다. TC 가 `afterEach` 에서 부른다.
 */

type Restore = () => void;

export type NetworkMode = "record" | "fail";

export interface RecordedRequest {
  kind: "fetch" | "xhr" | "beacon" | "eventsource";
  url: string;
  method?: string;
}

export interface NetworkRecorder {
  requests: RecordedRequest[];
  restore(): void;
}

const activeRestores: Restore[] = [];

function overrideProperty(target: object, name: string, value: unknown): Restore {
  const previous = Object.getOwnPropertyDescriptor(target, name);
  Object.defineProperty(target, name, { configurable: true, writable: true, value });
  return () => {
    if (previous === undefined) delete (target as Record<string, unknown>)[name];
    else Object.defineProperty(target, name, previous);
  };
}

function urlOf(input: unknown): string {
  if (typeof input === "string") return input;
  if (input instanceof URL) return input.href;
  if (typeof input === "object" && input !== null && "url" in input) return String((input as { url: unknown }).url);
  return String(input);
}

export function installNetworkRecorder(mode: NetworkMode = "record"): NetworkRecorder {
  const requests: RecordedRequest[] = [];
  const restores: Restore[] = [];

  restores.push(
    overrideProperty(globalThis, "fetch", (input: unknown, init?: { method?: string }): Promise<Response> => {
      const method = init?.method ?? (typeof input === "object" && input !== null && "method" in input ? String((input as { method: unknown }).method) : "GET");
      requests.push({ kind: "fetch", url: urlOf(input), method });
      return mode === "record" ? Promise.resolve(new Response()) : Promise.reject(new TypeError("Failed to fetch"));
    }),
  );

  const xhr = XMLHttpRequest.prototype;
  const originalOpen = xhr.open;
  restores.push(
    overrideProperty(xhr, "open", function open(this: XMLHttpRequest, method: string, url: string | URL, ...rest: unknown[]): void {
      requests.push({ kind: "xhr", url: urlOf(url), method });
      if (mode === "fail") throw new Error("네트워크 호출 실패(시험 대역)");
      (originalOpen as (...args: unknown[]) => void).call(this, method, url, ...rest);
    }),
  );
  restores.push(overrideProperty(xhr, "send", () => undefined));

  restores.push(
    overrideProperty(navigator, "sendBeacon", (url: string | URL): boolean => {
      requests.push({ kind: "beacon", url: urlOf(url) });
      return mode === "record";
    }),
  );

  class RecordingEventSource {
    onerror: ((event: Event) => void) | null = null;

    constructor(url: string | URL) {
      requests.push({ kind: "eventsource", url: urlOf(url) });
      if (mode === "fail") queueMicrotask(() => this.onerror?.(new Event("error")));
    }

    addEventListener(): void {}
    removeEventListener(): void {}
    close(): void {}
  }
  restores.push(overrideProperty(globalThis, "EventSource", RecordingEventSource));

  let restored = false;
  const restore = (): void => {
    if (restored) return;
    restored = true;
    for (const undo of restores.slice().reverse()) undo();
    const at = activeRestores.indexOf(restore);
    if (at >= 0) activeRestores.splice(at, 1);
  };
  activeRestores.push(restore);
  return { requests, restore };
}

/** 놓인 네트워크 대역을 겹쳐 놓은 것까지 모두 걷는다. */
export function resetNetworkRecorder(): void {
  for (const restore of activeRestores.slice().reverse()) restore();
  activeRestores.length = 0;
}
