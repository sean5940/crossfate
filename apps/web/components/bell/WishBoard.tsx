/** 종 아래의 소원지 구획이다. 서버가 정한 줄 하나만 그린다. */
import type { JSX, ReactNode } from "react";

import type { BellShareCopy } from "@/content/bell";
import type { WishOfferCopy } from "@/components/wish/WishOffer";
import type { WishView } from "@/server/bell/wish-view";

import { WishLine } from "./WishLine";
import { WishPaper } from "./WishPaper";

/** 1,000원 소원지가 소원줄에 끼우는 두 자리다. 팔기 전에는 아예 넘기지 않아 종 화면이 전과 똑같다. */
export interface PaidWishSlots {
  /** 「소원지 걸기」 아래에서 1,000원 소원지를 권하는 글. 파는 동안에만 있다. */
  offer?: WishOfferCopy;
  /** 「같이 비는 소원지」 줄 */
  prayLine?: ReactNode;
}

export function WishBoard({ view, ...rest }: PaidWishSlots & { view: WishView; shareCopy: BellShareCopy; locale: string; pageUrl: string; kakaoKey: string | null }): JSX.Element {
  const { sent } = view;
  return view.kind === "line" ? <WishLine copy={view.copy} sent={sent} {...rest} /> : <WishPaper copy={view.copy} sent={sent} {...rest} />;
}
