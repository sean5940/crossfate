"use client";

/**
 * 초대 폼 제출을 맡는 브라우저 컴포넌트 (ADR-0029 6절).
 * 스텁이라 빈 Fragment 를 그린다. 제출 처리와 `invite_submit` 이벤트는 구현 task 가 채운다.
 */
import type { JSX, ReactNode } from "react";

import type { InviteRole } from "@/server/invite/invite-role";

export interface InviteFormClientProps {
  role: InviteRole;
  submit: (formData: FormData) => Promise<{ ok: true; matchPath: string } | { ok: false; state: unknown }>;
  children: ReactNode;
}

export function InviteFormClient(props: InviteFormClientProps): JSX.Element {
  void props;
  return <></>;
}
