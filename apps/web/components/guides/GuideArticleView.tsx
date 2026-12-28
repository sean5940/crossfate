// 해설 글 화면. 서버 컴포넌트이고 지금 시각·난수를 쓰지 않아 하이드레이션이 어긋나지 않는다.
import { GuideByline, GuidePageLink, GuideSources, GuideTable } from "@/components/guides/GuideBlocks";
import { GuideCompareBlock } from "@/components/guides/GuideCompareBlock";
import { RelatedReadingBlock } from "@/components/guides/RelatedReadingBlock";
import { MethodLink } from "@/components/method/MethodLink";
import { KR_BODY, KR_BRAND, KR_HEADLINE, KR_READING } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, patchClass } from "@/components/ui/Patch";
import { HeadingText } from "@/components/ui/HeadingText";
import type { RelatedReadingItem } from "@/server/guides/cluster-related";
import { birthInputPath } from "@/server/guides/guide-routing";
import type { GuideArticle, GuideLang } from "@/server/guides/guide-types";
import type { GuideUiCopy } from "@/server/guides/guide-ui-copy";

/** 폭 1100 부터 글 단과 이어 읽기 단으로 나뉜다. 비율은 `ScreenFrame` 의 두 단과 같다. */
export const GUIDE_COLUMNS =
  "max-w-2xl min-[1100px]:grid min-[1100px]:max-w-none min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)] " +
  "min-[1100px]:gap-x-6";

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
        <div className="mt-10 min-[1100px]:col-start-2 min-[1100px]:row-start-1 min-[1100px]:row-end-6 min-[1100px]:mt-0 min-[1100px]:self-start">
          <RelatedReadingBlock items={related} locale={lang} />
        </div>
      )}
      {/* 틀 표지는 본문 표지(data-cf-body)가 있는 페이지에서만 뜻이 있다. 그 페이지는 늘 related 를 넘긴다. */}
      <div
        data-cf-template={related ? "" : undefined}
        data-ui="patch"
        className={`mt-10 ${patchClass("kr-yeonchija")}`}
      >
        <p data-ux-key="ux.seo_geo_aeo.01.start_lead" className={KR_BODY}>
          {copy.startLead}
        </p>
        <Button href={birthInputPath(lang)} uxKey="ux.seo_geo_aeo.01.start_link" className="mt-4">
          {copy.startLink}
        </Button>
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
    <article className={GUIDE_COLUMNS}>
      <Patch tone="kr-saemosi" weave className="self-start">
        <h1 data-ux-key="ux.seo_geo_aeo.01.page_title" className={`${KR_HEADLINE} break-keep wrap-break-word`}>
          <HeadingText text={article.title} locale={article.lang} />
        </h1>
        <p
          data-ux-key="ux.seo_geo_aeo.01.short_answer"
          className={`mt-4 ${KR_READING} break-keep wrap-break-word`}
        >
          <HeadingText text={article.shortAnswer} locale={article.lang} />
        </p>
        <div data-ux-key="ux.seo_geo_aeo.01.body" className="mt-8">
          {article.body.map((block, i) => {
            switch (block.kind) {
              case "heading":
                return (
                  <h2 key={i} className={`mt-8 ${KR_BRAND} break-keep wrap-break-word`}>
                    <HeadingText text={block.text} locale={article.lang} />
                  </h2>
                );
              case "paragraph":
                return (
                  <p key={i} className={`mt-4 ${KR_BODY}`}>
                    <HeadingText text={block.text} locale={article.lang} />
                  </p>
                );
              case "compare":
                return <GuideCompareBlock key={i} copy={copy} rows={block.rows} />;
              case "table":
                return <GuideTable key={i} block={block} lang={article.lang} />;
              case "link":
                return <GuidePageLink key={i} block={block} lang={article.lang} />;
              case "sources":
                return <GuideSources key={i} block={block} copy={copy} lang={article.lang} />;
            }
          })}
        </div>
        {/* 시각을 어림해 보려는 사람이 읽는 글이라 열두 시 표로 잇는다. */}
        {article.slug === "birth-time-unknown" && (
          <p className="mt-4">
            <MethodLink locale={article.lang} hours uxKey="ux.method.01.from_guide" />
          </p>
        )}
        <GuideByline article={article} copy={copy} template={related !== undefined} />
      </Patch>
      <GuideEndBlocks lang={article.lang} copy={copy} related={related} />
    </article>
  );
}
