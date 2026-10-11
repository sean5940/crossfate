/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 서버 시각을 읽고 쓰는 도구.
 *
 * `Clock` 은 현재 시각을 돌려주는 포트다. 시험은 가짜 `Clock` 을 넣어 시각을 고정한다.
 * `parseIsoWithOffset` 은 세 운영 스크립트의 시각 인자를 읽는 유일한 길이고
 * `formatKst` 는 출력 시각을 `+09:00` 한 꼴로 쓴다.
 *
 * 이 파일에서 `systemClock` 만 실제 구현이다. 나머지는 스텁이라 `parseIsoWithOffset`
 * 은 `new Date(0)` 을 `formatKst` 는 빈 문자열을 돌려주고 던지지 않는다.
 */

export interface Clock {
  now(): Date;
}

export const systemClock: Clock = { now: () => new Date() };

export class IsoOffsetError extends Error {
  raw: string;

  constructor(raw: string) {
    super(raw);
    this.name = "IsoOffsetError";
    this.raw = raw;
  }
}

/**
 * `YYYY-MM-DDTHH:mm[:ss[.sss]](Z|±HH:MM)` 꼴만 받는다. 오프셋이 없거나 꼴이 틀리면
 * `IsoOffsetError` 를 던져야 한다.
 */
export function parseIsoWithOffset(raw: string): Date {
  return new Date(0);
}

/** `YYYY-MM-DDTHH:mm:ss+09:00` 꼴로 쓴다. 실행 환경의 시간대와 상관없어야 한다. */
export function formatKst(date: Date): string {
  return "";
}
