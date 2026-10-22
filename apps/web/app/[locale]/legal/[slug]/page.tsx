import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  getOpenStepLegalClauseMessages,
  type OpenStepLegalClauseMessages,
} from "@/components/open-step/legal-clause-messages";
import {
  OpenStepClauseSentence,
  type OpenStepLegalClauseElement,
} from "@/components/open-step/OpenStepClauseSentence";
import { OpenStepTermsSection } from "@/components/open-step/OpenStepTermsSection";
import { getOpenStepTermsMessages } from "@/components/open-step/terms-messages";
import { PreviousVersions } from "@/components/PreviousVersions";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import {
  BUSINESS,
  CONTACT_EMAIL,
  businessFooterFields,
  businessReady,
  findLegal,
  ftcBusinessLookupUrl,
  ftcLookupReady,
  legalDocs,
} from "@/lib/legal";

type Params = { params: Promise<{ locale: string; slug: string }> };

/** 열어보기 약관 절을 더하는 문서다. `server/open-step/guarded-routes.ts` 머리 주석의 대응표에 이 문서가 적혀 있다. */
const REFUND_SLUG = "refund";

const PARAGRAPH_CLASS = "text-[14px] leading-relaxed text-[var(--color-text)]/85";

/**
 * 약관 문단 안에서 문장 하나가 들어갈 자리 표시의 이름이다. 이름은 `open-step-legal.json` 의 칸 이름과 같다.
 * 값은 그 칸의 문장을 그릴 `OpenStepClauseSentence` 의 element 다.
 */
const CLAUSE_ELEMENT: Record<
  Exclude<keyof OpenStepLegalClauseMessages, "refundWindowPhrase">,
  OpenStepLegalClauseElement
> = {
  refundClauseOpenTiming: "refund_clause_open_timing",
  refundClauseWithdrawalLimit: "refund_clause_withdrawal_limit",
  termsClauseContentKind: "terms_clause_content_kind",
  termsClauseWithdrawalLimit: "terms_clause_withdrawal_limit",
};

/** 캡처 그룹이 있어서 `split` 결과의 홀수 번째 조각이 자리 표시 이름이다. */
const CLAUSE_PLACEHOLDER = new RegExp(`\\{(${Object.keys(CLAUSE_ELEMENT).join("|")})\\}`);

/**
 * 문단 하나를 그린다. 자리 표시가 없으면 글자 그대로 `p` 에 담는다.
 * 문단이 자리 표시 하나뿐이면 그 문장이 문단이 된다. 다른 글자와 함께 있으면 글자 사이에 문장을 끼워 넣는다.
 * 고친 문장이 법 조항 괄호와 끝 마침표까지 담으므로 자리 표시 앞뒤에 괄호·마침표를 따로 두지 않는다.
 */
function renderParagraph(paragraph: string, messages: OpenStepLegalClauseMessages) {
  const pieces = paragraph.split(CLAUSE_PLACEHOLDER);
  if (pieces.length === 1) {
    return (
      <p key={paragraph} className={PARAGRAPH_CLASS}>
        {paragraph}
      </p>
    );
  }
  const elementFor = (name: string) => CLAUSE_ELEMENT[name as keyof typeof CLAUSE_ELEMENT];
  if (pieces.length === 3 && pieces[0] === "" && pieces[2] === "") {
    return <OpenStepClauseSentence key={paragraph} element={elementFor(pieces[1]!)} messages={messages} as="p" />;
  }
  return (
    <p key={paragraph} className={PARAGRAPH_CLASS}>
      {pieces.map((piece, i) =>
        i % 2 === 1 ? <OpenStepClauseSentence key={i} element={elementFor(piece)} messages={messages} /> : piece,
      )}
    </p>
  );
}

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
  const doc = findLegal(locale, slug, country);
  if (!doc) notFound();

  const business = businessFooterFields().filter((field) => field.key !== "email");
  const clauseMessages = getOpenStepLegalClauseMessages(locale);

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
          <section key={s.heading}>
            <h2 className="font-display text-xl font-bold text-[var(--color-gold-soft)]">
              {i + 1}. {s.heading}
            </h2>
            <div className="mt-3 space-y-2.5">
              {s.paragraphs.map((p) => renderParagraph(p, clauseMessages))}
            </div>
          </section>
        ))}
        {doc.slug === REFUND_SLUG && <OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} />}
      </div>

      {doc.previousLabel && doc.previous && doc.previous.length > 0 && (
        <PreviousVersions label={doc.previousLabel} versions={doc.previous} />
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
