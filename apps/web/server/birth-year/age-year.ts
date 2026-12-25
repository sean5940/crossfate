/** 태어난 해 하나의 쪽(`/age/<해>`)에 그릴 값과 글이다. 지금 때를 인자로 받아 새해가 되면 나이가 저절로 넘어간다. */
import { yearTurn } from "@crossfate/engines/birth-year";
import { countingAge, fullAgesIn } from "@crossfate/engines/birth-year/age";

import birthsKo from "@/content/birth-year/births.ko.json";
import eventsKo from "@/content/birth-year/events.ko.json";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import { dateText } from "@/lib/birth-year/text";
import { branchOfYear, type TurnDates } from "@/lib/birth-year/turns";
import { BIRTH_YEAR_MIN, hasAgeYear, yearsBetween } from "@/lib/birth-year/years";

import { birthYearPack, signName, type BirthYearPack } from "./packs";
import type { LifeStep } from "./rules/types";
import { clockOf, newYearEve, samjaeOf, turnText, yearNames } from "./view";

const EVENTS: Readonly<Record<string, readonly string[]>> = eventsKo;
const BIRTHS: Readonly<Record<string, number>> = birthsKo.years;
const LATEST_BIRTHS_YEAR = Math.max(...Object.keys(BIRTHS).map(Number));

export type ScreenFoldTime = "past" | "now" | "ahead";

export interface ScreenFold {
  key: LifeStep["key"] | "birth" | "now";
  year: number;
  name: string;
  note: string;
  when: string;
  /** `now` 는 「지금」 폭 하나뿐이다. 올해 맞는 잔치는 남은 일로 본다. */
  time: ScreenFoldTime;
}

function screenFolds(pack: BirthYearPack, birthYear: number, thisYear: number): readonly ScreenFold[] {
  const { screen } = pack.copy.ageYear;
  const fold = (key: ScreenFold["key"], year: number, name: string, note: string): ScreenFold => ({
    key,
    year,
    name,
    note,
    when:
      year === thisYear
        ? screen.now
        : fmt(year < thisYear ? screen.ago : screen.ahead, { count: Math.abs(year - thisYear) }),
    time: key === "now" ? "now" : year < thisYear ? "past" : "ahead",
  });
  const { ganji } = yearNames(pack, birthYear);
  const now = fold("now", thisYear, screen.names.now, fmt(screen.notes.now, { age: fullAgesIn(birthYear, thisYear).after }));
  return [
    fold("birth", birthYear, screen.names.birth, fmt(screen.notes.birth, { ganji })),
    now,
    ...pack.rules
      .lifeOf(birthYear)
      .map(({ key, year, name, note, noteYear = year }) => fold(key, year, screen.names[name], fmt(screen.notes[note], { at: noteYear }))),
  ].sort((a, b) => a.year - b.year || (a === now ? -1 : b === now ? 1 : 0));
}

export function ageYearView(locale: BirthYearLocale, birthYear: number, now: Date) {
  const pack = birthYearPack(locale);
  const { rules } = pack;
  const copy = pack.copy.ageYear;
  const clock = clockOf(locale, now);
  const { thisYear, nextYear, titleYear } = clock;
  const turn = yearTurn(birthYear, rules.calendar, rules.offsetMinutes);
  const names = yearNames(pack, birthYear);
  const { branch } = turn.ganji;
  const sign = signName(pack, branch);
  const before = signName(pack, turn.previousGanji.branch);
  const samjae = samjaeOf(branch, thisYear);
  const span = samjae.current ?? samjae.next;
  const births = BIRTHS[birthYear];
  const [older, younger] = [birthYear - 12, birthYear + 12];
  return {
    clock,
    branch,
    sign,
    title: fmt(copy.title, { year: birthYear }),
    lead: fmt(copy.lead, { ...names, sign, before, lastDay: dateText(locale, newYearEve(turn.newYear)) }),
    ages: [thisYear, nextYear].map((year) => {
      const full = fullAgesIn(birthYear, year);
      return {
        year,
        label: fmt(copy.yearCell, { year }),
        badge: year === thisYear ? copy.thisYear : copy.nextYear,
        full: fmt(copy.full, { age: full.after }),
        before: fmt(copy.before, { age: full.before ?? full.after }),
        counting: fmt(copy.countingValue, { age: countingAge(birthYear, year) }),
        // 연 나이는 생일을 보지 않으므로 생일이 지난 뒤의 만 나이와 같다.
        yearAge: fmt(copy.yearAgeValue, { age: full.after }),
      };
    }),
    facts: [
      {
        key: "new_year",
        name: fmt(copy.newYear, { year: birthYear }),
        value: dateText(locale, turn.newYear),
        note: fmt(copy.newYearNote, { sign }),
      },
      {
        key: "samjae",
        name: fmt(copy.samjae, { sign }),
        value: fmt(copy.samjaeValue, { from: span[0], to: span[2] }),
        note:
          samjae.stage === null
            ? fmt(copy.samjaeNext, { age: samjae.next[0] - birthYear, from: samjae.previous[0], to: samjae.previous[2] })
            : fmt(copy.samjaeNow, {
                order: pack.copy.stageOrder[samjae.stage],
                age: samjae.next[0] - birthYear,
                next: samjae.next[0],
              }),
      },
      { key: "hwangap", name: copy.hwangap, value: fmt(copy.yearCell, { year: birthYear + 60 }), note: copy.hwangapNote },
    ],
    turn: {
      title: fmt(pack.copy.year.turnTitle.past, { year: birthYear }),
      text: turnText(locale, pack, turn, copy.turn),
      dates: { year: birthYear, newYear: turn.newYear, ipchun: turn.ipchun } satisfies TurnDates,
      before,
      after: sign,
    },
    screen: {
      title: fmt(copy.screen.title, { year: birthYear }),
      folds: screenFolds(pack, birthYear, thisYear),
    },
    care: {
      title: fmt(copy.care.title, { year: birthYear }),
      items: rules.careOf(birthYear, thisYear).map(({ key, text, vars }) => ({
        key,
        name: copy.care.names[key],
        text: fmt(copy.care.texts[text], vars),
      })),
    },
    same: {
      title: fmt(copy.same.title, { sign }),
      text: [
        fmt(copy.same.color, names),
        (copy.nicknames as Readonly<Record<string, string>>)[birthYear] ?? null,
        fmt(younger <= thisYear ? copy.same.pairBoth : copy.same.pairOlder, { older, younger }),
        fmt(copy.same.sixty, { before: birthYear - 60, after: birthYear + 60 }),
      ]
        .filter((line) => line !== null)
        .join(" "),
      rows: yearsBetween(BIRTH_YEAR_MIN, thisYear)
        .filter((year) => year !== birthYear && branchOfYear(year) === branch)
        .map((year) => ({
          year,
          label: fmt(copy.same.row, { year }),
          gap: fmt(year < birthYear ? copy.same.older : copy.same.younger, { count: Math.abs(year - birthYear) }),
          age: fmt(copy.same.age, { at: titleYear, age: fullAgesIn(year, titleYear).after }),
          linked: hasAgeYear(year),
        })),
    },
    korea: {
      title: fmt(copy.korea.title, { year: birthYear }),
      events: EVENTS[birthYear] ?? [],
      births:
        births === undefined
          ? null
          : fmt(copy.korea.births, {
              count: births.toLocaleString("en-US"),
              latest: LATEST_BIRTHS_YEAR,
              ratio: (births / (BIRTHS[LATEST_BIRTHS_YEAR] ?? births)).toFixed(1),
            }),
      sourceUrl: birthsKo.sourceUrl,
    },
    share: {
      title: copy.share.title,
      text: fmt(copy.share.text, { year: birthYear, at: titleYear, age: fullAgesIn(birthYear, titleYear).after }),
    },
    neighbors: [birthYear - 1, birthYear + 1].filter(hasAgeYear).map((year) => ({ year, label: fmt(copy.neighbor, { year }) })),
  };
}

export type AgeYearView = ReturnType<typeof ageYearView>;
