/**
 * 연 뒤의 리포트 본문 컴포넌트다 (ADR-0001 6절 `OpenedReport`).
 *
 * 지금은 스텁이다. 제목과 섹션 없이 빈 `report_area` 컨테이너만 그린다.
 * 구현 task 는 제목과 섹션마다 제목·본문을 채우고 `focusFirstSection` 이 참이면 첫 섹션 제목으로 초점을 옮긴다.
 */

import type { JSX } from "react";

import type { ReportSection } from "@/server/open-step/report-content";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

import { screenOf, uxKey } from "./ux-key";

export interface OpenedReportProps {
  product: PremiumProduct;
  title: string;
  sections: readonly ReportSection[];
  focusFirstSection?: boolean;
}

export function OpenedReport(props: OpenedReportProps): JSX.Element {
  return <div data-ux-key={uxKey(screenOf(props.product), "report_area")} />;
}
