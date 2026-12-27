/** 스물네 절기의 날짜와 시각이다. 사주의 달은 달을 여는 절에 한 번만 적고 다음 줄까지 덮는다. */
import type { JSX } from "react";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "@/components/birth-year/AgeIndex";
import { IpchunLink } from "@/components/ipchun/IpchunLink";
import { KR_BODY, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { TABLE } from "@/content/jeolgi/ko";
import { fmt } from "@/i18n/format";
import type { JeolgiLocale } from "@/i18n/jeolgi-locales";
import { dateToolHref } from "@/lib/date-tools/entries";
import { sajuMonths, type YearTerms } from "@/server/jeolgi/terms";

import { ANCHOR, clock24, jeolgiKey, LINK, monthDay, READ, termName, weekday } from "./parts";

export function TermTable({ locale, shown }: { locale: JeolgiLocale; shown: YearTerms }): JSX.Element {
  const { year, official, terms } = shown;
  const months = sajuMonths(shown);
  const { columns } = TABLE;
  return (
    <section aria-labelledby="table" className="min-w-0">
      <h2 id="table" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {fmt(TABLE.title, { year })}
      </h2>
      <p className={`${KR_BODY} ${READ} mt-2 mb-3`}>{TABLE.lead}</p>
      {official ? null : <p className={`${KR_LABEL} mb-3`}>{TABLE.draft}</p>}
      <table aria-labelledby="table" data-ux-key={jeolgiKey("table")} className={TABLE_CLASS}>
        <thead>
          <tr>
            {[columns.term, columns.date, columns.time, ...(months === null ? [] : [columns.saju])].map((name) => (
              <th key={name} scope="col" className={HEAD_CELL}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {terms.map((term, index) => {
            const saju = months?.[index] ?? null;
            return (
              <tr key={term.key}>
                <th scope="row" className={`${BODY_CELL} font-bold!`}>
                  {term.key === "ipchun" ? <IpchunLink locale={locale} uxKey={jeolgiKey("table_ipchun")} label={termName(term.key)} className="font-bold!" /> : termName(term.key)}
                </th>
                <td className={BODY_CELL}>
                  <span className="whitespace-nowrap">{monthDay(term.date)}</span>{" "}
                  <span className="whitespace-nowrap">({weekday(term.date).slice(0, 1)})</span>
                </td>
                <td className={BODY_CELL}>{clock24(term)}</td>
                {saju === null ? null : (
                  <td rowSpan={2} className={`${BODY_CELL} border-l`}>
                    <span className="block">{fmt(TABLE.month, { month: saju.month })}</span>
                    {saju.year === null ? null : <span className={`${KR_CAPTION} block`}>{fmt(TABLE.year, { year: saju.year })}</span>}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {months === null ? null : (
        <>
          <p className={`${KR_BODY} ${READ} mt-4`}>{TABLE.saju}</p>
          <Link href={dateToolHref("manse", locale)} prefetch={false} data-ux-key={jeolgiKey("saju_manse")} className={`${KR_LABEL} ${LINK}`}>
            {TABLE.toManse}
          </Link>
        </>
      )}
    </section>
  );
}
