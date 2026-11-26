/**
 * `navigator.vibrate` 를 기록용 대역으로 바꾼다 (ADR-0050 6절). `calls` 는 부른 차례대로 받은 패턴이고 숫자 하나는 `[숫자]` 로 접는다.
 * `restore()` 가 앞 값(없었으면 없는 채로)을 되돌린다. 진동을 못 쓰는 기기를 만들 때는 이 대역을 놓지 않는다.
 *
 * `apps/web/test-support/omikuji.ts` 는 이 시험 소유 경로가 아니라서 도우미를 여기 둔다.
 */
export function stubVibrate(): { calls: number[][]; restore(): void } {
  const calls: number[][] = [];
  const target = navigator as unknown as { vibrate?: unknown };
  const had = Object.prototype.hasOwnProperty.call(navigator, "vibrate");
  const before = target.vibrate;
  Object.defineProperty(navigator, "vibrate", {
    configurable: true,
    writable: true,
    value: (pattern: number | number[]): boolean => {
      calls.push(Array.isArray(pattern) ? [...pattern] : [pattern]);
      return true;
    },
  });
  return {
    calls,
    restore() {
      if (had) Object.defineProperty(navigator, "vibrate", { configurable: true, writable: true, value: before });
      else delete target.vibrate;
    },
  };
}
