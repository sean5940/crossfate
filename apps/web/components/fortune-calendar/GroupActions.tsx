"use client";

/**
 * 그룹 나가기·지우기 버튼(07)이다 (ADR-0007 6절 `GroupActions`).
 * 버튼을 누르면 확인 창이 먼저 뜨고 확인을 눌러야 `/api/groups/<id>/leave` 나 `/api/groups/<id>/delete` 로 POST 가 한 번 나간다.
 * 지우기 버튼은 멤버로 남은 만든 사람(`isCreatorMember`)에게만 둔다. 성공하면 `router.refresh()` 로 같은 주소를 다시 그린다.
 * 요청이 404 로 돌아와 그룹이 이미 없어진 경우도 같은 주소를 다시 그려 그룹 없음 화면을 보인다.
 */

import { useRouter } from "next/navigation";
import { useRef, type JSX } from "react";

import { useGroupAction, type GroupActionKind } from "./group-action-state";
import { GroupConfirmDialog } from "./GroupConfirmDialog";
import type { GroupPageMessages } from "./group-messages";
import { fcKeyAttr } from "./ux-key";

export interface GroupActionsProps {
  groupId: string;
  isCreatorMember: boolean;
  isLastMember: boolean;
  viewerHasKeepablePurchase: boolean;
  messages: GroupPageMessages;
}

const BUTTON_CLASS =
  "flex h-14 w-full touch-manipulation items-center justify-center gap-2 rounded-full border border-[var(--color-line)] text-lg font-bold transition-transform active:scale-[0.98] disabled:opacity-50";

export function GroupActions(props: GroupActionsProps): JSX.Element {
  const { messages } = props;
  const router = useRouter();
  const { state, dispatch, start } = useGroupAction(["left", "deleted"]);
  const leaveRef = useRef<HTMLButtonElement>(null);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const locked = state.phase === "loading" || state.phase === "done" || state.phase === "no_group";
  const activeAction = "action" in state ? state.action : null;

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
          className={BUTTON_CLASS}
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
          <p role="alert" className="text-[14px] leading-relaxed font-semibold break-keep text-[var(--color-split)]" {...fcKeyAttr("07", "action_error")}>
            {state.phase === "error" ? serverError : offlineError}
          </p>
        ) : null}
      </>
    );
  }

  const confirming: GroupActionKind | null = state.phase === "confirm" ? state.action : null;

  return (
    <div className="mt-8 space-y-3">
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
