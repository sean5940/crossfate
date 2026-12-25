/** 넣은 생일로 다가올 잔칫날을 찾는다. 브라우저 안에서 셈하고 넣은 값을 어디에도 남기지 않는다. */
import { isCivilDate } from "@crossfate/engines/birth-year/age";
import { feastDay, holidayOn, lunarBirths, saturdaysAround, type FeastBirth, type LunarBirth } from "@crossfate/engines/birth-year/feasts";
import { FEAST_IDS, feastBirthYear, feastYear, type FeastId, type FeastRule } from "@crossfate/engines/birth-year/korean-life";

export interface FindInput {
  /** 두 자리나 네 자리 숫자다. */
  year: string;
  calendar: "solar" | "lunar" | "";
  month: string;
  day: string;
  /** 음력 11·12월생이 고른 양력 생일이다. */
  born: string;
}

export const EMPTY_FIND: FindInput = { year: "", calendar: "", month: "", day: "", born: "" };

export const FIRST_BIRTH_YEAR = 1930;
const SHOWN_NAMES = 3;

/** 육순은 환갑 바로 앞 해라 만 나이로 챙기면 환갑과 같은 해가 된다. 도구의 답에서는 뺀다. */
const FOUND_IDS = FEAST_IDS.filter((id) => id !== "yuksun");

export interface FeastWhen {
  /** 양력으로 그날이 드는 해다. 양력 날짜를 셈하지 못하면 음력 해다. */
  year: number;
  /** 생일을 다 넣었을 때만 있다. */
  date: string | null;
  clamped: boolean;
  saturdays: { before: string; after: string } | null;
  holiday: "seollal" | "chuseok" | null;
}

export type FeastStatus = "now" | "passed" | "next" | "fullNow" | "fullNext";

export interface FoundFeast {
  id: FeastId;
  custom: FeastWhen;
  /** 만 나이로 챙길 때 해가 달라지는 이름에만 있다. */
  full: FeastWhen | null;
  status: FeastStatus | null;
  /** 음력 생일이라 두 셈법의 양력 해가 하나 차이가 아니다. */
  crosses: boolean;
}

export type FindError = "early" | "late" | "noSolar" | "noLunar";

export type Found =
  | { kind: "empty" }
  | { kind: "error"; error: FindError; year: number }
  | { kind: "ask"; year: number; births: readonly LunarBirth[] }
  | {
      kind: "feasts";
      year: number;
      /** 두 자리로 넣은 해를 네 자리로 읽었는가. */
      short: boolean;
      /** 달과 날은 골랐는데 양력인지 음력인지 고르지 않았는가. */
      needsCalendar: boolean;
      /** 양력 해와 음력 해가 다른 사람의 양력 생일이다. */
      born: string | null;
      /** 되물은 양력 생일이다. 잘못 골랐을 때 다시 고를 수 있게 답과 함께 남긴다. */
      births: readonly LunarBirth[];
      feasts: readonly FoundFeast[];
    };

export function firstBirthYear(thisYear: number): number {
  // 백수를 지난 해에 태어난 분에게는 찾아 드릴 이름이 없다.
  return Math.max(FIRST_BIRTH_YEAR, feastBirthYear(thisYear, "baeksu", "custom") ?? 0);
}

/** 아직 다 넣지 않은 해는 null 이다. 「19」 와 「20」 은 네 자리의 앞머리일 수 있어 기다린다. */
function readYear(text: string, thisYear: number): { year: number; short: boolean } | null {
  if (/^\d{4}$/.test(text)) return { year: Number(text), short: false };
  if (!/^\d{2}$/.test(text) || Number(text) <= thisYear % 100) return null;
  return { year: 1900 + Number(text), short: true };
}

const yearOf = (date: string): number => Number(date.slice(0, 4));

function whenOf(birthYear: number, birth: FeastBirth | null, id: FeastId, rule: FeastRule): FeastWhen | null {
  const year = feastYear(birthYear, id, rule);
  if (year === null) return null;
  const day = birth === null ? null : feastDay(birth, id, rule);
  if (day === null) return { year, date: null, clamped: false, saturdays: null, holiday: null };
  return { year: yearOf(day.date), ...day, saturdays: saturdaysAround(day.date), holiday: holidayOn(day.date) };
}

const isPast = ({ year, date }: FeastWhen, today: string): boolean => (date === null ? year < yearOf(today) : date < today);

function statusOf(custom: FeastWhen, full: FeastWhen | null, today: string): FeastStatus | null {
  const thisYear = yearOf(today);
  if (!isPast(custom, today)) return custom.year === thisYear ? "now" : custom.year === thisYear + 1 ? "next" : null;
  if (full !== null && !isPast(full, today)) {
    if (full.year === thisYear) return "fullNow";
    // 올해 이미 지난 이름은 지났다는 말이 먼저다.
    if (custom.year < thisYear && full.year === thisYear + 1) return "fullNext";
  }
  return custom.year === thisYear || full?.year === thisYear ? "passed" : null;
}

function feastsOf(birthYear: number, birth: FeastBirth | null, today: string): readonly FoundFeast[] {
  const thisYear = yearOf(today);
  return FOUND_IDS.flatMap((id): FoundFeast[] => {
    const custom = whenOf(birthYear, birth, id, "custom");
    if (custom === null) return [];
    const later = whenOf(birthYear, birth, id, "full");
    const full = later === null || (later.year === custom.year && later.date === custom.date) ? null : later;
    if (Math.max(custom.year, full?.year ?? 0) < thisYear) return [];
    return [{ id, custom, full, status: statusOf(custom, full, today), crosses: birth?.calendar === "lunar" && full !== null && full.year - custom.year !== 1 }];
  }).slice(0, SHOWN_NAMES);
}

export function findFeasts(input: FindInput, today: string): Found {
  const thisYear = yearOf(today);
  const read = readYear(input.year, thisYear);
  if (read === null) return { kind: "empty" };
  const { year, short } = read;
  if (year < firstBirthYear(thisYear)) return { kind: "error", error: "early", year };
  if (year > thisYear) return { kind: "error", error: "late", year };

  const [month, day] = [Number(input.month), Number(input.day)];
  const hasDay = month > 0 && day > 0;
  const found = (birthYear: number, birth: FeastBirth | null, born: string | null = null, asked: readonly LunarBirth[] = []): Found => ({
    kind: "feasts",
    year,
    short,
    needsCalendar: hasDay && input.calendar === "",
    born,
    births: asked,
    feasts: feastsOf(birthYear, birth, today),
  });
  if (!hasDay || input.calendar === "") return found(year, null);

  if (input.calendar === "solar") {
    if (!isCivilDate({ year, month, day })) return { kind: "error", error: "noSolar", year };
    return found(year, { calendar: "solar", year, month, day });
  }
  const births = lunarBirths(year, month, day);
  const picked = births.length === 1 ? births[0] : births.find(({ solar }) => solar === input.born);
  if (picked === undefined) return births.length === 0 ? { kind: "error", error: "noLunar", year } : { kind: "ask", year, births };
  const { lunarYear, solar } = picked;
  return found(lunarYear, { calendar: "lunar", year: lunarYear, month, day }, yearOf(solar) === lunarYear ? null : solar, births.length > 1 ? births : []);
}

/** 형제에게 보낼 글이 말할 날이다. 세는나이로 챙기는 날이 지났으면 만 나이로 챙기는 날이다. */
export function nextWhen({ custom, full }: FoundFeast, today: string): { when: FeastWhen; rule: FeastRule } | null {
  if (!isPast(custom, today)) return { when: custom, rule: "custom" };
  return full !== null && !isPast(full, today) ? { when: full, rule: "full" } : null;
}
