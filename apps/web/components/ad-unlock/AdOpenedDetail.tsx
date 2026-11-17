/**
 * 광고로 연 상세 풀이 본문 화면이다 (ADR-0037 6절, UX-02 opened). 서버 컴포넌트다.
 *
 * 스텁이다. 아무것도 그리지 않는다. TASK-2 가 채운다.
 */

import type { JSX } from "react";

import type { MatchPaidItemsLabels } from "@/components/open-step/messages";
import type { AppLocale } from "@/i18n/config";
import type { AdOpenedDetailView } from "@/server/ad-unlock/page-state";

import type { AdUnlockMessages } from "./messages";

export interface AdOpenedDetailProps {
  view: AdOpenedDetailView;
  locale: AppLocale;
  messages: AdUnlockMessages;
  paidItemsLabels?: MatchPaidItemsLabels;
}

export function AdOpenedDetail(props: AdOpenedDetailProps): JSX.Element | null {
  void props;
  return null;
}
