/**
 * 저장소 인터페이스.
 *
 * 파일에 쓰는 구현과 Cloudflare D1 에 쓰는 구현이 이 모양을 함께 지킨다.
 * 부르는 쪽은 어느 것이 물려 있는지 몰라도 된다.
 *
 * 로컬 `next dev` 는 계정 없이도 돌아야 해서 파일에 쓰고, Cloudflare 위에서는
 * D1 바인딩이 있으므로 그쪽에 쓴다. 그 갈림은 `index.ts` 가 한다.
 */

import type { BirthInput } from "@crossfate/engines";
import type { ProductId } from "@crossfate/narrate";

export interface StoredReading {
  id: string;
  nickname?: string;
  input: BirthInput;
  createdAt: string;
}

export interface StoredMatch {
  id: string;
  a: string;
  b: string;
  createdAt: string;
}

export interface Purchase {
  id: string;
  productId: ProductId;
  targetId: string;
  transactionId: string | null;
  paidAt: string;
  settled: boolean;
  /** 결제 금액(원). 무료 기간 기록은 비어 있다. */
  amount: number | null;
  /** 결제대행사가 준 결제 아이디. 무료 기간 기록은 비어 있다. */
  paymentId: string | null;
  /** 환불한 시각(ISO). 환불하지 않았으면 비어 있다. */
  refundedAt: string | null;
}

export interface Store {
  /** 어디에 쓰고 있는지. 화면에 밝힐 때 쓴다. */
  readonly kind: "file" | "d1";

  saveReading(input: BirthInput, nickname?: string): Promise<StoredReading>;
  getReading(id: string): Promise<StoredReading | null>;
  deleteReading(id: string): Promise<boolean>;

  saveMatch(a: string, b: string): Promise<StoredMatch>;
  getMatch(id: string): Promise<StoredMatch | null>;

  findPurchase(productId: ProductId, targetId: string): Promise<Purchase | null>;
  recordPurchase(
    productId: ProductId,
    targetId: string,
    transactionId: string | null,
    settled: boolean,
    payment?: { amount?: number; paymentId?: string },
  ): Promise<Purchase>;

  /**
   * 보관 기간이 지난 기록을 지운다. 시각은 ISO 문자열이고 그보다 앞선 것을 지운다.
   * 지운 결과로 만든 궁합도 함께 지운다. 구매 기록은 따로 센다.
   */
  purgeExpired(
    readingsBefore: string,
    purchasesBefore: string,
  ): Promise<{ readings: number; purchases: number }>;
}

/** 주소창에 넣어도 부담 없는 짧은 아이디. */
export function newId(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64url");
}
