// 손 없는 날 모음 쪽의 달 목록 아래에 오는 글이다. 서버가 다 그리고 브라우저 코드는 없다.
import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_LABEL } from "@/components/newyear/kr-ui";
import { HeadingText } from "@/components/ui/HeadingText";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import type { SonnalCalendar } from "@/server/date-tools/sonnal";
import { sonnalCustoms, sonnalDirectionNote, sonnalDirections, sonnalMixUps, sonnalOverlap } from "@/server/date-tools/sonnal-year";

import { DateList } from "./DateList";
import { dateToolKey } from "./messages";
import { TABLE, TABLE_CELL, TABLE_HEAD } from "./table-ui";

const key = (name: string) => dateToolKey("taekil", name);

const ROW_HEAD = `${TABLE_CELL} ${KR_LABEL} text-left align-top font-bold!`;
const CELL = `${TABLE_CELL} ${KR_LABEL} tabular-nums`;

type YearProps = { locale: AppLocale; calendars: readonly SonnalCalendar[] };

function FactList({ facts, locale, name }: { facts: readonly string[]; locale: AppLocale; name: string }) {
  return (
    <ul className="mt-3 space-y-3 border-t border-(--kr-seam-line) pt-3">
      {facts.map((fact) => (
        <li key={fact} data-ux-key={key(name)} className={KR_BODY}>
          <HeadingText text={fact} locale={locale} />
        </li>
      ))}
    </ul>
  );
}

/** 토요일, 일요일, 공휴일과 겹치는 날을 한 표에 모은다. */
export function SonnalOverlapTable({ locale, calendars }: YearProps): JSX.Element {
  const { sonnal } = dateToolCopy(locale);
  const { facts, weekdays, holidays } = sonnalOverlap(locale, calendars);
  return (
    <section aria-labelledby="sonnal-overlap">
      <h2 id="sonnal-overlap" className={KR_BRAND}>
        <HeadingText text={sonnal.overlapTitle} locale={locale} />
      </h2>
      {facts.map((fact) => (
        <p key={fact} data-ux-key={key("sonnal_overlap_fact")} className={`${KR_BODY} mt-2`}>
          <HeadingText text={fact} locale={locale} />
        </p>
      ))}
      <table aria-labelledby="sonnal-overlap" data-ux-key={key("sonnal_overlap")} className={`${TABLE} mt-3`}>
        <thead>
          <tr>
            <th scope="col" className={`${TABLE_HEAD} w-[30%] text-left`}>
              {sonnal.overlapDay}
            </th>
            <th scope="col" className={`${TABLE_HEAD} text-left`}>
              {sonnal.overlapDates}
            </th>
          </tr>
        </thead>
        <tbody>
          {weekdays.map(({ name, dates }) => (
            <tr key={name}>
              <th scope="row" className={ROW_HEAD}>
                {name}
              </th>
              <td className={CELL}>
                <DateList items={dates.map((text) => ({ key: text, text }))} separator={sonnal.separator} />
              </td>
            </tr>
          ))}
          <tr>
            <th scope="row" className={ROW_HEAD}>
              <HeadingText text={sonnal.overlapHoliday} locale={locale} />
            </th>
            <td className={CELL}>
              <ul>
                {holidays.map((holiday) => (
                  <li key={holiday}>
                    <HeadingText text={holiday} locale={locale} />
                  </li>
                ))}
              </ul>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}

export function SonnalMixUps({ locale, calendars }: YearProps): JSX.Element {
  const copy = dateToolCopy(locale);
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-saemosi" weave>
        <h2 className={KR_BRAND}>
          <HeadingText text={copy.sonnal.mixTitle} locale={locale} />
        </h2>
        <FactList facts={sonnalMixUps(copy, calendars)} locale={locale} name="sonnal_mix" />
      </Patch>
    </PatchGrid>
  );
}

/** 음력 날짜마다 손이 어느 쪽에 있다고 보았는지다. 가려는 쪽에서 날짜를 찾게 방향을 줄 머리로 둔다. */
export function SonnalDirections({ locale }: { locale: AppLocale }): JSX.Element {
  const copy = dateToolCopy(locale);
  const { sonnal } = copy;
  return (
    <section aria-labelledby="sonnal-direction">
      <h2 id="sonnal-direction" className={KR_BRAND}>
        <HeadingText text={sonnal.directionTitle} locale={locale} />
      </h2>
      <p className={`${KR_BODY} mt-2`}>
        <HeadingText text={sonnal.directionAbout} locale={locale} />
      </p>
      <table aria-labelledby="sonnal-direction" data-ux-key={key("sonnal_direction")} className={`${TABLE} mt-3`}>
        <thead>
          <tr>
            <th scope="col" className={`${TABLE_HEAD} w-[42%] text-left`}>
              {sonnal.directionSide}
            </th>
            <th scope="col" className={`${TABLE_HEAD} text-left`}>
              {sonnal.directionDays}
            </th>
          </tr>
        </thead>
        <tbody>
          {sonnalDirections(copy).map(({ side, name, days }) => (
            <tr key={side} data-ux-key={key("sonnal_direction_row")}>
              <th scope="row" className={ROW_HEAD}>
                {name}
              </th>
              <td className={CELL}>{days}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_BODY} mt-3`}>
        <HeadingText text={sonnalDirectionNote(copy)} locale={locale} />
      </p>
    </section>
  );
}

export function SonnalCustoms({ locale }: { locale: AppLocale }): JSX.Element {
  const copy = dateToolCopy(locale);
  return (
    <PatchGrid columns={1}>
      <Patch tone="kr-saemosi" weave>
        <h2 className={KR_BRAND}>
          <HeadingText text={copy.sonnal.customsTitle} locale={locale} />
        </h2>
        <FactList facts={sonnalCustoms(copy)} locale={locale} name="sonnal_custom" />
      </Patch>
    </PatchGrid>
  );
}
