/**
 * 결과·궁합 페이지의 리포트 영역에 무엇을 그릴지 정하는 서비스다 (ADR-0001 6절 `getReportView`).
 *
 * 구매 기록 하나로 세 갈래 중 하나를 낸다.
 *   - `pre_open`: 열 수 있는 상태나 환불 처리 중인 상태다. 제목과 목차만 읽고 본문은 읽지 않는다.
 *   - `opened`: 열람 시각만 있는 상태다. 제목과 `loadReportSections` 의 본문을 읽는다. 궁합이면 `loadMatchPaidItems` 의 유료 항목도 읽고 운세는 `paidItems` 가 null 이다.
 *   - `unchanged`: 구매가 없거나 결제 확인 전이거나 환불된 상태다. 기존 렌더가 그대로 나간다.
 * 환불 처리 중인 구매는 누르면 409 가 나므로 열기 전 표시를 그대로 둔다. 표시와 요청 결과가 어긋나는 경우는 이 하나뿐이다.
 * 리포트가 없으면 `unchanged` 로 돌린다. 저장소나 본문·궁합 유료 항목 읽기가 던지면 `unchanged` 로 바꾸지 않고 그 오류를 그대로 던진다.
 * `unchanged` 를 받은 페이지는 기존 방식대로 본문을 그리기 때문이다.
 * `deps` 를 빼면 `getPurchaseStore()` 를 쓴다.
 */

import type { AppLocale } from "@/i18n/config";
import { explainOpenMiss } from "@/server/purchases/purchase-rules";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PremiumProduct, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import { loadMatchPaidItems, loadReportOutline, loadReportSections, ReportUnavailableError } from "./report-content";
import type { MatchPaidItems, ReportSection } from "./report-content";

export type ReportView =
  | { kind: "pre_open"; product: PremiumProduct; subjectId: string; title: string; toc: string[] }
  | {
      kind: "opened";
      product: PremiumProduct;
      subjectId: string;
      title: string;
      sections: ReportSection[];
      paidItems: MatchPaidItems | null;
    }
  // 엑심베이 결제가 금액·통화 대조에서 어긋나 결제 확인 전으로 남은 구매다. 제목만 읽고 본문·목차는 읽지 않는다.
  | { kind: "unconfirmed"; product: PremiumProduct; subjectId: string; title: string }
  | { kind: "unchanged" };

export interface ReportViewDeps {
  store: PurchaseStore;
}

/**
 * 엑심베이 결제가 대조에서 어긋나 결제 확인 전으로 남았는지 본다.
 * 결제 전 엑심베이 행(`settleFailure` 없음)은 아직 결과를 받기 전이라 해당하지 않는다.
 */
export function isUnconfirmedPurchase(purchase: PurchaseRecord | null): boolean {
  return (
    purchase !== null &&
    purchase.payChannel === "eximbay" &&
    purchase.paymentConfirmedAt === null &&
    purchase.refundedAt === null &&
    purchase.settleFailure !== null
  );
}

/**
 * 구매 기록 하나로 리포트 영역의 갈래를 정한다. 열기 판정 순서(`explainOpenMiss`) 위에 얹는다.
 * `explainOpenMiss` 가 열람 시각보다 환불 시각을 먼저 보므로 채우기로 열람 시각을 받은 환불 행도 `unchanged` 다.
 * 결제 미확인 판정은 그 앞에서 먼저 본다.
 */
export function viewKindOf(purchase: PurchaseRecord | null): ReportView["kind"] {
  if (isUnconfirmedPurchase(purchase)) return "unconfirmed";
  const miss = explainOpenMiss(purchase);
  if (miss === null) return "pre_open";
  if (miss.result !== "not_openable") return "opened";
  return miss.reason === "refund_in_progress" ? "pre_open" : "unchanged";
}

export async function getReportView(
  product: PremiumProduct,
  subjectId: string,
  deps?: ReportViewDeps,
  locale?: AppLocale,
): Promise<ReportView> {
  const store = deps?.store ?? getPurchaseStore();
  const kind = viewKindOf(await store.findBySubject(product, subjectId));
  if (kind === "unchanged") return { kind };

  try {
    if (kind === "unconfirmed") {
      const { title } = await loadReportOutline(product, subjectId, locale);
      return { kind, product, subjectId, title };
    }
    if (kind === "pre_open") {
      const { title, toc } = await loadReportOutline(product, subjectId, locale);
      return { kind, product, subjectId, title, toc };
    }
    const [{ title }, sections, paidItems] = await Promise.all([
      loadReportOutline(product, subjectId, locale),
      loadReportSections(product, subjectId, locale),
      // 유료 항목은 궁합에만 있다. 운세는 읽지 않고 null 이다.
      // locale 이 없으면 인자를 빼고 불러 이 에픽 전 호출 모양을 지킨다.
      product !== "match-deep"
        ? Promise.resolve(null)
        : locale === undefined
          ? loadMatchPaidItems(subjectId)
          : loadMatchPaidItems(subjectId, locale),
    ]);
    return { kind, product, subjectId, title, sections, paidItems };
  } catch (error) {
    if (error instanceof ReportUnavailableError) return { kind: "unchanged" };
    throw error;
  }
}
