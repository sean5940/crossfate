/** 두 종 화면이 소원지를 그릴 때 함께 쓰는 값이다. 서버가 어느 줄인지 정해 그 줄의 글만 넘긴다. 철이 끝났으면 null 이다. */
import type { BellWishDoor } from "@/components/bell/BellPlay";
import { bellPaperCopy, bellWishCopy, type BellPaperCopy, type BellWishCopy } from "@/content/bell";
import type { BellLocale } from "@/i18n/bell-locales";
import { readSentWish } from "@/lib/bell/wish";
import { screenMessages } from "@/lib/i18n/stretch";

import { isWishLineOn, isWishSeason } from "./switches";

export type WishView = {
  /** 친구가 보낸 소원 번호 */
  sent: number | null;
  door: BellWishDoor;
} & (
  | { kind: "line"; copy: BellWishCopy }
  /** 표가 필요 없는 「내 줄」 이다. 서버를 부르지 않는다. */
  | { kind: "paper"; copy: BellPaperCopy }
);

export function wishViewFor(locale: BellLocale, w: string | readonly string[] | undefined, now: Date): WishView | null {
  if (!isWishSeason(now)) return null;
  const sent = readSentWish(w);
  const sentText = (wishes: readonly string[]) => (sent === null ? null : (wishes[sent - 1] ?? null));
  const sentRow = ({ rows }: Pick<BellWishCopy, "rows">) => (sent === null ? undefined : rows?.[sent - 1]);
  if (isWishLineOn()) {
    const copy = screenMessages(bellWishCopy(locale));
    const { open, joinSent, sent: sentLabel } = copy.hang;
    return { kind: "line", copy, sent, door: { open, join: joinSent, sentLabel, sent: sentText(copy.wishes), sentRow: sentRow(copy) } };
  }
  const copy = screenMessages(bellPaperCopy(locale));
  const { open, join, sent: sentLabel } = copy.hang;
  return { kind: "paper", copy, sent, door: { open, join, sentLabel, sent: sentText(copy.wishes), sentRow: sentRow(copy) } };
}
