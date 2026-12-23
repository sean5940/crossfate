"use client";

/**
 * 나가기·지우기 확인 창이다 (UX-fortune-calendar-07 `confirm_dialog`). 페이지 위에 뜨는 `role="dialog"` 요소다.
 * 열리면 제목으로 초점이 가고 닫히면 누른 버튼으로 초점이 돌아간다. Esc 와 바깥 누르기는 취소와 같다.
 * `aria-modal` 에 맞춰 Tab 은 창 안의 제목과 두 버튼 사이만 돈다.
 */

import { useEffect, useId, useRef, type JSX, type KeyboardEvent, type RefObject } from "react";

import { KR_BODY, KR_BRAND } from "@/components/newyear/kr-ui";
import { NOTICE_BOX_CLASS } from "@/components/open-step/notice-style";
import { Button } from "@/components/ui/Button";

import type { GroupPageMessages } from "./group-messages";
import { fcKey, fcKeyAttr } from "./ux-key";

export interface GroupConfirmDialogProps {
  action: "leave" | "delete";
  isCreatorMember: boolean;
  isLastMember: boolean;
  viewerHasKeepablePurchase: boolean;
  messages: GroupPageMessages;
  onConfirm(): void;
  onCancel(): void;
  /** 창이 닫힐 때 초점을 돌려줄 버튼이다. */
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

export function GroupConfirmDialog(props: GroupConfirmDialogProps): JSX.Element {
  const { action, messages, returnFocusRef } = props;
  const leaving = action === "leave";
  const lastLeave = leaving && props.isLastMember;
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleId = useId();

  useEffect(() => {
    titleRef.current?.focus();
    return () => returnFocusRef.current?.focus();
  }, [returnFocusRef]);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.stopPropagation();
      props.onCancel();
      return;
    }
    if (event.key !== "Tab" || dialogRef.current === null) return;
    const stops = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("[tabindex='-1'], button:not([disabled])"));
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (first === undefined || last === undefined) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) props.onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className={`${KR_BODY} w-full max-w-md bg-(--kr-piece-1) p-5 text-(--kr-text)`}
        {...fcKeyAttr("07", "confirm_dialog")}
      >
        <h2 id={titleId} ref={titleRef} tabIndex={-1} className={`${KR_BRAND} break-keep outline-none`} {...fcKeyAttr("07", "confirm_title")}>
          {leaving ? messages.confirmLeaveTitle : messages.confirmDeleteTitle}
        </h2>
        {lastLeave ? (
          <p className={`mt-4 ${NOTICE_BOX_CLASS}`} {...fcKeyAttr("07", "confirm_last_notice")}>
            {messages.confirmLastNotice}
          </p>
        ) : (
          <>
            <p className="mt-4 break-keep" {...fcKeyAttr("07", "confirm_message")}>
              {leaving ? messages.confirmLeaveMessage : messages.confirmDeleteMessage}
            </p>
            {leaving && props.isCreatorMember ? (
              <p className={`mt-3 ${NOTICE_BOX_CLASS}`} {...fcKeyAttr("07", "confirm_creator_notice")}>
                {messages.confirmCreatorNotice}
              </p>
            ) : null}
          </>
        )}
        {props.viewerHasKeepablePurchase ? (
          <p className={`mt-3 ${NOTICE_BOX_CLASS}`} {...fcKeyAttr("07", "confirm_kept_notice")}>
            {leaving ? messages.confirmKeptLeave : messages.confirmKeptDelete}
          </p>
        ) : null}
        {/* 채운 버튼은 그룹 화면의 초대 링크 보내기 하나뿐이라 여기서는 둘 다 테두리 버튼이다. */}
        <div className="mt-6 flex gap-2">
          <Button
            variant="secondary"
            onClick={props.onCancel}
            className="min-w-0 flex-1"
            uxKey={fcKey("07", "confirm_cancel")}
          >
            {messages.confirmCancel}
          </Button>
          <Button
            variant="secondary"
            onClick={props.onConfirm}
            className="min-w-0 flex-1 font-bold!"
            uxKey={fcKey("07", "confirm_ok")}
          >
            {leaving ? messages.confirmLeaveOk : messages.confirmDeleteOk}
          </Button>
        </div>
      </div>
    </div>
  );
}
