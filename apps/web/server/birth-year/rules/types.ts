/** 나라마다 다른 셈법이다. 언어마다 이 꼴의 파일 하나를 둔다. */
import type { CivilDate, LunarCalendar } from "@crossfate/engines/birth-year";

import type { BirthYearCopy } from "../packs";

export type MilestoneKey = "school" | "adult" | "hwangap" | "chilsun" | "palsun" | "hundred";

export interface Holiday {
  key: "newYear" | "chuseok";
  date: CivilDate;
  /** 앞뒤로 이어 쉬는 첫날과 끝날이다. */
  from: CivilDate;
  to: CivilDate;
  substitute: CivilDate | null;
}

/** 해별 쪽의 병풍 한 폭이다. 이름과 덧글은 그 언어 문구 파일의 `ageYear.screen` 에서 찾는다. */
export interface LifeStep {
  key: "school" | "adult" | "hwangap" | "chilsun" | "palsun" | "misu" | "hundred";
  year: number;
  name: keyof BirthYearCopy["ageYear"]["screen"]["names"];
  note: keyof BirthYearCopy["ageYear"]["screen"]["notes"];
  /** 덧글에 넣는 해다. */
  noteYear?: number;
}

/** 나라가 해를 정해 둔 일이다. 글은 문구 파일의 `ageYear.care` 에 있다. */
export interface CareItem {
  key: "checkup" | "pension";
  text: keyof BirthYearCopy["ageYear"]["care"]["texts"];
  vars: Readonly<Record<string, string | number>>;
}

export interface BirthYearRules {
  /** 태어난 해와 지금을 뺀 병풍 여섯 폭이다. 이른 해부터 온다. */
  lifeOf(birthYear: number): readonly LifeStep[];
  careOf(birthYear: number, thisYear: number): readonly CareItem[];
  /** 설날과 띠 경계를 재는 달력이다. */
  calendar: LunarCalendar;
  /** 오늘 날짜와 입춘 시각을 읽는 시간대다. UTC 와의 차이를 분으로 적는다. */
  offsetMinutes: number;
  /** 그해에 맞는 일과 그 일을 맞는 사람의 태어난 해다. 젊은 쪽부터 온다. */
  milestonesIn(year: number): readonly { key: MilestoneKey; birthYear: number }[];
  holidaysIn(year: number): readonly Holiday[];
}
