// 해설 글 목록. 받은 순서 그대로 제목 링크와 한 줄 답을 보인다.

import { KR_CAPTION, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { Patch } from "@/components/ui/Patch";
import type { GuideIndexItem } from "@/server/guides/guide-index";
import { guidePath } from "@/server/guides/guide-routing";
import type { GuideLang } from "@/server/guides/guide-types";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";

export function GuideIndexList(props: { lang: GuideLang; articles: readonly GuideIndexItem[]; copy: GuideUiCopy }) {
  const { lang, articles, copy } = props;
  return (
    <Patch tone="kr-saemosi" weave>
      <h1 data-ux-key="ux.seo_geo_aeo.02.page_title" className={`${KR_HEADLINE} break-keep wrap-break-word`}>
        {copy.indexTitle}
      </h1>
      <ul data-ux-key="ux.seo_geo_aeo.02.article_list" className="mt-6 border-t border-(--kr-seam-line)">
        {articles.map((article) => (
          <li key={article.slug} className="border-b border-(--kr-seam-line) pb-4">
            {/* 위 16, 글 26, 아래 6 으로 누르는 높이 48 을 채운다. */}
            <Link
              href={article.href ?? guidePath(lang, article.slug)}
              data-ux-key="ux.seo_geo_aeo.02.article_link"
              className="block pt-4 pb-1.5 text-[16px] leading-[26px] font-bold break-keep wrap-break-word hover:underline"
            >
              {article.title}
            </Link>
            <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{article.shortAnswer}</p>
          </li>
        ))}
      </ul>
    </Patch>
  );
}
