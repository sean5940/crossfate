/**
 * 결과·궁합 페이지의 리포트 영역.
 *
 * `view` 가 `pre_open` 이면 `OpenStepReport` 를 그리고 `opened` 이면 `focusFirstSection`
 * 없이 `OpenedReport` 를 그려야 한다. `unchanged` 는 기존 렌더 경로의 몫이라 받지 않는다.
 *
 * 이 파일은 스텁이다. `pre_open` 과 `opened` 를 나누지 않고 빈 `report_area` 컨테이너만
 * 그린다. `data-ux-key` 는 `uxKey` 스텁이 빈 문자열을 돌려주므로 거치지 않고 `view.product`
 * 로 이 파일 안에서 키 글자를 만든다. 어느 페이지에서도 부르지 않는다.
 */

import type { JSX } from "react";

import type { ReportView } from "@/server/open-step/report-view";

import type { OpenStepMessages } from "./messages";

export interface ReportAreaProps {
  view: Exclude<ReportView, { kind: "unchanged" }>;
  messages: OpenStepMessages;
}

export function ReportArea(props: ReportAreaProps): JSX.Element {
  const { view } = props;
  return (
    <div
      data-ux-key={`ux.open_to_unlock.${view.product === "luck-deep" ? "01" : "02"}.report_area`}
    />
  );
}
