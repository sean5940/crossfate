/**
 * 두 사람 칸의 검사다. 첫 묶음에 들어가므로 엔진에서는 타입만 가져온다.
 * 생일은 이 브라우저 밖으로 나가지 않아서 서버의 `parseBirthFields` 가 하던 검사를 여기서 마친다.
 */
import type { BirthInput } from "@crossfate/engines";
import type { DateKey } from "@crossfate/engines/date-tools";
import type { Locale } from "@crossfate/narrate";

import { parseTime } from "@/lib/birth-value";
import { checkBirthDraft } from "@/lib/date-tools/birth";
import { lunarCalendarFor } from "@/lib/geo/place";
import { formatBirthDate } from "@/lib/inputFormat";
import type { toSolarDate } from "@/lib/lunar-birth";
import { isUnderMinAge } from "@/server/age-gate/age";

export type PairCalendar = "solar" | "lunar" | "leap";

/** 한 사람 칸의 값 그대로다. */
export interface PairBirthDraft {
  date: string;
  calendar: PairCalendar;
  time: string;
  country: string;
  /** `나라|도시 아이디|이름|위도|경도|시간대` 다. 비어 있으면 그 나라에서 가장 큰 도시로 셈한다. */
  place: string;
}

export type PairDateError = "empty" | "shape" | "noDay" | "future" | "tooEarly" | "noLunar" | "noLeap" | "underAge";

export interface PairErrors {
  date?: PairDateError;
  time?: true;
}

export const emptyPairBirth = ({ country, place }: Pick<PairBirthDraft, "country" | "place">): PairBirthDraft => ({
  date: "",
  calendar: "solar",
  time: "",
  country,
  place,
});

/** 서버의 `/birth` 가 받는 첫해다. */
const FIRST_YEAR = 1900;

export interface PairInputRules {
  /** 태어난 나라가 음력을 쓰지 않으면 이 언어의 음력으로 센다. */
  locale: Locale;
  /** 오늘 날짜다(`YYYY-MM-DD`, 한국 시각). */
  today: DateKey;
  now: Date;
  /** 기준 나이다. 나이를 보지 않는 언어는 null 이다. */
  minAge: number | null;
}

type LunarEngine = { toSolarDate: typeof toSolarDate };

interface DateParts {
  year: string;
  month: string;
  day: string;
}

function partsOf(raw: string): DateParts | null {
  const [, year, month, day] = /^(\d{4})\.(\d{2})\.(\d{2})$/.exec(formatBirthDate(raw)) ?? [];
  return year === undefined || month === undefined || day === undefined ? null : { year, month, day };
}

/** 있을 수 있는 날짜가 다 찼는지다. 다음 칸으로 넘어갈 때를 고르는 데만 쓴다. */
export function isCompleteBirthDate(raw: string): boolean {
  const parts = partsOf(raw);
  return parts !== null && Number(parts.year) >= FIRST_YEAR && between(parts.month, 12) && between(parts.day, 31);
}

const between = (value: string, max: number): boolean => Number(value) >= 1 && Number(value) <= max;

/** 음력 날짜를 태어난 나라의 달력으로 읽어 양력으로 바꾼다. 못 바꾸면 까닭이 나온다. */
function solarParts(engine: LunarEngine, { year, month, day }: DateParts, { calendar, country }: PairBirthDraft, { today, locale }: PairInputRules): DateParts | PairDateError {
  if (!between(month, 12) || !between(day, 30)) return "noDay";
  if (Number(year) > Number(today.slice(0, 4))) return "future";
  const leap = calendar === "leap";
  const solar = engine.toSolarDate(`${year}-${month}-${day}`, leap, lunarCalendarFor(country, locale));
  if (!solar.ok) return leap ? "noLeap" : "noLunar";
  const [y = "", m = "", d = ""] = solar.date.split("-");
  return { year: y, month: m, day: d };
}

/** 음력을 고른 사람이 있으면 `engine` 이 있어야 한다. */
export function checkPairBirth(
  draft: PairBirthDraft,
  rules: PairInputRules,
  engine: LunarEngine | null,
): { ok: true; input: BirthInput } | { ok: false; errors: PairErrors } {
  const { today, now, minAge } = rules;
  const time = draft.time.trim() !== "" && parseTime(draft.time) === null ? ({ time: true } as const) : {};
  const fail = (date: PairDateError) => ({ ok: false, errors: { date, ...time } }) as const;

  if (draft.date.trim() === "") return fail("empty");
  const parts = partsOf(draft.date);
  if (parts === null) return fail("shape");
  if (Number(parts.year) < FIRST_YEAR) return fail("tooEarly");

  let solar: DateParts | PairDateError = parts;
  if (draft.calendar !== "solar") {
    if (engine === null) throw new Error("음력을 바꿀 계산 묶음이 없다");
    solar = solarParts(engine, parts, draft, rules);
  }
  if (typeof solar === "string") return fail(solar);

  const checked = checkBirthDraft({ ...solar, time: draft.time, place: draft.place, gender: "" }, today);
  if (!checked.ok) return fail(checked.error === "future" ? "future" : "noDay");
  if (isUnderMinAge(checked.input.date, minAge, now)) return fail("underAge");
  return "time" in time ? { ok: false, errors: time } : { ok: true, input: checked.input };
}
