/**
 * 입력 폼 파싱.
 *
 * 서버 액션에서 분리해 둔다. 액션 안에 두면 테스트가 Next 런타임을 띄워야
 * 하는데, 여기서 걸러야 할 것은 사용자가 넣는 값이지 프레임워크가 아니다.
 */

import { lunarCalendarOffset, lunarToSolar, solarToLunar } from "@crossfate/engines";
import type { BirthInput, LunarCalendar } from "@crossfate/engines";
import { DEFAULT_LOCALE, type Locale } from "@crossfate/narrate";

import { LEGACY_MIN_AGE } from "../server/age-gate/age-gate-config";
import { isUnderMinAge } from "../server/age-gate/age";
import { SEOUL, parseGender, parseTime } from "./birth-value";
import { lunarCalendarFor, parsePlace, type PlaceFields } from "./geo/place";
import { zoneOffsets } from "./geo/zone";

export { SEOUL, parseGender, parseTime };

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

/**
 * `19940315` 같은 입력을 `1994-03-15`로 바꾼다.
 *
 * 음력 2월에는 양력에 없는 29일과 30일이 있다. 음력이면 양력 달력으로 거르지 않는다.
 * 그해에 있는 날인지는 어느 나라 음력인지 아는 `toSolarDate` 가 본다.
 */
export function parseDate(raw: string, calendar: "solar" | "lunar" = "solar"): string | null {
  const parts = splitDateParts(raw);
  if (!parts) return null;

  const [y, m, d] = parts;

  if (y < 1900 || y > 2100) return null;
  if (m < 1 || m > 12) return null;
  if (d < 1 || d > 31) return null;

  if (calendar === "solar") {
    // 2월 30일 같은 값을 걸러낸다.
    const probe = new Date(Date.UTC(y, m - 1, d));
    if (probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null;
  }

  const pad = (n: number) => String(n).padStart(2, "0");
  return `${y}-${pad(m)}-${pad(d)}`;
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

/**
 * 이 에픽 전 기준(만 14세)으로 `underAge` 를 돌려준다.
 *
 * 서버 경로는 언어판별 기준 나이를 아는 `checkBirthAge` 를 쓰고 이 함수를 부르지 않는다.
 * 날짜는 양력 `YYYY-MM-DD` 다.
 */
export function checkAge(date: string, today: Date = new Date()): ParseError | null {
  return isUnderMinAge(date, LEGACY_MIN_AGE, today) ? "underAge" : null;
}

export type ParseResult =
  | { ok: true; input: BirthInput }
  | { ok: false; error: ParseError };

/**
 * 음력으로 들어온 날짜를 양력으로 바꾼다.
 *
 * 엔진은 양력만 다룬다. 달력 변환을 여기서 끝내두면 계산하는 쪽이 달력을
 * 몰라도 된다. 한국·중국·베트남 음력은 날짜를 가르는 시간대가 달라서
 * `lunar` 로 어느 나라 달력인지 받는다.
 */
function toSolarDate(
  date: string,
  leap: boolean,
  lunar: LunarCalendar,
): { ok: true; date: string } | { ok: false; error: ParseError } {
  const [y, m, d] = date.split("-").map(Number);
  const offset = lunarCalendarOffset(lunar, y!);

  let solar;
  try {
    solar = lunarToSolar({ year: y!, month: m!, day: d!, leap }, offset);
  } catch {
    // 그해에 없는 달이다. 윤달이 없는 달에 윤달을 고른 경우다.
    return { ok: false, error: leap ? "noLeapMonth" : "badLunarDate" };
  }
  // 엔진은 29일까지인 달의 30일을 다음 달 1일로 돌려준다. 되돌려 봐서 그날이 아니면 없는 날이다.
  if (solarToLunar(solar, offset).day !== d) return { ok: false, error: "badLunarDate" };

  const pad = (n: number) => String(n).padStart(2, "0");
  return { ok: true, date: `${solar.year}-${pad(solar.month)}-${pad(solar.day)}` };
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
  const calendar = fields.calendar === "lunar" ? "lunar" : "solar";
  const parsed = parseDate(fields.date, calendar);
  if (!parsed) return { ok: false, error: "badDate" };

  const hasPlace = Boolean(fields.place?.country || fields.place?.city);
  const place = hasPlace ? parsePlace(fields.place!) : null;
  if (hasPlace && !place) return { ok: false, error: "badPlace" };

  let date = parsed;
  if (calendar === "lunar") {
    const lunar = lunarCalendarFor(place?.place.country, fields.locale ?? DEFAULT_LOCALE);
    const solar = toSolarDate(parsed, Boolean(fields.leapMonth), lunar);
    if (!solar.ok) return solar;
    date = solar.date;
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
