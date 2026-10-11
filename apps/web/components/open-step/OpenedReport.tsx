/**
 * 연 뒤의 리포트 영역.
 *
 * 리포트 제목과 섹션마다 제목과 본문을 그린다. `focusFirstSection` 이 참이면 첫 섹션 제목에
 * 초점을 옮긴다.
 *
 * 열기 전 컴포넌트(`'use client'`)가 끌어가므로 서버 모듈은 `import type` 으로만 가져온다.
 *
 * 이 파일은 스텁이다. 빈 `report_area` 컨테이너만 그린다. `data-ux-key` 는 `uxKey` 스텁이
 * 빈 문자열을 돌려주므로 거치지 않고 이 파일 안에서 키 글자를 만든다. 어느 페이지에서도
 * 부르지 않는다.
 */

import type { JSX } from "react";

import type { ReportSection } from "@/server/open-step/report-content";
import type { PremiumProduct } from "@/server/purchases/purchase-store";

export interface OpenedReportProps {
  product: PremiumProduct;
  title: string;
  sections: readonly ReportSection[];
  focusFirstSection?: boolean;
}

export function OpenedReport(props: OpenedReportProps): JSX.Element {
  const { product } = props;
  return (
    <div data-ux-key={`ux.open_to_unlock.${product === "luck-deep" ? "01" : "02"}.report_area`} />
  );
}
