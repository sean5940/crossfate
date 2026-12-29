/** 태어난 해 하나로 네 나라의 답을 그 언어의 글로 만든다. 순수 모듈이라 브라우저와 시험이 같이 쓴다. */
import { countingAge } from "@crossfate/engines/birth-year/age";
import {
  CAREFUL_COUNTRIES,
  carefulWeight,
  carefulYear,
  countedWeight,
  isBracketed,
  isNinesYear,
  nextCareful,
  nextNinesYear,
  taiSuiNames,
  yearBranch,
  type CarefulPerson,
  type CarefulWeight,
  type Sex,
} from "@crossfate/engines/birth-year/careful-years";

import type { CarefulYearCopy } from "@/content/careful-year";
import type { CarefulYearLocale } from "@/i18n/careful-year-locales";
import { fillTemplate } from "@/lib/fill-template";
import { shownYear } from "@/server/newyear/shown-year";

import { besideCarefulYear } from "./beside";
import { answerRows, type AnswerRow, type StripRow } from "./order";

/** 브라우저에 넘기는 글이다. 나머지 글은 서버가 그린다. */
export type FinderCopy = Pick<CarefulYearCopy, "signs" | "finder" | "count" | "who" | "result" | "strip"> & { names: CarefulYearCopy["table"]["taiwan"] };

export const finderCopy = ({ signs, finder, count, who, result, strip, table }: CarefulYearCopy): FinderCopy => ({ signs, finder, count, who, result, strip, names: table.taiwan });

export interface Birth {
  birthYear: number;
  /** 그해 설 전에 태어났으면 참이다. 띠만 앞 해로 센다. */
  early: boolean;
}

export const STRIP_YEARS = 12;

const SEXES = ["man", "woman"] as const satisfies readonly Sex[];
const HOW_MANY = ["none", "one", "two", "three", "four"] as const;

/** 두루 꼽는 나라가 몇인지다. 하나도 없고 일부에서만 꼽으면 `part` 다. `dropped` 는 일부에서만 꼽는 나라를 빼고 셌다는 뜻이다. */
function howMany(person: CarefulPerson, year: number): { many: (typeof HOW_MANY)[number] | "part"; dropped: boolean } {
  const weights = CAREFUL_COUNTRIES.map((country) => countedWeight(country, person, year));
  const full = weights.filter((weight) => weight === "full").length;
  const some = weights.includes("part");
  return { many: full === 0 && some ? "part" : (HOW_MANY[full] ?? "none"), dropped: full > 0 && some };
}

export interface CarefulAnswer {
  key: AnswerRow;
  label: string;
  /** 남녀의 답이 다른 나라만 `who` 가 있다. */
  lines: readonly { who: string | null; text: string; weight: CarefulWeight }[];
}

export function carefulAnswers(locale: CarefulYearLocale, copy: FinderCopy, { birthYear, early }: Birth, year: number) {
  const { result, count, finder, who } = copy;
  const shown = (one: number | null) => (one === null ? "" : shownYear(locale, one));
  const signYear = early ? birthYear - 1 : birthYear;
  const sign = yearBranch(signYear);
  const words = { year: shown(year), birth: shown(birthYear), beside: besideCarefulYear(locale, birthYear) ?? "", sign: copy.signs[sign] ?? "" };
  const [man, woman] = SEXES.map((sex): CarefulPerson => ({ birthYear, signYear, sex })) as [CarefulPerson, CarefulPerson];
  const one = carefulYear(man, year);
  const say = (template: string, more: Readonly<Record<string, string | number>> = {}) => fillTemplate(template, { ...words, ...more });

  const korea = (): string => {
    if (one.korea === "none") {
      const next = nextCareful("korea", man, year) ?? year;
      return say(result.korea.none, { from: shown(next), to: shown(next + 2) });
    }
    const from = year - ["deul", "nul", "nal"].indexOf(one.korea);
    return say(result.korea[one.korea], { from: shown(from), to: shown(from + 2) });
  };
  const nines = isNinesYear(birthYear, year);
  const nextNines = nextNinesYear(birthYear, year);
  const japan = (person: CarefulPerson): string => {
    const found = carefulYear(person, year).japan;
    if (found !== null) return say(result.japan[found.role], { age: found.age, mainAge: found.mainAge, mainYear: shown(year + found.mainAge - found.age) });
    const next = nextCareful("japan", person, year);
    if (next === null) return say(result.japan.over);
    const age = countingAge(birthYear, next);
    return say(isBracketed(person.sex, age) ? result.japan.nextMaybe : result.japan.none, { next: shown(next), age });
  };
  const names = taiSuiNames(sign, yearBranch(year)).map((name) => copy.names[name]);

  const answers: readonly CarefulAnswer[] = [
    { key: "korea", label: result.korea.label, lines: [{ who: null, text: korea(), weight: carefulWeight("korea", one) }] },
    {
      key: "nines",
      label: result.nines.label,
      lines: [
        {
          who: null,
          text: nines ? say(result.nines.yes, { age: countingAge(birthYear, year) }) : say(result.nines.no, { next: shown(nextNines), age: countingAge(birthYear, nextNines) }),
          weight: nines ? "full" : "none",
        },
      ],
    },
    { key: "japan", label: result.japan.label, lines: [man, woman].map((person) => ({ who: who[person.sex], text: japan(person), weight: carefulWeight("japan", carefulYear(person, year)) })) },
    {
      key: "taiwan",
      label: result.taiwan.label,
      lines: [{ who: null, text: say(result.taiwan[one.taiwan ?? "none"], { names: names.join(copy.names.join), next: shown(nextCareful("taiwan", man, year)) }), weight: carefulWeight("taiwan", one) }],
    },
    {
      key: "thailand",
      label: result.thailand.label,
      lines: [{ who: null, text: say(result.thailand[one.thailand ?? "none"], { next: shown(nextCareful("thailand", man, year)) }), weight: carefulWeight("thailand", one) }],
    },
  ];

  const [men, women] = [howMany(man, year), howMany(woman, year)];
  /** 본액의 앞뒤 해다. 줄에는 적히는데 수에는 들지 않아 그렇다고 밝힌다. */
  const near = [man, woman].some((person) => {
    const found = carefulYear(person, year).japan;
    return found !== null && found.age !== found.mainAge;
  });
  return {
    sign,
    born: say(finder.born),
    toDdi: say(finder.toDdi),
    earlyNote: early ? say(finder.earlyNote) : null,
    count: {
      title: men.many === women.many ? say(count.same[men.many]) : say(count.split),
      split: men.many === women.many ? null : [{ who: who.man, text: count.word[men.many] }, { who: who.woman, text: count.word[women.many] }],
      /** 줄에는 적히는데 수에 넣지 않은 것이다. */
      notes: [near ? count.near : null, men.dropped || women.dropped ? count.some : null].filter((one) => one !== null),
    },
    // 그 언어를 쓰는 사람의 나라부터 적는다.
    answers: answerRows(locale).flatMap((key) => answers.filter((answer) => answer.key === key)),
  };
}

/** 앞으로 열두 해에 줄마다 어떤 해인지다. */
export function carefulStrip({ birthYear, early }: Birth, from: number): Readonly<Record<StripRow, readonly CarefulWeight[]>> {
  const signYear = early ? birthYear - 1 : birthYear;
  const years = Array.from({ length: STRIP_YEARS }, (_, index) => from + index);
  const at = (sex: Sex, country: (typeof CAREFUL_COUNTRIES)[number]) => years.map((year) => carefulWeight(country, carefulYear({ birthYear, signYear, sex }, year)));
  return {
    korea: at("man", "korea"),
    nines: years.map((year) => (isNinesYear(birthYear, year) ? "full" : "none")),
    man: at("man", "japan"),
    woman: at("woman", "japan"),
    taiwan: at("man", "taiwan"),
    thailand: at("man", "thailand"),
  };
}
