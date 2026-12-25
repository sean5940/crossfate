/**
 * 띠 쪽에서 연하장으로 넘기는 띠와 받는 사람이다. 주소의 `#` 뒤에 적어 서버와 방문 기록에 닿지 않게 한다.
 * 순수 모듈이다. 브라우저에서도 돈다.
 */
import { DDI_SLUGS, type DdiSlug } from "@/server/newyear/constants";

export const GREETING_KINDS = ["parent", "friend", "child"] as const;
export type GreetingKind = (typeof GREETING_KINDS)[number];

export interface CardPick {
  slug: DdiSlug;
  to: GreetingKind;
}

export const FIRST_CARD: CardPick = { slug: "goat", to: "parent" };

export function cardHash({ slug, to }: CardPick): string {
  return `#${slug}-${to}`;
}

/** 모르는 글자가 오면 첫 카드로 연다. */
export function readCardHash(hash: string): CardPick {
  const [slug, to] = hash.replace(/^#/, "").split("-");
  return {
    slug: DDI_SLUGS.find((known) => known === slug) ?? FIRST_CARD.slug,
    to: GREETING_KINDS.find((known) => known === to) ?? FIRST_CARD.to,
  };
}
