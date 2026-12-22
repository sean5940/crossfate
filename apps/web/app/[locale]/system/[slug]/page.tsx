import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { thaiDayTable } from "@crossfate/narrate";

import { GuideEndBlocks } from "@/components/guides/GuideArticleView";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { buttonPrimary, card, cardAccent } from "@/components/ui";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import { SYSTEM_SLUGS, findGuide, systemDescription, systemGuides } from "@/lib/systemGuide";
import { relatedReadingFor } from "@/server/guides/cluster-related";
import { isGuideLang } from "@/server/guides/guide-types";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";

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
  // 한국어 틀은 "사주이란", "사주을"이 나오지 않게 받침을 보고 조사를 고른다.
  return {
    title: fmt(ui.systemPage.metaTitle, { name: guide.name }),
    description: systemDescription(locale, guide),
    alternates: page ? alternatesMetadata(page, locale) : undefined,
  };
}

export default async function SystemPage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.systemPage;
  const { slug } = await params;
  const guide = findGuide(locale, slug);
  if (!guide) notFound();

  const ld = webPageJsonLdBlock(
    findPublicPage(`system:${guide.slug}`),
    locale,
    systemDescription(locale, guide),
  );
  // 이어 읽기와 결과 안내 문구는 한국어·영어만 있다. 그 밖의 언어는 한 단에 기존 버튼만 둔다.
  const guideLang = isGuideLang(locale) ? locale : null;

  return (
    <main
      data-ux-key={uxKeyGL("06", "content")}
      data-cf-body=""
      className={`mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20 ${
        guideLang ? "min-[1100px]:grid min-[1100px]:max-w-[1000px] min-[1100px]:grid-cols-[576px_336px] min-[1100px]:gap-x-6" : ""
      }`}
    >
      {ld && <JsonLdScript json={ld} />}
      <div className="min-w-0">
        <Link
          href={localePath(locale, "/")}
          className="font-display text-xs text-[var(--color-gold-soft)]"
        >
          {ui.meta.brand}
        </Link>

        <h1 className="mt-4 font-display text-3xl font-bold sm:text-4xl">
          {fmt(t.title, { name: guide.name })}
        </h1>
        {/* 유래가 같은 체계끼리 글자가 같은 이름표라 본문 문단(p)으로 두지 않는다. */}
        <div className="mt-2 text-[13px] text-[var(--color-muted)]">
          {fmt(t.origin, { origin: guide.origin })}
        </div>

        <div className="mt-6 space-y-3">
          {guide.intro.map((p) => (
            <p key={p} className="text-[15px] leading-relaxed">
              {p}
            </p>
          ))}
        </div>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">{t.howTitle}</h2>
          <ol className="mt-5 space-y-3">
            {guide.how.map((h, i) => (
              <li
                key={h.step}
                className={`${card} p-5`}
              >
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-[15px] font-bold text-[var(--color-gold)]">
                    {i + 1}
                  </span>
                  <p className="font-display text-[16px] font-bold text-[var(--color-gold-soft)]">
                    {h.step}
                  </p>
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-text)]/85">
                  {h.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* 태국 점성술은 요일 자료 자체가 읽을거리다. */}
        {slug === "thai" && (
          <section className="mt-12">
            <h2 className="font-display text-2xl font-bold">{t.thaiDaysTitle}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
              {t.thaiDaysIntro}
            </p>
            <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--color-line)]">
              <table className="w-full border-collapse text-left text-[13px]">
                <thead className="bg-[var(--color-ink-soft)]">
                  <tr>
                    {t.thaiDaysHead.map((h) => (
                      <th key={h} className="px-3 py-2.5 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* 태국 점성술 해설에는 요일 자료를 함께 싣는다. */}
                  {thaiDayTable(locale).map((d) => {
                    return (
                      <tr key={d.key} className="border-t border-[var(--color-line)]">
                        <td className="px-3 py-2.5 font-medium">{d.name}</td>
                        <td className="px-3 py-2.5 text-[var(--color-muted)]">
                          {d.planet}
                        </td>
                        <td className="px-3 py-2.5">
                          <span className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-[var(--color-line)]"
                              style={{ background: d.colorHex }}
                            />
                            <span className="text-[var(--color-muted)]">
                              {d.color}
                            </span>
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-[var(--color-muted)]">
                          {d.direction}
                        </td>
                        <td className="px-3 py-2.5 text-[var(--color-muted)]">
                          {d.keyword}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-[12px] leading-relaxed text-[var(--color-muted)]">
              {t.thaiDaysNote}
            </p>
          </section>
        )}

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">{t.strengthsTitle}</h2>
          <ul className="mt-4 space-y-2.5">
            {guide.strengths.map((s) => (
              <li
                key={s}
                className={`flex gap-3 ${card} px-4 py-3.5`}
              >
                <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
                <span className="text-[14px] leading-relaxed">{s}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 못 보는 것을 밝히지 않으면 과장이 된다. */}
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">{t.limitsTitle}</h2>
          <ul className="mt-4 space-y-2.5">
            {guide.limits.map((s) => (
              <li
                key={s}
                className="flex gap-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3.5"
              >
                <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-[var(--color-muted)]" />
                <span className="text-[14px] leading-relaxed text-[var(--color-text)]/80">
                  {s}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`mt-12 ${cardAccent} p-5`}>
          <h2 className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
            {t.usageTitle}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed">{guide.usage}</p>
        </section>
      </div>

      <section data-cf-template="" className="mt-12 min-w-0">
        <h2 className="font-display text-2xl font-bold">{t.othersTitle}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {systemGuides(locale)
            .filter((g) => g.slug !== slug)
            .map((g) => (
              <li key={g.slug}>
                <Link
                  href={localePath(locale, `/system/${g.slug}`)}
                  className={`block h-full ${card} px-4 py-3.5`}
                >
                  <p className="font-display text-[15px] font-bold text-[var(--color-gold-soft)]">
                    {g.name}
                  </p>
                  <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">
                    {g.tagline}
                  </p>
                </Link>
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
      <Link
        href={localePath(locale, "/birth")}
        className={
          guideLang
            ? "mt-8 flex h-12 items-center justify-center rounded-full border border-[var(--color-line)] text-[14px] font-semibold min-[1100px]:mt-12"
            : `mt-12 ${buttonPrimary}`
        }
      >
        {t.cta}
      </Link>
    </main>
  );
}
