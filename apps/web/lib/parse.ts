/**
 * 입력 폼 파싱.
 *
 * 서버 액션에서 분리해 둔다. 액션 안에 두면 테스트가 Next 런타임을 띄워야
 * 하는데, 여기서 걸러야 할 것은 사용자가 넣는 값이지 프레임워크가 아니다.
 */

import { lunarCalendarOffset, lunarToSolar } from "@crossfate/engines";
import type { BirthInput, Gender, LunarCalendar } from "@crossfate/engines";
import { DEFAULT_LOCALE, type Locale } from "@crossfate/narrate";

import { lunarCalendarFor, parsePlace, type PlaceFields } from "./geo/place";
import { zoneOffsets } from "./geo/zone";

/** 출생지 값이 오지 않았을 때 쓰는 서울 기준값. 출생지 입력이 생기기 전에는 늘 이 값이었다. */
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

/** 잘못된 입력의 종류. 화면이 언어에 맞는 문장으로 바꿔 보여 준다. */
export type ParseError =
  | "badDate"
  | "noLeapMonth"
  | "badLunarDate"
  | "badTime"
  | "badPlace"
  | "underAge";

/** 오류가 난 입력 칸. 화면이 이 칸만 비우고 나머지 값은 남긴다. */
export type ErrorField = "date" | "time" | "place";

/**
 * 오류가 어느 칸 때문에 났는지 돌려준다.
 *
 * 윤달이 없는 해나 달력에 없는 음력 날짜도 고칠 곳은 날짜 칸이다.
 */
export function errorFieldOf(error: ParseError): ErrorField {
  if (error === "badTime") return "time";
  if (error === "badPlace") return "place";
  return "date";
}

/** 결과를 만들지 않는 나이. 개인정보 보호법 제22조의2 가 법정대리인 동의를 요구하는 나이다. */
export const MIN_AGE = 14;

/**
 * 만 나이가 기준에 못 미치면 `underAge` 를 돌려준다.
 *
 * 만 14세 미만의 정보는 법정대리인 동의와 확인 절차 없이 다루지 않기로 했다.
 * 저장하기 전에 걸러서 결과를 만들지 않는다. 날짜는 양력 `YYYY-MM-DD` 다.
 */
export function checkAge(date: string, today: Date = new Date()): ParseError | null {
  const [y, m, d] = date.split("-").map(Number);
  const ty = today.getUTCFullYear();
  const tm = today.getUTCMonth() + 1;
  const td = today.getUTCDate();
  const hadBirthday = tm > m! || (tm === m! && td >= d!);
  const age = ty - y! - (hadBirthday ? 0 : 1);
  return age < MIN_AGE ? "underAge" : null;
}

export type ParseResult =
  | { ok: true; input: BirthInput }
  | { ok: false; error: ParseError };

/** 폼에서 온 성별 값을 가려 받는다. 밝히지 않으면 그대로 둔다. */
export function parseGender(raw: string): Gender | undefined {
  return raw === "male" || raw === "female" ? raw : undefined;
}

/**
 * 음력으로 들어온 날짜를 양력으로 바꾼다.
 *
 * 엔진은 양력만 다룬다. 달력 변환을 여기서 끝내두면 계산하는 쪽이 달력을
 * 몰라도 된다. 한국·중국·베트남 음력은 날짜를 가르는 시간대가 달라서
 * `lunar` 로 어느 나라 달력인지 받는다.
 */
function toSolarDate(
  date: string,
  calendar: string,
  leap: boolean,
  lunar: LunarCalendar,
): string | null {
  if (calendar !== "lunar") return date;

  const [y, m, d] = date.split("-").map(Number);
  try {
    const solar = lunarToSolar(
      { year: y!, month: m!, day: d!, leap },
      lunarCalendarOffset(lunar, y!),
    );
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${solar.year}-${pad(solar.month)}-${pad(solar.day)}`;
  } catch {
    // 그 해에 없는 음력 날짜다. 윤달이 아닌데 윤달을 골랐거나, 없는 날이다.
    return null;
  }
}

/**
 * 폼 값 묶음을 계산 입력으로 바꾼다.
 *
 * 출생지를 받으면 그 도시 좌표를 쓰고 태어난 순간의 시차와 서머타임을 그곳
 * 시간대 이력에서 구한다. 출생지 값이 아예 없으면 서울 기준으로 계산한다.
 */
export function parseBirthFields(fields: {
  date: string;
  time: string;
  unknownTime: boolean;
  gender?: string;
  calendar?: string;
  leapMonth?: boolean;
  place?: PlaceFields;
  locale?: Locale;
}): ParseResult {
  const parsed = parseDate(fields.date);
  if (!parsed) return { ok: false, error: "badDate" };

  const hasPlace = Boolean(fields.place?.country || fields.place?.city);
  const place = hasPlace ? parsePlace(fields.place!) : null;
  if (hasPlace && !place) return { ok: false, error: "badPlace" };

  const calendar = fields.calendar === "lunar" ? "lunar" : "solar";
  const lunar = lunarCalendarFor(place?.place.country, fields.locale ?? DEFAULT_LOCALE);
  const date = toSolarDate(parsed, calendar, Boolean(fields.leapMonth), lunar);
  if (!date) {
    return { ok: false, error: fields.leapMonth ? "noLeapMonth" : "badLunarDate" };
  }

  let time: string | undefined;
  const raw = fields.time.trim();
  if (!fields.unknownTime && raw) {
    const t = parseTime(raw);
    if (!t) return { ok: false, error: "badTime" };
    time = t;
  }

  const gender = parseGender(fields.gender ?? "");
  const input: BirthInput = { date, ...(time ? { time } : {}), ...SEOUL };

  if (place) {
    const { offset, dst } = zoneOffsets(place.place.tz, date, time);
    input.lat = place.lat;
    input.lon = place.lon;
    input.tzOffsetMinutes = offset;
    if (dst) input.dstMinutes = dst;
    input.place = place.place;
  }
  if (gender) input.gender = gender;

  return { ok: true, input };
}
