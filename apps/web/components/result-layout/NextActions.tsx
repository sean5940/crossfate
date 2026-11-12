/**
 * 결과 화면 다음 행동 덩어리 (ADR-0029 6절). 서버 컴포넌트다.
 * 스텁이라 빈 Fragment 를 그린다. 궁합 버튼·공유·그룹 배치는 구현 task 가 채운다.
 */
import type { JSX } from "react";

import { buttonPrimary } from "@/components/ui";

export interface NextActionsProps {
  matchHref: string;
  matchLabel: string;
  share: JSX.Element;
  group: JSX.Element | null;
}

/** ADR 이 값을 정하지 않아 지금 주 버튼 클래스를 그대로 쓴다. */
export const PRIMARY_BUTTON_CLASS: string = buttonPrimary;

export function NextActions(props: NextActionsProps): JSX.Element {
  void props;
  return <></>;
}
