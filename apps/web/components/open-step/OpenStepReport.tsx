"use client";

/**
 * 열기 전 리포트 영역.
 *
 * 리포트 제목과 섹션 제목 목록과 열기 버튼을 보이고 버튼을 누르면 `endpoint` 로 열어보기를
 * 요청한다. 성공하면 본문을 그린다. 요청이 거절되거나 네트워크가 끊기면 오류 문구를 보인다.
 *
 * 이 파일은 클라이언트 번들에 들어가므로 서버 모듈은 `import type` 으로만 가져온다.
 *
 * 이 파일은 스텁이다. 빈 `report_area` 컨테이너만 그린다. `data-ux-key` 는 `uxKey` 스텁이
 * 빈 문자열을 돌려주므로 거치지 않고 이 파일 안에서 키 글자를 만든다. 어느 페이지에서도
 * 부르지 않는다.
 */

import type { JSX } from "react";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { OpenStepMessages } from "./messages";

export interface OpenStepReportProps {
  product: PremiumProduct;
  subjectId: string;
  title: string;
  toc: readonly string[];
  messages: OpenStepMessages;
  /** 기본값은 `/api/open-step/open` 이다. */
  endpoint?: string;
}

export function OpenStepReport(props: OpenStepReportProps): JSX.Element {
  const { product } = props;
  return (
    <div data-ux-key={`ux.open_to_unlock.${product === "luck-deep" ? "01" : "02"}.report_area`} />
  );
}
