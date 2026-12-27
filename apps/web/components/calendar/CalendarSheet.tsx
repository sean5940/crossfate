/** 2027년 한국 달력 쪽이다(`/calendar/2027`). 이번 달과 인쇄 단추가 먼저 나오고 공휴일, 열두 달, 절기가 뒤를 잇는다. */
import type { JSX, ReactNode } from "react";

import { dateWords, standalone } from "@/components/date-tools/messages";
import { JeolgiLink } from "@/components/jeolgi/JeolgiLink";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KR_PRIMARY_BUTTON, KR_SECONDARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { SeollalLink } from "@/components/seollal/SeollalLink";
import { Button } from "@/components/ui/Button";
import { frameCopy } from "@/components/ui/frame-copy";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { CALENDAR_2027, calendarCopy, type CalendarCopy } from "@/content/calendar";
import { dateToolCopy, type DateCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { CALENDAR_PATH, sheetPdfPath } from "@/lib/calendar/paths";
import { dateToolHref } from "@/lib/date-tools/entries";
import { sonnalHref } from "@/lib/date-tools/sonnal";
import { calendarMoreLinks } from "@/server/calendar/more-links";
import { CALENDAR_DAYS, CALENDAR_MONTHS, LONG_RESTS, monthToShow, REST_TOTALS, type CalendarMonth } from "@/server/calendar/year-calendar";
import { findPublicPage } from "@/server/seo/public-pages";

import { MonthFigure, MonthNames, MonthTable } from "./MonthTable";
import { PhoneCalendar } from "./PhoneCalendar";

const key = (name: string) => `ux.calendar.01.${name}`;

const CELL = `${KR_BODY} border-t border-(--kr-seam-line) py-2.5 text-left font-normal`;
const HEAD = `${KR_LABEL} pb-2 text-left text-(--kr-text-muted)`;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }): JSX.Element {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20">
      <h2 id={`${id}-title`} className={`${KR_HEADLINE} mb-3`}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Legend({ copy }: { copy: CalendarCopy }): JSX.Element {
  return (
    <ul className={`${KR_CAPTION} mt-2 flex flex-wrap gap-x-4 gap-y-1 text-(--kr-text-muted)`}>
      <li>{copy.legend.lunar}</li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-3 bg-(--kr-yeonchija) inset-ring inset-ring-(--kr-seam-line) dark:bg-(--kr-jjok-night)" />
        {copy.legend.rest}
      </li>
      <li className="flex items-center gap-1.5">
        <span aria-hidden="true" className="size-1.5 bg-(--kr-text)" />
        {copy.legend.sonnal}
      </li>
    </ul>
  );
}

function PrintButtons({ locale, copy }: { locale: AppLocale; copy: CalendarCopy }): JSX.Element {
  const { buttons } = copy;
  return (
    <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2 min-[1100px]:grid-cols-1">
      {/* 파일을 여는 링크라 화면을 옮기는 Link 를 쓰지 않는다. */}
      <a href={sheetPdfPath("year", locale)} target="_blank" data-ux-key={key("print_year")} className={`${KR_PRIMARY_BUTTON} col-span-full`}>
        {buttons.year} ({buttons.pdf})
      </a>
      <a href={sheetPdfPath("months", locale)} target="_blank" data-ux-key={key("print_months")} className={`${KR_SECONDARY_BUTTON} px-2!`}>
        {buttons.months}
      </a>
      <a href="#phone" data-ux-key={key("to_phone")} className={`${KR_SECONDARY_BUTTON} px-2!`}>
        {buttons.phone}
      </a>
    </div>
  );
}

/** 「2월 7일(일)」 꼴이다. 좁은 폭에서도 한 줄에 든다. */
function dayWithWeekday(copy: CalendarCopy, date: DateCopy, day: string): string {
  const weekday = date.weekdaysShort[new Date(day).getUTCDay()] ?? "";
  return fmt(copy.long.day, { date: dateWords(date, day).monthDay, weekday });
}

function HolidayTable({ copy, date }: { copy: CalendarCopy; date: DateCopy }): JSX.Element {
  return (
    <table className="w-full max-w-[640px]" data-ux-key={key("holidays")}>
      <thead>
        <tr>
          <th scope="col" className={HEAD}>
            {copy.holidays.date}
          </th>
          <th scope="col" className={HEAD}>
            {copy.holidays.name}
          </th>
        </tr>
      </thead>
      <tbody>
        {CALENDAR_2027.holidays.map(({ date: day, key: name }) => (
          <tr key={day}>
            <td className={`${CELL} pr-4 whitespace-nowrap tabular-nums`}>{standalone(dayWithWeekday(copy, date, day))}</td>
            <th scope="row" className={`${CELL} font-bold!`}>
              {copy.holidayNames[name].name}
            </th>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LongRests({ copy, date }: { copy: CalendarCopy; date: DateCopy }): JSX.Element {
  const { long, holidayNames } = copy;
  return (
    <Patch tone="kr-saemosi" weave>
      <h3 className={KR_BRAND}>{long.title}</h3>
      <ol data-ux-key={key("long_rests")} className="mt-3 border-t border-(--kr-seam-line)">
        {LONG_RESTS.map(({ from, to, length, holidays }) => (
          <li key={from.date} className="flex items-baseline justify-between gap-3 border-b border-(--kr-seam-line) py-2.5">
            <span>
              <span className={`${KR_BODY} block font-bold`}>{holidays[0] ? holidayNames[holidays.find((name) => !/_(eve|after|substitute)$/.test(name)) ?? holidays[0]].name : ""}</span>
              <span className={`${KR_LABEL} block`}>
                {standalone(fmt(long.span, { from: dayWithWeekday(copy, date, from.date), to: dayWithWeekday(copy, date, to.date) }))}
              </span>
            </span>
            <span className={`${KR_LABEL} shrink-0`}>{(long.days as Readonly<Record<string, string>>)[length]}</span>
          </li>
        ))}
      </ol>
      <p className={`${KR_BODY} mt-3`}>{long.bridge}</p>
    </Patch>
  );
}

function MonthBlock({ copy, date, month, daeboreumHref }: { copy: CalendarCopy; date: DateCopy; month: CalendarMonth; daeboreumHref?: string }): JSX.Element {
  const custom = copy.customs[month.month - 1];
  const name = date.months[month.month - 1] ?? "";
  return (
    <section id={`m${month.month}`} aria-labelledby={`m${month.month}-title`} className="scroll-mt-20">
      <div className="mb-3 flex items-center gap-4">
        <MonthFigure month={month.month} />
        <div>
          <h3 id={`m${month.month}-title`} className={KR_HEADLINE}>
            {standalone(name)}
          </h3>
          <p className={KR_BODY}>{custom?.text}</p>
        </div>
      </div>
      <MonthTable copy={copy} date={date} month={month} />
      <MonthNames copy={copy} date={date} month={month} daeboreumHref={daeboreumHref} />
    </section>
  );
}

function TermTable({ copy, date }: { copy: CalendarCopy; date: DateCopy }): JSX.Element {
  return (
    <ul data-ux-key={key("terms")} className="grid gap-x-8 border-t border-(--kr-seam-line) min-[700px]:grid-cols-2">
      {CALENDAR_2027.terms.map(({ key: name, at }) => (
        <li key={name} className={`${KR_BODY} flex items-baseline justify-between gap-3 border-b border-(--kr-seam-line) py-2`}>
          <span className="font-bold">{copy.termNames[name].name}</span>
          <time dateTime={`${at}+09:00`} className="shrink-0 tabular-nums">
            {dateWords(date, at.slice(0, 10)).monthDay} {at.slice(11)}
          </time>
        </li>
      ))}
    </ul>
  );
}

function Sources({ copy, date }: { copy: CalendarCopy; date: DateCopy }): JSX.Element {
  const { sources } = copy;
  const updated = dateWords(date, CALENDAR_2027.updated);
  return (
    <div className={KR_BODY}>
      <ul>
        {(["official", "kasi", "customs"] as const).map((name) => (
          <li key={name}>
            <a href={CALENDAR_2027.sources[name]} target="_blank" rel="noopener noreferrer" className="flex min-h-12 items-center underline decoration-1 underline-offset-4">
              {sources[name]}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2">{sources.change}</p>
      <p>{fmt(sources.updated, { date: fmt(date.full, { year: CALENDAR_2027.updated.slice(0, 4), month: updated.month, day: updated.day }) })}</p>
    </div>
  );
}

export function CalendarSheet({ locale, now }: { locale: AppLocale; now: Date }): JSX.Element {
  const copy = calendarCopy(locale);
  const { date } = dateToolCopy(locale);
  const shown = CALENDAR_MONTHS[monthToShow(now) - 1];
  if (!shown || CALENDAR_DAYS.length === 0) throw new Error("보일 달을 찾지 못했습니다");
  const shownName = dateWords(date, shown.days[0]?.date ?? "").yearMonth;
  const daeboreumHref = findPublicPage("daeboreum")?.paths.get(locale);
  return (
    <PageFrame
      locale={locale}
      pathname={publicPath(locale, CALENDAR_PATH)}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href={publicPath(locale, "")} prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
        <div className="grid gap-5 min-[1100px]:grid-cols-[minmax(0,336fr)_minmax(0,560fr)] min-[1100px]:gap-8">
          <div className="grid content-start gap-4">
            <div>
              <h1 data-ux-key={key("title")} className={KR_DISPLAY}>
                {copy.heading}
              </h1>
              <p className={`${KR_BODY} mt-1`}>{copy.lead}</p>
            </div>
            <PrintButtons locale={locale} copy={copy} />
          </div>
          <div>
            <h2 className={`${KR_BRAND} mb-2`}>{standalone(shownName)}</h2>
            <MonthTable copy={copy} date={date} month={shown} />
            <MonthNames copy={copy} date={date} month={shown} daeboreumHref={daeboreumHref} />
            <Legend copy={copy} />
            {/* 한국 밖에서 여는 사람은 제 나라 음력과 하루 다른 것을 먼저 알아야 한다. */}
            {copy.lunarNote && <p className={`${KR_LABEL} mt-3 max-w-[640px]`}>{copy.lunarNote}</p>}
          </div>
        </div>

        <nav aria-label={copy.jump}>
          <ul className="grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px] min-[700px]:grid-cols-[repeat(6,minmax(0,1fr))]">
            {CALENDAR_MONTHS.map(({ month }) => (
              <li key={month}>
                <a href={`#m${month}`} className={`${KR_LABEL} flex min-h-12 items-center justify-center bg-(--kr-saemosi) px-1 text-center dark:bg-(--kr-ottchil-raised)`}>
                  {standalone(date.months[month - 1] ?? "")}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <Section id="holidays" title={copy.holidays.title}>
          <p className={`${KR_BODY} mb-4`}>{fmt(copy.holidays.totals, REST_TOTALS)}</p>
          <div className="grid gap-8 min-[1100px]:grid-cols-2">
            <HolidayTable copy={copy} date={date} />
            <PatchGrid columns={1} className="self-start">
              <LongRests copy={copy} date={date} />
            </PatchGrid>
          </div>
          <p className={`${KR_BODY} mt-4`}>{copy.holidays.company}</p>
          <SeollalLink locale={locale} uxKey={key("to_seollal")} />
        </Section>

        <div className="grid gap-12 min-[1100px]:grid-cols-2 min-[1100px]:gap-x-8">
          {CALENDAR_MONTHS.map((month) => (
            <MonthBlock key={month.month} copy={copy} date={date} month={month} daeboreumHref={daeboreumHref} />
          ))}
        </div>

        <Section id="phone" title={copy.phone.title}>
          <PhoneCalendar locale={locale} uxKey={key} />
        </Section>

        <Section id="terms" title={copy.terms.title}>
          <p className={`${KR_BODY} mb-4 max-w-[640px]`}>{copy.terms.lead}</p>
          <TermTable copy={copy} date={date} />
          <JeolgiLink locale={locale} uxKey={key("to_jeolgi")} />
        </Section>

        <Section id="sonnal" title={copy.sonnal.title}>
          <p className={`${KR_BODY} max-w-[640px]`}>{copy.sonnal.rule}</p>
          <Button variant="link" href={sonnalHref(locale, null)} uxKey={key("to_sonnal")}>
            {copy.sonnal.link}
          </Button>
        </Section>

        <nav aria-labelledby="calendar-more">
          <h2 id="calendar-more" className={`${KR_BRAND} mb-3`}>
            {copy.more.title}
          </h2>
          <ul className="border-t border-(--kr-seam-line)">
            {[...calendarMoreLinks(locale), { key: "taekil", href: dateToolHref("taekil", locale), label: copy.more.taekil }].map(({ key: name, href, label }) => (
              <li key={name} className="border-b border-(--kr-seam-line)">
                <Link href={href} prefetch={false} data-ux-key={key(`to_${name}`)} className={`${KR_BODY} flex min-h-14 items-center justify-between gap-3 py-2`}>
                  {label}
                  <KrIcon name="next" size={20} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <Section id="sources" title={copy.sources.title}>
          <Sources copy={copy} date={date} />
        </Section>
      </div>
    </PageFrame>
  );
}
