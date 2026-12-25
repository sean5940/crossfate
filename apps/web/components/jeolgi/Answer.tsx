/** 맨 위의 큰 답이다. 다음 절기까지 남은 날과 드는 시각을 한 번에 말한다. */
import type { JSX } from "react";

import { KR_BODY, KR_DISPLAY } from "@/components/newyear/kr-ui";
import { ANSWER } from "@/content/jeolgi/ko";
import { fmt } from "@/i18n/format";
import { clockText } from "@/lib/birth-year/text";
import type { Term, TermNow } from "@/server/jeolgi/terms";

import { jeolgiKey, monthDay, termName, weekday } from "./parts";

/** 「오후 11시 10분에」. 자정을 갓 넘긴 시각은 자정에서 센다. */
function atText(term: Term): string {
  if (term.hour === 0) return fmt(ANSWER.pastMidnight, { minute: term.minute });
  return fmt(ANSWER.at, { clock: clockText("ko", term) });
}

/** 큰 글자 한 줄과 그 아래 글이다. */
export function answerLines(now: TermNow): { big: string; small: readonly string[] } {
  const { state, term, last, daysLeft, daysSince } = now;
  if (term === null) {
    const year = Number(last?.date.slice(0, 4));
    return { big: fmt(ANSWER.none, { year }), small: [fmt(ANSWER.noneNote, { year: year + 1 })] };
  }
  const name = termName(term.key);
  if (state === "tomorrow") return { big: fmt(ANSWER.tomorrow, { term: name }), small: [fmt(ANSWER.enters, { when: atText(term) })] };
  if (state === "today_before") return { big: fmt(ANSWER.today, { term: name }), small: [fmt(ANSWER.enters, { when: atText(term) })] };
  if (state === "today_after") return { big: fmt(ANSWER.today, { term: name }), small: [fmt(ANSWER.entered, { when: atText(term) })] };
  // 날짜 뒤에 바로 「자정」 이 오면 어느 날의 자정인지 헷갈려서 쉼표로 끊는다.
  const day = `${monthDay(term.date)} ${weekday(term.date)}${term.hour === 0 ? "," : ""}`;
  return {
    big: fmt(ANSWER.days, { term: name, n: daysLeft }),
    small: [
      fmt(ANSWER.enters, { when: `${day} ${atText(term)}` }),
      ...(last === null ? [] : [fmt(daysSince === 1 ? ANSWER.yesterday : ANSWER.since, { term: termName(last.key), n: daysSince })]),
    ],
  };
}

export function Answer({ now }: { now: TermNow }): JSX.Element {
  const { big, small } = answerLines(now);
  return (
    <div data-ux-key={jeolgiKey("answer")} data-state={now.state}>
      <p className={`${KR_DISPLAY} break-keep`}>{big}</p>
      {small.map((line) => (
        <p key={line} className={`${KR_BODY} mt-1 break-keep`}>
          {line}
        </p>
      ))}
    </div>
  );
}
