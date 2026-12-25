import type { Metadata } from "next";

import { ConsentProvider } from "@/components/analytics/ConsentProvider";
import { EntryViewBeacon } from "@/components/analytics/EntryViewBeacon";
import { LocaleSignalBeacon } from "@/components/analytics/LocaleSignalBeacon";
import { HistoryKeeper } from "@/components/HistoryKeeper";
import { krSans, krSerif } from "@/components/newyear/fonts";
import { SiteFooter } from "@/components/SiteFooter";
import { I18nProvider } from "@/i18n/client";
import { LOCALE_SETTINGS, assertGlobalLaunchConfig, enabledLocales, appLocaleOf } from "@/i18n/config";
import { openLocales } from "@/i18n/locale-route";
import { pickClientMessages } from "@/i18n/messages";
import { pageContext } from "@/i18n/server";
import { readConsentFromRequest } from "@/lib/analytics/consent-server";
import { measurementIdFromEnv } from "@/lib/analytics/measurement-id";
import { ROOT_THEME_CSS } from "@/lib/design/theme-css";
import { beaconLoaderScript } from "@/lib/webAnalytics";
import { defaultShareCard, shareCardMetadata } from "@/server/seo/share-card";

import "../globals.css";

/**
 * 켜진 언어마다 정적 페이지(해설·유형·약관)를 미리 만든다.
 * 스위치 조합이 어긋나면 여기서 던져 빌드를 멈춘다(ADR-0014 2절).
 */
export function generateStaticParams() {
  assertGlobalLaunchConfig();
  return enabledLocales().map((locale) => ({ locale }));
}

/**
 * 공유했을 때 그림이 뜨려면 주소가 절대 경로여야 한다. 배포 주소를 환경
 * 변수로 받고, 없으면 개발 서버를 쓴다.
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** 방문 통계 비컨을 붙이는 인라인 스크립트. 토큰이 비어 있으면 null 이라 싣지 않는다. */
const beaconScript = beaconLoaderScript(
  process.env.NEXT_PUBLIC_CF_BEACON_TOKEN,
  process.env.NEXT_PUBLIC_SITE_URL,
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale, ui } = await pageContext(params);
  return {
    metadataBase: new URL(siteUrl),
    title: ui.meta.siteTitle,
    description: ui.meta.siteDescription,
    // 그림을 따로 정하지 않은 화면(궁합 초대 등)이 물려받는다. `opengraph-image` 가 있는 화면은 그 그림이 덮는다.
    ...shareCardMetadata(defaultShareCard(locale), locale),
    // 검색 결과와 구글 디스커버가 공유 그림을 큰 카드로 보여도 된다는 표지다. 색인을 막는 화면은 자기 robots 가 이 값을 통째로 덮는다.
    robots: { "max-image-preview": "large" },
  };
}

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  // 꺼진 언어나 없는 언어 접두어는 pageContext 가 404 로 보낸다.
  const { locale, ui } = await pageContext(params);
  const initialConsent = await readConsentFromRequest();
  const setting = LOCALE_SETTINGS[locale];

  return (
    <html lang={setting.lang} dir={setting.dir} className={`${krSerif.variable} ${krSans.variable}`}>
      <head>
        <style>{ROOT_THEME_CSS}</style>
      </head>
      <body className="antialiased">
        <ConsentProvider
          initialConsent={initialConsent}
          measurementId={measurementIdFromEnv()}
          siteOrigin={siteUrl}
          locale={appLocaleOf(locale)}
        >
        <I18nProvider locale={locale} messages={pickClientMessages(ui)}>
          {children}
        </I18nProvider>
        <SiteFooter locale={locale} />
        {/* 환경 값은 이름을 글자 그대로 적어야 빌드 때 박힌다. */}
        <LocaleSignalBeacon open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })} />
        <EntryViewBeacon />
        <HistoryKeeper />
        </ConsentProvider>
        {beaconScript && <script dangerouslySetInnerHTML={{ __html: beaconScript }} />}
      </body>
    </html>
  );
}
