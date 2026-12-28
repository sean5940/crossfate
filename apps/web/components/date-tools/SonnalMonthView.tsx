import { Fragment, type JSX } from "react";

import { TAEKIL_RULES } from "@crossfate/engines/date-tools";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { frameCopy } from "@/components/ui/frame-copy";
import { HeadingText } from "@/components/ui/HeadingText";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolCopy, dateToolScreenCopy, type DateToolCopy, type DateToolScreenCopy } from "@/content/date-tools";
import { stemIdOf } from "@/content/date-tools/codes";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { dateToolHref } from "@/lib/date-tools/entries";
import { sonnalHref, type SonnalMonth } from "@/lib/date-tools/sonnal";
import { iljinOf } from "@/server/date-tools/first-look";
import {
  isWeekend,
  sonnalCalendar,
  sonnalFacts,
  sonnalLead,
  sonnalMonthName,
  sonnalNearbyFacts,
  sonnalNeighbors,
  sonnalPickNear,
  sonnalPicks,
  type SonnalCalendar,
  type SonnalDay,
} from "@/server/date-tools/sonnal";

import { dateToolKey, dateWords, iljinDayText, lunarText, standalone } from "./messages";
import { MonthCalendar } from "./MonthCalendar";
import { SonnalFrame, SonnalGuide } from "./SonnalFrame";
import { TABLE, TABLE_CELL, TABLE_HEAD } from "./table-ui";

const key = (name: string) => dateToolKey("taekil", name);

const PAPER = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";

/** 「6일(수), 16일(토)」 이다. 날짜 하나가 두 줄로 갈리지 않게 묶는다. */
function PickDays({ copy: { sonnal, date }, days }: { copy: DateToolCopy; days: readonly SonnalDay[] }) {
  const comma = sonnal.separator.trimEnd();
  return days.map(({ day, weekday }, index) => (
    <Fragment key={day}>
      <span className="whitespace-nowrap">
        {fmt(sonnal.pickItem, { day, weekday: date.weekdaysShort[weekday] ?? "" })}
        {index < days.length - 1 ? comma : null}
      </span>
      {index < days.length - 1 ? sonnal.separator.slice(comma.length) : null}
    </Fragment>
  ));
}

/** 일간마다 이달의 손 없는 날 가운데 맞는 날이다. 고르는 규칙은 택일 도구의 이사 날과 같다. */
function StemPicks({ locale, copy, screen, calendar }: { locale: AppLocale; copy: DateToolCopy; screen: DateToolScreenCopy; calendar: SonnalCalendar }) {
  const { sonnal } = copy;
  const { stems } = manseDayCopy(locale);
  const near = sonnalPickNear(locale, calendar);
  const gods = TAEKIL_RULES.move.favored.map((god) => screen.names.tenGods[god]).join(sonnal.pickJoin);
  return (
    <section aria-labelledby="sonnal-pick">
      <h2 id="sonnal-pick" className={KR_BRAND}>
        {sonnal.pickTitle}
      </h2>
      <p className={`${KR_BODY} mt-2`}>
        <HeadingText text={sonnal.pickAbout} locale={locale} />
      </p>
      <p className={KR_BODY}>
        <HeadingText text={fmt(sonnal.pickRule, { brand: frameCopy(locale).brand, gods })} locale={locale} />
      </p>
      <table aria-labelledby="sonnal-pick" data-ux-key={key("sonnal_pick")} className={`${TABLE} mt-3`}>
        <thead>
          <tr>
            <th scope="col" className={`${TABLE_HEAD} w-[40%] text-left`}>
              {sonnal.pickStem}
            </th>
            <th scope="col" className={`${TABLE_HEAD} text-left`}>
              {sonnal.pickDays}
            </th>
          </tr>
        </thead>
        <tbody>
          {sonnalPicks(calendar).map(({ stem, days }) => (
            <tr key={stem} data-ux-key={key("sonnal_pick_row")}>
              <th scope="row" className={`${TABLE_CELL} ${KR_LABEL} text-left font-bold!`}>
                <HeadingText text={stems[stemIdOf(stem)].label} locale={locale} />
              </th>
              <td className={`${TABLE_CELL} ${KR_LABEL} tabular-nums ${days.length === 0 ? "text-(--kr-text-muted)" : ""}`}>
                {days.length === 0 ? sonnal.pickNone : <PickDays copy={copy} days={days} />}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {near === null ? null : (
        <p data-ux-key={key("sonnal_pick_near")} className={`${KR_BODY} mt-3`}>
          <HeadingText text={near} locale={locale} />
        </p>
      )}
      <Button variant="secondary" href={dateToolHref("manse", locale)} uxKey={key("sonnal_to_manse")} className="mt-3">
        {sonnal.pickToManse}
      </Button>
    </section>
  );
}

function DayRow({ copy, screen, day }: { copy: DateToolCopy; screen: DateToolScreenCopy; day: SonnalDay }) {
  return (
    <li data-ux-key={key("sonnal_day")} className={`${PAPER} flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3`}>
      <div className="min-w-0">
        <h3 className={KR_BRAND}>{dateWords(copy.date, day.date).monthDayWeekday}</h3>
        <p className={KR_LABEL}>
          <HeadingText
            text={[lunarText(copy.date, day.lunar), iljinDayText(screen, iljinOf(day.date).pillar)].join(" · ")}
            locale={screen.locale}
          />
        </p>
      </div>
      {isWeekend(day) ? (
        <p className={`${KR_CAPTION} bg-(--kr-yeonchija) px-2 py-0.5 font-bold dark:bg-(--kr-jjok-night)`}>
          {copy.sonnal.weekend}
        </p>
      ) : null}
    </li>
  );
}

/** 앞달과 뒷달로 가는 줄이다. 끝에 닿은 쪽은 자리만 비운다. */
function MonthNav({ locale, copy, month }: { locale: AppLocale; copy: DateToolCopy; month: SonnalMonth }) {
  const { previous, next } = sonnalNeighbors(month);
  return (
    <nav aria-label={copy.sonnal.otherMonths} className="space-y-2">
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2">
        {previous === null ? (
          <span />
        ) : (
          <Button variant="secondary" href={sonnalHref(locale, previous)} uxKey={key("sonnal_previous")}>
            <KrIcon name="back" size={20} />
            {standalone(sonnalMonthName(copy, previous))}
          </Button>
        )}
        {next === null ? null : (
          <Button variant="secondary" href={sonnalHref(locale, next)} uxKey={key("sonnal_next")}>
            {standalone(sonnalMonthName(copy, next))}
            <KrIcon name="next" size={20} />
          </Button>
        )}
      </div>
      <Button variant="link" href={sonnalHref(locale, null)} uxKey={key("sonnal_all")}>
        {copy.sonnal.allMonths}
      </Button>
    </nav>
  );
}

export function SonnalMonthView({
  locale,
  month,
  title,
}: {
  locale: AppLocale;
  month: SonnalMonth;
  title: string;
}): JSX.Element {
  const copy = dateToolCopy(locale);
  const screen = dateToolScreenCopy(locale);
  const calendar = sonnalCalendar(month);
  return (
    <SonnalFrame locale={locale} pathname={sonnalHref(locale, month)} title={title} lead={sonnalLead(copy, calendar)}>
      <div className="space-y-6">
        <MonthCalendar
          copy={copy}
          days={calendar.days}
          caption={fmt(copy.sonnal.caption, { yearMonth: sonnalMonthName(copy, month) })}
          legend={copy.sonnal.legend}
          uxKey={key("sonnal_calendar")}
        />
        <MonthNav locale={locale} copy={copy} month={month} />
        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi" weave>
            <h2 className={KR_BRAND}>{fmt(copy.sonnal.factsTitle, { yearMonth: sonnalMonthName(copy, month) })}</h2>
            <ul className="mt-3 space-y-3 border-t border-(--kr-seam-line) pt-3">
              {[...sonnalFacts(copy, calendar), ...sonnalNearbyFacts(locale, calendar)].map((fact) => (
                <li key={fact} data-ux-key={key("sonnal_fact")} className={KR_BODY}>
                  {fact}
                </li>
              ))}
            </ul>
          </Patch>
        </PatchGrid>
        <StemPicks locale={locale} copy={copy} screen={screen} calendar={calendar} />
      </div>
      <div className="space-y-6">
        <section aria-labelledby="sonnal-list">
          <h2 id="sonnal-list" className={`${KR_BRAND} mb-3`}>
            {copy.sonnal.listTitle}
          </h2>
          <ul className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {calendar.sonFreeDays.map((day) => (
              <DayRow key={day.date} copy={copy} screen={screen} day={day} />
            ))}
          </ul>
        </section>
        <SonnalGuide locale={locale} />
      </div>
    </SonnalFrame>
  );
}
