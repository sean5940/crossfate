/**
 * 결과 화면에서 시작 표시가 가리키는 기존 자리를 감싸는 구획. 지금은 몸체 없는 스텁이라 아무것도 그리지 않는다.
 */
import type { ReactNode } from "react";
import type { StartIntent } from "@/lib/start-intent";

export interface StartSlotProps {
  intent: StartIntent;
  heading: string;
  children: ReactNode;
}

export function StartSlot(props: StartSlotProps) {
  void props;
  return <></>;
}
