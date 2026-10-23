"use client";

/**
 * 그룹 들어오기 폼(06)의 스텁이다 (ADR-0007 6절 `JoinForm`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그리고 요청을 보내지 않는다. 채울 때 요청은 `fetch(endpoint, { method: "POST", body: FormData })` 이다.
 */

import type { JoinMessages } from "./group-messages";

export interface JoinFormProps {
  groupId: string;
  locale: string;
  messages: JoinMessages;
  /** 기본값은 '/api/groups/<groupId>/join' 이다. */
  endpoint?: string;
}

export function JoinForm(_props: JoinFormProps) {
  return <div />;
}
