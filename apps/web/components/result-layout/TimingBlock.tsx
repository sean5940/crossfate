/**
 * 결과 본문의 시기 블록(서버 컴포넌트). 구현 전 스텁이라 아무것도 그리지 않는다(ADR-0027 6절).
 * 반환 타입은 블록을 그리는 task 가 `JSX.Element` 로 좁힌다.
 */
import type { JSX } from "react";

export interface TimingBlockProps {
  text: string;
  entry: JSX.Element | null;
}

export function TimingBlock(props: TimingBlockProps): JSX.Element | null {
  void props;
  return null;
}
