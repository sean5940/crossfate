/**
 * 여럿이 이어 치는 종이다. 주소를 아는 사람만 들어오므로 색인을 막는다.
 * 이 종을 보일 수 없으면 그 언어의 혼자 치는 종으로 보낸다. 스위치(`BELL_TOGETHER`)가 꺼졌을 때, 저장소를 읽지 못했을 때,
 * 언어를 바꿔 다 차는 횟수가 다른 나라의 화면으로 왔을 때다. 없는 종만 404 다.
 */
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache, type JSX } from "react";

import { BellPlay } from "@/components/bell/BellPlay";
import { BellReading } from "@/components/bell/BellReading";
import { WishBoard } from "@/components/bell/WishBoard";
import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { CEREMONY_READING_ID, bellCopy, bellLines, bellReading } from "@/content/bell";
import { isBellLocale, type BellLocale } from "@/i18n/bell-locales";
import { fmt } from "@/i18n/format";
import { openLocales } from "@/i18n/locale-route";
import { isNewyearLocale } from "@/i18n/newyear-locales";
import { publicPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import { bellPreviewSrc, bellWishPreviewSrc } from "@/lib/bell/art";
import { BELL_GOAL, BELL_TURN, piecesOf } from "@/lib/bell/pieces";
import { receivedBellPath } from "@/lib/bell/received";
import { readSentWish } from "@/lib/bell/wish";
import { screenMessages } from "@/lib/i18n/stretch";
import { loadBell } from "@/server/bell/bell-room";
import { isCeremonyAhead, lunarNewYearsFor } from "@/server/bell/season";
import { isTogetherOn } from "@/server/bell/switches";
import { wishViewFor } from "@/server/bell/wish-view";
import { kakaoJsKey } from "@/server/kakao-key";
import { sharePreview } from "@/server/seo/share-cards";
import { absoluteUrl } from "@/server/seo/site-origin";

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** 메타데이터와 화면이 같은 요청에서 함께 부르므로 한 번만 읽는다. */
const findRoom = cache((id: string) =>
  loadBell(id).catch((error: unknown) => {
    console.error("[bell] 종을 읽지 못해 혼자 치는 종으로 보냅니다", error);
    return "failed" as const;
  }),
);

/** 혼자 치는 종으로 보낸다. 친구가 보낸 소원 번호는 함께 넘긴다. */
function toSoloBell(locale: BellLocale, w: string | string[] | undefined): never {
  redirect(receivedBellPath(publicPath(locale, "/bell"), { w: readSentWish(w) }));
}

const robots = { index: false, follow: false } as const;

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { locale } = await pageContext(params);
  const { id } = await params;
  if (!isBellLocale(locale)) return { robots };
  const { seo } = screenMessages(bellCopy(locale));
  const bell = await findRoom(id);
  if (bell === null || bell === "failed") return { title: seo.title, robots };
  const { strikes, goal } = bell;
  // 소원을 보낸 주소면 혼자 치는 종의 소원 카드와 같은 글과 그림을 보인다.
  const wish = wishViewFor(locale, (await searchParams).w, new Date());
  const sent = wish?.door.sent ?? null;
  const text =
    wish !== null && sent !== null
      ? { title: sent, description: wish.copy.share.preview }
      : strikes >= goal
        ? { title: seo.doneTitle, description: seo.doneDescription }
        : { title: fmt(seo.roomTitle, { n: String(strikes) }), description: seo.passedDescription };
  const image = wish?.sent ? bellWishPreviewSrc(locale, wish.sent) : bellPreviewSrc(piecesOf(strikes, goal));
  return { ...text, robots, ...sharePreview(null, locale, text, image, receivedBellPath(publicPath(locale, `/bell/${id}`), { w: wish?.sent })) };
}

export default async function BellRoomPage({ params, searchParams }: PageProps): Promise<JSX.Element> {
  const { locale } = await pageContext(params);
  const { id } = await params;
  if (!isBellLocale(locale)) notFound();
  const { w } = await searchParams;
  if (!isTogetherOn()) toSoloBell(locale, w);
  const bell = await findRoom(id);
  if (bell === null) notFound();
  if (bell === "failed" || bell.goal !== BELL_GOAL[locale]) toSoloBell(locale, w);

  const now = new Date();
  const copy = screenMessages(bellCopy(locale));
  const path = publicPath(locale, `/bell/${id}`);
  const kakaoKey = locale === "ko" ? kakaoJsKey() : null;
  const wish = wishViewFor(locale, w, now);
  const reading = bellReading(locale).filter(({ id: item }) => item !== CEREMONY_READING_ID || isCeremonyAhead(now));

  return (
    <ScreenFrame locale={locale} pathname={path} open={openLocales({ ENABLED_LOCALES: process.env.ENABLED_LOCALES })}>
      <BellPlay
        copy={copy.play}
        shareCopy={copy.share}
        lines={bellLines(locale)}
        goal={bell.goal}
        passed={bell.strikes}
        limit={BELL_TURN[locale]}
        together
        pageUrl={absoluteUrl(publicPath(locale, "/bell"))}
        room={{ id, url: absoluteUrl(path) }}
        kakaoKey={kakaoKey}
        fortuneHref={isNewyearLocale(locale) ? publicPath(locale, "/newyear") : null}
        lunarNewYears={lunarNewYearsFor(locale, now)}
        wishDoor={wish?.door}
      />
      {wish === null ? null : <WishBoard view={wish} shareCopy={copy.share} locale={locale} pageUrl={absoluteUrl(path)} kakaoKey={kakaoKey} />}
      <BellReading items={reading} copy={copy.reading} />
    </ScreenFrame>
  );
}
