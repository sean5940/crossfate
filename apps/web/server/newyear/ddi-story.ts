/**
 * 띠 열두 쪽에 붙는 긴 글이다. 언어마다 `content/newyear/ddi/<언어>.json` 한 파일이고 서버에서만 읽는다.
 * 글을 더하는 언어는 파일을 넣고 `DDI_STORY_UPDATED` 에 고친 날을 적는다. 표에 없는 언어의 띠 쪽은 이 글의 구획 없이 그대로다.
 */
import { jieEntry, JIE_TERM_ORDER, yearGanji } from "@crossfate/engines";

import { GREETING_KINDS, type GreetingKind } from "@/lib/newyear/card-link";
import { hreflangOf } from "@/server/seo/locales";
import copyByLocale from "@/i18n/newyear-ddi-story.json";
import type { NewyearLocale } from "@/i18n/newyear-locales";

import { DDI_SLUGS, NEWYEAR_TARGET_YEAR, type DdiSlug } from "./constants";

export { GREETING_KINDS, type GreetingKind };

export interface DdiStory {
  /** 첫 화면의 답 두 문장이다. */
  lead: readonly string[];
  why: { title: string; sentences: readonly string[] };
  born: readonly { year: number; sentences: readonly string[] }[];
  /** `month` 는 절기로 나눈 달이다. 3월은 경칩부터 청명 앞날까지다. */
  months: readonly { year: number; month: number; sentences: readonly string[] }[];
  greetings: Readonly<Record<GreetingKind, string>>;
}

/** 띠 쪽의 긴 글을 마지막으로 고친 날이다. 화면·구조화 데이터·사이트맵이 함께 읽는다. 글이 없는 언어는 날짜도 없다. */
export const DDI_STORY_UPDATED: Readonly<Partial<Record<NewyearLocale, string>>> = {
  ko: "2026-12-25",
  en: "2026-12-25",
  ja: "2026-12-25",
  "zh-hant": "2026-12-26",
  th: "2026-12-26",
};

/** 모음 쪽을 마지막으로 고친 날이다. 화면·구조화 데이터·사이트맵이 함께 읽는다. */
export const ddiHubUpdated = (locale: NewyearLocale): string => (locale === "zh-hant" || locale === "th" ? "2026-12-26" : "2026-12-25");

/** 이 해부터 태어난 아이의 글은 부모에게 하는 말이다. */
export const STORY_CHILD_FROM = 2014;

/** 2027년의 양과 어떤 사이인가. 화면의 실과 「왜」 그림이 함께 읽는다. */
export type DdiTie = "self" | "trio" | "pair" | "season" | "opposite" | "apart" | "mend" | "none";

/** 뱀은 방합, 개는 형이면서 파다. 소와 말처럼 이름이 둘 붙는 띠는 글이 먼저 말하는 이름을 쓴다. */
export const DDI_TIES: Readonly<Record<DdiSlug, DdiTie>> = {
  rat: "apart",
  ox: "opposite",
  tiger: "none",
  rabbit: "trio",
  dragon: "none",
  snake: "season",
  horse: "pair",
  goat: "self",
  monkey: "none",
  rooster: "none",
  dog: "mend",
  pig: "trio",
};

/** 실로 잇는 사이다. 화면의 풀이도 이 차례다. */
export const THREAD_TIES = ["trio", "pair", "season", "opposite", "apart", "mend"] as const satisfies readonly DdiTie[];
export type ThreadTie = (typeof THREAD_TIES)[number];

export const branchesOfTie = (tie: DdiTie): readonly number[] =>
  DDI_SLUGS.flatMap((slug, branch) => (DDI_TIES[slug] === tie ? [branch] : []));

export type DdiStoryCopy = (typeof copyByLocale)["ko"];

export function ddiStoryCopy(locale: NewyearLocale): DdiStoryCopy {
  return copyByLocale[locale];
}

/** 그 언어의 글 파일이다. 글이 있는 언어는 `DDI_STORY_UPDATED` 가 정한다. 표에 없는 언어는 파일을 부르지 않고 null 이다. */
export async function loadDdiStories(locale: NewyearLocale): Promise<Readonly<Record<DdiSlug, DdiStory>> | null> {
  if (DDI_STORY_UPDATED[locale] === undefined) return null;
  const file = (await import(`../../content/newyear/ddi/${locale}.json`)) as { default: Record<DdiSlug, DdiStory> };
  return file.default;
}

/** 띠 하나의 글만 낸다. 다른 띠의 글을 그 쪽에 싣지 않는다. */
export async function loadDdiStory(locale: NewyearLocale, slug: DdiSlug): Promise<DdiStory | null> {
  return (await loadDdiStories(locale))?.[slug] ?? null;
}

const KST_OFFSET_MS = 540 * 60_000;
const DAY_MS = 86_400_000;

/** 절기가 드는 한국 날짜의 0시를 UTC 로 적은 값이다. `index` 0 이 입춘이고 넘치면 다음 해로 간다. */
function termDay(year: number, index: number): number {
  const term = JIE_TERM_ORDER[index % 12];
  if (term === undefined) throw new RangeError(`절기 번호가 아니다: ${index}`);
  return Math.floor((jieEntry(year + Math.floor(index / 12), term).at.getTime() + KST_OFFSET_MS) / DAY_MS) * DAY_MS;
}

/** 절기로 나눈 달의 첫날과 끝날이다. 1월은 소한부터 입춘 앞날까지라 앞 해의 마지막 달로 센다. */
export function solarMonthRange(year: number, month: number): { from: Date; to: Date } {
  const [base, index] = month === 1 ? [year - 1, 11] : [year, month - 2];
  return { from: new Date(termDay(base, index)), to: new Date(termDay(base, index + 1) - DAY_MS) };
}

/** 신년 화면의 날짜다. 태국어는 해를 불기로 적는다. */
export const dateFormat = (locale: NewyearLocale, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(`${hreflangOf(locale)}-u-ca-${locale === "th" ? "buddhist" : "gregory"}`, { ...options, timeZone: "UTC" });

/** 「4월 5일부터 5월 5일까지」. 2027년이 아닌 해의 달은 첫날에 해를 적는다. */
export function solarMonthText(locale: NewyearLocale, year: number, month: number): string {
  const { from, to } = solarMonthRange(year, month);
  const day = { month: "long", day: "numeric" } as const;
  const first = dateFormat(locale, year === NEWYEAR_TARGET_YEAR ? day : { ...day, year: "numeric" }).format(from);
  const { monthRange } = ddiStoryCopy(locale).story;
  return monthRange.replace("{from}", first).replace("{to}", dateFormat(locale, day).format(to));
}

/** 문장을 한 문단으로 잇는다. 일본어와 중국어는 문장 사이를 띄지 않는다. */
export const joinSentences = (locale: NewyearLocale, sentences: readonly string[]): string =>
  sentences.join(locale === "ja" || locale === "zh-hant" ? "" : " ");

/** 「2026년 12월 25일 고침」 */
export function updatedText(locale: NewyearLocale, date: string): string {
  const day = dateFormat(locale, { year: "numeric", month: "long", day: "numeric" }).format(new Date(`${date}T00:00:00Z`));
  return ddiStoryCopy(locale).updated.replace("{date}", day);
}

const STEMS_HAN = [..."\u7532\u4e59\u4e19\u4e01\u620a\u5df1\u5e9a\u8f9b\u58ec\u7678"];
const BRANCHES_HAN = [..."\u5b50\u4e11\u5bc5\u536f\u8fb0\u5df3\u5348\u672a\u7533\u9149\u620c\u4ea5"];

/** 그해의 간지 이름이다. 간지로 해를 부르지 않는 언어는 null 이다. */
export function birthGanjiName(locale: NewyearLocale, year: number): string | null {
  const { stem, branch, label } = yearGanji(year);
  if (locale === "ko") return label;
  if (locale === "ja" || locale === "zh-hant") return `${STEMS_HAN[stem] ?? ""}${BRANCHES_HAN[branch] ?? ""}`;
  return null;
}
