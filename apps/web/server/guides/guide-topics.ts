/**
 * 해설 글 목록 아래에 다른 쪽을 주제로 묶은 넷이다. 그 언어에 있는 쪽만 나온다.
 * 제목은 그 쪽의 h1 이고 설명은 그 쪽이 이미 쓰는 입구 글이나 공유 카드의 한 줄이고 둘 다 없으면 검색 설명이다. 여기서 새로 짓는 글은 없다.
 * 쪽을 더하려면 `TOPIC_PAGES` 에 등록표 열쇠를 적고 `noteOf` 에 설명을 잇는다.
 */
import { ganjiTexts } from "@/content/ganji/seo";
import { DAEBOREUM_COPY } from "@/content/daeboreum";
import { HWANGAP_ENTRY } from "@/content/hwangap/entry";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import { jesaPageTexts } from "@/content/jesa/page-texts";
import { koreanNameHowCopy } from "@/content/korean-name";
import { lunarCopy } from "@/content/lunar";
import { methodCopy } from "@/content/method";
import { greetingsCopy } from "@/content/newyear-greetings";
import { SEOLLAL_COPY } from "@/content/seollal";
import { SINSAL_ENTRY } from "@/content/sinsal/entry";
import { whatToCallCopy } from "@/content/what-to-call";
import { zodiacCopy } from "@/content/zodiac";
import { ZODIAC_MATCH_ENTRY } from "@/content/zodiac-match/entry";
import { isGanjiLocale } from "@/i18n/ganji-locales";
import { isJeolgiLocale } from "@/i18n/jeolgi-locales";
import { isKoreanNameIndexedLocale } from "@/i18n/korean-name-locales";
import { isLunarLocale } from "@/i18n/lunar-locales";
import { isMethodLocale } from "@/i18n/method-locales";
import { isNewyearGreetingsLocale } from "@/i18n/newyear-greetings-locales";
import { isWhatToCallLocale } from "@/i18n/what-to-call-locales";
import { isZodiacLocale } from "@/i18n/zodiac-locales";
import { isZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { ddiStoryCopy } from "@/server/newyear/ddi-story";
import { publicPageHeading } from "@/server/seo/page-seo";
import { listPublicPages, type PublicPage } from "@/server/seo/public-pages";
import { shareCardOf } from "@/server/seo/share-cards";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";

import type { GuideLang } from "./guide-types";
import { GUIDE_UI_COPY, type GuideUiCopy } from "./guide-ui-copy";

type TopicTitle = Extract<keyof GuideUiCopy, `topic${string}`>;

export const TOPIC_PAGES = {
  topicCalculation: ["method", "lunar", "ganji", "zodiac", "jeolgi", "sinsal_index"],
  topicSigns: ["type_index", "zodiac_match_index", "newyear_ddi_index", "samjae"],
  topicFamily: ["jesa", "jesa_jibang", "jesa_49jae", "hwangap", "seollal", "daeboreum"],
  topicKorean: ["korean_name_how", "what_to_call", "newyear_greetings"],
} as const satisfies Record<TopicTitle, readonly string[]>;

type TopicPageKey = (typeof TOPIC_PAGES)[TopicTitle][number];

/** 해가 바뀌면 틀리는 검색 설명을 쓰는 쪽(환갑, 절기)은 해가 없는 입구 글을 쓴다. */
function noteOf(key: TopicPageKey, page: PublicPage, lang: GuideLang): string | null | undefined {
  switch (key) {
    case "method":
      return isMethodLocale(lang) ? methodCopy(lang).entry.note : null;
    case "lunar":
      return isLunarLocale(lang) ? lunarCopy(lang).entry.note : null;
    case "ganji":
      return isGanjiLocale(lang) ? ganjiTexts(lang).entry : null;
    case "zodiac":
      return isZodiacLocale(lang) ? zodiacCopy(lang).share.line : null;
    case "jeolgi":
      return isJeolgiLocale(lang) ? jeolgiTexts(lang).entry : null;
    case "sinsal_index":
      return SINSAL_ENTRY.note;
    case "type_index":
      return TYPE_PAGE_PACKS[lang].ui.hubLead;
    case "zodiac_match_index":
      return isZodiacMatchLocale(lang) ? ZODIAC_MATCH_ENTRY[lang].desc : null;
    case "newyear_ddi_index":
      return ddiStoryCopy(lang).hub.hint;
    case "samjae":
      return shareCardOf(page, lang).line;
    case "jesa":
    case "jesa_jibang":
    case "jesa_49jae":
      return jesaPageTexts(key, lang)?.shareLine;
    case "hwangap":
      return HWANGAP_ENTRY.desc;
    case "seollal":
      return SEOLLAL_COPY.seo.description;
    case "daeboreum":
      return DAEBOREUM_COPY.share.line;
    case "korean_name_how":
      return isKoreanNameIndexedLocale(lang) ? koreanNameHowCopy(lang).seo.description : null;
    case "what_to_call":
      return isWhatToCallLocale(lang) ? whatToCallCopy(lang).seo.description : null;
    case "newyear_greetings":
      return isNewyearGreetingsLocale(lang) ? greetingsCopy(lang).seo.description : null;
  }
}

export interface GuideTopicLink {
  key: TopicPageKey;
  /** 공개 경로 */
  href: string;
  title: string;
  note: string;
}

export interface GuideTopic {
  id: TopicTitle;
  title: string;
  links: readonly GuideTopicLink[];
}

/** 그리는 차례대로 낸다. 그 언어에 갈 곳이 없는 묶음은 뺀다. */
export function guideTopics(lang: GuideLang): readonly GuideTopic[] {
  const pages = new Map(listPublicPages().map((page) => [page.key, page]));
  return (Object.keys(TOPIC_PAGES) as TopicTitle[]).flatMap((id) => {
    const links = TOPIC_PAGES[id].flatMap((key: TopicPageKey): GuideTopicLink[] => {
      const page = pages.get(key);
      const href = page?.paths.get(lang);
      if (!page || href === undefined) return [];
      const note = noteOf(key, page, lang);
      if (!note) throw new Error(`${key} 의 ${lang} 설명이 없습니다`);
      return [{ key, href, title: publicPageHeading(page, lang), note }];
    });
    return links.length === 0 ? [] : [{ id, title: GUIDE_UI_COPY[lang][id], links }];
  });
}
