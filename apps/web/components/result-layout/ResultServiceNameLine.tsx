import type { JSX, ReactNode } from "react";

import { KR_BRAND } from "@/components/newyear/kr-ui";

export interface ResultServiceNameLineProps {
  /** 보일 서비스 이름이다. `getResultServiceName(locale)` 값을 넘긴다. */
  name: string;
  /** 이름 `p` 에 달 `data-ux-key` 다. 결과 페이지와 불러오는 중 표시가 서로 다른 Key 를 넘긴다(`ux-key-2.ts`). */
  uxKey: string;
  /** 이름 줄 바로 뒤에 붙일 요소다. 결과 화면과 불러오는 중 표시는 넘기지 않는다. */
  trailing?: ReactNode;
}

/**
 * 결과 페이지의 머리줄과 불러오는 중 표시 맨 앞에 두는 서비스 이름 줄이다(ADR-0016 6절, ADR-0054 2.3).
 * 링크·버튼·제목이 아닌 글 한 줄(`p`)이다. 결과 본문 밖에 있어 덩어리로 세지 않는다.
 */
export function ResultServiceNameLine({ name, uxKey, trailing = null }: ResultServiceNameLineProps): JSX.Element {
  return (
    <>
      <p data-ux-key={uxKey} className={`${KR_BRAND} whitespace-nowrap`}>
        {name}
      </p>
      {trailing}
    </>
  );
}
