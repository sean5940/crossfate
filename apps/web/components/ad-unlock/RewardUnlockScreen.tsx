/**
 * 광고 모드 상세 풀이 열기 화면의 default 상태다 (ADR-0037 6절, UX-02). 서버 컴포넌트다.
 *
 * 스텁이다. 아무것도 그리지 않는다. TASK-2 가 채운다.
 */

import type { JSX } from "react";

import type { AppLocale } from "@/i18n/config";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { AdUnlockMessages } from "./messages";

export interface RewardUnlockScreenProps {
  product: PremiumProduct;
  subjectId: string;
  locale: AppLocale;
  unitPath: string;
  productName: string;
  intro: string | null;
  preview: { title: string; desc: string; excerpt: JSX.Element } | null;
  messages: AdUnlockMessages;
}

export function RewardUnlockScreen(props: RewardUnlockScreenProps): JSX.Element | null {
  void props;
  return null;
}
