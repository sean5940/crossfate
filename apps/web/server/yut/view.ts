/** 윷놀이 쪽의 때다. 요청한 순간의 한국 날짜로 「언제 노나」 의 첫 줄과 이어지는 쪽을 고른다. */
import { lunarDayInSolar } from "@crossfate/engines/birth-year";
import { dayNumberOf, weekdayOf, type CivilDate } from "@crossfate/engines/birth-year/age";

import { YUT_COPY } from "@/content/yut";
import { fmt } from "@/i18n/format";
import { yearClock } from "@/server/birth-year/clock";
import { KO_RULES } from "@/server/birth-year/rules/ko";

export type YutStage = "seollal" | "daeboreum" | "rest";

export type YutLinkKey = keyof (typeof YUT_COPY)["more"]["labels"];

export interface YutSeason {
  stage: YutStage;
  line: string;
  links: readonly YutLinkKey[];
}

const LINKS: Readonly<Record<YutStage, readonly YutLinkKey[]>> = {
  seollal: ["seollal", "sang", "greetings"],
  daeboreum: ["daeboreum", "jeolgi", "ddi"],
  rest: ["jeolgi", "lunar", "calendar"],
};

const seollalOf = (year: number): CivilDate => lunarDayInSolar(year, 1, 1);

function stageAt(today: CivilDate): { stage: YutStage; date: CivilDate } {
  const now = dayNumberOf(today);
  const seollal = seollalOf(today.year);
  const daeboreum = lunarDayInSolar(today.year, 1, 15);
  if (now <= dayNumberOf(seollal) + 1) return { stage: "seollal", date: seollal };
  if (now <= dayNumberOf(daeboreum)) return { stage: "daeboreum", date: daeboreum };
  return { stage: today.month === 12 ? "seollal" : "rest", date: seollalOf(today.year + 1) };
}

export function yutSeason(now: Date): YutSeason {
  const { stage, date } = stageAt(yearClock(now, KO_RULES.offsetMinutes).today);
  const { lines, weekdays } = YUT_COPY.season;
  return { stage, line: fmt(lines[stage], { ...date, weekday: weekdays[weekdayOf(date)] ?? "" }), links: LINKS[stage] };
}
