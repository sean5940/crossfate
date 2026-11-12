/**
 * 관찰자 대역이다(테스트 계획 1절 「관찰자 대역」). 앞 에픽의 `IntersectionObserver` 대역을 다시 내보낸다.
 *
 * - 인스턴스마다 받은 콜백·옵션 그대로·`threshold`·관찰 중인 대상을 기록한다.
 * - `fire(target, { isIntersecting, intersectionRatio })` 는 `target` 을 지금 관찰 중인 인스턴스의 콜백을 한 번씩 부른다.
 * - 되돌리는 것은 반환값의 `restore` 나 `resetIntersectionObserverStub` 다. TC 가 `afterEach` 에서 부른다.
 */

import type { IntersectionObserverStub } from "../../e2-e3-54-23/support/intersection-observer";

export {
  installIntersectionObserverStub,
  resetIntersectionObserverStub,
  type FiredEntry,
  type IntersectionObserverStub,
  type ObserverCallback,
  type ObserverInstance,
} from "../../e2-e3-54-23/support/intersection-observer";

/** 만들어진 순서대로 인스턴스마다 기록된 `threshold` 다. 옵션에 `threshold` 가 없었으면 undefined 다. */
export function thresholdsOf(stub: IntersectionObserverStub): (number | number[] | undefined)[] {
  return stub.instances.map((instance) => instance.threshold);
}
