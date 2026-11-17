/**
 * 결과·궁합·결제 화면이 광고로 열기 갈래를 읽는 서버 모듈이다 (ADR-0037 6절).
 *
 * 스텁이다. 갈래는 늘 `unchanged` 이고 상세 본문은 비어 있다. TASK-3 이 채운다.
 */

import "server-only";

import type { AppLocale } from "@/i18n/config";
import type { MatchPaidItems, ReportSection } from "@/server/open-step/report-content";
import type { PremiumProduct, PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { MonetizationConfig } from "./mode";
import type { MonetizationSlot } from "./slot";
import type { AdUnlockStore } from "./store";

export interface MonetizationPageDeps {
  store: AdUnlockStore;
  purchases: PurchaseStore;
  clock: Clock;
  config: MonetizationConfig;
  cookieHeader: string | null;
}

export async function loadMonetizationSlot(
  product: PremiumProduct,
  subjectId: string,
  deps: Partial<MonetizationPageDeps> = {},
): Promise<MonetizationSlot> {
  void product;
  void subjectId;
  void deps;
  return { kind: "unchanged" };
}

/** 결과 ID·토큰 칸이 없다. */
export interface AdOpenedDetailView {
  product: PremiumProduct;
  title: string;
  expiresAt: Date;
  sections: ReportSection[];
  paidItems: MatchPaidItems | null;
}

export async function loadAdOpenedDetail(
  product: PremiumProduct,
  subjectId: string,
  locale: AppLocale,
  expiresAt: Date,
): Promise<AdOpenedDetailView> {
  void subjectId;
  void locale;
  return { product, title: "", expiresAt, sections: [], paidItems: null };
}
