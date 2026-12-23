/**
 * 약관·처리방침의 지난 판 라우트다 (ADR-0041 2.8·6절).
 * 그 판의 제목·시행일·소개·조항만 그린다. 사이트 공통 안내와 사업자 정보는 지금 판 화면에만 둔다.
 * 검색에서 지난 판을 지금 판으로 읽지 않도록 색인을 막는다.
 */

import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import type { JSX } from "react";

import { versionAsApplied } from "@/components/legal/version-as-applied";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch } from "@/components/ui/Patch";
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
    <PageFrame locale={locale} pathname={`/legal/${doc.slug}/editions/${date}`}>
      <div className="max-w-2xl pt-4">
        <Patch tone="kr-saemosi">
          <h1 className={KR_HEADLINE}>{version.title}</h1>
          <p className={`mt-2 ${KR_CAPTION} text-(--kr-text-muted)`}>
            {fmt(ui.legalPage.updatedAt, { date: version.updatedAt })}
          </p>
          <p className={`mt-4 ${KR_BODY}`}>{version.intro}</p>

          <div className="mt-10 space-y-8">
            {version.sections.map((s, i) => (
              <section key={s.heading}>
                <h2 className={KR_BRAND}>
                  {i + 1}. {s.heading}
                </h2>
                <div className="mt-3 space-y-2.5">
                  {s.paragraphs.map((p) => (
                    <p key={p} className={KR_BODY}>
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </Patch>

        <nav className="mt-6">
          <Button variant="link" href={localePath(locale, `/legal/${doc.slug}`)}>
            {doc.title}
          </Button>
        </nav>
      </div>
    </PageFrame>
  );
}
