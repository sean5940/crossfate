"use client";

/**
 * 전에 넣은 생년월일로 궁합을 바로 여는 단추다. 사람마다 하나이고 첫 사람만 채운다.
 * 누르면 폼을 낸 것과 같은 길로 간다. 결과 아이디는 서버가 소유 쿠키로 다시 확인한다.
 */
import { startTransition, useActionState, type JSX } from "react";

import type { FormState } from "@/app/actions";
import { sendForm } from "@/components/forms/send-form";
import { Button } from "@/components/ui/Button";
import { FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { useI18n } from "@/i18n/client";
import type { OneTapPerson } from "@/server/invite/one-tap";

import { useInviteAction, type InviteFormClientProps } from "./InviteFormClient";
import { friendBoardUxKey } from "./ux-key";

export function OneTapMatch({
  inviterId,
  people,
  submit,
}: {
  inviterId: string;
  people: readonly OneTapPerson[];
  submit: InviteFormClientProps["submit"];
}): JSX.Element {
  const { locale, t } = useI18n();
  const run = useInviteAction("guest", submit);
  const [state, open, pending] = useActionState<FormState, FormData>((prev, data) => sendForm(run, prev, data, t.birthForm.sendFailed), {});

  function tap(readingId: string) {
    if (pending) return;
    const data = new FormData();
    data.set("inviterId", inviterId);
    data.set("readingId", readingId);
    data.set("locale", locale);
    startTransition(() => open(data));
  }

  return (
    // 낮은 휴대폰에서도 아래 폼의 생년월일 칸이 보이게 여백을 줄인다. 값은 `InvitePageBody` 가 정한다.
    <div className="mt-[calc(12px-var(--invite-squeeze,0px)*.1)] grid gap-2">
      {people.map(({ readingId, label }, i) => (
        <Button
          key={readingId}
          variant={i === 0 ? "primary" : "secondary"}
          aria-disabled={pending || undefined}
          onClick={() => tap(readingId)}
          uxKey={friendBoardUxKey("01", "one_tap")}
          className="min-h-12! py-2.5! [overflow-wrap:anywhere] aria-disabled:opacity-60"
        >
          {label}
        </Button>
      ))}
      {/* 다시 눌러 또 실패하면 같은 글이라도 새로 읽히게 누르는 동안에는 내린다. */}
      {state.error && !pending ? (
        <p role="alert" data-ux-key={friendBoardUxKey("01", "one_tap_error")} className={FIELD_ERROR_CLASS}>
          {state.error}
        </p>
      ) : null}
    </div>
  );
}
