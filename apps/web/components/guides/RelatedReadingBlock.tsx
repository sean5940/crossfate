/**
 * 해설 글·체계 해설·비교 페이지 끝의 「이어서 읽기」 묶음이다 (ADR-0076 2.3·6절). 서버 컴포넌트다.
 * 링크는 자바스크립트 없이도 본문에 있다. 공통 `Link` 도 서버가 `a` 로 그린다.
 * 페이지마다 같은 틀이라 본문 겹침 판정에서 빠지도록 data-cf-template 을 스스로 단다.
 */
import type { JSX } from "react";

import { KR_BRAND, KR_CAPTION } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { patchClass } from "@/components/ui/Patch";
import { GUIDE_TRANSLATIONS } from "@/content/guides/translations";
import type { RelatedReadingItem } from "@/server/guides/cluster-related";
import type { GuideLang } from "@/server/guides/guide-types";

export const RELATED_READING_UX_KEYS: {
  readonly list: "ux.global_reach_10k.02.related_list";
  readonly link: "ux.global_reach_10k.02.related_link";
} = {
  list: "ux.global_reach_10k.02.related_list",
  link: "ux.global_reach_10k.02.related_link",
};

export const RELATED_READING_TITLE: { readonly ko: "이어서 읽기"; readonly en: "Keep reading" } = {
  ko: "이어서 읽기",
  en: "Keep reading",
};

function relatedReadingTitle(locale: GuideLang): string {
  return locale === "ko" || locale === "en" ? RELATED_READING_TITLE[locale] : GUIDE_TRANSLATIONS[locale].relatedTitle;
}

const TITLE_ID = "related-reading-title";

export function RelatedReadingBlock(props: {
  items: readonly RelatedReadingItem[];
  locale: GuideLang;
}): JSX.Element | null {
  const { items, locale } = props;
  if (items.length === 0) return null;
  return (
    <section
      data-ux-key={RELATED_READING_UX_KEYS.list}
      data-cf-template=""
      aria-labelledby={TITLE_ID}
      data-ui="patch"
      className={patchClass("kr-yeonssuk")}
    >
      <h2 id={TITLE_ID} className={`${KR_BRAND} break-keep wrap-break-word`}>
        {relatedReadingTitle(locale)}
      </h2>
      <ul className="mt-2 divide-y divide-(--kr-seam-line)">
        {items.map((item) => (
          <li key={item.href} className="pb-4 last:pb-0">
            {/* 위 16, 글 24, 아래 8 로 누르는 높이 48 을 채운다. */}
            <Link
              href={item.href}
              prefetch={false}
              data-ux-key={RELATED_READING_UX_KEYS.link}
              className="block pt-4 pb-2 text-base font-bold break-keep wrap-break-word underline underline-offset-4"
            >
              {item.title}
            </Link>
            <p className={KR_CAPTION}>{item.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
