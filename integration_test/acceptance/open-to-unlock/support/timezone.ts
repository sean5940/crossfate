/**
 * 시험 안에서 `process.env.TZ` 를 바꾸고 원래대로 되돌리는 도우미다.
 *
 * Node 는 `process.env.TZ` 를 바꾸면 그다음 `Date` 계산부터 새 시간대를 쓴다.
 * 이 파일은 import 만으로는 아무것도 바꾸지 않는다. 아래 함수를 부를 때만 바꾼다.
 * 되돌릴 때 원래 `TZ` 가 없었으면 키를 지운다. `process.env.TZ = undefined` 는 문자열 "undefined" 를 넣어 버린다.
 * 시험이 순차로 도는 것을 전제로 한다. `it.concurrent` 로 돌리면 서로의 시간대를 덮어쓴다.
 * Node 는 모르는 시간대 이름(오타)을 조용히 UTC 로 계산한다. 그러면 세 구역 비교가 같은 UTC 로 세 번 돌아도 통과한다.
 * 그래서 `TZ` 를 바꾸기 전에 `Intl.DateTimeFormat` 으로 이름을 확인하고 모르는 이름이면 `TZ` 를 건드리지 않고 던진다.
 * `Intl.DateTimeFormat` 은 대소문자를 가리지 않아 `asia/seoul` 도 받는다. 이름 확인만으로는 그 이름이 `TZ` 로도 풀리는지 알 수 없다.
 * 그래서 `TZ` 를 바꾼 뒤 실제 적용된 시간대(`new Intl.DateTimeFormat().resolvedOptions().timeZone`)가
 * 그 이름으로 만든 `Intl.DateTimeFormat` 의 시간대와 같은지도 확인한다. 다르면 `TZ` 를 처음 값으로 되돌리고 던진다.
 * macOS 에서는 `america/los_angeles` 로 로컬 시각이 맞게 계산되는데도 적용된 시간대 이름이 비어 나온다.
 * 환경마다 결과가 갈리지 않도록 대소문자까지 정확한 이름만 받는다.
 *
 * - `setTimeZone(zone)`: 시간대를 바꾸고 원래대로 되돌리는 함수를 돌려준다. 모르는 이름이나 적용되지 않는 이름이면 던진다.
 * - `withTimeZone(zone, run)`: 시간대를 바꾼 뒤 `run()` 을 기다려 결과를 돌려준다. `run` 이 던져도 되돌린다.
 *   모르는 이름이나 적용되지 않는 이름이면 `run` 을 부르지 않고 던진다.
 *   동기 `run` 도 받는다. 항상 Promise 를 돌려주므로 `await` 한다.
 */

function assertKnownTimeZone(zone: string): void {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: zone });
  } catch {
    throw new Error(`알 수 없는 시간대 이름이다: ${JSON.stringify(zone)}`);
  }
}

export function setTimeZone(zone: string): () => void {
  assertKnownTimeZone(zone);
  const original = process.env.TZ;
  const restore = () => {
    if (original === undefined) delete process.env.TZ;
    else process.env.TZ = original;
  };
  process.env.TZ = zone;
  const applied = new Intl.DateTimeFormat().resolvedOptions().timeZone;
  const expected = new Intl.DateTimeFormat("en-US", { timeZone: zone }).resolvedOptions().timeZone;
  if (applied !== expected) {
    restore();
    throw new Error(
      `TZ 를 ${JSON.stringify(zone)} 로 바꿨지만 적용된 시간대가 다르다: 적용된 시간대 ${JSON.stringify(applied)}, 기대한 시간대 ${JSON.stringify(expected)}. ` +
        "시간대 이름을 대소문자까지 정확히 쓴다",
    );
  }
  return restore;
}

export async function withTimeZone<T>(zone: string, run: () => T | Promise<T>): Promise<T> {
  const restore = setTimeZone(zone);
  try {
    return await run();
  } finally {
    restore();
  }
}
