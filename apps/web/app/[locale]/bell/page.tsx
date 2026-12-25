/**
 * 이어 치는 제야의 종이다. 글이 있는 언어(`BELL_LOCALES`)에만 있고 다른 언어는 404 다.
 * 올해 타종 안내를 행사 뒤에 감추고 설 날짜를 정하려고 요청 시각으로 그린다.
 * `n` 은 넘겨받은 종이 울린 횟수다. 숫자 하나뿐이라 누가 넘겼는지는 알 수 없다. 대표 주소는 늘 `n` 없는 주소다.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { BellPlay } from "@/components/bell/BellPlay";
import { BellReading } from "@/components/bell/BellReading";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { CEREMONY_READING_ID, bellCopy, bellLines, bellReading } from "@/content/bell";
import { isBellLocale, type BellLocale } from "@/i18n/bell-locales";
import { fmt } from "@/i18n/format";
import { openLocales } from "@/i18n/locale-route";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import { BELL_PREVIEW_SIZE, bellPreviewSrc } from "@/lib/bell/art";
import { BELL_GOAL, BELL_PIECES, piecesOf, readPassedStrikes } from "@/lib/bell/pieces";
import { screenMessages } from "@/lib/i18n/stretch";
import { isCeremonyAhead, lunarNewYearsFor } from "@/server/bell/season";
import { kakaoJsKey } from "@/server/kakao-key";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { publicPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { absoluteUrl } from "@/server/seo/site-origin";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function resolve({ params, searchParams }: PageProps): Promise<{ locale: BellLocale; goal: number; passed: number }> {
  const { locale } = await pageContext(params);
  if (!isBellLocale(locale)) notFound();
  const goal = BELL_GOAL[locale];
  return { locale, goal, passed: readPassedStrikes((await searchParams).n, goal) };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale, goal, passed } = await resolve(props);
  const { seo } = screenMessages(bellCopy(locale));
  const page = findPublicPage("bell");
  const title = page ? publicPageTitle(page, locale) : seo.title;
  const shared = passed > 0 && passed < goal;
  return {
    title,
    description: seo.description,
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    openGraph: {
      type: "website",
      url: absoluteUrl(publicPath(locale, "/bell")),
      title: shared ? fmt(seo.passedTitle, { n: String(passed) }) : seo.title,
      description: shared ? seo.passedDescription : seo.description,
      images: [{ url: absoluteUrl(bellPreviewSrc(shared ? piecesOf(passed, goal) : BELL_PIECES)), ...BELL_PREVIEW_SIZE }],
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function BellPage(props: PageProps): Promise<JSX.Element> {
  await connection();
  const { locale, goal, passed } = await resolve(props);
  const now = new Date();
  const copy = screenMessages(bellCopy(locale));
  const ld = webPageJsonLdBlock(findPublicPage("bell"), locale, copy.seo.description);
  const reading = bellReading(locale).filter(({ id }) => id !== CEREMONY_READING_ID || isCeremonyAhead(now));

  return (
    <>
      {ld && <JsonLdScript json={ld} />}
      <ScreenFrame locale={locale} pathname={publicPath(locale, "/bell")} open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}>
        <BellPlay
          copy={copy.play}
          shareCopy={copy.share}
          lines={bellLines(locale)}
          goal={goal}
          passed={passed}
          pageUrl={absoluteUrl(publicPath(locale, "/bell"))}
          kakaoKey={locale === "ko" ? kakaoJsKey() : null}
          fortuneHref={isNewyearLocale(locale) ? publicPath(locale, "/newyear") : null}
          lunarNewYears={lunarNewYearsFor(locale, now)}
        />
        <BellReading items={reading} copy={copy.reading} />
      </ScreenFrame>
    </>
  );
}
