"use client";

/**
 * 초대 폼 제출을 맡는 브라우저 컴포넌트 (ADR-0029 6절).
 * 서버 컴포넌트가 만든 `BirthForm` 에는 함수를 prop 으로 넘길 수 없어 제출 동작을 context 로 건넨다.
 * 맞는 제출이면 `invite_submit` 을 보낸 뒤 궁합 주소로 옮겨 간다. 이미 만든 궁합이면 이벤트 없이 옮겨 간다.
 * 입력이 틀리면 이벤트 없이 오류 상태를 폼에 돌려준다. 저장소 오류와 연결 끊김은 저장 실패 상태(`storeError`)로 돌려준다.
 *
 * 성공한 뒤에는 이동하는 동안 폼이 다시 켜지지 않아야 한다. 동작은 성공하면 `navigating` 을 켜고 끝나며
 * `BirthForm` 은 `navigating` 이 참인 동안 입력을 잠근다.
 * 끝나지 않는 promise 로 잠그지 않는다. React 19 는 액션이 돌려준 promise 를 전역 action 범위에 묶어서
 * 그 promise 가 끝나지 않으면 같은 문서의 다음 transition 갱신이 모두 커밋되지 않는다.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type JSX, type ReactNode } from "react";

import type { FormState } from "@/app/actions";
import { trackEventThen } from "@/lib/analytics/client";
import type { InviteRole } from "@/server/invite/invite-role";

/**
 * 제출 처리기가 돌려주는 값 (ADR-0060 6절). `created` 가 false 면 이미 만든 궁합이라는 뜻이다. 없으면 true 로 본다.
 */
export type InviteSubmitResult = { ok: true; matchPath: string; created?: boolean } | { ok: false; state: FormState };

export interface InviteFormClientProps {
  role: InviteRole;
  submit: (formData: FormData) => Promise<InviteSubmitResult>;
  children: ReactNode;
}

type FormAction = (prev: FormState, formData: FormData) => Promise<FormState>;

/** 폼이 쓰는 제출 동작과 이동 중 표시다. 이동 중이면 폼이 입력을 잠근 채 남는다. */
export interface InviteFormBinding {
  action: FormAction;
  navigating: boolean;
}

const InviteFormBindingContext = createContext<InviteFormBinding | null>(null);

/** `InviteFormClient` 안에서 그린 폼이 쓰는 제출 동작과 이동 중 표시. 밖에서 부르면 null 이다. */
export function useInviteFormBinding(): InviteFormBinding | null {
  return useContext(InviteFormBindingContext);
}

export function InviteFormClient({ role, submit, children }: InviteFormClientProps): JSX.Element {
  const [navigating, setNavigating] = useState(false);

  // 궁합으로 옮겨 간 뒤 뒤로가기로 이 화면이 그대로 되살아나면(bfcache) 잠금을 푼다.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setNavigating(false);
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  /** 제출하고 폼에 돌려줄 상태를 낸다. 궁합 주소로 옮겨 가기 시작했으면 null 이다. 이 동작은 늘 끝난다. */
  const send = useCallback(
    async (formData: FormData): Promise<FormState | null> => {
      let result: InviteSubmitResult;
      try {
        result = await submit(formData);
      } catch {
        // 연결이 끊겨 처리기가 거부되면 저장 실패로 알린다. 넣은 값은 폼에 그대로 남는다.
        return { storeError: true };
      }
      if (!result.ok) return result.state.storeError ? { storeError: true } : result.state;
      const { matchPath } = result;
      if (result.created === false) {
        // 이미 만든 궁합이면 새로 만든 것이 아니라 이벤트 없이 그 궁합으로 간다.
        location.assign(matchPath);
      } else {
        trackEventThen("invite_submit", { role }, () => location.assign(matchPath));
      }
      return null;
    },
    [role, submit],
  );

  const formAction = useCallback<FormAction>(
    async (_prev, formData) => {
      const state = await send(formData);
      if (state !== null) return state;
      setNavigating(true);
      return {};
    },
    [send],
  );

  const binding = useMemo<InviteFormBinding>(() => ({ action: formAction, navigating }), [formAction, navigating]);

  return <InviteFormBindingContext.Provider value={binding}>{children}</InviteFormBindingContext.Provider>;
}
