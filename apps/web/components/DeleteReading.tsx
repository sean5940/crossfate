"use client";

import { useActionState, type JSX } from "react";

import { deleteMyMatch, deleteMyReading, type FormState } from "@/app/actions";
import { KR_BODY, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { patchClass } from "@/components/ui/Patch";
import type { UiMessages } from "@/i18n/messages";

interface DeleteBoxProps {
  locale: string;
  t: UiMessages["deleteReading"];
  /**
   * 지우기 조작 요소(`summary`)에 다는 `data-ux-key` 값이다.
   * 결과 지우기는 결과 화면만 넘기고 궁합 화면은 넘기지 않아 그 화면에는 속성이 붙지 않는다.
   */
  summaryUxKey?: string;
}

/**
 * 결과를 만든 사람에게만 보이는 지우기 칸.
 *
 * 되돌릴 수 없고 궁합까지 사라지므로 접어 두고, 확인 칸을 체크해야 지운다.
 */
export function DeleteReading({ readingId, ...box }: DeleteBoxProps & { readingId: string }): JSX.Element {
  return <DeleteBox {...box} action={deleteMyReading} target={{ name: "readingId", value: readingId }} />;
}

/** 두 결과는 두고 이 궁합 하나만 지우는 칸이다. 둘 가운데 하나를 만든 브라우저에만 보인다. */
export function DeleteMatch({ matchId, ...box }: DeleteBoxProps & { matchId: string }): JSX.Element {
  return <DeleteBox {...box} action={deleteMyMatch} target={{ name: "matchId", value: matchId }} />;
}

function DeleteBox({
  action: remove,
  target,
  locale,
  t,
  summaryUxKey,
}: DeleteBoxProps & {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  target: { name: string; value: string };
}): JSX.Element {
  const [state, action, pending] = useActionState<FormState, FormData>(remove, {});

  return (
    <details className="mt-10">
      <summary
        data-ux-key={summaryUxKey}
        className={`${KR_CAPTION} flex min-h-12 cursor-pointer list-none items-center justify-center text-(--kr-text-muted) underline underline-offset-4`}
      >
        {t.summary}
      </summary>
      <form action={action} data-ui="patch" className={`${patchClass("kr-saemosi")} mt-2 space-y-3`}>
        <input type="hidden" name={target.name} value={target.value} />
        <input type="hidden" name="locale" value={locale} />
        <div className={KR_BODY}>{t.body}</div>
        <label className={`${KR_LABEL} flex min-h-12 cursor-pointer items-center gap-3`}>
          <input type="checkbox" name="confirm" required className="size-5 shrink-0 accent-(--kr-hongwha)" />
          <span>{t.confirm}</span>
        </label>
        {state.error && <div className={FIELD_ERROR_CLASS}>{state.error}</div>}
        <Button variant="secondary" type="submit" disabled={pending} className="disabled:opacity-60">
          {pending ? t.pending : t.submit}
        </Button>
      </form>
    </details>
  );
}
