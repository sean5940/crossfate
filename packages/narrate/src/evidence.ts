/**
 * 판정 근거와 체계별 요약을 화면 언어로 짓는다.
 *
 * 판정 규칙(@crossfate/axes)은 근거를 값으로만 담는다. 여기서 언어별 틀
 * (locales/<언어>/basis.json)과 이름 사전(names.json)으로 문장을 만든다.
 * 근거는 접힌 곳에서 "어떻게 이런 판단이 나왔나요"를 펼친 사람만 보지만
 * 신뢰를 만드는 정보라 다른 언어에서도 빠짐없이 옮긴다.
 */

import type { AxisId, Basis, BasisBody, BasisTerm } from "@crossfate/axes";
import {
  SIGNS,
  THAI_DAYS,
  type AllReadings,
  type SystemId,
  type ThaiDayKey,
} from "@crossfate/engines";

import { fmt } from "./format";
import type { Locale } from "./locale";
import {
  axisNames,
  bodyName,
  branchName,
  numberName,
  sajuElementName,
  signName,
  stemName,
  systemLabel,
  tenGodName,
  thaiDayNames,
  thaiHouseName,
  westernElementName,
  westernModeName,
} from "./names";
import { pack } from "./packs";

function terms(items: BasisTerm[], locale: Locale): string {
  const t = pack(locale).basis;
  return items
    .map((item) =>
      fmt(t.term, {
        names: item.gods.map((g) => tenGodName(g, locale)).join(t.nameSep),
        n: item.n,
      }),
    )
    .join(t.listSep);
}

function westernParts(parts: BasisBody[], attr: "element" | "mode", locale: Locale): string {
  const t = pack(locale).basis;
  return parts
    .map((p) => {
      const sign = SIGNS[p.sign]!;
      return fmt(t.westernPart, {
        body: bodyName(p.body, locale),
        sign: signName(p.sign, locale),
        attr:
          attr === "element"
            ? westernElementName(sign.element, locale)
            : westernModeName(sign.mode, locale),
      });
    })
    .join(t.listSep);
}

const planetOf = (day: ThaiDayKey, locale: Locale) => thaiDayNames(day, locale).planet;

/** 근거 한 줄을 화면 언어로 짓는다. */
export function renderBasis(basis: Basis, locale: Locale): string {
  const t = pack(locale).basis;
  switch (basis.key) {
    case "saju.list":
      return terms(basis.items, locale);
    case "saju.vs":
      return fmt(t.vs, { left: terms(basis.left, locale), right: terms(basis.right, locale) });
    case "saju.wealthPosition":
      return fmt(t.wealthPosition, { early: basis.early, late: basis.late });
    case "saju.pillarPosition":
      return fmt(t.pillarPosition, { early: basis.early, late: basis.late });
    case "saju.luckNow":
      return fmt(t.luckNow, {
        age: basis.age,
        luck: tenGodName(basis.luck, locale),
        year: tenGodName(basis.year, locale),
      });
    case "saju.yearPillar":
      return fmt(t.yearPillar, {
        year: basis.year,
        stem: stemName(basis.stem, locale),
        branch: branchName(basis.branch, locale),
        god: tenGodName(basis.god, locale),
      });
    case "saju.yearGod":
      return fmt(t.yearGod, { god: tenGodName(basis.god, locale) });
    case "thai.born":
      return fmt(t.thaiBorn, {
        day: thaiDayNames(basis.day, locale).name,
        planet: planetOf(basis.day, locale),
      });
    case "thai.planetKeyword":
      return fmt(t.thaiPlanetKeyword, {
        planet: planetOf(basis.day, locale),
        keyword: thaiDayNames(basis.day, locale).keyword,
      });
    case "thai.planet":
      return fmt(t.thaiPlanet, { planet: planetOf(basis.day, locale) });
    case "thai.house":
      return fmt(t.thaiHouse, {
        house: thaiHouseName(basis.house, locale),
        planet: planetOf(basis.day, locale),
      });
    case "thai.twoHouses":
      return fmt(t.thaiTwoHouses, {
        h1: thaiHouseName(basis.a.house, locale),
        p1: planetOf(basis.a.day, locale),
        h2: thaiHouseName(basis.b.house, locale),
        p2: planetOf(basis.b.day, locale),
      });
    case "western.elements":
      return westernParts(basis.parts, "element", locale);
    case "western.modes":
      return westernParts(basis.parts, "mode", locale);
    case "western.asc":
      return fmt(t.westernAsc, { sign: signName(basis.sign, locale) });
    case "western.noAsc":
      return fmt(t.westernNoAsc, { sign: signName(basis.sun, locale) });
    case "numerology.blend":
      return fmt(t.numBlend, {
        life: basis.life,
        name: numberName(basis.life, locale),
        gift: basis.gift,
      });
    case "numerology.life":
      return fmt(basis.master ? t.numLifeMaster : t.numLife, { life: basis.life });
    case "numerology.personalYear":
      return fmt(basis.year === null ? t.numPersonalYear : t.numPersonalYearOf, {
        year: basis.year ?? "",
        n: basis.n,
        name: numberName(basis.n, locale),
      });
    case "match.pairs":
      // 근거의 axis 는 궁합 축이 아니라 개인 소축 아이디라 이름 사전의 AxisId 로 읽는다.
      return basis.pairs
        .map((p) =>
          fmt(t.matchPair, { axis: axisNames(p.axis as AxisId, locale).label, a: p.a, b: p.b }),
        )
        .join(t.matchSep);
  }
}

/** 체계마다 무엇을 계산했는지 한 줄씩. 결과 화면 맨 아래 접힘에 쓴다. */
export function systemSummaries(
  readings: AllReadings,
  locale: Locale,
): Array<{ system: SystemId; name: string; summary: string }> {
  return summariesOf(readings, locale);
}

/**
 * 네 기둥을 한 줄로 적는 방식. 한국어·한자권은 천간과 지지를 붙여 쓰고('갑자 병인'),
 * 영어처럼 지지를 소문자로 옮긴 언어도 붙여 쓴다('Jiazi Bingyin'). 베트남어는 한
 * 기둥이 두 낱말이라('Giáp Tý') 기둥 사이를 쉼표로 가른다.
 */
const PILLAR_STYLE: Partial<Record<Locale, { inner: string; outer: string }>> = {
  vi: { inner: " ", outer: ", " },
};

function summariesOf(
  readings: AllReadings,
  locale: Locale,
): Array<{ system: SystemId; name: string; summary: string }> {
  const t = pack(locale).basis;
  const saju = readings.saju.raw;
  const thai = readings.thai.raw;
  const western = readings.western.raw;
  const num = readings.numerology.raw;
  const day = thaiDayNames(thai.day.key, locale);

  const style = PILLAR_STYLE[locale] ?? { inner: "", outer: " " };
  const pillars = [saju.year, saju.month, saju.day, saju.hour]
    .filter((p): p is NonNullable<typeof p> => p !== null)
    .map((p) => `${stemName(p.stem, locale)}${style.inner}${branchName(p.branch, locale)}`)
    .join(style.outer);

  const summaries: Record<SystemId, string> = {
    saju: fmt(t.summarySaju, {
      pillars,
      stem: stemName(saju.day.stem, locale),
      element: sajuElementName(saju.dayElement, locale),
    }),
    thai: fmt(t.summaryThai, { day: day.name, planet: day.planet, keyword: day.keyword }),
    western: fmt(t.summaryWestern, {
      sun: signName(western.sun.sign.index, locale),
      moon: signName(western.moon.sign.index, locale),
      asc: western.asc
        ? fmt(t.summaryWesternAsc, { sign: signName(western.asc.sign.index, locale) })
        : "",
    }),
    numerology: fmt(t.summaryNumerology, {
      life: num.lifePath.n,
      name: numberName(num.lifePath.n, locale),
      gift: num.birthday.n,
    }),
  };

  return (["saju", "thai", "western", "numerology"] as const).map((system) => ({
    system,
    name: systemLabel(system, locale),
    summary: summaries[system],
  }));
}

/** 태국 점성술 해설에 싣는 요일표. 수요일은 낮과 밤으로 나눈다. */
const THAI_ORDER: ThaiDayKey[] = ["sun", "mon", "tue", "wed", "wedNight", "thu", "fri", "sat"];

export function thaiDayTable(locale: Locale) {
  return THAI_ORDER.map((key) => ({
    key,
    colorHex: THAI_DAYS[key].colorHex,
    ...thaiDayNames(key, locale),
  }));
}
