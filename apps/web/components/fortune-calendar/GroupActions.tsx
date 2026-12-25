"use client";

/**
 * 그룹 나가기·지우기 버튼(07)이다 (ADR-0007 6절 `GroupActions`).
 * 버튼을 누르면 확인 창이 먼저 뜨고 확인을 눌러야 `/api/groups/<id>/leave` 나 `/api/groups/<id>/delete` 로 POST 가 한 번 나간다.
 * 지우기 버튼은 멤버로 남은 만든 사람(`isCreatorMember`)에게만 둔다. 성공하면 `router.refresh()` 로 같은 주소를 다시 그린다.
 * 요청이 404 로 돌아와 그룹이 이미 없어진 경우도 같은 주소를 다시 그려 그룹 없음 화면을 보인다.
 */

import { useRouter } from "next/navigation";
import { useEffect, useRef, type JSX } from "react";

import { KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { FortuneScreens } from "@/i18n/fortune-calendar-screens";

import { useGroupAction, type GroupActionKind } from "./group-action-state";
import { GroupConfirmDialog } from "./GroupConfirmDialog";
import { groupPageMessages } from "./group-messages";
import type { GroupPageMessages } from "./group-messages";
import { fcKeyAttr } from "./ux-key";

export interface GroupActionsProps {
  groupId: string;
  isCreatorMember: boolean;
  isLastMember: boolean;
  viewerHasKeepablePurchase: boolean;
  /** 화면 언어의 문구 자료(`fortuneScreens(locale)`)다. 생략하면 한국어다. */
  copy?: FortuneScreens;
  /** 생략하면 `copy` 로 만든다. 서버 컴포넌트는 함수 칸이 있는 이 객체를 넘길 수 없어 `copy` 를 넘긴다. */
  messages?: GroupPageMessages;
}

export function GroupActions(props: GroupActionsProps): JSX.Element {
  const messages = props.messages ?? groupPageMessages(props.copy);
  const router = useRouter();
  const { state, dispatch, start } = useGroupAction(["left", "deleted"]);
  const leaveRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const locked = state.phase === "loading" || state.phase === "done" || state.phase === "no_group";
  const activeAction = "action" in state ? state.action : null;
  const failedPhase = state.phase === "error" || state.phase === "offline";

  // 확인을 누르면 창이 닫히는 순간 버튼이 잠겨 있어 초점이 돌아가지 못한다. 실패로 버튼이 풀리면 그 버튼에 초점을 다시 준다.
  useEffect(() => {
    if (!failedPhase) return;
    (activeAction === "delete" ? deleteRef : leaveRef).current?.focus();
  }, [failedPhase, activeAction]);

  async function confirm(action: "leave" | "delete") {
    const result = await start({ type: "confirm" }, () => fetch(`/api/groups/${props.groupId}/${action}`, { method: "POST" }));
    if (result?.event.type === "succeeded" || result?.event.type === "no_group") router.refresh();
  }

  function renderButton(action: "leave" | "delete"): JSX.Element {
    const pending = state.phase === "loading" && activeAction === action;
    const failed = (state.phase === "error" || state.phase === "offline") && activeAction === action;
    const idleLabel = action === "leave" ? messages.leaveButton : messages.deleteButton;
    const progressLabel = action === "leave" ? messages.leaving : messages.deleting;
    const serverError = action === "leave" ? messages.leaveErrorServer : messages.deleteErrorServer;
    const offlineError = action === "leave" ? messages.leaveErrorOffline : messages.deleteErrorOffline;
    return (
      <>
        <button
          ref={action === "leave" ? leaveRef : deleteRef}
          type="button"
          disabled={locked}
          aria-busy={pending ? true : undefined}
          onClick={() => dispatch({ type: "press", action })}
          data-ui="button-secondary"
          className={`${KR_SECONDARY_BUTTON} disabled:opacity-60`}
          {...fcKeyAttr("07", action === "leave" ? "leave_button" : "delete_button")}
        >
          {pending ? (
            <span role="status" className="inline-flex items-center gap-2" {...fcKeyAttr("07", "action_progress")}>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
              />
              {progressLabel}
            </span>
          ) : (
            idleLabel
          )}
        </button>
        {failed ? (
          <p role="alert" className={FIELD_ERROR_CLASS} {...fcKeyAttr("07", "action_error")}>
            {state.phase === "error" ? serverError : offlineError}
          </p>
        ) : null}
      </>
    );
  }

  const confirming: GroupActionKind | null = state.phase === "confirm" ? state.action : null;

  return (
    <div className="space-y-3">
      {renderButton("leave")}
      {props.isCreatorMember ? renderButton("delete") : null}
      {confirming === "leave" || confirming === "delete" ? (
        <GroupConfirmDialog
          action={confirming}
          isCreatorMember={props.isCreatorMember}
          isLastMember={props.isLastMember}
          viewerHasKeepablePurchase={props.viewerHasKeepablePurchase}
          messages={messages}
          onConfirm={() => void confirm(confirming)}
          onCancel={() => dispatch({ type: "cancel" })}
          returnFocusRef={confirming === "leave" ? leaveRef : deleteRef}
        />
      ) : null}
    </div>
  );
}
