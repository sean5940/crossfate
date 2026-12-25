/** 종 아래의 소원지 구획이다. 서버가 정한 줄 하나만 그린다. */
import type { JSX } from "react";

import type { BellShareCopy } from "@/content/bell";
import type { WishView } from "@/server/bell/wish-view";

import { WishLine } from "./WishLine";
import { WishPaper } from "./WishPaper";

export function WishBoard({ view, ...rest }: { view: WishView; shareCopy: BellShareCopy; locale: string; pageUrl: string; kakaoKey: string | null }): JSX.Element {
  const { sent } = view;
  return view.kind === "line" ? <WishLine copy={view.copy} sent={sent} {...rest} /> : <WishPaper copy={view.copy} sent={sent} {...rest} />;
}
