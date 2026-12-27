/** 띠 궁합 허브와 띠마다의 쪽이 다는 메타와 구조화 데이터다. */
import type { Metadata } from "next";

import { verdictOf } from "@crossfate/engines/zodiac-match";

import { frameCopy } from "@/components/ui/frame-copy";
import { loadZodiacHub, ZODIAC_MATCH_UPDATED, zodiacMatchUi } from "@/content/zodiac-match";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import type { ZodiacPair } from "@/lib/zodiac-match/address";
import { loadZodiacEyes } from "@/lib/zodiac-match/load";
import { joinText, lineKey, pairVars } from "@/lib/zodiac-match/words";
import type { DdiSlug } from "@/server/newyear/constants";
import { signNames } from "@/server/zodiac-match/names";

import { alternatesMetadata } from "./alternates";
import { breadcrumbJsonLdBlock, webPageJsonLdBlock } from "./page-json-ld";
import { publicPageHeading, publicPageTitle } from "./page-seo";
import { findPublicPage, type PublicPage } from "./public-pages";
import { pairCardPreview, sharePreview } from "./share-cards";

/** 허브면 null 이다. */
type Target = DdiSlug | null;

function pageOf(target: Target): PublicPage {
  const key = target === null ? "zodiac_match_index" : `zodiac_match:${target}`;
  const page = findPublicPage(key);
  if (!page) throw new Error(`${key} 가 공개 페이지 등록표에 없습니다`);
  return page;
}

/** 띠 쪽의 설명은 화면 맨 위 답의 앞 두 문장이다. */
async function descriptionOf(target: Target, locale: ZodiacMatchLocale): Promise<string> {
  if (target === null) return zodiacMatchUi(locale).seo.hubDescription;
  return joinText(locale, (await loadZodiacEyes(locale))[target].lead.slice(0, 2));
}

export async function zodiacMatchMetadata(target: Target, locale: ZodiacMatchLocale): Promise<Metadata> {
  const page = pageOf(target);
  const text = { title: publicPageTitle(page, locale), description: await descriptionOf(target, locale) };
  return { ...text, alternates: alternatesMetadata(page, locale), ...sharePreview(page, locale, text) };
}

/** 누가 보낸 짝의 주소다. 색인하지 않고 대표 주소는 허브다. 미리보기만 그 짝의 그림과 글이다. */
export async function sentPairMetadata(pair: ZodiacPair, locale: ZodiacMatchLocale): Promise<Metadata> {
  const ui = zodiacMatchUi(locale);
  const { lines } = await loadZodiacHub(locale);
  const name = fmt(ui.pair, pairVars(signNames(locale), pair.a, pair.b));
  const title = fmt(ui.shareText, { pair: name, said: ui.said[verdictOf(pair.a, pair.b)] });
  const description = lines[lineKey(pair.a, pair.b)] ?? ui.seo.hubDescription;
  return {
    ...(await zodiacMatchMetadata(null, locale)),
    robots: { index: false, follow: true },
    ...pairCardPreview(pair, locale, { title, description }),
  };
}

export async function zodiacMatchJsonLd(target: Target, locale: ZodiacMatchLocale): Promise<readonly string[]> {
  const page = pageOf(target);
  const name = publicPageHeading(page, locale);
  const parent = target === null ? undefined : { page: pageOf(null), name: zodiacMatchUi(locale).title };
  return [
    webPageJsonLdBlock(page, locale, await descriptionOf(target, locale), name, ZODIAC_MATCH_UPDATED[locale]),
    breadcrumbJsonLdBlock(page, locale, frameCopy(locale).brand, name, parent),
  ].filter((block) => block !== null);
}
