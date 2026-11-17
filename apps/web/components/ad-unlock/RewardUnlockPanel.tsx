"use client";

/**
 * 「광고 보고 열기」 버튼부터 확인·실패·광고 없음까지 버튼 자리 안의 묶음이다 (ADR-0037 6절, UX-01·02).
 *
 * 스텁이다. 아무것도 그리지 않는다. TASK-2 가 채운다.
 */

import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { AdUnlockMessages } from "./messages";
import type { RewardedAdDriver } from "./rewarded-ad";
import type { AdUnlockScreen } from "./ux-key";

export interface RewardUnlockPanelProps {
  screen: AdUnlockScreen;
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  unitPath: string;
  messages: AdUnlockMessages;
  detailHref: string;
  driver?: RewardedAdDriver;
  fetchImpl?: typeof fetch;
}

export function RewardUnlockPanel(props: RewardUnlockPanelProps): JSX.Element | null {
  void props;
  return null;
}
