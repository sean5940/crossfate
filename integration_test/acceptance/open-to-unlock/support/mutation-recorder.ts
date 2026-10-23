/**
 * 문서가 바뀔 때마다 그 순간의 문서 상태를 함께 남기는 도우미다.
 * 화면이 바뀌는 도중에 궁합 유료 항목이 잠깐이라도 나타나는지를 시험이 이 기록으로 확인한다.
 *
 * jsdom 환경 파일에서만 쓴다. node 환경에는 전역 `MutationObserver` 가 없다.
 *
 * - `recordMutations(target, probe?, init?)`: `target` 아래의 변화를 지켜보기 시작하고 `{ stop }` 을 돌려준다.
 *   변화가 배달될 때마다 `{ records, seen: probe() }` 를 배치 하나로 쌓는다.
 *   `probe` 는 배달된 순간의 문서에서 시험이 보려는 값을 읽는 함수다. 빼면 `seen` 은 undefined 다.
 *   `init` 을 빼면 자식 추가와 제거, 속성, 글자 변화를 하위 트리까지 모두 지켜본다.
 * - `stop()`: 아직 배달되지 않은 변화를 `takeRecords()` 로 꺼내 배치로 더한다. 그다음 지켜보기를 끝내고 쌓인 배치를 모두 돌려준다.
 *   이 마지막 배치의 `seen` 은 `stop()` 을 부른 순간의 문서 상태다.
 *
 * 한계: 배치는 배달 단위로 나뉜다. jsdom 은 변화를 마이크로태스크 하나에 모아 배달한다.
 * 그래서 한 번의 동기 작업 안에서 요소가 생겼다 사라지면 그 사이 상태는 기록에 남지 않는다.
 * 갱신이 서로 다른 마이크로태스크에 나뉘어 그려질 때만 사이 상태가 `seen` 에 남는다.
 *
 * `probe` 는 `() => ({ body: findByKey(container, 본문Key) !== null, paid: findByKey(container, 궁합Key) !== null })` 꼴로 쓴다.
 * `stop()` 이 돌려준 배치 가운데 `seen.body && !seen.paid` 인 것이 없는지 본다.
 */

export interface MutationBatch<T> {
  /** 이 배달에 묶여 온 변화 기록이다. */
  records: MutationRecord[];
  /** 배달된 순간 `probe()` 가 읽은 값이다. `stop()` 이 꺼낸 배치는 `stop()` 을 부른 순간의 값이다. */
  seen: T;
}

const OBSERVE_ALL: MutationObserverInit = { childList: true, attributes: true, characterData: true, subtree: true };

export function recordMutations<T = undefined>(
  target: Node,
  probe: () => T = () => undefined as T,
  init: MutationObserverInit = OBSERVE_ALL,
): { stop: () => MutationBatch<T>[] } {
  const batches: MutationBatch<T>[] = [];
  const observer = new MutationObserver((records) => {
    batches.push({ records, seen: probe() });
  });
  observer.observe(target, init);

  return {
    stop() {
      const undelivered = observer.takeRecords();
      observer.disconnect();
      if (undelivered.length > 0) batches.push({ records: undelivered, seen: probe() });
      return batches;
    },
  };
}
