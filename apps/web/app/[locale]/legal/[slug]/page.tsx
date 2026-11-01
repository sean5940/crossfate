import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";

import { OpenStepClauseSentence } from "@/components/open-step/OpenStepClauseSentence";
import { OpenStepTermsSection } from "@/components/open-step/OpenStepTermsSection";
import {
  getOpenStepLegalClauseMessages,
  isOpenStepLegalEdition,
  splitClauseParagraph,
} from "@/components/open-step/legal-clause-messages";
import { getOpenStepTermsMessages } from "@/components/open-step/terms-messages";
import { PreviousVersions } from "@/components/PreviousVersions";
import { getReactionPrivacyMessages } from "@/components/reactions/privacy-messages";
import {
  PRIVACY_REACTION_REVISED_AT,
  koPreviousTitle,
  reactionItemIndex,
  withReactionPrivacyRevision,
} from "@/components/reactions/privacy-placement";
import { ReactionPrivacyItem } from "@/components/reactions/ReactionPrivacyItem";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import {
  BUSINESS,
  CONTACT_EMAIL,
  businessFooterFields,
  businessReady,
  editionFor,
  findLegal,
  ftcBusinessLookupUrl,
  ftcLookupReady,
  legalDocs,
} from "@/lib/legal";

type Params = { params: Promise<{ locale: string; slug: string }> };

/** 열어보기 약관 절을 더하는 문서다. `server/open-step/guarded-routes.ts` 머리 주석의 대응표에 이 문서가 적혀 있다. */
const REFUND_SLUG = "refund";
const TERMS_SLUG = "terms";

/**
 * 약관은 나라마다 따로 쓴다. 한 언어를 여러 나라가 쓰면(번체: 대만·홍콩) 접속한
 * 나라의 판을 보여 줘야 해서 요청마다 그린다. 나라는 Cloudflare 가 알려 준다.
 */
async function visitor(): Promise<string | null> {
  return (await headers()).get("cf-ipcountry");
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const doc = findLegal(locale, (await params).slug, await visitor());
  if (!doc) return { title: ui.meta.notFoundTitle };

  return { title: `${doc.title}${ui.meta.titleSuffix}`, description: doc.description };
}

export default async function LegalPage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.legalPage;
  const { slug } = await params;
  const country = await visitor();
  const found = findLegal(locale, slug, country);
  if (!found) notFound();

  // 처리방침은 반응 기록 항목을 끼우고, 개정일이 정해졌으면 지금 판 글을 이전 판에 더한다.
  const isPrivacy = slug === "privacy";
  const doc = isPrivacy ? withReactionPrivacyRevision(found, PRIVACY_REACTION_REVISED_AT, koPreviousTitle) : found;
  const edition = editionFor(locale, country);
  const insertIndex =
    isPrivacy && edition ? reactionItemIndex(edition.country, edition.locale, doc.sections.length) : -1;
  const reactionItem = <ReactionPrivacyItem messages={getReactionPrivacyMessages(locale)} clauseNumberPrefix={`${insertIndex + 1}. `} />;

  // 열어보기 문장·새 절·접힘 Key 는 KR.ko 판에서만 그린다. 다른 판은 원문 그대로다.
  const openStep = isOpenStepLegalEdition(editionFor(locale, country));
  const clauseMessages = openStep ? getOpenStepLegalClauseMessages(locale) : null;

  const business = businessFooterFields().filter((field) => field.key !== "email");

  return (
    <main className="mx-auto w-full max-w-2xl px-6 pt-14 sm:px-8 sm:pt-20">
      <Link
        href={localePath(locale, "/")}
        className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70"
      >
        CROSSFATE
      </Link>

      <h1 className="mt-4 font-display text-3xl font-bold">{doc.title}</h1>
      <p className="mt-2 text-[12px] text-[var(--color-muted)]">
        {fmt(t.updatedAt, { date: doc.updatedAt })}
      </p>
      <p className="mt-5 text-[15px] leading-relaxed">{doc.intro}</p>

      <div className="mt-10 space-y-8">
        {doc.sections.map((s, i) => (
          <Fragment key={s.heading}>
          {i === insertIndex && reactionItem}
          <section>
            <h2 className="font-display text-xl font-bold text-[var(--color-gold-soft)]">
              {i + 1 + (insertIndex >= 0 && i >= insertIndex ? 1 : 0)}. {s.heading}
            </h2>
            <div className="mt-3 space-y-2.5">
              {s.paragraphs.map((p) => {
                const split = clauseMessages ? splitClauseParagraph(doc.slug, p) : null;
                return (
                  <p
                    key={p}
                    className="text-[14px] leading-relaxed text-[var(--color-text)]/85"
                  >
                    {clauseMessages && split ? (
                      <>
                        {split.before}
                        <OpenStepClauseSentence element={split.element} messages={clauseMessages} />
                        {split.after}
                      </>
                    ) : (
                      p
                    )}
                  </p>
                );
              })}
            </div>
          </section>
          </Fragment>
        ))}
        {insertIndex === doc.sections.length && reactionItem}
        {openStep && doc.slug === REFUND_SLUG && (
          <OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} />
        )}
      </div>

      {doc.previousLabel && doc.previous && doc.previous.length > 0 && (
        <PreviousVersions
          label={doc.previousLabel}
          versions={doc.previous}
          openStepKeys={openStep && (doc.slug === REFUND_SLUG || doc.slug === TERMS_SLUG)}
        />
      )}

      {/* 사업자 정보가 아직 없다는 것을 숨기지 않는다. */}
      <section className="mt-12 rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5">
        <h2 className="font-display text-[15px] font-bold">{t.businessTitle}</h2>
        {businessReady() ? (
          <>
            <dl className="mt-3 space-y-1.5 text-[13px]">
              {business.map((field) => (
                <div key={field.key} className="flex gap-3">
                  <dt className="w-20 shrink-0 text-[var(--color-muted)]">
                    {t[field.key as keyof typeof t]}
                  </dt>
                  <dd>{field.value}</dd>
                </div>
              ))}
            </dl>
            {ftcLookupReady() && (
              <p className="mt-2 text-[13px]">
                <a
                  href={ftcBusinessLookupUrl(BUSINESS.registrationNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--color-gold)] underline underline-offset-4"
                >
                  {t.ftcLookup}
                </a>
              </p>
            )}
          </>
        ) : (
          <p className="mt-3 text-[13px] leading-relaxed text-[var(--color-muted)]">
            {t.businessPending}
          </p>
        )}
        {/* 사업자 등록 전에도 문의 창구는 늘 보인다. 처리방침 필수 항목이다. */}
        <p className="mt-3 text-[13px]">
          <span className="text-[var(--color-muted)]">{t.email}</span>{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-[var(--color-gold)] underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>

      <nav className="mt-10 flex flex-wrap gap-x-4 gap-y-2 text-[13px]">
        {legalDocs(locale, country)
          .filter((d) => d.slug !== slug)
          .map((d) => (
            <Link
              key={d.slug}
              href={localePath(locale, `/legal/${d.slug}`)}
              className="text-[var(--color-gold)] underline underline-offset-4"
            >
              {d.title}
            </Link>
          ))}
      </nav>
    </main>
  );
}
