/** 종이에만 나오는 한 장이다. 세로줄이 해, 가로줄이 사람이다. A4 가로는 이 쪽에만 걸린다(`app/globals.css` 의 `lunar-sheet`). */
import type { JSX } from "react";

import { fmt } from "@/i18n/format";
import type { HomeDate } from "@/lib/lunar/family";
import type { EventYear } from "@/lib/lunar/schedule";
import { eventTitle, printDay, shortLunarName, yearName, yearOf, type LunarWords } from "@/lib/lunar/words";

const CELL = "border border-(--kr-text-muted) px-1.5 py-1.5 align-top";

export function PrintSheet({ words, family, years, footer }: { words: LunarWords; family: readonly HomeDate[]; years: readonly EventYear[]; footer: string }): JSX.Element {
  const { print } = words.tool;
  const [first, last] = [years[0], years.at(-1)].map((one) => (one === undefined ? "" : yearOf(words, one.year)));
  return (
    <section data-print-area="" data-print-page="lunar" className="hidden print:block">
      <h2 className="mb-3 text-[20px] leading-[28px] font-bold">{fmt(print.title, { first: first ?? "", last: last ?? "" })}</h2>
      <table className="w-full table-fixed border-collapse text-left text-[11px] leading-[16px] tabular-nums">
        <thead>
          <tr>
            <th scope="col" className={`${CELL} w-[15%]`}>
              {print.person}
            </th>
            {years.map(({ year }) => (
              <th key={year} scope="col" className={CELL}>
                {yearName(words, year)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {family.map((home) => (
            <tr key={home.id}>
              <th scope="row" className={`${CELL} [overflow-wrap:anywhere]`}>
                {eventTitle(words, home)}
                <span className="block font-normal">{shortLunarName(words, home)}</span>
              </th>
              {years.map(({ year, events }) => (
                <td key={year} className={CELL}>
                  {events
                    .filter((event) => event.home.id === home.id)
                    .map(({ found: { date } }) => (
                      <span key={date} className="block whitespace-nowrap">
                        {printDay(words, date)}
                      </span>
                    ))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[10px]">{footer}</p>
    </section>
  );
}
