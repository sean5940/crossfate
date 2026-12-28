import type { Metadata } from "next";
import { connection } from "next/server";

import { BellEntry } from "@/components/bell/BellEntry";
import { DateToolEntryTracker } from "@/components/date-tools/DateToolEntryTracker";
import { FaqList } from "@/components/FaqList";
import { HomeDashboard } from "@/components/home/HomeDashboard";
import { HomeFeatureList } from "@/components/home/HomeFeatureList";
import { HomeNotice } from "@/components/home/HomeNotice";
import { HomeOmikujiEntry } from "@/components/home/HomeOmikujiEntry";
import { HomeSystems } from "@/components/home/HomeSystems";
import { homeJogakboCopy } from "@/components/home/jogakbo-copy";
import { MethodLink } from "@/components/method/MethodLink";
import { getHomeMessages } from "@/components/home/messages";
import { KR_BODY, KR_HEADLINE, KR_READING } from "@/components/newyear/kr-ui";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { Button } from "@/components/ui/Button";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { isTypePageLocale } from "@/content/type-pages/locales";
import { appLocaleOf, localePath } from "@/i18n/config";
import { openLocales } from "@/i18n/locale-route";
import { pageContext } from "@/i18n/server";
import { DATE_TOOL_ENTRIES } from "@/lib/date-tools/entries";
import { openFeatureEntries } from "@/lib/home/feature-entries";
import { screenMessages } from "@/lib/i18n/stretch";
import { homeTermsNotice } from "@/lib/legal";
import { isPhaseReleased } from "@/server/fortune-calendar/release";
import { guideIndexLinkLang, guideIndexPath } from "@/server/guides/guide-routing";
import { getGuideArticles } from "@/server/guides/guide-source";
import { GUIDE_UI_COPY } from "@/server/guides/guide-ui-copy";
import { loadMyCorner } from "@/server/home/my-corner";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";
import { alternatesMetadata } from "@/server/seo/alternates";
import { faqItemsFor } from "@/server/seo/faq-items";
import { homeJsonLdBlocks } from "@/server/seo/page-json-ld";
import { homeDescription } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { isIndexingReleased } from "@/server/seo/release";
import { sharePreview } from "@/server/seo/share-cards";
import { ADSENSE_ACCOUNT_META, siteVerificationMetadata } from "@/server/seo/verification";
import { typeIndexPath } from "@/server/type-pages/type-page-content";
import { TYPE_PAGE_PACKS } from "@/server/type-pages/type-page-packs";

type Params = { params: Promise<{ locale: string }> };

const KEY = "ux.crossfate_s3_design_md.01";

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
    other: ADSENSE_ACCOUNT_META,
    ...sharePreview(page, locale, { title: ui.home.metaTitle, description: ui.home.ogDescription }),
  };
}

export default async function Home({ params }: Params) {
  /**
   * 개정 공지는 서버 시계로 켜고 끈다. 이 페이지가 빌드 때 정적으로 굳으면 배포 시점의
   * 판정이 남아 배너가 끝내 안 뜨거나 안 내려간다. 요청 시각으로 그리라고 명시한다.
   */
  await connection();
  const { locale, ui } = await pageContext(params);
  const appLocale = appLocaleOf(locale);
  const copy = homeJogakboCopy(appLocale);
  const notice = homeTermsNotice(locale, new Date(), copy.noticeMessage);
  const t = ui.home;
  // 열린 언어는 빌드 때 박히므로 환경변수 이름을 글자 그대로 적는다.
  const open = openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES });
  const dateToolsOpen = openFeatureEntries(appLocale, open).some(({ path }) =>
    DATE_TOOL_ENTRIES.some((tool) => tool.path === path),
  );

  // 화면 FAQ 와 FAQPage 블록이 이 목록 하나를 함께 쓴다.
  const homePage = findPublicPage("home");
  const faqItems = homePage === null ? null : faqItemsFor(homePage, locale);

  // 해설 글 목록 링크는 표지가 켜지고 그 언어 글이 있을 때만 낸다.
  const guideLinkLang = isIndexingReleased() ? guideIndexLinkLang(locale, getGuideArticles()) : null;

  return (
    <ScreenFrame locale={appLocale} pathname="/" open={open} layout="two-column">
      <HomeNotice notice={notice} />

      {/* 검색엔진이 사이트·조직·문답을 그대로 읽을 수 있게 구조화해 둔다. 표지가 꺼지면 내지 않는다. */}
      {homeJsonLdBlocks(locale, faqItems ?? []).map((json) => (
        <JsonLdScript key={json} json={json} />
      ))}

      <HomeDashboard
        locale={appLocale}
        messages={getHomeMessages(appLocale)}
        groupOpen={isPhaseReleased("group")}
        myCorner={await loadMyCorner(appLocale, readRequestCookieHeader)}
      />

      {/* 넓은 폭에서는 오른쪽 단이 된다. 긴 왼쪽 단 옆에 서도록 두 줄에 걸친다. */}
      <div className="mt-4 flex min-w-0 flex-col gap-4 min-[1100px]:col-start-2 min-[1100px]:row-span-2 min-[1100px]:mt-0">
        {/* 12월 25일부터 설까지만 나온다. 날짜는 요청 시각으로 본다. */}
        <BellEntry locale={appLocale} now={new Date()} />
        <HomeFeatureList locale={appLocale} open={open} />
        {dateToolsOpen && <DateToolEntryTracker place="home" />}
        <HomeOmikujiEntry locale={appLocale} />
        {guideLinkLang && (
          <Button variant="secondary" href={guideIndexPath(guideLinkLang)} uxKey={`${KEY}.guides_link`}>
            {screenMessages(GUIDE_UI_COPY[guideLinkLang].homeLink)}
          </Button>
        )}
        {/* 유형 목록은 문구가 있는 언어에만 있다. */}
        {isTypePageLocale(appLocale) && (
          <Button variant="secondary" href={typeIndexPath(appLocale)} uxKey={`${KEY}.types_link`}>
            {screenMessages(TYPE_PAGE_PACKS[appLocale].ui.hubLink)}
          </Button>
        )}
      </div>

      <div className="mt-12 flex min-w-0 flex-col gap-12 min-[1100px]:col-start-1 min-[1100px]:mt-6">
        <section>
          <h2 className={KR_HEADLINE}>{t.whyTitle}</h2>
          {t.why.map((p) => (
            <p key={p} className={`${KR_READING} mt-3`}>
              {p}
            </p>
          ))}
        </section>

        <section>
          <h2 className={KR_HEADLINE}>{t.systemsTitle}</h2>
          <p className={`${KR_BODY} mt-2`}>{t.systemsIntro}</p>
          <HomeSystems locale={appLocale} moreLabel={t.systemMore} />
          <p data-ux-key="ux.home_first_screen_ac.01.agree_notice" className={`${KR_READING} mt-4`}>
            {copy.agree}
          </p>
        </section>

        <section>
          <h2 className={KR_HEADLINE}>{t.matchTitle}</h2>
          {t.match.map((p) => (
            <p key={p} className={`${KR_READING} mt-3`}>
              {p}
            </p>
          ))}
        </section>

        <section>
          <h2 className={KR_HEADLINE}>{t.faqTitle}</h2>
          {/* 마지막 문답이 「얼마나 정확한가요?」 라서 그 아래에 계산 방법으로 가는 링크를 둔다. */}
          {faqItems !== null && <FaqList items={faqItems} after={<MethodLink locale={appLocale} uxKey={`${KEY}.method_link`} />} />}
        </section>

        {/* 채운 주 행동은 위의 개인 조각 하나뿐이라 여기는 테두리 버튼을 쓴다. */}
        <Button variant="secondary" href={localePath(locale, "/birth")}>
          {t.ctaBottom}
        </Button>
      </div>
    </ScreenFrame>
  );
}
