/** 스물네 절기를 이은 조각보다. 조각마다 아래의 그 절기 글로 간다. 색은 철이 가른다. */
import type { CSSProperties, JSX } from "react";

import type { TermKey } from "@/content/calendar";
import { QUILT } from "@/content/jeolgi/ko";
import { fmt } from "@/i18n/format";
import type { Term, YearTerms } from "@/server/jeolgi/terms";

import { jeolgiKey, monthDay, termName } from "./parts";

const WINTER = "bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)";
const SPRING = "bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)";
const SUMMER = "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil-raised)";
const AUTUMN = "bg-(--kr-chija-mid) dark:bg-(--kr-ink-muted)";

/** 철은 입춘·입하·입추·입동에 바뀐다. */
const SEASON: Readonly<Record<TermKey, string>> = {
  sohan: WINTER,
  daehan: WINTER,
  ipchun: SPRING,
  usu: SPRING,
  gyeongchip: SPRING,
  chunbun: SPRING,
  cheongmyeong: SPRING,
  gogu: SPRING,
  ipha: SUMMER,
  soman: SUMMER,
  mangjong: SUMMER,
  haji: SUMMER,
  soseo: SUMMER,
  daeseo: SUMMER,
  ipchu: AUTUMN,
  cheoseo: AUTUMN,
  baengno: AUTUMN,
  chubun: AUTUMN,
  hallo: AUTUMN,
  sanggang: AUTUMN,
  ipdong: WINTER,
  soseol: WINTER,
  daeseol: WINTER,
  dongji: WINTER,
};

/** 줄마다 조각 폭을 달리해 솔기가 한 줄로 서지 않게 한다. 한 줄의 합은 100 이다. */
const WIDTHS = [
  [17.5, 15.5, 17, 16, 18, 16],
  [16, 18, 15.5, 17.5, 16, 17],
  [18, 16, 17, 15.5, 16.5, 17],
  [15.5, 17.5, 16, 18, 17, 16],
] as const;

const widthOf = (index: number): CSSProperties => ({ "--w": `${WIDTHS[Math.floor(index / 6)]?.[index % 6] ?? 100 / 6}%` }) as CSSProperties;

export function Quilt({ shown, marked, today }: { shown: YearTerms; marked: Term | null; today: boolean }): JSX.Element {
  return (
    <nav aria-label={fmt(QUILT.label, { year: shown.year })}>
      <ol data-ux-key={jeolgiKey("quilt")} className="flex flex-wrap border-t-2 border-l-2 border-(--kr-seam-line)">
        {shown.terms.map((term, index) => {
          const isMarked = term.at === marked?.at;
          return (
            <li key={term.key} style={widthOf(index)} className="grid w-1/6 min-w-0 min-[360px]:w-(--w)">
              <a
                href={`#${term.key}`}
                className={`relative flex min-h-16 flex-col items-center justify-center border-r-2 border-b-2 border-(--kr-seam-line) text-(--kr-text) focus-visible:z-20 ${SEASON[term.key]}`}
              >
                {isMarked ? (
                  <>
                    <span aria-hidden="true" className="pointer-events-none absolute -inset-0.5 z-10 border-2 border-(--kr-jjok) dark:border-(--kr-jagae)" />
                    <span className="absolute -top-3 z-10 bg-(--kr-jjok) px-1.5 text-[12px] leading-[18px] font-bold text-(--kr-saemosi) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)">
                      {today ? QUILT.today : QUILT.next}{" "}
                    </span>
                  </>
                ) : null}
                <span className="text-[16px] leading-[22px] font-bold">{termName(term.key)}</span>
                <span aria-hidden="true" className="text-[13px] leading-[18px] tabular-nums">
                  {Number(term.date.slice(5, 7))}.{Number(term.date.slice(8))}
                </span>
                <span className="sr-only"> {monthDay(term.date)}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
