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

// 타입만 가져오므로 번들에 들지 않는다. worker.ts 도 이 파일을 쓰므로 `@/` 별칭 없이 상대 경로로 가져온다.
import type { SmokeMarker } from "../../server/smoke-marker/marker";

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

/** 궁합 하나와 두 사람의 결과다. 한 결과에 모인 궁합을 읽을 때 쓴다. */
export interface MatchWithReadings {
  id: string;
  createdAt: string;
  a: StoredReading;
  b: StoredReading;
}

export interface Purchase {
  id: string;
  productId: ProductId;
  targetId: string;
  transactionId: string | null;
  paidAt: string;
  settled: boolean;
  /** 결제 금액. `currency` 통화의 최소 단위 정수다(KRW 는 원, USD 199 는 1.99달러). 무료 기간 기록은 비어 있다. */
  amount: number | null;
  /**
   * 결제 통화(0007 이관의 `currency` 칸). 칸이 없던 옛 기록과 이 칸을 모르는 시험 도우미는 비워 두고,
   * 비어 있으면 원화로 읽는다.
   */
  currency?: "KRW" | "USD";
  /** 결제대행사가 준 결제 아이디. 무료 기간 기록은 비어 있다. */
  paymentId: string | null;
  /** 환불한 시각(ISO). 환불하지 않았으면 비어 있다. */
  refundedAt: string | null;
  /**
   * 청약철회 제한을 확인하고 동의한 시각(ISO 서버 시각). 동의 증거 없이 기록된 행
   * (0004 이전 기록·무료 기간 기록·증거 없는 결제)은 비어 있다.
   */
  consentedAt: string | null;
}

export interface Store {
  /** 어디에 쓰고 있는지. 화면에 밝힐 때 쓴다. */
  readonly kind: "file" | "d1";

  /**
   * 개인 결과 하나를 쓴다. 셋째 인자는 연기 테스트 표지다(ADR-0031).
   * 지금 두 구현은 이 인자를 쓰지 않는다. 표지를 같은 쓰기에 더하는 일은 TASK-1 이 한다.
   */
  saveReading(input: BirthInput, nickname?: string, marker?: SmokeMarker | null): Promise<StoredReading>;
  getReading(id: string): Promise<StoredReading | null>;
  deleteReading(id: string): Promise<boolean>;

  saveMatch(a: string, b: string): Promise<StoredMatch>;
  /**
   * 초대받은 사람의 결과와 두 사람의 궁합을 함께 쓴다. 데이터베이스를 한 번만 다녀온다.
   * 초대한 쪽 결과가 없으면 던지고 아무것도 남기지 않는다.
   */
  saveReadingAndMatch(
    inviterId: string,
    input: BirthInput,
    nickname?: string,
    marker?: SmokeMarker | null,
  ): Promise<{ reading: StoredReading; match: StoredMatch }>;
  getMatch(id: string): Promise<StoredMatch | null>;
  /**
   * 이 결과가 든 궁합을 최근 것부터 `limit` 건까지 낸다. 같은 시각이면 아이디가 큰 것이 먼저다.
   * 어느 한쪽 결과가 없는 궁합은 내지 않는다.
   */
  listMatchesOf(readingId: string, limit: number): Promise<MatchWithReadings[]>;
  /** 두 결과의 궁합 가운데 가장 최근 것이다. 누가 초대했는지는 따지지 않는다. 같은 시각이면 아이디가 큰 것이다. */
  findMatchBetween(a: string, b: string): Promise<StoredMatch | null>;
  /** 궁합 하나와 그 궁합의 주간 열람 기록을 한 묶음으로 지운다. 두 결과는 남는다. */
  deleteMatch(id: string): Promise<void>;

  findPurchase(productId: ProductId, targetId: string): Promise<Purchase | null>;
  /**
   * 구매를 기록하고 저장된 실제 행을 돌려준다.
   *
   * 이미 결제 아이디가 붙은 행은 덮지 않는다. 그때는 덮지 않은 원래 행을 돌려주므로
   * 부르는 쪽이 `paymentId` 가 내 것인지 봐야 한다. 결제 아이디가 비어 있는 무료 기간
   * 기록만 결제 기록으로 올라가고, 이때 `paidAt` 도 새로 쓴다. 같은 결제 아이디가 다른
   * 대상에 이미 붙어 있으면 null 이다. `consentedAt` 은 새로 쓰는 행에만 실린다. 덮지
   * 않는 행의 값은 바뀌지 않는다. 구현 둘이 이 약속을 함께 지킨다.
   */
  recordPurchase(
    productId: ProductId,
    targetId: string,
    transactionId: string | null,
    settled: boolean,
    payment?: { amount?: number; paymentId?: string; consentedAt?: string },
  ): Promise<Purchase | null>;

  /**
   * 그 결제 아이디의 구매에 환불 시각을 남기고 저장된 행을 돌려준다.
   *
   * 바뀌는 것은 `refundedAt` 하나이고 다른 열은 그대로다. 이미 환불 시각이 있으면 덮어쓰지
   * 않고 처음 시각이 든 원래 행을 돌려준다. 부르는 쪽은 돌려받은 `refundedAt` 이 넘긴
   * `at` 과 같은지 보고 내가 처음 기록했는지 안다. 그 결제 아이디의 행이 없으면 null 이다.
   * 구현 둘이 이 약속을 함께 지킨다.
   */
  markPurchaseRefunded(paymentId: string, at: string): Promise<Purchase | null>;

  /**
   * 보관 기간이 지난 기록을 지운다. 시각은 ISO 문자열이고 그보다 앞선 것을 지운다.
   * 지운 결과로 만든 궁합과 그 결과의 그룹 흔적(멤버 자리·남은 그룹 상세·빈 그룹)도 함께 지운다.
   * 구매 기록은 따로 센다.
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
