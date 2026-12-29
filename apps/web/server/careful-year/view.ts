/**
 * 네 나라의 조심하는 해 쪽에 그릴 값이다. 띠와 해는 엔진이 내고 여기서는 그 언어의 글자로만 옮긴다.
 * 제목의 해가 때를 따라가 지금 때를 인자로 받는다.
 */
import { samjaeSignsIn } from "@crossfate/engines/birth-year";
import { carefulEverywhere, carefulWeight, carefulYear, taiSuiNames, YAKUDOSHI_AGES, yearBranch, type CarefulWeight } from "@crossfate/engines/birth-year/careful-years";

import { carefulYearCopy, type CarefulYearCopy } from "@/content/careful-year";
import type { CarefulYearLocale } from "@/i18n/careful-year-locales";
import { BIRTH_YEAR_MIN, yearsBetween } from "@/lib/birth-year/years";
import { STRIP_YEARS } from "@/lib/careful-year/answer";
import { besideCarefulYear } from "@/lib/careful-year/beside";
import { COUNTRY_ORDER, signCountries, type SignCountry } from "@/lib/careful-year/order";
import { fillTemplate } from "@/lib/fill-template";
import { yearClock } from "@/server/birth-year/clock";
import { shownYear } from "@/server/newyear/shown-year";

import { bornWords, carefulYearWords, eveOf, holdsIn, newYearFor, taiwanSigns, thailandSigns } from "./words";

/** 제목의 해가 넘어가는 때를 한국 시각으로 본다. */
const KOREA_OFFSET = 540;

const SIGNS = Array.from({ length: 12 }, (_, branch) => branch);

/** 태어난 해와 그해 설 전날의 달과 날이다. 백 줄 가까이 브라우저에 넘겨 숫자만 싣는다. */
export type EveRow = readonly [year: number, month: number, day: number];

/** 해가 같으면 설날이 늘 같아 한 번만 센다. */
const eves = new Map<string, EveRow>();

function eveRow(locale: CarefulYearLocale, year: number): EveRow {
  const key = `${locale}:${year}`;
  const found = eves.get(key);
  if (found !== undefined) return found;
  const { month, day } = eveOf(newYearFor(locale, year));
  const row: EveRow = [year, month, day];
  eves.set(key, row);
  return row;
}

/** 띠 하나를 그해에 나라마다 어떻게 보는지다. 태어난 해가 달라도 띠가 같으면 답이 같다. */
const signAt = (sign: number, year: number) => carefulYear({ birthYear: 1984 + sign, signYear: 1984 + sign, sex: "man" }, year);

export interface SignCell {
  text: string;
  weight: CarefulWeight;
}

function signCell(copy: CarefulYearCopy, country: SignCountry, sign: number, year: number): SignCell {
  const one = signAt(sign, year);
  const { none, taiwan, thailand } = copy.table;
  const weight = carefulWeight(country, one);
  if (country === "korea") return { weight, text: one.korea === "none" ? none : copy.stage[one.korea] };
  if (country === "thailand") return { weight, text: one.thailand === null ? none : thailand[one.thailand] };
  if (one.taiwan === null) return { weight, text: none };
  const names = taiSuiNames(sign, yearBranch(year)).map((name) => taiwan[name]);
  return { weight, text: names.length === 0 ? taiwan.temple : names.join(taiwan.join) };
}

/** 그 나라가 꼽는 띠다. 두루 꼽는 띠가 앞이고 일부에서만 꼽는 띠가 뒤다. */
function listedSigns(country: SignCountry, year: number): readonly number[] {
  if (country === "korea") return samjaeSignsIn(year).branches;
  if (country === "taiwan") return taiwanSigns(year, "self", "opposite", "side", "harm", "temple");
  return [...thailandSigns(year, "direct"), ...thailandSigns(year, "joint"), ...thailandSigns(year, "some")];
}

/** 세는나이 여든다섯까지 늘어놓는다. */
const bornYears = (sign: number, year: number) => yearsBetween(year - 84, year).filter((one) => yearBranch(one) === sign);

const byRing = (a: number, b: number) => a - b;
const step = (branch: number, count: number) => (branch + count) % 12;

/** 띠를 세는 나라의 사람에게 태어난 해까지 늘어놓는다. 일본은 나이표가 이 일을 해서 없다. */
function homeSigns(locale: CarefulYearLocale, copy: CarefulYearCopy, year: number) {
  const [country] = signCountries(locale);
  const { title, born } = copy.home;
  if (country !== COUNTRY_ORDER[locale][0] || title === undefined || born === undefined) return null;
  const signs = listedSigns(country, year).map((sign) => ({
    sign,
    name: copy.signs[sign] ?? "",
    // 한국은 세 띠의 이름표가 모두 같아 붙이지 않는다.
    tag: country === "korea" ? null : signCell(copy, country, sign, year),
    born: fillTemplate(born, bornWords(locale, bornYears(sign, year))),
  }));
  return { title, signs };
}

/** 그 나라의 판이다. 이름은 그림에 두른 띠만 적는다. */
function ringView(copy: CarefulYearCopy, country: SignCountry, year: number) {
  const shape = ringOf(country, year);
  const names = (wanted: CarefulWeight) => shape.marks.filter(({ weight }) => weight === wanted).map(({ sign }) => copy.short[sign] ?? "");
  const dotted = names("part");
  const { label, note } = copy.wheel.views[country];
  return { country, label, notes: dotted.length === 0 ? [note] : [note, copy.wheel.dotted], names: names("full"), dotted, ...shape };
}

/** 네 나라가 모두 꼽는 사람이다. 열아홉 살 여자는 해마다 들고 나머지는 자기 띠의 해를 맞은 사람이다. */
function everyoneIn(copy: CarefulYearCopy, year: number, say: (template: string) => string) {
  const signs = [...new Set(carefulEverywhere(year).map(({ birthYear }) => yearBranch(birthYear)))];
  const { title, text, nineteen, note } = copy.everyone;
  return { title, signs, text: say(text), notes: signs.includes(yearBranch(year)) ? [say(note), nineteen] : [nineteen] };
}

/** 판에 그릴 모양이다. 한국은 세모이고 대만의 여러 사당과 태국은 네모다. */
function ringOf(country: SignCountry, year: number) {
  const own = yearBranch(year);
  const corners = country === "korea" ? [...samjaeSignsIn(year).branches] : [0, 3, 6, 9].map((count) => step(own, count));
  return {
    corners: corners.sort(byRing),
    /** 태국에서만 맞은편 띠와 그해의 띠를 굵게 잇는다. */
    facing: country === "thailand" ? ([own, step(own, 6)] as const) : null,
    // 태국의 풀이는 네 띠만 말한다. 일부에서만 넣는 띠는 표에만 적는다.
    marks: listedSigns(country, year)
      .map((sign) => ({ sign, weight: carefulWeight(country, signAt(sign, year)) }))
      .filter(({ weight }) => country !== "thailand" || weight === "full"),
  };
}

function listsText({ lists }: CarefulYearCopy["pieces"]["taiwan"], year: number): string {
  if (taiwanSigns(year, "harm").length === 0) return lists.same;
  return taiwanSigns(year, "temple").length === 0 ? lists.media : lists.split;
}

export function carefulYearView(locale: CarefulYearLocale, now: Date) {
  const copy = carefulYearCopy(locale);
  const year = yearClock(now, KOREA_OFFSET).titleYear;
  const words = carefulYearWords(locale, year);
  const say = (template: string) => fillTemplate(template, words);
  const short = (signs: readonly number[]) => signs.map((sign) => copy.short[sign] ?? "");
  const countries = signCountries(locale);
  const born = (one: number) => ({ year: shownYear(locale, one), beside: besideCarefulYear(locale, one) });
  const signs = SIGNS.map((sign) => ({ sign, name: copy.short[sign] ?? "", cells: countries.map((country) => ({ country, ...signCell(copy, country, sign, year) })) }));
  return {
    year,
    /** 문장 틀에 그해의 값을 채운다. */
    say,
    eves: yearsBetween(BIRTH_YEAR_MIN, year).map((one) => eveRow(locale, one)),
    home: homeSigns(locale, copy, year),
    taiwanLists: say(listsText(copy.pieces.taiwan, year)),
    thailandSome: holdsIn(year, "some") ? say(copy.pieces.thailand.some) : null,
    ages: (["man", "woman"] as const).map((sex) => ({
      sex: copy.who[sex],
      rows: YAKUDOSHI_AGES[sex].map((age) => {
        const main = year - age + 1;
        return { age, bracket: sex === "woman" && age === 61, before: born(main + 1), main: born(main), after: born(main - 1) };
      }),
    })),
    everyone: everyoneIn(copy, year, say),
    ring: countries.map((country) => ringView(copy, country, year)),
    signs,
    tableNotes: signs.some(({ cells }) => cells.some(({ weight }) => weight === "part")) ? [copy.table.note, copy.table.faint] : [copy.table.note],
    years: Array.from({ length: STRIP_YEARS }, (_, index) => year + index).map((one) => ({
      year: one,
      label: fillTemplate(copy.years.yearCell, { year: shownYear(locale, one), beside: besideCarefulYear(locale, one) ?? "" }),
      cells: countries.map((country) => ({
        country,
        names: short(country === "taiwan" ? taiwanSigns(one, "self", "opposite", "side") : listedSigns(country, one).filter((sign) => carefulWeight(country, signAt(sign, one)) === "full")),
      })),
    })),
    faq: copy.faq.items.filter(({ when }) => holdsIn(year, when)).map(({ q, a }) => ({ q: say(q), a: say(a) })),
  };
}

export type CarefulYearView = ReturnType<typeof carefulYearView>;

/** 검색 결과와 문서 제목에 쓰는 글이다. */
export function carefulYearSeo(locale: CarefulYearLocale, now: Date): { title: string; description: string; heading: string } {
  const { seo, title } = carefulYearCopy(locale);
  const words = carefulYearWords(locale, yearClock(now, KOREA_OFFSET).titleYear);
  return { title: fillTemplate(seo.title, words), description: fillTemplate(seo.description, words), heading: fillTemplate(title, words) };
}
