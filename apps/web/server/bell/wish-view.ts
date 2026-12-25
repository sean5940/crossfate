/** 두 종 화면이 소원줄을 그릴 때 함께 쓰는 값이다. 줄이 닫혀 있으면 null 이다. */
import type { BellWishDoor } from "@/components/bell/BellPlay";
import { bellWishCopy, type BellWishCopy } from "@/content/bell";
import type { BellLocale } from "@/i18n/bell-locales";
import { readSentWish } from "@/lib/bell/wish";
import { screenMessages } from "@/lib/i18n/stretch";

import { isWishLineOpen } from "./wish-switch";

export interface WishView {
  copy: BellWishCopy;
  /** 친구가 보낸 소원 번호 */
  sent: number | null;
  door: BellWishDoor;
}

export function wishViewFor(locale: BellLocale, w: string | readonly string[] | undefined, now: Date): WishView | null {
  if (!isWishLineOpen(now)) return null;
  const copy = screenMessages(bellWishCopy(locale));
  const sent = readSentWish(w);
  const { open, joinSent, sent: sentLabel } = copy.hang;
  return { copy, sent, door: { open, join: joinSent, sentLabel, sent: sent === null ? null : (copy.wishes[sent - 1] ?? null) } };
}
