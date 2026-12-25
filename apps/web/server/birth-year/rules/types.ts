/** 나라마다 다른 셈법과 날짜 적는 법이다. 언어마다 이 꼴의 파일 하나를 둔다. */
import type { CivilDate, LunarCalendar } from "@crossfate/engines/birth-year";

export type MilestoneKey = "school" | "adult" | "hwangap" | "chilsun" | "palsun" | "hundred";

export interface Holiday {
  key: "newYear" | "chuseok";
  date: CivilDate;
  /** 앞뒤로 이어 쉬는 첫날과 끝날이다. */
  from: CivilDate;
  to: CivilDate;
  substitute: CivilDate | null;
}

export interface BirthYearRules {
  /** 설날과 띠 경계를 재는 달력이다. */
  calendar: LunarCalendar;
  /** 오늘 날짜와 입춘 시각을 읽는 시간대다. UTC 와의 차이를 분으로 적는다. */
  offsetMinutes: number;
  /** 그해에 맞는 일과 그 일을 맞는 사람의 태어난 해다. 젊은 쪽부터 온다. */
  milestonesIn(year: number): readonly { key: MilestoneKey; birthYear: number }[];
  holidaysIn(year: number): readonly Holiday[];
}
