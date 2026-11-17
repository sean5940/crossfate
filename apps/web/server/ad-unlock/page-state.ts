/**
 * 결과·궁합·결제 화면이 광고로 열기 갈래를 읽는 서버 모듈이다 (ADR-0037 6절).
 *
 * 갈래는 요청 쿠키의 브라우저 토큰으로 열기 기록을 한 번 읽어 고른다. 결제 모드에서 쿠키가 없으면
 * 구매·열기 저장소를 부르지 않는다. 상세 본문은 `loadAdOpenedDetail` 이 서버 렌더 안에서만 읽는다.
 */

import "server-only";

import { products } from "@crossfate/narrate";

import type { AppLocale } from "@/i18n/config";
import {
  loadMatchPaidItems,
  loadReportSections,
  type MatchPaidItems,
  type ReportSection,
} from "@/server/open-step/report-content";
import { getPurchaseStore, type PremiumProduct, type PurchaseStore } from "@/server/purchases/purchase-store";
import { readRequestCookieHeader } from "@/server/result-view/request-cookie";
import { systemClock, type Clock } from "@/server/time";

import { getMonetizationConfig, type MonetizationConfig } from "./mode";
import { hasSettledPurchase, resolveMonetizationSlot, type MonetizationSlot } from "./slot";
import { getAdUnlockStore, type AdUnlockRecord, type AdUnlockStore } from "./store";
import { readAdUnlockToken } from "./token";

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
  const cookieHeader = deps.cookieHeader !== undefined ? deps.cookieHeader : await readRequestCookieHeader();
  const token = readAdUnlockToken(cookieHeader);
  const config = deps.config ?? getMonetizationConfig();
  // 결제 모드에서 쿠키가 없으면 판정이 늘 「그대로」다. 저장소를 읽지 않는다.
  if (config.mode === "pay" && token === null) return { kind: "unchanged" };

  const now = (deps.clock ?? systemClock).now();
  const purchase = await (deps.purchases ?? getPurchaseStore()).findBySubject(product, subjectId);
  if (hasSettledPurchase(purchase)) return { kind: "unchanged" };

  let unlock: AdUnlockRecord | null = null;
  if (token !== null) {
    try {
      unlock = await (deps.store ?? getAdUnlockStore()).findActiveUnlock(token, product, subjectId, now);
    } catch (error) {
      // 열기 기록을 못 읽으면 기록이 없는 것으로 본다(ADR-0037 2.1).
      console.error("광고 열기 기록 읽기에 실패했습니다", error);
    }
  }
  return resolveMonetizationSlot({ config, purchase, unlock, now });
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
  const [sections, paidItems] = await Promise.all([
    loadReportSections(product, subjectId, locale),
    product === "match-deep" ? loadMatchPaidItems(subjectId, locale) : Promise.resolve(null),
  ]);
  return { product, title: products(locale)[product].name, expiresAt, sections, paidItems };
}
