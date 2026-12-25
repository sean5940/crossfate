/**
 * 1월 1일부터 띠가 바뀐 뒤까지를 자처럼 펼친 날짜 띠다. 위 줄은 설날에, 아래 줄은 입춘 시각에 잘린다.
 * 상태가 없어 서버 화면과 브라우저 도구가 함께 쓴다.
 */
import type { CSSProperties, JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { clockText, dateText } from "@/lib/birth-year/text";
import { ribbonOf, type TurnDates } from "@/lib/birth-year/turns";
import { fillTemplate } from "@/lib/fill-template";

export interface RibbonCopy {
  newYearRow: string;
  ipchunRow: string;
  newYearCut: string;
  ipchunCut: string;
  pin: string;
  describe: string;
}

const BEFORE = "bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)";
const AFTER = "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)";

/** 가운데를 넘은 글은 오른쪽 끝을 자리에 맞춘다. 좁은 폭에서 글이 밖으로 밀리지 않는다. */
function anchored(at: number): CSSProperties {
  return at <= 50 ? { left: `${at}%` } : { right: `${(100 - at).toFixed(2)}%` };
}

function Row({
  title,
  at,
  cut,
  before,
  after,
}: {
  title: string;
  at: number;
  cut: string;
  before: string;
  after: string;
}) {
  return (
    <div>
      <p className={`${KR_LABEL} mb-1.5`}>{title}</p>
      <div className="flex h-14 border-2 border-(--kr-text)">
        <span
          className={`${KR_BODY} ${BEFORE} flex min-w-0 shrink-0 items-center justify-center border-r-2 border-(--kr-text) px-1 text-center font-bold`}
          style={{ width: `${at}%` }}
        >
          {before}
        </span>
        <span className={`${KR_BODY} ${AFTER} flex min-w-0 flex-1 items-center justify-center px-1 text-center font-bold`}>
          {after}
        </span>
      </div>
      <div className="relative h-7">
        <span
          className={`${KR_CAPTION} absolute top-1 font-bold whitespace-nowrap ${at <= 50 ? "border-l-2 pl-1.5" : "border-r-2 pr-1.5"} border-(--kr-text)`}
          style={anchored(at)}
        >
          {cut}
        </span>
      </div>
    </div>
  );
}

export function SignRibbon({
  locale,
  turn,
  before,
  after,
  copy,
  birthday = null,
  uxKey,
}: {
  locale: BirthYearLocale;
  turn: TurnDates;
  before: string;
  after: string;
  copy: RibbonCopy;
  /** 그해의 생일이다. 띠 밖의 날이면 표시하지 않는다. */
  birthday?: { month: number; day: number } | null;
  uxKey: string;
}): JSX.Element {
  const ribbon = ribbonOf(turn);
  const newYear = dateText(locale, turn.newYear);
  const ipchun = dateText(locale, turn.ipchun.date);
  const clock = clockText(locale, turn.ipchun);
  const pin = birthday === null ? null : ribbon.placeOf({ year: turn.year, ...birthday });
  return (
    <figure data-ux-key={uxKey} className="m-0">
      <figcaption className="sr-only">
        {fillTemplate(copy.describe, {
          year: turn.year,
          end: dateText(locale, ribbon.end),
          newYear,
          ipchun: `${ipchun} ${clock}`,
          before,
          after,
        })}
      </figcaption>
      <div aria-hidden="true" className={`relative ${pin === null ? "" : "pt-9"}`}>
        <Row
          title={copy.newYearRow}
          at={ribbon.newYearAt}
          cut={fillTemplate(copy.newYearCut, { date: newYear })}
          before={before}
          after={after}
        />
        <div className="mt-3">
          <Row
            title={copy.ipchunRow}
            at={ribbon.ipchunAt}
            cut={fillTemplate(copy.ipchunCut, { date: ipchun, clock })}
            before={before}
            after={after}
          />
        </div>
        <div className="relative mt-2 h-8 border-t border-(--kr-text-muted)">
          {ribbon.ticks.map(({ date, at }) => (
            <span
              key={date.month}
              className={`${KR_CAPTION} absolute top-0 border-l border-(--kr-text-muted) pt-1 pl-1 whitespace-nowrap text-(--kr-text-muted)`}
              style={{ left: `${at}%` }}
            >
              {dateText(locale, date)}
            </span>
          ))}
        </div>
        {pin === null || birthday === null ? null : (
          <span data-birthday-pin="" className="absolute top-0 bottom-8 w-[3px] bg-(--kr-text)" style={{ left: `${pin}%` }}>
            <span
              className={`${KR_CAPTION} absolute top-0 bg-(--kr-text) px-2 py-0.5 font-bold whitespace-nowrap text-(--kr-bg) ${pin <= 50 ? "left-0" : "right-0"}`}
            >
              {fillTemplate(copy.pin, { date: dateText(locale, birthday) })}
            </span>
          </span>
        )}
      </div>
    </figure>
  );
}
