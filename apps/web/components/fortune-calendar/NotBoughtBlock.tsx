/**
 * 사지 않은 상세 자리 표시의 스텁이다 (ADR-0006 6절 `NotBoughtBlock`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때 문서 순서는 `deep_intro` -> `contents`(ul) > `contents_item`(li) -> `buy_button`(a, href = buyHref) 이다.
 */

import type { NotBoughtMessages } from "./messages";

export interface NotBoughtBlockProps {
  screen: "01" | "03" | "07";
  messages: NotBoughtMessages;
  buyHref: string;
}

export function NotBoughtBlock(_props: NotBoughtBlockProps) {
  return <div />;
}
