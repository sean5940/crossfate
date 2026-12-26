/**
 * 1,000원 소원지를 쓰는 화면이다. 한국어에만 있고 파는 동안에만 쓸 수 있다. 검색에 넣지 않는다.
 * 파는 날 전에는 없는 주소다. 껐거나 끝났으면 그렇다고 적는다. 스위치는 요청마다 읽는다.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { JSX } from "react";

import { ScreenFrame } from "@/components/ui/ScreenFrame";
import { WishOrder, WishOrderClosed, type WishPayReturn } from "@/components/wish/WishOrder";
import copy from "@/content/wish/copy.ko.json";
import lines from "@/content/wish/lines.ko.json";
import { publicPath } from "@/i18n/public-path";
import { pageContext } from "@/i18n/server";
import { isOwnOpenOn, wishSale } from "@/server/wish/switch";

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function resolve({ params }: PageProps) {
  await connection();
  const { locale } = await pageContext(params);
  const sale = wishSale(locale, new Date());
  if (sale === "before") notFound();
  return sale;
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  await resolve(props);
  return { title: copy.order.title, description: copy.order.intro, robots: { index: false, follow: false } };
}

export default async function BellWishPage(props: PageProps): Promise<JSX.Element> {
  const sale = await resolve(props);
  const { pay } = await props.searchParams;
  const back: WishPayReturn = pay === "stopped" || pay === "checking" ? pay : null;
  const { order, refused, closed } = copy;
  return (
    <ScreenFrame locale="ko" pathname={publicPath("ko", "/bell/wish")} open={[]}>
      {sale === "open" ? (
        <WishOrder copy={{ order, refused, pay: copy.pay }} lines={lines} ownOpen={isOwnOpenOn()} back={back} />
      ) : (
        <WishOrderClosed text={closed[sale]} bell={closed.bell} bellHref={publicPath("ko", "/bell")} waiting={back === "checking"} copy={{ checking: copy.pay.checking, slow: copy.pay.slow }} />
      )}
    </ScreenFrame>
  );
}
