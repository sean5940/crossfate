"use client";

/**
 * 초대 폼 제출을 맡는 브라우저 컴포넌트 (ADR-0029 6절).
 * 서버 컴포넌트가 만든 `BirthForm` 에는 함수를 prop 으로 넘길 수 없어 제출 동작을 context 로 건넨다.
 * 맞는 제출이면 `invite_submit` 을 보낸 뒤 궁합 주소로 옮겨 간다. 입력이 틀리면 이벤트 없이 오류 상태를 폼에 돌려준다.
 */
import { createContext, useCallback, useContext, type JSX, type ReactNode } from "react";

import type { FormState, MatchSubmitResult } from "@/app/actions";
import { trackEventThen } from "@/lib/analytics/client";
import type { InviteRole } from "@/server/invite/invite-role";

export interface InviteFormClientProps {
  role: InviteRole;
  submit: (formData: FormData) => Promise<MatchSubmitResult>;
  children: ReactNode;
}

type FormAction = (prev: FormState, formData: FormData) => Promise<FormState>;

/** 이동하는 동안 폼의 대기 표시를 유지하는 시간. 이동이 막히면 이 시간이 지나 폼이 다시 켜진다. */
const NAVIGATION_HOLD_MS = 5000;

const InjectedFormActionContext = createContext<FormAction | null>(null);

/** `InviteFormClient` 안에서 그린 폼이 쓸 제출 동작. 밖에서 부르면 null 이다. */
export function useInjectedFormAction(): FormAction | null {
  return useContext(InjectedFormActionContext);
}

/** 궁합을 만들고 `invite_submit` 을 보낸 뒤 옮겨 가는 제출 동작이다. 폼과 바로 보기 단추가 함께 쓴다. */
export function useInviteAction(role: InviteRole, submit: InviteFormClientProps["submit"]): FormAction {
  return useCallback<FormAction>(
    async (_prev, formData) => {
      // 연결이 끊기거나 저장소가 실패하면 그대로 던진다. 부르는 쪽이 `sendForm` 으로 받아 그 자리에 알린다.
      const result = await submit(formData);
      if (!result.ok) return result.state;
      trackEventThen("invite_submit", { role }, () => location.assign(result.matchPath));
      await new Promise((resolve) => setTimeout(resolve, NAVIGATION_HOLD_MS));
      return {};
    },
    [role, submit],
  );
}

export function InviteFormClient({ role, submit, children }: InviteFormClientProps): JSX.Element {
  const action = useInviteAction(role, submit);
  return <InjectedFormActionContext.Provider value={action}>{children}</InjectedFormActionContext.Provider>;
}
