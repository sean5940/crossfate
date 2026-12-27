/** 넣은 년·월·일을 음력으로도 양력으로도 읽는다. 넣는 도중의 값은 틀렸다고 하지 않는다. */
import { CONVERT_RANGE, readBothWays, type LunarDate, type LunarDay } from "@crossfate/engines/anniversary";

import { BUDDHIST_OFFSET, westernYear } from "@/lib/inputFormat";

import { lunarDayError, type LunarDayError } from "./family";
import { CHUSEOK } from "./years";

export interface DateInput {
  year: string;
  month: string;
  day: string;
  /** 해를 비웠을 때만 묻는다. */
  leap: boolean;
}

export const EMPTY_INPUT: DateInput = { year: "", month: "", day: "", leap: false };

/** 불기로만 읽히는 해다. 서기로 보면 너무 뒤의 해라 「2593년까지」 라고 거꾸로 답하게 된다. */
const [BUDDHIST_FIRST, BUDDHIST_LAST] = [2101, 2442];

/** 화면에 넣은 해를 서기로 바꾼다. `westernYear` 는 받는 범위 안의 해만 바꾸므로 태국어에서는 그보다 앞선 불기도 마저 바꾼다. */
export function lunarInputYear(raw: string, locale: string): string {
  const year = Number(raw);
  return locale === "th" && year >= BUDDHIST_FIRST && year <= BUDDHIST_LAST ? String(year - BUDDHIST_OFFSET) : westernYear(raw, locale);
}

/** 달과 날은 넣었는데 해가 덜 찼다. 치는 도중일 수 있어 틀렸다고 할지는 화면이 초점을 보고 정한다. */
export function isShortYear({ year, month, day }: DateInput): boolean {
  return year !== "" && year.length < 4 && Number(month) > 0 && Number(day) > 0;
}

export type Way = "lunar" | "leap" | "solar";

/** `day` 는 그 줄을 골랐을 때 10년치로 볼 음력 날짜다. `chinese` 는 대만도 쓰는 중국식 음력의 답이고 한국과 같으면 null 이다. */
export type Answer =
  | { way: "lunar" | "leap"; solar: string; chinese: string | null; day: LunarDay }
  | { way: "solar"; lunar: LunarDate; chinese: LunarDate | null; day: LunarDay };

export type InputError = LunarDayError | "early" | "late" | "length";

export type Reading =
  /** 비었거나 넣는 중이다. */
  | { kind: "waiting" }
  | { kind: "error"; error: InputError; length: number }
  /** 해를 비웠다. 음력으로 본다. */
  | { kind: "yearly"; day: LunarDay }
  /** `length` 는 음력 그달에 없는 날이라 양력으로만 답할 때의 그달 날수다. */
  | { kind: "answers"; answers: readonly Answer[]; length: number | null };

export function readInput({ year, month, day, leap }: DateInput): Reading {
  const [m, d] = [Number(month), Number(day)];
  if (m === 0 || d === 0 || (year !== "" && year.length < 4)) return { kind: "waiting" };
  const fail = (error: InputError, length = 0): Reading => ({ kind: "error", error, length });
  if (year === "") {
    const error = lunarDayError({ month: m, day: d, leap });
    return error === null ? { kind: "yearly", day: { month: m, day: d, leap } } : fail(error);
  }
  if (m > 12 || d > 31) return fail("parts");
  const y = Number(year);
  if (y < CONVERT_RANGE.firstYear) return fail("early");
  if (y > CONVERT_RANGE.lastYear) return fail("late");

  const { fromLunar, fromLeap, fromSolar, lunarLength, chinese } = readBothWays({ year: y, month: m, day: d });
  const answers: Answer[] = [
    ...(fromLunar === null ? [] : [{ way: "lunar" as const, solar: fromLunar, chinese: chinese.fromLunar, day: { month: m, day: d, leap: false } }]),
    ...(fromLeap === null ? [] : [{ way: "leap" as const, solar: fromLeap, chinese: chinese.fromLeap, day: { month: m, day: d, leap: true } }]),
    ...(fromSolar === null
      ? []
      : [{ way: "solar" as const, lunar: fromSolar, chinese: chinese.fromSolar, day: { month: fromSolar.month, day: fromSolar.day, leap: fromSolar.leap } }]),
  ];
  const missing = lunarLength !== null && d > lunarLength ? lunarLength : null;
  if (answers.length > 0) return { kind: "answers", answers, length: d === 30 ? missing : null };
  if (missing !== null) return d > 30 ? fail("day31") : fail("length", missing);
  return fail(y === CONVERT_RANGE.firstYear ? "early" : "late");
}

/** 10년치로 볼 음력 날짜다. 고른 줄이 없으면 맨 위 줄이고 답이 없으면 추석이다. */
export function shownDay(reading: Reading, way: Way): { day: LunarDay; chosen: boolean } {
  if (reading.kind === "yearly") return { day: reading.day, chosen: true };
  if (reading.kind !== "answers") return { day: CHUSEOK, chosen: false };
  const answer = reading.answers.find((one) => one.way === way) ?? reading.answers[0];
  return answer === undefined ? { day: CHUSEOK, chosen: false } : { day: answer.day, chosen: true };
}
