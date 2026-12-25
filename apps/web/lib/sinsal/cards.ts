/** 패 열두 장의 이름표와 그림 주소다. 순수 모듈이라 그림을 굽는 스크립트도 읽는다. */
import type { SinsalId } from "@crossfate/engines/sinsal";

/** 주소에 쓰는 이름이다. 차례가 공유 주소의 번호이므로 바꾸지 않는다. */
export const CARD_SLUGS = [
  "dohwasal",
  "yeokmasal",
  "hwagaesal",
  "banansal",
  "cheoneulgwiin",
  "taegeukgwiin",
  "hongyeomsal",
  "yanginsal",
  "hyeonchimsal",
  "goegangsal",
  "wonjinsal",
  "gwimungwansal",
] as const;

export type CardSlug = (typeof CARD_SLUGS)[number];

/** 엔진이 쓰는 이름이다. */
export const CARD_ID: Readonly<Record<CardSlug, SinsalId>> = {
  dohwasal: "dohwa",
  yeokmasal: "yeokma",
  hwagaesal: "hwagae",
  banansal: "banan",
  cheoneulgwiin: "cheoneul",
  taegeukgwiin: "taegeuk",
  hongyeomsal: "hongyeom",
  yanginsal: "yangin",
  hyeonchimsal: "hyeonchim",
  goegangsal: "goegang",
  wonjinsal: "wonjin",
  gwimungwansal: "gwimun",
};

export const isCardSlug = (value: string): value is CardSlug => (CARD_SLUGS as readonly string[]).includes(value);

/** 그림을 다시 구우면 올린다. 1년 캐시라 주소가 같으면 옛 그림이 남는다. */
const CARD_ART_VERSION = 1;

/** 구워 둔 폭이다. 높이는 폭의 4/3 이다. */
export const CARD_WIDTHS = [240, 480] as const;

export const cardArtPath = (slug: CardSlug, width: (typeof CARD_WIDTHS)[number]): string => `/sinsal/v${CARD_ART_VERSION}/${slug}-${width}.webp`;
