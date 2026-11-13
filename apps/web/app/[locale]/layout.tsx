import type { Metadata } from "next";
import Link from "next/link";

import { ConsentProvider } from "@/components/analytics/ConsentProvider";
import { CookieSettingsButton } from "@/components/analytics/CookieSettingsButton";
import { getConsentMessages } from "@/components/analytics/messages";
import { I18nProvider } from "@/i18n/client";
import { LOCALE_SETTINGS, assertGlobalLaunchConfig, enabledLocales, localePath, type AppLocale } from "@/i18n/config";
import { pickClientMessages } from "@/i18n/messages";
import { pageContext } from "@/i18n/server";
import { readConsentFromRequest } from "@/lib/analytics/consent-server";
import { measurementIdFromEnv } from "@/lib/analytics/measurement-id";
import { BUSINESS, BUSINESS_EN, CONTACT_EMAIL, businessFooterFields, businessReady, ftcBusinessLookupUrl, ftcLookupReady } from "@/lib/legal";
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
  const href = (path: string) => localePath(locale, path);
  // 전자상거래법 사업자 표시. 영어 화면에서도 한국 접속자에게 판매가 일어나므로 영문 값으로 같은 자리에 보인다.
  const footerBusiness = locale === "ko" ? BUSINESS : BUSINESS_EN;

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
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=Gowun+Batang:wght@400;700&display=swap"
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
        <footer className="mx-auto mt-16 max-w-2xl px-6 pb-12">
          <div className="thin-rule mb-6" />
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-[var(--color-muted)]">
            <Link href={href("/")} className="hover:text-[var(--color-gold)]">
              {ui.footer.home}
            </Link>
            <Link href={href("/birth")} className="hover:text-[var(--color-gold)]">
              {ui.footer.birth}
            </Link>
            <Link href={href("/legal/terms")} className="hover:text-[var(--color-gold)]">
              {ui.footer.terms}
            </Link>
            <Link href={href("/legal/privacy")} className="hover:text-[var(--color-gold)]">
              {ui.footer.privacy}
            </Link>
            <Link href={href("/legal/refund")} className="hover:text-[var(--color-gold)]">
              {ui.footer.refund}
            </Link>
          </nav>
          <p className="mt-4 text-center text-[11px] leading-relaxed text-[var(--color-muted)]">
            {ui.footer.disclaimerLine1}
            <br />
            {ui.footer.disclaimerLine2}
          </p>
          <p className="mt-2 text-center text-[11px] text-[var(--color-muted)]">
            {ui.footer.contact}{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4">
              {CONTACT_EMAIL}
            </a>
          </p>
          {businessReady(footerBusiness) && (
            <p className="mt-2 text-center text-[11px] leading-relaxed text-[var(--color-muted)]">
              {businessFooterFields(footerBusiness)
                .filter((field) => field.key !== "email")
                .map((field) => `${ui.legalPage[field.key as keyof typeof ui.legalPage]} ${field.value}`)
                .join(" · ")}
              {ftcLookupReady() && (
                <>
                  <br />
                  <a
                    href={ftcBusinessLookupUrl(BUSINESS.registrationNumber)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4"
                  >
                    {ui.legalPage.ftcLookup}
                  </a>
                </>
              )}
            </p>
          )}
          <p className="mt-2 text-center text-[11px] text-[var(--color-muted)]">
            <CookieSettingsButton label={getConsentMessages(consentLocale).cookieSettings} />
          </p>
        </footer>
        </ConsentProvider>
        {beaconScript && <script dangerouslySetInnerHTML={{ __html: beaconScript }} />}
      </body>
    </html>
  );
}
