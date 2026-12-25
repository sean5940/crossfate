/** 인사말 쪽이 지금 어느 때인지 한국 날짜로 정한다. 배포 없이 1월 1일 0시에 글이 바뀐다. */
import type { CalendarDay } from "@/lib/bell/when";
import { lunarNewYear } from "@/server/bell/season";

const KST_MS = 9 * 3_600_000;

/** `seollal`(설 무렵)과 `off`(설 뒤)는 아직 돌려주지 않는다. 두 때의 화면을 만들 때 함께 켠다. */
export type GreetingSeason = "yearend" | "newyear" | "seollal" | "off";

export interface GreetingTime {
  season: GreetingSeason;
  /** 인사말이 맞이하는 해다. 12월에는 다음 해다. */
  year: number;
  /** 오늘이거나 앞으로 올 가장 가까운 설날이다. */
  seollal: CalendarDay;
}

export function greetingTime(now: Date): GreetingTime {
  const kst = new Date(now.getTime() + KST_MS);
  const year = kst.getUTCFullYear(), month = kst.getUTCMonth() + 1, day = kst.getUTCDate();
  const thisYear = lunarNewYear("korean", year);
  const passed = month > thisYear.month || (month === thisYear.month && day > thisYear.day);
  return {
    season: month === 12 ? "yearend" : "newyear",
    year: month === 12 ? year + 1 : year,
    seollal: passed ? lunarNewYear("korean", year + 1) : thisYear,
  };
}
