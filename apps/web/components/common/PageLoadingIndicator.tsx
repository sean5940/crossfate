"use client";

/**
 * 페이지를 불러오는 동안 보이는 표시 (ADR-0029 6절). 데이터 prop 을 받지 않는다.
 * 스텁이라 빈 Fragment 를 그린다. 점 움직임과 `role="status"` 는 구현 task 가 채운다.
 */
import type { JSX } from "react";

export function PageLoadingIndicator(props: { uxKey: string; label: string }): JSX.Element {
  void props;
  return <></>;
}
