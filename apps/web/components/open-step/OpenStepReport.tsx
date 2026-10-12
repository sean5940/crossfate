"use client";

/**
 * 열기 전 리포트 영역 컴포넌트다 (ADR-0001 6절 `OpenStepReport`).
 *
 * 지금은 스텁이다. 제목·목차·열어보기 버튼 없이 빈 `report_area` 컨테이너만 그린다.
 * 구현 task 는 목차와 안내 문구와 열어보기 버튼을 채우고 `endpoint`(기본값 `/api/open-step/open`)로 POST 해 연 뒤의 본문을 받는다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈의 타입은 `import type` 으로만 가져온다.
 */

import type { JSX } from "react";

import type { PremiumProduct } from "@/server/purchases/purchase-store";

import type { OpenStepMessages } from "./messages";
import { screenOf, uxKey } from "./ux-key";

export interface OpenStepReportProps {
  product: PremiumProduct;
  subjectId: string;
  title: string;
  toc: readonly string[];
  messages: OpenStepMessages;
  endpoint?: string;
}

export function OpenStepReport(props: OpenStepReportProps): JSX.Element {
  return <div data-ux-key={uxKey(screenOf(props.product), "report_area")} />;
}
