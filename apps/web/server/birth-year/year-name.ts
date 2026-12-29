/** 해 이름의 뜻과 지난 같은 이름의 해를 셈으로 채운다. 글은 `content/birth-year/year-name.ko.ts` 에 있다. */
import { hasLeapMonth, lunarToSolar } from "@crossfate/engines";
import { yearGanji } from "@crossfate/engines/birth-year";
import type { CivilDate } from "@crossfate/engines/birth-year/age";

import { FAQ, MEANING, SOURCES_TITLE, yearStory } from "@/content/birth-year/year-name.ko";
import { BRANCH_GLYPHS, STEMS, STEM_GLYPHS } from "@/content/date-tools/codes";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import { clockText, dateText } from "@/lib/birth-year/text";

import { birthYearPack, signName } from "./packs";
import { newYearEve, yearNames } from "./view";

const CYCLE = 60;
const SIGNS = 12;
/** 단기는 서기에 2333을, 불기는 544를 더한 해다. */
const DANGI_OFFSET = 2333;
const BULGI_OFFSET = 544;

/** 지지마다 하루의 두 시간과 음력 한 달을 맡는다. 자는 밤 11시부터, 인은 음력 1월이다. */
const hourOf = (branch: number) => (branch * 2 + 23) % 24;
const lunarMonthOf = (branch: number) => ((branch + 10) % 12) + 1;

/** 「오후 1시부터 3시까지」. 오전과 오후가 갈리면 뒤에도 적는다. */
function hoursOf(locale: BirthYearLocale, branch: number): { from: string; to: string } {
  const start = hourOf(branch);
  const end = (start + 2) % 24;
  const text = (hour: number) => clockText(locale, { hour, minute: 0 });
  const sameHalf = start < end && start < 12 === end < 12;
  return { from: text(start), to: sameHalf ? (text(end).split(" ").at(-1) ?? "") : text(end) };
}

export interface LeapMonth {
  year: number;
  month: number;
  from: CivilDate;
  to: CivilDate;
}

/** 그해나 그 뒤에 처음 드는 윤달이다. 윤달은 세 해 안에 한 번은 든다. */
export function leapMonthFrom(year: number): LeapMonth {
  for (let at = year; at <= year + 3; at += 1) {
    for (let month = 1; month <= 12; month += 1) {
      if (!hasLeapMonth(at, month)) continue;
      const nextFirst = month === 12 ? { year: at + 1, month: 1 } : { year: at, month: month + 1 };
      return {
        year: at,
        month,
        from: lunarToSolar({ year: at, month, day: 1, leap: true }),
        to: newYearEve(lunarToSolar({ ...nextFirst, day: 1, leap: false })),
      };
    }
  }
  throw new RangeError(`${year}년부터 세 해 안에 윤달이 없다`);
}

/** 다섯 색마다의 앞 글자 둘과 연도 끝자리 둘이다. 갑으로 시작하는 해가 4로 끝난다. */
const colorColumns = (colors: readonly string[], stem: number) =>
  colors.map((name, element) => {
    const stems = [element * 2, element * 2 + 1];
    return {
      name,
      digits: stems.map((at) => (at + 4) % 10),
      stems: stems.map((at) => STEMS[at] ?? ""),
      current: stems.includes(stem),
    };
  });

export function yearNameView(locale: BirthYearLocale, year: number) {
  const pack = birthYearPack(locale);
  const story = yearStory(year);
  const names = yearNames(pack, year);
  const { stem, branch } = yearGanji(year);
  const other = stem % 2 === 0 ? year + 1 : year - 1;
  const otherNames = yearNames(pack, other);
  const firstStem = stem - (stem % 2);
  const leap = leapMonthFrom(year);
  const leapVars = { year, leapYear: leap.year, month: leap.month, from: dateText(locale, leap.from), to: dateText(locale, leap.to) };
  const cycle = { year, ganji: names.ganji, previous: year - CYCLE, next: year + CYCLE };
  const signVars = { sign: signName(pack, branch), previous: year - SIGNS, next: year + SIGNS };
  return {
    meaning: {
      title: fmt(MEANING.title, names),
      lead: MEANING.lead,
      letters: [
        {
          key: "front",
          glyph: STEM_GLYPHS.charAt(stem),
          sound: names.ganji.charAt(0),
          label: MEANING.front.label,
          text: fmt(MEANING.front.text, { ...names, letter: names.ganji.charAt(0), order: MEANING.orders[stem] ?? "" }),
        },
        {
          key: "back",
          glyph: BRANCH_GLYPHS.charAt(branch),
          sound: names.ganji.charAt(1),
          label: MEANING.back.label,
          text: fmt(MEANING.back.text, {
            ...names,
            ...hoursOf(locale, branch),
            letter: names.ganji.charAt(1),
            order: MEANING.orders[branch] ?? "",
            month: lunarMonthOf(branch),
          }),
        },
      ],
      digits: {
        title: MEANING.digits.title,
        text: fmt(MEANING.digits.text, { ...names, digit: year % 10 }),
        rows: MEANING.digits.rows,
        columns: colorColumns(pack.copy.colors, stem),
      },
      pair: fmt(other < year ? MEANING.pair.before : MEANING.pair.after, {
        ...names,
        other,
        otherGanji: otherNames.ganji,
        otherAnimal: otherNames.animal,
        first: STEMS[firstStem] ?? "",
        second: STEMS[firstStem + 1] ?? "",
      }),
      colorNote: story.colorNote,
    },
    tale: story.tale,
    past: story.past === null ? null : { ...story.past, lead: fmt(story.past.lead, cycle) },
    faq: {
      title: fmt(FAQ.title, { year }),
      items: [
        story.gold,
        { q: fmt(FAQ.nextSign.q, signVars), a: fmt(FAQ.nextSign.a, signVars) },
        { q: fmt(FAQ.leap.q, leapVars), a: fmt(leap.year === year ? FAQ.leap.inYear : FAQ.leap.later, leapVars) },
        { q: fmt(FAQ.eras.q, { year }), a: fmt(FAQ.eras.a, { dangi: year + DANGI_OFFSET, bulgi: year + BULGI_OFFSET }) },
      ],
    },
    sources: { title: SOURCES_TITLE, links: story.sources },
  };
}

export type YearNameView = ReturnType<typeof yearNameView>;
