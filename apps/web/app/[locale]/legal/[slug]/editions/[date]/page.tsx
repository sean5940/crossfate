/**
 * 약관·처리방침의 지난 판 라우트다 (ADR-0041 2.8·6절).
 * 그 판의 제목·시행일·소개·조항만 그린다. 사이트 공통 안내와 사업자 정보는 지금 판 화면에만 둔다.
 * 검색에서 지난 판을 지금 판으로 읽지 않도록 색인을 막는다.
 */

import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { versionAsApplied } from "@/components/legal/version-as-applied";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { findPastEdition, pickLegalEdition } from "@/i18n/legal/editions";
import { pageContext } from "@/i18n/server";
import { findLegal } from "@/lib/legal";

type Params = { params: Promise<{ locale: string; slug: string; date: string }> };

/** 지금 판 화면과 같이 접속 나라로 약관 판을 고른다. */
async function visitor(): Promise<string | null> {
  return (await headers()).get("cf-ipcountry");
}

/** 지금 문서와 그 문서의 지난 판. 약관 판이 없는 언어이거나 그 날짜 판이 없으면 null 이다. */
async function lookup(locale: string, slug: string, date: string) {
  if (locale !== "ko" && locale !== "en") return null;
  const country = await visitor();
  const doc = findLegal(locale, slug, country);
  const past = doc ? findPastEdition({ locale, country, slug, effectiveDate: date }) : null;
  if (!doc || !past) return null;
  return { doc, past: { ...past, body: versionAsApplied(pickLegalEdition({ locale, country }), slug, past.body) } };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const { slug, date } = await params;
  const found = await lookup(locale, slug, date);
  const robots = { index: false, follow: false };
  if (!found) return { title: ui.meta.notFoundTitle, robots };
  return { title: `${found.doc.title} (${found.past.body.title})${ui.meta.titleSuffix}`, robots };
}

export default async function LegalEditionPage({ params }: Params): Promise<JSX.Element> {
  const { locale, ui } = await pageContext(params);
  const { slug, date } = await params;
  const found = await lookup(locale, slug, date);
  if (!found) notFound();
  const { doc, past } = found;
  const version = past.body;

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <Link href={localePath(locale, "/")} className="font-display text-xs text-[var(--color-gold-soft)]">
        {ui.meta.brand}
      </Link>

      <h1 className="mt-4 font-display text-3xl font-bold">{version.title}</h1>
      <p className="mt-2 text-[12px] text-[var(--color-muted)]">
        {fmt(ui.legalPage.updatedAt, { date: version.updatedAt })}
      </p>
      <p className="mt-5 text-[15px] leading-relaxed">{version.intro}</p>

      <div className="mt-10 space-y-8">
        {version.sections.map((s, i) => (
          <section key={s.heading}>
            <h2 className="font-display text-xl font-bold text-[var(--color-gold-soft)]">
              {i + 1}. {s.heading}
            </h2>
            <div className="mt-3 space-y-2.5">
              {s.paragraphs.map((p) => (
                <p key={p} className="text-[14px] leading-relaxed text-[var(--color-text)]/85">
                  {p}
                </p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <nav className="mt-10 text-[14px]">
        <Link
          href={localePath(locale, `/legal/${doc.slug}`)}
          className="inline-flex min-h-11 items-center font-semibold text-[var(--color-gold)] underline underline-offset-4"
        >
          {doc.title}
        </Link>
      </nav>
    </main>
  );
}
