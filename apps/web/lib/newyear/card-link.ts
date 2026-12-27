/**
 * 띠 쪽과 인사말 쪽에서 연하장으로 넘기는 띠, 받는 사람, 글 번호다. 주소의 `#` 뒤에 적어 서버와 방문 기록에 닿지 않게 한다.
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

export interface CardLink extends CardPick {
  /** 인사말 쪽에서 고른 글의 번호다. 글은 주소에 싣지 않는다. */
  line?: string;
  /** 띠를 고르지 않고 넘어왔다. 받는 사람의 띠를 단정한 주소를 보내지 않게 한다. */
  anyone?: true;
}

const ANYONE = "any";

/** 인사말 쪽에서 연하장으로 넘기는 받는 사람과 글 번호다. */
export function lineHash(to: GreetingKind, line: string): string {
  return `#${ANYONE}-${to}-${line}`;
}

/** 모르는 글자가 오거나 비어 있으면 첫 카드로 열고 띠는 고르지 않은 것으로 둔다. */
export function readCardHash(hash: string): CardLink {
  const [slug, to, line] = hash.replace(/^#/, "").split("-");
  const animal = DDI_SLUGS.find((known) => known === slug);
  return {
    slug: animal ?? FIRST_CARD.slug,
    to: GREETING_KINDS.find((known) => known === to) ?? FIRST_CARD.to,
    ...(line === undefined ? {} : { line }),
    ...(animal === undefined ? { anyone: true } : {}),
  };
}

/** 카드와 함께 보내는 주소다. 표지는 착지 기록이 이미 받는 두 가지만 붙이고 적은 글과 이름은 싣지 않는다. */
export function cardShareUrl(path: string, origin: string): string {
  const url = new URL(path, origin);
  url.searchParams.set("utm_source", "card_share");
  url.searchParams.set("utm_medium", "share");
  return url.toString();
}
