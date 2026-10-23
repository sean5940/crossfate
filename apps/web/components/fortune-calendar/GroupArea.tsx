"use client";

/**
 * 결과 페이지 그룹 자리(05)의 스텁이다 (ADR-0007 6절 `GroupArea`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그리고 요청을 보내지 않는다. 채울 때 요청은 `fetch(endpoint, { method: "POST", ... })` 이고 본문은 `{ resultId, requestId, locale }` 이다.
 */

import type { ResultGroupLink } from "@/server/groups/result-group-area";

import type { GroupAreaMessages } from "./group-messages";

export interface GroupAreaProps {
  resultId: string;
  locale: string;
  links: readonly ResultGroupLink[];
  messages: GroupAreaMessages;
  /** 기본값은 '/api/groups' 이다. */
  endpoint?: string;
}

export function GroupArea(_props: GroupAreaProps) {
  return <div />;
}
