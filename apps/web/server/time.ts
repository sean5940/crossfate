/**
 * 시각 읽기·쓰기 모듈이다 (ADR-0001 6절 `Clock`·`parseIsoWithOffset`·`formatKst`).
 *
 * 지금은 스텁이다. 시그니처와 반환 타입의 기본값만 둬서 다른 task 가 이 경로를 import 할 수 있게 한다.
 * `systemClock` 과 `IsoOffsetError` 는 실제 구현이고 나머지 두 함수의 몸체는 구현 task 가 채운다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

export interface Clock {
  now(): Date;
}

export const systemClock: Clock = { now: () => new Date() };

/** 오프셋이 없거나 꼴이 틀린 시각 문자열을 만났을 때 던진다. 받은 원문을 `raw` 에 담는다. */
export class IsoOffsetError extends Error {
  raw: string;

  constructor(raw: string) {
    super(`오프셋이 든 ISO 8601 시각이 아니다: ${raw}`);
    this.name = "IsoOffsetError";
    this.raw = raw;
  }
}

/** 'YYYY-MM-DDTHH:mm[:ss[.sss]](Z|±HH:MM)' 만 받는다. 구현 task 가 채운다. */
export function parseIsoWithOffset(raw: string): Date {
  return new Date(0);
}

/** 'YYYY-MM-DDTHH:mm:ss+09:00' 꼴로 쓴다. 구현 task 가 채운다. */
export function formatKst(date: Date): string {
  return "";
}
