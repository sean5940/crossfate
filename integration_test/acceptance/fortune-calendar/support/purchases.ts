/**
 * 구매 seed 도우미다 (테스트 계획 1절 구매 픽스처).
 *
 * 상태 이름은 계획대로 쓴다.
 *   pending   결제 확인 전. settled 0 이라 결제 확인 시각이 null 이고 결제 키가 빈 문자열이다.
 *   confirmed 결제 확인. settled 1 이고 환불이 없다. 열람 시각은 null 이다.
 *   preOpen   열기 전. 결제 확인이고 열람 시각이 null 이다. 정의상 confirmed 와 같은 칸 값이고 행 id 만 다르다.
 *   opened    연 구매. 결제 확인이고 열람 시각이 있다.
 *   refunded  환불됨. 환불 시각이 있다. 결제는 확인된 채이고 열람 시각은 null 이다. 열람 시각이 필요한 TC 는 `overrides` 로 준다.
 *
 * `purchaseSeed(product, state, overrides)` 는 `PurchaseRecord` 하나를 돌려준다.
 * 기간 상품(week-deep·year-deep·group-deep)에는 `periodKey` 와(그룹 상세면) `viewerResultId` 를 채운다. 기본값은 `PERIOD_DEFAULTS` 다.
 *   week-deep   궁합 m-fc-x 의 2026-10-12 주, 1,000원.
 *   year-deep   결과 r-x 의 2026년, 1,000원.
 *   group-deep  그룹 G 를 멤버 r-b 기준으로 본 2027년, 1,000원, 결제 확인 2027-03-01 10:00:00 KST.
 * luck-deep·match-deep 은 `PREMIUM_DEFAULTS` 로 만든다. 기간 키와 멤버 칸은 null 이다.
 *
 * 같은 상품·대상·기간(·멤버)에 환불 안 된 행은 한 seed 에 많아야 하나다. `assertNoLiveDuplicate(seed)` 가 이 규칙을 지키지 않는
 * seed 를 던져서 막는다. 판정은 이관 0006 의 유일 색인 `purchases_period_uq`
 * (`product_id, target_id, coalesce(period_key, ''), coalesce(viewer_result_id, '')` 이고 `period_key is null or refunded_at is null`)와 같다.
 * 그래서 기간 키가 없는 두 상품 행은 환불 여부와 상관없이 같은 대상 둘을 막는다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { PeriodProduct, PurchaseRecord, StoredProduct } from "@/server/purchases/purchase-store";

import { plus } from "../../open-to-unlock/support/times";

import { kstAt } from "./dates";
import { GROUP_IDS } from "./groups";

export type PurchaseState = "pending" | "confirmed" | "preOpen" | "opened" | "refunded";

export interface ProductDefaults {
  subjectId: string;
  periodKey: string | null;
  viewerResultId: string | null;
  amount: number;
  paidAt: Date;
}

export const PERIOD_DEFAULTS: Readonly<Record<PeriodProduct, ProductDefaults>> = {
  "week-deep": { subjectId: "m-fc-x", periodKey: "2026-10-12", viewerResultId: null, amount: 1000, paidAt: kstAt("2026-10-13", "10:00:00") },
  "year-deep": { subjectId: "r-x", periodKey: "2026", viewerResultId: null, amount: 1000, paidAt: kstAt("2026-03-01", "10:00:00") },
  "group-deep": { subjectId: GROUP_IDS.G, periodKey: "2027", viewerResultId: "r-b", amount: 1000, paidAt: kstAt("2027-03-01", "10:00:00") },
};

export const PREMIUM_DEFAULTS: Readonly<Record<"luck-deep" | "match-deep", ProductDefaults>> = {
  "luck-deep": { subjectId: "r-x", periodKey: null, viewerResultId: null, amount: 9900, paidAt: kstAt("2026-10-01", "10:00:00") },
  "match-deep": { subjectId: "m-fc-x", periodKey: null, viewerResultId: null, amount: 9900, paidAt: kstAt("2026-10-01", "10:00:00") },
};

function defaultsOf(product: StoredProduct): ProductDefaults {
  return product === "luck-deep" || product === "match-deep" ? PREMIUM_DEFAULTS[product] : PERIOD_DEFAULTS[product];
}

export function purchaseSeed(product: StoredProduct, state: PurchaseState, overrides: Partial<PurchaseRecord> = {}): PurchaseRecord {
  const defaults = defaultsOf(product);
  const subjectId = overrides.subjectId ?? defaults.subjectId;
  const periodKey = overrides.periodKey === undefined ? defaults.periodKey : overrides.periodKey;
  const viewerResultId = overrides.viewerResultId === undefined ? defaults.viewerResultId : overrides.viewerResultId;
  const id = overrides.id ?? ["purchase", product, subjectId, periodKey ?? "-", viewerResultId ?? "-", state].join("-");
  const confirmed = state !== "pending";
  return {
    id,
    product,
    subjectId,
    periodKey,
    viewerResultId,
    amount: defaults.amount,
    paymentKey: confirmed ? `pk-${id}` : "",
    paymentConfirmedAt: confirmed ? defaults.paidAt : null,
    openedAt: state === "opened" ? plus(defaults.paidAt, { hours: 1 }) : null,
    refundedAt: state === "refunded" ? plus(defaults.paidAt, { days: 1 }) : null,
    refundInquiryAt: null,
    refundClaimedAt: null,
    ...overrides,
  };
}

function uniqueIndexKey(record: PurchaseRecord): string {
  return [record.product, record.subjectId, record.periodKey ?? "", record.viewerResultId ?? ""].join("\u0000");
}

/** 유일 색인에 드는 행이다. 기간 키가 없거나 환불되지 않은 행이다. */
function insideUniqueIndex(record: PurchaseRecord): boolean {
  return record.periodKey == null || record.refundedAt === null;
}

export function assertNoLiveDuplicate(seed: readonly PurchaseRecord[]): void {
  const seen = new Map<string, PurchaseRecord>();
  for (const record of seed) {
    if (!insideUniqueIndex(record)) continue;
    const key = uniqueIndexKey(record);
    const first = seen.get(key);
    if (first !== undefined) {
      throw new Error(
        `같은 상품·대상·기간(·멤버)에 환불 안 된 행이 둘이다: ${first.id}, ${record.id}. ` +
          "한 seed 에는 하나만 두고 두 번째 구매는 새 저장소나 다른 기간에 둔다(purchases_period_uq)",
      );
    }
    seen.set(key, record);
  }
}
