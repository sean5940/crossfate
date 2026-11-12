/**
 * 초대한 사람에게 보이는 링크 보내기 상자 (ADR-0029 6절). 서버 컴포넌트다.
 * 스텁이라 빈 Fragment 를 그린다. 안의 버튼은 구현 task 가 지금 `InviteLink` 버튼을 children 으로 넘긴다.
 */
import type { JSX, ReactNode } from "react";

export function SendLinkBox(props: { title: string; url: string; children: ReactNode }): JSX.Element {
  void props;
  return <></>;
}
