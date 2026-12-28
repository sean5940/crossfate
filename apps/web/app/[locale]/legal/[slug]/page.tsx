import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { Fragment, type ReactNode } from "react";

import {
  GoverningLawClause,
  LegalBody,
  RefundSameCurrencySentence,
} from "@/components/global-launch/CommonEnglishLegalParts";
import {
  COMMON_ENGLISH_LEGAL_MESSAGES,
  getCommonEnglishTermsMessages,
} from "@/components/global-launch/common-english-legal";
import { uxKeyGL } from "@/components/global-launch/ux-key";
import { OpenStepClauseSentence } from "@/components/open-step/OpenStepClauseSentence";
import { OpenStepTermsSection } from "@/components/open-step/OpenStepTermsSection";
import {
  getOpenStepLegalClauseMessages,
  isOpenStepLegalEdition,
  splitClauseParagraph,
} from "@/components/open-step/legal-clause-messages";
import { getOpenStepTermsMessages } from "@/components/open-step/terms-messages";
import { LegalChangeSummary } from "@/components/legal/LegalChangeSummary";
import { PrivacyGa4Section } from "@/components/legal/PrivacyGa4Section";
import { versionAsApplied } from "@/components/legal/version-as-applied";
import { NoticeBanner } from "@/components/NoticeBanner";
import { PreviousVersions } from "@/components/PreviousVersions";
import { reactionPrivacyMessagesAt } from "@/components/reactions/privacy-messages";
import {
  COMMON_ENGLISH_EDITION_KEY,
  PRIVACY_REACTION_REVISED_AT,
  koPreviousTitle,
  reactionItemIndex,
  withReactionPrivacyRevision,
} from "@/components/reactions/privacy-placement";
import { ReactionPrivacyItem } from "@/components/reactions/ReactionPrivacyItem";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, PatchGrid, patchClass } from "@/components/ui/Patch";
import wishCopy from "@/content/wish/copy.ko.json";
import { copyLocaleOf, localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { legalPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import {
  BUSINESS,
  BUSINESS_EN,
  CONTACT_EMAIL,
  FREE_OPEN_TERMS_EFFECTIVE_DATE,
  businessFooterFields,
  businessReady,
  editionFor,
  findLegal,
  ftcBusinessLookupUrl,
  ftcLookupReady,
  legalDocAt,
  legalDocs,
  UPCOMING_VERSION_ANCHOR,
  WISH_SLIP_TERMS_EFFECTIVE_DATE,
  type LegalVersion,
} from "@/lib/legal";
import { needsEarlyTerms } from "@/lib/wish/product";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";
import { LEGAL_AGE_CLAUSE_EN } from "@/server/legal/age-clause";
import { alternatesMetadata } from "@/server/seo/alternates";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";
import { wishSale } from "@/server/wish/switch";

type Params = { params: Promise<{ locale: string; slug: string }> };

/** 열어보기 약관 절을 더하는 문서다. `server/open-step/guarded-routes.ts` 머리 주석의 대응표에 이 문서가 적혀 있다. */
const REFUND_SLUG = "refund";
const TERMS_SLUG = "terms";
/** 결과 반응 기록 항목을 끼우는 문서다(ADR-0020 2절). */
const PRIVACY_SLUG = "privacy";

function PlainBody({ children }: { children: ReactNode }) {
  return <div className="mt-10 space-y-8">{children}</div>;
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

  const page = findPublicPage(`legal:${doc.slug}`);
  const text = { title: `${doc.title}${ui.meta.titleSuffix}`, description: doc.description };
  return {
    ...text,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, text),
  };
}

export default async function LegalPage({ params }: Params) {
  const { locale, ui } = await pageContext(params);
  const t = ui.legalPage;
  const { slug } = await params;
  const country = await visitor();
  const listed = findLegal(locale, slug, country);
  // 한국어 밖 언어는 공통 영어 판을 본다. 그 언어의 운영 판이 생기면 `listed` 가 채워져 이 줄을 지나간다.
  if (!listed) {
    if (copyLocaleOf(locale) !== locale) redirect(legalPath(locale, slug));
    notFound();
  }
  // 처리방침은 반응 기록 개정일이 정해졌으면 바꾸기 전 맨 위 판 글을 이전 판에 더한다(null 이면 그대로)
  const isPrivacy = listed.slug === PRIVACY_SLUG;
  const found = isPrivacy ? withReactionPrivacyRevision(listed, PRIVACY_REACTION_REVISED_AT, koPreviousTitle) : listed;
  /**
   * 적용일이 오지 않은 새 판과 개정 공지는 서버 시계로 가른다. 이 페이지가 빌드 때 정적으로 굳으면
   * 배포 시점의 판정이 남아 적용일이 지나도 옛 판과 공지가 남는다. 위 `visitor()` 가 요청 헤더를 읽어
   * 페이지가 요청마다 그려지므로 `connection()` 을 따로 부르지 않는다(첫 화면과 다르다).
   * 헤더 읽기를 빼면 이 판정도 굳으니 함께 본다.
   */
  const now = new Date();
  const { doc, upcoming, notice } = legalDocAt(found, now, locale);
  // 새 판이 모두에게 적용되기 전에 1,000원 소원지를 파는 동안이다. 지금 본문에는 소원지 기준이 없고 새 결제를 받지 않는다고 적혀 있어 먼저 알린다
  const wishEarly = needsEarlyTerms(now) && wishSale(locale, now) === "open";

  // 열어보기 문장·새 절·접힘 Key 는 KR.ko 판에서만 그린다. 다른 판은 원문 그대로다.
  const edition = editionFor(locale, country);
  const openStep = isOpenStepLegalEdition(edition);
  const clauseMessages = openStep ? getOpenStepLegalClauseMessages(locale) : null;

  // 영어 화면은 접속 나라와 무관한 공통 영어 판이다. 본문 컨테이너에 Key 를 달고 끝 요소를 더한다.
  const common = locale === "en";

  // 반응 기록 항목은 지금 판 본문의 보관·파기 조항 앞에 끼우고 뒤 조항 번호를 하나씩 민다.
  // 접힘 안의 판에는 `versionAsApplied` 가 절로 끼운다. 처리방침이 아니면 -1 이다
  const editionKey = common ? COMMON_ENGLISH_EDITION_KEY : edition ? `${edition.country}.${edition.locale}` : null;
  const reactionAt = isPrivacy ? reactionItemIndex(editionKey, doc.sections.length) : -1;
  const reactionItem = isPrivacy ? (
    <ReactionPrivacyItem messages={reactionPrivacyMessagesAt(locale, doc.updatedAt)} clauseNumberPrefix={`${reactionAt + 1}. `} />
  ) : null;
  const asApplied = (version: LegalVersion, options?: { upcoming: boolean }) =>
    editionKey ? versionAsApplied(editionKey, doc.slug, version, options) : version;
  const clauseNumber = (i: number) => i + 1 + (reactionAt >= 0 && i >= reactionAt ? 1 : 0);
  const Body = common ? LegalBody : PlainBody;

  // 무료 공개 개정 판은 열어보기 절의 내용을 본문에 담았다. 그 판이 본문이면 따로 더하던 절을 그리지 않는다
  const opensClauseSection = doc.updatedAt < FREE_OPEN_TERMS_EFFECTIVE_DATE;
  const paragraphUxKey = (p: string) => {
    if (!common) return undefined;
    if (p === LEGAL_AGE_CLAUSE_EN) return AGE_LIMIT_OFF_UX_KEYS.ageClause;
    return p === COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency ? uxKeyGL("05", "refund_same_currency") : undefined;
  };

  // 영어 화면은 영문 표기를 쓴다. 한글 상호·주소가 남으면 영어 약관에 한글이 섞인다.
  const business = businessFooterFields(common ? BUSINESS_EN : BUSINESS).filter((field) => field.key !== "email");

  return (
    <PageFrame locale={locale} pathname={`/legal/${doc.slug}`}>
      <div className="max-w-2xl pt-4">
      {notice && <NoticeBanner notice={notice} />}

      <PatchGrid columns={1}>
      <Patch tone="kr-saemosi">
      <h1 className={KR_HEADLINE}>{doc.title}</h1>
      <p className={`mt-2 ${KR_CAPTION} text-(--kr-text-muted)`}>
        {fmt(t.updatedAt, { date: doc.updatedAt })}
      </p>
      {wishEarly && (
        <div className="mt-4">
          <p className={`${KR_BODY} font-bold`}>{wishCopy.legal.early}</p>
          <Link
            href={localePath(locale, `/legal/${doc.slug}/editions/${WISH_SLIP_TERMS_EFFECTIVE_DATE}`)}
            className={`${KR_LABEL} inline-flex min-h-12 items-center underline underline-offset-4`}
          >
            {wishCopy.legal.earlyLink}
          </Link>
        </div>
      )}
      <p className={`mt-4 ${KR_BODY}`}>{doc.intro}</p>
      {doc.changeSummary &&(locale === "ko" || locale === "en") && (
        <LegalChangeSummary locale={locale} slug={doc.slug} summary={doc.changeSummary} />
      )}

      <Body>
        {doc.sections.map((s, i) => (
          <Fragment key={s.heading}>
            {i === reactionAt && reactionItem}
            <section>
              <h2 className={KR_BRAND}>
                {clauseNumber(i)}. {s.heading}
              </h2>
              <div className="mt-3 space-y-2.5">
                {s.paragraphs.map((p) => {
                  const split = clauseMessages ? splitClauseParagraph(doc.slug, p) : null;
                  return (
                    <p
                      key={p}
                      data-ux-key={paragraphUxKey(p)}
                      className={KR_BODY}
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
        {reactionAt === doc.sections.length && reactionItem}
        {/* 반응 기록 항목이 본문에 끼면 조항이 하나 늘어 GA4 조 번호도 하나 민다. */}
        {doc.slug === PRIVACY_SLUG && (locale === "ko" || locale === "en") && (
          <PrivacyGa4Section
            locale={locale}
            sectionNumber={String(doc.sections.length + 1 + (reactionAt >= 0 ? 1 : 0))}
            updatedAt={doc.updatedAt}
          />
        )}
        {openStep && opensClauseSection && doc.slug === REFUND_SLUG && (
          <OpenStepTermsSection messages={getOpenStepTermsMessages(locale)} />
        )}
        {common && opensClauseSection && doc.slug === REFUND_SLUG && (
          <OpenStepTermsSection messages={getCommonEnglishTermsMessages()}>
            <RefundSameCurrencySentence text={COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency} />
          </OpenStepTermsSection>
        )}
        {common && doc.slug === TERMS_SLUG && (
          <GoverningLawClause
            heading={COMMON_ENGLISH_LEGAL_MESSAGES.governingLawHeading}
            text={COMMON_ENGLISH_LEGAL_MESSAGES.governingLaw}
          />
        )}
      </Body>
      </Patch>

      {upcoming && doc.upcomingLabel && (
        <div id={UPCOMING_VERSION_ANCHOR}>
          <PreviousVersions label={doc.upcomingLabel} versions={[asApplied(upcoming, { upcoming: true })]} />
        </div>
      )}

      {doc.previousLabel && doc.previous && doc.previous.length > 0 && (
        <PreviousVersions
          label={doc.previousLabel}
          versions={doc.previous.map((version) => asApplied(version))}
          openStepKeys={openStep && (doc.slug === REFUND_SLUG || doc.slug === TERMS_SLUG)}
        />
      )}

      {/* 사업자 정보가 아직 없다는 것을 숨기지 않는다. */}
      <section data-ui="patch" className={patchClass("kr-yeonchija")}>
        <h2 className={KR_LABEL}>{t.businessTitle}</h2>
        {businessReady() ? (
          <>
            <dl className="mt-3 space-y-1.5 text-[13px]">
              {business.map((field) => (
                <div key={field.key} className="flex gap-3">
                  <dt className="w-20 shrink-0 text-(--kr-text-muted)">
                    {t[field.key as keyof typeof t]}
                  </dt>
                  <dd className="min-w-0 wrap-break-word">{field.value}</dd>
                </div>
              ))}
            </dl>
            {ftcLookupReady() && (
              <p className="mt-2 text-[13px]">
                <a
                  href={ftcBusinessLookupUrl(BUSINESS.registrationNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4"
                >
                  {t.ftcLookup}
                </a>
              </p>
            )}
          </>
        ) : (
          <p className={`mt-3 ${KR_CAPTION} text-(--kr-text-muted)`}>{t.businessPending}</p>
        )}
        {/* 사업자 등록 전에도 문의 창구는 늘 보인다. 처리방침 필수 항목이다. */}
        <p className="mt-3 text-[13px]">
          <span className="text-(--kr-text-muted)">{t.email}</span>{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="wrap-break-word underline underline-offset-4">
            {CONTACT_EMAIL}
          </a>
        </p>
      </section>
      </PatchGrid>

      <nav className="mt-6 flex flex-wrap gap-x-4 text-[15px]">
        {legalDocs(locale, country)
          .filter((d) => d.slug !== slug)
          .map((d) => (
            <Link
              key={d.slug}
              href={localePath(locale, `/legal/${d.slug}`)}
              className="inline-flex min-h-12 items-center underline underline-offset-4"
            >
              {d.title}
            </Link>
          ))}
      </nav>
      </div>
    </PageFrame>
  );
}
