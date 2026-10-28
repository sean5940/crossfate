import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";

import { NoticeBanner } from "@/components/NoticeBanner";
import { GuideIndexLink } from "@/components/guides/GuideIndexLink";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { localePath } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { pageContext } from "@/i18n/server";
import { getFaq } from "@/lib/faq";
import { termsNotice } from "@/lib/legal";
import { systemGuides } from "@/lib/systemGuide";
import { guideIndexLinkLang } from "@/server/guides/guide-routing";
import { getGuideArticles } from "@/server/guides/guide-source";
import { alternatesMetadata } from "@/server/seo/alternates";
import { isIndexingReleased } from "@/server/seo/release";
import { homeDescription } from "@/server/seo/page-seo";
import { homeJsonLdBlocks } from "@/server/seo/page-json-ld";
import { findPublicPage } from "@/server/seo/public-pages";
import { siteVerificationMetadata } from "@/server/seo/verification";

type Params = { params: Promise<{ locale: string }> };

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
  const href = (path: string) => localePath(locale, path);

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
      {homeJsonLdBlocks(
        locale,
        getFaq(locale).map(({ q, a }) => ({ question: q, answer: a })),
      ).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}

      <p className="font-display text-xs tracking-[0.35em] text-[var(--color-gold)]/70">
        CROSSFATE
      </p>

      <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">
        {t.title}
        <span className="mt-3 block text-lg font-medium leading-snug text-[var(--color-muted)] sm:text-xl">
          {t.subtitle}
        </span>
      </h1>

      <p className="mt-6 text-[17px] font-medium leading-relaxed">{t.lead}</p>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--color-muted)]">
        {t.leadBody}
      </p>

      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">{t.whatTitle}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2.5">
          {t.what.map((item) => (
            <li
              key={item.title}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
            >
              <p className="font-display text-[15px] font-bold text-[var(--color-gold-soft)]">
                {item.title}
              </p>
              <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">
                {item.detail}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <Link
        href={href("/birth")}
        className="mt-8 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
      >
        {t.cta}
      </Link>
      <p className="mt-3 text-center text-xs text-[var(--color-muted)]">{t.ctaNote}</p>

      {guideLinkLang && <GuideIndexLink lang={guideLinkLang} />}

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
                className="block rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] p-5"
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
        <div className="mt-4 space-y-2.5">
          {getFaq(locale).map((item) => (
            <details
              key={item.q}
              className="rounded-2xl border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3.5"
            >
              <summary className="cursor-pointer list-none text-[15px] font-semibold">
                {item.q}
              </summary>
              <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--color-text)]/85">
                {item.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <Link
        href={href("/birth")}
        className="mt-14 flex h-14 items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98]"
      >
        {t.ctaBottom}
      </Link>
    </main>
  );
}
