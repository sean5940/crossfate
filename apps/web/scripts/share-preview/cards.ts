/** 그려야 할 공유 그림 목록이다. 그리는 스크립트와 시험이 같은 목록을 읽는다. */
import { KOREAN_NAMES } from "@crossfate/engines/korean-name/names";
import { ZODIAC_PAIRS } from "@crossfate/engines/zodiac-match";

import { STEMS } from "@/content/date-tools/codes";
import { isAppLocale } from "@/i18n/config";
import { KOREAN_NAME_INDEXED_LOCALES } from "@/i18n/korean-name-locales";
import { ZODIAC_MATCH_LOCALES } from "@/i18n/zodiac-match-locales";
import { SITE_LOCALES, type SiteLocale } from "@/server/seo/locales";
import { listPublicPages } from "@/server/seo/public-pages";
import { defaultShareCard, shareCardHash, shareCardPath, type ShareCard } from "@/server/seo/share-card";
import { birthShareCard, dayShareCard, inviteShareCard, nameShareCard, pairShareCard, shareCardOf } from "@/server/seo/share-cards";

/** 그림 한 장의 크기 한도다. */
export const SHARE_PREVIEW_MAX_BYTES = 60_000;
/** 이름 카드(언어마다 143장)와 두 띠(언어마다 78장) 그림은 장수가 많아 더 작게 굽는다. */
const MANY_CARDS_MAX_BYTES = 40_000;

export function maxBytesOf({ art }: ShareCard): number {
  return art.kind === "name" || art.kind === "pair" ? MANY_CARDS_MAX_BYTES : SHARE_PREVIEW_MAX_BYTES;
}

export interface ShareCardFile {
  locale: SiteLocale;
  card: ShareCard;
  /** `public` 아래의 자리다. */
  path: string;
  hash: string;
}

/** 그림마다의 지문과 글꼴 부분집합에 든 글자다. */
export interface ShareManifest {
  fonts: Partial<Record<SiteLocale, string>>;
  images: Record<string, string>;
}

/**
 * 아직 닫힌 언어와 색인 표지가 꺼진 해설 글까지 모두 담는다. 여는 순간 그림이 있어야 한다.
 * 해설 글 표지는 환경값으로만 켜지므로 부르는 쪽이 `SEO_GEO_AEO_INDEXING=on` 을 넣는다.
 */
export function listShareCards(): readonly ShareCardFile[] {
  const files = new Map<string, ShareCardFile>();
  const add = (card: ShareCard, locale: SiteLocale): void => {
    const file = { locale, card, path: shareCardPath(card, locale), hash: shareCardHash(card, locale) };
    const found = files.get(file.path);
    if (found && found.hash !== file.hash) throw new Error(`${file.path} 하나에 내용이 다른 그림 둘을 적었다`);
    files.set(file.path, file);
  };
  for (const locale of SITE_LOCALES) {
    add(defaultShareCard(locale), locale);
    add(birthShareCard(locale), locale);
    add(inviteShareCard(locale), locale);
    if (isAppLocale(locale)) for (const stem of STEMS) add(dayShareCard(stem, locale), locale);
  }
  for (const locale of KOREAN_NAME_INDEXED_LOCALES) for (const name of KOREAN_NAMES) add(nameShareCard(name, locale), locale);
  for (const locale of ZODIAC_MATCH_LOCALES) for (const [a, b] of ZODIAC_PAIRS) add(pairShareCard({ a, b }, locale), locale);
  for (const page of listPublicPages({ ENABLED_LOCALES: SITE_LOCALES.join(",") })) {
    for (const locale of page.paths.keys()) add(shareCardOf(page, locale), locale);
  }
  return [...files.values()];
}
