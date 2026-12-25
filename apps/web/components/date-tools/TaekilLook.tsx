// 생년월일을 넣지 않아도 보이는 택일 규칙표와 보기 한 달이다. 규칙과 고른 날은 엔진이 낸 값이다.
import type { JSX } from "react";

import { TAEKIL_MAX_PICKS, TAEKIL_RULES, type DateKey } from "@crossfate/engines/date-tools";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { dateToolCopy, dateToolScreenCopy } from "@/content/date-tools";
import { stemIdOf } from "@/content/date-tools/codes";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { taekilSample } from "@/server/date-tools/first-look";

import { dateToolKey, dateWords, iljinDayText, lunarText, PURPOSES } from "./messages";
import { MonthCalendar } from "./MonthCalendar";
import { TABLE, TABLE_CELL, TABLE_HEAD } from "./table-ui";

const key = (name: string) => dateToolKey("taekil", name);

export function TaekilRules({ locale }: { locale: AppLocale }): JSX.Element {
  const copy = dateToolScreenCopy(locale);
  const { taekilLook: words, sonnal } = dateToolCopy(locale);
  return (
    <section aria-labelledby="taekil-rules" className="min-w-0">
      <h2 id="taekil-rules" className={KR_HEADLINE}>
        {words.rulesTitle}
      </h2>
      <p className={`${KR_BODY} mt-1 mb-3`}>{fmt(words.rulesLead, { max: TAEKIL_MAX_PICKS })}</p>
      <table aria-labelledby="taekil-rules" className={TABLE}>
        <thead>
          <tr>
            {[words.purpose, words.gods, words.son].map((head) => (
              <th key={head} scope="col" className={`${TABLE_HEAD} text-left`}>
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PURPOSES.map((purpose) => {
            const { favored, sonFree } = TAEKIL_RULES[purpose];
            return (
              <tr key={purpose} data-ux-key={key("rule_row")}>
                <th scope="row" className={`${TABLE_CELL} ${KR_LABEL} text-left font-bold whitespace-nowrap`}>
                  {copy.taekil.purposes[purpose]}
                </th>
                <td className={`${TABLE_CELL} ${KR_LABEL}`}>
                  {/* 이름 가운데서 줄이 바뀌지 않게 하나씩 묶는다. */}
                  {favored.map((god, index) => (
                    <span key={god}>
                      <span className="inline-block">
                        {copy.names.tenGods[god]}
                        {index < favored.length - 1 ? " ·" : null}
                      </span>{" "}
                    </span>
                  ))}
                </td>
                <td className={`${TABLE_CELL} ${KR_CAPTION}`}>{words[sonFree]}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{sonnal.rule}</p>
    </section>
  );
}

/** 결과가 나오면 자리를 내준다. */
export function TaekilSample({ locale, today }: { locale: AppLocale; today: DateKey }): JSX.Element {
  const page = dateToolCopy(locale);
  const copy = dateToolScreenCopy(locale);
  const words = page.taekilLook;
  const { stem, month, picked } = taekilSample(today);
  const { yearMonth } = dateWords(copy.date, month);
  return (
    <section aria-labelledby="taekil-sample" className="min-w-0 group-has-[[data-status=result]]/tool:hidden">
      <h2 id="taekil-sample" className={KR_HEADLINE}>
        {words.sampleTitle}
      </h2>
      <p data-ux-key={key("sample_note")} className={`${KR_BODY} mt-1 mb-3`}>
        {fmt(words.sampleNote, { stem: manseDayCopy(locale).stems[stemIdOf(stem)].name, yearMonth })}
      </p>
      <MonthCalendar
        copy={page}
        days={picked.days}
        caption={fmt(page.sonnal.caption, { yearMonth })}
        legend={words.legend}
        uxKey={key("sample_calendar")}
        picks={{ dates: new Set(picked.picks.map(({ date }) => date)), label: words.picked }}
      />
      <ul className="mt-4 grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
        {picked.picks.map(({ date, lunar, iljin, relation }) => (
          <li key={date} data-ux-key={key("sample_pick")} className="bg-(--kr-saemosi) px-4 py-3 dark:bg-(--kr-ottchil-raised)">
            <h3 className={KR_BRAND}>{dateWords(copy.date, date).monthDayWeekday}</h3>
            <p className={`${KR_LABEL} mt-1`}>
              {[lunarText(copy.date, lunar), iljinDayText(copy, iljin), copy.names.tenGods[relation]].join(" · ")}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
