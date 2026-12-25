/** 넣은 글자에서 답을 만든다. 순수 함수라 브라우저와 서버가 같은 답을 그린다. */
import { ANSWER } from "@/content/ganji/ko";
import { fillTemplate } from "@/lib/fill-template";

import { ganjiIndex, ganjiName, SEOLLAL_FROM } from "./year";

export interface GanjiAnswer {
  /** 답할 수 없으면 null 이다. */
  index: number | null;
  note: string;
  /** 화면 낭독기에 알리는 글이다. */
  spoken: string;
}

/** 입력칸에는 숫자 네 자리까지만 남긴다. */
export const yearDigits = (text: string): string => text.replace(/\D/g, "").slice(0, 4);

/** `seollal` 은 1940년부터 해마다의 설날이고 `207` 이 2월 7일이다. 그 밖의 해에는 날짜를 말하지 않는다. */
export function answerFor(text: string, seollal: readonly number[]): GanjiAnswer {
  if (text === "") return { index: null, note: ANSWER.empty, spoken: ANSWER.empty };
  const year = Number(text);
  if (year === 0) return { index: null, note: ANSWER.out, spoken: ANSWER.out };
  const index = ganjiIndex(year);
  const day = seollal[year - SEOLLAL_FROM];
  const note =
    day === undefined
      ? ANSWER.noDate
      : fillTemplate(ANSWER.seollal, { month: Math.floor(day / 100), day: day % 100, before: ganjiName(ganjiIndex(year - 1)) });
  return { index, note, spoken: fillTemplate(ANSWER.spoken, { year, name: ganjiName(index), n: index + 1, note }) };
}
