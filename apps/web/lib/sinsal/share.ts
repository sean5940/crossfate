/**
 * 「내 사주에 든 패」 의 공유 주소다. 패 번호만 싣는다. 생년월일과 여덟 글자는 어디에도 싣지 않는다.
 * 번호는 `CARD_SLUGS` 의 차례(1부터)다.
 */
import { CARD_SLUGS, type CardSlug } from "./cards";

export const SHARED_CARDS_PARAM = "p";

/** 모르는 번호와 겹친 번호는 버리고 패 차례로 놓는다. */
export function readSharedCards(value: string | string[] | undefined): readonly CardSlug[] {
  const text = Array.isArray(value) ? value[0] : value;
  const numbers = new Set((text ?? "").split("-").filter((part) => /^\d{1,2}$/.test(part)).map(Number));
  return CARD_SLUGS.filter((_, index) => numbers.has(index + 1));
}

export function sharedCardsUrl(pageUrl: string, slugs: readonly CardSlug[]): string {
  const url = new URL(pageUrl);
  const numbers = CARD_SLUGS.flatMap((slug, index) => (slugs.includes(slug) ? [index + 1] : []));
  if (numbers.length > 0) url.searchParams.set(SHARED_CARDS_PARAM, numbers.join("-"));
  return url.toString();
}
