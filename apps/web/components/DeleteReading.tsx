"use client";

import { useActionState } from "react";

import { deleteMyReading, type FormState } from "@/app/actions";
import type { UiMessages } from "@/i18n/messages";

interface Props {
  readingId: string;
  locale: string;
  t: UiMessages["deleteReading"];
  /**
   * 지우기 조작 요소(`summary`)에 다는 `data-ux-key` 값이다.
   * 결과 화면만 넘기고 궁합 화면은 넘기지 않아 그 화면에는 속성이 붙지 않는다.
   */
  summaryUxKey?: string;
}

/**
 * 결과를 만든 사람에게만 보이는 지우기 칸.
 *
 * 되돌릴 수 없고 궁합까지 사라지므로 접어 두고, 확인 칸을 체크해야 지운다.
 */
export function DeleteReading({ readingId, locale, t, summaryUxKey }: Props) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteMyReading, {});

  return (
    <details className="mt-10">
      <summary
        data-ux-key={summaryUxKey}
        className="cursor-pointer list-none text-center text-[12px] text-[var(--color-muted)] underline underline-offset-4"
      >
        {t.summary}
      </summary>
      <form
        action={action}
        className="mt-4 space-y-3 rounded-2xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] p-5"
      >
        <input type="hidden" name="readingId" value={readingId} />
        <input type="hidden" name="locale" value={locale} />
        <div className="text-[13px] leading-relaxed text-[var(--color-text)]/85">{t.body}</div>
        <label className="flex cursor-pointer items-start gap-2 text-[13px]">
          <input type="checkbox" name="confirm" required className="mt-1 accent-[var(--color-gold)]" />
          <span>{t.confirm}</span>
        </label>
        {state.error && (
          <div className="text-[13px] text-[var(--color-split)]">{state.error}</div>
        )}
        <button
          type="submit"
          disabled={pending}
          className="h-11 w-full rounded-full border border-[var(--color-split)]/60 text-[14px] font-semibold text-[var(--color-split)] disabled:opacity-60"
        >
          {pending ? t.pending : t.submit}
        </button>
      </form>
    </details>
  );
}
