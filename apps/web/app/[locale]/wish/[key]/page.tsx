/**
 * 1,000원 소원지 한 장이다. 한국어에만 있다. 열쇠가 든 주소라 검색에 넣지 않고 앞 주소도 넘기지 않는다.
 * 여기서는 글을 읽지 않는다. 글은 화면이 뜬 뒤 `/api/wish/<열쇠>` 가 준다. 판매를 꺼도 이미 건 소원지는 열린다.
 */
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { cache, type JSX } from "react";

import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { WishSheet } from "@/components/wish/WishSheet";
import copy from "@/content/wish/copy.ko.json";
import { publicPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import { bellWishPreviewSrc } from "@/lib/bell/art";
import { SECRET_WISH } from "@/lib/bell/wish";
import { fillBell } from "@/lib/bell/fill";
import { BUSINESS } from "@/lib/legal";
import { WISH_LINE_END, WISH_WHOMS } from "@/lib/wish/product";
import { kakaoJsKey } from "@/server/kakao-key";
import { sharePreview } from "@/server/seo/share-cards";
import { absoluteUrl } from "@/server/seo/site-origin";
import { isWishKey } from "@/server/wish/http";
import { peekWish } from "@/server/wish/peek";

interface PageProps {
  params: Promise<{ locale: string; key: string }>;
}

/** 카드와 화면이 한 요청에서 한 번만 읽는다. */
const peekOnce = cache(async (key: string) => peekWish(key, (await headers()).get("cookie")));

async function resolve({ params }: PageProps) {
  const { locale } = await pageContext(params);
  const { key } = await params;
  if (locale !== "ko" || !isWishKey(key)) notFound();
  return { key, peek: await peekOnce(key) };
}

/** 접힌 한지 한 장이다. 소원줄의 접힌 소원지 그림을 그대로 쓴다. */
const FOLDED_PICTURE = bellWishPreviewSrc("ko", SECRET_WISH);
const SELF = 1;

function cardTitle(whom: number): string {
  return whom === SELF ? copy.card.self : fillBell(copy.card.title, { who: WISH_WHOMS.find(({ no }) => no === whom)?.name ?? "" });
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { key, peek } = await resolve(props);
  const alive = peek !== null && peek !== "gone" && !peek.over && !["checking", "down", "hidden", "taken_down", "removed", "refunded"].includes(peek.state);
  const title = alive ? cardTitle(peek.whom) : copy.card.none;
  const description = alive ? copy.card.body : copy.sheet.disclaimer;
  return {
    // 탭 제목은 구글 분석에도 실린다. 누구 앞인지는 대화방 카드에만 적는다.
    title: copy.sheet.tab,
    description,
    robots: { index: false, follow: false },
    referrer: "origin",
    ...sharePreview(null, "ko", { title, description }, FOLDED_PICTURE, publicPath("ko", `/wish/${key}`)),
  };
}

export default async function WishPage(props: PageProps): Promise<JSX.Element> {
  const { key, peek } = await resolve(props);
  const path = publicPath("ko", `/wish/${key}`);
  const { sheet, states, reasons, closed, pray, report, pay } = copy;
  const { checking, slow, notPaid, again, product, price } = pay;
  return (
    <ScreenFrame locale="ko" pathname={path} open={[]}>
      <WishSheet
        wishKey={key}
        peek={peek}
        lineOver={new Date() >= WISH_LINE_END}
        pageUrl={absoluteUrl(path)}
        image={FOLDED_PICTURE}
        kakaoKey={kakaoJsKey()}
        company={BUSINESS.company}
        bellHref={publicPath("ko", "/bell")}
        newyearHref={publicPath("ko", "/newyear")}
        orderHref={publicPath("ko", "/bell/wish")}
        copy={{ sheet, states, reasons, closed, pray, report, pay: { checking, slow, notPaid, again, product, price } }}
      />
    </ScreenFrame>
  );
}
