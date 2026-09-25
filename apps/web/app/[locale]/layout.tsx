import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ENABLED_LOCALES, LOCALE_SETTINGS, isEnabledLocale } from "@/i18n/config";

import "../globals.css";

/** 켜진 언어마다 정적 페이지(해설·유형·약관)를 미리 만든다. */
export function generateStaticParams() {
  return ENABLED_LOCALES.map((locale) => ({ locale }));
}

/**
 * 공유했을 때 그림이 뜨려면 주소가 절대 경로여야 한다. 배포 주소를 환경
 * 변수로 받고, 없으면 개발 서버를 쓴다.
 */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "교차운세 - 네 체계가 한 사람을 읽습니다",
  description:
    "생년월일 하나를 사주, 태국 점성술, 서양 점성술, 수비학에 통과시켜 나란히 봅니다. 체계들이 엇갈리면 엇갈린다고 말합니다.",
};

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  // 꺼진 언어나 없는 언어 접두어는 여기서 막는다.
  const { locale } = await params;
  if (!isEnabledLocale(locale)) notFound();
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
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&family=Gowun+Batang:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
        <footer className="mx-auto mt-16 max-w-2xl px-6 pb-12">
          <div className="thin-rule mb-6" />
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-[var(--color-muted)]">
            <Link href="/" className="hover:text-[var(--color-gold)]">
              처음으로
            </Link>
            <Link href="/birth" className="hover:text-[var(--color-gold)]">
              내 운세 보기
            </Link>
            <Link href="/legal/terms" className="hover:text-[var(--color-gold)]">
              이용약관
            </Link>
            <Link href="/legal/privacy" className="hover:text-[var(--color-gold)]">
              개인정보처리방침
            </Link>
            <Link href="/legal/refund" className="hover:text-[var(--color-gold)]">
              취소·환불 정책
            </Link>
          </nav>
          <p className="mt-4 text-center text-[11px] leading-relaxed text-[var(--color-muted)]">
            오락 목적 콘텐츠입니다. 점술의 적중 여부는 검증 대상이 아니며,
            <br />
            각 판정의 근거로 삼은 전통 해석을 화면에 함께 밝힙니다.
          </p>
        </footer>
      </body>
    </html>
  );
}
