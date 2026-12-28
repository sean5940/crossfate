import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { thaiDayTable } from "@crossfate/narrate";

import { GUIDE_COLUMNS, GuideEndBlocks } from "@/components/guides/GuideArticleView";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { SinsalEntry } from "@/components/sinsal/SinsalEntry";
import { SystemExample, SystemQuestions, SystemReferences } from "@/components/systems/SystemDepthSections";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid, patchClass } from "@/components/ui/Patch";
import { GanjiLink } from "@/components/ganji/GanjiLink";
import { ZodiacEntry } from "@/components/zodiac/ZodiacEntry";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import { SYSTEM_SLUGS, findGuide, systemDescription, systemGuides, systemHeading, systemMetaTitle } from "@/lib/systemGuide";
import { relatedReadingFor } from "@/server/guides/cluster-related";
import { isGuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";
import { systemDepth } from "@/server/systems/system-depth";

type Params = { params: Promise<{ locale: string; slug: string }> };

/** 네 체계 모두 미리 만들어 둔다. 검색으로 들어오는 문이다. */
export function generateStaticParams() {
  return SYSTEM_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const guide = findGuide(locale, (await params).slug);
  if (!guide) return { title: ui.meta.notFoundTitle };

  const page = findPublicPage(`system:${guide.slug}`);
  const text = { title: systemMetaTitle(locale, guide), description: systemDescription(locale, guide) };
  return {
    ...text,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, text),
  };
}

export default async function SystemPage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.systemPage;
  const { slug } = await params;
  const guide = findGuide(locale, slug);
  if (!guide) notFound();

  // 이어 읽기와 결과 안내 문구가 없는 언어는 한 단에 기존 버튼만 둔다.
  const guideLang = isGuideLang(locale) ? locale : null;
  const depth = guideLang ? systemDepth(guideLang, guide.slug) : undefined;
  const ld = webPageJsonLdBlock(
    findPublicPage(`system:${guide.slug}`),
    locale,
    systemDescription(locale, guide),
    undefined,
    depth?.dateModified,
  );
  const manse = findPublicPage("date_tool:manse")?.paths.get(locale);

  return (
    <PageFrame locale={locale} pathname={`/system/${guide.slug}`}>
      <div
        data-ux-key={uxKeyGL("06", "content")}
        data-cf-body=""
        className={`pt-4 ${guideLang ? GUIDE_COLUMNS : "max-w-2xl"}`}
      >
        {ld && <JsonLdScript json={ld} />}
        <PatchGrid columns={1} className="min-w-0 self-start">
          <Patch tone="kr-saemosi" weave>
            <h1 className={`${KR_HEADLINE} break-keep wrap-break-word`}>
              {/* 띄어쓰기가 없는 언어도 물음표 뒤에서 줄이 바뀌게 나눈다. */}
              {systemHeading(locale, guide)
                .split(/(?<=\uff1f)/)
                .map((part) => (
                  <span key={part} className="inline-block">
                    {part}
                  </span>
                ))}
            </h1>
            {/* 유래가 같은 체계끼리 글자가 같은 이름표라 본문 문단(p)으로 두지 않는다. */}
            <div className={`mt-2 ${KR_CAPTION} text-(--kr-text-muted)`}>{fmt(t.origin, { origin: guide.origin })}</div>

            <div className={`mt-4 space-y-3 ${KR_BODY}`}>
              {guide.intro.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </Patch>

          {guide.calculator && manse !== undefined && (
            <div data-ui="patch" className={patchClass("kr-yeonchija")}>
              <p className={KR_BODY}>{guide.calculator.lead}</p>
              <Button variant="secondary" href={manse} className="mt-4">
                {guide.calculator.cta}
              </Button>
            </div>
          )}

          <section data-ui="patch" className={patchClass("kr-saemosi")}>
            <h2 className={KR_BRAND}>{t.howTitle}</h2>
            <ol className="mt-3">
              {guide.how.map((h, i) => (
                <li key={h.step} className="border-t border-(--kr-seam-line) py-4 last:pb-0">
                  <div className="flex items-baseline gap-3 text-[16px] leading-[26px] font-bold">
                    <span>{i + 1}</span>
                    <p>{h.step}</p>
                  </div>
                  <p className={`mt-1 ${KR_BODY}`}>{h.detail}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* 태국 점성술은 요일 자료 자체가 읽을거리다. */}
          {slug === "thai" && (
            <section data-ui="patch" className={patchClass("kr-saemosi")}>
              <h2 className={KR_BRAND}>{t.thaiDaysTitle}</h2>
              <p className={`mt-2 ${KR_CAPTION} text-(--kr-text-muted)`}>{t.thaiDaysIntro}</p>
              <div className="mt-3 overflow-x-auto">
                <table className={`w-full border-collapse text-left ${KR_CAPTION}`}>
                  <thead>
                    <tr>
                      {t.thaiDaysHead.map((h) => (
                        <th key={h} className="px-3 py-3 font-bold first:pl-0">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* 태국 점성술 해설에는 요일 자료를 함께 싣는다. */}
                    {thaiDayTable(locale).map((d) => {
                      return (
                        <tr key={d.key} className="border-t border-(--kr-seam-line)">
                          <td className="py-3 pr-3 font-medium">{d.name}</td>
                          <td className="px-3 py-3 text-(--kr-text-muted)">{d.planet}</td>
                          <td className="px-3 py-3">
                            <span className="flex items-center gap-2">
                              <span
                                className="h-3 w-3 shrink-0 rounded-full border border-(--kr-text-muted)"
                                style={{ background: d.colorHex }}
                              />
                              <span className="text-(--kr-text-muted)">{d.color}</span>
                            </span>
                          </td>
                          <td className="px-3 py-3 text-(--kr-text-muted)">{d.direction}</td>
                          <td className="px-3 py-3 text-(--kr-text-muted)">{d.keyword}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className={`mt-3 ${KR_CAPTION} text-(--kr-text-muted)`}>{t.thaiDaysNote}</p>
            </section>
          )}

          {guideLang && depth && <SystemExample depth={depth} lang={guideLang} />}

          <section data-ui="patch" className={patchClass("kr-saemosi")}>
            <h2 className={KR_BRAND}>{t.strengthsTitle}</h2>
            <ul className={`mt-3 ${KR_BODY}`}>
              {guide.strengths.map((s) => (
                <li key={s} className="border-t border-(--kr-seam-line) py-3 last:pb-0">
                  {s}
                </li>
              ))}
            </ul>
          </section>

          {/* 못 보는 것을 밝히지 않으면 과장이 된다. */}
          <section data-ui="patch" className={patchClass("kr-saemosi")}>
            <h2 className={KR_BRAND}>{t.limitsTitle}</h2>
            <ul className={`mt-3 ${KR_BODY}`}>
              {guide.limits.map((s) => (
                <li key={s} className="border-t border-(--kr-seam-line) py-3 last:pb-0">
                  {s}
                </li>
              ))}
            </ul>
          </section>

          {guideLang && depth && <SystemQuestions depth={depth} lang={guideLang} />}

          <section data-ui="patch" className={patchClass("kr-yeonchija")}>
            <h2 className={KR_LABEL}>{t.usageTitle}</h2>
            <p className={`mt-2 ${KR_BODY}`}>{guide.usage}</p>
          </section>

          {guideLang && depth && <SystemReferences depth={depth} copy={GUIDE_UI_COPY[guideLang]} lang={guideLang} />}
        </PatchGrid>

        {slug === "saju" ? <SinsalEntry locale={locale} uxKey="ux.sinsal.system_saju.entry" className="mt-10" /> : null}
        {slug === "saju" ? <ZodiacEntry locale={locale} uxKey="ux.zodiac.system_saju.entry" className="mt-10" /> : null}
        {slug === "saju" ? <GanjiLink locale={locale} uxKey="ux.ganji.system_saju.entry" /> : null}

        <section data-cf-template="" className="mt-10 min-w-0">
          <h2 className={KR_BRAND}>{t.othersTitle}</h2>
          <ul className="mt-4 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {systemGuides(locale)
              .filter((g) => g.slug !== slug)
              .map((g) => (
                <li key={g.slug} className="last:odd:col-span-2">
                  <Patch tone="kr-yeonjjok" href={localePath(locale, `/system/${g.slug}`)} className="h-full">
                    <p className={`${KR_LABEL} font-bold!`}>{g.name}</p>
                    <p className={`mt-1 ${KR_CAPTION}`}>{g.tagline}</p>
                  </Patch>
                </li>
              ))}
          </ul>
        </section>

        {guideLang && (
          <GuideEndBlocks
            lang={guideLang}
            copy={GUIDE_UI_COPY[guideLang]}
            related={relatedReadingFor({ kind: "system", slug: guide.slug }, guideLang)}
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
