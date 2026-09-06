/**
 * 입력 폼 파싱.
 *
 * 서버 액션에서 분리해 둔다. 액션 안에 두면 테스트가 Next 런타임을 띄워야
 * 하는데, 여기서 걸러야 할 것은 사용자가 넣는 값이지 프레임워크가 아니다.
 */

import { lunarToSolar } from "@crossfate/engines";
import type { BirthInput, Gender } from "@crossfate/engines";

/** 서울 기준값. 출생지를 세밀하게 받지 않는 대신 시간대만 맞춘다. */
export const SEOUL = { lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 };

/**
 * 연월일 세 조각을 꺼낸다.
 *
 * 안내는 여덟 자리로 하지만 다른 데서 복사해 붙이는 사람이 있다.
 * `1994. 3. 15.`처럼 한 자리 월일에 구분자가 붙은 형태도 받는다.
 */
function splitDateParts(raw: string): [number, number, number] | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 8) {
    return [
      Number(digits.slice(0, 4)),
      Number(digits.slice(4, 6)),
      Number(digits.slice(6, 8)),
    ];
  }

  const parts = raw.split(/\D+/).filter(Boolean);
  if (parts.length === 3 && parts[0]!.length === 4) {
    return [Number(parts[0]), Number(parts[1]), Number(parts[2])];
  }

  return null;
}

/** `19940315` 같은 입력을 `1994-03-15`로 바꾼다. */
export function parseDate(raw: string): string | null {
  const parts = splitDateParts(raw);
  if (!parts) return null;

  const [y, m, d] = parts;

  if (y < 1900 || y > 2100) return null;
  if (m < 1 || m > 12) return null;
  if (d < 1 || d > 31) return null;

  // 2월 30일 같은 값을 걸러낸다.
  const probe = new Date(Date.UTC(y, m - 1, d));
  if (probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** `0930` 같은 네 자리를 `09:30`으로 바꾼다. */
export function parseTime(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 4) return null;

  const h = Number(digits.slice(0, 2));
  const min = Number(digits.slice(2, 4));
  if (h > 23 || min > 59) return null;

  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export type ParseResult =
  | { ok: true; input: BirthInput }
  | { ok: false; error: string };

/** 폼에서 온 성별 값을 가려 받는다. 밝히지 않으면 그대로 둔다. */
export function parseGender(raw: string): Gender | undefined {
  return raw === "male" || raw === "female" ? raw : undefined;
}

/**
 * 음력으로 들어온 날짜를 양력으로 바꾼다.
 *
 * 엔진은 양력만 다룬다. 달력 변환을 여기서 끝내두면 계산하는 쪽이 달력을
 * 몰라도 된다.
 */
function toSolarDate(date: string, calendar: string, leap: boolean): string | null {
  if (calendar !== "lunar") return date;

  const [y, m, d] = date.split("-").map(Number);
  try {
    const solar = lunarToSolar({
      year: y!,
      month: m!,
      day: d!,
      leap,
    });
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${solar.year}-${pad(solar.month)}-${pad(solar.day)}`;
  } catch {
    // 그 해에 없는 음력 날짜다. 윤달이 아닌데 윤달을 골랐거나, 없는 날이다.
    return null;
  }
}

/** 폼 값 묶음을 계산 입력으로 바꾼다. */
export function parseBirthFields(fields: {
  date: string;
  time: string;
  unknownTime: boolean;
  gender?: string;
  calendar?: string;
  leapMonth?: boolean;
}): ParseResult {
  const parsed = parseDate(fields.date);
  if (!parsed) {
    return { ok: false, error: "생년월일을 숫자 여덟 자리로 정확히 입력해 주세요." };
  }

  const calendar = fields.calendar === "lunar" ? "lunar" : "solar";
  const date = toSolarDate(parsed, calendar, Boolean(fields.leapMonth));
  if (!date) {
    return {
      ok: false,
      error: fields.leapMonth
        ? "그 해에는 그 달에 윤달이 없습니다. 윤달 선택을 풀고 다시 시도해 주세요."
        : "음력 달력에 없는 날짜입니다. 날짜를 다시 확인해 주세요.",
    };
  }

  const gender = parseGender(fields.gender ?? "");
  const base = { date, ...SEOUL, ...(gender ? { gender } : {}) };

  const raw = fields.time.trim();
  if (fields.unknownTime || !raw) {
    return { ok: true, input: base };
  }

  const time = parseTime(raw);
  if (!time) {
    return { ok: false, error: "태어난 시간을 24시간제 네 자리로 입력해 주세요." };
  }

  return { ok: true, input: { ...base, time } };
}
