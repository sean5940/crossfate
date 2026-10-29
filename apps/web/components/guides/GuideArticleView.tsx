// 해설 글 화면. 서버 컴포넌트이고 날짜·난수를 쓰지 않아 하이드레이션이 어긋나지 않는다.
import Link from "next/link";

import { GuideCompareBlock } from "@/components/guides/GuideCompareBlock";
import { birthInputPath } from "@/server/guides/guide-routing";
import type { GuideArticle } from "@/server/guides/guide-types";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";

export function GuideArticleView(props: { article: GuideArticle; copy: GuideUiCopy }) {
  const { article, copy } = props;
  return (
    <article>
      <h1
        data-ux-key="ux.seo_geo_aeo.01.page_title"
        className="font-display text-3xl font-bold leading-snug break-keep wrap-break-word sm:text-4xl"
      >
        {article.title}
      </h1>
      <p
        data-ux-key="ux.seo_geo_aeo.01.short_answer"
        className="mt-5 text-[19px] font-bold leading-relaxed break-keep wrap-break-word"
      >
        {article.shortAnswer}
      </p>
      <div data-ux-key="ux.seo_geo_aeo.01.body" className="mt-8">
        {article.body.map((block, i) => {
          if (block.kind === "heading") {
            return (
              <h2 key={i} className="mt-10 font-display text-2xl font-bold break-keep wrap-break-word">
                {block.text}
              </h2>
            );
          }
          if (block.kind === "paragraph") {
            return (
              <p key={i} className="mt-4 text-[16px] leading-relaxed text-[var(--color-text)]/90">
                {block.text}
              </p>
            );
          }
          return <GuideCompareBlock key={i} copy={copy} rows={block.rows} />;
        })}
      </div>
      <div className="mt-12 border-t border-[var(--color-line)] pt-8">
        <p data-ux-key="ux.seo_geo_aeo.01.start_lead" className="text-[15px] leading-relaxed text-[var(--color-muted)]">
          {copy.startLead}
        </p>
        <Link
          href={birthInputPath(article.lang)}
          data-ux-key="ux.seo_geo_aeo.01.start_link"
          className="mt-4 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
        >
          {copy.startLink}
        </Link>
      </div>
    </article>
  );
}
