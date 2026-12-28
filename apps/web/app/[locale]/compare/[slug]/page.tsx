import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { GUIDE_COLUMNS, GuideEndBlocks } from "@/components/guides/GuideArticleView";
import { GuideCompareBlock } from "@/components/guides/GuideCompareBlock";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { SystemExample, SystemQuestions, SystemReferences } from "@/components/systems/SystemDepthSections";
import { COMPARE_DEPTH_UX_KEYS } from "@/components/systems/ux-key";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid, patchClass } from "@/components/ui/Patch";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { pageContext } from "@/i18n/server";
import { compareDescription, compareGuides, compareHeading, compareMetaTitle, compareNames, findCompare } from "@/lib/compareGuide";
import { relatedReadingFor } from "@/server/guides/cluster-related";
import { isGuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";
import { compareDepth } from "@/server/systems/compare-depth";

type Params = { params: Promise<{ locale: string; slug: string }> };

/** 비교 글 주소는 언어와 상관없이 같다. 기본 언어 목록에서 가져온다. */
export function generateStaticParams() {
  return getMessages("ko").compares.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const guide = findCompare(locale, (await params).slug);
  if (!guide) return { title: ui.meta.notFoundTitle };

  const page = findPublicPage(`compare:${guide.slug}`);
  const text = { title: compareMetaTitle(locale, guide), description: compareDescription(locale, guide) };
  return {
    ...text,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, text),
  };
}

export default async function ComparePage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.comparePage;
  const { slug } = await params;
  const guide = findCompare(locale, slug);
  if (!guide) notFound();

  const { left, right } = compareNames(locale, guide);
  const heading = compareHeading(locale, guide);
  // 이어 읽기와 결과 안내 문구가 없는 언어는 한 단에 기존 버튼만 둔다.
  const guideLang = isGuideLang(locale) ? locale : null;
  const depth = guideLang ? compareDepth(guideLang, guide.slug) : undefined;
  const ld = webPageJsonLdBlock(
    findPublicPage(`compare:${guide.slug}`),
    locale,
    compareDescription(locale, guide),
    undefined,
    depth?.dateModified,
  );

  return (
    <PageFrame locale={locale} pathname={`/compare/${guide.slug}`}>
      <div
        data-ux-key={uxKeyGL("06", "content")}
        data-cf-body=""
        className={`pt-4 ${guideLang ? GUIDE_COLUMNS : "max-w-2xl"}`}
      >
        {ld && <JsonLdScript json={ld} />}
        <PatchGrid columns={1} className="min-w-0 self-start">
          <Patch tone="kr-saemosi" weave>
            <h1 className={`${KR_HEADLINE} break-keep wrap-break-word`}>
              {heading.pair}
              <span className="mt-1 block">{heading.question}</span>
            </h1>
            <p className={`mt-3 ${KR_LABEL} text-(--kr-text-muted)`}>{guide.tagline}</p>
          </Patch>

          <section data-ui="patch" className={patchClass("kr-saemosi")}>
            <h2 className={KR_BRAND}>{t.differenceTitle}</h2>
            <div className={`mt-3 space-y-3 ${KR_BODY}`}>
              {guide.difference.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </section>

          <section data-ui="patch" className={patchClass("kr-saemosi")}>
            <h2 className={KR_BRAND}>{t.tableTitle}</h2>
            <div className="mt-3 overflow-x-auto">
              <table className={`w-full border-collapse text-left ${KR_CAPTION}`}>
                <thead>
                  <tr>
                    <th className="py-3 pr-3 font-bold" />
                    <th className="px-3 py-3 font-bold">{left}</th>
                    <th className="py-3 pl-3 font-bold">{right}</th>
                  </tr>
                </thead>
                <tbody>
                  {guide.table.map((row) => (
                    <tr key={row.aspect} className="border-t border-(--kr-seam-line)">
                      <td className="py-3 pr-3 font-medium">{row.aspect}</td>
                      <td className="px-3 py-3 text-(--kr-text-muted)">{row.left}</td>
                      <td className="py-3 pl-3 text-(--kr-text-muted)">{row.right}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {guideLang && guide.systems && (
            <div data-ui="patch" className={patchClass("kr-saemosi")}>
              <GuideCompareBlock copy={GUIDE_UI_COPY[guideLang]} lead={guide.systems.lead} rows={guide.systems.rows} className="" />
            </div>
          )}

          {guideLang && depth && <SystemExample depth={depth} lang={guideLang} keys={COMPARE_DEPTH_UX_KEYS} />}

          <section data-ui="patch" className={patchClass("kr-saemosi")}>
            <h2 className={KR_BRAND}>{t.whenTitle}</h2>
            <div className="mt-3">
              {[
                { name: left, slug: guide.left, when: guide.whenLeft },
                { name: right, slug: guide.right, when: guide.whenRight },
              ].map((side) => (
                <div key={side.slug} className="border-t border-(--kr-seam-line) py-4 last:pb-0">
                  <h3 className="text-[16px] leading-[26px] font-bold">{side.name}</h3>
                  <p className={`mt-1 ${KR_BODY}`}>{side.when}</p>
                  <Button variant="link" href={localePath(locale, `/system/${side.slug}`)}>
                    {fmt(t.more, { name: side.name })}
                  </Button>
                </div>
              ))}
            </div>
          </section>

          <section data-ui="patch" className={patchClass("kr-yeonchija")}>
            <h2 className={KR_LABEL}>{t.togetherTitle}</h2>
            <p className={`mt-2 ${KR_BODY}`}>{guide.together}</p>
          </section>

          {guideLang && depth && <SystemQuestions depth={depth} lang={guideLang} keys={COMPARE_DEPTH_UX_KEYS} />}

          {guideLang && depth && (
            <SystemReferences depth={depth} copy={GUIDE_UI_COPY[guideLang]} lang={guideLang} keys={COMPARE_DEPTH_UX_KEYS} />
          )}
        </PatchGrid>

        <section data-cf-template="" className="mt-10 min-w-0">
          <h2 className={KR_BRAND}>{t.othersTitle}</h2>
          <ul className="mt-4 grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {compareGuides(locale)
              .filter((c) => c.slug !== slug)
              .map((c) => {
                const n = compareNames(locale, c);
                return (
                  <li key={c.slug}>
                    <Patch tone="kr-yeonjjok" href={localePath(locale, `/compare/${c.slug}`)}>
                      <p className={`${KR_LABEL} font-bold!`}>{fmt(t.versus, { left: n.left, right: n.right })}</p>
                      <p className={`mt-1 ${KR_CAPTION}`}>{c.tagline}</p>
                    </Patch>
                  </li>
                );
              })}
          </ul>
        </section>

        {guideLang && (
          <GuideEndBlocks
            lang={guideLang}
            copy={GUIDE_UI_COPY[guideLang]}
            related={relatedReadingFor({ kind: "compare", slug: guide.slug }, guideLang)}
          />
        )}

        {/* 결과 안내의 버튼과 같은 곳으로 간다. 채운 버튼은 화면에 하나만 두므로 여기는 테두리만 둔다. */}
        <Button
          variant={guideLang ? "secondary" : "primary"}
          href={localePath(locale, "/birth")}
          className={guideLang ? "mt-6" : "mt-10"}
        >
          {t.cta}
        </Button>
      </div>
    </PageFrame>
  );
}
