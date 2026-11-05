/**
 * jsdom 에 없는 `IntersectionObserver` 대역이다 (테스트 계획 1절 「관찰자 대역」).
 *
 * - 만들어진 인스턴스마다 받은 콜백·옵션 그대로·`threshold`·지금 관찰 중인 대상을 기록한다.
 * - `fire(target, { isIntersecting, intersectionRatio })` 는 `target` 을 지금 관찰 중인 인스턴스의 콜백을 한 번씩 부른다.
 *   `unobserve`·`disconnect` 한 대상과 관찰한 적 없는 대상에는 부르지 않는다.
 * - 되돌리는 것은 반환값의 `restore` 나 `resetIntersectionObserverStub` 다. 원래 전역이 없었으면 지운다.
 */

export interface FiredEntry {
  isIntersecting: boolean;
  intersectionRatio: number;
}

export type ObserverCallback = (entries: unknown[], observer: unknown) => void;

export interface ObserverInstance {
  readonly callback: ObserverCallback;
  /** 생성자에 받은 옵션 그대로다. 없으면 undefined 다. */
  readonly options: IntersectionObserverInit | undefined;
  /** 옵션의 `threshold` 다. 옵션이 없거나 `threshold` 를 주지 않았으면 undefined 다. */
  readonly threshold: number | number[] | undefined;
  /** 지금 관찰 중인 대상이다. */
  readonly targets: Set<Element>;
}

export interface IntersectionObserverStub {
  /** 만들어진 순서대로 쌓은 인스턴스다. */
  instances: ObserverInstance[];
  /** `observe` 로 받은 대상을 받은 차례로 쌓는다. 관찰을 멈춰도 지우지 않는다. */
  observed: Element[];
  fire(target: Element, entry: FiredEntry): void;
  restore(): void;
}

const activeStubs: IntersectionObserverStub[] = [];

/** `IntersectionObserver` 대역을 전역에 놓는다. */
export function installIntersectionObserverStub(): IntersectionObserverStub {
  const host = globalThis as unknown as { IntersectionObserver?: unknown };
  const had = Object.prototype.hasOwnProperty.call(host, "IntersectionObserver");
  const previous = host.IntersectionObserver;
  const instances: StubIntersectionObserver[] = [];
  const observed: Element[] = [];

  class StubIntersectionObserver implements ObserverInstance {
    readonly threshold: number | number[] | undefined;
    readonly targets = new Set<Element>();

    constructor(
      readonly callback: ObserverCallback,
      readonly options?: IntersectionObserverInit,
    ) {
      this.threshold = options?.threshold;
      instances.push(this);
    }

    observe(target: Element) {
      observed.push(target);
      this.targets.add(target);
    }

    unobserve(target: Element) {
      this.targets.delete(target);
    }

    disconnect() {
      this.targets.clear();
    }
  }

  host.IntersectionObserver = StubIntersectionObserver;

  let restored = false;
  const stub: IntersectionObserverStub = {
    instances,
    observed,
    fire(target, { isIntersecting, intersectionRatio }) {
      for (const instance of instances) {
        if (instance.targets.has(target)) instance.callback([{ target, isIntersecting, intersectionRatio }], instance);
      }
    },
    restore() {
      if (restored) return;
      restored = true;
      if (had) host.IntersectionObserver = previous;
      else delete host.IntersectionObserver;
      const at = activeStubs.indexOf(stub);
      if (at >= 0) activeStubs.splice(at, 1);
    },
  };
  activeStubs.push(stub);
  return stub;
}

/** 놓인 `IntersectionObserver` 대역을 모두 걷는다. TC 가 `afterEach` 에서 부른다. */
export function resetIntersectionObserverStub(): void {
  for (const stub of activeStubs.slice().reverse()) stub.restore();
  activeStubs.length = 0;
}
