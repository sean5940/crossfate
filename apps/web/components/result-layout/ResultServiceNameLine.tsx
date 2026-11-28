import type { JSX, ReactNode } from "react";

export interface ResultServiceNameLineProps {
  /** 보일 서비스 이름이다. `getResultServiceName(locale)` 값을 넘긴다. */
  name: string;
  /** 이름 `p` 에 달 `data-ux-key` 다. 결과 페이지와 불러오는 중 표시가 서로 다른 Key 를 넘긴다(`ux-key-2.ts`). */
  uxKey: string;
  trailing?: ReactNode;
}

/**
 * 결과 페이지와 불러오는 중 표시 머리 칸 맨 앞의 서비스 이름 줄이다(ADR-0016 6절, ADR-0054 2.3).
 * 링크·버튼·제목이 아닌 글 한 줄(`p`)이고 클래스는 `CALM_SERVICE_NAME_LINE`(ADR-0052)이다.
 * 지금은 시그니처만 맞춘 스텁이라 아무것도 그리지 않고 어디서도 부르지 않는다. 몸체와 화면 연결은 TASK-2 가 한다.
 */
export function ResultServiceNameLine(props: ResultServiceNameLineProps): JSX.Element {
  void props;
  return <></>;
}
