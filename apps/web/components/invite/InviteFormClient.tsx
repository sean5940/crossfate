"use client";

/**
 * 초대 폼 제출을 맡는 브라우저 컴포넌트 (ADR-0029 6절, ADR-0151).
 * 서버 컴포넌트가 만든 `BirthForm` 에는 함수를 prop 으로 넘길 수 없어 제출 동작을 context 로 건넨다.
 * 맞는 제출이면 `invite_submit` 을 보낸 뒤 궁합 주소로 옮겨 간다. 입력이 틀리면 이벤트 없이 오류 상태를 폼에 돌려준다.
 */
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, type JSX, type ReactNode } from "react";

import type { FormState, MatchSubmitResult } from "@/app/actions";
import { trackEvent } from "@/lib/analytics/client";
import type { InviteRole } from "@/server/invite/invite-role";

export interface InviteFormClientProps {
  role: InviteRole;
  submit: (formData: FormData) => Promise<MatchSubmitResult>;
  children: ReactNode;
}

type FormAction = (prev: FormState, formData: FormData) => Promise<FormState>;

/** 이만큼 지나도 화면이 그대로면 문서를 새로 연다. 라우터의 요청에는 시간 한도가 없어 연결이 멎으면 기다림 화면이 남는다. */
const STUCK_MS = 8_000;

const InjectedFormActionContext = createContext<FormAction | null>(null);

/** `InviteFormClient` 안에서 그린 폼이 쓸 제출 동작. 밖에서 부르면 null 이다. */
export function useInjectedFormAction(): FormAction | null {
  return useContext(InjectedFormActionContext);
}

/** 궁합을 만들고 `invite_submit` 을 보낸 뒤 옮겨 가는 제출 동작이다. 폼과 바로 보기 단추가 함께 쓴다. */
export function useInviteAction(role: InviteRole, submit: InviteFormClientProps["submit"]): FormAction {
  const router = useRouter();
  const stuck = useRef<ReturnType<typeof setTimeout>>(undefined);
  // 궁합 화면으로 옮겨 가면 이 부품이 사라진다. 그때 끄지 않으면 금방 뒤로 온 사람을 다시 옮긴다.
  useEffect(() => () => clearTimeout(stuck.current), []);
  return useCallback<FormAction>(
    async (_prev, formData) => {
      // 연결이 끊기거나 저장소가 실패하면 그대로 던진다. 부르는 쪽이 `sendForm` 으로 받아 그 자리에 알린다.
      const result = await submit(formData);
      if (!result.ok) return result.state;
      // 문서를 새로 열지 않아 이벤트가 나가기를 기다릴 까닭이 없다.
      trackEvent("invite_submit", { role });
      // 라우터가 이 서버 액션을 다 마친 뒤에 옮긴다. 액션이 소유 쿠키를 바꾸므로 마치기 전에 옮기면 Next 가 궁합 화면을 한 번 더 받고 그동안 화면이 뜨지 않는다.
      await new Promise((resolve) => setTimeout(resolve));
      router.push(result.matchPath);
      stuck.current = setTimeout(() => location.assign(result.matchPath), STUCK_MS);
      // 바로 끝낸다. React 는 끝나지 않은 폼 동작과 화면 이동을 함께 그려서 여기서 붙들면 이동도 그만큼 늦는다.
      // 폼의 기다림 표시는 새 화면이 뜰 때까지 남는다.
      return {};
    },
    [role, router, submit],
  );
}

export function InviteFormClient({ role, submit, children }: InviteFormClientProps): JSX.Element {
  const action = useInviteAction(role, submit);
  return <InjectedFormActionContext.Provider value={action}>{children}</InjectedFormActionContext.Provider>;
}
