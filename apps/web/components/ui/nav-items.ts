/** 틀 내비게이션의 항목과 고른 모양이다. 공통 틀과 신년 틀이 함께 쓴다. */
import { isTypePageLocale } from "@/content/type-pages/locales";
import type { AppLocale } from "@/i18n/config";
import { publicPath } from "@/i18n/public-path";
import { guideIndexLinkLang } from "@/server/guides/guide-routing";
import { getGuideArticles } from "@/server/guides/guide-source";
import { isOmikujiLocale, omikujiPath } from "@/server/omikuji/paths";
import { isIndexingReleased } from "@/server/seo/release";

export type NavKey = "home" | "birth" | "omikuji" | "guide" | "types";

export type NavItem = { key: NavKey; href: string };

/** 열린 쪽으로 가는 항목만 남긴다. 산통 뽑기는 한국어와 영어만 열려 있고 유형 목록과 해설 글은 글이 있는 언어에만 있다. */
export function navItems(locale: AppLocale): NavItem[] {
  const guideOpen = isIndexingReleased() && guideIndexLinkLang(locale, getGuideArticles()) !== null;
  const items: (NavItem | false)[] = [
    { key: "home", href: publicPath(locale, "") },
    { key: "birth", href: publicPath(locale, "/birth") },
    isOmikujiLocale(locale) && { key: "omikuji", href: omikujiPath(locale) },
    guideOpen && { key: "guide", href: publicPath(locale, "/guides") },
    isTypePageLocale(locale) && { key: "types", href: publicPath(locale, "/type") },
  ];
  return items.filter((item) => item !== false);
}

/** 고른 항목의 조각이다. 밝은 판은 두 천을 이은 조각보, 어두운 판은 자개 한 조각이다. 좁은 폭에서 아이콘 뒤에 깐다. */
export const ACTIVE_PATCH =
  "bg-[linear-gradient(90deg,var(--kr-yeonjjok)_0_66%,var(--kr-seam-day)_66%_68%,var(--kr-yeonchija)_68%)] " +
  "dark:bg-none dark:bg-(--kr-jagae) dark:text-(--kr-ottchil) dark:border-b dark:border-(--kr-jagae-deep)";

/**
 * 폭 840 부터 링크 전체에 까는 같은 조각이다. `ACTIVE_PATCH` 와 함께 고친다.
 * Tailwind 가 글자 그대로 있는 클래스만 만들어 접두를 이어 붙이지 않는다. `pt-px` 는 아래 선 때문에 글이 밀리지 않게 한다.
 */
export const ACTIVE_PATCH_WIDE =
  "min-[840px]:bg-[linear-gradient(90deg,var(--kr-yeonjjok)_0_66%,var(--kr-seam-day)_66%_68%,var(--kr-yeonchija)_68%)] " +
  "min-[840px]:dark:bg-none min-[840px]:dark:bg-(--kr-jagae) min-[840px]:dark:text-(--kr-ottchil) " +
  "min-[840px]:dark:border-b min-[840px]:dark:border-(--kr-jagae-deep) min-[840px]:dark:pt-px";
