/**
 * 나이표·해 소개·삼재 쪽에 그릴 값과 글을 만든다. 지금 때를 인자로 받아 새해가 되면 글이 저절로 넘어간다.
 * 화면 부품은 여기서 나온 글을 그대로 그린다.
 */
import { samjaeSignsIn, samjaeSpans, yearGanji, yearTurn, type SamjaeSpan, type YearTurn } from "@crossfate/engines/birth-year";
import { compareDates, countingAge, dayNumberOf, fullAgesIn, weekdayOf, type CivilDate } from "@crossfate/engines/birth-year/age";

import { kitAlt } from "@/components/newyear/newyear-copy";
import type { BirthYearLocale } from "@/i18n/birth-year-locales";
import { fmt } from "@/i18n/format";
import { clockText, dateText } from "@/lib/birth-year/text";
import { branchOfYear, type TurnDates, type TurnRow } from "@/lib/birth-year/turns";
import { BIRTH_YEAR_MIN, nearestYearInfo, yearsBetween } from "@/lib/birth-year/years";
import { termIn } from "@/server/jeolgi/terms";
import { kitAssetOfBranch } from "@/server/newyear/kit-names";

import { yearClock, type YearClock } from "./clock";
import { animalName, birthYearPack, signName, type BirthYearPack } from "./packs";
import type { MilestoneKey } from "./rules/types";

export type StageKey = "deul" | "nul" | "nal";

const SIGNS = Array.from({ length: 12 }, (_, branch) => branch);

const signList = (pack: BirthYearPack, branches: readonly number[]) =>
  branches.map((branch) => signName(pack, branch)).join(pack.copy.listJoin);

export function clockOf(locale: BirthYearLocale, now: Date): YearClock {
  return yearClock(now, birthYearPack(locale).rules.offsetMinutes);
}

/** 한 해의 설날과 입춘을 브라우저에 넘기는 짧은 꼴로 낸다. */
export function turnRow(locale: BirthYearLocale, year: number): TurnRow {
  const { rules } = birthYearPack(locale);
  const { newYear, ipchun } = yearTurn(year, rules.calendar, rules.offsetMinutes);
  return [year, newYear.month, newYear.day, ipchun.date.month, ipchun.date.day, ipchun.hour, ipchun.minute];
}

/** 만들 때마다 백 해 가까운 표를 다시 세지 않게 해마다 한 번만 센다. 해가 같으면 값이 늘 같다. */
const turnRows = new Map<string, TurnRow>();

/** `BIRTH_YEAR_MIN` 부터 올해까지의 설날과 입춘이다. */
export function turnTable(locale: BirthYearLocale, thisYear: number): readonly TurnRow[] {
  return yearsBetween(BIRTH_YEAR_MIN, thisYear).map((year) => {
    const key = `${locale}:${year}`;
    const row = turnRows.get(key) ?? turnRow(locale, year);
    turnRows.set(key, row);
    return row;
  });
}

export interface SignSamjae {
  previous: SamjaeSpan;
  current: SamjaeSpan | null;
  next: SamjaeSpan;
  /** 올해가 삼재면 몇째 해인지다. */
  stage: StageKey | null;
}

export function samjaeOf(branch: number, year: number): SignSamjae {
  const spans = samjaeSpans(branch, year);
  const at = spans.current?.indexOf(year) ?? -1;
  return { ...spans, stage: (["deul", "nul", "nal"] as const)[at] ?? null };
}

/** 지지 번호 차례의 띠 이름과 올해를 기준으로 본 삼재다. 브라우저 도구에 넘긴다. */
export function signFacts(locale: BirthYearLocale, year: number): readonly { name: string; alt: string; samjae: SignSamjae }[] {
  const pack = birthYearPack(locale);
  return SIGNS.map((branch) => ({
    name: signName(pack, branch),
    alt: kitAlt(locale, "grid", kitAssetOfBranch(branch)),
    samjae: samjaeOf(branch, year),
  }));
}

export type SignFact = ReturnType<typeof signFacts>[number];

function fullDate(locale: BirthYearLocale, pack: BirthYearPack, date: CivilDate): string {
  return `${fmt(pack.copy.samjae.yearCell, { year: date.year })} ${dateText(locale, date)}`;
}

export function ageIndexView(locale: BirthYearLocale, now: Date) {
  const pack = birthYearPack(locale);
  const { copy } = pack;
  const clock = clockOf(locale, now);
  const { thisYear, nextYear, titleYear, today } = clock;
  const rows = turnTable(locale, thisYear)
    .map(([year, month, day]) => ({
      year,
      ages: [thisYear, nextYear].map((at) => fullAgesIn(year, at).after),
      counting: countingAge(year, titleYear),
      branch: branchOfYear(year),
      sign: signName(pack, branchOfYear(year)),
      // 표는 휴대폰에서 여섯 칸이라 날짜가 한 줄에 들도록 짧게 적는다.
      newYear: fmt(copy.age.newYearCell, { month, day }),
    }))
    .reverse();
  const decades = [...new Set(rows.map(({ year }) => Math.floor(year / 10) * 10))].map((decade) => ({
    decade,
    id: `d${decade}`,
    jump: fmt(copy.age.jump, { decade }),
    title: fmt(copy.age.decadeTitle, { decade }),
    rows: rows.filter(({ year }) => Math.floor(year / 10) * 10 === decade),
  }));
  return {
    clock,
    title: copy.age.title,
    lead: fmt(copy.age.lead, { today: fullDate(locale, pack, today) }),
    columns: {
      year: copy.age.columns.year,
      full: [thisYear, nextYear].map((year) => fmt(copy.age.columns.full, { year })),
      counting: fmt(copy.age.columns.counting, { year: titleYear }),
      sign: copy.age.columns.sign,
      newYear: copy.age.columns.newYear,
    },
    decades,
    signsNote: fmt(copy.age.signsNote, { year: titleYear }),
    signs: SIGNS.map((branch) => ({
      branch,
      name: signName(pack, branch),
      years: rows
        .filter((row) => row.branch === branch)
        .map(({ year }) => fmt(copy.age.signItem, { year, age: fullAgesIn(year, titleYear).after })),
    })),
    links: {
      samjae: fmt(copy.nav.samjae, { year: titleYear }),
      yearInfo: { year: nearestYearInfo(titleYear), label: fmt(copy.nav.year, { year: nearestYearInfo(titleYear) }) },
    },
  };
}

export type AgeIndexView = ReturnType<typeof ageIndexView>;

/** 설날 하루 전, 곧 앞 해의 띠로 태어나는 마지막 날이다. */
export function newYearEve({ year, month, day }: CivilDate): CivilDate {
  const eve = new Date(Date.UTC(year, month - 1, day - 1));
  return { year: eve.getUTCFullYear(), month: eve.getUTCMonth() + 1, day: eve.getUTCDate() };
}

/** 띠가 바뀌는 날을 말하는 글이다. 해 소개와 해별 쪽이 시제가 다른 틀을 준다. */
export function turnText(
  locale: BirthYearLocale,
  pack: BirthYearPack,
  turn: YearTurn,
  templates: BirthYearPack["copy"]["year"]["turn"],
): string {
  const { newYear, ipchun, ganji, previousGanji } = turn;
  const order = compareDates(newYear, ipchun.date);
  const template = order === 0 ? templates.sameDay : order < 0 ? templates.newYearFirst : templates.ipchunFirst;
  return fmt(template, {
    lastDay: dateText(locale, newYearEve(newYear)),
    newYear: dateText(locale, newYear),
    ipchun: `${dateText(locale, ipchun.date)} ${clockText(locale, ipchun)}`,
    before: signName(pack, previousGanji.branch),
    after: signName(pack, ganji.branch),
  });
}

/** 천간 둘이 오행 하나를 이룬다. 갑·을이 나무, 병·정이 불이다. */
const elementOf = (stem: number) => Math.floor(stem / 2);

export function yearNames(pack: BirthYearPack, year: number) {
  const { copy } = pack;
  const ganji = yearGanji(year);
  return {
    year,
    ganji: ganji.label,
    stem: ganji.label.slice(0, 1),
    element: copy.elements[elementOf(ganji.stem)] ?? "",
    color: copy.colors[elementOf(ganji.stem)] ?? "",
    animal: animalName(pack, ganji.branch),
  };
}

/**
 * 엔진 표에 없는 해의 입춘을 절기 쪽(`/jeolgi`)이 싣는 한국천문연구원 값으로 바꾼다. 두 쪽이 같은 시각을 말하게 한다.
 * 엔진 표는 태어난 사람의 기둥을 가르므로 여기서 넣지 않는다.
 */
function withPublishedIpchun(turn: YearTurn, year: number): { turn: YearTurn; published: boolean } {
  const term = turn.ipchun.basis === "computed" ? termIn(year, "ipchun") : null;
  if (term === null) return { turn, published: false };
  const { hour, minute } = term;
  const date = { year, month: Number(term.date.slice(5, 7)), day: Number(term.date.slice(8)) };
  return { turn: { ...turn, ipchun: { ...turn.ipchun, date, hour, minute } }, published: true };
}

export function yearInfoView(locale: BirthYearLocale, year: number, now: Date) {
  const pack = birthYearPack(locale);
  const { copy, rules } = pack;
  const clock = clockOf(locale, now);
  const { thisYear, titleYear, today } = clock;
  const { turn, published } = withPublishedIpchun(yearTurn(year, rules.calendar, rules.offsetMinutes), year);
  const names = yearNames(pack, year);
  const tense = year > thisYear ? "future" : year === thisYear ? "current" : "past";
  const toNewYear = dayNumberOf(turn.newYear) - dayNumberOf(today);
  const newer = nearestYearInfo(titleYear);
  const { stage, branches } = samjaeSignsIn(year);
  const nextBranches = samjaeSignsIn(year + 1).branches;
  const born = (birthYear: number) => fmt(copy.year.born, { year: birthYear });
  return {
    clock,
    year,
    branch: turn.ganji.branch,
    title: fmt(copy.year.title, names),
    lead: fmt(copy.year.lead[tense], names),
    countdown:
      toNewYear > 0
        ? fmt(copy.year.countdown.future, { days: toNewYear })
        : toNewYear === 0
          ? copy.year.countdown.today
          : fmt(copy.year.countdown.past, { date: dateText(locale, turn.newYear) }),
    /** 더 새로운 해의 쪽이 있으면 맨 위에서 그리로 보낸다. */
    newer:
      newer > year
        ? { year: newer, label: fmt(tense === "past" ? copy.year.newer : copy.year.upcoming, { year, next: newer }) }
        : null,
    turn: {
      title: fmt(toNewYear > 0 ? copy.year.turnTitle.future : copy.year.turnTitle.past, { year }),
      text: turnText(locale, pack, turn, copy.year.turn),
      dates: { year, newYear: turn.newYear, ipchun: turn.ipchun } satisfies TurnDates,
      before: { branch: turn.previousGanji.branch, name: signName(pack, turn.previousGanji.branch) },
      after: { branch: turn.ganji.branch, name: signName(pack, turn.ganji.branch) },
      note: turn.ipchun.basis === "computed" ? fmt(published ? copy.year.draftNote : copy.year.computedNote, { year }) : null,
    },
    dates: {
      title: fmt(copy.year.datesTitle, { year }),
      items: rules.holidaysIn(year).map(({ key, date, from, to, substitute }) => ({
        key,
        name: copy.year[key],
        date: dateText(locale, date),
        weekday: copy.weekdays[weekdayOf(date)] ?? "",
        notes: [
          fmt(copy.year.holiday, { from: dateText(locale, from), to: dateText(locale, to) }),
          ...(substitute === null
            ? []
            : [
                fmt(copy.year.substitute, {
                  date: dateText(locale, substitute),
                  weekday: copy.weekdays[weekdayOf(substitute)] ?? "",
                }),
              ]),
        ],
      })),
    },
    samjae: {
      title: fmt(copy.year.samjaeTitle, { year }),
      branches,
      text: fmt(copy.year.samjae[stage], {
        signs: signList(pack, branches),
        last: year + (stage === "deul" ? 2 : 1),
        next: year + 1,
        nextSigns: signList(pack, nextBranches),
      }),
    },
    people: {
      title: fmt(copy.year.peopleTitle, names),
      note: fmt(copy.year.peopleNote, { ...names, same: year - 60 }),
      rows: yearsBetween(BIRTH_YEAR_MIN, year - 1)
        .filter((birthYear) => branchOfYear(birthYear) === turn.ganji.branch)
        .map((birthYear) => ({
          year: birthYear,
          full: fullAgesIn(birthYear, year).after,
          counting: countingAge(birthYear, year),
          same: birthYear === year - 60,
        }))
        .reverse(),
    },
    milestones: {
      title: fmt(copy.year.milestonesTitle, { year }),
      items: rules.milestonesIn(year).map(({ key, birthYear }: { key: MilestoneKey; birthYear: number }) => ({
        key,
        ...copy.year.milestones[key],
        born: born(birthYear),
      })),
    },
    ddi: signName(pack, turn.ganji.branch),
  };
}

export type YearInfoView = ReturnType<typeof yearInfoView>;

const TABLE_YEARS = 12;

export function samjaeView(locale: BirthYearLocale, now: Date) {
  const pack = birthYearPack(locale);
  const { copy } = pack;
  const clock = clockOf(locale, now);
  const { thisYear, nextYear, titleYear } = clock;
  const main = samjaeSignsIn(titleYear);
  const ongoing = samjaeSignsIn(thisYear);
  const sameSigns = ongoing.branches.join() === main.branches.join();
  return {
    clock,
    title: fmt(copy.samjae.title, { year: titleYear }),
    lead: fmt(copy.samjae.lead, {
      signs: signList(pack, main.branches),
      order: copy.stageOrder[main.stage],
      stage: copy.stage[main.stage],
    }),
    thisYearLead:
      titleYear === thisYear
        ? null
        : fmt(sameSigns ? copy.samjae.thisYearSame : copy.samjae.thisYearOther, {
            year: thisYear,
            signs: signList(pack, ongoing.branches),
            stage: copy.stage[ongoing.stage],
          }),
    branches: main.branches,
    table: yearsBetween(thisYear, thisYear + TABLE_YEARS - 1).map((year) => {
      const { stage, branches } = samjaeSignsIn(year);
      return {
        year,
        label: fmt(copy.samjae.yearCell, { year }),
        ganji: fmt(copy.samjae.ganjiCell, { ganji: yearGanji(year).label }),
        badge: year === thisYear ? copy.samjae.thisYear : year === nextYear ? copy.samjae.nextYear : null,
        signs: signList(pack, branches),
        stage: copy.stage[stage],
        starts: stage === "deul",
      };
    }),
    groups: [0, 1, 2, 3]
      .map((first) => {
        const branches = [first, first + 4, first + 8];
        const { current, next } = samjaeOf(first, thisYear);
        const span = current ?? next;
        return {
          branches,
          start: span[0],
          signs: signList(pack, branches),
          years: fmt(copy.samjae.groupYears, { animals: span.map((year) => animalName(pack, branchOfYear(year))).join("·") }),
          when:
            current === null
              ? fmt(copy.samjae.groupNext, { from: next[0], to: next[2] })
              : fmt(copy.samjae.groupNow, { from: current[0], to: current[2], next: next[0] }),
        };
      })
      .sort((a, b) => a.start - b.start),
  };
}

export type SamjaeView = ReturnType<typeof samjaeView>;

export type BirthYearPage = { kind: "age" } | { kind: "samjae" } | { kind: "year"; year: number } | { kind: "age_year"; year: number };

/** 검색 제목과 설명이다. */
export function birthYearSeo(locale: BirthYearLocale, page: BirthYearPage, now: Date) {
  const pack = birthYearPack(locale);
  const { copy, rules } = pack;
  const { thisYear, titleYear } = clockOf(locale, now);
  if (page.kind === "age") {
    const vars = { year: titleYear, from: BIRTH_YEAR_MIN, to: thisYear };
    return { heading: copy.age.title, title: fmt(copy.age.metaTitle, vars), description: fmt(copy.age.metaDescription, vars) };
  }
  if (page.kind === "samjae") {
    const { stage, branches } = samjaeSignsIn(titleYear);
    const vars = { year: titleYear, signs: signList(pack, branches), stage: copy.stage[stage] };
    return {
      heading: fmt(copy.samjae.title, vars),
      title: fmt(copy.samjae.metaTitle, vars),
      description: fmt(copy.samjae.metaDescription, vars),
    };
  }
  const { newYear, ipchun, ganji, previousGanji } = withPublishedIpchun(yearTurn(page.year, rules.calendar, rules.offsetMinutes), page.year).turn;
  if (page.kind === "age_year") {
    const vars = {
      year: page.year,
      at: titleYear,
      age: fullAgesIn(page.year, titleYear).after,
      counting: countingAge(page.year, titleYear),
      ganji: ganji.label,
      sign: signName(pack, ganji.branch),
      before: signName(pack, previousGanji.branch),
      lastDay: dateText(locale, newYearEve(newYear)),
    };
    return {
      heading: fmt(copy.ageYear.title, vars),
      title: fmt(copy.ageYear.metaTitle, vars),
      description: fmt(copy.ageYear.metaDescription, vars),
    };
  }
  const vars = {
    ...yearNames(pack, page.year),
    newYear: dateText(locale, newYear),
    ipchun: `${dateText(locale, ipchun.date)} ${clockText(locale, ipchun)}`,
  };
  return {
    heading: fmt(copy.year.title, vars),
    title: fmt(copy.year.metaTitle, vars),
    description: fmt(copy.year.metaDescription, vars),
  };
}
