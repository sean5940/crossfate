/**
 * 결과 화면 머리 제목 (ADR-0029 6절). 서버 컴포넌트다.
 * 스텁이라 빈 Fragment 를 그린다. h1 과 Key 는 구현 task 가 단다.
 */
import type { JSX } from "react";

export function ResultHeader(props: { title: string }): JSX.Element {
  void props;
  return <></>;
}
