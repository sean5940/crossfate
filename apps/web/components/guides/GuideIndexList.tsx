// 해설 글 목록. 글 출처에 적힌 순서 그대로 제목만 한 줄에 하나씩 보인다.
import Link from "next/link";

import { guidePath } from "@/server/guides/guide-routing";
import type { GuideArticle, GuideLang } from "@/server/guides/guide-types";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";

export function GuideIndexList(props: { lang: GuideLang; articles: readonly GuideArticle[]; copy: GuideUiCopy }) {
  const { lang, articles, copy } = props;
  return (
    <div>
      <h1
        data-ux-key="ux.seo_geo_aeo.02.page_title"
        className="font-display text-3xl font-bold leading-snug break-keep wrap-break-word sm:text-4xl"
      >
        {copy.indexTitle}
      </h1>
      <ul data-ux-key="ux.seo_geo_aeo.02.article_list" className="mt-8 space-y-2.5">
        {articles.map((article) => (
          <li key={article.slug}>
            <Link
              href={guidePath(lang, article.slug)}
              data-ux-key="ux.seo_geo_aeo.02.article_link"
              className="flex min-h-14 items-center rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3 text-[15px] font-semibold leading-snug break-keep wrap-break-word"
            >
              {article.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
