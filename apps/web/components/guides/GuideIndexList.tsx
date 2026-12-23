// 해설 글 목록. 글 출처에 적힌 순서 그대로 제목만 한 줄에 하나씩 보인다.
import Link from "next/link";

import { KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Patch } from "@/components/ui/Patch";
import { guidePath } from "@/server/guides/guide-routing";
import type { GuideArticle, GuideLang } from "@/server/guides/guide-types";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";

export function GuideIndexList(props: { lang: GuideLang; articles: readonly GuideArticle[]; copy: GuideUiCopy }) {
  const { lang, articles, copy } = props;
  return (
    <Patch tone="kr-saemosi" weave>
      <h1 data-ux-key="ux.seo_geo_aeo.02.page_title" className={`${KR_HEADLINE} break-keep wrap-break-word`}>
        {copy.indexTitle}
      </h1>
      <ul data-ux-key="ux.seo_geo_aeo.02.article_list" className="mt-6 border-t border-(--kr-seam-line)">
        {articles.map((article) => (
          <li key={article.slug} className="border-b border-(--kr-seam-line)">
            <Link
              href={guidePath(lang, article.slug)}
              data-ux-key="ux.seo_geo_aeo.02.article_link"
              className="flex min-h-14 items-center py-3 text-[16px] leading-[26px] font-bold break-keep wrap-break-word hover:underline"
            >
              {article.title}
            </Link>
          </li>
        ))}
      </ul>
    </Patch>
  );
}
