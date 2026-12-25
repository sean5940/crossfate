/** 택일 결과를 가족에게 보낼 글이다. */
import type { DateKey, TaekilPurpose } from "@crossfate/engines/date-tools";

import type { DateToolScreenCopy } from "@/content/date-tools";

import { dateWords, lunarText } from "./messages";

/**
 * 보내도 되는 값만 받는다. 고른 날의 일진·일간과의 관계·까닭 글에는 태어난 날의 글자가 드러난다.
 * 그래서 이 함수는 그 값을 읽지 않는다.
 */
export interface SharedPick {
  date: DateKey;
  lunar: { month: number; day: number; leap: boolean };
  sonFree: boolean;
}

export function taekilShareText(
  copy: DateToolScreenCopy,
  purpose: TaekilPurpose,
  picks: readonly SharedPick[],
): { title: string; text: string } {
  const lines = picks.map(({ date, lunar, sonFree }) =>
    [dateWords(copy.date, date).fullWeekday, lunarText(copy.date, lunar), ...(sonFree ? [copy.sonFree] : [])].join(" · "),
  );
  return { title: copy.taekil.shareTitle[purpose], text: [copy.taekil.shareText[purpose], ...lines].join("\n") };
}
