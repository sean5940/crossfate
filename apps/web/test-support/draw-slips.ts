// 새 뽑기는 쪽지 표에 쌓이고 `listDrawRows` 는 옛 기록만 읽는다(ADR-0069 2.6·2.9).
// 앞 증분 시험이 「방금 뽑은 한 장」을 볼 때 이 도우미로 읽는다.
import type { DrawStore, SlipRecord } from "@/server/omikuji/draw-store";
import { slipContent } from "@/server/omikuji/slip-content";

/** 새 뽑기가 내는 열 등급이다. 운영 상수를 따라가지 않게 글자로 적는다. */
export const SLIP_GRADES = [
  "daikichi",
  "kichi",
  "chukichi",
  "shokichi",
  "hankichi",
  "suekichi",
  "sueshokichi",
  "shokyo",
  "kyo",
  "daikyo",
] as const;

/** 토큰이 뽑은 쪽지를 뽑은 순서대로 낸다. 옛 기록만 있는 회차는 빠진다. */
export async function slipsOf(store: DrawStore, token: string): Promise<SlipRecord[]> {
  const slips: SlipRecord[] = [];
  for (const { kstDay, drawIndex } of await store.listTokenDraws(token)) {
    const slip = await store.findSlipByDay(token, kstDay, drawIndex);
    if (slip !== null) slips.push(slip);
  }
  return slips;
}

/** 쪽지 한 장을 알아볼 수 있는 글이다. 이벤트와 주소에 나가면 안 된다. */
export function slipIdentifiers(slip: SlipRecord): string[] {
  const content = slipContent(slip);
  return [slip.drawId, ...content.poem, ...content.items.map((item) => item.line)];
}
