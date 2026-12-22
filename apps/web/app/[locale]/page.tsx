import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { FaqList } from "@/components/FaqList";
import { NoticeBanner } from "@/components/NoticeBanner";
import { GuideIndexLink } from "@/components/guides/GuideIndexLink";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { HomeDashboard } from "@/components/home/HomeDashboard";
import { NewyearEntryBand } from "@/components/newyear/NewyearEntryBand";
import { TypeIndexLink } from "@/components/type-pages/TypeIndexLink";
import { getHomeMessages } from "@/components/home/messages";
import { localePath, type AppLocale } from "@/i18n/config";
import { buttonPrimary, card } from "@/components/ui";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import { termsNotice } from "@/lib/legal";
import { systemGuides } from "@/lib/systemGuide";
import { guideIndexLinkLang } from "@/server/guides/guide-routing";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { getHomeReadingCount } from "@/server/home/reading-count";
import { getGuideArticles } from "@/server/guides/guide-source";
import { alternatesMetadata } from "@/server/seo/alternates";
import { faqItemsFor } from "@/server/seo/faq-items";
import { isIndexingReleased } from "@/server/seo/release";
import { homeDescription } from "@/server/seo/page-seo";
import { homeJsonLdBlocks } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { siteVerificationMetadata } from "@/server/seo/verification";

type Params = { params: Promise<{ locale: string }> };

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  const page = findPublicPage("home");
  const verification = siteVerificationMetadata();
  return {
    title: ui.home.metaTitle,
    description: homeDescription(locale),
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...(verification ? { verification } : {}),
    openGraph: {
      title: ui.home.metaTitle,
      description: ui.home.ogDescription,
      type: "website",
    },
  };
}

export default async function Home({ params }: Params) {
  /**
   * 개정 공지는 서버 시계로 켜고 끈다. 이 페이지가 빌드 때 정적으로 굳으면 배포 시점의
   * 판정이 남아 배너가 끝내 안 뜨거나 안 내려간다. 요청 시각으로 그리라고 명시한다.
   */
  await connection();
  const { locale, ui } = await pageContext(params);
  const notice = termsNotice(locale, new Date());
  const t = ui.home;
  const appLocale: AppLocale = locale === "en" ? "en" : "ko";
  const readingCount = await getHomeReadingCount();
  const href = (path: string) => localePath(locale, path);

  // 화면 FAQ 와 FAQPage 블록이 이 목록 하나를 함께 쓴다.
  const homePage = findPublicPage("home");
  const faqItems = homePage === null ? null : faqItemsFor(homePage, locale);

  // 해설 글 목록 링크는 표지가 켜지고 그 언어 글이 있을 때만 낸다.
  const guideLinkLang = isIndexingReleased() ? guideIndexLinkLang(locale, getGuideArticles()) : null;

  /**
   * 체계 소개는 해설 페이지와 같은 곳에서 가져온다. 두 벌로 두면 한쪽만
   * 고치는 일이 생긴다. 랜딩에는 첫 문단만 싣는다.
   */
  const systems = systemGuides(locale).map((g) => ({
    slug: g.slug,
    name: g.name,
    origin: g.origin,
    detail: g.intro[0]!,
  }));

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col px-6 pt-16 sm:px-8 sm:pt-24">
      <NoticeBanner notice={notice} />

      {/* 검색엔진이 사이트·조직·문답을 그대로 읽을 수 있게 구조화해 둔다. 표지가 꺼지면 내지 않는다. */}
      {homeJsonLdBlocks(locale, faqItems ?? []).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}

      <p className="font-display text-xs tracking-[0.08em] text-[var(--color-gold)]/70">
        {ui.meta.brand}
      </p>

      <NewyearEntryBand locale={appLocale} />

      <HomeDashboard
        locale={appLocale}
        messages={getHomeMessages(appLocale)}
        readingCount={readingCount}
        groupOpen={isPhaseReleased("group")}
      />

      {guideLinkLang && <GuideIndexLink lang={guideLinkLang} />}
      {/* 유형 목록은 한국어에만 있다(TASK-2). 해설 글 링크와 같은 꼴로 그 바로 다음에 둔다. */}
      {locale === "ko" && (
        <TypeIndexLink
          uxKey="ux.type_intro_pages_32.03.hub_link"
          className="mt-3 flex min-h-[52px] items-center justify-between rounded-2xl border border-[var(--color-line)] px-4 text-[15px] font-semibold break-keep wrap-break-word"
        />
      )}

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold">{t.whyTitle}</h2>
        {t.why.map((p) => (
          <p key={p} className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
            {p}
          </p>
        ))}
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">{t.systemsTitle}</h2>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-muted)]">
          {t.systemsIntro}
        </p>
        <ul className="mt-5 space-y-3">
          {systems.map((s) => (
            <li key={s.name}>
              <Link
                href={href(`/system/${s.slug}`)}
                className={`block ${card} p-5`}
              >
                <div className="flex items-baseline gap-2">
                  <p className="font-display text-[17px] font-bold text-[var(--color-gold-soft)]">
                    {s.name}
                  </p>
                  <span className="text-[11px] text-[var(--color-muted)]">
                    {s.origin}
                  </span>
                </div>
                <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-text)]/85">
                  {s.detail}
                </p>
                <p className="mt-2.5 text-[12px] font-semibold text-[var(--color-gold)]">
                  {fmt(t.systemMore, { name: s.name })}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">{t.matchTitle}</h2>
        {t.match.map((p) => (
          <p key={p} className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
            {p}
          </p>
        ))}
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">{t.faqTitle}</h2>
        {faqItems !== null && <FaqList items={faqItems} />}
      </section>

      <Link
        href={href("/birth")}
        className={`mt-14 ${buttonPrimary}`}
      >
        {t.ctaBottom}
      </Link>
    </main>
  );
}
