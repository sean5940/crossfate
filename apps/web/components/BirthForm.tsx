"use client";

import { useActionState, useState } from "react";

import type { FormState } from "@/app/actions";

interface Props {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  /** 궁합 폼일 때 초대한 사람의 아이디를 함께 보낸다. */
  inviterId?: string;
  nicknameLabel?: string;
}

export function BirthForm({
  action,
  submitLabel,
  inviterId,
  nicknameLabel = "닉네임",
}: Props) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    {},
  );
  const [unknownTime, setUnknownTime] = useState(false);

  return (
    <form action={formAction} className="mt-8 space-y-6">
      {inviterId && <input type="hidden" name="inviterId" value={inviterId} />}

      <div>
        <label
          htmlFor="nickname"
          className="block text-[13px] font-semibold text-[var(--color-text)]"
        >
          {nicknameLabel} <span className="text-[var(--color-muted)]">(선택)</span>
        </label>
        <input
          id="nickname"
          name="nickname"
          type="text"
          maxLength={12}
          autoComplete="off"
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] outline-none focus:border-[var(--color-gold)]/60"
          placeholder="결과 화면에 표시됩니다"
        />
      </div>

      <div>
        <label
          htmlFor="date"
          className="block text-[13px] font-semibold text-[var(--color-text)]"
        >
          생년월일
        </label>
        <input
          id="date"
          name="date"
          type="text"
          inputMode="numeric"
          required
          maxLength={10}
          autoComplete="off"
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] tracking-wider outline-none focus:border-[var(--color-gold)]/60"
          placeholder="19940315"
        />
        <p className="mt-1.5 text-[12px] text-[var(--color-muted)]">
          숫자 여덟 자리 · 1994년 3월 15일이면 19940315
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="time"
            className="text-[13px] font-semibold text-[var(--color-text)]"
          >
            태어난 시간
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 text-[12px] text-[var(--color-muted)]">
            <input
              type="checkbox"
              name="unknownTime"
              checked={unknownTime}
              onChange={(e) => setUnknownTime(e.target.checked)}
              className="accent-[var(--color-gold)]"
            />
            시간 모름
          </label>
        </div>
        <input
          id="time"
          name="time"
          type="text"
          inputMode="numeric"
          maxLength={5}
          autoComplete="off"
          disabled={unknownTime}
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] tracking-wider outline-none focus:border-[var(--color-gold)]/60 disabled:opacity-40"
          placeholder="0930"
        />
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--color-muted)]">
          24시간제 네 자리 · 오전 9시 30분이면 0930
          <br />
          시간을 모르면 상승궁과 시주가 빠지고, 그만큼 말할 수 있는 축이
          줄어듭니다.
        </p>
      </div>

      {state.error && (
        <p className="rounded-xl border border-[var(--color-split)]/40 bg-[var(--color-split)]/10 px-4 py-3 text-[13px] text-[var(--color-split)]">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="flex h-14 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? "계산하는 중" : submitLabel}
      </button>
    </form>
  );
}
