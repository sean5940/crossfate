/** 해외 언어의 해 소개 쪽(`/en/year/2027`)에 그릴 값과 글이다. 한국 달력은 UTC+9, 중국 달력은 UTC+8 로 센다. */
import { lunarDayInSolar, yearTurn } from "@crossfate/engines/birth-year";
import { countingAge, dayNumberOf, fullAgesIn, weekdayOf, type CivilDate } from "@crossfate/engines/birth-year/age";

import { abroadYearCopy, VISIT_SOURCE_URLS, type AbroadYearCopy } from "@/content/year-abroad";
import type { AbroadYear, AbroadYearLocale } from "@/i18n/birth-year-locales";
import { fillTemplate } from "@/lib/fill-template";
import { screenMessages } from "@/lib/i18n/stretch";
import { clockText, dateText } from "@/lib/birth-year/text";
import { branchOfYear, type TurnDates } from "@/lib/birth-year/turns";
import { BIRTH_YEAR_MIN, yearsBetween } from "@/lib/birth-year/years";
import { besideYear, shownYear } from "@/server/newyear/shown-year";

import { yearClock } from "./clock";
import { KO_RULES } from "./rules/ko";
import { newYearEve } from "./view";

const KOREA_OFFSET = 540;
const CHINA_OFFSET = 480;
const VIETNAM_OFFSET = 420;

/** 설날 새벽이나 전날 밤에 드는 합삭의 세계시다. 미국 해군천문대 값이고 엔진의 설날과 맞는지 시험이 본다. */
const NEW_MOONS: Readonly<Record<AbroadYear, Date>> = { 2027: new Date("2027-02-06T15:56:00Z") };

/**
 * 1941년부터 2030년까지 한국 설날이 중국 춘절과 다른 해다. 한국천문연구원 표와 홍콩천문대 표를 견준 것이다.
 * 엔진 계산과 같은지 시험이 본다.
 */
export const SPLIT_YEARS: readonly number[] = [1944, 1954, 1958, 1966, 1988, 1997, 2027, 2028];

/** 표에는 요즘 해만 싣는다. */
const SPLIT_TABLE_FROM = 1988;

const VISIT_ROWS = ["palace", "museum", "shop", "train", "night", "money", "help"] as const;

/** 그림의 가로 폭이다. 두 도시의 자정과 합삭이 모두 들어간다. */
const FIGURE_FROM = "T14:00:00Z";
const FIGURE_MINUTES = 180;

const localTime = (at: Date, offset: number) => {
  const local = new Date(at.getTime() + offset * 60_000);
  return {
    date: { year: local.getUTCFullYear(), month: local.getUTCMonth() + 1, day: local.getUTCDate() } satisfies CivilDate,
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
  };
};

const percent = (minutes: number) => Number(((minutes / FIGURE_MINUTES) * 100).toFixed(2));

/** 합삭 앞뒤 세 시간을 두 도시의 날짜로 가른 그림이다. */
function moonFigure(locale: AbroadYearLocale, copy: AbroadYearCopy, moon: Date) {
  const start = new Date(`${moon.toISOString().slice(0, 10)}${FIGURE_FROM}`);
  const city = (name: string, offset: number) => {
    const from = localTime(start, offset);
    const moonAt = localTime(moon, offset);
    return {
      name,
      midnightAt: percent(1440 - (from.hour * 60 + from.minute)),
      before: dateText(locale, from.date),
      after: dateText(locale, localTime(new Date(start.getTime() + FIGURE_MINUTES * 60_000), offset).date),
      clock: clockText(locale, moonAt),
      date: dateText(locale, moonAt.date),
    };
  };
  return {
    moonAt: percent((moon.getTime() - start.getTime()) / 60_000),
    cities: [city(copy.why.china, CHINA_OFFSET), city(copy.why.korea, KOREA_OFFSET)],
  };
}

/** 표의 해다. 번체는 민국 해를, 태국어는 불기 곁에 서기를 작게 함께 적는다. */
const yearCell = (locale: AbroadYearLocale, year: number) => ({ year: shownYear(locale, year), beside: besideYear(locale, year) });

const dayAfter = ({ year, month, day }: CivilDate): CivilDate => localTime(new Date(Date.UTC(year, month - 1, day + 1)), 0).date;

/** 설 연휴에 한국에 가는 사람에게 하는 말이다. */
const visitView = (copy: AbroadYearCopy["visit"], days: Readonly<Record<"eve" | "seollal" | "after" | "from" | "to", string>>) => ({
  rows: VISIT_ROWS.map((key) => ({ key, name: copy.rows[key].name, text: fillTemplate(copy.rows[key].text, days) })),
  sources: copy.sources.map((name, at) => ({ name, href: VISIT_SOURCE_URLS[at] ?? "" })),
});

function joined(items: readonly (string | number)[], copy: AbroadYearCopy["other"]): string {
  return `${items.slice(0, -1).join(copy.listJoin)}${copy.lastJoin}${items.at(-1) ?? ""}`;
}

/** 공유 그림의 글과 두 시계다. 두 시계는 합삭이라는 같은 순간을 가리킨다. */
export function abroadYearCard(locale: AbroadYearLocale, year: AbroadYear) {
  const { title, china, korea } = abroadYearCopy(locale).card;
  const clock = (city: string, offset: number) => {
    const { date, hour, minute } = localTime(NEW_MOONS[year], offset);
    return { city, date: dateText(locale, date), hour, minute };
  };
  return { title, art: { kind: "clocks", clocks: [clock(china, CHINA_OFFSET), clock(korea, KOREA_OFFSET)] } } as const;
}

export function abroadYearSeo(locale: AbroadYearLocale): AbroadYearCopy["seo"] {
  return screenMessages(abroadYearCopy(locale)).seo;
}

export function abroadYearView(locale: AbroadYearLocale, year: AbroadYear, now: Date) {
  const copy = screenMessages(abroadYearCopy(locale));
  const write = (date: CivilDate) => dateText(locale, date);
  const full = (date: CivilDate) =>
    fillTemplate(copy.dayWithWeekday, { date: write(date), weekday: copy.weekdays[weekdayOf(date)] ?? "" });

  const turn = yearTurn(year);
  const china = lunarDayInSolar(year, 1, 1, "chinese");
  const moon = NEW_MOONS[year];
  const next = lunarDayInSolar(year + 1, 1, 1);
  const holiday = KO_RULES.holidaysIn(year).find(({ key }) => key === "newYear");
  if (holiday === undefined) throw new Error(`${year}년 설 연휴가 없다`);
  const lastOff = holiday.substitute ?? holiday.to;
  const afterHoliday = dayAfter(lastOff);
  const { today } = yearClock(now, KOREA_OFFSET);
  const left = dayNumberOf(turn.newYear) - dayNumberOf(today);
  const { countdown } = copy.dates;
  const clocks = { china: localTime(moon, CHINA_OFFSET), korea: localTime(moon, KOREA_OFFSET), vietnam: localTime(moon, VIETNAM_OFFSET) };

  return {
    copy,
    year,
    branch: turn.ganji.branch,
    previousBranch: turn.previousGanji.branch,
    countdown:
      left > 1
        ? fillTemplate(countdown.future, { days: left })
        : left === 1
          ? countdown.tomorrow
          : left === 0
            ? countdown.today
            : fillTemplate(countdown.past, { next: fillTemplate(copy.dates.nextDate, { date: write(next), year: shownYear(locale, next.year) }) }),
    dates: [
      { key: "korea", name: copy.dates.korea, value: full(turn.newYear), note: null },
      { key: "china", name: copy.dates.china, value: full(china), note: null },
      {
        key: "days_off",
        name: copy.dates.daysOff,
        // 2027년 연휴는 한 달 안에 들어 영어는 끝날의 달을 되풀이하지 않는다.
        value: fillTemplate(copy.dates.daysOffRange, { from: write(holiday.from), to: write(lastOff), toDay: lastOff.day }),
        note: holiday.substitute === null ? null : fillTemplate(copy.dates.daysOffNote, { substitute: full(holiday.substitute) }),
      },
    ],
    /** 보내는 글이다. 설날이 지나면 지난 날짜를 보내지 않게 비운다. */
    shareText: left >= 0 ? fillTemplate(copy.share.text, { date: full(turn.newYear) }) : null,
    who: {
      // 정부 공휴일 안내를 열어 확인한 나라와 지역만 적었다(2026-12-26).
      rows: [
        { date: full(china), places: copy.who.first },
        { date: full(turn.newYear), places: copy.who.korea },
      ],
    },
    why: {
      text: fillTemplate(copy.why.text, {
        chinaClock: clockText(locale, clocks.china),
        chinaDate: write(clocks.china.date),
        koreaClock: clockText(locale, clocks.korea),
        koreaDate: write(clocks.korea.date),
      }),
      figure: moonFigure(locale, copy, moon),
      vietnam: fillTemplate(copy.why.vietnam, { clock: clockText(locale, clocks.vietnam), date: write(clocks.vietnam.date) }),
    },
    /** 연휴 다음 날 고궁이 쉬는 것까지 끝나면 비운다. */
    visit:
      dayNumberOf(today) > dayNumberOf(afterHoliday)
        ? null
        : visitView(copy.visit, {
            eve: full(newYearEve(turn.newYear)),
            seollal: full(turn.newYear),
            after: full(afterHoliday),
            from: write(holiday.from),
            to: write(lastOff),
          }),
    other: {
      text: fillTemplate(copy.other.text, { years: joined(SPLIT_YEARS.map((each) => shownYear(locale, each)), copy.other) }),
      rows: SPLIT_YEARS.filter((each) => each >= SPLIT_TABLE_FROM).map((each) => ({
        ...yearCell(locale, each),
        korea: write(lunarDayInSolar(each, 1, 1)),
        china: write(lunarDayInSolar(each, 1, 1, "chinese")),
        same: each === year,
      })),
    },
    turn: {
      text: fillTemplate(copy.turn.text, {
        lastDay: write(newYearEve(turn.newYear)),
        newYear: write(turn.newYear),
        chinaDate: write(china),
        ipchunDate: write(turn.ipchun.date),
        ipchunClock: clockText(locale, turn.ipchun),
      }),
      until: fillTemplate(copy.turn.until, { date: write(newYearEve(turn.newYear)) }),
      from: fillTemplate(copy.turn.from, { date: write(turn.newYear) }),
      dates: { year, newYear: turn.newYear, ipchun: turn.ipchun } satisfies TurnDates,
    },
    people: yearsBetween(BIRTH_YEAR_MIN, year - 1)
      .filter((birthYear) => branchOfYear(birthYear) === turn.ganji.branch)
      .map((birthYear) => ({
        ...yearCell(locale, birthYear),
        full: fullAgesIn(birthYear, year).after,
        counting: countingAge(birthYear, year),
        newYear: write(lunarDayInSolar(birthYear, 1, 1)),
        same: birthYear === year - 60,
      }))
      .reverse(),
  };
}

export type AbroadYearView = ReturnType<typeof abroadYearView>;
