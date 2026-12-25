/** 궁합 화면의 주인과 궁합 하나만 지워도 되는지 정한다. 화면과 지우기 동작이 같은 답을 쓴다. */
import { isOwner } from "@/lib/ownership";
import { findPurchase } from "@/lib/purchase";
import type { StoredMatch } from "@/lib/store";
import { getPurchaseStore } from "@/server/purchases/purchase-store";

export interface MatchOwnership {
  ownsA: boolean;
  ownsB: boolean;
  /** 이 브라우저가 돌아갈 초대 화면의 결과다. 둘 다 만들었으면 초대한 쪽이다. 아무것도 만들지 않았으면 null 이다. */
  boardId: string | null;
}

export async function matchOwnership(match: Pick<StoredMatch, "a" | "b">): Promise<MatchOwnership> {
  const [ownsA, ownsB] = await Promise.all([isOwner(match.a), isOwner(match.b)]);
  return { ownsA, ownsB, boardId: ownsA ? match.a : ownsB ? match.b : null };
}

/** 이 궁합에 걸린 구매 기록이 하나라도 있는가. 산 사람은 궁합이 사라지면 다시 열 길이 없다. */
export async function matchHasPurchase(matchId: string): Promise<boolean> {
  if ((await findPurchase("match-deep", matchId)) !== null) return true;
  return (await getPurchaseStore().listPeriodPurchases({ product: "week-deep", subjectId: matchId })).length > 0;
}
