/**
 * 인수 테스트의 기준 시각 C 와 시간 더하기 도우미다.
 *
 * C 는 열어보기 시험이 "지금"으로 삼는 시각이다. 2026-11-02 10:00 KST 이고 UTC 로는 01:00 이다.
 * 오프셋이 붙은 ISO 문자열로 만들어 실행 환경의 시간대와 상관없이 같은 시각이 된다.
 * `plus` 는 모든 단위를 밀리초로 바꿔 더하므로 로컬 시간대나 서머타임을 건너도 하루는 24시간이다.
 */

export const C = new Date("2026-11-02T10:00:00+09:00");

export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;

export interface TimeParts {
  days?: number;
  hours?: number;
  minutes?: number;
  seconds?: number;
  ms?: number;
}

/** `base` 에 일·시·분·초·밀리초를 더한 새 `Date` 를 돌려준다. `base` 는 고치지 않는다. 빼려면 음수를 준다. */
export function plus(base: Date, { days = 0, hours = 0, minutes = 0, seconds = 0, ms = 0 }: TimeParts = {}): Date {
  return new Date(base.getTime() + days * DAY_MS + hours * HOUR_MS + minutes * 60_000 + seconds * 1_000 + ms);
}
