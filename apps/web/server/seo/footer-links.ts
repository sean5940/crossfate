/**
 * 바닥글의 「운세와 도구」·「읽을거리」 링크다. 어느 화면에서든 그 언어의 주요 화면으로 바로 가게 한다.
 * 화면이 있는지는 공개 페이지 등록표로 본다. 새 화면을 바닥글에 놓으려면 아래 목록에 등록표 열쇠를 더한다.
 */
import { frameCopy } from "@/components/ui/frame-copy";
import { dateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";

import { publicPageHeading } from "./page-seo";
import { listPublicPages, type PublicPage } from "./public-pages";

export interface FooterLink {
  key: string;
  href: string;
  label: string;
}

const TOOL_KEYS = [
  "newyear",
  "newyear_tojeong",
  "newyear_ddi_index",
  "newyear_greetings",
  "pair_match",
  "zodiac_match_index",
  "name_match",
  `calendar:${NEWYEAR_TARGET_YEAR}`,
  "omikuji",
  "date_tool:manse",
  "date_tool:iljin",
  "date_tool:taekil",
  "sonnal:index",
  "age",
  "hwangap",
  "samjae",
  "zodiac",
  "sinsal_index",
  "lunar",
  "jesa_sang",
  "jesa",
  "jesa_jibang",
  "jesa_49jae",
  "jeolgi",
  "korean_name",
];
const READING_KEYS = [`year_info:${NEWYEAR_TARGET_YEAR}`, "method", "guide_index", "type_index"];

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
    default:
      return publicPageHeading(page, locale);
  }
}

export function footerLinks(locale: AppLocale): { tools: readonly FooterLink[]; reading: readonly FooterLink[] } {
  const pages = new Map(listPublicPages().map((page) => [page.key, page]));
  const pick = (keys: readonly string[]): FooterLink[] =>
    keys.flatMap((key) => {
      const page = pages.get(key);
      const href = page?.paths.get(locale);
      return page && href !== undefined ? [{ key, href, label: labelOf(page, locale) }] : [];
    });
  return { tools: pick(TOOL_KEYS), reading: pick(READING_KEYS) };
}
