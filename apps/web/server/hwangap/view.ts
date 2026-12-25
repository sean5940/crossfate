/** 환갑·칠순·팔순 쪽이 보일 해와 글을 셈한다. 해 숫자는 모두 요청한 순간에서 나온다. */
import { weekdayOf } from "@crossfate/engines/birth-year/age";
import { feastBirthYear, feastYear, type FeastId } from "@crossfate/engines/birth-year/korean-life";

import { HWANGAP_COPY, type MessageGroup, type NameItem } from "@/content/hwangap";
import { fmt } from "@/i18n/format";
import { yearClock, type YearClock } from "@/server/birth-year/clock";

const KOREA_OFFSET = 540;
const TABLE_YEARS = 10;
const MAIN: readonly FeastId[] = ["hwangap", "chilsun", "palsun"];
const SATURDAY = 6;
const INVITE_MONTH = 4;

export interface HeroFeast {
  id: FeastId;
  name: string;
  born: string;
  ages: string;
}

export interface NameRow extends NameItem {
  born: number;
  /** 만 나이로 챙길 때의 말이다. 만 나이로 챙기는 일이 확인되지 않은 이름은 null 이다. */
  full: string | null;
}

export interface TableRow {
  year: number;
  cells: readonly { id: FeastId; born: number; full: number | null }[];
}

const bornFor = (year: number, id: FeastId): number => {
  const born = feastBirthYear(year, id, "custom");
  if (born === null) throw new Error(`태어난 해를 셈할 수 없는 이름입니다: ${id}`);
  return born;
};

/** 두 셈법의 해가 같으면 null 이다. */
const otherBorn = (year: number, id: FeastId): number | null => {
  const full = feastBirthYear(year, id, "full");
  return full === bornFor(year, id) ? null : full;
};

/** 초대 글의 보기 날짜다. 4월 둘째 토요일이라 날짜와 요일이 어느 해에나 맞는다. */
function inviteDay(year: number): string {
  const first = weekdayOf({ year, month: INVITE_MONTH, day: 1 });
  return `${INVITE_MONTH}월 ${1 + ((SATURDAY - first + 7) % 7) + 7}일 토요일`;
}

export const twoDigits = (year: number): string => String(year % 100).padStart(2, "0");

export const hwangapClock = (now: Date): YearClock => yearClock(now, KOREA_OFFSET);

/** 제목의 해에 환갑·칠순·팔순인 사람이 태어난 해다. 메타 설명이 함께 쓴다. */
export function mainBirthYears(year: number): { hwangap: number; chilsun: number; palsun: number } {
  return { hwangap: bornFor(year, "hwangap"), chilsun: bornFor(year, "chilsun"), palsun: bornFor(year, "palsun") };
}

export function hwangapView(now: Date) {
  const { hero, names, faq, decade, party } = HWANGAP_COPY;
  const clock = hwangapClock(now);
  const year = clock.titleYear;
  const main = mainBirthYears(year);
  const nameOf = (id: FeastId): NameItem => {
    const item = names.items.find((one) => one.id === id);
    if (item === undefined) throw new Error(`이름 표에 없습니다: ${id}`);
    return item;
  };
  const other = year === clock.thisYear ? { copy: hero.nextYear, year: clock.nextYear } : { copy: hero.thisYear, year: clock.thisYear };
  const jingap = bornFor(year, "jingap");
  const faqVars = {
    year,
    next: year + 1,
    previous: year - 1,
    hwangap: main.hwangap,
    chilsun2: twoDigits(main.chilsun),
    jingap,
    jingap2: twoDigits(jingap),
    chilsunOfHwangap: feastYear(main.hwangap, "chilsun", "custom") ?? 0,
  };
  const lineVars = { saturday: inviteDay(year), short: twoDigits(main.chilsun) };
  return {
    clock,
    year,
    hero: {
      feasts: MAIN.map((id): HeroFeast => {
        const { name, age } = nameOf(id);
        const born = bornFor(year, id);
        return { id, name: fmt(hero.name, { year, name }), born: fmt(hero.born, { year: born }), ages: fmt(hero.ages, { counting: age, full: year - born }) };
      }),
      same: fmt(hero.same, { hwangap: main.hwangap }),
      differ: fmt(hero.differ, { chilsun: feastBirthYear(year, "chilsun", "full") ?? 0, palsun: feastBirthYear(year, "palsun", "full") ?? 0 }),
      otherYear: fmt(other.copy, { year: other.year, born: bornFor(other.year, "hwangap") }),
    },
    table: {
      columns: [decade.year, ...MAIN.map((id) => nameOf(id).name)],
      rows: Array.from({ length: TABLE_YEARS }, (_, index): TableRow => {
        const at = clock.thisYear + index;
        return { year: at, cells: MAIN.map((id) => ({ id, born: bornFor(at, id), full: otherBorn(at, id) })) };
      }),
    },
    party: party.groups.map((group): MessageGroup => ({ ...group, lines: group.lines.map((line) => ({ ...line, text: fmt(line.text, lineVars) })) })),
    faq: faq.items.map(({ q, a, links }) => ({ q: fmt(q, faqVars), a: fmt(a, faqVars), links })),
    names: names.items.map((item): NameRow => {
      const full = feastBirthYear(year, item.id, "full");
      const born = bornFor(year, item.id);
      return { ...item, born, full: full === null ? null : full === born ? names.fullSame : fmt(names.fullBorn, { year: full }) };
    }),
  };
}

export type HwangapView = ReturnType<typeof hwangapView>;
