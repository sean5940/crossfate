/** 택일 결과를 가족에게 보낼 글이다. */
import type { DateKey, TaekilPurpose } from "@crossfate/engines/date-tools";

import { dateWords, lunarText, PURPOSES } from "./messages";

/**
 * 보내도 되는 값만 받는다. 고른 날의 일진·일간과의 관계·까닭 글에는 태어난 날의 글자가 드러난다.
 * 그래서 이 함수는 그 값을 읽지 않는다.
 */
export interface SharedPick {
  date: DateKey;
  lunar: { month: number; day: number; leap: boolean };
  sonFree: boolean;
}

export function taekilShareText(purpose: TaekilPurpose, picks: readonly SharedPick[]): { title: string; text: string } {
  const label = PURPOSES.find(({ value }) => value === purpose)?.label ?? "";
  const lines = picks.map(({ date, lunar, sonFree }) => {
    const { yearMonth, day, weekday } = dateWords(date);
    return [`${yearMonth} ${day}일 ${weekday}`, lunarText(lunar), ...(sonFree ? ["손 없는 날"] : [])].join(" · ");
  });
  return { title: `${label} 날 후보`, text: [`${label} 날로 골라 본 날이에요.`, ...lines].join("\n") };
}
