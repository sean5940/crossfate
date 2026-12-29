/**
 * 이어 치는 제야의 종이다. 글이 있는 언어(`BELL_LOCALES`)에만 있고 다른 언어는 404 다.
 * 올해 타종 안내를 행사 뒤에 감추고 설 날짜를 정하려고 요청 시각으로 그린다.
 * `n` 은 넘겨받은 종이 울린 횟수이고 `w` 는 친구가 보낸 소원 번호다. 숫자뿐이라 누가 넘겼는지는 알 수 없다.
 * 대표 주소는 늘 둘 다 없는 주소이고 대화방의 카드만 받은 값을 보인다.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { BellPlay } from "@/components/bell/BellPlay";
import { BellReading, ReadingPatches } from "@/components/bell/BellReading";
import { WishAbout } from "@/components/bell/WishAbout";
import { WishBoard } from "@/components/bell/WishBoard";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { PrayLine } from "@/components/wish/PrayLine";
import { WishFaq } from "@/components/wish/WishFaq";
import { CEREMONY_READING_ID, bellCopy, bellLines, bellReading } from "@/content/bell";
import paidWish from "@/content/wish/copy.ko.json";
import { isBellLocale, type BellLocale } from "@/i18n/bell-locales";
import { fmt } from "@/i18n/format";
import { openLocales } from "@/i18n/locale-route";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import { bellPreviewSrc, bellWishPreviewSrc } from "@/lib/bell/art";
import { BELL_GOAL, BELL_PIECES, BELL_TURN, piecesOf, readPassedStrikes } from "@/lib/bell/pieces";
import { receivedBellPath } from "@/lib/bell/received";
import { screenMessages } from "@/lib/i18n/stretch";
import { WISH_LINE_END } from "@/lib/wish/product";
import { isCeremonyAhead, lunarNewYearsFor } from "@/server/bell/season";
import { isTogetherOn } from "@/server/bell/switches";
import { wishViewFor, type WishView } from "@/server/bell/wish-view";
import { kakaoJsKey } from "@/server/kakao-key";
import { alternatesMetadata } from "@/server/seo/alternates";
import { webPageJsonLdBlock } from "@/server/seo/page-json-ld";
import { publicPageTitle } from "@/server/seo/page-seo";
import { findPublicPage } from "@/server/seo/public-pages";
import { sharePreview } from "@/server/seo/share-cards";
import { absoluteUrl } from "@/server/seo/site-origin";
import { wishSale } from "@/server/wish/switch";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function resolve({ params, searchParams }: PageProps): Promise<{ locale: BellLocale; goal: number; passed: number; wish: WishView | null }> {
  const { locale } = await pageContext(params);
  if (!isBellLocale(locale)) notFound();
  const goal = BELL_GOAL[locale];
  const { n, w } = await searchParams;
  return { locale, goal, passed: readPassedStrikes(n, goal), wish: wishViewFor(locale, w, new Date()) };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { locale, goal, passed, wish } = await resolve(props);
  const { seo } = screenMessages(bellCopy(locale));
  const page = findPublicPage("bell");
  const title = page ? publicPageTitle(page, locale) : seo.title;
  const sent = wish?.door.sent ?? null;
  const text =
    sent !== null
      ? { title: sent, description: wish?.copy.share.preview ?? seo.description }
      : passed >= goal
        ? { title: seo.doneTitle, description: seo.doneDescription }
        : passed > 0
          ? { title: fmt(seo.passedTitle, { n: String(passed) }), description: seo.passedDescription }
          : { title: seo.title, description: seo.description };
  const image = wish?.sent ? bellWishPreviewSrc(locale, wish.sent) : bellPreviewSrc(passed > 0 ? piecesOf(passed, goal) : BELL_PIECES);
  return {
    title,
    description: seo.description,
    ...(sent === null ? {} : { robots: { index: false, follow: true } }),
    alternates: page ? alternatesMetadata(page, locale) : undefined,
    ...sharePreview(page, locale, text, image, receivedBellPath(publicPath(locale, "/bell"), { n: passed, w: wish?.sent })),
  };
}

export default async function BellPage(props: PageProps): Promise<JSX.Element> {
  await connection();
  const { locale, goal, passed, wish } = await resolve(props);
  const now = new Date();
  const pageUrl = absoluteUrl(publicPath(locale, "/bell"));
  const kakaoKey = locale === "ko" ? kakaoJsKey() : null;
  const copy = screenMessages(bellCopy(locale));
  const ld = webPageJsonLdBlock(findPublicPage("bell"), locale, copy.seo.description);
  const reading = bellReading(locale);
  // 제야의 종을 찾아온 사람은 올해 타종이 언제인지부터 묻는다. 행사가 끝날 때까지만 소원줄 바로 아래에 두고 종 밑의 한 줄이 그리로 잇는다.
  const ceremony = isCeremonyAhead(now) ? reading.filter(({ id }) => id === CEREMONY_READING_ID) : [];
  const [notice] = ceremony.flatMap(({ id, short }) => (short === undefined ? [] : [{ text: short, href: `#${id}` }]));
  const sale = wishSale(locale, now);
  const { line, pray, report, closed } = paidWish;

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
          limit={BELL_TURN[locale]}
          together={isTogetherOn()}
          pageUrl={pageUrl}
          kakaoKey={kakaoKey}
          fortuneHref={isNewyearLocale(locale) ? publicPath(locale, "/newyear") : null}
          lunarNewYears={lunarNewYearsFor(locale, now)}
          wishDoor={wish?.door}
          ceremony={notice}
        />
        {wish === null ? null : (
          <WishBoard
            view={wish}
            shareCopy={copy.share}
            locale={locale}
            pageUrl={pageUrl}
            kakaoKey={kakaoKey}
            {...(sale === "open" ? { offer: paidWish.offer } : {})}
            {...(sale !== "before" && now < WISH_LINE_END ? { prayLine: <PrayLine copy={{ line, pray, report, closed: { down: closed.down } }} /> } : {})}
          />
        )}
        <ReadingPatches items={ceremony} copy={copy.reading} />
        {wish === null ? null : (
          <>
            <WishAbout copy={wish.copy} />
            {sale === "open" ? <WishFaq copy={paidWish.faq} write={paidWish.offer.write} /> : null}
          </>
        )}
        <BellReading items={reading.filter(({ id }) => id !== CEREMONY_READING_ID)} copy={copy.reading} />
      </ScreenFrame>
    </>
  );
}
