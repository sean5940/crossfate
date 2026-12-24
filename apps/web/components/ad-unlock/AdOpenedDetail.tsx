/**
 * 광고로 연 상세 풀이 본문 화면이다 (ADR-0037 6절, UX-02 opened). 서버 컴포넌트다.
 *
 * 제목 → 만료 안내 → 본문(궁합이면 유료 항목 다음 리포트) 순서다. 막 연 화면이면 `AdGrantTracker` 가 확정 이벤트를 한 번 보낸다.
 * `subjectId` 는 ADR 6절 시그니처에 없던 칸이다. 열림 표시가 상품과 결과 ID 가 둘 다 맞아야 꺼내지므로 함께 받는다.
 */

import type { JSX } from "react";

import { KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import type { MatchPaidItemsLabels } from "@/components/open-step/messages";
import { MatchPaidItemsView } from "@/components/open-step/MatchPaidItemsView";
import { OpenedReport } from "@/components/open-step/OpenedReport";
import type { CopyLocale } from "@/i18n/config";
import type { AdOpenedDetailView } from "@/server/ad-unlock/page-state";

import { AdGrantTracker } from "./AdGrantTracker";
import { unlockedNoteText, type AdUnlockMessages } from "./messages";
import { uxKeyAd } from "./ux-key";

export interface AdOpenedDetailProps {
  view: AdOpenedDetailView;
  subjectId: string;
  locale: CopyLocale;
  messages: AdUnlockMessages;
  paidItemsLabels?: MatchPaidItemsLabels;
}

export function AdOpenedDetail({ view, subjectId, locale, messages, paidItemsLabels }: AdOpenedDetailProps): JSX.Element | null {
  return (
    <section>
      <AdGrantTracker product={view.product} subjectId={subjectId} locale={locale} />
      <h1 className={`${KR_HEADLINE} break-keep`}>{view.title}</h1>
      <p data-ux-key={uxKeyAd("02", "unlocked_note")} className={`${KR_LABEL} mt-2 mb-4 text-(--kr-text-muted) break-keep`}>
        {unlockedNoteText(messages, view.expiresAt, locale)}
      </p>
      <div data-ux-key={uxKeyAd("02", "detail_body")} className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
        {view.paidItems !== null && paidItemsLabels !== undefined && <MatchPaidItemsView items={view.paidItems} labels={paidItemsLabels} />}
        <OpenedReport product={view.product} title={view.title} sections={view.sections} />
      </div>
    </section>
  );
}
