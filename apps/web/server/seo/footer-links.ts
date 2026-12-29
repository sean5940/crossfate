/**
 * 바닥글 링크를 하는 일로 묶는다. 어느 화면에서든 그 언어의 주요 화면으로 바로 가게 한다.
 * 화면이 있는지는 공개 페이지 등록표로 본다. 새 화면을 바닥글에 놓으려면 알맞은 묶음에 등록표 열쇠를 더한다.
 */
import { frameCopy } from "@/components/ui/frame-copy";
import { carefulYearCopy } from "@/content/careful-year";
import { dateToolCopy } from "@/content/date-tools";
import { isCarefulYearLocale } from "@/i18n/careful-year-locales";
import type { AppLocale } from "@/i18n/config";
import { NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";

import { publicPageHeading } from "./page-seo";
import { listPublicPages, type PublicPage } from "./public-pages";

export interface FooterLink {
  key: string;
  href: string;
  label: string;
}

const GROUP_KEYS = {
  newyear: [
    "newyear",
    "newyear_tojeong",
    "newyear_ddi_index",
    "newyear_family",
    "samjae",
    "careful_year",
    `year_info:${NEWYEAR_TARGET_YEAR}`,
    "seollal",
    "yut",
    "newyear_greetings",
    "newyear_card",
    "bell",
  ],
  fortune: ["date_tool:manse", "date_tool:iljin", "omikuji", "sinsal_index", "pair_match", "zodiac_match_index", "name_match", "korean_name", "what_to_call"],
  dates: [`calendar:${NEWYEAR_TARGET_YEAR}`, "lunar", "jeolgi", "ipchun", "daeboreum", "age", "hwangap", "zodiac", "ganji", "date_tool:taekil", "sonnal:index"],
  rites: ["jesa", "jesa_sang", "jesa_jibang", "jesa_49jae"],
  reading: ["method", "guide_index", "type_index"],
} as const satisfies Record<string, readonly string[]>;

export type FooterGroupId = keyof typeof GROUP_KEYS;

export interface FooterGroup {
  id: FooterGroupId;
  title: string;
  links: readonly FooterLink[];
}

/** 화면 제목이 긴 쪽은 짧은 이름을 쓴다. */
function labelOf(page: PublicPage, locale: AppLocale): string {
  const { nav, footer } = frameCopy(locale);
  switch (page.kind) {
    case "omikuji":
      return nav.omikuji;
    case "guide_index":
      return nav.guide;
    case "type_index":
      return footer.types;
    case "sonnal":
      return dateToolCopy(locale).sonnal.entryTitle;
    case "careful_year":
      return isCarefulYearLocale(locale) ? carefulYearCopy(locale).name : publicPageHeading(page, locale);
    default:
      return publicPageHeading(page, locale);
  }
}

/** 그리는 차례대로 낸다. 그 언어에 갈 곳이 없는 묶음은 뺀다. */
export function footerGroups(locale: AppLocale): readonly FooterGroup[] {
  const pages = new Map(listPublicPages().map((page) => [page.key, page]));
  const titles = frameCopy(locale).footer;
  return (Object.keys(GROUP_KEYS) as FooterGroupId[]).flatMap((id) => {
    const links = GROUP_KEYS[id].flatMap((key): FooterLink[] => {
      const page = pages.get(key);
      const href = page?.paths.get(locale);
      return page && href !== undefined ? [{ key, href, label: labelOf(page, locale) }] : [];
    });
    return links.length === 0 ? [] : [{ id, title: titles[id], links }];
  });
}
