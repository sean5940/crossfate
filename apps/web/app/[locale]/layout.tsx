import type { Metadata } from "next";

import { ConsentProvider } from "@/components/analytics/ConsentProvider";
import { EntryViewBeacon } from "@/components/analytics/EntryViewBeacon";
import { LocaleSignalBeacon } from "@/components/analytics/LocaleSignalBeacon";
import { SiteFooter } from "@/components/SiteFooter";
import { I18nProvider } from "@/i18n/client";
import { LOCALE_SETTINGS, assertGlobalLaunchConfig, enabledLocales, type AppLocale } from "@/i18n/config";
import { openLocales } from "@/i18n/locale-route";
import { pickClientMessages } from "@/i18n/messages";
import { pageContext } from "@/i18n/server";
import { readConsentFromRequest } from "@/lib/analytics/consent-server";
import { measurementIdFromEnv } from "@/lib/analytics/measurement-id";
import { beaconLoaderScript } from "@/lib/webAnalytics";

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
  const { ui } = await pageContext(params);
  return {
    metadataBase: new URL(siteUrl),
    title: ui.meta.siteTitle,
    description: ui.meta.siteDescription,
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
  // 동의 문구는 영어 판만 영어이고 나머지 언어는 한국어 문구를 쓴다
  const consentLocale: AppLocale = locale === "en" ? "en" : "ko";
  const setting = LOCALE_SETTINGS[locale];

  return (
    <html lang={setting.lang} dir={setting.dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=Gowun+Dodum&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <ConsentProvider
          initialConsent={initialConsent}
          measurementId={measurementIdFromEnv()}
          siteOrigin={siteUrl}
          locale={consentLocale}
        >
        <I18nProvider locale={locale} messages={pickClientMessages(ui)}>
          {children}
        </I18nProvider>
        <SiteFooter locale={locale} />
        {/* 환경 값은 이름을 글자 그대로 적어야 빌드 때 박힌다. */}
        <LocaleSignalBeacon open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })} />
        <EntryViewBeacon />
        </ConsentProvider>
        {beaconScript && <script dangerouslySetInnerHTML={{ __html: beaconScript }} />}
      </body>
    </html>
  );
}
