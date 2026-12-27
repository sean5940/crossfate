/**
 * 띠 순서 쪽에 그릴 값이다. 띠와 간지와 날짜는 모두 엔진이 내고 여기서는 그 언어의 글자로만 옮긴다.
 * 올해와 내년 표시 때문에 지금 때를 인자로 받는다.
 */
import { BRANCH_FACTS, nearestSignYears, sixtyGanji, yearGanji, yearTurn, type Ganji } from "@crossfate/engines/birth-year";
import { compareDates } from "@crossfate/engines/birth-year/age";
import { branchName, stemName } from "@crossfate/narrate";

import { zodiacCopy, type ZodiacCopy, type ZodiacSignCopy } from "@/content/zodiac";
import { BRANCH_GLYPHS, STEM_GLYPHS } from "@/content/date-tools/codes";
import type { AppLocale } from "@/i18n/config";
import type { ZodiacLocale } from "@/i18n/zodiac-locales";
import { clockText, dateText, type DateTextLocale } from "@/lib/birth-year/text";
import { BIRTH_YEAR_MIN, hasAgeYear, yearsBetween } from "@/lib/birth-year/years";
import { fillTemplate } from "@/lib/fill-template";
import { yearClock } from "@/server/birth-year/clock";
import { shownYear } from "@/server/newyear/shown-year";

/** 한국 시각이다. 설날과 입춘과 올해를 모두 한국에서 센다. 번체의 설날과 입춘만 대만에서 센다. */
const KOREA_OFFSET = 540;
const TAIWAN_OFFSET = 480;

/** 그해 띠가 바뀌는 날과 입춘이다. 대만 사람에게 평생 알던 띠와 다른 답을 내지 않게 번체는 대만의 날짜로 본다. */
export const turnOf = (locale: AppLocale, year: number) => (locale === "zh-hant" ? yearTurn(year, "chinese", TAIWAN_OFFSET) : yearTurn(year, "korean", KOREA_OFFSET));

/** 육십갑자 표가 시작하는 갑자년이다. 120년이면 살아 있는 사람의 해가 거의 다 든다. */
export const SIXTY_FROM = 1924;

/** 색이 붙은 띠를 표로 주는 해다. */
export const COLOR_YEARS = yearsBetween(2018, 2031);

export function signOf(locale: ZodiacLocale, branch: number): ZodiacSignCopy {
  const sign = zodiacCopy(locale).signs[branch];
  if (sign === undefined) throw new RangeError(`지지 번호가 아니다: ${branch}`);
  return sign;
}

const colorIndex = (stem: number) => Math.floor(stem / 2);
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
export const glyphsOf = ({ stem, branch }: Ganji): string => STEM_GLYPHS.charAt(stem) + BRANCH_GLYPHS.charAt(branch);

/** 「갑술」, 「Gapsul (갑술)」, 일본어는 한자에 읽는 소리를 붙인다. 번체는 한자가 곧 이름이라 소리를 붙이지 않는다. */
export function writeGanji(locale: AppLocale, ganji: Ganji, sound: string): string {
  if (locale === "ko") return ganji.label;
  if (locale === "en") return `${capital(sound)} (${ganji.label})`;
  if (locale === "zh-hant") return glyphsOf(ganji);
  // 태국어의 지지 이름은 띠 이름(ชวด)이다. 간지는 만세력과 계산 방법 화면이 쓰는 소리로 적는다.
  if (locale === "th") return `${glyphsOf(ganji)} (${stemName(ganji.label.charAt(0), locale)}${branchName(ganji.label.charAt(1), locale)})`;
  return `${glyphsOf(ganji)}\uff08${sound}\uff09`;
}

export const ganjiText = (locale: ZodiacLocale, ganji: Ganji): string =>
  writeGanji(locale, ganji, `${zodiacCopy(locale).stems[ganji.stem]?.sound ?? ""}${signOf(locale, ganji.branch).sound}`);

/** 태어난 해의 답에 적는 띠다. 태국 사람은 띠를 동물 이름이 아니라 띠 이름으로 부른다. */
export const answerName = (locale: AppLocale, { name, sound }: ZodiacSignCopy): string => (locale === "th" ? sound : name);

/** 「푸른 개」 */
export function coloredAnimal(locale: ZodiacLocale, { stem, branch }: Ganji): string {
  const copy = zodiacCopy(locale);
  return fillTemplate(copy.colored, { color: copy.colors[colorIndex(stem)] ?? "", animal: signOf(locale, branch).name });
}

/** 「부터 까지」 를 잇는 글자다. */
export const RANGE_MARK: Readonly<Record<DateTextLocale, string>> = { ko: "~", en: "\u2013", ja: "\u301c", "zh-hant": "\uff5e", th: "\u2013" };

const KO_PARTS = [
  [6, "새벽"],
  [9, "아침"],
  [12, "오전"],
  [18, "오후"],
  [21, "저녁"],
  [24, "밤"],
] as const;
const twelve = (hour: number) => (hour % 12 === 0 ? 12 : hour % 12);

/** 표에 적는 두 시간이다. 「밤 11시~새벽 1시」 */
export function hoursText(locale: AppLocale, startHour: number, endHour: number): string {
  if (locale === "zh-hant") return `${startHour}\u9ede\uff5e${endHour}\u9ede`;
  if (locale === "th") return `${dotted(startHour)}\u2013${dotted(endHour)}\u00a0น.`;
  if (locale === "ja") return `${startHour}\u6642\u301c${endHour}\u6642`;
  if (locale === "en") return `${twelve(startHour)} ${half(startHour)}\u2013${twelve(endHour)} ${half(endHour)}`;
  const part = (hour: number) => KO_PARTS.find(([until]) => hour < until)?.[1] ?? "";
  return `${part(startHour)} ${twelve(startHour)}시~${part(endHour)} ${twelve(endHour)}시`;
}

const half = (hour: number) => (hour < 12 ? "am" : "pm");
/** 태국어로 적는 정각이다. 「01.00」 */
const dotted = (hour: number) => `${String(hour).padStart(2, "0")}.00`;

/** 둥근 판의 좁은 칸에 적는 두 시간이다. 단위까지 적으면 옆 칸에서 고리를 넘친다. */
export function hoursShort(locale: AppLocale, startHour: number, endHour: number): string {
  if (locale === "zh-hant" || locale === "th") return `${startHour}\u2013${endHour}`;
  if (locale === "ja") return `${startHour}\u301c${endHour}`;
  if (locale === "ko") return `${startHour}~${endHour}`;
  const [from, to] = [half(startHour), half(endHour)];
  return `${twelve(startHour)}${from === to ? "" : from}\u2013${twelve(endHour)}${to}`;
}

/** 브라우저에 넘기는 태어난 해 한 줄이다. 백 해쯤이라 화면에 나올 글자만 담는다. */
export interface FinderYear {
  year: number;
  branch: number;
  ganji: string;
  color: string;
  newYear: string;
  ipchun: string;
  order: "newYearFirst" | "ipchunFirst" | "sameDay";
  /** 그해 나이 쪽이 있는가다. */
  hasPage: boolean;
}

export function finderYear(locale: ZodiacLocale, year: number): FinderYear {
  const { ganji, newYear, ipchun } = turnOf(locale, year);
  const order = compareDates(newYear, ipchun.date);
  return {
    year,
    branch: ganji.branch,
    ganji: ganjiText(locale, ganji),
    color: coloredAnimal(locale, ganji),
    newYear: dateText(locale, newYear),
    ipchun: `${dateText(locale, ipchun.date)} ${clockText(locale, ipchun)}`,
    order: order === 0 ? "sameDay" : order < 0 ? "newYearFirst" : "ipchunFirst",
    hasPage: locale === "ko" && hasAgeYear(year),
  };
}

/** 해가 같으면 값이 늘 같아 언어와 해마다 한 번만 센다. */
const finderRows = new Map<string, FinderYear>();

/** 내년까지 담는다. 새해에 태어날 아이의 띠를 미리 찾는 사람이 많다. */
function finderTable(locale: ZodiacLocale, lastYear: number): readonly FinderYear[] {
  return yearsBetween(BIRTH_YEAR_MIN, lastYear).map((year) => {
    const key = `${locale}:${year}`;
    const row = finderRows.get(key) ?? finderYear(locale, year);
    finderRows.set(key, row);
    return row;
  });
}

/** 육십갑자 예순 칸이다. 한국어는 `/ganji` 가 맡아 이 표가 없다. */
function sixtyTable(locale: ZodiacLocale, copy: ZodiacCopy, caption: string) {
  const sixty = sixtyGanji(SIXTY_FROM);
  return {
    caption: fillTemplate(caption, { from: shownYear(locale, SIXTY_FROM), to: shownYear(locale, SIXTY_FROM + 119) }),
    columns: [0, 1, 2, 3, 4, 5].map((column) => `${column * 10 + 1}\u2013${column * 10 + 10}`),
    rows: copy.stems.map(({ sound }, stem) => ({
      stem,
      sound,
      glyph: STEM_GLYPHS.charAt(stem),
      color: copy.colors[colorIndex(stem)] ?? "",
      cells: sixty.filter(({ ganji }) => ganji.stem === stem).map(({ order, ganji, years }) => ({ order, ganji, years, sign: signOf(locale, ganji.branch) })),
    })),
  };
}

export function zodiacView(locale: ZodiacLocale, now: Date) {
  const copy = zodiacCopy(locale);
  const { thisYear, nextYear } = yearClock(now, KOREA_OFFSET);
  const cardinal: Readonly<Record<number, string>> = { 0: copy.wheel.north, 3: copy.wheel.east, 6: copy.wheel.south, 9: copy.wheel.west };
  const signs = BRANCH_FACTS.map(({ branch, startHour, endHour, lunarMonth, degrees }) => ({
    ...signOf(locale, branch),
    branch,
    glyph: BRANCH_GLYPHS.charAt(branch),
    hours: hoursText(locale, startHour, endHour),
    month: fillTemplate(copy.wheel.month, { month: lunarMonth }),
    degrees: fillTemplate(copy.wheel.degrees, { degrees }),
    facing: copy.table.compass[branch] ?? "",
    years: nearestSignYears(branch, thisYear),
    wheel: {
      hours: hoursShort(locale, startHour, endHour),
      months: fillTemplate(copy.wheel.month, { month: lunarMonth }),
      compass: cardinal[branch] ?? fillTemplate(copy.wheel.degrees, { degrees }),
    },
  }));
  const chantSounds = copy.chant.sounds ?? copy.signs.map(({ sound }) => sound);
  return {
    thisYear,
    nextYear,
    signs,
    finder: finderTable(locale, nextYear),
    chant: [0, 4, 8].map((first) => ({
      sounds: chantSounds.slice(first, first + 4),
      names: copy.signs.slice(first, first + 4).map(({ name }) => name),
    })),
    sixty: copy.sixty === undefined ? null : sixtyTable(locale, copy, copy.sixty.caption),
    colors: COLOR_YEARS.map((year) => {
      const ganji = yearGanji(year);
      return { year, stem: ganji.stem, branch: ganji.branch, ganji: ganjiText(locale, ganji), name: coloredAnimal(locale, ganji) };
    }),
  };
}

export type ZodiacView = ReturnType<typeof zodiacView>;
