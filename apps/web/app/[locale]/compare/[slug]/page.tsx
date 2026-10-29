import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { getMessages } from "@/i18n/messages";
import { pageContext } from "@/i18n/server";
import { compareGuides, compareNames, findCompare } from "@/lib/compareGuide";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";

type Params = { params: Promise<{ locale: string; slug: string }> };

/** 비교 글 주소는 언어와 상관없이 같다. 기본 언어 목록에서 가져온다. */
export function generateStaticParams() {
  return getMessages("ko").compares.map((c) => ({ slug: c.slug }));
}

/** 메타 설명과 WebPage 블록의 설명이 같은 문장이도록 한 곳에서 만든다. */
function descriptionOf(template: string, values: { left: string; right: string; tagline: string }): string {
  return fmt(template, values);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const guide = findCompare(locale, (await params).slug);
  if (!guide) return { title: ui.meta.notFoundTitle };

  const { left, right } = compareNames(locale, guide);
  const page = findPublicPage(`compare:${guide.slug}`);
  // 한국어 틀은 "태국 점성술와", "수비학가"가 나오지 않게 받침을 보고 조사를 고른다.
  return {
    title: fmt(ui.comparePage.metaTitle, { left, right }),
    description: descriptionOf(ui.comparePage.metaDescription, { left, right, tagline: guide.tagline }),
    alternates: page ? alternatesMetadata(page, locale) : undefined,
  };
}

export default async function ComparePage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.comparePage;
  const { slug } = await params;
  const guide = findCompare(locale, slug);
  if (!guide) notFound();

  const { left, right } = compareNames(locale, guide);
  const ld = webPageJsonLdBlock(
    findPublicPage(`compare:${guide.slug}`),
    locale,
    descriptionOf(t.metaDescription, { left, right, tagline: guide.tagline }),
  );

  return (
    <main data-ux-key={uxKeyGL("06", "content")} className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      {ld && <JsonLdScript json={ld} />}
      <Link
        href={localePath(locale, "/")}
        className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70"
      >
        CROSSFATE
      </Link>

      <h1 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">
        {fmt(t.titlePair, { left, right })}
        <span className="mt-1 block">{t.titleQuestion}</span>
      </h1>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
        {guide.tagline}
      </p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">{t.differenceTitle}</h2>
        <div className="mt-4 space-y-3">
          {guide.difference.map((p) => (
            <p key={p} className="text-[15px] leading-relaxed">
              {p}
            </p>
          ))}
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">{t.tableTitle}</h2>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-[var(--color-line)]">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead className="bg-[var(--color-ink-soft)]">
              <tr>
                <th className="px-3 py-2.5 font-semibold" />
                <th className="px-3 py-2.5 font-semibold text-[var(--color-gold-soft)]">
                  {left}
                </th>
                <th className="px-3 py-2.5 font-semibold text-[var(--color-gold-soft)]">
                  {right}
                </th>
              </tr>
            </thead>
            <tbody>
              {guide.table.map((row) => (
                <tr key={row.aspect} className="border-t border-[var(--color-line)]">
                  <td className="px-3 py-2.5 font-medium">{row.aspect}</td>
                  <td className="px-3 py-2.5 text-[var(--color-muted)]">
                    {row.left}
                  </td>
                  <td className="px-3 py-2.5 text-[var(--color-muted)]">
                    {row.right}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">{t.whenTitle}</h2>
        <div className="mt-5 space-y-3">
          {[
            { name: left, slug: guide.left, when: guide.whenLeft },
            { name: right, slug: guide.right, when: guide.whenRight },
          ].map((side) => (
            <div
              key={side.slug}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
            >
              <p className="font-display text-[16px] font-bold text-[var(--color-gold-soft)]">
                {side.name}
              </p>
              <p className="mt-2 text-[14px] leading-relaxed">{side.when}</p>
              <Link
                href={localePath(locale, `/system/${side.slug}`)}
                className="mt-2.5 inline-block text-[12px] font-semibold text-[var(--color-gold)]"
              >
                {fmt(t.more, { name: side.name })}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-12 rounded-2xl border border-[var(--color-gold)]/25 bg-[var(--color-gold)]/8 p-5">
        <p className="text-[11px] font-semibold tracking-wider text-[var(--color-gold)]">
          {t.togetherTitle}
        </p>
        <p className="mt-2 text-[15px] leading-relaxed">{guide.together}</p>
      </section>

      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">{t.othersTitle}</h2>
        <ul className="mt-4 space-y-2.5">
          {compareGuides(locale)
            .filter((c) => c.slug !== slug)
            .map((c) => {
              const n = compareNames(locale, c);
              return (
                <li key={c.slug}>
                  <Link
                    href={localePath(locale, `/compare/${c.slug}`)}
                    className="block rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
                  >
                    <p className="font-display text-[15px] font-bold text-[var(--color-gold-soft)]">
                      {fmt(t.versus, { left: n.left, right: n.right })}
                    </p>
                    <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">
                      {c.tagline}
                    </p>
                  </Link>
                </li>
              );
            })}
        </ul>
      </section>

      <Link
        href={localePath(locale, "/birth")}
        className="mt-12 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
      >
        {t.cta}
      </Link>
    </main>
  );
}
