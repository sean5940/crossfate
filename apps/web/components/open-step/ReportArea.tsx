/**
 * 결과·궁합 페이지의 리포트 영역 컴포넌트다 (ADR-0001 6절 `ReportArea`).
 *
 * `pre_open` 이면 `OpenStepReport` 를, `opened` 이면 `OpenedReport` 를 그린다. 서버 컴포넌트라 `"use client"` 를 달지 않는다.
 * 연 뒤 뷰에 궁합 유료 항목이 있고 이름표가 함께 오면 `MatchPaidItemsView` 를 `OpenedReport` 바로 앞에 그린다. 방금 연 화면과 같은 모양이다.
 * 열기 전 뷰에서는 제목과 목차만 클라이언트 컴포넌트에 넘긴다. 열기 전 뷰에 본문(`sections`)이 없으므로 본문이 클라이언트 payload 로 새지 않는다.
 * 연 뒤 뷰에서는 `focusFirstSection` 을 주지 않는다. 이미 연 리포트를 다시 방문한 화면이라 초점을 옮기지 않는다.
 */

import type { JSX } from "react";

import type { ReportView } from "@/server/open-step/report-view";

import { MatchPaidItemsView } from "./MatchPaidItemsView";
import { OpenStepReport } from "./OpenStepReport";
import { OpenedReport } from "./OpenedReport";
import type { MatchPaidItemsLabels, OpenStepMessages } from "./messages";

export interface ReportAreaProps {
  view: Exclude<ReportView, { kind: "unchanged" }>;
  messages: OpenStepMessages;
  // 궁합 유료 항목의 이름표다. 항목이 있어도 이름표가 없으면 그리지 않는다.
  paidItemsLabels?: MatchPaidItemsLabels;
}

export function ReportArea(props: ReportAreaProps): JSX.Element {
  const { view, messages } = props;

  if (view.kind === "pre_open") {
    return (
      <OpenStepReport
        product={view.product}
        subjectId={view.subjectId}
        title={view.title}
        toc={view.toc}
        messages={messages}
        paidItemsLabels={props.paidItemsLabels}
      />
    );
  }

  return (
    <>
      {view.paidItems !== null && props.paidItemsLabels !== undefined ? (
        <MatchPaidItemsView items={view.paidItems} labels={props.paidItemsLabels} />
      ) : null}
      <OpenedReport product={view.product} title={view.title} sections={view.sections} />
    </>
  );
}
