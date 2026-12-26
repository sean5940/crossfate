/**
 * 공유 이미지 네 경로(result, match, group, newyear/r)에 나올 수 있는 정해진 글을 언어마다 모은다.
 * 글꼴을 자르는 `build.mts` 와 빠진 글자를 찾는 시험이 함께 쓴다. 사람이 넣은 글(별명)은 여기에 없다.
 */
import { ALL_GUA_KEYS } from "@crossfate/engines";
import { birthCellView, fallbackNames, typeNames } from "@crossfate/narrate";

import { fillCopy, newyearCopy } from "../../components/newyear/newyear-copy";
import { fortuneScreens } from "../../i18n/fortune-calendar-screens";
import { getMessages } from "../../i18n/messages";
import { isNewyearLocale, type NewyearLocale } from "../../i18n/newyear-locales";
import { DDI_SLUGS } from "../../server/newyear/constants";
import { loadNewyearReadings } from "../../server/newyear/texts";
import { buildSharedNewyearView } from "../../server/newyear/view";

import enMatch from "../../../../packages/narrate/src/locales/en/match.json";
import jaMatch from "../../../../packages/narrate/src/locales/ja/match.json";
import koMatch from "../../../../packages/narrate/src/locales/ko/match.json";
import thMatch from "../../../../packages/narrate/src/locales/th/match.json";
import viMatch from "../../../../packages/narrate/src/locales/vi/match.json";
import zhHantMatch from "../../../../packages/narrate/src/locales/zh-hant/match.json";
import enTypes from "../../../../packages/narrate/src/locales/en/types.json";
import jaTypes from "../../../../packages/narrate/src/locales/ja/types.json";
import koTypes from "../../../../packages/narrate/src/locales/ko/types.json";
import thTypes from "../../../../packages/narrate/src/locales/th/types.json";
import viTypes from "../../../../packages/narrate/src/locales/vi/types.json";
import zhHantTypes from "../../../../packages/narrate/src/locales/zh-hant/types.json";

const MATCH: Readonly<Record<NewyearLocale, Pick<typeof koMatch, "grades" | "card">>> = {
  ko: koMatch,
  en: enMatch,
  ja: jaMatch,
  "zh-hant": zhHantMatch,
  th: thMatch,
  vi: viMatch,
};

const MIXED_PREFIXES: Readonly<Record<NewyearLocale, readonly string[]>> = {
  ko: koTypes.mixedPrefixes,
  en: enTypes.mixedPrefixes,
  ja: jaTypes.mixedPrefixes,
  "zh-hant": zhHantTypes.mixedPrefixes,
  th: thTypes.mixedPrefixes,
  vi: viTypes.mixedPrefixes,
};

/** 2016~2027 년의 모든 날과 2월 29일의 띠 열둘이다. 자기 칸 이름이 모두 나온다. */
function cellNames(locale: NewyearLocale): string[] {
  const dates: string[] = [];
  for (let day = Date.UTC(2016, 0, 1); day < Date.UTC(2028, 0, 1); day += 86_400_000) dates.push(new Date(day).toISOString().slice(0, 10));
  for (let year = 1976; year < 2024; year += 4) dates.push(`${year}-02-29`);
  return [...new Set(dates.flatMap((date) => birthCellView({ date }, locale)?.name ?? []))];
}

/** 결과·궁합·그룹 그림의 글이다. 이름 자리에 쓰는 기본 이름은 `fallbackTexts` 에 따로 있다. */
export function sheetTexts(locale: NewyearLocale): string[] {
  const { ui } = getMessages(locale);
  return [
    ui.meta.brand,
    "?0123456789",
    ...Object.values(ui.og),
    ...Object.values(typeNames(locale)).map(({ name }) => name),
    ...MIXED_PREFIXES[locale],
    ...Object.values(MATCH[locale].grades),
    ...Object.values(MATCH[locale].card).flatMap((lines) => Object.values(lines)),
    ...cellNames(locale),
    fortuneScreens(locale)?.ogLine ?? "친구, 동료와 함께 보는 그룹 운세예요",
  ];
}

/** 신년 그림의 글이다. `title` 은 제목 칸이고 `body` 는 그 밖의 글이다. */
export async function newyearOgTexts(locale: NewyearLocale): Promise<{ title: string[]; body: string[] }> {
  if (!isNewyearLocale(locale)) return { title: [], body: [] };
  await loadNewyearReadings(locale);
  const { og, result } = newyearCopy(locale);
  const views = DDI_SLUGS.flatMap((slug) => [slug, ...ALL_GUA_KEYS.map((key) => `${key}-${slug}`)]).map((token) => buildSharedNewyearView(locale, token));
  const body = views.flatMap((view) => (view === null ? [] : [view.summary, fillCopy(result.ddiName, { name: view.ddi.ipchun.name })]));
  return { title: [og.title], body: [...new Set(body), og.brand] };
}

/** 별명이 없거나 그리지 못할 때 쓰는 이름이다. */
export function fallbackTexts(locale: NewyearLocale): string[] {
  return Object.values(fallbackNames(locale));
}
