/** 인사말 쪽이 지금 어느 때인지 한국 날짜로 정한다. 배포 없이 0시에 글이 바뀐다. */
import type { CalendarDay } from "@/lib/bell/when";
import { lunarNewYear } from "@/server/bell/season";

import { NEWYEAR_TARGET_YEAR } from "./constants";

const DAY_MS = 86_400_000;
const KST_MS = 9 * 3_600_000;

/** 설 인사를 앞에 두는 때다. 설 이레 전부터 연휴가 끝나는 설 다음 날까지다. */
const SEOLLAL_DAYS = { before: 7, after: 1 } as const;

/** 차례대로 12월, 1월 1일부터, 설 무렵, 설 연휴 뒤부터 11월까지다. */
export type GreetingSeason = "yearend" | "newyear" | "seollal" | "off";

export interface GreetingTime {
  season: GreetingSeason;
  /** 인사말이 맞이하는 해다. 12월에는 다음 해다. */
  year: number;
  /** 화면에 적는 설날이다. 그해 설 연휴가 끝나면 다음 해 설날이다. */
  seollal: CalendarDay;
  /** 연하장으로 잇는지다. 카드에는 해가 적혀 있어 그 해의 인사철에만 잇는다. */
  card: boolean;
}

function seasonOf(month: number, daysToSeollal: number): GreetingSeason {
  if (month === 12) return "yearend";
  if (daysToSeollal > SEOLLAL_DAYS.before) return "newyear";
  return daysToSeollal >= -SEOLLAL_DAYS.after ? "seollal" : "off";
}

export function greetingTime(now: Date): GreetingTime {
  const kst = new Date(now.getTime() + KST_MS);
  const thisYear = kst.getUTCFullYear(), month = kst.getUTCMonth() + 1;
  const seollal = lunarNewYear("korean", thisYear);
  const today = Date.UTC(thisYear, month - 1, kst.getUTCDate());
  const season = seasonOf(month, (Date.UTC(thisYear, seollal.month - 1, seollal.day) - today) / DAY_MS);
  const year = season === "yearend" ? thisYear + 1 : thisYear;
  return {
    season,
    year,
    seollal: showsDecember(season) ? lunarNewYear("korean", thisYear + 1) : seollal,
    card: season !== "off" && year === NEWYEAR_TARGET_YEAR,
  };
}

/** 연말 글을 보이는 때다. 설 뒤에는 미리 찾아 두는 사람을 위해 모든 때의 글을 보인다. */
export function showsDecember(season: GreetingSeason): boolean {
  return season === "yearend" || season === "off";
}
