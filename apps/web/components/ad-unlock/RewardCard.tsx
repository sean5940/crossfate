/**
 * 결과 화면 유료 안내 자리의 광고 열기 카드다 (ADR-0037 6절, UX-01). 서버 컴포넌트다.
 *
 * 스텁이다. 아무것도 그리지 않는다. TASK-2 가 채운다.
 */

import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import type { MonetizationSlot } from "@/server/ad-unlock/slot";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { AdUnlockMessages } from "./messages";

export interface RewardCardProps {
  slot: Exclude<MonetizationSlot, { kind: "unchanged" }>;
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  productName: string;
  intro: string;
  includes: readonly string[];
  messages: AdUnlockMessages;
  detailHref: string;
}

export function RewardCard(props: RewardCardProps): JSX.Element | null {
  void props;
  return null;
}
