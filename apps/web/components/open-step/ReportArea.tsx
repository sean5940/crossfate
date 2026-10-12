/**
 * 결과·궁합 페이지의 리포트 영역 컴포넌트다 (ADR-0001 6절 `ReportArea`).
 *
 * 지금은 스텁이다. 빈 `report_area` 컨테이너만 그린다.
 * 구현 task 는 `pre_open` 이면 `OpenStepReport` 를 `opened` 면 `OpenedReport`(`focusFirstSection` 없음)를 그린다.
 */

import type { JSX } from "react";

import type { ReportView } from "@/server/open-step/report-view";

import type { OpenStepMessages } from "./messages";
import { screenOf, uxKey } from "./ux-key";

export interface ReportAreaProps {
  view: Exclude<ReportView, { kind: "unchanged" }>;
  messages: OpenStepMessages;
}

export function ReportArea(props: ReportAreaProps): JSX.Element {
  return <div data-ux-key={uxKey(screenOf(props.view.product), "report_area")} />;
}
