/**
 * 네 나라의 조심하는 해 쪽에서 글 틀에 넣을 값이다. 띠와 해와 날짜는 엔진이 내고 여기서는 그 언어의 글자로만 옮긴다.
 * 시계를 읽지 않는다. 언어와 해가 같으면 늘 같은 값이 나온다.
 */
import {
  carefulEverywhere,
  piChongTie,
  samjaeSignsIn,
  taiSuiTie,
  YAKUDOSHI_AGES,
  yearBranch,
  yearTurn,
  type CivilDate,
  type PiChongTie,
  type TaiSuiTie,
} from "@crossfate/engines/birth-year";

import { carefulYearCopy } from "@/content/careful-year";
import type { CarefulYearLocale } from "@/i18n/careful-year-locales";
import { besideCarefulYear } from "@/lib/careful-year/beside";
import { dateText } from "@/lib/birth-year/text";
import { fillTemplate } from "@/lib/fill-template";
import { shownYear } from "@/server/newyear/shown-year";

type Join = (parts: readonly string[]) => string;

const joined =
  (mark: string): Join =>
  (parts) =>
    parts.join(mark);

/** 맨 끝 앞에만 다른 말을 두는 언어의 잇는 법이다. 둘뿐일 때의 말이 따로 있다. */
const listed =
  (comma: string, last: string, pair: string): Join =>
  (parts) =>
    parts.length < 3 ? parts.join(pair) : `${parts.slice(0, -1).join(comma)}${last}${parts.at(-1) ?? ""}`;

/** 숫자를 가운뎃점으로 길게 이으면 줄이 접히지 않아 화면 밖으로 나간다. 넷부터는 쉼표로 잇는다. */
const KOREAN_YEARS: Join = (parts) => parts.join(parts.length > 3 ? ", " : "·");
const ENGLISH = listed(", ", ", and ", " and ");
const THAI_NAMES = listed(" ", " และ", "และ");
const THAI_YEARS = listed(", ", " และ ", " และ ");

/** 띠 이름, 태어난 해, 사람을 죽 늘어놓는 법이다. */
const JOIN: Readonly<Record<CarefulYearLocale, { names: Join; years: Join; people: Join }>> = {
  ko: { names: joined("·"), years: KOREAN_YEARS, people: joined(", ") },
  en: { names: ENGLISH, years: ENGLISH, people: ENGLISH },
  ja: { names: joined("\u30fb"), years: joined("\u30fb"), people: joined("\u3001") },
  "zh-hant": { names: joined("\u3001"), years: joined("\u3001"), people: joined("\u3001") },
  th: { names: THAI_NAMES, years: THAI_YEARS, people: THAI_NAMES },
};

const SIGNS = Array.from({ length: 12 }, (_, branch) => branch);

const signsOf = <Tie extends string>(tieOf: (sign: number, at: number) => Tie | null, year: number, ...wanted: readonly Tie[]): readonly number[] =>
  wanted.flatMap((tie) => SIGNS.filter((sign) => tieOf(sign, yearBranch(year)) === tie));

/** 대만의 명단이다. 그해와 같은 띠, 맞은편 띠, 나머지 차례다. */
export const taiwanSigns = (year: number, ...ties: readonly TaiSuiTie[]): readonly number[] => signsOf(taiSuiTie, year, ...ties);

/** 태국의 명단이다. 함께 세는 띠는 그해의 띠를 맨 앞에 둔다. */
export function thailandSigns(year: number, tie: PiChongTie): readonly number[] {
  const own = yearBranch(year);
  return [...signsOf(piChongTie, year, tie)].sort((a, b) => Number(b === own) - Number(a === own));
}

/** 띠가 바뀌는 날을 세는 달력이다. 대만과 태국의 설은 한국의 설날과 하루 다른 해가 있다. */
const chinese = (year: number) => yearTurn(year, "chinese", 480);
const korean = (year: number) => yearTurn(year, "korean", 540);

/** 태어난 사람의 띠를 가르는 설이다. 한국의 띠를 앞에 두는 두 언어만 한국의 설날로 센다. */
export const newYearFor = (locale: CarefulYearLocale, year: number): CivilDate => (locale === "ko" || locale === "ja" ? korean(year) : chinese(year)).newYear;

/** 그 전날이다. */
export function eveOf({ year, month, day }: CivilDate): CivilDate {
  const at = new Date(Date.UTC(year, month - 1, day - 1));
  return { year: at.getUTCFullYear(), month: at.getUTCMonth() + 1, day: at.getUTCDate() };
}

/** 세는나이 9살부터 89살까지다. */
const NINES = [9, 19, 29, 39, 49, 59, 69, 79, 89] as const;
const STAGES = ["deul", "nul", "nal"] as const;

/** 태어난 해를 그 언어의 해와 잇는 말로 늘어놓는다. 번체는 민국 해로도 적는다. */
export const bornWords = (locale: CarefulYearLocale, years: readonly number[]): Readonly<Record<string, string>> => ({
  years: JOIN[locale].years(years.map((one) => String(shownYear(locale, one)))),
  minguos: JOIN[locale].years(years.map((one) => String(one - 1911))),
});

export type CarefulYearWords = Readonly<Record<string, string | number>>;

/** 언어와 해가 같으면 값이 늘 같아 한 번만 센다. 음력 설과 입춘을 세는 데 시간이 든다. */
const made = new Map<string, CarefulYearWords>();

export function carefulYearWords(locale: CarefulYearLocale, year: number): CarefulYearWords {
  const key = `${locale}:${year}`;
  const words = made.get(key) ?? makeWords(locale, year);
  made.set(key, words);
  return words;
}

function makeWords(locale: CarefulYearLocale, year: number): CarefulYearWords {
  const copy = carefulYearCopy(locale);
  const join = JOIN[locale];
  const names = (signs: readonly number[]) => join.names(signs.map((sign) => copy.signs[sign] ?? ""));
  const years = (list: readonly number[]) => join.years(list.map((one) => String(shownYear(locale, one))));
  const bornAt = (ages: readonly number[]) => ages.map((age) => year - age + 1);
  const oldestFirst = (list: readonly number[]) => [...list].sort((a, b) => a - b);
  const samjae = samjaeSignsIn(year);
  const from = year - STAGES.indexOf(samjae.stage);
  const nines = oldestFirst(bornAt(NINES));
  const end = eveOf(chinese(year + 1).newYear);
  return {
    year: shownYear(locale, year),
    beside: besideCarefulYear(locale, year) ?? "",
    be: year + 543,
    animal: copy.signs[yearBranch(year)] ?? "",
    krSigns: names(samjae.branches),
    krStage: copy.stage[samjae.stage],
    krFrom: shownYear(locale, from),
    krTo: shownYear(locale, from + 2),
    nines: years(nines),
    ninesMain: years(oldestFirst(bornAt([19, 29, 39, 49, 59]))),
    jpMen: years(bornAt(YAKUDOSHI_AGES.man)),
    jpWomen: years(bornAt(YAKUDOSHI_AGES.woman.filter((age) => age !== 61))),
    jpWoman61: shownYear(locale, year - 60),
    twBoth: names(taiwanSigns(year, "self", "opposite", "side")),
    twMedia: names(taiwanSigns(year, "harm")),
    twTemple: names(taiwanSigns(year, "temple")),
    thDirect: names(thailandSigns(year, "direct")),
    thJoint: names(thailandSigns(year, "joint")),
    thSome: names(thailandSigns(year, "some")),
    krNewYear: dateText(locale, korean(year).newYear),
    cnyDay: dateText(locale, chinese(year).newYear),
    cnyEndDay: dateText(locale, end),
    cnyEndYear: shownYear(locale, end.year),
    ipchun: dateText(locale, korean(year).ipchun.date),
    everyone: join.people(
      carefulEverywhere(year).map(({ birthYear, man, woman }) =>
        fillTemplate(man && woman ? copy.everyone.both : man ? copy.everyone.man : copy.everyone.woman, { birth: shownYear(locale, birthYear) }),
      ),
    ),
  };
}

/** 그해에 그 말이 맞는가다. 대만의 두 명단이 갈리는 해와 태국에서 일부만 넣는 띠가 있는 해가 따로 있다. */
export function holdsIn(year: number, when: string | undefined): boolean {
  if (when === undefined) return true;
  if (when === "split") return taiwanSigns(year, "harm").length > 0 && taiwanSigns(year, "temple").length > 0;
  if (when === "some") return thailandSigns(year, "some").length > 0;
  throw new Error(`모르는 때다: ${when}`);
}
