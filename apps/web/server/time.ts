/**
 * 시각 읽기·쓰기 모듈이다 (ADR-0001 6절 `Clock`·`parseIsoWithOffset`·`formatKst`).
 *
 * 읽을 때는 오프셋이 든 ISO 8601 꼴만 받는다. 오프셋 없는 값을 `new Date` 에 맡기면 실행 환경의
 * 시간대로 읽혀 서버마다 다른 순간이 된다. 쓸 때도 `getHours` 같은 로컬 시간대 함수를 쓰지 않는다.
 */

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

const ISO_WITH_OFFSET =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{3}))?)?(?:Z|([+-])(\d{2}):(\d{2}))$/;

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/**
 * 'YYYY-MM-DDTHH:mm[:ss[.sss]](Z|±HH:MM)' 만 받는다.
 *
 * 날짜 문자열을 `new Date(raw)` 로 읽지 않는다. 2월 30일을 3월 2일로 굴려 읽는 엔진이 있어서
 * 범위를 직접 검사한다.
 */
export function parseIsoWithOffset(raw: string): Date {
  const match = ISO_WITH_OFFSET.exec(raw);
  if (!match) throw new IsoOffsetError(raw);

  const [, year, month, day, hour, minute, second, millis, sign, offsetHour, offsetMinute] = match;
  const hours = Number(hour);
  const minutes = Number(minute);
  const seconds = Number(second ?? 0);
  const offsetHours = Number(offsetHour ?? 0);
  const offsetMinutes = Number(offsetMinute ?? 0);
  if (hours > 23 || minutes > 59 || seconds > 59 || offsetHours > 23 || offsetMinutes > 59) {
    throw new IsoOffsetError(raw);
  }

  // 연 0~99 는 `Date.UTC` 가 1900년대로 읽으므로 `setUTCFullYear` 로 넣는다.
  const wallClock = new Date(0);
  wallClock.setUTCFullYear(Number(year), Number(month) - 1, Number(day));
  wallClock.setUTCHours(hours, minutes, seconds, Number(millis ?? 0));
  // 없는 달이나 그 달에 없는 날이면 날짜가 다음 달로 굴러가 입력과 달라진다.
  if (wallClock.getUTCMonth() !== Number(month) - 1 || wallClock.getUTCDate() !== Number(day)) {
    throw new IsoOffsetError(raw);
  }

  const offsetMs = (sign === "-" ? -1 : 1) * (offsetHours * 60 + offsetMinutes) * 60 * 1000;
  return new Date(wallClock.getTime() - offsetMs);
}

/** 'YYYY-MM-DDTHH:mm:ss+09:00' 꼴로 쓴다. 밀리초는 버린다. */
export function formatKst(date: Date): string {
  return `${new Date(date.getTime() + KST_OFFSET_MS).toISOString().slice(0, 19)}+09:00`;
}
