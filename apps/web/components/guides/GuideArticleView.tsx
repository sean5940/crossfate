// 해설 글 화면. 서버 컴포넌트이고 날짜·난수를 쓰지 않아 하이드레이션이 어긋나지 않는다.
import { buttonPrimary } from "../ui";
import Link from "next/link";

import { GuideCompareBlock } from "@/components/guides/GuideCompareBlock";
import { RelatedReadingBlock } from "@/components/guides/RelatedReadingBlock";
import type { RelatedReadingItem } from "@/server/guides/cluster-related";
import { birthInputPath } from "@/server/guides/guide-routing";
import type { GuideArticle, GuideLang } from "@/server/guides/guide-types";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";

/**
 * 글 끝의 이어 읽기와 결과 안내다. 해설 글·체계 해설·비교 페이지가 함께 쓴다.
 * 폭 1100 이상에서는 이어 읽기만 부모 그리드의 오른쪽 단 맨 위로 가고 결과 안내는 왼쪽 글 단에 남는다.
 * 문서 순서는 한 단일 때와 같다. 오른쪽 단이 여러 줄에 걸쳐야 나머지 조각이 모두 왼쪽 단에 쌓인다.
 */
export function GuideEndBlocks(props: { lang: GuideLang; copy: GuideUiCopy; related?: readonly RelatedReadingItem[] }) {
  const { lang, copy, related } = props;
  return (
    <>
      {related && (
        <div className="mt-12 min-[1100px]:col-start-2 min-[1100px]:row-start-1 min-[1100px]:row-end-6 min-[1100px]:mt-0 min-[1100px]:self-start">
          <RelatedReadingBlock items={related} locale={lang} />
        </div>
      )}
      {/* 틀 표지는 본문 표지(data-cf-body)가 있는 페이지에서만 뜻이 있다. 그 페이지는 늘 related 를 넘긴다. */}
      <div
        data-cf-template={related ? "" : undefined}
        className="mt-12 min-w-0 border-t border-[var(--color-line)] pt-8"
      >
        <p data-ux-key="ux.seo_geo_aeo.01.start_lead" className="text-[15px] leading-relaxed text-[var(--color-muted)]">
          {copy.startLead}
        </p>
        <Link
          href={birthInputPath(lang)}
          data-ux-key="ux.seo_geo_aeo.01.start_link"
          className={`mt-4 ${buttonPrimary}`}
        >
          {copy.startLink}
        </Link>
      </div>
    </>
  );
}

export function GuideArticleView(props: {
  article: GuideArticle;
  copy: GuideUiCopy;
  related?: readonly RelatedReadingItem[];
}) {
  const { article, copy, related } = props;
  return (
    <article className="min-[1100px]:grid min-[1100px]:grid-cols-[576px_336px] min-[1100px]:gap-x-6">
      <div className="min-w-0">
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
      </div>
      <GuideEndBlocks lang={article.lang} copy={copy} related={related} />
    </article>
  );
}
